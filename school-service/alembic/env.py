import os

from sqlalchemy import create_engine

from alembic import context
from app.config import get_settings
from app.db import Base
from app.erp import models  # noqa: F401

# Tables are owned by a separate role where possible; the app itself never changes the schema.
url = os.environ.get("MIGRATION_DATABASE_URL") or get_settings().database_url

with create_engine(url).connect() as connection:
    context.configure(connection=connection, target_metadata=Base.metadata, compare_type=True)
    with context.begin_transaction():
        context.run_migrations()
