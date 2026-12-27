"""Who is calling, in which school, and what they may do."""

from dataclasses import dataclass
from typing import Annotated
from uuid import UUID

from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from . import core_client
from .config import get_settings
from .db import get_db
from .errors import ApiError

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
    user_id: UUID
    name: str
    school_id: UUID | None  # providers and learners belong to no school
    role: str | None
    permissions: frozenset[str]
    modules: frozenset[str]
    student_ids: list[UUID]
    ip: str = ""

    def can(self, *permissions: str) -> bool:
        return any(p in self.permissions for p in permissions)

    def need(self, *permissions: str) -> None:
        if not self.can(*permissions):
            raise ApiError(403, "auth.forbidden", "Your role does not allow this.", {"permission": permissions[0]})


def current(ip: Ip, cred: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)]) -> Principal:
    if not cred:
        raise ApiError(401, "auth.missing", "Please sign in.")
    core = core_client.core
    claims = core.read_token(cred.credentials)
    ctx = core.context(claims["sid"], claims.get("mid"))
    return Principal(UUID(ctx["userId"]), ctx["name"], UUID(ctx["schoolId"]) if ctx["schoolId"] else None, ctx["role"], frozenset(ctx["permissions"]),
                     frozenset(ctx["modules"]), [UUID(i) for i in ctx["studentIds"]], ip)


Me = Annotated[Principal, Depends(current)]


def can(*permissions: str):
    """Any one of these permissions is enough."""

    def check(me: Me) -> Principal:
        me.need(*permissions)
        return me

    return Depends(check)


Db = Annotated[Session, Depends(get_db)]
