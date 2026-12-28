import re
from datetime import datetime
from typing import Annotated, Literal
from uuid import UUID

from fastapi import APIRouter
from pydantic import Field
from sqlalchemy import exists, select
from sqlalchemy.orm import Session

from ..api import Api, ApiIn, Email, Limit, Page, Phone, like, now, paginate
from ..catalogue import PERMISSIONS, PLATFORM_ONLY
from ..deps import Db, Principal, can
from ..errors import ApiError, not_found
from ..models import Membership, Role, RolePermission, School, User, UserSession
from ..people import (
    SENSITIVE,
    add_membership,
    check_may_grant,
    contact,
    find_role,
    invite,
    shared_users,
    tell_invited,
    user_matches,
)
from ..records import audit, emit
from .auth import end_sessions
from .me import MembershipOut, membership_out

router = APIRouter(prefix="/v1", tags=["Users and roles"])
Viewer = Annotated[Principal, can("users.view")]
Manager = Annotated[Principal, can("users.manage")]
RoleManager = Annotated[Principal, can("roles.manage")]


class UserOut(Api):
    id: UUID
    name: str
    phone: str | None
    email: str | None
    status: str
    two_step: bool
    last_sign_in_at: datetime | None
    memberships: list[MembershipOut]


class UserIn(ApiIn):
    name: str = Field(min_length=2, max_length=120)
    phone: Phone | None = None
    email: Email | None = None
    role: str
    school_id: UUID | None = Field(None, description="Platform staff only; others invite to their active school")


class UserPatch(ApiIn):
    name: str | None = Field(None, min_length=2, max_length=120)
    phone: Phone | None = None
    email: Email | None = None
    status: Literal["active", "suspended"] | None = None
    two_step: bool | None = None


class MembershipIn(ApiIn):
    role: str
    school_id: UUID | None = None


class RoleOut(Api):
    id: UUID
    key: str
    name: str
    panel: str
    level: str
    two_step: bool
    is_standard: bool
    school_id: UUID | None
    permissions: list[str]


class RoleIn(ApiIn):
    name: str = Field(min_length=2, max_length=60)
    copy_from: str = Field(description="Key of the role whose panel and level this one uses")
    permissions: list[str]
    two_step: bool = True


class RolePatch(ApiIn):
    name: str | None = Field(None, min_length=2, max_length=60)
    permissions: list[str] | None = None
    two_step: bool | None = None


class SessionRow(Api):
    id: UUID
    user_id: UUID
    name: str
    device: str
    ip: str
    last_used_at: datetime


def role_out(r: Role) -> RoleOut:
    base = {k: getattr(r, k) for k in ("id", "key", "name", "panel", "level", "two_step", "is_standard", "school_id")}
    return RoleOut(**base, permissions=sorted(p.permission for p in r.permissions))


def users_out(db: Session, me: Principal, rows: list[User]) -> list[UserOut]:
    """School staff never see a person's roles in other schools, nor the full contacts of someone shared with others."""
    q = select(Membership).where(Membership.user_id.in_([u.id for u in rows]))
    if not me.is_platform:
        q = q.where(Membership.school_id == me.school_id)
    by: dict[UUID, list] = {}
    for m in db.scalars(q):
        by.setdefault(m.user_id, []).append(membership_out(m))
    keys, shared = ("id", "name", "status", "two_step", "last_sign_in_at"), shared_users(db, me, [u.id for u in rows])
    return [UserOut(**{k: getattr(u, k) for k in keys}, phone=contact(u.phone, u.id in shared), email=contact(u.email, u.id in shared),
                    memberships=by.get(u.id, [])) for u in rows]


def _get(db: Session, me: Principal, user_id: UUID) -> User:
    u = db.get(User, user_id)
    if u and not me.is_platform and not db.scalar(select(Membership.id).where(
            Membership.user_id == u.id, Membership.school_id == me.school_id).limit(1)):
        u = None
    if not u:
        raise not_found("user")
    return u


def _check_may_change(db: Session, me: Principal, u: User) -> None:
    """Changing a phone or suspending someone can take over their account, so it needs the same
    strength as giving them every role they hold, and a school cannot touch people shared with others."""
    for m in db.scalars(select(Membership).where(Membership.user_id == u.id)):
        if not me.is_platform and m.school_id != me.school_id:
            raise ApiError(403, "user.shared", "This person also works elsewhere. Ask them or Kwark to change this.")
        check_may_grant(me, m.role)


def _school(db: Session, me: Principal, school_id: UUID | None) -> School | None:
    sid = school_id if me.is_platform else me.school_id
    if not sid:
        return None
    s = db.get(School, sid)
    if not s:
        raise not_found("school")
    return s


