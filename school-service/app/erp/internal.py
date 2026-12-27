"""Calls between services. Never expose /v1/internal through the public gateway."""

from datetime import date, datetime, timedelta
from typing import Literal
from uuid import UUID

from fastapi import APIRouter, Depends
from pydantic import Field
from sqlalchemy import select, update

from .. import core_client
from ..api import Api, ApiIn, now
from ..db import SessionLocal, school_session
from ..deps import service_only
from ..errors import ApiError
from .models import (
    AttendanceRecord,
    AttendanceSession,
    ClassSubject,
    OutboxEvent,
    SchoolClass,
    StaffProfile,
    Student,
)

router = APIRouter(prefix="/v1/internal", tags=["Internal"], dependencies=[Depends(service_only)])


class EventOut(Api):
    id: int
    type: str
    school_id: UUID
    payload: dict
    at: datetime


class Seen(ApiIn):
    student_id: UUID
    status: Literal["present", "absent"]
    confidence: int = Field(ge=0, le=100)


class CameraIn(ApiIn):
    school_id: UUID
    class_id: UUID
    date: date
    results: list[Seen] = Field(max_length=300)


@router.get("/events")
def events(after: int = 0, limit: int = 200) -> list[EventOut]:
    """Newest few seconds are held back, so an event that commits late is not skipped."""
    q = select(OutboxEvent).where(OutboxEvent.id > after, OutboxEvent.at < now() - timedelta(seconds=5))
    with SessionLocal() as db:
        return [EventOut.model_validate(e) for e in db.scalars(q.order_by(OutboxEvent.id).limit(max(1, min(limit, 500))))]


@router.post("/attendance/camera", status_code=204)
def camera_results(body: CameraIn) -> None:
    """edge-service sends what the camera saw. It only becomes attendance when a person confirms it.

    Needs the face attendance module, and skips every child without the parents' consent.
    """
    if "face_attendance" not in core_client.core.school(body.school_id)["modules"]:
        raise ApiError(403, "module.off", "Face attendance is switched off for this school.")
    allowed = core_client.core.consented(body.school_id, "face_attendance")
    with school_session(body.school_id) as db:
        sid = db.scalar(select(AttendanceSession.id).where(
            AttendanceSession.class_id == body.class_id, AttendanceSession.date == body.date, AttendanceSession.status == "open"))
        for r in [x for x in body.results if x.student_id in allowed] if sid else []:
            db.execute(update(AttendanceRecord).where(
                AttendanceRecord.session_id == sid, AttendanceRecord.student_id == r.student_id,
            ).values(camera_status=r.status, camera_confidence=r.confidence))
        db.commit()


class RosterIn(ApiIn):
    school_id: UUID
    user_id: UUID
    student_ids: list[UUID] = Field([], max_length=200)


class RosterClass(Api):
    id: UUID
    label: str
    grade: str


class Roster(Api):
    classes: list[RosterClass]
    taught_class_ids: list[UUID] = Field(description="Classes this person leads or teaches")
    student_classes: dict[UUID, UUID] = Field(description="Student id to class id, without children who have no class")


@router.post("/roster")
def roster(body: RosterIn) -> Roster:
    """Who belongs to which class, for services that keep something per class, such as homework."""
    with school_session(body.school_id) as db:
        classes = db.scalars(select(SchoolClass)).all()
        staff = db.scalar(select(StaffProfile.id).where(StaffProfile.user_id == body.user_id, StaffProfile.left_on.is_(None)))
        taught = {c.id for c in classes if staff and c.class_teacher_id == staff}
        if staff:
            taught |= set(db.scalars(select(ClassSubject.class_id).where(ClassSubject.teacher_id == staff)))
        rows = db.execute(select(Student.id, Student.class_id).where(Student.id.in_(body.student_ids), Student.class_id.is_not(None)))
        return Roster(classes=[RosterClass(id=c.id, label=c.label, grade=c.grade) for c in classes],
                      taught_class_ids=sorted(taught), student_classes=dict(rows.all()))
