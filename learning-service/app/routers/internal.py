"""Calls between services. Never expose /v1/internal through the public gateway."""

from datetime import datetime, timedelta
from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy import select

from ..api import Api, now
from ..db import SessionLocal
from ..deps import service_only
from ..models import OutboxEvent

router = APIRouter(prefix="/v1/internal", tags=["Internal"], dependencies=[Depends(service_only)])


class EventOut(Api):
    id: int
    type: str
    school_id: UUID
    payload: dict
    at: datetime


@router.get("/events")
def events(after: int = 0, limit: int = 200) -> list[EventOut]:
    """Newest few seconds are held back, so an event that commits late is not skipped."""
    q = select(OutboxEvent).where(OutboxEvent.id > after, OutboxEvent.at < now() - timedelta(seconds=5))
    with SessionLocal() as db:
        return [EventOut.model_validate(e) for e in db.scalars(q.order_by(OutboxEvent.id).limit(max(1, min(limit, 500))))]
