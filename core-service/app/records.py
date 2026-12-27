"""Audit rows and outbox events. Both join the caller's transaction."""

from uuid import UUID

from sqlalchemy.orm import Session

from .models import AuditLog, OutboxEvent


def audit(db: Session, who, action: str, entity: str = "", entity_id="", school_id: UUID | None = None, **details):
    """`who` is a Principal, a User or None (nobody signed in)."""
    user = getattr(who, "user", who)
    db.add(AuditLog(
        actor_id=getattr(user, "id", None), actor_name=getattr(user, "name", "") or "",
        school_id=school_id or getattr(who, "school_id", None), ip=getattr(who, "ip", "") or "",
        action=action, entity=entity, entity_id=str(entity_id), details=details,
    ))


def emit(db: Session, type_: str, school_id: UUID | None = None, **payload):
    db.add(OutboxEvent(type=type_, school_id=school_id, payload=payload))
