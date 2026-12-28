"""Calls between services. Never expose /v1/internal through the public gateway."""

from datetime import datetime, timedelta
from uuid import UUID

from fastapi import APIRouter, Depends
from pydantic import Field
from sqlalchemy import func, select, update
from sqlalchemy.dialects.postgresql import insert

from ..api import Api, ApiIn, Email, Phone, now
from ..deps import Db, load_principal, modules_on, service_only
from ..errors import ApiError, not_found
from ..models import (
    AuditLog,
    Cell,
    GuardianLink,
    Membership,
    OutboxEvent,
    School,
    StudentProfile,
    User,
    UserSession,
)
from ..people import add_membership, find_or_create, find_role
from ..records import audit, emit
from ..security import hash_password, new_token, temp_password, token_hash
from .auth import end_sessions
from .me import children_of
from .privacy import latest_consents
from .schools import SettingsIO, settings_out

router = APIRouter(prefix="/v1/internal", tags=["Internal"], dependencies=[Depends(service_only)])
# Roles a school's staff list may create. Admins and principals are invited through /v1/users only.
STAFF_ROLES = {"teacher", "counsellor", "accountant", "transport_manager", "warden", "driver"}


class Context(Api):
    user_id: UUID
    name: str
    membership_id: UUID | None
    school_id: UUID | None
    role: str | None
    permissions: list[str]
    modules: list[str]
    student_ids: list[UUID] = Field(description="The student's own id, or a parent's children in the active school")


class SchoolInfo(Api):
    id: UUID
    code: str
    name: str
    board: str
    district: str
    address: str
    status: str
    modules: list[str]
    settings: SettingsIO


class Guardian(ApiIn):
    name: str
    relation: str = "Parent"
    phone: Phone | None = None
    email: Email | None = None


class StudentIn(ApiIn):
    id: UUID
    name: str
    login_id: str
    class_label: str = ""
    guardians: list[Guardian] = []


class StudentsIn(ApiIn):
    school_id: UUID
    students: list[StudentIn] = Field(max_length=500)


class Ids(ApiIn):
    school_id: UUID
    ids: list[UUID] = Field(max_length=2000)


class Slip(Api):
    student_id: UUID
    login_id: str
    school_code: str
    temp_password: str
    qr_token: str


class SignIn(Api):
    student_id: UUID
    last_sign_in_at: datetime | None
    parent_on_app: bool


class StaffIn(ApiIn):
    school_id: UUID
    name: str
    phone: Phone | None = None
    email: Email | None = None
    role: str


class StaffOut(Api):
    user_id: UUID


class StaffLeft(ApiIn):
    school_id: UUID
    user_id: UUID


class AuditRow(ApiIn):
    id: UUID
    at: datetime
    school_id: UUID | None = None
    actor_id: UUID | None = None
    actor_name: str = ""
    service: str
    action: str
    entity: str = ""
    entity_id: str = ""
    details: dict = {}
    ip: str = ""


class EventOut(Api):
    id: int
    type: str
    school_id: UUID | None
    payload: dict
    at: datetime


def _school(db, school_id: UUID) -> School:
    s = db.get(School, school_id)
    if not s:
        raise not_found("school")
    return s


@router.get("/sessions/{session_id}/context")
def context(session_id: UUID, db: Db) -> Context:
    """What a service needs to decide a request. Services may cache this for a few seconds, no longer."""
    p = load_principal(db, str(session_id))
    mine = db.scalar(select(StudentProfile.id).where(StudentProfile.user_id == p.user.id, StudentProfile.active))
    students = []
    if p.membership and p.membership.role.key == "student" and mine:
        students = [mine]
    elif p.membership and p.membership.role.key == "parent":
        students = [c.id for c in children_of(db, p) if c.school_id == p.school_id]
    return Context(user_id=p.user.id, name=p.user.name, membership_id=p.membership.id if p.membership else None,
                   school_id=p.school_id, role=p.membership.role.key if p.membership else None,
                   permissions=sorted(p.permissions), modules=modules_on(db, p.school_id), student_ids=students)


def _info(db, s: School) -> SchoolInfo:
    keys = ("id", "code", "name", "board", "district", "address", "status")
    return SchoolInfo(**{k: getattr(s, k) for k in keys}, modules=modules_on(db, s.id), settings=settings_out(db, s.id))


@router.get("/schools/{school_id}")
def school(school_id: UUID, db: Db) -> SchoolInfo:
    return _info(db, _school(db, school_id))


@router.get("/schools/by-code/{code}")
def school_by_code(code: str, db: Db) -> SchoolInfo:
    s = db.scalar(select(School).where(func.lower(School.code) == code.lower()))
    if not s:
        raise not_found("school")
    return _info(db, s)


@router.get("/schools/{school_id}/cell")
def school_cell(school_id: UUID, db: Db) -> dict:
    c = db.get(Cell, _school(db, school_id).cell_id)
    return {"cellId": c.id, "region": c.region, "schoolServiceUrl": c.school_service_url}


@router.get("/schools/{school_id}/consents/{purpose}")
def consented_students(school_id: UUID, purpose: str, db: Db) -> list[UUID]:
    """Children whose parents said yes and did not take it back. Nobody else may be used for this purpose."""
    ids = list(db.scalars(select(StudentProfile.id).where(StudentProfile.school_id == school_id, StudentProfile.active)))
    return [sid for (sid, p), c in latest_consents(db, ids).items() if p == purpose and c.granted]


