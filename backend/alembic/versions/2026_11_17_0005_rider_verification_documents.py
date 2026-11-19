"""rider verification documents and motorcycle verification default

Revision ID: 0005_rider_verification_documents
Revises: 0004_sync_extended_columns
Create Date: 2026-11-17 16:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy.engine.reflection import Inspector


# revision identifiers, used by Alembic.
revision: str = '0005_rider_verification_documents'
down_revision: Union[str, None] = '0004_sync_extended_columns'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = Inspector.from_engine(bind)
    existing_tables = set(inspector.get_table_names())

    # 1. Add verification document columns to `users`
    if 'users' in existing_tables:
        existing_user_cols = {col['name'] for col in inspector.get_columns('users')}
        user_cols_to_add = [
            ('license_front_url', sa.Column('license_front_url', sa.String(length=512), nullable=True)),
            ('license_back_url', sa.Column('license_back_url', sa.String(length=512), nullable=True)),
            ('student_id_card_url', sa.Column('student_id_card_url', sa.String(length=512), nullable=True)),
            ('rider_rejection_reason', sa.Column('rider_rejection_reason', sa.String(length=500), nullable=True)),
            ('rider_applied_at', sa.Column('rider_applied_at', sa.DateTime(timezone=True), nullable=True)),
            ('rider_verified_at', sa.Column('rider_verified_at', sa.DateTime(timezone=True), nullable=True)),
        ]
        for col_name, col_def in user_cols_to_add:
            if col_name not in existing_user_cols:
                op.add_column('users', col_def)

    # 2. Add verification document columns and update server_default on `motorcycles`
    if 'motorcycles' in existing_tables:
        existing_moto_cols = {col['name'] for col in inspector.get_columns('motorcycles')}
        moto_cols_to_add = [
            ('registration_doc_url', sa.Column('registration_doc_url', sa.String(length=512), nullable=True)),
            ('motorcycle_photo_url', sa.Column('motorcycle_photo_url', sa.String(length=512), nullable=True)),
            ('rejection_reason', sa.Column('rejection_reason', sa.String(length=500), nullable=True)),
        ]
        for col_name, col_def in moto_cols_to_add:
            if col_name not in existing_moto_cols:
                op.add_column('motorcycles', col_def)

        # Update server_default for is_verified to 0 (False) for newly created motorcycles
        with op.batch_alter_table('motorcycles') as batch_op:
            batch_op.alter_column(
                'is_verified',
                server_default=sa.text('0'),
                existing_type=sa.Boolean(),
                existing_nullable=False,
            )


def downgrade() -> None:
    bind = op.get_bind()
    inspector = Inspector.from_engine(bind)
    existing_tables = set(inspector.get_table_names())

    if 'motorcycles' in existing_tables:
        existing_moto_cols = {col['name'] for col in inspector.get_columns('motorcycles')}
        with op.batch_alter_table('motorcycles') as batch_op:
            for col_name in ['rejection_reason', 'motorcycle_photo_url', 'registration_doc_url']:
                if col_name in existing_moto_cols:
                    batch_op.drop_column(col_name)
            batch_op.alter_column(
                'is_verified',
                server_default=sa.text('1'),
                existing_type=sa.Boolean(),
                existing_nullable=False,
            )

    if 'users' in existing_tables:
        existing_user_cols = {col['name'] for col in inspector.get_columns('users')}
        with op.batch_alter_table('users') as batch_op:
            for col_name in [
                'rider_verified_at', 'rider_applied_at', 'rider_rejection_reason',
                'student_id_card_url', 'license_back_url', 'license_front_url'
            ]:
                if col_name in existing_user_cols:
                    batch_op.drop_column(col_name)
