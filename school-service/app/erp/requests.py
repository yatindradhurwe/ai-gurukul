"""Leave, approvals, transfer certificates and report cards."""

from datetime import date, datetime, timedelta
from typing import Annotated, Literal
from uuid import UUID, uuid4

from fastapi import APIRouter, Response
from pydantic import Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import core_client
from ..api import Api, ApiIn, Limit, Page, now, paginate
from ..deps import Db, Principal, can, today
from ..errors import ApiError, not_found
from ..records import audit, emit
from . import pdf
from .common import (
    academic_year,
    check_student,
    get,
    invalid,
    is_school_day,
    my_class_ids,
    my_staff,
    next_number,
)
from .models import (
    AdmissionApplication,
    Approval,
    Enquiry,
    LeaveRequest,
    ReportCard,
    StaffProfile,
    Student,
    TransferCertificate,
)
from .students import attendance_percent, year_start
from .timetable import mark_absent

router = APIRouter(prefix="/v1", tags=["Leave, approvals and papers"])
Decider = Annotated[Principal, can("approvals.decide")]
Certificates = Annotated[Principal, can("certificates.manage")]


class LeaveIn(ApiIn):
    student_id: UUID | None = Field(None, description="For a parent; staff leave this empty")
    leave_type: Literal["Sick leave", "Casual leave", "Earned leave", "Family function", "Other"]
    starts_on: date
    ends_on: date
    reason: str = Field("", max_length=500)


class LeaveOut(Api):
    id: UUID
    person: str
    who: Literal["staff", "student"]
    class_label: str
    leave_type: str
    starts_on: date
    ends_on: date
    reason: str
    status: str
    decided_by_name: str


class Decision(ApiIn):
    decision: Literal["approved", "declined"]
    note: str = Field("", max_length=500)


class ApprovalOut(Api):
    id: UUID
    kind: str
    entity_id: UUID
    title: str
    summary: str
    status: str
    asked_by_name: str
    created_at: datetime
    decided_by_name: str
    decided_at: datetime | None
    note: str


class TcIn(ApiIn):
    student_id: UUID
    reason: str = Field(min_length=2, max_length=300)
    dues_clear: bool = Field(description="The office has checked fees, library and other dues")
    conduct: str = Field("Good", max_length=60)


class TcOut(Api):
    id: UUID
    number: str | None
    student_id: UUID
    student: str
    class_label: str
    reason: str
    dues_clear: bool
    status: str
    issued_on: date | None


class SubjectMark(ApiIn):
    name: str = Field(min_length=2, max_length=60)
    max: int = Field(ge=1, le=1000)
    marks: float | None = Field(None, ge=0, description="Empty means absent")


class CardIn(ApiIn):
    student_id: UUID
    term: str = Field(min_length=2, max_length=40)
    subjects: list[SubjectMark] = Field(min_length=1, max_length=20)
    remarks: str = Field("", max_length=600)
    published: bool = False


class CardOut(Api):
    id: UUID
    student_id: UUID
    student: str
    class_label: str
    academic_year: str
    term: str
    subjects: list[SubjectMark]
    remarks: str
    published: bool
    percent: int


# ---------------------------------------------------------------- approvals


def ask(db: Session, me: Principal, kind: str, entity_id: UUID, title: str, summary: str) -> Approval:
    a = Approval(kind=kind, entity_id=entity_id, title=title, summary=summary, asked_by=me.user_id, asked_by_name=me.name)
    db.add(a)
    return a