@router.get("/users")
def list_users(me: Viewer, db: Db, q: str = "", role: str = "", school_id: UUID | None = None, status: str = "",
               staff_only: bool = False, cursor: str | None = None, limit: Limit = 50) -> Page[UserOut]:
    scope = [Membership.user_id == User.id]
    if not me.is_platform:
        scope.append(Membership.school_id == me.school_id)
    elif school_id:
        scope.append(Membership.school_id == school_id)
    if role:
        scope.append(Membership.role_id.in_(select(Role.id).where(Role.key == role)))
    if staff_only:
        scope.append(Membership.role_id.in_(select(Role.id).where(Role.key.not_in(["student", "parent", "learner"]))))
    stmt = select(User).where(exists().where(*scope))
    if q:
        stmt = stmt.where(user_matches(me, q))
    if status:
        stmt = stmt.where(User.status == status)
    rows, nxt, total = paginate(db, stmt, [User.name, User.id], cursor, limit)
    return Page(items=users_out(db, me, rows), next_cursor=nxt, total=total)


@router.post("/users", status_code=201)
def invite_user(body: UserIn, me: Manager, db: Db) -> UserOut:
    school = _school(db, me, body.school_id)
    role = find_role(db, body.role, school.id if school else None)
    check_may_grant(me, role)
    u = invite(db, me, body.name, body.phone, body.email, role, school)
    db.commit()
    tell_invited(u, role, school)
    return users_out(db, me, [u])[0]


@router.get("/users/{user_id}")
def one_user(user_id: UUID, me: Viewer, db: Db) -> UserOut:
    return users_out(db, me, [_get(db, me, user_id)])[0]


@router.patch("/users/{user_id}")
def change_user(user_id: UUID, body: UserPatch, me: Manager, db: Db) -> UserOut:
    u = _get(db, me, user_id)
    changes = body.model_dump(exclude_unset=True)
    if u.id == me.user.id and changes.get("status") == "suspended":
        raise ApiError(409, "user.self", "You cannot suspend yourself.")
    _check_may_change(db, me, u)
    for col, label in ((User.phone, "phone"), (User.email, "email")):
        v = changes.get(label)
        if v and db.scalar(select(User.id).where(col == v, User.id != u.id)):
            raise ApiError(409, "user.contact_taken", f"This {label} belongs to someone else.",
                           {"fields": {label: "Already used"}})
    for k, v in changes.items():
        if v is not None or k in ("phone", "email"):
            setattr(u, k, v)
    if not u.phone and not u.email and u.password_hash is None:
        raise ApiError(422, "user.no_contact", "Keep a phone or an email, or this person cannot sign in.")
    if {"phone", "email"} & set(changes) or changes.get("status") == "suspended":
        end_sessions(db, u.id)
    audit(db, me, "user.updated", "user", u.id, me.school_id, fields=list(changes), status=changes.get("status"))
    db.commit()
    return users_out(db, me, [u])[0]


@router.post("/users/{user_id}/memberships", status_code=201)
def give_role(user_id: UUID, body: MembershipIn, me: Manager, db: Db) -> UserOut:
    u, school = _get(db, me, user_id), _school(db, me, body.school_id)
    role = find_role(db, body.role, school.id if school else None)
    check_may_grant(me, role)
    _, added = add_membership(db, u, role, school)
    if added:
        audit(db, me, "membership.added", "user", u.id, school.id if school else None, role=role.key)
    db.commit()
    return users_out(db, me, [u])[0]


@router.delete("/users/{user_id}/memberships/{membership_id}", status_code=204)
def take_role(user_id: UUID, membership_id: UUID, me: Manager, db: Db) -> None:
    m = db.get(Membership, membership_id)
    if not m or m.user_id != user_id or (not me.is_platform and m.school_id != me.school_id):
        raise not_found("membership")
    if m.id == me.session.membership_id:
        raise ApiError(409, "membership.self", "You cannot remove the role you are using.")
    check_may_grant(me, m.role)
    audit(db, me, "membership.removed", "user", user_id, m.school_id, role=m.role.key)
    emit(db, "membership.changed.v1", m.school_id, userId=str(user_id), role=m.role.key, change="removed")
    db.delete(m)
    db.commit()


# ---------------------------------------------------------------- roles


@router.get("/permissions")
def list_permissions(me: Viewer) -> list[dict]:
    return [{"key": k, "label": label, "group": group} for k, (label, group) in PERMISSIONS.items()
            if me.is_platform or k not in PLATFORM_ONLY]


@router.get("/roles")
def list_roles(me: Viewer, db: Db) -> list[RoleOut]:
    q = select(Role).order_by(Role.level, Role.name)
    if me.is_platform:
        q = q.where(Role.school_id.is_(None))
    else:
        q = q.where(Role.level == "school", (Role.school_id == me.school_id) | Role.school_id.is_(None))
    rows = list(db.scalars(q))
    own = {r.key for r in rows if r.school_id}
    return [role_out(r) for r in rows if r.school_id or r.key not in own]


