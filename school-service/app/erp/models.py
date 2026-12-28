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

from ..api import now
from ..db import Base

Date = date  # for columns that are themselves called date
CURRENT_SCHOOL = "nullif(current_setting('app.school_id', true), '')::uuid"


class Tenant:
    """A table that belongs to a school. The database fills school_id in and its policy guards it (see db.py)."""

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4, sort_order=-2)
    school_id: Mapped[UUID] = mapped_column(server_default=text(CURRENT_SCHOOL), index=True, sort_order=-1)
    created_at: Mapped[datetime] = mapped_column(default=now, sort_order=99)


def one_of(column: str, *values: str) -> CheckConstraint:
    return CheckConstraint(f"{column} in ({', '.join(repr(v) for v in values)})", name=column)


def fk(target: str, **kw):
    return mapped_column(ForeignKey(target), index=True, **kw)


class StaffProfile(Tenant, Base):
    __tablename__ = "staff_profiles"
    __table_args__ = (UniqueConstraint("school_id", "employee_no"),)
    employee_no: Mapped[str] = mapped_column(String(40))
    name: Mapped[str]
    role: Mapped[str]  # Teacher, Counsellor, Accountant, Clerk, Librarian, Driver, Peon, Lab assistant, Warden
    subjects: Mapped[list] = mapped_column(default=list)
    phone: Mapped[str | None]
    email: Mapped[str | None]
    qualification: Mapped[str] = mapped_column(default="")
    joined_on: Mapped[date]
    left_on: Mapped[date | None]
    exit_reason: Mapped[str] = mapped_column(default="")
    salary_paise: Mapped[int | None] = mapped_column(BigInteger)
    user_id: Mapped[UUID | None] = mapped_column(index=True)


class SchoolClass(Tenant, Base):
    """One section, such as 9-A. Sections stay from year to year; enrolments carry the year."""

    __tablename__ = "classes"
    __table_args__ = (UniqueConstraint("school_id", "grade", "section"),)
    grade: Mapped[str] = mapped_column(String(10))  # Nursery, LKG, UKG, 1..12
    section: Mapped[str] = mapped_column(String(10))
    stream: Mapped[str] = mapped_column(default="")
    medium: Mapped[str] = mapped_column(default="English")
    room: Mapped[str] = mapped_column(default="")
    seats: Mapped[int] = mapped_column(default=40)
    class_teacher_id: Mapped[UUID | None] = fk("staff_profiles.id")
    class_teacher: Mapped[StaffProfile | None] = relationship(lazy="joined")

    @property
    def label(self) -> str:
        return f"{self.grade}-{self.section}"


class Student(Tenant, Base):
    __tablename__ = "students"
    __table_args__ = (
        UniqueConstraint("school_id", "admission_no"),
        one_of("status", "active", "left"),
        Index("ix_students_name", "school_id", "name"),
    )
    admission_no: Mapped[str] = mapped_column(String(40))
    name: Mapped[str]
    dob: Mapped[date]
    gender: Mapped[str]
    class_id: Mapped[UUID | None] = fk("classes.id")
    roll_no: Mapped[int | None]
    address: Mapped[str] = mapped_column(default="")
    bus_route: Mapped[str] = mapped_column(default="")
    joined_on: Mapped[date]
    status: Mapped[str] = mapped_column(default="active")
    left_on: Mapped[date | None]
    klass: Mapped[SchoolClass | None] = relationship(lazy="joined")
    contacts: Mapped[list["ParentContact"]] = relationship(
        cascade="all, delete-orphan", lazy="selectin", order_by="ParentContact.position")


class ParentContact(Tenant, Base):
    __tablename__ = "parent_contacts"
    student_id: Mapped[UUID] = fk("students.id")
    position: Mapped[int] = mapped_column(default=0)  # 0 is the main contact
    name: Mapped[str]
    relation: Mapped[str] = mapped_column(default="Parent")
    phone: Mapped[str | None] = mapped_column(index=True)
    email: Mapped[str | None]
    reminders: Mapped[bool] = mapped_column(default=True)


class ClassEnrollment(Tenant, Base):
    """Which class a student was in, year by year."""

    __tablename__ = "class_enrollments"
    __table_args__ = (UniqueConstraint("student_id", "academic_year"),)
    student_id: Mapped[UUID] = fk("students.id")
    class_id: Mapped[UUID] = fk("classes.id")
    academic_year: Mapped[str] = mapped_column(String(10))
    roll_no: Mapped[int | None]


class StudentImportBatch(Tenant, Base):
    __tablename__ = "student_import_batches"
    file_name: Mapped[str]
    rows: Mapped[list]
    errors: Mapped[list]
    committed_at: Mapped[datetime | None]


