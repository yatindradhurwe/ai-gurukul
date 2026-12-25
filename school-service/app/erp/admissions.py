"""Enquiries, follow-ups, counselling, applications and enrolment."""

from datetime import date, datetime, timedelta
from typing import Annotated, Literal
from uuid import UUID, uuid4

from fastapi import APIRouter
from pydantic import AwareDatetime, Field
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from .. import core_client
from ..api import Api, ApiIn, Email, Limit, Page, Phone, like, now, paginate
from ..config import INDIA, get_settings
from ..db import school_session
from ..deps import Db, Ip, Principal, can, today
from ..errors import ApiError
from ..records import audit, emit
from .common import get, invalid, next_number
from .models import (
    AdmissionApplication,
    AdmissionDocument,
    Approval,
    CounsellingSession,
    Enquiry,
    EnquiryFollowup,
)
from .requests import ask
from .students import ContactIO, Gender, StudentIn, StudentOut, core_shape, full_out, new_student

router = APIRouter(prefix="/v1", tags=["Admissions"])
public = APIRouter(prefix="/v1/public", tags=["Public admission form"])
Viewer = Annotated[Principal, can("admissions.view")]
Editor = Annotated[Principal, can("admissions.edit")]
Channel = Literal["Website form", "Phone call", "Walk-in", "WhatsApp", "School fair", "Referral"]
Heat = Literal["hot", "warm", "cold"]
AppStage = Literal["form_submitted", "documents_check", "test_interview", "principal_review", "admitted", "rejected"]
DOCUMENTS = ["Aadhaar card", "Birth certificate", "Last report card", "Photographs", "Transfer certificate"]


class EnquiryIn(ApiIn):
    child_name: str = Field(min_length=2, max_length=120)
    class_sought: str = Field(min_length=1, max_length=20)
    parent_name: str = Field(min_length=2, max_length=120)
    phone: Phone
    email: Email | None = None
    channel: Channel
    asked_about: str = Field("", max_length=500)
    is_lead: bool = False
    heat: Heat = "warm"


class EnquiryPatch(ApiIn):
    child_name: str | None = Field(None, min_length=2, max_length=120)
    class_sought: str | None = Field(None, min_length=1, max_length=20)
    is_lead: bool | None = None
    stage: Literal["new", "contacted", "counselling", "lost"] | None = Field(
        None, description="Later stages are set by the application itself")
    heat: Heat | None = None
    lost_reason: str | None = Field(None, max_length=300)


class EnquiryOut(Api):
    id: UUID
    number: str
    child_name: str
    class_sought: str
    parent_name: str
    phone: str
    email: str | None
    channel: str
    asked_about: str
    is_lead: bool
    stage: str
    heat: str
    lost_reason: str
    created_at: datetime


class FollowupIn(ApiIn):
    kind: Literal["Call", "WhatsApp", "Meeting", "School visit", "Reminder", "Email"]
    due_at: AwareDatetime | None = Field(None, description="When to do it. Leave empty to log something already done")
    note: str = Field("", max_length=1000)
    outcome: str = Field("", max_length=1000)
    next_at: AwareDatetime | None = Field(None, description="Also plan the next call")


class FollowupDone(ApiIn):
    outcome: str = Field("", max_length=1000)
    stage: Literal["contacted", "counselling", "lost"] | None = None
    next_at: AwareDatetime | None = None


class FollowupOut(Api):
    id: UUID
    enquiry_id: UUID
    child_name: str
    parent_name: str
    phone: str
    stage: str
    kind: str
    due_at: datetime | None
    note: str
    outcome: str
    done_at: datetime | None
    by_name: str


class EnquiryFull(EnquiryOut):
    followups: list[FollowupOut]
    application_id: UUID | None
    same_phone: list[EnquiryOut] = Field(description="Other enquiries from the same number")


class SessionIn(ApiIn):
    enquiry_id: UUID
    starts_at: AwareDatetime
    mode: Literal["At school", "Phone", "Video call"] = "At school"
    who: Literal["Child and parent", "Parent only", "Child only"] = "Child and parent"


class SessionPatch(ApiIn):
    interests: str | None = Field(None, max_length=1000)
    advice: str | None = Field(None, max_length=1000)
    status: Literal["scheduled", "done", "missed"] | None = None


class SessionOut(Api):
    id: UUID
    enquiry_id: UUID
    child_name: str
    class_sought: str
    starts_at: datetime
    mode: str
    who: str
    interests: str
    advice: str
    status: str


class Funnel(Api):
    enquiries: int
    waiting: int
    open_leads: int
    hot: int
    lost: int
    by_stage: dict[str, int]
    by_channel: dict[str, int]
    followups_overdue: int
    followups_today: int


