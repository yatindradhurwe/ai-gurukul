"""Who is calling, in which school, and what they may do."""

import secrets
from collections.abc import Iterator
from dataclasses import dataclass
from datetime import date, datetime
from typing import Annotated
from uuid import UUID

from fastapi import Depends, Header, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from . import core_client
from .config import INDIA, get_settings
from .db import school_session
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
    school_id: UUID
    role: str
    permissions: frozenset[str]
    modules: frozenset[str]
    student_ids: list[UUID]
    ip: str = ""

    def can(self, *permissions: str) -> bool:
        return any(p in self.permissions for p in permissions)

    def need(self, *permissions: str) -> None:
        if not self.can(*permissions):
            raise ApiError(403, "auth.forbidden", "Your role does not allow this.", {"permission": permissions[0]})

    @property
    def school(self) -> dict:
        return core_client.core.school(self.school_id)


def current(ip: Ip, cred: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)]) -> Principal:
    if not cred:
        raise ApiError(401, "auth.missing", "Please sign in.")
    core = core_client.core
    claims = core.read_token(cred.credentials)
    ctx = core.context(claims["sid"], claims.get("mid"))
    if not ctx["schoolId"]:
        raise ApiError(403, "school.none_active", "Choose a school first.")
    if "erp" not in ctx["modules"]:
        raise ApiError(403, "module.off", "School ERP is switched off for this school.", {"module": "erp"})
    return Principal(UUID(ctx["userId"]), ctx["name"], UUID(ctx["schoolId"]), ctx["role"], frozenset(ctx["permissions"]),
                     frozenset(ctx["modules"]), [UUID(i) for i in ctx["studentIds"]], ip)


Me = Annotated[Principal, Depends(current)]


def can(*permissions: str):
    """Any one of these permissions is enough."""

    def check(me: Me) -> Principal:
        me.need(*permissions)
        return me

    return Depends(check)


def get_db(me: Me) -> Iterator[Session]:
    with school_session(me.school_id) as db:
        yield db


Db = Annotated[Session, Depends(get_db)]


def service_only(x_service_token: Annotated[str, Header()] = "") -> None:
    if not secrets.compare_digest(x_service_token.encode(), get_settings().service_token.encode()):
        raise ApiError(401, "auth.service_only", "Only other services may call this.")


def today() -> date:
    """The school's date. Servers run in UTC, where the Indian morning is still yesterday until 5:30."""
    return datetime.now(INDIA).date()
