"""Shared request/response pieces: camelCase JSON, UTC times, cursor pagination, phone cleaning."""

import base64
import json
import re
from datetime import UTC, date, datetime
from typing import Annotated, Any
from uuid import UUID

from fastapi import Query
from pydantic import AfterValidator, BaseModel, ConfigDict
from pydantic.alias_generators import to_camel
from sqlalchemy import Select, func, select, tuple_
from sqlalchemy.orm import Session

from .errors import ApiError


class Api(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel, populate_by_name=True, from_attributes=True, str_strip_whitespace=True
    )


class ApiIn(Api):
    """Request bodies: unknown fields are an error, so a typo never disappears silently."""

    model_config = ConfigDict(extra="forbid")


class Page[T](Api):
    items: list[T]
    next_cursor: str | None = None
    total: int


def clean_phone(v: str) -> str:
    digits = re.sub(r"[\s\-()]", "", v)
    if m := re.fullmatch(r"(?:\+?91|0)?([6-9]\d{9})", digits):
        return "+91" + m[1]
    raise ValueError("Enter a 10-digit Indian mobile number")


def clean_email(v: str) -> str:
    v = v.strip().lower()
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", v) or len(v) > 254:
        raise ValueError("Enter a valid email address")
    return v


Phone = Annotated[str, AfterValidator(clean_phone)]
Email = Annotated[str, AfterValidator(clean_email)]
Limit = Annotated[int, Query(ge=1, le=200)]


def now() -> datetime:
    return datetime.now(UTC)


def _encode(values: list[Any]) -> str:
    def plain(v):
        if isinstance(v, datetime):
            return {"t": v.isoformat()}
        if isinstance(v, date):
            return {"d": v.isoformat()}
        if isinstance(v, UUID):
            return {"u": str(v)}
        return v

    return base64.urlsafe_b64encode(json.dumps([plain(v) for v in values]).encode()).decode().rstrip("=")


def _decode(cursor: str) -> list[Any]:
    def real(v):
        if isinstance(v, dict):
            if "t" in v:
                return datetime.fromisoformat(v["t"])
            if "d" in v:
                return date.fromisoformat(v["d"])
            return UUID(v["u"])
        return v

    try:
        return [real(v) for v in json.loads(base64.urlsafe_b64decode(cursor + "=" * (-len(cursor) % 4)))]
    except Exception:
        raise ApiError(400, "request.bad_cursor", "This page link is not valid any more.") from None


def paginate(db: Session, stmt: Select, keys: list, cursor: str | None, limit: int, desc: bool = False):
    """Keyset pagination. `keys` must be non-null columns and end with a unique one.

    Returns (rows, next_cursor, total). Rows are tuples when the statement selects several things.
    """
    total = db.scalar(select(func.count()).select_from(stmt.order_by(None).subquery())) or 0
    if cursor:
        values = _decode(cursor)
        if len(values) != len(keys):
            raise ApiError(400, "request.bad_cursor", "This page link is not valid any more.")
        edge = tuple_(*keys)
        stmt = stmt.where(edge < tuple_(*values) if desc else edge > tuple_(*values))
    stmt = stmt.add_columns(*[k.label(f"_k{i}") for i, k in enumerate(keys)])
    stmt = stmt.order_by(*[k.desc() if desc else k.asc() for k in keys]).limit(limit + 1)
    rows = db.execute(stmt).all()
    more = len(rows) > limit
    rows = rows[:limit]
    nxt = _encode(list(rows[-1][-len(keys):])) if more else None
    trimmed = [r[: -len(keys)] for r in rows]
    return [r[0] if len(r) == 1 else r for r in trimmed], nxt, total


def like(q: str) -> str:
    return "%" + q.strip().replace("\\", "\\\\").replace("%", r"\%").replace("_", r"\_") + "%"
