from datetime import time
from typing import Annotated, Literal
from uuid import UUID

from fastapi import APIRouter
from pydantic import Field
from sqlalchemy import case, delete, func, select
from sqlalchemy.orm import Session

from ..api import Api, ApiIn
from ..deps import Db, Principal, can, today
from ..errors import ApiError
from ..records import audit, emit
from .common import check_class, check_teacher, get, invalid, my_class_ids
from .models import (
    AttendanceRecord,
    AttendanceSession,
    ClassEnrollment,
    ClassSubject,
    PeriodDefinition,
    SchoolClass,
    Student,
    TimetableSlot,
)

router = APIRouter(prefix="/v1", tags=["Classes"])
Viewer = Annotated[Principal, can("classes.view")]
Editor = Annotated[Principal, can("classes.edit")]
GRADES = ["Nursery", "LKG", "UKG", *map(str, range(1, 13))]
Grade = Literal["Nursery", "LKG", "UKG", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"]
grade_order = case({g: i for i, g in enumerate(GRADES)}, value=SchoolClass.grade)


class ClassIn(ApiIn):
    grade: Grade
    section: str = Field(min_length=1, max_length=10, pattern=r"^[A-Za-z0-9]+$")
    stream: Literal["", "Science", "Commerce", "Arts"] = ""
    medium: str = Field("English", max_length=30)
    room: str = Field("", max_length=30)
    seats: int = Field(40, ge=1, le=200)
    class_teacher_id: UUID | None = None


class ClassPatch(ApiIn):
    stream: Literal["", "Science", "Commerce", "Arts"] | None = None
    medium: str | None = Field(None, max_length=30)
    room: str | None = Field(None, max_length=30)
    seats: int | None = Field(None, ge=1, le=200)
    class_teacher_id: UUID | None = None


class ClassOut(Api):
    id: UUID
    label: str
    grade: str
    section: str
    stream: str
    medium: str
    room: str
    seats: int
    class_teacher_id: UUID | None
    class_teacher: str
    students: int
    present_today: int | None = Field(description="Empty until today's register is saved")
    missing: list[str] = Field(description="What still has to be set up")


class SubjectIO(ApiIn):
    subject: str = Field(min_length=2, max_length=60)
    teacher_id: UUID | None = None
    periods_per_week: int = Field(ge=1, le=20)


class SubjectOut(Api):
    subject: str
    teacher_id: UUID | None
    teacher: str
    periods_per_week: int


class PeriodIO(ApiIn):
    label: str = Field(min_length=1, max_length=20)
    starts_at: time
    ends_at: time
    is_break: bool = False


class PeriodOut(PeriodIO):
    id: UUID
    position: int


def classes_out(db: Session, rows: list[SchoolClass]) -> list[ClassOut]:
    ids = [c.id for c in rows]
    size = dict(db.execute(select(Student.class_id, func.count()).where(
        Student.class_id.in_(ids), Student.status == "active").group_by(Student.class_id)).all())
    came = dict(db.execute(
        select(AttendanceSession.class_id, func.count().filter(AttendanceRecord.status.in_(["present", "late"])))
        .join(AttendanceRecord, AttendanceRecord.session_id == AttendanceSession.id)
        .where(AttendanceSession.date == today(), AttendanceSession.status == "saved").group_by(AttendanceSession.class_id)).all())
    subjects: dict[UUID, list[bool]] = {}
    for cid, tid in db.execute(select(ClassSubject.class_id, ClassSubject.teacher_id)):
        subjects.setdefault(cid, []).append(tid is not None)
    slots = set(db.scalars(select(TimetableSlot.class_id).distinct()))
    out = []
    for c in rows:
        has = subjects.get(c.id, [])
        gaps = [label for label, bad in (
            ("Class teacher", not c.class_teacher_id), ("Subjects", not has), ("Teacher for a subject", not all(has)),
            ("Timetable", c.id not in slots), ("Students", not size.get(c.id))) if bad]
        out.append(ClassOut(id=c.id, label=c.label, grade=c.grade, section=c.section, stream=c.stream, medium=c.medium,
                            room=c.room, seats=c.seats, class_teacher_id=c.class_teacher_id,
                            class_teacher=c.class_teacher.name if c.class_teacher else "", students=size.get(c.id, 0),
                            present_today=came.get(c.id), missing=gaps))
    return out


@router.get("/classes")
def list_classes(me: Viewer, db: Db) -> list[ClassOut]:
    """All sections, in school order. Teachers get their own."""
    stmt, mine = select(SchoolClass).order_by(grade_order, SchoolClass.section), my_class_ids(db, me)
    if mine is not None:
        stmt = stmt.where(SchoolClass.id.in_(mine))
    return classes_out(db, list(db.scalars(stmt)))


@router.post("/classes", status_code=201)
def add_class(body: ClassIn, me: Editor, db: Db) -> ClassOut:
    check_teacher(db, body.class_teacher_id, "classTeacherId")
    if db.scalar(select(SchoolClass.id).where(SchoolClass.grade == body.grade, func.lower(SchoolClass.section) == body.section.lower())):
        raise ApiError(409, "class.exists", f"Class {body.grade}-{body.section} already exists.",
                       {"fields": {"section": "Already used"}})
    c = SchoolClass(**body.model_dump())
    db.add(c)
    db.flush()
    audit(db, me, "class.added", "class", c.id, label=c.label)
    db.commit()
    return classes_out(db, [c])[0]


@router.get("/classes/{class_id}")
def one_class(class_id: UUID, me: Viewer, db: Db) -> ClassOut:
    return classes_out(db, [check_class(db, me, class_id)])[0]


@router.patch("/classes/{class_id}")
def change_class(class_id: UUID, body: ClassPatch, me: Editor, db: Db) -> ClassOut:
    c, changes = get(db, SchoolClass, class_id, "class", lock=True), body.model_dump(exclude_unset=True)
    if "class_teacher_id" in changes:
        c.class_teacher = check_teacher(db, changes["class_teacher_id"], "classTeacherId")
    for k, v in changes.items():
        if v is not None or k == "class_teacher_id":
            setattr(c, k, v)
    audit(db, me, "class.updated", "class", c.id, fields=sorted(changes))
    db.commit()
    return classes_out(db, [c])[0]


@router.delete("/classes/{class_id}", status_code=204)
def delete_class(class_id: UUID, me: Editor, db: Db) -> None:
    """Only for a section made by mistake: one that never had students."""
    c = get(db, SchoolClass, class_id, "class")
    if db.scalar(select(ClassEnrollment.id).where(ClassEnrollment.class_id == c.id).limit(1)):
        raise ApiError(409, "class.in_use", "This class has or had students, so it is kept.")
    for m in (TimetableSlot, ClassSubject):
        db.execute(delete(m).where(m.class_id == c.id))
    audit(db, me, "class.deleted", "class", c.id, label=c.label)
    db.delete(c)
    db.commit()


@router.get("/classes/{class_id}/subjects")
def class_subjects(class_id: UUID, me: Viewer, db: Db) -> list[SubjectOut]:
    check_class(db, me, class_id)
    rows = db.scalars(select(ClassSubject).where(ClassSubject.class_id == class_id).order_by(ClassSubject.subject))
    return [SubjectOut(subject=o.subject, teacher_id=o.teacher_id, teacher=o.teacher.name if o.teacher else "",
                       periods_per_week=o.periods_per_week) for o in rows]


@router.put("/classes/{class_id}/subjects")
def set_subjects(class_id: UUID, body: list[SubjectIO], me: Editor, db: Db) -> list[SubjectOut]:
    """Replaces the list. The timetable is not touched; rebuild or edit it afterwards."""
    c = get(db, SchoolClass, class_id, "class", lock=True)
    names = [s.subject.lower() for s in body]
    if len(names) != len(set(names)):
        raise invalid("subject", "The same subject is here twice")
    for s in body:
        check_teacher(db, s.teacher_id)
    db.execute(delete(ClassSubject).where(ClassSubject.class_id == c.id))
    db.add_all([ClassSubject(class_id=c.id, **s.model_dump()) for s in body])
    audit(db, me, "class.subjects_set", "class", c.id, count=len(body))
    db.commit()
    db.expire_all()
    return class_subjects(class_id, me, db)


@router.get("/periods")
def list_periods(me: Annotated[Principal, can("timetable.view")], db: Db) -> list[PeriodOut]:
    return list(db.scalars(select(PeriodDefinition).order_by(PeriodDefinition.position)))


@router.put("/periods")
def set_periods(body: list[PeriodIO], me: Annotated[Principal, can("timetable.edit")], db: Db) -> list[PeriodOut]:
    """The shape of a school day. Periods keep their identity by position, so the timetable survives new timings."""
    if not body or len(body) > 16:
        raise invalid("periods", "Give 1 to 16 periods")
    for a, b in zip(body, body[1:], strict=False):
        if b.starts_at < a.ends_at:
            raise invalid("periods", f"{b.label} starts before {a.label} ends")
    if any(p.ends_at <= p.starts_at for p in body):
        raise invalid("periods", "A period must end after it starts")
    old = list(db.scalars(select(PeriodDefinition).order_by(PeriodDefinition.position).with_for_update()))
    used = set(db.scalars(select(TimetableSlot.period_id).distinct()))
    lost = [p.label for i, p in enumerate(old) if p.id in used and (i >= len(body) or body[i].is_break)]
    if lost:
        raise ApiError(409, "period.in_use", "Clear the timetable for these periods first.", {"periods": lost})
    for i, p in enumerate(body):
        if i < len(old):
            for k, v in p.model_dump().items():
                setattr(old[i], k, v)
        else:
            db.add(PeriodDefinition(position=i, **p.model_dump()))
    for p in old[len(body):]:
        db.delete(p)
    audit(db, me, "periods.set", "period", count=len(body))
    emit(db, "timetable.changed.v1", scope="periods")
    db.commit()
    return list_periods(me, db)
