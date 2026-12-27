"""rights for learning, AI, notifications and the marketplace, given to the roles that already exist"""

from alembic import op

revision = '0002'
down_revision = '0001'
branch_labels = None
depends_on = None

RIGHTS = {
    "school_admin": ["learning.view", "learning.edit", "ai.use", "notices.send"],
    "principal": ["learning.view", "ai.use", "notices.send"],
    "teacher": ["learning.view", "learning.edit", "ai.use"],
    "student": ["learning.view", "ai.use"],
    "parent": ["learning.view"],
    "provider": ["courses.sell"],
    "super_admin": ["courses.review"],
}


def upgrade() -> None:
    # Also the copies a school made of a standard role: they keep its key. A new installation gets these from app/seed.py.
    for role, rights in RIGHTS.items():
        for right in rights:
            op.execute(f"""insert into role_permissions (role_id, permission) select id, '{right}' from roles where key = '{role}'
                           on conflict do nothing""")


def downgrade() -> None:
    rights = ", ".join(f"'{r}'" for r in sorted({r for v in RIGHTS.values() for r in v}))
    op.execute(f"delete from role_permissions where permission in ({rights})")