class ClassSubject(Tenant, Base):
    """Who teaches what, and how often."""

    __tablename__ = "class_subject_offerings"
    __table_args__ = (UniqueConstraint("class_id", "subject"),)
    class_id: Mapped[UUID] = fk("classes.id")
    subject: Mapped[str]
    teacher_id: Mapped[UUID | None] = fk("staff_profiles.id")
    periods_per_week: Mapped[int]
    teacher: Mapped[StaffProfile | None] = relationship(lazy="joined")


class PeriodDefinition(Tenant, Base):
    __tablename__ = "period_definitions"
    __table_args__ = (UniqueConstraint("school_id", "position"),)
    position: Mapped[int]
    label: Mapped[str]
    starts_at: Mapped[time]
    ends_at: Mapped[time]
    is_break: Mapped[bool] = mapped_column(default=False)


class TimetableSlot(Tenant, Base):
    __tablename__ = "timetable_slots"
    __table_args__ = (
        UniqueConstraint("class_id", "day", "period_id"),
        UniqueConstraint("teacher_id", "day", "period_id"),  # the database itself refuses a teacher clash
    )
    class_id: Mapped[UUID] = fk("classes.id")
    day: Mapped[int]  # 0 is Monday
    period_id: Mapped[UUID] = fk("period_definitions.id")
    subject: Mapped[str]
    teacher_id: Mapped[UUID | None] = fk("staff_profiles.id")
    room: Mapped[str] = mapped_column(default="")


class TeacherAbsence(Tenant, Base):
    __tablename__ = "teacher_absences"
    __table_args__ = (UniqueConstraint("staff_id", "date"),)
    staff_id: Mapped[UUID] = fk("staff_profiles.id")
    date: Mapped[Date]
    reason: Mapped[str] = mapped_column(default="")


class DailyOverride(Tenant, Base):
    """A change to one period on one day: another teacher covers it, or it is cancelled."""

    __tablename__ = "daily_timetable_overrides"
    __table_args__ = (
        UniqueConstraint("class_id", "date", "period_id"),
        UniqueConstraint("teacher_id", "date", "period_id"),
        one_of("kind", "cover", "library", "cancelled"),
    )
    date: Mapped[Date] = mapped_column(index=True)
    class_id: Mapped[UUID] = fk("classes.id")
    period_id: Mapped[UUID] = fk("period_definitions.id")
    kind: Mapped[str]
    subject: Mapped[str] = mapped_column(default="")
    teacher_id: Mapped[UUID | None] = fk("staff_profiles.id")
    absent_teacher_id: Mapped[UUID | None] = mapped_column(ForeignKey("staff_profiles.id"))
    note: Mapped[str] = mapped_column(default="")


class ShortDay(Tenant, Base):
    __tablename__ = "short_days"
    __table_args__ = (UniqueConstraint("school_id", "date"),)
    date: Mapped[Date]
    period_minutes: Mapped[int]
    reason: Mapped[str] = mapped_column(default="")


class AttendanceSession(Tenant, Base):
    __tablename__ = "attendance_sessions"
    __table_args__ = (UniqueConstraint("class_id", "date"), one_of("status", "open", "saved"))
    class_id: Mapped[UUID] = fk("classes.id")
    date: Mapped[Date] = mapped_column(index=True)
    status: Mapped[str] = mapped_column(default="open")
    source: Mapped[str] = mapped_column(default="teacher")  # teacher | admin
    saved_by: Mapped[UUID | None]
    saved_by_name: Mapped[str] = mapped_column(default="")
    saved_at: Mapped[datetime | None]


class AttendanceRecord(Tenant, Base):
    __tablename__ = "attendance_records"
    __table_args__ = (
        UniqueConstraint("session_id", "student_id"),
        one_of("status", "unmarked", "present", "absent", "late", "leave"),
    )
    session_id: Mapped[UUID] = fk("attendance_sessions.id")
    student_id: Mapped[UUID] = fk("students.id")
    status: Mapped[str] = mapped_column(default="unmarked")
    # What the classroom camera thinks (module 8). Only a person turns this into a status.
    camera_status: Mapped[str | None]
    camera_confidence: Mapped[int | None]
    note: Mapped[str] = mapped_column(default="")


class StaffAttendance(Tenant, Base):
    __tablename__ = "staff_attendance"
    __table_args__ = (UniqueConstraint("staff_id", "date"), one_of("status", "present", "absent", "late", "leave"))
    staff_id: Mapped[UUID] = fk("staff_profiles.id")
    date: Mapped[Date] = mapped_column(index=True)
    status: Mapped[str]


