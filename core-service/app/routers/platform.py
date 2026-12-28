import time
from datetime import date, timedelta
from typing import Annotated

import httpx
from fastapi import APIRouter
from sqlalchemy import func, or_, select, text

from ..api import Api, like, now
from ..config import get_settings
from ..deps import Db, Me, Principal, can
from ..models import (
    Cell,
    DpdpRequest,
    Membership,
    OutboxEvent,
    School,
    SchoolInvoice,
    StudentProfile,
    User,
    UserSession,
)
from ..people import contact, shared_users, user_matches
from .schools import RENEWAL_DAYS, SchoolOut, schools_out, shown_status

router = APIRouter(prefix="/v1", tags=["Platform"])
Viewer = Annotated[Principal, can("platform.view")]


class Overview(Api):
    schools: int
    schools_this_month: int
    pilots: int
    suspended: int
    renewals_due: int
    students: int
    active_this_week: int
    signed_in_now: int
    billed_paise: int
    collected_paise: int
    ad_free_schools: int
    open_data_requests: int
    needs_attention: list[dict]


class Check(Api):
    name: str
    ok: bool
    detail: str


class Hit(Api):
    kind: str
    id: str
    title: str
    sub: str


@router.get("/platform/overview")
def overview(me: Viewer, db: Db) -> Overview:
    today, t = date.today(), now()

    def count(q) -> int:
        return db.scalar(select(func.count()).select_from(q.subquery())) or 0

    due = select(School.id).where(School.status != "suspended", School.licence_ends_on <= today + timedelta(days=RENEWAL_DAYS))
    live = select(StudentProfile.id).join(User, User.id == StudentProfile.user_id).where(StudentProfile.active)
    year = today.replace(month=1, day=1)
    billed = select(func.coalesce(func.sum(SchoolInvoice.amount_paise), 0)).where(
        SchoolInvoice.status != "cancelled", SchoolInvoice.issued_on >= year)
    attention: list[SchoolOut] = schools_out(db, list(db.scalars(select(School).where(or_(
        School.status == "suspended", School.licence_ends_on <= today + timedelta(days=RENEWAL_DAYS)
    )).order_by(School.licence_ends_on).limit(20))))
    words = {"suspended": "Suspended", "expired": "Licence has ended", "renewal_due": "Licence ends soon"}
    return Overview(
        schools=count(select(School.id)), schools_this_month=count(select(School.id).where(School.created_at >= t.replace(
            day=1, hour=0, minute=0, second=0, microsecond=0))),
        pilots=count(select(School.id).where(School.plan_id == "pilot")),
        suspended=count(select(School.id).where(School.status == "suspended")), renewals_due=count(due),
        students=count(live), active_this_week=count(live.where(User.last_sign_in_at > t - timedelta(days=7))),
        signed_in_now=count(select(UserSession.id).where(UserSession.revoked_at.is_(None),
                                                         UserSession.last_used_at > t - timedelta(minutes=20))),
        billed_paise=db.scalar(billed), collected_paise=db.scalar(billed.where(SchoolInvoice.status == "paid")),
        ad_free_schools=count(select(School.id).where(School.plan_id == "ad_free")),
        open_data_requests=count(select(DpdpRequest.id).where(DpdpRequest.status.in_(["open", "in_progress"]))),
        needs_attention=[{"id": str(s.id), "code": s.code, "name": s.name, "district": s.district, "status": s.status,
                          "issue": words[s.status], "licenceEndsOn": str(s.licence_ends_on)} for s in attention],
    )


@router.get("/platform/health")
def platform_health(me: Viewer, db: Db) -> list[Check]:
    """Live checks only. Backups and host metrics come from the hosting platform once it exists."""
    t = time.perf_counter()
    db.execute(text("select 1"))
    ms = (time.perf_counter() - t) * 1000
    size = db.scalar(text("select pg_size_pretty(pg_database_size(current_database()))"))
    out = [Check(name="Core database", ok=True, detail=f"{ms:.0f} ms, {size}")]
    for cell in db.scalars(select(Cell).order_by(Cell.id)):
        try:
            t = time.perf_counter()
            r = httpx.get(f"{cell.school_service_url}/health/ready", timeout=3)
            out.append(Check(name=f"School service, {cell.name}", ok=r.status_code == 200,
                             detail=f"{(time.perf_counter() - t) * 1000:.0f} ms" if r.status_code == 200 else "Not ready"))
        except httpx.HTTPError:
            out.append(Check(name=f"School service, {cell.name}", ok=False, detail="Not reachable"))
    n = db.scalar(select(func.count()).select_from(OutboxEvent).where(OutboxEvent.at > now() - timedelta(days=1)))
    out.append(Check(name="Events, last 24 hours", ok=True, detail=str(n)))
    real = get_settings().message_backend == "webhook"
    out.append(Check(name="SMS and email", ok=real, detail="Connected" if real else "Not connected, codes go to the log"))
    return out


@router.get("/search")
def search(me: Me, db: Db, q: str) -> list[Hit]:
    """Schools and people. Students, staff and classes of a school are searched in school-service."""
    if len(q.strip()) < 2:
        return []
    out = []
    if me.can("schools.view"):
        for s in db.scalars(select(School).where(or_(School.name.ilike(like(q)), School.code.ilike(like(q)))).limit(8)):
            out.append(Hit(kind="school", id=str(s.id), title=s.name, sub=f"{s.district} · {shown_status(s)}"))
    if me.can("users.view"):
        stmt = select(User).where(user_matches(me, q))
        if not me.is_platform:
            stmt = stmt.where(User.id.in_(select(Membership.user_id).where(Membership.school_id == me.school_id)))
        users = list(db.scalars(stmt.limit(8)))
        shared = shared_users(db, me, [u.id for u in users])
        out += [Hit(kind="user", id=str(u.id), title=u.name, sub=contact(u.phone or u.email, u.id in shared) or "") for u in users]
    return out