def _apply(db: Session, me: Principal, a: Approval) -> None:
    """What a decision does to the record it is about."""
    yes = a.status == "approved"
    if a.kind == "staff_leave":
        r = get(db, LeaveRequest, a.entity_id, "leave", lock=True)
        r.status, r.decided_by_name = a.status, me.name
        staff = get(db, StaffProfile, r.staff_id, "staff")
        if yes and staff.role == "Teacher":
            day = r.starts_on
            while day <= r.ends_on:
                if is_school_day(me.school, day):
                    mark_absent(db, me, staff.id, day, r.leave_type)
                day += timedelta(days=1)
    elif a.kind == "transfer_certificate":
        get(db, TransferCertificate, a.entity_id, "certificate", lock=True).status = a.status
    elif a.kind == "admission":
        x = get(db, AdmissionApplication, a.entity_id, "application", lock=True)
        x.stage, x.note = ("admitted" if yes else "rejected"), a.note or x.note
        if x.enquiry_id:
            get(db, Enquiry, x.enquiry_id, "enquiry").stage = "admitted" if yes else "lost"
        emit(db, "admission.stage_changed.v1", applicationId=str(x.id), stage=x.stage)


@router.get("/approvals")
def list_approvals(me: Decider, db: Db, status: str = "waiting", kind: str = "", cursor: str | None = None,
                   limit: Limit = 50) -> Page[ApprovalOut]:
    stmt = select(Approval).where(Approval.status != "waiting" if status == "decided" else Approval.status == status)
    if kind:
        stmt = stmt.where(Approval.kind == kind)
    rows, nxt, total = paginate(db, stmt, [Approval.created_at, Approval.id], cursor, limit, desc=status != "waiting")
    return Page(items=rows, next_cursor=nxt, total=total)


@router.patch("/approvals/{approval_id}")
def decide(approval_id: UUID, body: Decision, me: Decider, db: Db) -> ApprovalOut:
    a = get(db, Approval, approval_id, "approval", lock=True)
    if a.status != "waiting":
        raise ApiError(409, "approval.decided", f"This was already {a.status}.")
    if a.asked_by == me.user_id:
        raise ApiError(403, "approval.own", "Someone else has to decide your own request.")
    a.status, a.note, a.decided_by_name, a.decided_at = body.decision, body.note, me.name, now()
    _apply(db, me, a)
    audit(db, me, f"approval.{body.decision}", a.kind, a.entity_id, note=body.note)
    emit(db, "approval.decided.v1", approvalId=str(a.id), kind=a.kind, entityId=str(a.entity_id), decision=body.decision)
    db.commit()
    return ApprovalOut.model_validate(a)


# ---------------------------------------------------------------- leave


def leave_out(db: Session, rows: list[LeaveRequest]) -> list[LeaveOut]:
    staff = {s.id: s for s in db.scalars(select(StaffProfile).where(StaffProfile.id.in_([r.staff_id for r in rows if r.staff_id])))}
    kids = {s.id: s for s in db.scalars(select(Student).where(Student.id.in_([r.student_id for r in rows if r.student_id])))}
    out = []
    for r in rows:
        p = staff[r.staff_id] if r.staff_id else kids[r.student_id]
        out.append(LeaveOut(id=r.id, person=p.name, who="staff" if r.staff_id else "student", leave_type=r.leave_type,
                            class_label=p.klass.label if r.student_id and p.klass else "", starts_on=r.starts_on, ends_on=r.ends_on,
                            reason=r.reason, status=r.status, decided_by_name=r.decided_by_name))
    return out


@router.get("/leave")
def list_leave(me: Annotated[Principal, can("leave.apply", "leave.decide", "staff.view")], db: Db,
               view: Literal["mine", "students", "staff"] = "mine", status: str = "", cursor: str | None = None,
               limit: Limit = 50) -> Page[LeaveOut]:
    """mine: your own or your children's. students: ones you may decide. staff: for the office."""
    stmt = select(LeaveRequest)
    if view == "mine":
        staff = my_staff(db, me)
        stmt = stmt.where((LeaveRequest.staff_id == (staff.id if staff else None)) | LeaveRequest.student_id.in_(me.student_ids))
    elif view == "students":
        me.need("leave.decide")
        mine = my_class_ids(db, me)
        stmt = stmt.where(LeaveRequest.student_id.is_not(None))
        if mine is not None:
            stmt = stmt.where(LeaveRequest.student_id.in_(select(Student.id).where(Student.class_id.in_(mine))))
    else:
        me.need("staff.view")
        stmt = stmt.where(LeaveRequest.staff_id.is_not(None))
    if status:
        stmt = stmt.where(LeaveRequest.status == status)
    rows, nxt, total = paginate(db, stmt, [LeaveRequest.starts_on, LeaveRequest.id], cursor, limit, desc=True)
    return Page(items=leave_out(db, rows), next_cursor=nxt, total=total)


