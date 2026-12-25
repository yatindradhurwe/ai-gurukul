from datetime import date, datetime, time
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


def pk() -> Mapped[UUID]:
    return mapped_column(primary_key=True, default=uuid4)


def created() -> Mapped[datetime]:
    return mapped_column(default=now)


def school_fk(**kw) -> Mapped[UUID]:
    return mapped_column(ForeignKey("schools.id"), index=True, **kw)


class Cell(Base):
    """A group of schools served by one copy of the school-side services."""

    __tablename__ = "cells"
    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    name: Mapped[str]
    region: Mapped[str]
    school_service_url: Mapped[str]
    is_default: Mapped[bool] = mapped_column(default=False)


class Plan(Base):
    __tablename__ = "plans"
    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    name: Mapped[str] = mapped_column(unique=True)
    price_paise: Mapped[int]  # per student per month
    shows_ads: Mapped[bool] = mapped_column(default=False)
    min_term_months: Mapped[int] = mapped_column(default=12)
    limits: Mapped[dict] = mapped_column(default=dict)
    active: Mapped[bool] = mapped_column(default=True)


class School(Base):
    __tablename__ = "schools"
    __table_args__ = (CheckConstraint("status in ('active','pilot','suspended')", name="status"),)
    id: Mapped[UUID] = pk()
    code: Mapped[str] = mapped_column(String(40), unique=True)
    name: Mapped[str]
    board: Mapped[str]
    medium: Mapped[str] = mapped_column(default="English")
    district: Mapped[str] = mapped_column(index=True)
    state: Mapped[str] = mapped_column(default="Chhattisgarh")
    address: Mapped[str] = mapped_column(default="")
    udise_code: Mapped[str | None] = mapped_column(String(11), unique=True)
    approx_students: Mapped[int] = mapped_column(default=0)
    status: Mapped[str] = mapped_column(default="active")
    plan_id: Mapped[str] = mapped_column(ForeignKey("plans.id"))
    licence_ends_on: Mapped[date | None]
    cell_id: Mapped[str] = mapped_column(ForeignKey("cells.id"))
    gov_unit_id: Mapped[UUID | None] = mapped_column(ForeignKey("gov_units.id"), index=True)
    created_at: Mapped[datetime] = created()


class Licence(Base):
    """Plan history: one row each time a school's plan or term changes."""

    __tablename__ = "licences"
    id: Mapped[UUID] = pk()
    school_id: Mapped[UUID] = school_fk()
    plan_id: Mapped[str] = mapped_column(ForeignKey("plans.id"))
    starts_on: Mapped[date]
    ends_on: Mapped[date]
    students: Mapped[int] = mapped_column(default=0)
    price_paise: Mapped[int]  # per student per month, frozen at the time of the deal
    note: Mapped[str] = mapped_column(default="")
    created_at: Mapped[datetime] = created()


class SchoolInvoice(Base):
    __tablename__ = "school_invoices"
    __table_args__ = (
        UniqueConstraint("licence_id", "period_start"),
        CheckConstraint("status in ('due','paid','cancelled')", name="status"),
    )
    id: Mapped[UUID] = pk()
    number: Mapped[str] = mapped_column(unique=True)
    school_id: Mapped[UUID] = school_fk()
    licence_id: Mapped[UUID] = mapped_column(ForeignKey("licences.id"))
    period_start: Mapped[date]
    period_end: Mapped[date]
    students: Mapped[int]
    amount_paise: Mapped[int] = mapped_column(BigInteger)
    status: Mapped[str] = mapped_column(default="due")
    issued_on: Mapped[date]
    due_on: Mapped[date]
    paid_on: Mapped[date | None]
    reference: Mapped[str] = mapped_column(default="")


class Counter(Base):
    """Gap-free numbering: the row is locked while the number is taken."""

    __tablename__ = "counters"
    key: Mapped[str] = mapped_column(primary_key=True)
    value: Mapped[int] = mapped_column(default=0)


