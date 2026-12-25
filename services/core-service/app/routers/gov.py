from typing import Annotated, Literal
from uuid import UUID

from fastapi import APIRouter
from pydantic import Field
from sqlalchemy import func, select
from sqlalchemy.dialects.postgresql import insert

from ..api import Api, ApiIn
from ..deps import Db, Principal, can
from ..errors import ApiError, not_found
from ..models import GovUnit, GovUserScope, Membership, School
from ..records import audit

router = APIRouter(prefix="/v1/gov", tags=["Government hierarchy"])
Manager = Annotated[Principal, can("gov.manage")]
PARENT = {"state": None, "district": "state", "block": "district"}


class UnitIn(ApiIn):
    level: Literal["state", "district", "block"]
    name: str = Field(min_length=2, max_length=120)
    parent_id: UUID | None = None


class UnitOut(Api):
    id: UUID
    parent_id: UUID | None
    level: str
    name: str
    schools: int
    officers: int


class ScopeIn(ApiIn):
    unit_id: UUID


@router.get("/units")
def units(me: Manager, db: Db) -> list[UnitOut]:
    """The whole tree. A unit's school count includes the units below it."""
    rows = list(db.scalars(select(GovUnit).order_by(GovUnit.name)))
    schools = dict(db.execute(select(School.gov_unit_id, func.count()).group_by(School.gov_unit_id)).all())
    officers = dict(db.execute(select(GovUserScope.unit_id, func.count()).group_by(GovUserScope.unit_id)).all())
    kids: dict = {}
    for u in rows:
        kids.setdefault(u.parent_id, []).append(u)

    def total(u: GovUnit) -> int:
        return schools.get(u.id, 0) + sum(total(k) for k in kids.get(u.id, []))

    return [UnitOut(id=u.id, parent_id=u.parent_id, level=u.level, name=u.name, schools=total(u),
                    officers=officers.get(u.id, 0)) for u in rows]


@router.post("/units", status_code=201)
def add_unit(body: UnitIn, me: Manager, db: Db) -> UnitOut:
    parent = db.get(GovUnit, body.parent_id) if body.parent_id else None
    if (parent.level if parent else None) != PARENT[body.level]:
        raise ApiError(422, "gov_unit.wrong_parent", f"A {body.level} must sit under a {PARENT[body.level] or 'nothing'}.",
                       {"fields": {"parentId": "Wrong level"}})
    u = GovUnit(**body.model_dump())
    db.add(u)
    db.flush()
    audit(db, me, "gov_unit.created", "gov_unit", u.id, name=u.name, level=u.level)
    db.commit()
    return UnitOut(id=u.id, parent_id=u.parent_id, level=u.level, name=u.name, schools=0, officers=0)


@router.put("/users/{user_id}/scope", status_code=204)
def set_scope(user_id: UUID, body: ScopeIn, me: Manager, db: Db) -> None:
    if not db.get(GovUnit, body.unit_id):
        raise not_found("gov_unit")
    if not any(m.role.level == "government" for m in db.scalars(select(Membership).where(Membership.user_id == user_id))):
        raise ApiError(409, "gov.not_officer", "This person is not a government officer.")
    db.execute(insert(GovUserScope).values(user_id=user_id, unit_id=body.unit_id).on_conflict_do_update(
        index_elements=[GovUserScope.user_id], set_={"unit_id": body.unit_id}))
    audit(db, me, "gov.scope_set", "user", user_id, unit=str(body.unit_id))
    db.commit()
