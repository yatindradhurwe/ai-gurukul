"""Inventory, home-screen numbers and search."""

from datetime import date
from typing import Annotated, Literal
from uuid import UUID, uuid4

from fastapi import APIRouter, Header
from pydantic import Field
from sqlalchemy import func, or_, select

from ..api import Api, ApiIn, Limit, Page, like, paginate
from ..deps import Db, Me, Principal, can, today
from ..errors import ApiError
from ..records import audit
from .attendance import Day, whole_school
from .common import get, invalid, my_class_ids, my_staff
from .models import (
    Approval,
    ClassSubject,
    InventoryItem,
    InventoryMovement,
    LeaveRequest,
    SchoolClass,
    StaffAttendance,
    StaffProfile,
    Student,
    TimetableSlot,
)
from .timetable import DayOut, day_for

router = APIRouter(prefix="/v1", tags=["Office"])
Viewer = Annotated[Principal, can("inventory.view")]
Editor = Annotated[Principal, can("inventory.edit")]


class ItemIn(ApiIn):
    name: str = Field(min_length=2, max_length=120)
    category: Literal["Library", "Lab", "Sports", "Furniture", "Stationery", "Other"]
    unit: str = Field("pcs", max_length=20)
    low_at: int = Field(0, ge=0, le=1_000_000, description="Warn when stock is at or below this")
    location: str = Field("", max_length=80)


class ItemOut(ItemIn):
    id: UUID
    stock: int
    low: bool


class MoveIn(ApiIn):
    kind: Literal["received", "issued", "returned", "written_off"]
    quantity: int = Field(ge=1, le=100_000)
    person: str = Field("", max_length=120, description="Who it was issued to")
    due_on: date | None = None
    issue_id: UUID | None = Field(None, description="For a return: the issue it closes")
    note: str = Field("", max_length=300)


class MoveOut(Api):
    id: UUID
    item_id: UUID
    item: str
    kind: str
    quantity: int
    person: str
    due_on: date | None
    note: str
    by_name: str
    still_out: int = Field(0, description="For an issue: how many have not come back")


class Step(Api):
    key: str
    label: str
    done: bool


class SchoolHome(Api):
    students: int
    teachers: int
    other_staff: int
    staff_present: int
    staff_marked: int
    classes: int
    waiting_approvals: int
    leave_waiting: int
    attendance: Day
    setup: list[Step]


class ToMark(Api):
    class_id: UUID
    class_label: str


class TeacherHome(Api):
    day: DayOut
    registers_to_mark: list[ToMark]
    student_leave_waiting: int


class Hit(Api):
    kind: str
    id: UUID
    title: str
    sub: str


def item_out(i: InventoryItem) -> ItemOut:
    base = {k: getattr(i, k) for k in ("id", "name", "category", "unit", "low_at", "location", "stock")}
    return ItemOut(**base, low=i.stock <= i.low_at)


def moves_out(db, rows: list[tuple[InventoryMovement, str]]) -> list[MoveOut]:
    issues = [m.id for m, _ in rows if m.kind == "issued"]
    back = dict(db.execute(select(InventoryMovement.issue_id, func.sum(InventoryMovement.quantity)).where(
        InventoryMovement.issue_id.in_(issues)).group_by(InventoryMovement.issue_id)).all())
    fields = ("id", "item_id", "kind", "quantity", "person", "due_on", "note", "by_name")
    return [MoveOut(**{k: getattr(m, k) for k in fields}, item=name,
                    still_out=m.quantity - back.get(m.id, 0) if m.kind == "issued" else 0) for m, name in rows]


@router.get("/inventory")
def list_items(me: Viewer, db: Db, q: str = "", category: str = "", low: bool = False, cursor: str | None = None,
               limit: Limit = 50) -> Page[ItemOut]:
    stmt = select(InventoryItem)
    if q:
        stmt = stmt.where(InventoryItem.name.ilike(like(q)))
    if category:
        stmt = stmt.where(InventoryItem.category == category)
    if low:
        stmt = stmt.where(InventoryItem.stock <= InventoryItem.low_at)
    rows, nxt, total = paginate(db, stmt, [InventoryItem.name, InventoryItem.id], cursor, limit)
    return Page(items=[item_out(i) for i in rows], next_cursor=nxt, total=total)


@router.post("/inventory", status_code=201)
def add_item(body: ItemIn, me: Editor, db: Db) -> ItemOut:
    if db.scalar(select(InventoryItem.id).where(func.lower(InventoryItem.name) == body.name.lower())):
        raise ApiError(409, "item.exists", "This item is already on the list.", {"fields": {"name": "Already used"}})
    i = InventoryItem(id=uuid4(), stock=0, **body.model_dump())
    db.add(i)
    audit(db, me, "inventory.item_added", "inventory_item", i.id, name=i.name)
    db.commit()
    return item_out(i)


