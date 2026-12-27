"""Homework: a teacher sets it for a class, a child hands it in, the teacher gives marks."""

from datetime import date, datetime
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter
from pydantic import Field
from sqlalchemy import select

from .. import school_client
from ..api import Api, ApiIn, Limit, Page, now, paginate
from ..config import INDIA
from ..deps import Db, Principal, can, today
from ..errors import ApiError, not_found
from ..models import Homework, Submission
from ..records import audit, emit

router = APIRouter(prefix="/v1", tags=["Homework"])
Reader, Editor = Annotated[Principal, can("learning.view")], Annotated[Principal, can("learning.edit")]


class ClassOut(Api):
    id: UUID
    label: str


class HomeworkIn(ApiIn):
    class_id: UUID
    subject: str = Field(min_length=1, max_length=80)
    title: str = Field(min_length=1, max_length=200)
    instructions: str = Field("", max_length=20_000)
    due_on: date
    max_marks: int = Field(10, ge=1, le=1000)


class HomeworkOut(Api):
    id: UUID
    class_id: UUID
    class_label: str
    subject: str
    title: str
    instructions: str
    due_on: date
    max_marks: int
    set_by_name: str


class SubmissionIn(ApiIn):
    text: str = Field(min_length=1, max_length=50_000)


class SubmissionOut(Api):
    id: UUID
    student_id: UUID
    student_name: str
    text: str
    handed_in_at: datetime
    late: bool
    marks: int | None
    remark: str


class HomeworkFull(HomeworkOut):
    submissions: list[SubmissionOut] = Field(description="All of them for a teacher; only the own ones for a child or parent")


class MarksIn(ApiIn):
    marks: int = Field(ge=0, le=1000)
    remark: str = Field("", max_length=2000)


def my_classes(me: Principal) -> dict[UUID, str]:
    """Class id and label. Office staff get every class, teachers those they lead or teach, families their children's."""
    r = school_client.school.roster(me.school_id, me.user_id, me.student_ids)
    labels = {UUID(c["id"]): c["label"] for c in r["classes"]}
    if me.role in ("student", "parent"):
        mine = {UUID(i) for i in r["studentClasses"].values()}
    elif me.can("classes.edit", "attendance.manage"):
        return labels
    else:
        mine = {UUID(i) for i in r["taughtClassIds"]}
    return {i: x for i, x in labels.items() if i in mine}


def _homework(db: Db, me: Principal, homework_id: UUID) -> Homework:
    h = db.get(Homework, homework_id)
    if not h or h.class_id not in my_classes(me):
        raise not_found("homework")
    return h


def _out(s: Submission, h: Homework) -> SubmissionOut:
    keys = ("id", "student_id", "student_name", "text", "handed_in_at", "marks", "remark")
    return SubmissionOut(**{k: getattr(s, k) for k in keys}, late=s.handed_in_at.astimezone(INDIA).date() > h.due_on)


@router.get("/classes")
def classes(me: Reader) -> list[ClassOut]:
    """The classes this person may see homework of."""
    return [ClassOut(id=i, label=x) for i, x in sorted(my_classes(me).items(), key=lambda c: c[1])]


@router.get("/homework")
def homework_list(me: Reader, db: Db, class_id: UUID | None = None, cursor: str | None = None, limit: Limit = 50) -> Page[HomeworkOut]:
    """Newest due day first."""
    mine = my_classes(me)
    q = select(Homework).where(Homework.class_id.in_([i for i in mine if class_id in (None, i)]))
    rows, nxt, total = paginate(db, q, [Homework.due_on, Homework.id], cursor, limit, desc=True)
    return Page[HomeworkOut](items=rows, next_cursor=nxt, total=total)


@router.post("/homework", status_code=201)
def set_homework(body: HomeworkIn, me: Editor, db: Db) -> HomeworkOut:
    label = my_classes(me).get(body.class_id)
    if not label:
        raise not_found("class")
    if body.due_on < today():
        raise ApiError(422, "request.invalid", "Some fields need a fix.", {"fields": {"dueOn": "This day is already over"}})
    h = Homework(**body.model_dump(), class_label=label, set_by=me.user_id, set_by_name=me.name)
    db.add(h)
    db.flush()
    audit(db, me, "homework.set", "homework", h.id, title=h.title, classLabel=label)
    emit(db, "homework.set.v1", homeworkId=str(h.id), classId=str(h.class_id), title=h.title, dueOn=h.due_on.isoformat())
    db.commit()
    return HomeworkOut.model_validate(h)


@router.get("/homework/{homework_id}")
def homework(homework_id: UUID, me: Reader, db: Db) -> HomeworkFull:
    h = _homework(db, me, homework_id)
    q = select(Submission).where(Submission.homework_id == h.id)
    if me.role in ("student", "parent"):
        q = q.where(Submission.student_id.in_(me.student_ids))
    rows = db.scalars(q.order_by(Submission.student_name))
    return HomeworkFull(**HomeworkOut.model_validate(h).model_dump(), submissions=[_out(s, h) for s in rows])


@router.put("/homework/{homework_id}/submission")
def hand_in(homework_id: UUID, body: SubmissionIn, me: Reader, db: Db) -> SubmissionOut:
    """Only the child. Can be changed until it has marks."""
    if me.role != "student" or not me.student_ids:
        raise ApiError(403, "auth.forbidden", "Only the student can hand in homework.")
    h = _homework(db, me, homework_id)
    # The homework row is the lock, so two taps on the button make one submission.
    db.execute(select(Homework.id).where(Homework.id == h.id).with_for_update())
    s = db.scalar(select(Submission).where(Submission.homework_id == h.id, Submission.student_id == me.student_ids[0]))
    if s and s.marks is not None:
        raise ApiError(409, "submission.marked", "This homework already has marks, so it cannot be changed.")
    if not s:
        s = Submission(homework_id=h.id, student_id=me.student_ids[0], student_name=me.name)
        db.add(s)
    s.text, s.handed_in_at = body.text, now()
    db.flush()
    audit(db, me, "homework.handed_in", "submission", s.id)
    db.commit()
    return _out(s, h)


@router.put("/submissions/{submission_id}/marks")
def give_marks(submission_id: UUID, body: MarksIn, me: Editor, db: Db) -> SubmissionOut:
    s = db.get(Submission, submission_id)
    if not s:
        raise not_found("submission")
    h = _homework(db, me, s.homework_id)
    if body.marks > h.max_marks:
        raise ApiError(422, "request.invalid", "Some fields need a fix.", {"fields": {"marks": f"The most is {h.max_marks}"}})
    # Same lock as handing in, so marks are never given to a text that changes underneath.
    db.execute(select(Homework.id).where(Homework.id == h.id).with_for_update())
    db.refresh(s)
    s.marks, s.remark, s.marked_at = body.marks, body.remark, now()
    audit(db, me, "homework.marked", "submission", s.id, marks=s.marks)
    emit(db, "homework.marked.v1", submissionId=str(s.id), studentId=str(s.student_id), marks=s.marks)
    db.commit()
    return _out(s, h)
