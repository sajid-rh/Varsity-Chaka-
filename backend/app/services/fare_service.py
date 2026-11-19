import logging
from datetime import datetime, timezone
from typing import Dict, Any, Tuple, Optional
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.core.gis import resolve_coordinates, get_road_route, DHAKA_ROAD_NETWORK_FACTOR
from app.models.system_setting import SystemSetting
from app.schemas.fare import CostBreakdown, PricingSettingsResponse

logger = logging.getLogger("varsity_chaka.fare_service")

# Default fallbacks if system settings are temporarily unseeded
DEFAULT_OCTANE_PRICE = 130.0
DEFAULT_MILEAGE = 35.0
DEFAULT_PLATFORM_FEE = 5.0


class FareService:
    @staticmethod
    def get_pricing_settings(db: Session) -> Dict[str, float]:
        """Reads pricing configuration from system_settings table."""
        keys = [
            "fuel_octane_price_per_liter",
            "standard_motorcycle_mileage_km_per_liter",
            "base_platform_service_fee",
        ]
        settings_rows = db.scalars(select(SystemSetting).where(SystemSetting.key.in_(keys))).all()
        mapping = {row.key: float(row.value) for row in settings_rows if row.value}

        return {
            "fuel_octane_price_per_liter": mapping.get("fuel_octane_price_per_liter", DEFAULT_OCTANE_PRICE),
            "standard_motorcycle_mileage_km_per_liter": mapping.get("standard_motorcycle_mileage_km_per_liter", DEFAULT_MILEAGE),
            "base_platform_service_fee": mapping.get("base_platform_service_fee", DEFAULT_PLATFORM_FEE),
        }

    @staticmethod
    def get_traffic_multiplier_and_condition(current_hour: Optional[int] = None) -> Tuple[float, str]:
        """
        Calibrated urban congestion model for Dhaka corridors.
        Peak Rush (08:00 - 10:30, 16:30 - 20:00) -> 1.45x
        Standard Midday (10:30 - 16:30) -> 1.15x
        Freeflow Off-peak (20:00 - 08:00) -> 1.0x
        """
        if current_hour is None:
            # Dhaka UTC+6
            current_hour = (datetime.now(timezone.utc).hour + 6) % 24

        if (8 <= current_hour <= 10) or (16 <= current_hour <= 19):
            return 1.45, "Heavy Peak Traffic"
        elif 10 < current_hour < 16:
            return 1.15, "Moderate Campus Traffic"
        else:
            return 1.0, "Fluid Freeflow"

    @staticmethod
    def calculate_cost_breakdown(
        db: Session,
        origin: str,
        destination: str,
        corridor: str = None
    ) -> CostBreakdown:
        pricing = FareService.get_pricing_settings(db)
        fuel_price = pricing["fuel_octane_price_per_liter"]
        mileage = pricing["standard_motorcycle_mileage_km_per_liter"]
        platform_fee = pricing["base_platform_service_fee"]

        # Resolve GIS coordinates
        o_coords = resolve_coordinates(origin)
        d_coords = resolve_coordinates(destination)

        # Calculate actual road distance and baseline duration
        route_info = get_road_route(o_coords, d_coords)
        road_km = route_info["distance_km"]
        baseline_mins = route_info["duration_minutes"]
        routing_src = route_info.get("routing_source", "estimated_road_network")

        traffic_mult, traffic_cond = FareService.get_traffic_multiplier_and_condition()
        adjusted_eta = max(5, int(round(baseline_mins * traffic_mult)))

        # Fuel consumption
        liters_needed = round(road_km / mileage, 3)
        total_fuel_cost = round(liters_needed * fuel_price, 2)

        # Peer cost share: 50% split with rider + small maintenance fee
        suggested_contrib = int(round((total_fuel_cost / 2.0) + platform_fee))
        # Ensure floor of ৳25 and ceiling of ৳250 for realistic campus commutes
        suggested_contrib = max(25, min(250, suggested_contrib))

        # Commercial benchmark comparison (commercial CNG/Pathao/Uber motorcycle base ~ ৳18/km)
        commercial_alt = max(50, int(round(road_km * 18.0)))
        student_savings = max(0, commercial_alt - suggested_contrib)

        return CostBreakdown(
            distance_km=road_km,
            routing_source=routing_src,
            fuel_octane_price_bdt=fuel_price,
            mileage_km_per_liter=mileage,
            fuel_liters_needed=liters_needed,
            total_fuel_cost_bdt=total_fuel_cost,
            platform_maintenance_fee_bdt=platform_fee,
            suggested_contribution_bdt=suggested_contrib,
            commercial_alternative_bdt=commercial_alt,
            student_savings_bdt=student_savings,
            eta_minutes=adjusted_eta,
            traffic_condition=traffic_cond,
            currency="BDT",
        )