class ApplicationIn(ApiIn):
    child_name: str = Field(min_length=2, max_length=120)
    dob: date
    gender: Gender
    class_sought: str = Field(min_length=1, max_length=20)
    parent_name: str = Field(min_length=2, max_length=120)
    phone: Phone
    email: Email | None = None
    previous_school: str = Field("", max_length=200)
    address: str = Field("", max_length=400)
    session: str = Field(pattern=r"^\d{4}-\d{2}$", description="Such as 2027-28")


class OfficeApplicationIn(ApplicationIn):
    enquiry_id: UUID | None = None


class DocumentIO(ApiIn):
    kind: str
    status: Literal["missing", "received", "verified", "rejected"]
    note: str = Field("", max_length=200)


class ApplicationPatch(ApiIn):
    stage: AppStage | None = None
    note: str | None = Field(None, max_length=1000)
    documents: list[DocumentIO] | None = Field(None, max_length=10)


class ApplicationOut(Api):
    id: UUID
    number: str
    session: str
    child_name: str
    dob: date
    gender: str
    class_sought: str
    parent_name: str
    phone: str
    email: str | None
    previous_school: str
    address: str
    stage: str
    note: str
    source: str
    enquiry_id: UUID | None
    student_id: UUID | None
    documents: list[DocumentIO]
    created_at: datetime


class EnrolIn(ApiIn):
    class_id: UUID
    roll_no: int | None = Field(None, ge=1, le=999)
    admission_no: str | None = Field(None, max_length=40)


# ---------------------------------------------------------------- enquiries


def followup_out(f: EnquiryFollowup) -> FollowupOut:
    e = f.enquiry
    base = {k: getattr(f, k) for k in ("id", "enquiry_id", "kind", "due_at", "note", "outcome", "done_at", "by_name")}
    return FollowupOut(**base, child_name=e.child_name, parent_name=e.parent_name, phone=e.phone, stage=e.stage)


def enquiry_full(db: Session, e: Enquiry) -> EnquiryFull:
    rows = db.scalars(select(EnquiryFollowup).where(EnquiryFollowup.enquiry_id == e.id).order_by(EnquiryFollowup.created_at.desc()))
    twins = db.scalars(select(Enquiry).where(Enquiry.phone == e.phone, Enquiry.id != e.id))
    app = db.scalar(select(AdmissionApplication.id).where(AdmissionApplication.enquiry_id == e.id).limit(1))
    return EnquiryFull(**EnquiryOut.model_validate(e).model_dump(), followups=[followup_out(f) for f in rows], application_id=app,
                       same_phone=[EnquiryOut.model_validate(t) for t in twins])


def _day_edges() -> tuple[datetime, datetime]:
    start = datetime.combine(today(), datetime.min.time(), INDIA)
    return start, start + timedelta(days=1)


@router.get("/enquiries")
def list_enquiries(me: Viewer, db: Db, q: str = "", stage: str = "", channel: str = "", leads: bool | None = None,
                   cursor: str | None = None, limit: Limit = 50) -> Page[EnquiryOut]:
    stmt = select(Enquiry)
    if q:
        stmt = stmt.where(or_(Enquiry.child_name.ilike(like(q)), Enquiry.parent_name.ilike(like(q)), Enquiry.phone.ilike(like(q)),
                              Enquiry.number.ilike(like(q))))
    if stage:
        stmt = stmt.where(Enquiry.stage == stage)
    if channel:
        stmt = stmt.where(Enquiry.channel == channel)
    if leads is not None:
        stmt = stmt.where(Enquiry.is_lead == leads)
    rows, nxt, total = paginate(db, stmt, [Enquiry.created_at, Enquiry.id], cursor, limit, desc=True)
    return Page(items=rows, next_cursor=nxt, total=total)


@router.post("/enquiries", status_code=201)
def add_enquiry(body: EnquiryIn, me: Editor, db: Db) -> EnquiryFull:
    e = Enquiry(id=uuid4(), number=f"ENQ-{next_number(db, 'enquiry'):04d}", **body.model_dump())
    db.add(e)
    audit(db, me, "enquiry.added", "enquiry", e.id, channel=e.channel)
    db.commit()
    return enquiry_full(db, e)


