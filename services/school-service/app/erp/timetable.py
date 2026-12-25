import logging
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, time, timedelta
from typing import Annotated, Literal
from uuid import UUID

from fastapi import APIRouter
from pydantic import Field
from sqlalchemy import delete, func, select, text
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from ..api import Api, ApiIn, now
from ..config import get_settings
from ..db import school_session
from ..deps import Db, Principal, can, today
from ..errors import ApiError
from ..records import audit, emit
from .common import check_student, check_teacher, get, invalid, is_school_day, my_staff
from .models import (
    ClassSubject,
    DailyOverride,
    Job,
    PeriodDefinition,
    SchoolClass,
    ShortDay,
    StaffProfile,
    TeacherAbsence,
    TimetableSlot,
)
from .solver import CannotBuild, Load, build, check

log = logging.getLogger("timetable")
router = APIRouter(prefix="/v1", tags=["Timetable"])
Viewer = Annotated[Principal, can("timetable.view")]
Editor = Annotated[Principal, can("timetable.edit")]
DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
_pool = ThreadPoolExecutor(max_workers=1, thread_name_prefix="timetable")


class SlotIO(ApiIn):
    day: int = Field(ge=0, le=6, description="0 is Monday")
    period_id: UUID
    subject: str = Field(min_length=2, max_length=60)
    teacher_id: UUID | None = None
    room: str = Field("", max_length=30)


class SlotOut(Api):
    day: int
    period_id: UUID
    class_id: UUID
    class_label: str
    subject: str
    teacher_id: UUID | None
    teacher: str
    room: str


class WeekIn(ApiIn):
    class_id: UUID
    slots: list[SlotIO] = Field(max_length=112)


class JobOut(Api):
    id: UUID
    kind: str
    status: str
    error: str
    result: dict | None


class DayPeriod(Api):
    period_id: UUID
    label: str
    starts_at: time
    ends_at: time
    is_break: bool
    class_id: UUID | None = None
    class_label: str = ""
    subject: str = ""
    teacher_id: UUID | None = None
    teacher: str = ""
    change: str | None = Field(None, description="cover, library or cancelled when today differs from the usual week")
    note: str = ""


class DayOut(Api):
    date: date
    school_day: bool
    short_day_minutes: int | None
    periods: list[DayPeriod]


class AbsenceIn(ApiIn):
    staff_id: UUID
    date: date
    reason: str = Field("", max_length=200)


class Suggestion(Api):
    staff_id: UUID
    name: str
    same_subject: bool
    covers_last_7_days: int


class Uncovered(Api):
    class_id: UUID
    class_label: str
    period_id: UUID
    period: str
    starts_at: time
    subject: str
    covered_by: str | None
    suggestions: list[Suggestion]


class AbsenceOut(Api):
    staff_id: UUID
    name: str
    date: date
    reason: str
    periods: list[Uncovered]


class CoverIn(ApiIn):
    class_id: UUID
    period_id: UUID
    kind: Literal["cover", "library", "cancelled"] = "cover"
    teacher_id: UUID | None = None
    subject: str | None = Field(None, max_length=60, description="Keeps the usual subject when empty")
    note: str = Field("", max_length=200)


class CoversIn(ApiIn):
    date: date
    covers: list[CoverIn] = Field(min_length=1, max_length=200)


class CoverOut(Api):
    id: UUID
    date: date
    class_label: str
    period: str
    kind: str
    subject: str
    teacher: str
    absent_teacher: str
    note: str


class ShortDayIn(ApiIn):
    date: date
    period_minutes: int = Field(ge=15, le=60)
    reason: str = Field("", max_length=200)


# ---------------------------------------------------------------- the usual week


def week(db: Session, *where) -> list[SlotOut]:
    q = (select(TimetableSlot, SchoolClass, StaffProfile).join(SchoolClass, SchoolClass.id == TimetableSlot.class_id)
         .outerjoin(StaffProfile, StaffProfile.id == TimetableSlot.teacher_id)
         .join(PeriodDefinition, PeriodDefinition.id == TimetableSlot.period_id).where(*where)
         .order_by(TimetableSlot.day, PeriodDefinition.position))
    return [SlotOut(day=s.day, period_id=s.period_id, class_id=c.id, class_label=c.label, subject=s.subject,
                    teacher_id=s.teacher_id, teacher=t.name if t else "", room=s.room or c.room) for s, c, t in db.execute(q)]


