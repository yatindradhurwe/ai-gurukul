"""Audit rows and events, written in the caller's transaction.

Audit rows wait in audit_outbox until the relay has handed them to core-service.
"""

import logging
import threading
from uuid import UUID

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from . import core_client
from .db import SessionLocal
from .errors import ApiError
from .models import AuditOutbox, OutboxEvent

log = logging.getLogger("relay")


def audit(db: Session, who, action: str, entity: str = "", entity_id="", school_id: UUID | None = None, **details):
    db.add(AuditOutbox(
        school_id=school_id or who.school_id, actor_id=getattr(who, "user_id", None), actor_name=getattr(who, "name", ""),
        ip=getattr(who, "ip", ""), action=action, entity=entity, entity_id=str(entity_id), details=details,
    ))


def emit(db: Session, type_: str, **payload):
    db.add(OutboxEvent(type=type_, school_id=db.info["school_id"], payload=payload))


def relay_audit(batch: int = 200) -> int:
    """Send waiting rows. Core ignores ids it already has, so a crash half-way only repeats harmlessly."""
    with SessionLocal() as db:
        rows = list(db.scalars(select(AuditOutbox).order_by(AuditOutbox.at).limit(batch).with_for_update(skip_locked=True)))
        if rows:
            core_client.core.send_audit([{
                "id": str(r.id), "at": r.at.isoformat(), "schoolId": str(r.school_id),
                "actorId": str(r.actor_id) if r.actor_id else None, "actorName": r.actor_name, "service": "notification",
                "action": r.action, "entity": r.entity, "entityId": r.entity_id, "details": r.details, "ip": r.ip,
            } for r in rows])
            db.execute(delete(AuditOutbox).where(AuditOutbox.id.in_([r.id for r in rows])))
            db.commit()
        return len(rows)


class Relay(threading.Thread):
    def __init__(self) -> None:
        super().__init__(daemon=True, name="audit-relay")
        self.stop = threading.Event()

    def run(self) -> None:
        wait = 2.0
        while not self.stop.wait(wait):
            try:
                wait = 0.1 if relay_audit() else 2.0
            except ApiError as e:
                log.warning("activity log not sent yet: %s", e.code)
                wait = 15.0
            except Exception:
                log.exception("activity log relay failed")
                wait = 15.0
