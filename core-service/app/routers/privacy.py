"""Consent under the DPDP Act, data requests, and the activity log."""

from datetime import datetime
from typing import Annotated, Literal
from uuid import UUID

from fastapi import APIRouter
from pydantic import Field
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import distinct_on

from ..api import Api, ApiIn, Limit, Page, like, now, paginate
from ..catalogue import CONSENT_PURPOSES
from ..deps import Db, Me, Principal, can
from ..errors import ApiError, not_found
from ..models import AuditLog, Consent, DpdpRequest, StudentProfile, User
from ..records import audit, emit
from .me import children_of

router = APIRouter(prefix="/v1", tags=["Consent and privacy"])
Parent = Annotated[Principal, can("consent.manage")]
Purpose = Literal["face_attendance", "attention", "ai_tutor", "bus_tracking"]


class ConsentIn(ApiIn):
    student_id: UUID
    purpose: Purpose


class ConsentOut(Api):
    student_id: UUID
    student_name: str
    purpose: str
    label: str
    granted: bool
    changed_at: datetime | None


class ConsentRow(Api):
    student_id: UUID
    purpose: str
    granted: bool
    at: datetime


class RequestIn(ApiIn):
    kind: Literal["copy", "deletion"]
    student_id: UUID | None = Field(None, description="Leave empty for your own data")
    note: str = Field("", max_length=1000)


class RequestPatch(ApiIn):
    status: Literal["in_progress", "done", "rejected"]
    note: str | None = Field(None, max_length=1000)


class RequestOut(Api):
    id: UUID
    kind: str
    status: str
    student_id: UUID | None
    note: str
    created_at: datetime
    closed_at: datetime | None
    asked_by: str = ""


class AuditOut(Api):
    id: int
    at: datetime
    actor_name: str
    school_id: UUID | None
    service: str
    action: str
    entity: str
    entity_id: str
    details: dict
    ip: str


def _child(db, me: Principal, student_id: UUID) -> StudentProfile:
    for p in children_of(db, me):
        if p.id == student_id:
            return p
    raise not_found("student")


def latest_consents(db, student_ids: list[UUID]) -> dict[tuple[UUID, str], Consent]:
    q = (select(Consent).where(Consent.student_id.in_(student_ids))
         .ext(distinct_on(Consent.student_id, Consent.purpose))
         .order_by(Consent.student_id, Consent.purpose, Consent.seq.desc()))
    return {(c.student_id, c.purpose): c for c in db.scalars(q)}


def _consents(db, me: Principal) -> list[ConsentOut]:
    kids = children_of(db, me)
    now_ = latest_consents(db, [k.id for k in kids])
    out = []
    for k in kids:
        for p, label in CONSENT_PURPOSES.items():
            c = now_.get((k.id, p))
            out.append(ConsentOut(student_id=k.id, student_name=k.user.name, purpose=p, label=label,
                                  granted=bool(c and c.granted), changed_at=c.at if c else None))
    return out


def _set(db, me: Principal, student_id: UUID, purpose: str, granted: bool) -> list[ConsentOut]:
    k = _child(db, me, student_id)
    db.execute(select(StudentProfile.id).where(StudentProfile.id == k.id).with_for_update())
    c = latest_consents(db, [k.id]).get((k.id, purpose))
    if bool(c and c.granted) != granted:
        db.add(Consent(student_id=k.id, school_id=k.school_id, purpose=purpose, granted=granted, by_user_id=me.user.id))
        word = "granted" if granted else "withdrawn"
        audit(db, me, f"consent.{word}", "student", k.id, k.school_id, purpose=purpose)
        emit(db, f"consent.{word}.v1", k.school_id, studentId=str(k.id), purpose=purpose)
    db.commit()
    return _consents(db, me)


@router.get("/consents")
def list_consents(me: Parent, db: Db) -> list[ConsentOut]:
    """Every purpose for every child. No answer yet counts as no."""
    return _consents(db, me)