def _whose(db: Session, me: Principal, class_id: UUID | None, teacher_id: UUID | None, student_id: UUID | None):
    """Turn the question into a filter, checking the caller may ask it. Staff may look at any class's week."""
    if me.can("family.view") and not me.can("classes.view"):
        if not student_id and len(me.student_ids) != 1:
            raise invalid("studentId", "Choose a child")
        s = check_student(db, me, student_id or me.student_ids[0])
        if not s.class_id:
            raise ApiError(409, "student.no_class", "No class has been set yet.")
        return "class", s.class_id
    if class_id:
        return "class", get(db, SchoolClass, class_id, "class").id
    if teacher_id:
        return "teacher", get(db, StaffProfile, teacher_id, "staff").id
    if staff := my_staff(db, me):
        return "teacher", staff.id
    raise invalid("classId", "Choose a class or a teacher")


@router.get("/timetable")
def get_week(me: Viewer, db: Db, class_id: UUID | None = None, teacher_id: UUID | None = None,
             student_id: UUID | None = None) -> list[SlotOut]:
    """One class's or teacher's week. Without a filter: your own."""
    kind, id_ = _whose(db, me, class_id, teacher_id, student_id)
    return week(db, (TimetableSlot.class_id if kind == "class" else TimetableSlot.teacher_id) == id_)


@router.put("/timetable")
def set_week(body: WeekIn, me: Editor, db: Db) -> list[SlotOut]:
    """Replaces one class's week. A teacher who is already busy is reported, not overwritten."""
    c = get(db, SchoolClass, body.class_id, "class", lock=True)
    periods = {p.id: p for p in db.scalars(select(PeriodDefinition).where(PeriodDefinition.is_break.is_(False)))}
    seen = set()
    for s in body.slots:
        if s.period_id not in periods:
            raise invalid("periodId", "This is not a teaching period")
        if (s.day, s.period_id) in seen:
            raise invalid("slots", "Two subjects are in the same period")
        seen.add((s.day, s.period_id))
    for tid in {s.teacher_id for s in body.slots}:
        check_teacher(db, tid)
    busy = {(x.teacher_id, x.day, x.period_id): x for x in week(db, TimetableSlot.class_id != c.id, TimetableSlot.teacher_id.is_not(None))}
    clashes = [{"day": DAYS[s.day], "period": periods[s.period_id].label, "teacher": x.teacher, "class": x.class_label}
               for s in body.slots if s.teacher_id and (x := busy.get((s.teacher_id, s.day, s.period_id)))]
    if clashes:
        first = clashes[0]
        raise ApiError(409, "timetable.clash", f"{first['teacher']} already teaches {first['class']} on {first['day']}, "
                       f"{first['period']}.", {"clashes": clashes})
    db.execute(delete(TimetableSlot).where(TimetableSlot.class_id == c.id))
    db.add_all([TimetableSlot(class_id=c.id, **s.model_dump()) for s in body.slots])
    audit(db, me, "timetable.changed", "class", c.id, slots=len(body.slots))
    emit(db, "timetable.changed.v1", scope="class", classId=str(c.id))
    db.commit()
    return week(db, TimetableSlot.class_id == c.id)


# ---------------------------------------------------------------- auto-build


def _run(school_id: UUID, job_id: UUID, loads: list[Load], days: list[int], periods: list[str]) -> None:
    result, error = None, ""
    try:
        result = {"slots": build(loads, days, periods, get_settings().timetable_seconds)}
    except CannotBuild as e:
        error = " ".join(e.problems)
    except Exception:
        log.exception("timetable job %s failed", job_id)
        error = "Something went wrong on our side."
    with school_session(school_id) as db:
        job = db.get(Job, job_id)
        job.status, job.result, job.error, job.finished_at = ("done" if result else "failed"), result, error, now()
        db.commit()


@router.post("/timetable/build", status_code=202)
def start_build(me: Editor, db: Db) -> JobOut:
    """Starts the auto-builder for the whole school. The result is a draft until it is applied."""
    db.execute(text("select pg_advisory_xact_lock(hashtextextended(:k, 1))"), {"k": str(me.school_id)})
    fresh = now() - timedelta(minutes=15)
    if db.scalar(select(Job.id).where(Job.kind == "timetable", Job.status == "running", Job.created_at > fresh).limit(1)):
        raise ApiError(409, "timetable.already_building", "A timetable is already being built.")
    loads = [Load(str(o.class_id), c.label, o.subject, str(o.teacher_id) if o.teacher_id else None,
                  o.teacher.name if o.teacher else "", o.periods_per_week)
             for o, c in db.execute(select(ClassSubject, SchoolClass).join(SchoolClass, SchoolClass.id == ClassSubject.class_id))]
    periods = [str(i) for i in db.scalars(select(PeriodDefinition.id).where(PeriodDefinition.is_break.is_(False)).order_by(
        PeriodDefinition.position))]
    days = me.school["settings"]["workingDays"]
    if not loads or not periods:
        raise ApiError(409, "timetable.not_ready", "First set the periods of the day, and the subjects of each class.")
    if problems := check(loads, len(days), len(periods)):
        raise ApiError(422, "timetable.impossible", problems[0], {"problems": problems})
    job = Job(kind="timetable")
    db.add(job)
    db.flush()
    audit(db, me, "timetable.build_started", "job", job.id)
    db.commit()
    _pool.submit(_run, me.school_id, job.id, loads, days, periods)
    return JobOut.model_validate(job)