class Approval(Tenant, Base):
    __tablename__ = "approvals"
    __table_args__ = (one_of("status", "waiting", "approved", "declined", "cancelled"),)
    kind: Mapped[str]  # staff_leave | transfer_certificate | admission
    entity_id: Mapped[UUID] = mapped_column(index=True)
    title: Mapped[str]
    summary: Mapped[str] = mapped_column(default="")
    status: Mapped[str] = mapped_column(default="waiting", index=True)
    asked_by: Mapped[UUID]
    asked_by_name: Mapped[str]
    decided_by_name: Mapped[str] = mapped_column(default="")
    decided_at: Mapped[datetime | None]
    note: Mapped[str] = mapped_column(default="")


class LeaveRequest(Tenant, Base):
    __tablename__ = "leave_requests"
    __table_args__ = (
        one_of("status", "waiting", "approved", "declined", "cancelled"),
        CheckConstraint("(staff_id is null) <> (student_id is null)", name="one_person"),
        CheckConstraint("ends_on >= starts_on", name="order"),
    )
    staff_id: Mapped[UUID | None] = fk("staff_profiles.id")
    student_id: Mapped[UUID | None] = fk("students.id")
    leave_type: Mapped[str]
    starts_on: Mapped[date]
    ends_on: Mapped[date]
    reason: Mapped[str] = mapped_column(default="")
    status: Mapped[str] = mapped_column(default="waiting")
    asked_by: Mapped[UUID]
    decided_by_name: Mapped[str] = mapped_column(default="")


class Enquiry(Tenant, Base):
    """One family, from the first call. It becomes a lead, then an application, then a student."""

    __tablename__ = "enquiries"
    __table_args__ = (
        UniqueConstraint("school_id", "number"),
        one_of("stage", "new", "contacted", "counselling", "applied", "admitted", "registered", "lost"),
        one_of("heat", "hot", "warm", "cold"),
    )
    number: Mapped[str] = mapped_column(String(20))
    child_name: Mapped[str]
    class_sought: Mapped[str]
    parent_name: Mapped[str]
    phone: Mapped[str] = mapped_column(index=True)
    email: Mapped[str | None]
    channel: Mapped[str]
    asked_about: Mapped[str] = mapped_column(default="")
    is_lead: Mapped[bool] = mapped_column(default=False)
    stage: Mapped[str] = mapped_column(default="new")
    heat: Mapped[str] = mapped_column(default="warm")
    lost_reason: Mapped[str] = mapped_column(default="")


class EnquiryFollowup(Tenant, Base):
    __tablename__ = "enquiry_followups"
    enquiry_id: Mapped[UUID] = fk("enquiries.id")
    kind: Mapped[str]  # Call, WhatsApp, Meeting, School visit, Reminder, Email
    due_at: Mapped[datetime | None] = mapped_column(index=True)
    note: Mapped[str] = mapped_column(default="")
    outcome: Mapped[str] = mapped_column(default="")
    done_at: Mapped[datetime | None]
    by_name: Mapped[str] = mapped_column(default="")
    enquiry: Mapped[Enquiry] = relationship(lazy="joined")


class CounsellingSession(Tenant, Base):
    __tablename__ = "counselling_sessions"
    __table_args__ = (one_of("status", "scheduled", "done", "missed"),)
    enquiry_id: Mapped[UUID] = fk("enquiries.id")
    starts_at: Mapped[datetime]
    mode: Mapped[str] = mapped_column(default="At school")
    who: Mapped[str] = mapped_column(default="Child and parent")
    interests: Mapped[str] = mapped_column(default="")
    advice: Mapped[str] = mapped_column(default="")
    status: Mapped[str] = mapped_column(default="scheduled")
    enquiry: Mapped[Enquiry] = relationship(lazy="joined")


class AdmissionApplication(Tenant, Base):
    __tablename__ = "admission_applications"
    __table_args__ = (
        UniqueConstraint("school_id", "number"),
        one_of("stage", "form_submitted", "documents_check", "test_interview", "principal_review", "admitted",
               "enrolled", "rejected"),
    )
    number: Mapped[str] = mapped_column(String(20))
    session: Mapped[str]  # 2027-28
    child_name: Mapped[str]
    dob: Mapped[date]
    gender: Mapped[str] = mapped_column(default="")
    class_sought: Mapped[str]
    parent_name: Mapped[str]
    phone: Mapped[str] = mapped_column(index=True)
    email: Mapped[str | None]
    previous_school: Mapped[str] = mapped_column(default="")
    address: Mapped[str] = mapped_column(default="")
    stage: Mapped[str] = mapped_column(default="form_submitted")
    note: Mapped[str] = mapped_column(default="")
    source: Mapped[str] = mapped_column(default="office")  # office | public
    submitted_ip: Mapped[str] = mapped_column(default="")
    enquiry_id: Mapped[UUID | None] = fk("enquiries.id")
    student_id: Mapped[UUID | None] = fk("students.id")
    documents: Mapped[list["AdmissionDocument"]] = relationship(
        cascade="all, delete-orphan", lazy="selectin", order_by="AdmissionDocument.kind")