class AcademicYear(Base):
    __tablename__ = "academic_years"
    __table_args__ = (
        UniqueConstraint("school_id", "name"),
        Index("uq_academic_years_current", "school_id", unique=True, postgresql_where=text("is_current")),
    )
    id: Mapped[UUID] = pk()
    school_id: Mapped[UUID] = school_fk()
    name: Mapped[str]
    starts_on: Mapped[date]
    ends_on: Mapped[date]
    is_current: Mapped[bool] = mapped_column(default=False)


class SchoolHoliday(Base):
    __tablename__ = "school_holidays"
    id: Mapped[UUID] = pk()
    school_id: Mapped[UUID] = school_fk()
    name: Mapped[str]
    starts_on: Mapped[date]
    ends_on: Mapped[date]


class SchoolBranding(Base):
    __tablename__ = "school_branding"
    school_id: Mapped[UUID] = mapped_column(ForeignKey("schools.id"), primary_key=True)
    app_name: Mapped[str]
    colour: Mapped[str] = mapped_column(String(7), default="#3730A3")
    logo_url: Mapped[str] = mapped_column(default="")
    web_address: Mapped[str] = mapped_column(default="")


class SchoolSettings(Base):
    __tablename__ = "school_settings"
    school_id: Mapped[UUID] = mapped_column(ForeignKey("schools.id"), primary_key=True)
    language: Mapped[str] = mapped_column(default="English")
    day_starts: Mapped[time] = mapped_column(default=time(8, 0))
    day_ends: Mapped[time] = mapped_column(default=time(14, 0))
    working_days: Mapped[list] = mapped_column(default=lambda: [0, 1, 2, 3, 4, 5])
    absence_alert_time: Mapped[time] = mapped_column(default=time(9, 30))


class FeatureFlag(Base):
    __tablename__ = "feature_flags"
    school_id: Mapped[UUID] = mapped_column(ForeignKey("schools.id"), primary_key=True)
    module: Mapped[str] = mapped_column(String(40), primary_key=True)
    enabled: Mapped[bool]


class User(Base):
    __tablename__ = "users"
    __table_args__ = (CheckConstraint("status in ('invited','active','suspended')", name="status"),)
    id: Mapped[UUID] = pk()
    name: Mapped[str] = mapped_column(index=True)
    phone: Mapped[str | None] = mapped_column(String(13), unique=True)
    email: Mapped[str | None] = mapped_column(String(254), unique=True)
    password_hash: Mapped[str | None]
    must_change_password: Mapped[bool] = mapped_column(default=False)
    two_step: Mapped[bool] = mapped_column(default=False)
    language: Mapped[str] = mapped_column(default="English")
    status: Mapped[str] = mapped_column(default="invited")
    last_sign_in_at: Mapped[datetime | None]
    created_at: Mapped[datetime] = created()


class Role(Base):
    """school_id null = a standard role used everywhere; otherwise a school's own role."""

    __tablename__ = "roles"
    __table_args__ = (
        Index("uq_roles_standard", "key", unique=True, postgresql_where=text("school_id is null")),
        Index("uq_roles_school", "school_id", "key", unique=True, postgresql_where=text("school_id is not null")),
        CheckConstraint("level in ('platform','school','government','public')", name="level"),
    )
    id: Mapped[UUID] = pk()
    school_id: Mapped[UUID | None] = mapped_column(ForeignKey("schools.id"))
    key: Mapped[str] = mapped_column(String(60))
    name: Mapped[str]
    panel: Mapped[str] = mapped_column(String(40))
    level: Mapped[str]
    two_step: Mapped[bool] = mapped_column(default=False)
    is_standard: Mapped[bool] = mapped_column(default=False)
    permissions: Mapped[list["RolePermission"]] = relationship(cascade="all, delete-orphan", lazy="selectin")