@router.get("/jobs/{job_id}")
def one_job(job_id: UUID, me: Editor, db: Db) -> JobOut:
    j = get(db, Job, job_id, "job")
    if j.status == "running" and j.created_at < now() - timedelta(minutes=15):  # the server restarted meanwhile
        j.status, j.error, j.finished_at = "failed", "The work was interrupted. Please start it again.", now()
        db.commit()
    return JobOut.model_validate(j)


@router.post("/timetable/build/{job_id}/apply")
def apply_build(job_id: UUID, me: Editor, db: Db) -> dict:
    """Puts the draft in place of the whole school's current week."""
    j = get(db, Job, job_id, "job", lock=True)
    if j.kind != "timetable" or j.status != "done":
        raise ApiError(409, "timetable.not_ready", "This draft is not ready.")
    slots = j.result["slots"]
    here = set(db.scalars(select(StaffProfile.id).where(StaffProfile.left_on.is_(None))))
    classes = set(db.scalars(select(SchoolClass.id)))
    db.execute(delete(TimetableSlot))  # row-level security keeps this to the active school
    for s in slots:
        teacher = UUID(s["teacherId"]) if s["teacherId"] else None
        if UUID(s["classId"]) in classes:
            db.add(TimetableSlot(class_id=UUID(s["classId"]), day=s["day"], period_id=UUID(s["periodId"]), subject=s["subject"],
                                 teacher_id=teacher if teacher in here else None))
    audit(db, me, "timetable.build_applied", "job", j.id, slots=len(slots))
    emit(db, "timetable.changed.v1", scope="school")
    db.commit()
    return {"slots": len(slots)}


# ---------------------------------------------------------------- one day, with changes


@router.get("/timetable/day")
def get_day(me: Viewer, db: Db, day: date | None = None, class_id: UUID | None = None, teacher_id: UUID | None = None,
            student_id: UUID | None = None) -> DayOut:
    """The usual week with that day's covers, cancelled periods and short-day timings applied."""
    kind, id_ = _whose(db, me, class_id, teacher_id, student_id)
    return day_for(db, me, day or today(), kind, id_)


def day_for(db: Session, me: Principal, day: date, kind: str, id_: UUID) -> DayOut:
    school_day = is_school_day(me.school, day)
    names = dict(db.execute(select(StaffProfile.id, StaffProfile.name)).all())
    changes = {(o.class_id, o.period_id): o for o in db.scalars(select(DailyOverride).where(DailyOverride.date == day))}
    plan: dict[UUID, DayPeriod] = {}
    for s in week(db, TimetableSlot.day == day.weekday()):
        o = changes.get((s.class_id, s.period_id))
        teacher = o.teacher_id if o else s.teacher_id
        if (s.class_id if kind == "class" else teacher) != id_:
            continue
        plan[s.period_id] = DayPeriod(
            period_id=s.period_id, label="", starts_at=time(), ends_at=time(), is_break=False, class_id=s.class_id,
            class_label=s.class_label, subject=(o.subject or s.subject) if o else s.subject, teacher_id=teacher,
            teacher=names.get(teacher, ""), change=o.kind if o else None, note=o.note if o else "")
    short = db.scalar(select(ShortDay.period_minutes).where(ShortDay.date == day))
    out, clock = [], None
    for p in db.scalars(select(PeriodDefinition).order_by(PeriodDefinition.position)) if school_day else []:
        starts, ends = p.starts_at, p.ends_at
        if short:
            full = datetime.combine(day, p.ends_at) - datetime.combine(day, p.starts_at)
            begin = clock or datetime.combine(day, p.starts_at)
            clock = begin + (full if p.is_break else min(full, timedelta(minutes=short)))
            starts, ends = begin.time(), clock.time()
        row = plan.get(p.id) or DayPeriod(period_id=p.id, label="", starts_at=starts, ends_at=ends, is_break=p.is_break)
        out.append(row.model_copy(update={"label": p.label, "starts_at": starts, "ends_at": ends, "is_break": p.is_break}))
    return DayOut(date=day, school_day=school_day, short_day_minutes=short, periods=out)