@router.post("/leave", status_code=201)
def apply_leave(body: LeaveIn, me: Annotated[Principal, can("leave.apply")], db: Db) -> LeaveOut:
    """Student leave goes to the class teacher; staff leave goes to the principal."""
    if body.ends_on < body.starts_on:
        raise invalid("endsOn", "Must not be before the first day")
    if (body.ends_on - body.starts_on).days > 180:
        raise invalid("endsOn", "Leave can be up to 180 days")
    if body.starts_on < today() - timedelta(days=7):
        raise invalid("startsOn", "Cannot be more than a week ago")
    r = LeaveRequest(id=uuid4(), asked_by=me.user_id, **body.model_dump())
    if body.student_id:
        if body.student_id not in me.student_ids:
            raise not_found("student")
        get(db, Student, body.student_id, "student")
        same = LeaveRequest.student_id == body.student_id
    else:
        staff = my_staff(db, me)
        if not staff:
            raise ApiError(409, "leave.not_staff", "You are not on this school's staff list. Ask the office to add you.")
        r.staff_id, same = staff.id, LeaveRequest.staff_id == staff.id
    if db.scalar(select(LeaveRequest.id).where(same, LeaveRequest.status.in_(["waiting", "approved"]),
                                               LeaveRequest.starts_on <= body.ends_on, LeaveRequest.ends_on >= body.starts_on).limit(1)):
        raise ApiError(409, "leave.overlap", "You already have leave on some of these days.")
    db.add(r)
    if r.staff_id:
        ask(db, me, "staff_leave", r.id, f"{staff.name}: {r.leave_type}", f"{r.starts_on:%d %b} to {r.ends_on:%d %b %Y}. {r.reason}".strip())
    audit(db, me, "leave.asked", "leave", r.id)
    db.commit()
    return leave_out(db, [r])[0]


@router.patch("/leave/{leave_id}")
def decide_student_leave(leave_id: UUID, body: Decision, me: Annotated[Principal, can("leave.decide")], db: Db) -> LeaveOut:
    r = get(db, LeaveRequest, leave_id, "leave", lock=True)
    if not r.student_id:
        raise ApiError(409, "leave.needs_principal", "Staff leave is decided in Approvals.")
    check_student(db, me, r.student_id)
    if r.asked_by == me.user_id:
        raise ApiError(403, "approval.own", "Someone else has to decide your own request.")
    if r.status != "waiting":
        raise ApiError(409, "leave.decided", f"This was already {r.status}.")
    r.status, r.decided_by_name = body.decision, me.name
    audit(db, me, f"leave.{body.decision}", "leave", r.id)
    emit(db, "leave.decided.v1", leaveId=str(r.id), studentId=str(r.student_id), decision=body.decision)
    db.commit()
    return leave_out(db, [r])[0]


@router.post("/leave/{leave_id}/cancel")
def cancel_leave(leave_id: UUID, me: Annotated[Principal, can("leave.apply")], db: Db) -> LeaveOut:
    # The approval is locked first, in the same order as decide(), so the two cannot deadlock.
    waiting = list(db.scalars(select(Approval).where(Approval.entity_id == leave_id, Approval.status == "waiting").with_for_update()))
    r = get(db, LeaveRequest, leave_id, "leave", lock=True)
    if r.asked_by != me.user_id:
        raise not_found("leave")
    if r.status != "waiting":
        raise ApiError(409, "leave.decided", f"This was already {r.status}. Ask the office to change it.")
    r.status = "cancelled"
    for a in waiting:
        a.status = "cancelled"
    audit(db, me, "leave.cancelled", "leave", r.id)
    db.commit()
    return leave_out(db, [r])[0]


# ---------------------------------------------------------------- transfer certificates