@router.post("/students", status_code=204)
def save_students(body: StudentsIn, db: Db) -> None:
    """Create or update sign-ins for students and their parents. Safe to repeat."""
    s = _school(db, body.school_id)
    student_role, parent_role = find_role(db, "student", s.id), find_role(db, "parent", s.id)
    for x in body.students:
        p = db.get(StudentProfile, x.id)
        if p and p.school_id != s.id:
            raise not_found("student")
        if p:
            p.user.name, p.login_id, p.class_label, p.active = x.name, x.login_id, x.class_label, True
            if p.user.status == "suspended":
                p.user.status = "active" if p.user.last_sign_in_at else "invited"
        else:
            u = User(name=x.name)
            db.add(u)
            db.flush()
            db.add(StudentProfile(id=x.id, school_id=s.id, user_id=u.id, login_id=x.login_id, class_label=x.class_label))
            add_membership(db, u, student_role, s)
        parents = []
        for g in x.guardians:
            if not g.phone and not g.email:
                continue
            u, _ = find_or_create(db, g.name, g.phone, g.email)
            add_membership(db, u, parent_role, s)
            db.flush()
            db.execute(insert(GuardianLink).values(parent_user_id=u.id, student_id=x.id, relation=g.relation)
                       .on_conflict_do_nothing())
            parents.append(u.id)
        if x.guardians:
            # A number that was corrected must stop opening this child's record.
            db.execute(GuardianLink.__table__.delete().where(GuardianLink.student_id == x.id,
                                                             GuardianLink.parent_user_id.not_in(parents)))
    db.commit()


@router.post("/students/slips")
def slips(body: Ids, db: Db) -> list[Slip]:
    """New temporary passwords and QR codes. Old ones, and open sessions, stop working."""
    s = _school(db, body.school_id)
    out = []
    for p in db.scalars(select(StudentProfile).where(
            StudentProfile.id.in_(body.ids), StudentProfile.school_id == s.id, StudentProfile.active)):
        password, qr = temp_password(), new_token()
        p.user.password_hash, p.user.must_change_password = hash_password(password), True
        p.qr_token_hash = token_hash(qr)
        end_sessions(db, p.user_id)
        out.append(Slip(student_id=p.id, login_id=p.login_id, school_code=s.code, temp_password=password, qr_token=qr))
    db.commit()
    return out


@router.post("/students/sign-ins")
def sign_ins(body: Ids, db: Db) -> list[SignIn]:
    parent = User.__table__.alias("parent")
    on_app = set(db.scalars(select(GuardianLink.student_id).join(parent, parent.c.id == GuardianLink.parent_user_id)
                            .where(GuardianLink.student_id.in_(body.ids), parent.c.last_sign_in_at.is_not(None))))
    rows = db.execute(select(StudentProfile.id, User.last_sign_in_at).join(User, User.id == StudentProfile.user_id)
                      .where(StudentProfile.id.in_(body.ids), StudentProfile.school_id == body.school_id))
    return [SignIn(student_id=i, last_sign_in_at=t, parent_on_app=i in on_app) for i, t in rows]


@router.post("/students/left", status_code=204)
def students_left(body: Ids, db: Db) -> None:
    for p in db.scalars(select(StudentProfile).where(StudentProfile.id.in_(body.ids),
                                                     StudentProfile.school_id == body.school_id)):
        p.active, p.qr_token_hash, p.user.status = False, None, "suspended"
        end_sessions(db, p.user_id)
    db.commit()


@router.post("/staff")
def add_staff(body: StaffIn, db: Db) -> StaffOut:
    if body.role not in STAFF_ROLES:
        raise ApiError(422, "role.not_allowed", "Invite this role from Users and roles.")
    s = _school(db, body.school_id)
    u, _ = find_or_create(db, body.name, body.phone, body.email)
    _, added = add_membership(db, u, find_role(db, body.role, s.id), s)
    if added:
        emit(db, "user.invited.v1", s.id, userId=str(u.id), role=body.role)
    db.commit()
    return StaffOut(user_id=u.id)


@router.post("/staff/left", status_code=204)
def staff_left(body: StaffLeft, db: Db) -> None:
    """Takes away every staff role in this school. Being a parent here, or staff elsewhere, stays."""
    # Before the roles go: a session forgets which role it used once that role is deleted.
    db.execute(update(UserSession).where(
        UserSession.user_id == body.user_id, UserSession.revoked_at.is_(None),
        UserSession.membership_id.in_(select(Membership.id).where(Membership.school_id == body.school_id)),
    ).values(revoked_at=now()))
    for m in db.scalars(select(Membership).where(Membership.user_id == body.user_id, Membership.school_id == body.school_id)):
        if m.role.key not in ("parent", "student"):
            emit(db, "membership.changed.v1", m.school_id, userId=str(m.user_id), role=m.role.key, change="removed")
            db.delete(m)
    audit(db, None, "staff.access_removed", "user", body.user_id, body.school_id)
    db.commit()


@router.post("/audit", status_code=204)
def add_audit(rows: list[AuditRow], db: Db) -> None:
    if rows:
        values = [{**r.model_dump(exclude={"id"}), "source_id": r.id} for r in rows[:500]]
        db.execute(insert(AuditLog).values(values).on_conflict_do_nothing(index_elements=[AuditLog.source_id]))
        db.commit()


@router.get("/events")
def events(db: Db, after: int = 0, limit: int = 200) -> list[EventOut]:
    """Newest few seconds are held back, so an event that commits late is never skipped."""
    q = select(OutboxEvent).where(OutboxEvent.id > after, OutboxEvent.at < now() - timedelta(seconds=5))
    return list(db.scalars(q.order_by(OutboxEvent.id).limit(min(limit, 500))))

