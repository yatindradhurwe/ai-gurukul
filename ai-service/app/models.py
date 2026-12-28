from datetime import date, datetime
from uuid import UUID, uuid4

from sqlalchemy import BigInteger, CheckConstraint, ForeignKey, Identity, String, UniqueConstraint, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .api import now
from .db import Base

CURRENT_SCHOOL = "nullif(current_setting('app.school_id', true), '')::uuid"


class Tenant:
    """A table that belongs to a school. The database fills school_id in and its policy guards it (see db.py)."""

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4, sort_order=-2)
    school_id: Mapped[UUID] = mapped_column(server_default=text(CURRENT_SCHOOL), index=True, sort_order=-1)
    created_at: Mapped[datetime] = mapped_column(default=now, sort_order=99)


class Thread(Tenant, Base):
    """One conversation of one person with Joy."""

    __tablename__ = "threads"
    user_id: Mapped[UUID] = mapped_column(index=True)
    title: Mapped[str] = mapped_column(String(120))
    messages: Mapped[list["Message"]] = relationship(order_by="Message.number", cascade="all, delete-orphan")


class Message(Tenant, Base):
    __tablename__ = "messages"
    __table_args__ = (CheckConstraint("author in ('person','joy')", name="author"),)
    number: Mapped[int] = mapped_column(BigInteger, Identity())  # the order in a conversation
    thread_id: Mapped[UUID] = mapped_column(ForeignKey("threads.id", ondelete="CASCADE"), index=True)
    user_id: Mapped[UUID]
    author: Mapped[str] = mapped_column(String(10))
    text: Mapped[str]
    input_tokens: Mapped[int] = mapped_column(default=0)
    output_tokens: Mapped[int] = mapped_column(default=0)


class DailyUse(Tenant, Base):
    """Questions one person asked on one day in India. Kept apart, so deleting a conversation does not give questions back."""

    __tablename__ = "daily_use"
    __table_args__ = (UniqueConstraint("user_id", "day"),)
    user_id: Mapped[UUID]
    day: Mapped[date]
    questions: Mapped[int]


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
