from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import BigInteger, CheckConstraint, ForeignKey, Identity, Index, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from .api import now
from .db import Base


class Course(Base):
    """draft -> in_review -> live, or back to draft with a reason."""

    __tablename__ = "courses"
    __table_args__ = (
        CheckConstraint("status in ('draft','in_review','live')", name="status"), CheckConstraint("price_paise >= 0", name="price"),
        Index("ix_courses_live", "title", "id", postgresql_where="status = 'live'"),
    )
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    provider_id: Mapped[UUID] = mapped_column(index=True)  # a user of core-service
    provider_name: Mapped[str]
    title: Mapped[str] = mapped_column(String(200))
    summary: Mapped[str] = mapped_column(default="")
    category: Mapped[str] = mapped_column(String(80))
    language: Mapped[str] = mapped_column(String(40), default="English")
    price_paise: Mapped[int] = mapped_column(BigInteger, default=0)
    status: Mapped[str] = mapped_column(String(20), default="draft")
    review_note: Mapped[str] = mapped_column(default="")
    created_at: Mapped[datetime] = mapped_column(default=now)


class Enrolment(Base):
    __tablename__ = "enrolments"
    __table_args__ = (UniqueConstraint("course_id", "user_id"),)
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    course_id: Mapped[UUID] = mapped_column(ForeignKey("courses.id"), index=True)
    user_id: Mapped[UUID] = mapped_column(index=True)
    created_at: Mapped[datetime] = mapped_column(default=now)


class AuditOutbox(Base):
    """Activity rows waiting to be sent to core-service."""

    __tablename__ = "audit_outbox"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    at: Mapped[datetime] = mapped_column(default=now, index=True)
    school_id: Mapped[UUID | None]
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
    school_id: Mapped[UUID | None]
    payload: Mapped[dict]
    at: Mapped[datetime] = mapped_column(default=now)
