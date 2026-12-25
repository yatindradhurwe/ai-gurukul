"""Database access with row-level security.

Every table with a school_id has a policy that compares it with the setting app.school_id.
The setting is made at the start of each transaction from session.info, so a query without
a school finds nothing, and a row can never be written into another school.
"""

from datetime import datetime
from uuid import UUID

from sqlalchemy import DateTime, MetaData, create_engine, event, text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from .config import get_settings

engine = create_engine(get_settings().database_url, pool_pre_ping=True, pool_size=10, max_overflow=20)
SessionLocal = sessionmaker(engine, expire_on_commit=False)


@event.listens_for(Session, "after_begin")
def _set_school(session: Session, _transaction, connection) -> None:
    school_id = session.info.get("school_id")
    connection.execute(text("select set_config('app.school_id', :s, true)"), {"s": str(school_id or "")})


def school_session(school_id: UUID | None) -> Session:
    return SessionLocal(info={"school_id": school_id})


def check_role() -> None:
    """Row-level security is silently skipped for superusers and BYPASSRLS roles, so refuse to run as one."""
    with engine.connect() as c:
        if c.scalar(text("select rolsuper or rolbypassrls from pg_roles where rolname = current_user")):
            raise RuntimeError("DATABASE_URL uses a role that skips row-level security. Use a plain role.")


class Base(DeclarativeBase):
    metadata = MetaData(naming_convention={
        "ix": "ix_%(table_name)s_%(column_0_N_name)s",
        "uq": "uq_%(table_name)s_%(column_0_N_name)s",
        "ck": "ck_%(table_name)s_%(constraint_name)s",
        "fk": "fk_%(table_name)s_%(column_0_N_name)s",
        "pk": "pk_%(table_name)s",
    })
    type_annotation_map = {datetime: DateTime(timezone=True), dict: JSONB, list: JSONB}