def tc_out(t: TransferCertificate) -> TcOut:
    s = t.student
    return TcOut(id=t.id, number=t.number, student_id=s.id, student=s.name, class_label=s.klass.label if s.klass else "",
                 reason=t.reason, dues_clear=t.dues_clear, status=t.status, issued_on=t.issued_on)


@router.get("/certificates/transfer")
def list_tcs(me: Certificates, db: Db, status: str = "", cursor: str | None = None, limit: Limit = 50) -> Page[TcOut]:
    stmt = select(TransferCertificate)
    if status:
        stmt = stmt.where(TransferCertificate.status == status)
    rows, nxt, total = paginate(db, stmt, [TransferCertificate.created_at, TransferCertificate.id], cursor, limit, desc=True)
    return Page(items=[tc_out(t) for t in rows], next_cursor=nxt, total=total)


@router.post("/certificates/transfer", status_code=201)
def ask_tc(body: TcIn, me: Certificates, db: Db) -> TcOut:
    s = get(db, Student, body.student_id, "student", lock=True)
    if s.status != "active":
        raise ApiError(409, "student.left", "This student has already left.")
    if db.scalar(select(TransferCertificate.id).where(TransferCertificate.student_id == s.id,
                                                      TransferCertificate.status.in_(["waiting", "approved"])).limit(1)):
        raise ApiError(409, "certificate.exists", "A certificate for this student is already in progress.")
    t = TransferCertificate(id=uuid4(), student=s, status="waiting", **body.model_dump())
    db.add(t)
    label = s.klass.label if s.klass else "no class"
    ask(db, me, "transfer_certificate", t.id, f"Transfer certificate: {s.name}, {label}",
        f"{t.reason}. Dues {'clear' if t.dues_clear else 'NOT clear'}.")
    audit(db, me, "certificate.asked", "transfer_certificate", t.id, student=str(s.id))
    db.commit()
    return tc_out(t)


@router.post("/certificates/transfer/{tc_id}/issue")
def issue_tc(tc_id: UUID, me: Certificates, db: Db) -> TcOut:
    """Gives the certificate its number and closes the student's record and sign-in."""
    t = get(db, TransferCertificate, tc_id, "certificate", lock=True)
    if t.status != "approved":
        raise ApiError(409, "certificate.not_approved", "The principal has not approved this certificate.")
    t.status, t.issued_on = "issued", today()
    t.number = f"TC-{today().year}-{next_number(db, f'tc-{today().year}'):04d}"
    t.student.status, t.student.left_on = "left", today()
    core_client.core.students_left(me.school_id, [t.student_id])
    audit(db, me, "certificate.issued", "transfer_certificate", t.id, number=t.number, student=str(t.student_id))
    emit(db, "student.left.v1", studentId=str(t.student_id))
    db.commit()
    return tc_out(t)


@router.get("/certificates/transfer/{tc_id}.pdf")
def tc_pdf(tc_id: UUID, me: Certificates, db: Db) -> Response:
    t = get(db, TransferCertificate, tc_id, "certificate")
    if t.status != "issued":
        raise ApiError(409, "certificate.not_issued", "Issue the certificate first.")
    s = t.student
    rows = [("Admission number", s.admission_no), ("Name of student", s.name),
            ("Name of parent or guardian", s.contacts[0].name if s.contacts else "-"), ("Date of birth", f"{s.dob:%d %B %Y}"),
            ("Date of admission", f"{s.joined_on:%d %B %Y}"), ("Class last studied", s.klass.label if s.klass else "-"),
            ("All dues paid", "Yes" if t.dues_clear else "No"), ("Conduct", t.conduct), ("Reason for leaving", t.reason),
            ("Date of leaving", f"{s.left_on:%d %B %Y}")]
    return pdf.response(pdf.transfer_certificate(me.school, t.number, t.issued_on, rows), t.number)


# ---------------------------------------------------------------- report cards


def percent(subjects: list[dict]) -> int:
    counted = [s for s in subjects if s["marks"] is not None]
    return round(100 * sum(s["marks"] for s in counted) / total) if (total := sum(s["max"] for s in counted)) else 0


