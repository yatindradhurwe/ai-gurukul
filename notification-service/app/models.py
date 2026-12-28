from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import BigInteger, CheckConstraint, ForeignKey, Identity, String, text
from sqlalchemy.orm import Mapped, mapped_column

from .api import now
from .db import Base

CURRENT_SCHOOL = "nullif(current_setting('app.school_id', true), '')::uuid"


class Tenant:
    """A table that belongs to a school. The database fills school_id in and its policy guards it (see db.py)."""

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4, sort_order=-2)
    school_id: Mapped[UUID] = mapped_column(server_default=text(CURRENT_SCHOOL), index=True, sort_order=-1)
    created_at: Mapped[datetime] = mapped_column(default=now, sort_order=99)


class Message(Tenant, Base):
    """Either for one person (to_user) or a notice for everyone or some roles (to_roles)."""

    __tablename__ = "messages"
    __table_args__ = (CheckConstraint("(to_user is null) <> (to_roles is null)", name="one_audience"),)
    to_user: Mapped[UUID | None] = mapped_column(index=True)
    to_roles: Mapped[list | None]  # role keys of core-service, or ["everyone"]
    title: Mapped[str] = mapped_column(String(200))
    body: Mapped[str] = mapped_column(default="")
    link: Mapped[str] = mapped_column(String(300), default="")  # a page of the website, such as /parent/school
    from_user: Mapped[UUID | None]
    from_name: Mapped[str]
    created_at: Mapped[datetime] = mapped_column(default=now, index=True, sort_order=99)


class Read(Base):
    """Who has read what."""

    __tablename__ = "message_reads"
    message_id: Mapped[UUID] = mapped_column(ForeignKey("messages.id", ondelete="CASCADE"), primary_key=True)
    user_id: Mapped[UUID] = mapped_column(primary_key=True)
    school_id: Mapped[UUID] = mapped_column(server_default=text(CURRENT_SCHOOL))
    at: Mapped[datetime] = mapped_column(default=now)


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
