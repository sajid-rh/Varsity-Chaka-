"""enterprise platform extensions: password reset, emergency contacts, incidents, live telemetry, and system pricing settings

Revision ID: 0007_enterprise_platform_extensions
Revises: 0006_user_blocks_table
Create Date: 2026-11-17 20:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy.engine.reflection import Inspector


# revision identifiers, used by Alembic.
revision: str = '0007_enterprise_platform_extensions'
down_revision: Union[str, None] = '0006_user_blocks_table'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = Inspector.from_engine(bind)
    existing_tables = set(inspector.get_table_names())

    # 1. Extend users table with password reset columns
    if "users" in existing_tables:
        user_cols = {col["name"] for col in inspector.get_columns("users")}
        with op.batch_alter_table("users") as batch_op:
            if "reset_password_token" not in user_cols:
                batch_op.add_column(sa.Column("reset_password_token", sa.String(length=255), nullable=True))
                batch_op.create_index("ix_users_reset_password_token", ["reset_password_token"], unique=False)
            if "reset_password_expires_at" not in user_cols:
                batch_op.add_column(sa.Column("reset_password_expires_at", sa.DateTime(timezone=True), nullable=True))

    # 2. Create emergency_contacts table
    if "emergency_contacts" not in existing_tables:
        op.create_table(
            "emergency_contacts",
            sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True, nullable=False),
            sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
            sa.Column("name", sa.String(length=100), nullable=False),
            sa.Column("relationship_type", sa.String(length=50), nullable=False, server_default="guardian"),
            sa.Column("phone", sa.String(length=20), nullable=False),
            sa.Column("is_primary", sa.Boolean(), nullable=False, server_default=sa.text("0")),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        )
        op.create_index("ix_emergency_contacts_user_id", "emergency_contacts", ["user_id"])

    # 3. Create incident_reports table
    if "incident_reports" not in existing_tables:
        op.create_table(
            "incident_reports",
            sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True, nullable=False),
            sa.Column("reporter_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
            sa.Column("reported_user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
            sa.Column("ride_id", sa.Integer(), sa.ForeignKey("rides.id", ondelete="SET NULL"), nullable=True),
            sa.Column("incident_type", sa.String(length=50), nullable=False),
            sa.Column("severity", sa.String(length=20), nullable=False, server_default="medium"),
            sa.Column("description", sa.Text(), nullable=False),
            sa.Column("status", sa.String(length=20), nullable=False, server_default="open"),
            sa.Column("admin_notes", sa.Text(), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.Column("resolved_at", sa.DateTime(timezone=True), nullable=True),
        )
        op.create_index("ix_incident_reports_reporter_id", "incident_reports", ["reporter_id"])
        op.create_index("ix_incident_reports_reported_user_id", "incident_reports", ["reported_user_id"])
        op.create_index("ix_incident_reports_ride_id", "incident_reports", ["ride_id"])

    # 4. Create ride_locations table
    if "ride_locations" not in existing_tables:
        op.create_table(
            "ride_locations",
            sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True, nullable=False),
            sa.Column("ride_id", sa.Integer(), sa.ForeignKey("rides.id", ondelete="CASCADE"), nullable=False),
            sa.Column("rider_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
            sa.Column("latitude", sa.Float(), nullable=False),
            sa.Column("longitude", sa.Float(), nullable=False),
            sa.Column("speed_kmh", sa.Float(), nullable=True),
            sa.Column("heading_deg", sa.Float(), nullable=True),
            sa.Column("recorded_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        )
        op.create_index("ix_ride_locations_ride_id", "ride_locations", ["ride_id"])
        op.create_index("ix_ride_locations_rider_id", "ride_locations", ["rider_id"])
        op.create_index("ix_ride_locations_recorded_at", "ride_locations", ["recorded_at"])

    # 5. Create system_settings table
    if "system_settings" not in existing_tables:
        op.create_table(
            "system_settings",
            sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True, nullable=False),
            sa.Column("key", sa.String(length=100), unique=True, nullable=False),
            sa.Column("value", sa.Text(), nullable=False),
            sa.Column("description", sa.String(length=255), nullable=True),
            sa.Column("category", sa.String(length=50), nullable=False, server_default="pricing"),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.Column("updated_by_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        )
        op.create_index("ix_system_settings_key", "system_settings", ["key"])

        # Seed default pricing settings
        op.execute(
            "INSERT INTO system_settings (key, value, description, category) VALUES "
            "('fuel_octane_price_per_liter', '130.0', 'Current Octane Fuel price per liter in BDT', 'pricing'), "
            "('standard_motorcycle_mileage_km_per_liter', '35.0', 'Average motorcycle mileage in km/L in urban traffic', 'pricing'), "
            "('base_platform_service_fee', '5.0', 'Flat platform maintenance cost per shared seat in BDT', 'pricing')"
        )


def downgrade() -> None:
    op.drop_table("system_settings")
    op.drop_table("ride_locations")
    op.drop_table("incident_reports")
    op.drop_table("emergency_contacts")
    with op.batch_alter_table("users") as batch_op:
        batch_op.drop_index("ix_users_reset_password_token")
        batch_op.drop_column("reset_password_expires_at")
        batch_op.drop_column("reset_password_token")