@router.get("/enquiries/summary")
def funnel(me: Viewer, db: Db) -> Funnel:
    def by(col, *where):
        return dict(db.execute(select(col, func.count()).where(*where).group_by(col)).all())

    def n(model, *where):
        return db.scalar(select(func.count()).select_from(model).where(*where))

    start, end = _day_edges()
    opened = (Enquiry.is_lead, Enquiry.stage.in_(["new", "contacted", "counselling", "applied"]))
    waiting = EnquiryFollowup.done_at.is_(None)
    return Funnel(enquiries=n(Enquiry), waiting=n(Enquiry, Enquiry.is_lead.is_(False), Enquiry.stage == "new"), open_leads=n(Enquiry, *opened),
                  hot=n(Enquiry, *opened, Enquiry.heat == "hot"), lost=n(Enquiry, Enquiry.stage == "lost"),
                  by_stage=by(Enquiry.stage, Enquiry.is_lead), by_channel=by(Enquiry.channel),
                  followups_overdue=n(EnquiryFollowup, waiting, EnquiryFollowup.due_at < start),
                  followups_today=n(EnquiryFollowup, waiting, EnquiryFollowup.due_at >= start, EnquiryFollowup.due_at < end))


@router.get("/enquiries/{enquiry_id}")
def one_enquiry(enquiry_id: UUID, me: Viewer, db: Db) -> EnquiryFull:
    return enquiry_full(db, get(db, Enquiry, enquiry_id, "enquiry"))


@router.patch("/enquiries/{enquiry_id}")
def change_enquiry(enquiry_id: UUID, body: EnquiryPatch, me: Editor, db: Db) -> EnquiryFull:
    e, changes = get(db, Enquiry, enquiry_id, "enquiry", lock=True), body.model_dump(exclude_unset=True, exclude_none=True)
    if "stage" in changes and e.stage in ("applied", "admitted", "registered"):
        raise ApiError(409, "enquiry.has_application", "This family has applied. Change the application instead.")
    for k, v in changes.items():
        setattr(e, k, v)
    audit(db, me, "enquiry.updated", "enquiry", e.id, fields=sorted(changes))
    db.commit()
    return enquiry_full(db, e)


@router.post("/enquiries/{enquiry_id}/followups", status_code=201)
def add_followup(enquiry_id: UUID, body: FollowupIn, me: Editor, db: Db) -> EnquiryFull:
    """Plan a call or visit, or log one that has happened."""
    e = get(db, Enquiry, enquiry_id, "enquiry", lock=True)
    done = body.due_at is None
    db.add(EnquiryFollowup(enquiry=e, kind=body.kind, due_at=body.due_at, note=body.note, outcome=body.outcome,
                           done_at=now() if done else None, by_name=me.name))
    if body.next_at:
        db.add(EnquiryFollowup(enquiry=e, kind=body.kind, due_at=body.next_at, by_name=me.name))
    if done and e.stage == "new":
        e.stage = "contacted"
    audit(db, me, "enquiry.followup_added", "enquiry", e.id, kind=body.kind)
    db.commit()
    return enquiry_full(db, e)


@router.get("/followups")
def list_followups(me: Viewer, db: Db, when: Literal["overdue", "today", "upcoming", "done"] = "today", cursor: str | None = None,
                   limit: Limit = 50) -> Page[FollowupOut]:
    start, end = _day_edges()
    if when == "done":
        stmt, key = select(EnquiryFollowup).where(EnquiryFollowup.done_at.is_not(None)), EnquiryFollowup.done_at
    else:
        due, key = EnquiryFollowup.due_at, EnquiryFollowup.due_at
        edge = {"overdue": due < start, "today": (due >= start) & (due < end), "upcoming": due >= end}[when]
        stmt = select(EnquiryFollowup).where(EnquiryFollowup.done_at.is_(None), edge)
    rows, nxt, total = paginate(db, stmt, [key, EnquiryFollowup.id], cursor, limit, desc=when == "done")
    return Page(items=[followup_out(f) for f in rows], next_cursor=nxt, total=total)


@router.post("/followups/{followup_id}/done")
def finish_followup(followup_id: UUID, body: FollowupDone, me: Editor, db: Db) -> FollowupOut:
    f = get(db, EnquiryFollowup, followup_id, "followup", lock=True)
    if f.done_at:
        raise ApiError(409, "followup.done", "This follow-up is already done.")
    f.done_at, f.outcome, f.by_name = now(), body.outcome, me.name
    e = f.enquiry
    if e.stage in ("new", "contacted", "counselling"):
        e.stage = body.stage or ("contacted" if e.stage == "new" else e.stage)
    if body.next_at:
        db.add(EnquiryFollowup(enquiry=e, kind=f.kind, due_at=body.next_at, by_name=me.name))
    audit(db, me, "enquiry.followup_done", "enquiry", e.id)
    db.commit()
    return followup_out(f)


# ---------------------------------------------------------------- counselling