class RolePermission(Base):
    __tablename__ = "role_permissions"
    role_id: Mapped[UUID] = mapped_column(ForeignKey("roles.id", ondelete="CASCADE"), primary_key=True)
    permission: Mapped[str] = mapped_column(String(60), primary_key=True)


class Membership(Base):
    __tablename__ = "school_memberships"
    __table_args__ = (
        Index("uq_memberships", "user_id", "role_id", "school_id", unique=True, postgresql_nulls_not_distinct=True),
    )
    id: Mapped[UUID] = pk()
    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id"))
    role_id: Mapped[UUID] = mapped_column(ForeignKey("roles.id"), index=True)
    school_id: Mapped[UUID | None] = mapped_column(ForeignKey("schools.id"), index=True)
    created_at: Mapped[datetime] = created()
    user: Mapped[User] = relationship()
    role: Mapped[Role] = relationship(lazy="joined")
    school: Mapped[School | None] = relationship(lazy="joined")


class StudentProfile(Base):
    """The sign-in side of a student. The school record itself lives in school-service."""

    __tablename__ = "student_profiles"
    __table_args__ = (UniqueConstraint("school_id", "login_id"),)
    id: Mapped[UUID] = mapped_column(primary_key=True)  # same id as the student in school-service
    school_id: Mapped[UUID] = school_fk()
    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id"), unique=True)
    login_id: Mapped[str] = mapped_column(String(60))
    class_label: Mapped[str] = mapped_column(default="")
    qr_token_hash: Mapped[str | None] = mapped_column(String(64), unique=True)
    active: Mapped[bool] = mapped_column(default=True)
    user: Mapped[User] = relationship(lazy="joined")


class GuardianLink(Base):
    __tablename__ = "guardian_links"
    parent_user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id"), primary_key=True)
    student_id: Mapped[UUID] = mapped_column(ForeignKey("student_profiles.id"), primary_key=True, index=True)
    relation: Mapped[str] = mapped_column(default="Parent")


class GovUnit(Base):
    __tablename__ = "gov_units"
    __table_args__ = (
        CheckConstraint("level in ('state','district','block')", name="level"),
        UniqueConstraint("parent_id", "name", postgresql_nulls_not_distinct=True),
    )
    id: Mapped[UUID] = pk()
    parent_id: Mapped[UUID | None] = mapped_column(ForeignKey("gov_units.id"), index=True)
    level: Mapped[str]
    name: Mapped[str]


class GovUserScope(Base):
    __tablename__ = "gov_user_scopes"
    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id"), primary_key=True)
    unit_id: Mapped[UUID] = mapped_column(ForeignKey("gov_units.id"))


class Consent(Base):
    """Append-only history. The newest row for a student and purpose is the current answer."""

    __tablename__ = "consents"
    __table_args__ = (Index("ix_consents_latest", "student_id", "purpose", "seq"),)
    seq: Mapped[int] = mapped_column(BigInteger, Identity(), primary_key=True)
    student_id: Mapped[UUID] = mapped_column(ForeignKey("student_profiles.id"))
    school_id: Mapped[UUID] = school_fk()
    purpose: Mapped[str] = mapped_column(String(40))
    granted: Mapped[bool]
    by_user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id"))
    at: Mapped[datetime] = created()


class DpdpRequest(Base):
    __tablename__ = "dpdp_requests"
    __table_args__ = (
        CheckConstraint("kind in ('copy','deletion')", name="kind"),
        CheckConstraint("status in ('open','in_progress','done','rejected')", name="status"),
    )
    id: Mapped[UUID] = pk()
    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id"), index=True)
    student_id: Mapped[UUID | None] = mapped_column(ForeignKey("student_profiles.id"))
    kind: Mapped[str]
    status: Mapped[str] = mapped_column(default="open")
    note: Mapped[str] = mapped_column(default="")
    created_at: Mapped[datetime] = created()
    closed_at: Mapped[datetime | None]


