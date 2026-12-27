from datetime import date, timedelta
from typing import Annotated, Literal
from uuid import UUID

from fastapi import APIRouter, Query
from pydantic import Field
from sqlalchemy import func, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from ..api import Api, ApiIn, now
from ..deps import Db, Principal, can, today
from ..errors import ApiError
from ..records import audit, emit
from .classes import grade_order
from .common import check_class, check_student, get, invalid, is_school_day, my_class_ids, my_staff
from .models import AttendanceRecord, AttendanceSession, DailyOverride, LeaveRequest, SchoolClass, Student
from .students import attendance_percent

router = APIRouter(prefix="/v1/attendance", tags=["Attendance"])
Viewer = Annotated[Principal, can("attendance.view")]
Marker = Annotated[Principal, can("attendance.mark", "attendance.manage")]
Date = date  # for fields that are themselves called date
Mark = Literal["present", "absent", "late", "leave"]


class SessionIn(ApiIn):
    class_id: UUID
    date: Date | None = Field(None, description="Today when empty")


class RecordIO(ApiIn):
    student_id: UUID
    status: Mark
    note: str = Field("", max_length=200)


class RecordOut(Api):
    student_id: UUID
    name: str
    roll_no: int | None
    status: str
    camera_status: str | None
    camera_confidence: int | None
    note: str


class SessionOut(Api):
    id: UUID
    class_id: UUID
    class_label: str
    date: date
    status: str
    saved_by_name: str
    records: list[RecordOut]


class RecordsIn(ApiIn):
    records: list[RecordIO] = Field(min_length=1, max_length=300)


class ClassDay(Api):
    class_id: UUID
    class_label: str
    students: int
    present: int
    absent: int
    late: int
    leave: int
    saved: bool
    saved_by_name: str
    saved_at: str | None


class Day(Api):
    date: date
    school_day: bool
    students: int
    present: int
    absent: int
    late: int
    leave: int
    classes_saved: int
    classes: list[ClassDay]


class MonthRow(Api):
    student_id: UUID
    name: str
    roll_no: int | None
    days: dict[int, str] = Field(description="Day of the month to P, A, L (late) or V (leave)")
    percent: int | None


class Month(Api):
    class_label: str
    month: str
    rows: list[MonthRow]


class MyDay(Api):
    date: date
    status: str


class MyAttendance(Api):
    percent: int | None
    days: list[MyDay]


class Unclear(Api):
    session_id: UUID
    class_label: str
    date: date
    student_id: UUID
    name: str
    camera_status: str
    camera_confidence: int | None


def _may_mark(db: Session, me: Principal, class_id: UUID, day: date) -> SchoolClass:
    """A teacher marks the classes they teach, and one they are covering that day."""
    try:
        return check_class(db, me, class_id)
    except ApiError:
        staff = my_staff(db, me)
        if staff and db.scalar(select(DailyOverride.id).where(
                DailyOverride.class_id == class_id, DailyOverride.date == day, DailyOverride.teacher_id == staff.id).limit(1)):
            return get(db, SchoolClass, class_id, "class")
        raise


def _out(db: Session, s: AttendanceSession) -> SessionOut:
    c = get(db, SchoolClass, s.class_id, "class")
    rows = db.execute(select(AttendanceRecord, Student).join(Student, Student.id == AttendanceRecord.student_id)
                      .where(AttendanceRecord.session_id == s.id).order_by(Student.roll_no.nulls_last(), Student.name))
    return SessionOut(
        id=s.id, class_id=c.id, class_label=c.label, date=s.date, status=s.status, saved_by_name=s.saved_by_name,
        records=[RecordOut(student_id=st.id, name=st.name, roll_no=st.roll_no, status=r.status, camera_status=r.camera_status,
                           camera_confidence=r.camera_confidence, note=r.note) for r, st in rows])


