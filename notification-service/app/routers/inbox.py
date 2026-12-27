"""A person's inbox in the active school, and the school's notices."""

from datetime import datetime
from typing import Annotated, Literal
from uuid import UUID

from fastapi import APIRouter
from pydantic import Field
from sqlalchemy import Select, func, or_, select
from sqlalchemy.dialects.postgresql import insert

from ..api import Api, ApiIn, Limit, Page, paginate
from ..deps import Db, Me, Principal, can
from ..models import Message, Read
from ..records import audit

router = APIRouter(prefix="/v1", tags=["Inbox"])
Sender = Annotated[Principal, can("notices.send")]
Audience = Literal["everyone", "school_admin", "principal", "teacher", "counsellor", "accountant", "transport_manager", "warden",
                   "driver", "student", "parent"]


class InboxItem(Api):
    id: UUID
    title: str
    body: str
    link: str
    from_name: str
    created_at: datetime
    read: bool


class Unread(Api):
    unread: int


class ReadIn(ApiIn):
    ids: list[UUID] = Field(max_length=200)


class NoticeIn(ApiIn):
    title: str = Field(min_length=1, max_length=200)
    body: str = Field("", max_length=5000)
    audience: list[Audience] = Field(min_length=1, description='Role keys, or "everyone"')


class NoticeOut(Api):
    id: UUID
    title: str
    body: str
    to_roles: list[str]
    from_name: str
    created_at: datetime
    readers: int


def _for(me: Principal, q: Select) -> Select:
    """Messages to this person, and notices to everyone or to the person's role."""
    return q.where(or_(Message.to_user == me.user_id, Message.to_roles.has_key("everyone"), Message.to_roles.has_key(me.role)))


def _read(me: Principal):
    return select(Read.message_id).where(Read.message_id == Message.id, Read.user_id == me.user_id).exists()


@router.get("/inbox")
def inbox(me: Me, db: Db, cursor: str | None = None, limit: Limit = 50) -> Page[InboxItem]:
    q = _for(me, select(Message, _read(me).label("is_read")))
    rows, nxt, total = paginate(db, q, [Message.created_at, Message.id], cursor, limit, desc=True)
    keys = ("id", "title", "body", "link", "from_name", "created_at")
    return Page[InboxItem](items=[InboxItem(**{k: getattr(m, k) for k in keys}, read=r) for m, r in rows], next_cursor=nxt, total=total)


@router.get("/inbox/unread")
def unread(me: Me, db: Db) -> Unread:
    return Unread(unread=db.scalar(_for(me, select(func.count()).select_from(Message)).where(~_read(me))) or 0)


@router.post("/inbox/read", status_code=204)
def mark_read(body: ReadIn, me: Me, db: Db) -> None:
    """Ids of messages that are not for this person are ignored."""
    ids = db.scalars(_for(me, select(Message.id)).where(Message.id.in_(body.ids))).all()
    if ids:
        db.execute(insert(Read).values([{"message_id": i, "user_id": me.user_id} for i in ids]).on_conflict_do_nothing())
        db.commit()


@router.get("/notices")
def notices(me: Sender, db: Db, cursor: str | None = None, limit: Limit = 50) -> Page[NoticeOut]:
    """Notices of this school, newest first, with how many people opened them."""
    readers = select(func.count()).where(Read.message_id == Message.id).scalar_subquery()
    q = select(Message, readers.label("readers")).where(Message.to_user.is_(None))
    rows, nxt, total = paginate(db, q, [Message.created_at, Message.id], cursor, limit, desc=True)
    keys = ("id", "title", "body", "to_roles", "from_name", "created_at")
    return Page[NoticeOut](items=[NoticeOut(**{k: getattr(m, k) for k in keys}, readers=n) for m, n in rows], next_cursor=nxt, total=total)


@router.post("/notices", status_code=201)
def send_notice(body: NoticeIn, me: Sender, db: Db) -> NoticeOut:
    roles = ["everyone"] if "everyone" in body.audience else sorted(set(body.audience))
    m = Message(title=body.title, body=body.body, to_roles=roles, from_user=me.user_id, from_name=me.name)
    db.add(m)
    db.flush()
    audit(db, me, "notice.sent", "message", m.id, title=m.title, audience=roles)
    db.commit()
    return NoticeOut(id=m.id, title=m.title, body=m.body, to_roles=roles, from_name=m.from_name, created_at=m.created_at, readers=0)
