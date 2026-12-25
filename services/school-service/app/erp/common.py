from datetime import date
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from ..deps import Principal
from ..errors import ApiError, not_found
from .models import ClassSubject, Counter, SchoolClass, StaffProfile, Student


def get[T](db: Session, model: type[T], id_: UUID, name: str, lock: bool = False) -> T:
    """Load by id. Row-level security already hides other schools' rows, so they are simply not found."""
    if lock:
        # Locks the row alone; joined parents are read afterwards.
        db.execute(select(model.id).where(model.id == id_).with_for_update())
    row = db.get(model, id_, populate_existing=lock)
    if row is None:
        raise not_found(name)
    return row


def invalid(field: str, message: str) -> ApiError:
    return ApiError(422, "request.invalid", "Some fields need a fix.", {"fields": {field: message}})


def next_number(db: Session, key: str) -> int:
    """The counter row stays locked until the transaction ends, so numbers have no gaps and no repeats."""
    q = insert(Counter).values(key=key, value=1)
    q = q.on_conflict_do_update(index_elements=[Counter.school_id, Counter.key], set_={"value": Counter.value + 1})
    return db.scalar(q.returning(Counter.value))


def academic_year(me: Principal) -> str:
    return me.school["settings"]["academicYear"]["name"]


def is_school_day(school: dict, day: date) -> bool:
    s = school["settings"]
    return day.weekday() in s["workingDays"] and not any(h["startsOn"] <= day.isoformat() <= h["endsOn"] for h in s["holidays"])


def my_staff(db: Session, me: Principal) -> StaffProfile | None:
    return db.scalar(select(StaffProfile).where(StaffProfile.user_id == me.user_id, StaffProfile.left_on.is_(None)))


def my_class_ids(db: Session, me: Principal) -> set[UUID] | None:
    """None means every class. Teachers get the classes they lead or teach."""
    if me.can("attendance.manage") or not me.can("attendance.mark"):
        return None
    staff = my_staff(db, me)
    if not staff:
        return set()
    return set(db.scalars(select(SchoolClass.id).where(SchoolClass.class_teacher_id == staff.id))) | set(
        db.scalars(select(ClassSubject.class_id).where(ClassSubject.teacher_id == staff.id)))


def check_class(db: Session, me: Principal, class_id: UUID) -> SchoolClass:
    c, mine = get(db, SchoolClass, class_id, "class"), my_class_ids(db, me)
    if mine is not None and c.id not in mine:
        raise not_found("class")
    return c


def check_student(db: Session, me: Principal, student_id: UUID) -> Student:
    """Office staff see everyone, teachers their classes, parents and students only their own."""
    s = get(db, Student, student_id, "student")
    if me.can("students.view"):
        mine = my_class_ids(db, me)
        if mine is None or s.class_id in mine:
            return s
    elif me.can("family.view") and s.id in me.student_ids:
        return s
    raise not_found("student")


def check_teacher(db: Session, staff_id: UUID | None, field: str = "teacherId") -> StaffProfile | None:
    if staff_id is None:
        return None
    t = db.get(StaffProfile, staff_id)
    if not t or t.left_on:
        raise invalid(field, "This teacher is not on the staff list")
    return t