@router.post("/sessions")
def open_register(body: SessionIn, me: Marker, db: Db) -> SessionOut:
    """Opens the class's register for a day, or returns the one already there. Approved leave is filled in."""
    day = body.date or today()
    if day > today():
        raise invalid("date", "Cannot be in the future")
    if not is_school_day(me.school, day):
        raise ApiError(409, "attendance.holiday", "The school is closed on this day.")
    c = _may_mark(db, me, body.class_id, day)
    db.execute(insert(AttendanceSession).values(class_id=c.id, date=day).on_conflict_do_nothing())
    s = db.scalar(select(AttendanceSession).where(AttendanceSession.class_id == c.id, AttendanceSession.date == day))
    if s.status == "open":
        ids = list(db.scalars(select(Student.id).where(Student.class_id == c.id, Student.status == "active", Student.joined_on <= day)))
        away = set(db.scalars(select(LeaveRequest.student_id).where(
            LeaveRequest.student_id.in_(ids), LeaveRequest.status == "approved",
            LeaveRequest.starts_on <= day, LeaveRequest.ends_on >= day)))
        if ids:
            db.execute(insert(AttendanceRecord).values([
                {"session_id": s.id, "student_id": i, "status": "leave" if i in away else "unmarked"} for i in ids
            ]).on_conflict_do_nothing())
    db.commit()
    return _out(db, s)


@router.get("/sessions/{session_id}")
def one_register(session_id: UUID, me: Viewer, db: Db) -> SessionOut:
    s = get(db, AttendanceSession, session_id, "register")
    check_class(db, me, s.class_id)
    return _out(db, s)


@router.put("/sessions/{session_id}/records")
def save_register(session_id: UUID, body: RecordsIn, me: Marker, db: Db) -> SessionOut:
    """Saves the whole class at once. Sending the same register again is safe, so a phone can retry."""
    s = get(db, AttendanceSession, session_id, "register", lock=True)
    _may_mark(db, me, s.class_id, s.date)
    if s.date != today() and not me.can("attendance.manage"):
        raise ApiError(403, "attendance.locked", "Only the office can change an earlier day.")
    records = {r.student_id: r for r in db.scalars(select(AttendanceRecord).where(AttendanceRecord.session_id == s.id))}
    marks = {m.student_id: m for m in body.records}
    if extra := set(marks) - set(records):
        raise ApiError(422, "attendance.wrong_student", "Someone in this list is not in this register.",
                       {"studentIds": [str(x) for x in extra]})
    before = {i: r.status for i, r in records.items()}
    for i, m in marks.items():
        records[i].status, records[i].note = m.status, m.note
    if left := [str(i) for i, r in records.items() if r.status == "unmarked"]:
        raise ApiError(422, "attendance.incomplete", f"{len(left)} students are not marked yet.", {"studentIds": left})
    first = s.status == "open"
    changed = {str(i): [before[i], r.status] for i, r in records.items() if before[i] != r.status}
    s.status, s.saved_at = "saved", now()
    s.saved_by, s.saved_by_name = me.user_id, me.name
    s.source = "admin" if me.can("attendance.manage") else "teacher"
    if first or changed:
        audit(db, me, "attendance.saved" if first else "attendance.corrected", "attendance_session", s.id,
              date=str(s.date), **({} if first else {"changes": changed}))
        emit(db, "attendance.marked.v1", sessionId=str(s.id), classId=str(s.class_id), date=str(s.date), correction=not first,
             absentStudentIds=[str(i) for i, r in records.items() if r.status == "absent"])
    db.commit()
    return _out(db, s)