# ---------------------------------------------------------------- absent teachers and covers


def absence_out(db: Session, a: TeacherAbsence) -> AbsenceOut:
    """Free teachers for each open period: same subject first, then whoever covered least lately."""
    teacher = db.get(StaffProfile, a.staff_id)
    periods = {p.id: p for p in db.scalars(select(PeriodDefinition))}
    all_slots = week(db, TimetableSlot.day == a.date.weekday())
    overrides = list(db.scalars(select(DailyOverride).where(DailyOverride.date == a.date)))
    changed = {(o.class_id, o.period_id): o for o in overrides}
    busy = {(s.teacher_id, s.period_id) for s in all_slots if (s.class_id, s.period_id) not in changed}
    busy |= {(o.teacher_id, o.period_id) for o in overrides if o.teacher_id}
    away = set(db.scalars(select(TeacherAbsence.staff_id).where(TeacherAbsence.date == a.date)))
    load = dict(db.execute(select(DailyOverride.teacher_id, func.count()).where(
        DailyOverride.date.between(a.date - timedelta(days=7), a.date), DailyOverride.kind == "cover"
    ).group_by(DailyOverride.teacher_id)).all())
    staff = [t for t in db.scalars(select(StaffProfile).where(StaffProfile.role == "Teacher", StaffProfile.left_on.is_(None)))
             if t.id not in away]
    rows = []
    for s in all_slots:
        if s.teacher_id != a.staff_id:
            continue
        o = changed.get((s.class_id, s.period_id))
        free = [Suggestion(staff_id=t.id, name=t.name, covers_last_7_days=load.get(t.id, 0),
                           same_subject=s.subject.lower() in (x.lower() for x in t.subjects))
                for t in staff if (t.id, s.period_id) not in busy]
        free.sort(key=lambda f: (not f.same_subject, f.covers_last_7_days, f.name))
        by = None
        if o:
            t = db.get(StaffProfile, o.teacher_id) if o.teacher_id else None
            by = t.name if t else o.kind.capitalize()
        rows.append(Uncovered(class_id=s.class_id, class_label=s.class_label, period_id=s.period_id, period=periods[s.period_id].label,
                              starts_at=periods[s.period_id].starts_at, subject=s.subject, covered_by=by, suggestions=free[:5]))
    return AbsenceOut(staff_id=a.staff_id, name=teacher.name, date=a.date, reason=a.reason, periods=rows)


def mark_absent(db: Session, who: Principal, staff_id: UUID, day: date, reason: str) -> TeacherAbsence:
    added = db.scalar(insert(TeacherAbsence).values(staff_id=staff_id, date=day, reason=reason)
                      .on_conflict_do_nothing().returning(TeacherAbsence.id))
    if added:
        audit(db, who, "teacher.absent", "staff", staff_id, date=str(day))
        emit(db, "teacher.absent.v1", staffId=str(staff_id), date=str(day))
    return db.scalar(select(TeacherAbsence).where(TeacherAbsence.staff_id == staff_id, TeacherAbsence.date == day))


@router.post("/timetable/absences")
def add_absence(body: AbsenceIn, me: Editor, db: Db) -> AbsenceOut:
    t = check_teacher(db, body.staff_id, "staffId")
    a = mark_absent(db, me, t.id, body.date, body.reason)
    db.commit()
    return absence_out(db, a)


@router.get("/timetable/absences")
def list_absences(me: Editor, db: Db, day: date | None = None) -> list[AbsenceOut]:
    return [absence_out(db, a) for a in db.scalars(select(TeacherAbsence).where(TeacherAbsence.date == (day or today()))).all()]


@router.delete("/timetable/absences/{staff_id}/{day}", status_code=204)
def cancel_absence(staff_id: UUID, day: date, me: Editor, db: Db) -> None:
    """The teacher is coming after all. Their covers are removed too."""
    db.execute(delete(TeacherAbsence).where(TeacherAbsence.staff_id == staff_id, TeacherAbsence.date == day))
    db.execute(delete(DailyOverride).where(DailyOverride.absent_teacher_id == staff_id, DailyOverride.date == day))
    audit(db, me, "teacher.absence_cancelled", "staff", staff_id, date=str(day))
    emit(db, "timetable.changed.v1", scope="day", date=str(day))
    db.commit()


