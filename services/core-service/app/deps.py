"""Who is calling and what they may do."""

import secrets
from dataclasses import dataclass, field
from typing import Annotated
from uuid import UUID

from fastapi import Depends, Header, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from .api import now
from .config import get_settings
from .db import get_db
from .errors import ApiError
from .models import FeatureFlag, Membership, User, UserSession
from .security import read

Db = Annotated[Session, Depends(get_db)]
_bearer = HTTPBearer(auto_error=False)


def client_ip(request: Request) -> str:
    n = get_settings().trusted_proxy_count
    if n:
        hops = [h.strip() for h in request.headers.get("x-forwarded-for", "").split(",") if h.strip()]
        if hops:
            return hops[-min(n, len(hops))][:64]
    return request.client.host if request.client else ""


Ip = Annotated[str, Depends(client_ip)]


@dataclass
class Principal:
    user: User
    session: UserSession
    membership: Membership | None
    ip: str = ""
    permissions: set[str] = field(default_factory=set)

    @property
    def school_id(self) -> UUID | None:
        return self.membership.school_id if self.membership else None

    @property
    def is_platform(self) -> bool:
        return bool(self.membership and self.membership.role.level == "platform")

    def can(self, permission: str) -> bool:
        return permission in self.permissions

    def need(self, permission: str) -> None:
        if permission not in self.permissions:
            raise ApiError(403, "auth.forbidden", "Your role does not allow this.", {"permission": permission})

    def need_school(self, school_id: UUID) -> None:
        """Platform staff reach every school; everyone else only the active one."""
        if not self.is_platform and self.school_id != school_id:
            raise ApiError(404, "school.not_found", "This school was not found.")


def load_principal(db: Session, session_id: str, ip: str = "") -> Principal:
    s = db.get(UserSession, UUID(session_id))
    if not s or s.revoked_at or s.expires_at < now():
        raise ApiError(401, "auth.session_ended", "Your session has ended. Please sign in again.")
    if s.user.status == "suspended":
        raise ApiError(401, "auth.user_suspended", "This account is suspended.")
    m = db.get(Membership, s.membership_id) if s.membership_id else None
    if m and m.school and m.school.status == "suspended":
        raise ApiError(403, "school.suspended", "This school's account is suspended. Please contact Kwark.")
    return Principal(s.user, s, m, ip, {p.permission for p in m.role.permissions} if m else set())


def current(db: Db, ip: Ip, cred: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)]) -> Principal:
    if not cred:
        raise ApiError(401, "auth.missing", "Please sign in.")
    return load_principal(db, read(cred.credentials)["sid"], ip)


Me = Annotated[Principal, Depends(current)]


def can(permission: str):
    """Use as `me: Annotated[Principal, can("schools.view")]`."""

    def check(me: Me) -> Principal:
        me.need(permission)
        return me

    return Depends(check)


def service_only(x_service_token: Annotated[str, Header()] = "") -> None:
    if not secrets.compare_digest(x_service_token.encode(), get_settings().service_token.encode()):
        raise ApiError(401, "auth.service_only", "Only other services may call this.")


def modules_on(db: Session, school_id: UUID | None) -> list[str]:
    if not school_id:
        return []
    return sorted(db.scalars(
        select(FeatureFlag.module).where(FeatureFlag.school_id == school_id, FeatureFlag.enabled)
    ))