@router.post("/inventory/{item_id}/movements", status_code=201)
def move(item_id: UUID, body: MoveIn, me: Editor, db: Db,
         idempotency_key: Annotated[str | None, Header(max_length=80)] = None) -> MoveOut:
    """Stock only changes through here. Send an Idempotency-Key to make a retry harmless."""
    i = get(db, InventoryItem, item_id, "item", lock=True)
    if idempotency_key and (old := db.scalar(select(InventoryMovement).where(InventoryMovement.idempotency_key == idempotency_key))):
        return moves_out(db, [(old, i.name)])[0]
    if body.kind == "issued" and not body.person:
        raise invalid("person", "Who is it issued to?")
    if body.kind == "returned":
        issue = db.get(InventoryMovement, body.issue_id) if body.issue_id else None
        if not issue or issue.item_id != i.id or issue.kind != "issued":
            raise invalid("issueId", "Choose the issue this return is for")
        if body.quantity > moves_out(db, [(issue, i.name)])[0].still_out:
            raise invalid("quantity", "More than was issued")
    elif body.issue_id:
        raise invalid("issueId", "Only for returns")
    change = body.quantity if body.kind in ("received", "returned") else -body.quantity
    if i.stock + change < 0:
        raise ApiError(409, "item.not_enough", f"Only {i.stock} {i.unit} in stock.")
    i.stock += change
    m = InventoryMovement(id=uuid4(), item_id=i.id, by_name=me.name, idempotency_key=idempotency_key, **body.model_dump())
    db.add(m)
    audit(db, me, f"inventory.{body.kind}", "inventory_item", i.id, quantity=body.quantity, person=body.person)
    db.commit()
    return moves_out(db, [(m, i.name)])[0]


@router.get("/inventory-movements")
def movements(me: Viewer, db: Db, item_id: UUID | None = None, kind: str = "", cursor: str | None = None,
              limit: Limit = 50) -> Page[MoveOut]:
    stmt = select(InventoryMovement, InventoryItem.name).join(InventoryItem, InventoryItem.id == InventoryMovement.item_id)
    if item_id:
        stmt = stmt.where(InventoryMovement.item_id == item_id)
    if kind:
        stmt = stmt.where(InventoryMovement.kind == kind)
    rows, nxt, total = paginate(db, stmt, [InventoryMovement.created_at, InventoryMovement.id], cursor, limit, desc=True)
    return Page(items=moves_out(db, rows), next_cursor=nxt, total=total)


# ---------------------------------------------------------------- home screens


@router.get("/dashboard/school")
def school_home(me: Annotated[Principal, can("attendance.manage")], db: Db) -> SchoolHome:
    def n(model, *where) -> int:
        return db.scalar(select(func.count()).select_from(model).where(*where))

    here, teacher = StaffProfile.left_on.is_(None), StaffProfile.role == "Teacher"
    students, teachers, classes = n(Student, Student.status == "active"), n(StaffProfile, here, teacher), n(SchoolClass)
    marked = dict(db.execute(select(StaffAttendance.status, func.count()).where(
        StaffAttendance.date == today()).group_by(StaffAttendance.status)).all())
    steps = [("classes", "Add classes and sections", classes), ("teachers", "Add teachers", teachers),
             ("students", "Add or import students", students), ("subjects", "Set who teaches what", n(ClassSubject)),
             ("timetable", "Build the timetable", n(TimetableSlot))]
    return SchoolHome(
        students=students, teachers=teachers, other_staff=n(StaffProfile, here) - teachers, classes=classes,
        staff_present=marked.get("present", 0) + marked.get("late", 0), staff_marked=sum(marked.values()),
        waiting_approvals=n(Approval, Approval.status == "waiting"), leave_waiting=n(LeaveRequest, LeaveRequest.status == "waiting"),
        attendance=whole_school(me, db), setup=[Step(key=k, label=label, done=bool(v)) for k, label, v in steps])


@router.get("/dashboard/teacher")
def teacher_home(me: Annotated[Principal, can("attendance.mark")], db: Db) -> TeacherHome:
    staff = my_staff(db, me)
    if not staff:
        raise ApiError(409, "staff.not_listed", "You are not on this school's staff list. Ask the office to add you.")
    day, mine = whole_school(me, db), my_class_ids(db, me)
    kids = select(Student.id)
    if mine is not None:
        kids = kids.where(Student.class_id.in_(mine))
    return TeacherHome(
        day=day_for(db, me, today(), "teacher", staff.id),
        registers_to_mark=[ToMark(class_id=c.class_id, class_label=c.class_label) for c in day.classes if not c.saved and c.students]
        if day.school_day else [],
        student_leave_waiting=db.scalar(select(func.count()).select_from(LeaveRequest).where(
            LeaveRequest.status == "waiting", LeaveRequest.student_id.in_(kids))))


@router.get("/search")
def search(me: Me, db: Db, q: str) -> list[Hit]:
    """Students, staff and classes of the active school that you may open."""
    if len(q.strip()) < 2:
        return []
    out = []
    if me.can("students.view"):
        stmt, mine = select(Student).where(or_(Student.name.ilike(like(q)), Student.admission_no.ilike(like(q)))), my_class_ids(db, me)
        if mine is not None:
            stmt = stmt.where(Student.class_id.in_(mine))
        out += [Hit(kind="student", id=s.id, title=s.name, sub=f"{s.klass.label if s.klass else 'No class'} · {s.admission_no}")
                for s in db.scalars(stmt.where(Student.status == "active").order_by(Student.name).limit(8))]
    if me.can("staff.view"):
        out += [Hit(kind="staff", id=s.id, title=s.name, sub=s.role) for s in db.scalars(
            select(StaffProfile).where(StaffProfile.name.ilike(like(q)), StaffProfile.left_on.is_(None)).limit(8))]
    if me.can("classes.edit"):
        out += [Hit(kind="class", id=c.id, title=f"Class {c.label}", sub=c.class_teacher.name if c.class_teacher else "")
                for c in db.scalars(select(SchoolClass).where((SchoolClass.grade + "-" + SchoolClass.section).ilike(like(q))).limit(8))]
    return out