@router.get("/day")
def whole_school(me: Viewer, db: Db, day: date | None = None) -> Day:
    """Every class on one day. Teachers see their own classes."""
    day, mine = day or today(), my_class_ids(db, me)
    classes = select(SchoolClass).order_by(grade_order, SchoolClass.section)
    if mine is not None:
        classes = classes.where(SchoolClass.id.in_(mine))
    size = dict(db.execute(select(Student.class_id, func.count()).where(Student.status == "active").group_by(Student.class_id)).all())
    sessions = {s.class_id: s for s in db.scalars(select(AttendanceSession).where(
        AttendanceSession.date == day, AttendanceSession.status == "saved"))}
    n: dict[tuple, int] = {(sid, st): k for sid, st, k in db.execute(
        select(AttendanceRecord.session_id, AttendanceRecord.status, func.count())
        .where(AttendanceRecord.session_id.in_([s.id for s in sessions.values()]))
        .group_by(AttendanceRecord.session_id, AttendanceRecord.status))}
    rows = []
    for c in db.scalars(classes):
        s = sessions.get(c.id)
        k = {x: n.get((s.id, x), 0) if s else 0 for x in ("present", "absent", "late", "leave")}
        rows.append(ClassDay(class_id=c.id, class_label=c.label, students=sum(k.values()) if s else size.get(c.id, 0), **k,
                             saved=bool(s), saved_by_name=s.saved_by_name if s else "", saved_at=s.saved_at.isoformat() if s else None))
    t = {x: sum(getattr(r, x) for r in rows) for x in ("students", "present", "absent", "late", "leave")}
    return Day(date=day, school_day=is_school_day(me.school, day), classes=rows, classes_saved=len([r for r in rows if r.saved]), **t)


@router.get("/month")
def monthly_register(me: Viewer, db: Db, class_id: UUID, month: Annotated[str, Query(pattern=r"^20\d\d-(0[1-9]|1[0-2])$")]) -> Month:
    c, first = check_class(db, me, class_id), date.fromisoformat(month + "-01")
    last = (first + timedelta(days=32)).replace(day=1) - timedelta(days=1)
    people: dict[UUID, MonthRow] = {}
    for st, day, status in db.execute(
            select(Student, AttendanceSession.date, AttendanceRecord.status)
            .join(AttendanceRecord, AttendanceRecord.student_id == Student.id)
            .join(AttendanceSession, AttendanceSession.id == AttendanceRecord.session_id)
            .where(AttendanceSession.class_id == c.id, AttendanceSession.date.between(first, last), AttendanceSession.status == "saved")
            .order_by(Student.roll_no.nulls_last(), Student.name, AttendanceSession.date)):
        row = people.setdefault(st.id, MonthRow(student_id=st.id, name=st.name, roll_no=st.roll_no, days={}, percent=None))
        row.days[day.day] = {"present": "P", "absent": "A", "late": "L", "leave": "V"}[status]
    for i, p in attendance_percent(db, list(people), first, last).items():
        people[i].percent = p
    return Month(class_label=c.label, month=month, rows=list(people.values()))


@router.get("/students/{student_id}")
def student_history(student_id: UUID, me: Annotated[Principal, can("attendance.view", "family.view")], db: Db,
                    since: date | None = None) -> MyAttendance:
    s = check_student(db, me, student_id)
    since = since or today() - timedelta(days=90)
    rows = db.execute(select(AttendanceSession.date, AttendanceRecord.status).join(
        AttendanceRecord, AttendanceRecord.session_id == AttendanceSession.id).where(
        AttendanceRecord.student_id == s.id, AttendanceSession.status == "saved", AttendanceSession.date >= since
    ).order_by(AttendanceSession.date.desc()))
    return MyAttendance(percent=attendance_percent(db, [s.id], since).get(s.id), days=[MyDay(date=d, status=x) for d, x in rows])


@router.get("/review")
def camera_review(me: Annotated[Principal, can("attendance.manage")], db: Db) -> list[Unclear]:
    """Today's camera results that nobody has confirmed yet."""
    rows = db.execute(
        select(AttendanceRecord, AttendanceSession, Student, SchoolClass)
        .join(AttendanceSession, AttendanceSession.id == AttendanceRecord.session_id)
        .join(Student, Student.id == AttendanceRecord.student_id).join(SchoolClass, SchoolClass.id == AttendanceSession.class_id)
        .where(AttendanceSession.date == today(), AttendanceRecord.status == "unmarked", AttendanceRecord.camera_status.is_not(None))
        .order_by(AttendanceRecord.camera_confidence))
    return [Unclear(session_id=s.id, class_label=c.label, date=s.date, student_id=st.id, name=st.name,
                    camera_status=r.camera_status, camera_confidence=r.camera_confidence) for r, s, st, c in rows]
