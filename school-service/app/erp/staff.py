from datetime import date
from typing import Annotated, Literal
from uuid import UUID

from fastapi import APIRouter
from pydantic import Field
from sqlalchemy import func, or_, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from .. import core_client
from ..api import Api, ApiIn, Email, Limit, Page, Phone, like, paginate
from ..deps import Db, Principal, can, today
from ..errors import ApiError
from ..records import audit, emit
from .common import get, invalid, next_number
from .models import ClassSubject, SchoolClass, StaffAttendance, StaffProfile, TimetableSlot

router = APIRouter(prefix="/v1", tags=["Staff"])
Viewer = Annotated[Principal, can("staff.view")]
Editor = Annotated[Principal, can("staff.edit")]
StaffRole = Literal["Teacher", "Counsellor", "Accountant", "Transport manager", "Warden", "Clerk", "Librarian", "Driver",
                    "Peon", "Lab assistant"]
# Staff roles that get a sign-in. The others are only kept on the staff list.
APP_ROLES = {"Teacher": "teacher", "Counsellor": "counsellor", "Accountant": "accountant",
             "Transport manager": "transport_manager", "Warden": "warden", "Driver": "driver"}
DayStatus = Literal["present", "absent", "late", "leave"]


class StaffIn(ApiIn):
    name: str = Field(min_length=2, max_length=120)
    role: StaffRole
    subjects: list[str] = Field([], max_length=10)
    phone: Phone
    email: Email | None = None
    qualification: str = Field("", max_length=200)
    joined_on: date
    employee_no: str | None = Field(None, max_length=40, description="Made for you when empty")
    salary_paise: int | None = Field(None, ge=0, le=10**10)


class StaffPatch(ApiIn):
    name: str | None = Field(None, min_length=2, max_length=120)
    subjects: list[str] | None = Field(None, max_length=10)
    qualification: str | None = Field(None, max_length=200)
    joined_on: date | None = None
    salary_paise: int | None = Field(None, ge=0, le=10**10)


class ExitIn(ApiIn):
    left_on: date
    reason: str = Field(min_length=2, max_length=300)


class StaffOut(Api):
    id: UUID
    employee_no: str
    name: str
    role: str
    subjects: list[str]
    phone: str | None
    email: str | None
    qualification: str
    joined_on: date
    left_on: date | None
    exit_reason: str
    salary_paise: int | None = Field(description="Empty when you may not see salaries")
    today: str | None
    has_sign_in: bool


class Load(Api):
    class_id: UUID
    class_label: str
    subject: str
    periods_per_week: int


class StaffFull(StaffOut):
    teaches: list[Load]
    class_teacher_of: list[str]


class Mark(ApiIn):
    staff_id: UUID
    status: DayStatus


class DayIn(ApiIn):
    date: date
    marks: list[Mark] = Field(min_length=1, max_length=500)


class DayRow(Api):
    staff_id: UUID
    name: str
    role: str
    status: str | None


def staff_out(db: Session, me: Principal, rows: list[StaffProfile]) -> list[StaffOut]:
    day = dict(db.execute(select(StaffAttendance.staff_id, StaffAttendance.status).where(
        StaffAttendance.staff_id.in_([s.id for s in rows]), StaffAttendance.date == today())).all())
    out = []
    for s in rows:
        base = {k: getattr(s, k) for k in ("id", "employee_no", "name", "role", "subjects", "phone", "email", "qualification",
                                           "joined_on", "left_on", "exit_reason")}
        out.append(StaffOut(**base, salary_paise=s.salary_paise if me.can("staff.salary") else None,
                            today=day.get(s.id), has_sign_in=s.user_id is not None))
    return out


def full(db: Session, me: Principal, s: StaffProfile) -> StaffFull:
    loads = db.execute(select(ClassSubject, SchoolClass).join(SchoolClass, SchoolClass.id == ClassSubject.class_id)
                       .where(ClassSubject.teacher_id == s.id).order_by(SchoolClass.grade, SchoolClass.section))
    led = db.scalars(select(SchoolClass).where(SchoolClass.class_teacher_id == s.id))
    return StaffFull(**staff_out(db, me, [s])[0].model_dump(), class_teacher_of=[c.label for c in led], teaches=[
        Load(class_id=c.id, class_label=c.label, subject=o.subject, periods_per_week=o.periods_per_week) for o, c in loads])


@router.get("/staff")
def list_staff(me: Viewer, db: Db, q: str = "", role: str = "", left: bool = False, cursor: str | None = None,
               limit: Limit = 50) -> Page[StaffOut]:
    stmt = select(StaffProfile).where(StaffProfile.left_on.is_not(None) if left else StaffProfile.left_on.is_(None))
    if role:
        stmt = stmt.where(StaffProfile.role == role)
    if q:
        stmt = stmt.where(or_(StaffProfile.name.ilike(like(q)), StaffProfile.employee_no.ilike(like(q)),
                              StaffProfile.phone.ilike(like(q))))
    rows, nxt, total = paginate(db, stmt, [StaffProfile.name, StaffProfile.id], cursor, limit)
    return Page(items=staff_out(db, me, rows), next_cursor=nxt, total=total)