class AuditLog(Base):
    """Append-only; a database trigger refuses UPDATE and DELETE."""

    __tablename__ = "audit_log"
    id: Mapped[int] = mapped_column(BigInteger, Identity(), primary_key=True)
    source_id: Mapped[UUID | None] = mapped_column(unique=True)  # id given by the sending service, for safe retries
    at: Mapped[datetime] = created()
    school_id: Mapped[UUID | None] = mapped_column(index=True)
    actor_id: Mapped[UUID | None] = mapped_column(index=True)
    actor_name: Mapped[str] = mapped_column(default="")
    service: Mapped[str] = mapped_column(default="core")
    action: Mapped[str] = mapped_column(String(80), index=True)
    entity: Mapped[str] = mapped_column(default="")
    entity_id: Mapped[str] = mapped_column(default="")
    details: Mapped[dict] = mapped_column(default=dict)
    ip: Mapped[str] = mapped_column(default="")


class OtpCode(Base):
    __tablename__ = "otp_codes"
    __table_args__ = (Index("ix_otp_codes_lookup", "destination", "purpose", "created_at"),)
    id: Mapped[UUID] = pk()
    destination: Mapped[str]
    purpose: Mapped[str]  # sign_in | two_step | password_reset
    user_id: Mapped[UUID | None] = mapped_column(ForeignKey("users.id"))
    code_hash: Mapped[str] = mapped_column(String(64))
    tries: Mapped[int] = mapped_column(default=0)
    ip: Mapped[str] = mapped_column(index=True)
    created_at: Mapped[datetime] = created()
    expires_at: Mapped[datetime]
    used_at: Mapped[datetime | None]


class LoginFailure(Base):
    __tablename__ = "login_failures"
    __table_args__ = (Index("ix_login_failures_lookup", "identifier", "at"),)
    id: Mapped[int] = mapped_column(BigInteger, Identity(), primary_key=True)
    identifier: Mapped[str]
    ip: Mapped[str]
    at: Mapped[datetime] = created()


class UserSession(Base):
    __tablename__ = "sessions"
    id: Mapped[UUID] = pk()
    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id"), index=True)
    membership_id: Mapped[UUID | None] = mapped_column(ForeignKey("school_memberships.id", ondelete="SET NULL"))
    device: Mapped[str] = mapped_column(default="")
    ip: Mapped[str] = mapped_column(default="")
    created_at: Mapped[datetime] = created()
    last_used_at: Mapped[datetime] = created()
    expires_at: Mapped[datetime]
    revoked_at: Mapped[datetime | None]
    user: Mapped[User] = relationship(lazy="joined")


class RefreshToken(Base):
    __tablename__ = "refresh_tokens"
    token_hash: Mapped[str] = mapped_column(String(64), primary_key=True)
    session_id: Mapped[UUID] = mapped_column(ForeignKey("sessions.id", ondelete="CASCADE"), index=True)
    created_at: Mapped[datetime] = created()
    used_at: Mapped[datetime | None]


class SchoolImport(Base):
    __tablename__ = "school_imports"
    id: Mapped[UUID] = pk()
    file_name: Mapped[str]
    rows: Mapped[list]
    errors: Mapped[list]
    committed_at: Mapped[datetime | None]
    created_by: Mapped[UUID] = mapped_column(ForeignKey("users.id"))
    created_at: Mapped[datetime] = created()


class OutboxEvent(Base):
    """Events are written in the same transaction as the change they describe.

    Services read them from GET /v1/internal/events until Kafka is in place.
    """

    __tablename__ = "outbox_events"
    id: Mapped[int] = mapped_column(BigInteger, Identity(), primary_key=True)
    type: Mapped[str] = mapped_column(String(80))
    school_id: Mapped[UUID | None]
    payload: Mapped[dict]
    at: Mapped[datetime] = created()