def session_out(s: CounsellingSession) -> SessionOut:
    base = {k: getattr(s, k) for k in ("id", "enquiry_id", "starts_at", "mode", "who", "interests", "advice", "status")}
    return SessionOut(**base, child_name=s.enquiry.child_name, class_sought=s.enquiry.class_sought)


@router.get("/counselling-sessions")
def list_sessions(me: Viewer, db: Db, status: str = "", cursor: str | None = None, limit: Limit = 50) -> Page[SessionOut]:
    stmt = select(CounsellingSession)
    if status:
        stmt = stmt.where(CounsellingSession.status == status)
    rows, nxt, total = paginate(db, stmt, [CounsellingSession.starts_at, CounsellingSession.id], cursor, limit, desc=status != "scheduled")
    return Page(items=[session_out(s) for s in rows], next_cursor=nxt, total=total)


@router.post("/counselling-sessions", status_code=201)
def book(body: SessionIn, me: Editor, db: Db) -> SessionOut:
    e = get(db, Enquiry, body.enquiry_id, "enquiry", lock=True)
    s = CounsellingSession(id=uuid4(), enquiry=e, **body.model_dump(exclude={"enquiry_id"}))
    db.add(s)
    if e.stage in ("new", "contacted"):
        e.stage = "counselling"
    audit(db, me, "counselling.booked", "enquiry", e.id)
    db.commit()
    return session_out(s)


@router.patch("/counselling-sessions/{session_id}")
def change_session(session_id: UUID, body: SessionPatch, me: Editor, db: Db) -> SessionOut:
    s = get(db, CounsellingSession, session_id, "session", lock=True)
    for k, v in body.model_dump(exclude_unset=True, exclude_none=True).items():
        setattr(s, k, v)
    audit(db, me, "counselling.updated", "enquiry", s.enquiry_id)
    db.commit()
    return session_out(s)


# ---------------------------------------------------------------- applications


def create_application(db: Session, who, body: ApplicationIn, **extra) -> AdmissionApplication:
    if body.dob >= today():
        raise invalid("dob", "Must be in the past")
    if db.scalar(select(AdmissionApplication.id).where(
            func.lower(AdmissionApplication.child_name) == body.child_name.lower(), AdmissionApplication.dob == body.dob,
            AdmissionApplication.phone == body.phone, AdmissionApplication.session == body.session,
            AdmissionApplication.stage != "rejected").limit(1)):
        raise ApiError(409, "application.duplicate", "This child's form for this session is already with us.")
    a = AdmissionApplication(id=uuid4(), number=f"APP-{next_number(db, 'application'):04d}", **body.model_dump(), **extra)
    a.documents = [AdmissionDocument(kind=k) for k in DOCUMENTS]
    db.add(a)
    db.flush()
    audit(db, who, "application.added", "application", a.id, db.info["school_id"], number=a.number, source=a.source)
    emit(db, "admission.stage_changed.v1", applicationId=str(a.id), stage=a.stage)
    return a


@router.get("/admissions")
def list_applications(me: Viewer, db: Db, q: str = "", stage: str = "", session: str = "", cursor: str | None = None,
                      limit: Limit = 50) -> Page[ApplicationOut]:
    stmt = select(AdmissionApplication)
    if q:
        stmt = stmt.where(or_(AdmissionApplication.child_name.ilike(like(q)), AdmissionApplication.number.ilike(like(q)),
                              AdmissionApplication.phone.ilike(like(q))))
    if stage:
        stmt = stmt.where(AdmissionApplication.stage == stage)
    if session:
        stmt = stmt.where(AdmissionApplication.session == session)
    rows, nxt, total = paginate(db, stmt, [AdmissionApplication.created_at, AdmissionApplication.id], cursor, limit, desc=True)
    return Page(items=rows, next_cursor=nxt, total=total)


@router.get("/admissions/summary")
def application_counts(me: Viewer, db: Db) -> dict[str, int]:
    return dict(db.execute(select(AdmissionApplication.stage, func.count()).group_by(AdmissionApplication.stage)).all())


@router.post("/admissions", status_code=201)
def add_application(body: OfficeApplicationIn, me: Editor, db: Db) -> ApplicationOut:
    if body.enquiry_id:
        e = get(db, Enquiry, body.enquiry_id, "enquiry", lock=True)
        if e.stage in ("applied", "admitted", "registered"):
            raise ApiError(409, "enquiry.has_application", "This family has already applied.")
        e.stage, e.is_lead = "applied", True
    a = create_application(db, me, body)
    db.commit()
    return ApplicationOut.model_validate(a)


