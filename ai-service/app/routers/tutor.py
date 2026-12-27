"""Conversations with Joy."""

from datetime import datetime
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter
from pydantic import Field
from sqlalchemy import delete, func, select, update
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from .. import core_client, model
from ..api import Api, ApiIn, Limit, Page, now, paginate
from ..config import INDIA, get_settings
from ..db import school_session
from ..deps import Db, Principal, can
from ..errors import ApiError, not_found
from ..models import DailyUse, Message, Thread
from ..records import audit

router = APIRouter(prefix="/v1", tags=["Tutor"])
User = Annotated[Principal, can("ai.use")]


class Status(Api):
    connected: bool = Field(description="False until an AI key is set")
    used_today: int
    daily_limit: int


class Question(ApiIn):
    text: str = Field(min_length=1, max_length=4000)


class MessageOut(Api):
    id: UUID
    author: str = Field(description="person or joy")
    text: str
    created_at: datetime


class ThreadOut(Api):
    id: UUID
    title: str
    created_at: datetime


class ThreadFull(ThreadOut):
    messages: list[MessageOut]


def used_today(db: Db, me: Principal) -> int:
    q = select(DailyUse.questions).where(DailyUse.user_id == me.user_id, DailyUse.day == now().astimezone(INDIA).date())
    return db.scalar(q) or 0


def _count(db: Session, me: Principal) -> UUID:
    """Counts one question, or refuses. One statement, so asking twice at once cannot pass the limit."""
    most = get_settings().answers_per_day
    q = insert(DailyUse).values(user_id=me.user_id, day=now().astimezone(INDIA).date(), questions=1)
    q = q.on_conflict_do_update(index_elements=[DailyUse.user_id, DailyUse.day], set_={"questions": DailyUse.questions + 1},
                                where=DailyUse.questions < most)
    row = db.scalar(q.returning(DailyUse.id))
    if not row or most < 1:
        raise ApiError(429, "ai.daily_limit", f"You have used all {most} questions for today. Joy is back tomorrow.")
    return row


def _thread(db: Db, me: Principal, thread_id: UUID) -> Thread:
    t = db.get(Thread, thread_id)
    if not t or t.user_id != me.user_id:
        raise not_found("conversation")
    return t


@router.get("/status")
def status(me: User, db: Db) -> Status:
    return Status(connected=model.connected(), used_today=used_today(db, me), daily_limit=get_settings().answers_per_day)


@router.get("/threads")
def threads(me: User, db: Db, cursor: str | None = None, limit: Limit = 50) -> Page[ThreadOut]:
    q = select(Thread).where(Thread.user_id == me.user_id)
    rows, nxt, total = paginate(db, q, [Thread.created_at, Thread.id], cursor, limit, desc=True)
    return Page[ThreadOut](items=rows, next_cursor=nxt, total=total)


@router.get("/threads/{thread_id}")
def thread(thread_id: UUID, me: User, db: Db) -> ThreadFull:
    return ThreadFull.model_validate(_thread(db, me, thread_id))


@router.delete("/threads/{thread_id}", status_code=204)
def delete_thread(thread_id: UUID, me: User, db: Db) -> None:
    """Its questions still count towards today's limit."""
    t = _thread(db, me, thread_id)
    audit(db, me, "ai.conversation_deleted", "thread", t.id)
    db.delete(t)
    db.commit()


def _ask(me: Principal, thread_id: UUID | None, question: str) -> ThreadFull:
    s = get_settings()
    if not model.connected():
        raise ApiError(503, "ai.not_connected", "Joy is not connected yet.")
    # Asked every time: a parent who takes consent back is respected at once.
    if me.role == "student" and not set(me.student_ids) & core_client.core.consented(me.school_id, "ai_tutor"):
        raise ApiError(403, "consent.missing", "Your parent has not allowed the AI tutor yet. They can do it in their app.")
    with school_session(me.school_id) as db:
        use_id = _count(db, me)
        t = _thread(db, me, thread_id) if thread_id else Thread(user_id=me.user_id, title=question[:120])
        db.add(t)
        db.flush()
        history = [(m.author, m.text) for m in t.messages][-s.history_messages:]
        while history and history[0][0] == "joy":
            history.pop(0)
        q = Message(thread_id=t.id, user_id=me.user_id, author="person", text=question)
        db.add(q)
        db.commit()
        thread_id, question_id = t.id, q.id
    # The database is free while the model thinks.
    try:
        answer = model.ask([*history, ("person", question)])
    except ApiError:
        with school_session(me.school_id) as db:  # a question without an answer does not count
            db.execute(delete(Message).where(Message.id == question_id))
            db.execute(update(DailyUse).where(DailyUse.id == use_id).values(questions=DailyUse.questions - 1))
            if not db.scalar(select(func.count()).where(Message.thread_id == thread_id)):
                db.execute(delete(Thread).where(Thread.id == thread_id))
            db.commit()
        raise
    with school_session(me.school_id) as db:
        db.add(Message(thread_id=thread_id, user_id=me.user_id, author="joy", text=answer.text,
                       input_tokens=answer.input_tokens, output_tokens=answer.output_tokens))
        db.commit()
        return ThreadFull.model_validate(db.get(Thread, thread_id))


@router.post("/threads", status_code=201)
def start(body: Question, me: User) -> ThreadFull:
    """Asks the first question of a new conversation."""
    return _ask(me, None, body.text)


@router.post("/threads/{thread_id}/messages")
def go_on(thread_id: UUID, body: Question, me: User) -> ThreadFull:
    return _ask(me, thread_id, body.text)