@router.post("/staff", status_code=201)
def add_staff(body: StaffIn, me: Editor, db: Db) -> StaffFull:
    if db.scalar(select(StaffProfile.id).where(StaffProfile.phone == body.phone, StaffProfile.left_on.is_(None))):
        raise ApiError(409, "staff.duplicate", "Someone with this phone is already on the staff list.",
                       {"fields": {"phone": "Already used"}})
    if body.employee_no and db.scalar(select(StaffProfile.id).where(StaffProfile.employee_no == body.employee_no)):
        raise ApiError(409, "staff.number_taken", "This employee number is already used.",
                       {"fields": {"employeeNo": "Already used"}})
    data = body.model_dump()
    if data["salary_paise"] is not None:
        me.need("staff.salary")
    while not data["employee_no"]:
        guess = f"EMP-{next_number(db, 'employee') + 100}"
        if not db.scalar(select(StaffProfile.id).where(StaffProfile.employee_no == guess)):
            data["employee_no"] = guess
    s = StaffProfile(**data)
    db.add(s)
    db.flush()
    if key := APP_ROLES.get(s.role):
        s.user_id = UUID(core_client.core.add_staff(me.school_id, s.name, s.phone, s.email, key))
    audit(db, me, "staff.added", "staff", s.id, role=s.role)
    db.commit()
    return full(db, me, s)


@router.get("/staff/{staff_id}")
def one_staff(staff_id: UUID, me: Viewer, db: Db) -> StaffFull:
    return full(db, me, get(db, StaffProfile, staff_id, "staff"))


@router.patch("/staff/{staff_id}")
def change_staff(staff_id: UUID, body: StaffPatch, me: Editor, db: Db) -> StaffFull:
    """Phone and email are sign-in details, so they change in Users and roles, not here."""
    s, changes = get(db, StaffProfile, staff_id, "staff", lock=True), body.model_dump(exclude_unset=True)
    if "salary_paise" in changes:
        me.need("staff.salary")
    for k, v in changes.items():
        if v is not None or k == "salary_paise":
            setattr(s, k, v)
    audit(db, me, "staff.updated", "staff", s.id, fields=sorted(changes))
    db.commit()
    return full(db, me, s)


@router.post("/staff/{staff_id}/exit")
def staff_exit(staff_id: UUID, body: ExitIn, me: Editor, db: Db) -> StaffFull:
    """Leaves the staff list, loses the sign-in, and their periods and classes become open."""
    s = get(db, StaffProfile, staff_id, "staff", lock=True)
    if s.left_on:
        raise ApiError(409, "staff.left", "This person has already left.")
    if s.user_id == me.user_id:
        raise ApiError(409, "staff.self", "You cannot do this for yourself.")
    if not s.joined_on <= body.left_on <= today():
        raise invalid("leftOn", "Must be between the joining date and today")
    s.left_on, s.exit_reason = body.left_on, body.reason
    for model, col in ((SchoolClass, "class_teacher_id"), (ClassSubject, "teacher_id"), (TimetableSlot, "teacher_id")):
        for row in db.scalars(select(model).where(getattr(model, col) == s.id)):
            setattr(row, col, None)
    if s.user_id:
        core_client.core.staff_left(me.school_id, s.user_id)
    audit(db, me, "staff.left", "staff", s.id, reason=body.reason)
    emit(db, "staff.left.v1", staffId=str(s.id))
    db.commit()
    return full(db, me, s)


@router.get("/staff-attendance")
def staff_day(me: Viewer, db: Db, day: date | None = None) -> list[DayRow]:
    day = day or today()
    marks = dict(db.execute(select(StaffAttendance.staff_id, StaffAttendance.status).where(StaffAttendance.date == day)).all())
    rows = db.scalars(select(StaffProfile).where(StaffProfile.joined_on <= day, or_(
        StaffProfile.left_on.is_(None), StaffProfile.left_on >= day)).order_by(StaffProfile.name))
    return [DayRow(staff_id=s.id, name=s.name, role=s.role, status=marks.get(s.id)) for s in rows]


@router.put("/staff-attendance")
def mark_staff(body: DayIn, me: Editor, db: Db) -> list[DayRow]:
    if body.date > today():
        raise invalid("date", "Cannot be in the future")
    marks = {m.staff_id: m.status for m in body.marks}
    known = db.scalar(select(func.count()).select_from(StaffProfile).where(StaffProfile.id.in_(marks)))
    if known != len(marks):
        raise ApiError(404, "staff.not_found", "Someone in this list was not found.")
    for sid, status in marks.items():
        db.execute(insert(StaffAttendance).values(staff_id=sid, date=body.date, status=status).on_conflict_do_update(
            index_elements=[StaffAttendance.staff_id, StaffAttendance.date], set_={"status": status}))
    audit(db, me, "staff.attendance_saved", "staff_attendance", body.date, count=len(marks))
    db.commit()
    return staff_day(me, db, body.date)
