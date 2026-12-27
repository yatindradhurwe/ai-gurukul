from datetime import datetime
from typing import Literal
from uuid import UUID

from fastapi import APIRouter, Response
from pydantic import Field
from sqlalchemy import select

from ..api import Api, ApiIn, now
from ..deps import Db, Me, Principal, modules_on
from ..errors import ApiError, not_found
from ..models import (
    GovUnit,
    GovUserScope,
    GuardianLink,
    Membership,
    SchoolBranding,
    StudentProfile,
    UserSession,
)
from ..records import audit
from .auth import Client, Tokens, _memberships, _tokens

router = APIRouter(prefix="/v1/me", tags=["Me"])


class MembershipOut(Api):
    id: UUID
    role: str
    role_name: str
    panel: str
    school_id: UUID | None
    school_name: str | None


class Branding(Api):
    app_name: str
    colour: str
    logo_url: str
    web_address: str


class Child(Api):
    student_id: UUID
    name: str
    class_label: str
    school_id: UUID


class MeOut(Api):
    id: UUID
    name: str
    phone: str | None
    email: str | None
    language: str
    must_change_password: bool
    two_step: bool
    active: MembershipOut | None
    memberships: list[MembershipOut]
    permissions: list[str]
    modules: list[str]
    branding: Branding | None
    children: list[Child]
    student_id: UUID | None
    gov_unit: str | None


class MePatch(ApiIn):
    name: str | None = Field(None, min_length=2, max_length=120)
    language: Literal["English", "Hindi", "Chhattisgarhi"] | None = None
    two_step: bool | None = None


class Switch(ApiIn):
    membership_id: UUID


class SessionOut(Api):
    id: UUID
    device: str
    ip: str
    created_at: datetime
    last_used_at: datetime
    current: bool


def membership_out(m: Membership) -> MembershipOut:
    return MembershipOut(id=m.id, role=m.role.key, role_name=m.role.name, panel=m.role.panel, school_id=m.school_id,
                         school_name=m.school.name if m.school else None)


def children_of(db, me: Principal) -> list[StudentProfile]:
    q = select(StudentProfile).join(GuardianLink, GuardianLink.student_id == StudentProfile.id)
    return list(db.scalars(q.where(GuardianLink.parent_user_id == me.user.id, StudentProfile.active)))


@router.get("")
def get_me(me: Me, db: Db) -> MeOut:
    u, m = me.user, me.membership
    branding = db.get(SchoolBranding, me.school_id) if me.school_id else None
    unit = db.scalar(select(GovUnit.name).join(GovUserScope).where(GovUserScope.user_id == u.id))
    student = db.scalar(select(StudentProfile.id).where(StudentProfile.user_id == u.id))
    return MeOut(
        id=u.id, name=u.name, phone=u.phone, email=u.email, language=u.language, two_step=u.two_step,
        must_change_password=u.must_change_password, active=membership_out(m) if m else None,
        memberships=[membership_out(x) for x in _memberships(db, u)], permissions=sorted(me.permissions),
        modules=modules_on(db, me.school_id), branding=branding, student_id=student, gov_unit=unit,
        children=[Child(student_id=p.id, name=p.user.name, class_label=p.class_label, school_id=p.school_id)
                  for p in children_of(db, me)],
    )


@router.patch("")
def patch_me(body: MePatch, me: Me, db: Db) -> MeOut:
    changes = body.model_dump(exclude_unset=True, exclude_none=True)
    for k, v in changes.items():
        setattr(me.user, k, v)
    audit(db, me, "user.updated_self", "user", me.user.id, fields=list(changes))
    db.commit()
    return get_me(me, db)


@router.post("/switch")
def switch(body: Switch, me: Me, db: Db, response: Response, x_client: Client = "") -> Tokens:
    """Make another school and role active. The old access token stops matching at once."""
    m = next((m for m in _memberships(db, me.user) if m.id == body.membership_id), None)
    if not m:
        raise not_found("membership")
    me.session.membership_id = m.id
    audit(db, me, "auth.switched", "membership", m.id, m.school_id)
    out = _tokens(db, me.session, x_client, response)
    db.commit()
    return out


@router.get("/sessions")
def my_sessions(me: Me, db: Db) -> list[SessionOut]:
    rows = db.scalars(select(UserSession).where(
        UserSession.user_id == me.user.id, UserSession.revoked_at.is_(None), UserSession.expires_at > now()
    ).order_by(UserSession.last_used_at.desc()))
    return [SessionOut(id=s.id, device=s.device, ip=s.ip, created_at=s.created_at, last_used_at=s.last_used_at,
                       current=s.id == me.session.id) for s in rows]


@router.delete("/sessions/{session_id}", status_code=204)
def end_my_session(session_id: UUID, me: Me, db: Db) -> None:
    s = db.get(UserSession, session_id)
    if not s or s.user_id != me.user.id:
        raise ApiError(404, "session.not_found", "This session was not found.")
    s.revoked_at = s.revoked_at or now()
    audit(db, me, "auth.session_ended", "session", s.id)
    db.commit()