@router.get("/admissions/{application_id}")
def one_application(application_id: UUID, me: Viewer, db: Db) -> ApplicationOut:
    return ApplicationOut.model_validate(get(db, AdmissionApplication, application_id, "application"))


@router.patch("/admissions/{application_id}")
def change_application(application_id: UUID, body: ApplicationPatch, me: Editor, db: Db) -> ApplicationOut:
    """Move to the next stage. "principal_review" puts it in the principal's approvals.

    Counsellors cannot admit on their own; school admins (students.edit) can.
    """
    # The approval is locked first, in the same order as deciding it, so the two cannot deadlock.
    waiting = list(db.scalars(select(Approval).where(
        Approval.entity_id == application_id, Approval.status == "waiting").with_for_update()))
    a = get(db, AdmissionApplication, application_id, "application", lock=True)
    if a.stage in ("enrolled", "rejected"):
        raise ApiError(409, "application.closed", f"This application is already {a.stage}.")
    if body.documents:
        have = {d.kind: d for d in a.documents}
        for d in body.documents:
            if d.kind not in have:
                raise invalid("documents", f"{d.kind} is not on the list")
            have[d.kind].status, have[d.kind].note = d.status, d.note
    if body.note is not None:
        a.note = body.note
    if body.stage and body.stage != a.stage:
        if "admitted" in (body.stage, a.stage) or body.stage == "rejected":
            me.need("students.edit")
        for old in waiting:
            old.status = "cancelled"  # it was moved by hand before the principal decided
        if body.stage == "principal_review":
            papers = sum(1 for d in a.documents if d.status in ("received", "verified"))
            ask(db, me, "admission", a.id, f"Admission: {a.child_name}, class {a.class_sought}",
                f"{a.number}. {papers} of {len(a.documents)} papers received. {a.note}".strip())
        a.stage = body.stage
        if a.enquiry_id:
            stage = {"admitted": "admitted", "rejected": "lost"}.get(a.stage, "applied")
            get(db, Enquiry, a.enquiry_id, "enquiry").stage = stage
        emit(db, "admission.stage_changed.v1", applicationId=str(a.id), stage=a.stage)
    audit(db, me, "application.updated", "application", a.id, stage=a.stage)
    db.commit()
    return ApplicationOut.model_validate(a)


@router.post("/admissions/{application_id}/enrol", status_code=201)
def enrol(application_id: UUID, body: EnrolIn, me: Editor, db: Db) -> StudentOut:
    """Turns an admitted application into a student with a sign-in."""
    a = get(db, AdmissionApplication, application_id, "application", lock=True)
    if a.stage != "admitted":
        raise ApiError(409, "application.not_admitted", "Only an admitted application can be enrolled.")
    s = new_student(db, me, StudentIn(
        name=a.child_name, dob=a.dob, gender=a.gender, class_id=body.class_id, roll_no=body.roll_no, admission_no=body.admission_no,
        address=a.address, contacts=[ContactIO(name=a.parent_name, phone=a.phone, email=a.email)]))
    a.stage, a.student_id = "enrolled", s.id
    if a.enquiry_id:
        get(db, Enquiry, a.enquiry_id, "enquiry").stage = "registered"
    core_client.core.save_students(me.school_id, [core_shape(s)])
    audit(db, me, "application.enrolled", "application", a.id, student=str(s.id))
    emit(db, "admission.stage_changed.v1", applicationId=str(a.id), stage="enrolled")
    db.commit()
    return full_out(db, me, s)


# ---------------------------------------------------------------- the public form, no sign-in


def _open_school(code: str) -> dict:
    s = core_client.core.school_by_code(code)
    if s["status"] == "suspended" or "erp" not in s["modules"]:
        raise ApiError(404, "school.not_found", "This school was not found.")
    return s


@public.get("/schools/{code}")
def public_school(code: str) -> dict:
    s = _open_school(code)
    return {k: s[k] for k in ("name", "code", "board", "district")}


@public.post("/schools/{code}/admissions", status_code=201)
def public_form(code: str, body: ApplicationIn, ip: Ip) -> dict:
    s = _open_school(code)
    with school_session(UUID(s["id"])) as db:
        recent = db.scalar(select(func.count()).select_from(AdmissionApplication).where(
            AdmissionApplication.submitted_ip == ip, AdmissionApplication.source == "public",
            AdmissionApplication.created_at > now() - timedelta(hours=1)))
        if recent >= get_settings().public_forms_per_ip_hour:
            raise ApiError(429, "application.too_many", "Too many forms from here. Please try again in an hour.")
        a = create_application(db, None, body, source="public", submitted_ip=ip)
        db.commit()
        return {"number": a.number}