def _check_permissions(me: Principal, level: str, wanted: set[str]) -> None:
    if unknown := wanted - set(PERMISSIONS):
        raise ApiError(422, "permission.unknown", "Unknown permission.", {"permissions": sorted(unknown)})
    if level != "platform" and (wrong := wanted & PLATFORM_ONLY - ({"gov.view"} if level == "government" else set())):
        raise ApiError(422, "permission.platform_only", "Schools cannot give these rights.", {"permissions": sorted(wrong)})
    if not me.is_platform and (missing := wanted & SENSITIVE - me.permissions):
        raise ApiError(403, "role.too_strong", "You cannot give rights you do not have.", {"permissions": sorted(missing)})


def _set_permissions(r: Role, wanted: set[str]) -> None:
    keep = [p for p in r.permissions if p.permission in wanted]
    have = {p.permission for p in keep}
    r.permissions = keep + [RolePermission(permission=p) for p in sorted(wanted - have)]


@router.post("/roles", status_code=201)
def add_role(body: RoleIn, me: RoleManager, db: Db) -> RoleOut:
    school_id = me.school_id
    base = find_role(db, body.copy_from, school_id)
    if not me.is_platform and base.level != "school":
        raise ApiError(422, "role.unknown", "This role does not exist.")
    wanted = set(body.permissions)
    _check_permissions(me, base.level, wanted)
    key = re.sub(r"[^a-z0-9]+", "_", body.name.lower()).strip("_") or "role"
    if db.scalar(select(Role.id).where(Role.key == key, (Role.school_id == school_id) | Role.school_id.is_(None))):
        raise ApiError(409, "role.exists", "A role with this name already exists.", {"fields": {"name": "Already used"}})
    r = Role(school_id=school_id, key=key, name=body.name, panel=base.panel, level=base.level, two_step=body.two_step)
    _set_permissions(r, wanted)
    db.add(r)
    db.flush()
    audit(db, me, "role.created", "role", r.id, school_id, key=key, permissions=sorted(wanted))
    db.commit()
    return role_out(r)


@router.patch("/roles/{role_id}")
def change_role(role_id: UUID, body: RolePatch, me: RoleManager, db: Db) -> RoleOut:
    """Platform staff edit a standard role for every school. A school that edits a standard role gets its own copy."""
    r = db.get(Role, role_id, with_for_update=True)
    if not r or (r.school_id and r.school_id != me.school_id) or (not me.is_platform and r.level != "school"):
        raise not_found("role")
    if r.key == "super_admin":
        raise ApiError(409, "role.locked", "The super admin role cannot be changed, so nobody gets locked out.")
    check_may_grant(me, r)
    wanted = {p.permission for p in r.permissions} if body.permissions is None else set(body.permissions)
    _check_permissions(me, r.level, wanted)
    if not me.is_platform and r.school_id is None:
        own = db.scalar(select(Role).where(Role.school_id == me.school_id, Role.key == r.key))
        if own:
            raise ApiError(409, "role.has_copy", "Your school already has its own version of this role.")
        std, r = r, Role(school_id=me.school_id, key=r.key, name=r.name, panel=r.panel, level=r.level, two_step=r.two_step)
        db.add(r)
        db.flush()
        for m in db.scalars(select(Membership).where(Membership.role_id == std.id, Membership.school_id == me.school_id)):
            m.role = r
    _set_permissions(r, wanted)
    if body.name:
        r.name = body.name
    if body.two_step is not None:
        r.two_step = body.two_step
    audit(db, me, "role.updated", "role", r.id, me.school_id, key=r.key, permissions=sorted(wanted))
    db.commit()
    return role_out(r)


# ---------------------------------------------------------------- everyone's sessions


@router.get("/sessions")
def all_sessions(me: Annotated[Principal, can("sessions.manage")], db: Db, q: str = "", platform_only: bool = False,
                 cursor: str | None = None, limit: Limit = 50) -> Page[SessionRow]:
    stmt = select(UserSession).join(User).where(UserSession.revoked_at.is_(None), UserSession.expires_at > now())
    if q:
        stmt = stmt.where(User.name.ilike(like(q)))
    if platform_only:
        stmt = stmt.join(Membership, Membership.id == UserSession.membership_id).where(Membership.school_id.is_(None))
    rows, nxt, total = paginate(db, stmt, [UserSession.last_used_at, UserSession.id], cursor, limit, desc=True)
    return Page(next_cursor=nxt, total=total, items=[
        SessionRow(id=s.id, user_id=s.user_id, name=s.user.name, device=s.device, ip=s.ip, last_used_at=s.last_used_at)
        for s in rows])


@router.delete("/sessions/{session_id}", status_code=204)
def end_session(session_id: UUID, me: Annotated[Principal, can("sessions.manage")], db: Db) -> None:
    s = db.get(UserSession, session_id)
    if not s:
        raise not_found("session")
    s.revoked_at = s.revoked_at or now()
    audit(db, me, "auth.session_ended", "session", s.id, user=str(s.user_id))
    db.commit()
