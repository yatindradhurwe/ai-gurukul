"""The catalogue, a provider's own courses, Kwark's review, and joining a course."""

from datetime import datetime
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends
from pydantic import Field
from sqlalchemy import or_, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from ..api import Api, ApiIn, Limit, Page, like, paginate
from ..db import get_db
from ..deps import Me, Principal, can
from ..errors import ApiError, not_found
from ..models import Course, Enrolment
from ..records import audit, emit

router = APIRouter(prefix="/v1", tags=["Courses"])
Db = Annotated[Session, Depends(get_db)]
Provider, Reviewer = Annotated[Principal, can("courses.sell")], Annotated[Principal, can("courses.review")]


class CourseIn(ApiIn):
    title: str = Field(min_length=1, max_length=200)
    summary: str = Field("", max_length=5000)
    category: str = Field(min_length=1, max_length=80)
    language: str = Field("English", max_length=40)
    price_paise: int = Field(0, ge=0, le=100_000_00, description="0 = free")


class CourseOut(Api):
    id: UUID
    title: str
    summary: str
    category: str
    language: str
    price_paise: int
    provider_name: str


class OwnCourse(CourseOut):
    status: str = Field(description="draft, in_review or live")
    review_note: str


class ReviewIn(ApiIn):
    approve: bool
    note: str = Field("", max_length=1000, description="Needed when it is not approved")


class EnrolmentOut(Api):
    id: UUID
    course: CourseOut
    created_at: datetime


# ---- open to everyone, also without signing in

@router.get("/courses")
def catalogue(db: Db, q: str = "", category: str = "", cursor: str | None = None, limit: Limit = 50) -> Page[CourseOut]:
    """Approved courses."""
    s = select(Course).where(Course.status == "live")
    if q.strip():
        s = s.where(or_(Course.title.ilike(like(q)), Course.provider_name.ilike(like(q))))
    if category:
        s = s.where(Course.category == category)
    rows, nxt, total = paginate(db, s, [Course.title, Course.id], cursor, limit)
    return Page[CourseOut](items=rows, next_cursor=nxt, total=total)


@router.get("/courses/{course_id}")
def course(course_id: UUID, db: Db) -> CourseOut:
    c = db.get(Course, course_id)
    if not c or c.status != "live":
        raise not_found("course")
    return CourseOut.model_validate(c)


# ---- providers

def _own(db: Session, me: Principal, course_id: UUID) -> Course:
    c = db.scalar(select(Course).where(Course.id == course_id, Course.provider_id == me.user_id).with_for_update())
    if not c:
        raise not_found("course")
    return c


@router.get("/my/courses")
def my_courses(me: Provider, db: Db, cursor: str | None = None, limit: Limit = 50) -> Page[OwnCourse]:
    q = select(Course).where(Course.provider_id == me.user_id)
    rows, nxt, total = paginate(db, q, [Course.created_at, Course.id], cursor, limit, desc=True)
    return Page[OwnCourse](items=rows, next_cursor=nxt, total=total)


@router.post("/my/courses", status_code=201)
def add_course(body: CourseIn, me: Provider, db: Db) -> OwnCourse:
    c = Course(**body.model_dump(), provider_id=me.user_id, provider_name=me.name)
    db.add(c)
    db.flush()
    audit(db, me, "course.added", "course", c.id, title=c.title)
    db.commit()
    return OwnCourse.model_validate(c)


@router.put("/my/courses/{course_id}")
def change_course(course_id: UUID, body: CourseIn, me: Provider, db: Db) -> OwnCourse:
    """A live course goes back to draft, because Kwark has only approved the old text and price."""
    c = _own(db, me, course_id)
    if c.status == "in_review":
        raise ApiError(409, "course.in_review", "Kwark is checking this course. You can change it after that.")
    for k, v in body.model_dump().items():
        setattr(c, k, v)
    c.status = "draft"
    audit(db, me, "course.changed", "course", c.id)
    db.commit()
    return OwnCourse.model_validate(c)


@router.post("/my/courses/{course_id}/submit")
def submit(course_id: UUID, me: Provider, db: Db) -> OwnCourse:
    """Sends a draft to Kwark for review."""
    c = _own(db, me, course_id)
    if c.status != "draft":
        raise ApiError(409, "course.not_draft", "Only a draft can be sent for review.")
    c.status, c.review_note = "in_review", ""
    audit(db, me, "course.submitted", "course", c.id)
    db.commit()
    return OwnCourse.model_validate(c)


# ---- Kwark

@router.get("/review/courses")
def waiting(me: Reviewer, db: Db, cursor: str | None = None, limit: Limit = 50) -> Page[OwnCourse]:
    q = select(Course).where(Course.status == "in_review")
    rows, nxt, total = paginate(db, q, [Course.created_at, Course.id], cursor, limit)
    return Page[OwnCourse](items=rows, next_cursor=nxt, total=total)


@router.post("/review/courses/{course_id}")
def review(course_id: UUID, body: ReviewIn, me: Reviewer, db: Db) -> OwnCourse:
    if not body.approve and not body.note:
        raise ApiError(422, "request.invalid", "Some fields need a fix.", {"fields": {"note": "Say what the provider should change"}})
    c = db.scalar(select(Course).where(Course.id == course_id).with_for_update())
    if not c:
        raise not_found("course")
    if c.status != "in_review":
        raise ApiError(409, "course.not_in_review", "This course is not waiting for review.")
    c.status, c.review_note = ("live" if body.approve else "draft"), body.note
    audit(db, me, "course.reviewed", "course", c.id, approved=body.approve)
    emit(db, "course.reviewed.v1", courseId=str(c.id), providerId=str(c.provider_id), approved=body.approve)
    db.commit()
    return OwnCourse.model_validate(c)


# ---- learners

@router.post("/courses/{course_id}/enrol", status_code=204)
def enrol(course_id: UUID, me: Me, db: Db) -> None:
    """Joins a free course. Joining twice counts once."""
    c = db.scalar(select(Course).where(Course.id == course_id, Course.status == "live").with_for_update(read=True))
    if not c:
        raise not_found("course")
    if c.price_paise:
        raise ApiError(409, "payment.not_connected", "Online payment is not connected yet, so only free courses can be joined.")
    new = db.scalar(insert(Enrolment).values(course_id=c.id, user_id=me.user_id).on_conflict_do_nothing().returning(Enrolment.id))
    if new:
        audit(db, me, "course.joined", "course", c.id)
    db.commit()


@router.get("/my/enrolments")
def my_enrolments(me: Me, db: Db, cursor: str | None = None, limit: Limit = 50) -> Page[EnrolmentOut]:
    q = select(Enrolment, Course).join(Course, Course.id == Enrolment.course_id).where(Enrolment.user_id == me.user_id)
    rows, nxt, total = paginate(db, q, [Enrolment.created_at, Enrolment.id], cursor, limit, desc=True)
    items = [EnrolmentOut(id=e.id, course=CourseOut.model_validate(c), created_at=e.created_at) for e, c in rows]
    return Page[EnrolmentOut](items=items, next_cursor=nxt, total=total)
