from datetime import date, datetime
from uuid import UUID, uuid4

from sqlalchemy import (
    BigInteger,
    CheckConstraint,
    ForeignKey,
    Identity,
    Index,
    String,
    UniqueConstraint,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .api import now
from .db import Base

CURRENT_SCHOOL = "nullif(current_setting('app.school_id', true), '')::uuid"


class Tenant:
    """A table that belongs to a school. The database fills school_id in and its policy guards it (see db.py)."""

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4, sort_order=-2)
    school_id: Mapped[UUID] = mapped_column(server_default=text(CURRENT_SCHOOL), index=True, sort_order=-1)
    created_at: Mapped[datetime] = mapped_column(default=now, sort_order=99)


class Book(Tenant, Base):
    __tablename__ = "books"
    title: Mapped[str] = mapped_column(String(200))
    subject: Mapped[str] = mapped_column(String(80))
    grade: Mapped[str] = mapped_column(String(10))  # Nursery, LKG, UKG, 1..12, as in school-service
    language: Mapped[str] = mapped_column(String(40), default="English")
    published: Mapped[bool] = mapped_column(default=False)
    chapters: Mapped[list["Chapter"]] = relationship(order_by="Chapter.number", cascade="all, delete-orphan")


class Chapter(Tenant, Base):
    __tablename__ = "chapters"
    __table_args__ = (UniqueConstraint("book_id", "number"),)
    book_id: Mapped[UUID] = mapped_column(ForeignKey("books.id", ondelete="CASCADE"), index=True)
    number: Mapped[int]
    title: Mapped[str] = mapped_column(String(200))
    body: Mapped[str] = mapped_column(default="")


class Homework(Tenant, Base):
    """Set for one class. class_id and class_label come from school-service."""

    __tablename__ = "homework"
    __table_args__ = (CheckConstraint("max_marks between 1 and 1000", name="max_marks"), Index("ix_homework_class_due", "class_id", "due_on"))
    class_id: Mapped[UUID]
    class_label: Mapped[str] = mapped_column(String(30))
    subject: Mapped[str] = mapped_column(String(80))
    title: Mapped[str] = mapped_column(String(200))
    instructions: Mapped[str] = mapped_column(default="")
    due_on: Mapped[date]
    max_marks: Mapped[int]
    set_by: Mapped[UUID]
    set_by_name: Mapped[str]


class Submission(Tenant, Base):
    """What one child handed in. Handing in again replaces it until it has marks."""

    __tablename__ = "submissions"
    __table_args__ = (UniqueConstraint("homework_id", "student_id"),)
    homework_id: Mapped[UUID] = mapped_column(ForeignKey("homework.id", ondelete="CASCADE"), index=True)
    student_id: Mapped[UUID] = mapped_column(index=True)
    student_name: Mapped[str]
    text: Mapped[str]
    handed_in_at: Mapped[datetime]
    marks: Mapped[int | None]
    remark: Mapped[str] = mapped_column(default="")
    marked_at: Mapped[datetime | None]


class AuditOutbox(Base):
    """Activity rows waiting to be sent to core-service."""

    __tablename__ = "audit_outbox"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    at: Mapped[datetime] = mapped_column(default=now, index=True)
    school_id: Mapped[UUID]
    actor_id: Mapped[UUID | None]
    actor_name: Mapped[str] = mapped_column(default="")
    ip: Mapped[str] = mapped_column(default="")
    action: Mapped[str]
    entity: Mapped[str] = mapped_column(default="")
    entity_id: Mapped[str] = mapped_column(default="")
    details: Mapped[dict] = mapped_column(default=dict)


class OutboxEvent(Base):
    """What happened here, in order, for other services."""

    __tablename__ = "outbox_events"
    id: Mapped[int] = mapped_column(BigInteger, Identity(), primary_key=True)
    type: Mapped[str]
    school_id: Mapped[UUID]
    payload: Mapped[dict]
    at: Mapped[datetime] = mapped_column(default=now)


# Their policy also lets the service itself in, when it opens the database without a school (relay, events).
OUTBOXES = {"audit_outbox", "outbox_events"}
