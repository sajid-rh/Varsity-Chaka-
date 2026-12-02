from typing import Optional
from pydantic import BaseModel, Field


class FareEstimateRequest(BaseModel):
    origin: str = Field(..., min_length=2, max_length=150)
    destination: str = Field(..., min_length=2, max_length=150)
    corridor: Optional[str] = Field(None, max_length=150)


class CostBreakdown(BaseModel):
    distance_km: float
    routing_source: str
    fuel_octane_price_bdt: float
    mileage_km_per_liter: float
    fuel_liters_needed: float
    total_fuel_cost_bdt: float
    platform_maintenance_fee_bdt: float
    base_fare_bdt: int = 50
    per_km_rate_bdt: float = 8.0
    platform_fee_percent: float = 5.0
    rider_earnings_bdt: float = 0.0
    suggested_contribution_bdt: int
    commercial_alternative_bdt: int
    student_savings_bdt: int
    eta_minutes: int
    traffic_condition: str # "Heavy Peak Traffic", "Moderate Campus Traffic", "Fluid Freeflow"
    currency: str = "BDT"


class PricingSettingsResponse(BaseModel):
    fuel_octane_price_per_liter: float
    standard_motorcycle_mileage_km_per_liter: float
    base_platform_service_fee: float


class PricingSettingsUpdate(BaseModel):
    fuel_octane_price_per_liter: Optional[float] = None
    standard_motorcycle_mileage_km_per_liter: Optional[float] = None
    base_platform_service_fee: Optional[float] = None
