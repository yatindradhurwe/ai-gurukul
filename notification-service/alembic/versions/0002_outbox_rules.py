"""keep the outbox tables apart by school too"""

from alembic import op

revision = '0002'
down_revision = '0001'
branch_labels = None
depends_on = None

SCHOOL = "nullif(current_setting('app.school_id', true), '')::uuid"
TABLES = ["audit_outbox", "outbox_events"]


def upgrade() -> None:
    # A request for one school sees and writes only that school's rows. The relay and /v1/internal/events, which open the
    # database without a school, still see every row: they hand them on for all schools.
    rule = f"{SCHOOL} is null or school_id = {SCHOOL}"
    for table in TABLES:
        op.execute(f"alter table {table} enable row level security")
        op.execute(f"alter table {table} force row level security")
        op.execute(f"create policy own_school_or_service on {table} using ({rule}) with check ({rule})")


def downgrade() -> None:
    for table in TABLES:
        op.execute(f"drop policy own_school_or_service on {table}")
        op.execute(f"alter table {table} no force row level security")
        op.execute(f"alter table {table} disable row level security")