def grade(p: float) -> str:
    """CBSE nine-point scale."""
    for low, g in ((91, "A1"), (81, "A2"), (71, "B1"), (61, "B2"), (51, "C1"), (41, "C2"), (33, "D")):
        if round(p) >= low:
            return g
    return "E"


def card_out(r: ReportCard) -> CardOut:
    base = {k: getattr(r, k) for k in ("id", "student_id", "class_label", "academic_year", "term", "subjects", "remarks", "published")}
    return CardOut(**base, student=r.student.name, percent=percent(r.subjects))


@router.get("/report-cards")
def list_cards(me: Annotated[Principal, can("reportcards.view", "family.view")], db: Db, student_id: UUID | None = None,
               class_label: str = "", term: str = "", cursor: str | None = None, limit: Limit = 50) -> Page[CardOut]:
    stmt = select(ReportCard)
    if not me.can("reportcards.view"):
        stmt = stmt.where(ReportCard.student_id.in_(me.student_ids), ReportCard.published)
    elif (mine := my_class_ids(db, me)) is not None:
        stmt = stmt.where(ReportCard.student_id.in_(select(Student.id).where(Student.class_id.in_(mine))))
    if student_id:
        stmt = stmt.where(ReportCard.student_id == student_id)
    if class_label:
        stmt = stmt.where(ReportCard.class_label == class_label)
    if term:
        stmt = stmt.where(ReportCard.term == term)
    rows, nxt, total = paginate(db, stmt, [ReportCard.created_at, ReportCard.id], cursor, limit, desc=True)
    return Page(items=[card_out(r) for r in rows], next_cursor=nxt, total=total)


@router.put("/report-cards")
def save_card(body: CardIn, me: Annotated[Principal, can("reportcards.edit")], db: Db) -> CardOut:
    """One card per student and term; saving again replaces it. learning-service will send the marks once it exists."""
    s = get(db, Student, body.student_id, "student")
    for x in body.subjects:
        if x.marks is not None and x.marks > x.max:
            raise invalid("subjects", f"{x.name}: marks are above {x.max}")
    year = academic_year(me)
    r = db.scalar(select(ReportCard).where(ReportCard.student_id == s.id, ReportCard.academic_year == year, ReportCard.term == body.term))
    if not r:
        r = ReportCard(id=uuid4(), student=s, academic_year=year, term=body.term)
        db.add(r)
    r.class_label, r.subjects = s.klass.label if s.klass else "", [x.model_dump() for x in body.subjects]
    r.remarks, r.published = body.remarks, body.published
    audit(db, me, "reportcard.saved", "report_card", r.id, student=str(s.id), published=r.published)
    db.commit()
    return card_out(r)


@router.get("/report-cards/{card_id}.pdf")
def card_pdf(card_id: UUID, me: Annotated[Principal, can("reportcards.view", "family.view")], db: Db) -> Response:
    r = get(db, ReportCard, card_id, "report_card")
    s = check_student(db, me, r.student_id)
    if not me.can("reportcards.view") and not r.published:
        raise not_found("report_card")
    came = attendance_percent(db, [s.id], year_start(me)).get(s.id)
    rows = []
    for x in r.subjects:
        p = 100 * x["marks"] / x["max"] if x["marks"] is not None else None
        rows.append([x["name"], "Absent" if p is None else f"{x['marks']:g}", x["max"], "-" if p is None else f"{p:.0f}",
                     "-" if p is None else grade(p)])
    p = percent(r.subjects)
    rows.append(["Overall", "", "", p, grade(p)])
    roll = f", roll no. {s.roll_no}" if s.roll_no else ""
    data = pdf.report_card(me.school, {
        "name": s.name, "class": r.class_label + roll, "number": s.admission_no, "dob": f"{s.dob:%d %B %Y}", "term": r.term,
        "year": r.academic_year, "attendance": f"{came}%" if came is not None else "-", "rows": rows, "remarks": r.remarks})
    return pdf.response(data, "report-card")
