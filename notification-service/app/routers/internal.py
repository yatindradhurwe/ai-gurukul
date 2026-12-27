"""Calls between services. Never expose /v1/internal through the public gateway."""

from uuid import UUID

from fastapi import APIRouter, Depends
from pydantic import Field

from ..api import ApiIn
from ..db import school_session
from ..deps import service_only
from ..models import Message

router = APIRouter(prefix="/v1/internal", tags=["Internal"], dependencies=[Depends(service_only)])


class MessageIn(ApiIn):
    school_id: UUID
    user_ids: list[UUID] = Field(min_length=1, max_length=2000)
    title: str = Field(min_length=1, max_length=200)
    body: str = Field("", max_length=5000)
    link: str = Field("", max_length=300, pattern=r"^(/[A-Za-z0-9/_-]*)?$", description="A page of the website, never another site")
    from_name: str = "AI Gurukul"


@router.post("/messages", status_code=204)
def send(body: MessageIn) -> None:
    """Another service puts a message in the inbox of some people."""
    with school_session(body.school_id) as db:
        db.add_all([Message(to_user=u, title=body.title, body=body.body, link=body.link, from_name=body.from_name) for u in set(body.user_ids)])
        db.commit()