@router.post("/consents")
def give(body: ConsentIn, me: Parent, db: Db) -> list[ConsentOut]:
    return _set(db, me, body.student_id, body.purpose, True)


@router.delete("/consents")
def withdraw(student_id: UUID, purpose: Purpose, me: Parent, db: Db) -> list[ConsentOut]:
    return _set(db, me, student_id, purpose, False)


@router.get("/consents/history")
def history(me: Parent, db: Db) -> list[ConsentRow]:
    ids = [k.id for k in children_of(db, me)]
    return list(db.scalars(select(Consent).where(Consent.student_id.in_(ids)).order_by(Consent.seq.desc()).limit(200)))


@router.post("/dpdp/requests", status_code=201)
def ask(body: RequestIn, me: Me, db: Db) -> RequestOut:
    if body.student_id:
        _child(db, me, body.student_id)
    open_ = db.scalar(select(DpdpRequest.id).where(
        DpdpRequest.user_id == me.user.id, DpdpRequest.kind == body.kind,
        DpdpRequest.student_id.is_not_distinct_from(body.student_id), DpdpRequest.status.in_(["open", "in_progress"])))
    if open_:
        raise ApiError(409, "dpdp.already_open", "You already have an open request like this.")
    r = DpdpRequest(user_id=me.user.id, **body.model_dump())
    db.add(r)
    db.flush()
    audit(db, me, "dpdp.requested", "dpdp_request", r.id, kind=r.kind)
    emit(db, "dpdp.request_created.v1", me.school_id, requestId=str(r.id), kind=r.kind,
         studentId=str(r.student_id) if r.student_id else None, userId=str(me.user.id))
    db.commit()
    return RequestOut.model_validate(r)


@router.get("/dpdp/requests")
def requests(me: Me, db: Db, status: str = "") -> list[RequestOut]:
    """Your own requests; platform staff with the right see everyone's."""
    q = select(DpdpRequest, User.name).join(User, User.id == DpdpRequest.user_id).order_by(DpdpRequest.created_at.desc())
    if not me.can("dpdp.manage"):
        q = q.where(DpdpRequest.user_id == me.user.id)
    if status:
        q = q.where(DpdpRequest.status == status)
    return [RequestOut.model_validate(r).model_copy(update={"asked_by": n}) for r, n in db.execute(q.limit(200))]


@router.patch("/dpdp/requests/{request_id}")
def decide(request_id: UUID, body: RequestPatch, me: Annotated[Principal, can("dpdp.manage")], db: Db) -> RequestOut:
    r = db.get(DpdpRequest, request_id, with_for_update=True)
    if not r:
        raise not_found("request")
    if r.status in ("done", "rejected"):
        raise ApiError(409, "dpdp.closed", "This request is already closed.")
    r.status, r.note = body.status, body.note if body.note is not None else r.note
    r.closed_at = now() if body.status != "in_progress" else None
    audit(db, me, f"dpdp.{body.status}", "dpdp_request", r.id)
    db.commit()
    return RequestOut.model_validate(r)


@router.get("/audit")
def activity(me: Annotated[Principal, can("audit.view")], db: Db, q: str = "", action: str = "", school_id: UUID | None = None,
             since: datetime | None = None, cursor: str | None = None, limit: Limit = 50) -> Page[AuditOut]:
    stmt = select(AuditLog)
    if not me.is_platform:
        stmt = stmt.where(AuditLog.school_id == me.school_id)
    elif school_id:
        stmt = stmt.where(AuditLog.school_id == school_id)
    if q:
        stmt = stmt.where(AuditLog.actor_name.ilike(like(q)) | AuditLog.action.ilike(like(q)))
    if action:
        stmt = stmt.where(AuditLog.action == action)
    if since:
        stmt = stmt.where(AuditLog.at >= since)
    rows, nxt, total = paginate(db, stmt, [AuditLog.id], cursor, limit, desc=True)
    return Page(items=rows, next_cursor=nxt, total=total)
