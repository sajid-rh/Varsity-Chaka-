"""sync extended columns and create mobility tables

Revision ID: 0004_sync_extended_columns
Revises: 0003_add_username_column
Create Date: 2026-11-17 15:30:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy.engine.reflection import Inspector


# revision identifiers, used by Alembic.
revision: str = '0004_sync_extended_columns'
down_revision: Union[str, None] = '0003_add_username_column'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = Inspector.from_engine(bind)
    existing_tables = set(inspector.get_table_names())

    # -------------------------------------------------------------
    # 1. Extended Profile & Capability Columns on `users` table
    # -------------------------------------------------------------
    if 'users' in existing_tables:
        existing_user_cols = {col['name'] for col in inspector.get_columns('users')}
        user_columns_to_add = [
            ('phone', sa.Column('phone', sa.String(length=20), nullable=True)),
            ('department', sa.Column('department', sa.String(length=100), nullable=True)),
            ('batch', sa.Column('batch', sa.String(length=50), nullable=True)),
            ('bio', sa.Column('bio', sa.String(length=255), nullable=True)),
            ('profile_photo', sa.Column('profile_photo', sa.String(length=2048), nullable=True)),
            ('emergency_contact_name', sa.Column('emergency_contact_name', sa.String(length=100), nullable=True)),
            ('emergency_contact_phone', sa.Column('emergency_contact_phone', sa.String(length=20), nullable=True)),
            ('gender', sa.Column('gender', sa.String(length=20), nullable=True)),
            ('rider_verification_status', sa.Column('rider_verification_status', sa.String(length=20), nullable=False, server_default='unverified')),
            ('driving_license_number', sa.Column('driving_license_number', sa.String(length=100), nullable=True)),
            ('driving_license_expiry', sa.Column('driving_license_expiry', sa.String(length=50), nullable=True)),
            ('student_id_verified', sa.Column('student_id_verified', sa.Boolean(), nullable=False, server_default=sa.text('0'))),
            ('rating_avg', sa.Column('rating_avg', sa.Float(), nullable=False, server_default=sa.text('5.0'))),
            ('rating_count', sa.Column('rating_count', sa.Integer(), nullable=False, server_default=sa.text('0'))),
        ]
        for col_name, col_def in user_columns_to_add:
            if col_name not in existing_user_cols:
                op.add_column('users', col_def)

    # -------------------------------------------------------------
    # 2. Table `motorcycles`
    # -------------------------------------------------------------
    if 'motorcycles' not in existing_tables:
        op.create_table(
            'motorcycles',
            sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
            sa.Column('user_id', sa.Integer(), nullable=False),
            sa.Column('brand', sa.String(length=50), nullable=False),
            sa.Column('model', sa.String(length=50), nullable=False),
            sa.Column('license_plate', sa.String(length=50), nullable=False),
            sa.Column('color', sa.String(length=30), nullable=False),
            sa.Column('cc', sa.Integer(), nullable=True),
            sa.Column('registration_number', sa.String(length=50), nullable=True),
            sa.Column('is_active', sa.Boolean(), nullable=False, server_default=sa.text('1')),
            sa.Column('is_verified', sa.Boolean(), nullable=False, server_default=sa.text('1')),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
            sa.PrimaryKeyConstraint('id')
        )
        op.create_index(op.f('ix_motorcycles_id'), 'motorcycles', ['id'], unique=False)
        op.create_index(op.f('ix_motorcycles_user_id'), 'motorcycles', ['user_id'], unique=False)

    # -------------------------------------------------------------
    # 3. Table `rides`
    # -------------------------------------------------------------
    if 'rides' not in existing_tables:
        op.create_table(
            'rides',
            sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
            sa.Column('rider_id', sa.Integer(), nullable=False),
            sa.Column('motorcycle_id', sa.Integer(), nullable=True),
            sa.Column('university_id', sa.Integer(), nullable=False),
            sa.Column('origin', sa.String(length=150), nullable=False),
            sa.Column('destination', sa.String(length=150), nullable=False),
            sa.Column('corridor', sa.String(length=100), nullable=False),
            sa.Column('departure_time', sa.DateTime(timezone=True), nullable=False),
            sa.Column('available_seats', sa.Integer(), nullable=False, server_default=sa.text('1')),
            sa.Column('contribution_bdt', sa.Integer(), nullable=False),
            sa.Column('helmet_provided', sa.Boolean(), nullable=False, server_default=sa.text('1')),
            sa.Column('notes', sa.Text(), nullable=True),
            sa.Column('status', sa.String(length=30), nullable=False, server_default='active'),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.ForeignKeyConstraint(['motorcycle_id'], ['motorcycles.id'], ondelete='SET NULL'),
            sa.ForeignKeyConstraint(['rider_id'], ['users.id'], ondelete='CASCADE'),
            sa.ForeignKeyConstraint(['university_id'], ['universities.id'], ondelete='CASCADE'),
            sa.PrimaryKeyConstraint('id')
        )
        op.create_index(op.f('ix_rides_id'), 'rides', ['id'], unique=False)
        op.create_index(op.f('ix_rides_rider_id'), 'rides', ['rider_id'], unique=False)
        op.create_index(op.f('ix_rides_university_id'), 'rides', ['university_id'], unique=False)
        op.create_index(op.f('ix_rides_corridor'), 'rides', ['corridor'], unique=False)
        op.create_index(op.f('ix_rides_departure_time'), 'rides', ['departure_time'], unique=False)
        op.create_index(op.f('ix_rides_status'), 'rides', ['status'], unique=False)

    # -------------------------------------------------------------
    # 4. Table `ride_requests`
    # -------------------------------------------------------------
    if 'ride_requests' not in existing_tables:
        op.create_table(
            'ride_requests',
            sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
            sa.Column('ride_id', sa.Integer(), nullable=False),
            sa.Column('passenger_id', sa.Integer(), nullable=False),
            sa.Column('pickup_point', sa.String(length=150), nullable=False),
            sa.Column('note', sa.Text(), nullable=True),
            sa.Column('status', sa.String(length=30), nullable=False, server_default='pending'),
            sa.Column('started_at', sa.DateTime(timezone=True), nullable=True),
            sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
            sa.Column('cancelled_at', sa.DateTime(timezone=True), nullable=True),
            sa.Column('cancellation_reason', sa.Text(), nullable=True),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.ForeignKeyConstraint(['passenger_id'], ['users.id'], ondelete='CASCADE'),
            sa.ForeignKeyConstraint(['ride_id'], ['rides.id'], ondelete='CASCADE'),
            sa.PrimaryKeyConstraint('id')
        )
        op.create_index(op.f('ix_ride_requests_id'), 'ride_requests', ['id'], unique=False)
        op.create_index(op.f('ix_ride_requests_ride_id'), 'ride_requests', ['ride_id'], unique=False)
        op.create_index(op.f('ix_ride_requests_passenger_id'), 'ride_requests', ['passenger_id'], unique=False)
        op.create_index(op.f('ix_ride_requests_status'), 'ride_requests', ['status'], unique=False)
    else:
        req_cols = {col['name'] for col in inspector.get_columns('ride_requests')}
        req_columns_to_add = [
            ('started_at', sa.Column('started_at', sa.DateTime(timezone=True), nullable=True)),
            ('completed_at', sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True)),
            ('cancelled_at', sa.Column('cancelled_at', sa.DateTime(timezone=True), nullable=True)),
            ('cancellation_reason', sa.Column('cancellation_reason', sa.Text(), nullable=True)),
        ]
        for col_name, col_def in req_columns_to_add:
            if col_name not in req_cols:
                op.add_column('ride_requests', col_def)

    # -------------------------------------------------------------
    # 5. Table `notifications`
    # -------------------------------------------------------------
    if 'notifications' not in existing_tables:
        op.create_table(
            'notifications',
            sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
            sa.Column('user_id', sa.Integer(), nullable=False),
            sa.Column('title', sa.String(length=150), nullable=False),
            sa.Column('message', sa.Text(), nullable=False),
            sa.Column('type', sa.String(length=50), nullable=False, server_default='info'),
            sa.Column('link', sa.String(length=255), nullable=True),
            sa.Column('is_read', sa.Boolean(), nullable=False, server_default=sa.text('0')),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
            sa.PrimaryKeyConstraint('id')
        )
        op.create_index(op.f('ix_notifications_id'), 'notifications', ['id'], unique=False)
        op.create_index(op.f('ix_notifications_user_id'), 'notifications', ['user_id'], unique=False)
        op.create_index(op.f('ix_notifications_is_read'), 'notifications', ['is_read'], unique=False)

    # -------------------------------------------------------------
    # 6. Table `reviews`
    # -------------------------------------------------------------
    if 'reviews' not in existing_tables:
        op.create_table(
            'reviews',
            sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
            sa.Column('ride_id', sa.Integer(), nullable=False),
            sa.Column('reviewer_id', sa.Integer(), nullable=False),
            sa.Column('reviewee_id', sa.Integer(), nullable=False),
            sa.Column('rating', sa.Integer(), nullable=False),
            sa.Column('comment', sa.Text(), nullable=True),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.ForeignKeyConstraint(['reviewee_id'], ['users.id'], ondelete='CASCADE'),
            sa.ForeignKeyConstraint(['reviewer_id'], ['users.id'], ondelete='CASCADE'),
            sa.ForeignKeyConstraint(['ride_id'], ['rides.id'], ondelete='CASCADE'),
            sa.PrimaryKeyConstraint('id')
        )
        op.create_index(op.f('ix_reviews_id'), 'reviews', ['id'], unique=False)
        op.create_index(op.f('ix_reviews_ride_id'), 'reviews', ['ride_id'], unique=False)
        op.create_index(op.f('ix_reviews_reviewee_id'), 'reviews', ['reviewee_id'], unique=False)

    # -------------------------------------------------------------
    # 7. Table `activity_logs`
    # -------------------------------------------------------------
    if 'activity_logs' not in existing_tables:
        op.create_table(
            'activity_logs',
            sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
            sa.Column('event_type', sa.String(length=50), nullable=False),
            sa.Column('title', sa.String(length=150), nullable=False),
            sa.Column('description', sa.Text(), nullable=False),
            sa.Column('severity', sa.String(length=20), nullable=False, server_default='info'),
            sa.Column('user_id', sa.Integer(), nullable=True),
            sa.Column('university_id', sa.Integer(), nullable=True),
            sa.Column('metadata_json', sa.Text(), nullable=True),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.ForeignKeyConstraint(['university_id'], ['universities.id'], ondelete='SET NULL'),
            sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='SET NULL'),
            sa.PrimaryKeyConstraint('id')
        )
        op.create_index(op.f('ix_activity_logs_id'), 'activity_logs', ['id'], unique=False)
        op.create_index(op.f('ix_activity_logs_event_type'), 'activity_logs', ['event_type'], unique=False)
        op.create_index(op.f('ix_activity_logs_user_id'), 'activity_logs', ['user_id'], unique=False)
        op.create_index(op.f('ix_activity_logs_university_id'), 'activity_logs', ['university_id'], unique=False)
        op.create_index(op.f('ix_activity_logs_created_at'), 'activity_logs', ['created_at'], unique=False)


def downgrade() -> None:
    # Drop tables in reverse dependency order
    op.drop_table('activity_logs')
    op.drop_table('reviews')
    op.drop_table('notifications')
    op.drop_table('ride_requests')
    op.drop_table('rides')
    op.drop_table('motorcycles')

    # Remove extended columns from users
    with op.batch_alter_table('users') as batch_op:
        user_cols = [
            'rating_count', 'rating_avg', 'student_id_verified',
            'driving_license_expiry', 'driving_license_number',
            'rider_verification_status', 'gender', 'emergency_contact_phone',
            'emergency_contact_name', 'profile_photo', 'bio', 'batch',
            'department', 'phone'
        ]
        for col_name in user_cols:
            batch_op.drop_column(col_name)
