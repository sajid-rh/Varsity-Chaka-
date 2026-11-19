"""create user_blocks table for community safety and smart matching

Revision ID: 0006_user_blocks_table
Revises: 0005_rider_verification_documents
Create Date: 2026-11-17 19:40:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy.engine.reflection import Inspector


# revision identifiers, used by Alembic.
revision: str = '0006_user_blocks_table'
down_revision: Union[str, None] = '0005_rider_verification_documents'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = Inspector.from_engine(bind)
    existing_tables = set(inspector.get_table_names())

    if 'user_blocks' not in existing_tables:
        op.create_table(
            'user_blocks',
            sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
            sa.Column('blocker_id', sa.Integer(), nullable=False),
            sa.Column('blocked_id', sa.Integer(), nullable=False),
            sa.Column('reason', sa.String(length=255), nullable=True),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.ForeignKeyConstraint(['blocker_id'], ['users.id'], ondelete='CASCADE'),
            sa.ForeignKeyConstraint(['blocked_id'], ['users.id'], ondelete='CASCADE'),
            sa.PrimaryKeyConstraint('id'),
            sa.UniqueConstraint('blocker_id', 'blocked_id', name='uq_user_blocks_blocker_blocked')
        )
        op.create_index(op.f('ix_user_blocks_id'), 'user_blocks', ['id'], unique=False)
        op.create_index(op.f('ix_user_blocks_blocker_id'), 'user_blocks', ['blocker_id'], unique=False)
        op.create_index(op.f('ix_user_blocks_blocked_id'), 'user_blocks', ['blocked_id'], unique=False)


def downgrade() -> None:
    bind = op.get_bind()
    inspector = Inspector.from_engine(bind)
    existing_tables = set(inspector.get_table_names())

    if 'user_blocks' in existing_tables:
        op.drop_index(op.f('ix_user_blocks_blocked_id'), table_name='user_blocks')
        op.drop_index(op.f('ix_user_blocks_blocker_id'), table_name='user_blocks')
        op.drop_index(op.f('ix_user_blocks_id'), table_name='user_blocks')
        op.drop_table('user_blocks')