@router.post("/timetable/covers")
def set_covers(body: CoversIn, me: Editor, db: Db) -> list[CoverOut]:
    """Confirm covers, send a class to the library, or cancel periods, for one day only."""
    # One planner at a time per school and day, so two admins cannot give one teacher two classes.
    db.execute(text("select pg_advisory_xact_lock(hashtextextended(:k, 2))"), {"k": f"{me.school_id}:{body.date}"})
    usual = {(s.class_id, s.period_id): s for s in week(db, TimetableSlot.day == body.date.weekday())}
    away = set(db.scalars(select(TeacherAbsence.staff_id).where(TeacherAbsence.date == body.date)))
    todo = {(c.class_id, c.period_id) for c in body.covers}
    if len(todo) != len(body.covers):
        raise invalid("covers", "The same lesson is here twice")
    old = {(o.class_id, o.period_id): o for o in db.scalars(select(DailyOverride).where(DailyOverride.date == body.date))}
    busy = {(o.teacher_id, o.period_id) for k, o in old.items() if o.teacher_id and k not in todo}
    busy |= {(s.teacher_id, s.period_id) for k, s in usual.items() if s.teacher_id and k not in old and k not in todo}
    for k in todo & set(old):
        db.delete(old[k])
    db.flush()
    for c in body.covers:
        s = usual.get((c.class_id, c.period_id))
        if not s:
            raise invalid("covers", "There is no lesson in one of these periods")
        if (c.kind == "cover") != (c.teacher_id is not None):
            raise invalid("teacherId", "Choose a teacher for a cover, and nobody otherwise")
        if c.teacher_id:
            t = check_teacher(db, c.teacher_id)
            if t.id in away:
                raise ApiError(409, "cover.absent", f"{t.name} is absent on this day.")
            if (t.id, c.period_id) in busy:
                raise ApiError(409, "cover.busy", f"{t.name} already has a class in this period.")
            busy.add((t.id, c.period_id))
        db.add(DailyOverride(date=body.date, class_id=c.class_id, period_id=c.period_id, kind=c.kind, teacher_id=c.teacher_id,
                             subject=c.subject or (s.subject if c.kind == "cover" else ""), note=c.note,
                             absent_teacher_id=s.teacher_id if s.teacher_id in away else None))
    audit(db, me, "timetable.covers_set", "day", body.date, count=len(body.covers))
    emit(db, "timetable.changed.v1", scope="day", date=str(body.date))
    db.commit()
    return cover_history(me, db, body.date, body.date)


@router.get("/timetable/covers")
def cover_history(me: Editor, db: Db, since: date | None = None, until: date | None = None) -> list[CoverOut]:
    until = until or today()
    names = dict(db.execute(select(StaffProfile.id, StaffProfile.name)).all())
    q = (select(DailyOverride, SchoolClass, PeriodDefinition).join(SchoolClass, SchoolClass.id == DailyOverride.class_id)
         .join(PeriodDefinition, PeriodDefinition.id == DailyOverride.period_id)
         .where(DailyOverride.date.between(since or until - timedelta(days=30), until))
         .order_by(DailyOverride.date.desc(), PeriodDefinition.position).limit(500))
    return [CoverOut(id=o.id, date=o.date, class_label=c.label, period=p.label, kind=o.kind, subject=o.subject, note=o.note,
                     teacher=names.get(o.teacher_id, ""), absent_teacher=names.get(o.absent_teacher_id, ""))
            for o, c, p in db.execute(q)]


@router.put("/timetable/short-day")
def set_short_day(body: ShortDayIn, me: Editor, db: Db) -> dict:
    if body.date < today():
        raise invalid("date", "This day is over")
    values = body.model_dump()
    db.execute(insert(ShortDay).values(**values).on_conflict_do_update(
        index_elements=[ShortDay.school_id, ShortDay.date], set_={k: values[k] for k in ("period_minutes", "reason")}))
    audit(db, me, "timetable.short_day", "day", body.date, minutes=body.period_minutes)
    emit(db, "timetable.changed.v1", scope="day", date=str(body.date))
    db.commit()
    return {"date": str(body.date), "periodMinutes": body.period_minutes}


@router.delete("/timetable/short-day/{day}", status_code=204)
def clear_short_day(day: date, me: Editor, db: Db) -> None:
    db.execute(delete(ShortDay).where(ShortDay.date == day))
    audit(db, me, "timetable.short_day_removed", "day", day)
    emit(db, "timetable.changed.v1", scope="day", date=str(day))
    db.commit()