class AdmissionDocument(Tenant, Base):
    __tablename__ = "admission_documents"
    __table_args__ = (
        UniqueConstraint("application_id", "kind"), one_of("status", "missing", "received", "verified", "rejected"),
    )
    application_id: Mapped[UUID] = fk("admission_applications.id")
    kind: Mapped[str]
    status: Mapped[str] = mapped_column(default="missing")
    note: Mapped[str] = mapped_column(default="")


class TransferCertificate(Tenant, Base):
    __tablename__ = "transfer_certificates"
    __table_args__ = (one_of("status", "waiting", "approved", "declined", "issued"),)
    number: Mapped[str | None] = mapped_column(String(20))
    student_id: Mapped[UUID] = fk("students.id")
    reason: Mapped[str]
    dues_clear: Mapped[bool] = mapped_column(default=False)
    conduct: Mapped[str] = mapped_column(default="Good")
    status: Mapped[str] = mapped_column(default="waiting")
    issued_on: Mapped[date | None]
    student: Mapped[Student] = relationship(lazy="joined")


class ReportCard(Tenant, Base):
    __tablename__ = "report_cards"
    __table_args__ = (UniqueConstraint("student_id", "academic_year", "term"),)
    student_id: Mapped[UUID] = fk("students.id")
    class_label: Mapped[str]
    academic_year: Mapped[str]
    term: Mapped[str]
    subjects: Mapped[list]  # [{name, max, marks}]
    remarks: Mapped[str] = mapped_column(default="")
    published: Mapped[bool] = mapped_column(default=False)
    student: Mapped[Student] = relationship(lazy="joined")


class InventoryItem(Tenant, Base):
    __tablename__ = "inventory_items"
    __table_args__ = (UniqueConstraint("school_id", "name"), CheckConstraint("stock >= 0", name="stock"))
    name: Mapped[str]
    category: Mapped[str]  # Library, Lab, Sports, Furniture, Stationery, Other
    unit: Mapped[str] = mapped_column(default="pcs")
    stock: Mapped[int] = mapped_column(default=0)
    low_at: Mapped[int] = mapped_column(default=0)
    location: Mapped[str] = mapped_column(default="")


class InventoryMovement(Tenant, Base):
    __tablename__ = "inventory_movements"
    __table_args__ = (
        one_of("kind", "received", "issued", "returned", "written_off"), CheckConstraint("quantity > 0", name="quantity"),
        UniqueConstraint("school_id", "idempotency_key"),
    )
    item_id: Mapped[UUID] = fk("inventory_items.id")
    kind: Mapped[str]
    quantity: Mapped[int]
    person: Mapped[str] = mapped_column(default="")
    due_on: Mapped[date | None]
    issue_id: Mapped[UUID | None] = mapped_column(ForeignKey("inventory_movements.id"))  # what a return is for
    note: Mapped[str] = mapped_column(default="")
    by_name: Mapped[str] = mapped_column(default="")
    idempotency_key: Mapped[str | None] = mapped_column(String(80))


class Job(Tenant, Base):
    __tablename__ = "jobs"
    __table_args__ = (one_of("status", "running", "done", "failed"),)
    kind: Mapped[str]
    status: Mapped[str] = mapped_column(default="running")
    result: Mapped[dict | None]
    error: Mapped[str] = mapped_column(default="")
    finished_at: Mapped[datetime | None]


class Counter(Tenant, Base):
    __tablename__ = "counters"
    __table_args__ = (UniqueConstraint("school_id", "key"),)
    key: Mapped[str]
    value: Mapped[int]


# ---- queues read by background work for all schools, so without a policy. No API returns them to a school.


class AuditOutbox(Base):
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
    __tablename__ = "outbox_events"
    id: Mapped[int] = mapped_column(BigInteger, Identity(), primary_key=True)
    type: Mapped[str]
    school_id: Mapped[UUID]
    payload: Mapped[dict]
    at: Mapped[datetime] = mapped_column(default=now)


# Their policy also lets the service itself in, when it opens the database without a school (relay, events).
OUTBOXES = {"audit_outbox", "outbox_events"}
