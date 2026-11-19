import math
import logging
from typing import Optional, Tuple, Dict, Any
import httpx

logger = logging.getLogger("varsity_chaka.gis")

# =============================================================================
# DHAKA CAMPUS & TRANSIT LANDMARK COORDINATE REGISTRY (Lat, Lon)
# =============================================================================
DHAKA_LANDMARK_COORDINATES: Dict[str, Tuple[float, float]] = {
    # DIU (Daffodil International University) Campuses
    "diu ashulia": (23.8769, 90.3204),
    "diu smart city": (23.8778, 90.3218),
    "diu knowledge tower": (23.8769, 90.3204),
    "knowledge tower": (23.8769, 90.3204),
    "diu main campus": (23.8778, 90.3218),
    "diu main gate": (23.8778, 90.3218),
    "diu gate 1": (23.8778, 90.3218),
    "diu gate 2": (23.8755, 90.3195),
    "ashulia": (23.8820, 90.3210),
    "dhanmondi 27": (23.7533, 90.3770),
    "diu dhanmondi": (23.7533, 90.3770),
    "sobhanbag": (23.7533, 90.3770),

    # Mirpur Corridor
    "mirpur 10": (23.8071, 90.3686),
    "mirpur 10 roundabout": (23.8071, 90.3686),
    "mirpur 1": (23.7956, 90.3537),
    "mirpur 1 bus stand": (23.7956, 90.3537),
    "mirpur 2": (23.8040, 90.3580),
    "mirpur 11": (23.8170, 90.3640),
    "mirpur 12": (23.8250, 90.3645),
    "mirpur 14": (23.8115, 90.3780),
    "mirpur dohs": (23.8340, 90.3650),
    "mirpur": (23.8071, 90.3686),

    # Dhanmondi / Farmgate Corridor
    "dhanmondi 32": (23.7516, 90.3776),
    "dhanmondi": (23.7465, 90.3760),
    "shukrabad": (23.7525, 90.3800),
    "farmgate": (23.7561, 90.3872),
    "farmgate ananda": (23.7561, 90.3872),
    "panthapath": (23.7510, 90.3890),
    "karwan bazar": (23.7515, 90.3930),
    "shahbagh": (23.7380, 90.3955),

    # Uttara / Airport Corridor
    "uttara sector 7": (23.8683, 90.3980),
    "uttara sector 11": (23.8760, 90.3900),
    "uttara sector 3": (23.8640, 90.3990),
    "uttara sector 1": (23.8560, 90.4010),
    "rabindra sarani": (23.8683, 90.3980),
    "zamzam tower": (23.8760, 90.3900),
    "uttara": (23.8720, 90.3960),
    "airport": (23.8517, 90.4080),
    "airport station": (23.8517, 90.4080),
    "khilkhet": (23.8310, 90.4170),

    # Mohakhali / Banani / Gulshan
    "mohakhali": (23.7776, 90.4034),
    "mohakhali wireless": (23.7776, 90.4034),
    "mohakhali flyover": (23.7780, 90.4020),
    "banani": (23.7937, 90.4043),
    "kemal ataturk": (23.7937, 90.4043),
    "gulshan 1": (23.7808, 90.4168),
    "gulshan 2": (23.7925, 90.4150),

    # Bashundhara / Kuril / Badda (NSU, IUB, AIUB, BRACU)
    "kuril": (23.8193, 90.4208),
    "kuril flyover": (23.8193, 90.4208),
    "kuril bishwa road": (23.8193, 90.4208),
    "bashundhara": (23.8151, 90.4256),
    "nsu": (23.8151, 90.4256),
    "nsu gate 8": (23.8151, 90.4256),
    "iub": (23.8160, 90.4260),
    "aiub": (23.8222, 90.4268),
    "bracu": (23.7725, 90.4255),
    "brac university": (23.7725, 90.4255),
    "merul badda": (23.7725, 90.4255),
    "rampura": (23.7632, 90.4262),
    "rampura bridge": (23.7632, 90.4262),

    # Dhaka University / Old Dhaka (DU, BUET)
    "du": (23.7317, 90.3958),
    "du tsc": (23.7317, 90.3958),
    "curzon hall": (23.7262, 90.4048),
    "nilkhet": (23.7329, 90.3855),
    "buet": (23.7265, 90.3920),

    # Savar / Baipayl / Nabinagar / Gazipur
    "savar": (23.8442, 90.2583),
    "savar bus stand": (23.8442, 90.2583),
    "baipayl": (23.9475, 90.2858),
    "baipayl mor": (23.9475, 90.2858),
    "nabinagar": (23.9142, 90.2550),
    "gabtoli": (23.7847, 90.3444),
    "gazipur": (23.9980, 90.4200),
}

# Empirical Dhaka Urban Road Network Factor (Road Distance / Straight-Line)
# Accounts for river crossings, flyovers, U-turns and urban street grid.
DHAKA_ROAD_NETWORK_FACTOR = 1.32

# Average commuter motorcycle speed in mixed Dhaka urban traffic (km/h)
AVERAGE_MOTORCYCLE_SPEED_KMH = 26.0

# OSRM Public Routing Server URL (Default project-osrm endpoint)
OSRM_SERVER_URL = "https://router.project-osrm.org/route/v1/driving"


def resolve_coordinates(location_str: Optional[str]) -> Optional[Tuple[float, float]]:
    """
    Resolves a location string or landmark into geographic coordinates (latitude, longitude).
    Supports:
    1. Direct comma-separated coordinates: '23.8103, 90.4125'
    2. Exact landmark match against Dhaka registry
    3. Token/word intersection matching
    """
    if not location_str or not location_str.strip():
        return None

    cleaned = location_str.strip().lower()

    # 1. Direct coordinate format check
    if "," in cleaned:
        parts = cleaned.split(",")
        if len(parts) == 2:
            try:
                lat = float(parts[0].strip())
                lon = float(parts[1].strip())
                # Validate Dhaka / Bangladesh latitude/longitude bounds
                if 20.0 <= lat <= 27.0 and 88.0 <= lon <= 93.0:
                    return (lat, lon)
            except ValueError:
                pass

    # 2. Exact match in Dhaka landmark registry
    if cleaned in DHAKA_LANDMARK_COORDINATES:
        return DHAKA_LANDMARK_COORDINATES[cleaned]

    # 3. Substring match
    for key, coords in DHAKA_LANDMARK_COORDINATES.items():
        if key in cleaned or cleaned in key:
            return coords

    # 4. Token overlap match
    words = set(w for w in cleaned.replace("-", " ").replace(",", " ").replace("/", " ").split() if len(w) > 2)
    best_match = None
    best_overlap = 0

    for key, coords in DHAKA_LANDMARK_COORDINATES.items():
        k_words = set(key.split())
        overlap = len(words.intersection(k_words))
        if overlap > best_overlap:
            best_overlap = overlap
            best_match = coords

    if best_match and best_overlap > 0:
        return best_match

    return None


def haversine_distance(coord1: Tuple[float, float], coord2: Tuple[float, float]) -> float:
    """
    Calculates the great-circle distance between two points on the Earth (in kilometers).
    coord = (latitude, longitude)
    """
    lat1, lon1 = coord1
    lat2, lon2 = coord2

    # Radius of earth in kilometers
    r = 6371.0

    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = (
        math.sin(delta_phi / 2.0) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0) ** 2
    )
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return r * c


def get_road_route(
    origin: Tuple[float, float],
    destination: Tuple[float, float],
    timeout: float = 1.2,
) -> Dict[str, Any]:
    """
    Computes road network distance and estimated duration.
    Attempts OSRM road routing API first; if unavailable, offline, or timed out,
    safely falls back to the calibrated urban road network model (never straight-line).
    """
    lat1, lon1 = origin
    lat2, lon2 = destination

    # Calculate straight-line as mathematical baseline
    straight_km = haversine_distance(origin, destination)

    # Fast return for negligible distances (< 50 meters)
    if straight_km < 0.05:
        return {
            "distance_km": 0.0,
            "duration_minutes": 0,
            "routing_source": "identical_location",
            "straight_line_km": 0.0,
        }

    # Attempt OSRM live routing
    osrm_url = f"{OSRM_SERVER_URL}/{lon1},{lat1};{lon2},{lat2}?overview=false"
    try:
        with httpx.Client(timeout=timeout) as client:
            resp = client.get(osrm_url)
            if resp.status_code == 200:
                data = resp.json()
                if data.get("code") == "Ok" and data.get("routes"):
                    route = data["routes"][0]
                    dist_meters = route.get("distance", 0.0)
                    dur_seconds = route.get("duration", 0.0)
                    dist_km = round(dist_meters / 1000.0, 2)
                    dur_mins = max(1, int(round(dur_seconds / 60.0)))
                    return {
                        "distance_km": dist_km,
                        "duration_minutes": dur_mins,
                        "routing_source": "osrm_road_network",
                        "straight_line_km": round(straight_km, 2),
                    }
    except Exception as exc:
        logger.debug("OSRM routing service unavailable or timed out (%s), using urban road network model", exc)

    # Safe deterministic road network fallback
    # Road network factor converts geodesic distance into real road distance
    estimated_road_km = round(straight_km * DHAKA_ROAD_NETWORK_FACTOR, 2)
    estimated_duration_mins = max(2, int(round((estimated_road_km / AVERAGE_MOTORCYCLE_SPEED_KMH) * 60.0)))

    return {
        "distance_km": estimated_road_km,
        "duration_minutes": estimated_duration_mins,
        "routing_source": "estimated_road_network",
        "straight_line_km": round(straight_km, 2),
    }


def calculate_commute_detour(
    rider_origin: str,
    rider_dest: str,
    passenger_pickup: str,
    passenger_dest: str,
) -> Dict[str, Any]:
    """
    Authoritative detour calculation:
    Compares the rider's direct road journey (O -> D)
    against the joint ride with passenger (O -> P -> Q -> D).

    Returns:
    - detour_km: Additional road kilometers required by rider
    - detour_minutes: Additional minutes of travel time
    - base_distance_km: Direct rider route road distance
    - joint_distance_km: Multi-stop route road distance
    - routing_source: 'osrm_road_network' or 'estimated_road_network'
    - pickup_distance_km: Distance from rider origin to passenger pickup
    - dest_distance_km: Distance from passenger dropoff to rider destination
    """
    c_ro = resolve_coordinates(rider_origin)
    c_rd = resolve_coordinates(rider_dest)
    c_pp = resolve_coordinates(passenger_pickup)
    c_pd = resolve_coordinates(passenger_dest)

    # If any coordinate cannot be resolved, provide safe baseline estimate
    if not (c_ro and c_rd and c_pp and c_pd):
        return {
            "detour_km": 1.5,
            "detour_minutes": 5,
            "base_distance_km": 15.0,
            "joint_distance_km": 16.5,
            "routing_source": "heuristic_fallback",
            "pickup_distance_km": 1.0,
            "dest_distance_km": 0.5,
        }

    # 1. Base route: Rider Origin -> Rider Destination
    base_route = get_road_route(c_ro, c_rd)
    base_dist = base_route["distance_km"]
    base_time = base_route["duration_minutes"]

    # 2. Leg 1: Rider Origin -> Passenger Pickup
    leg1 = get_road_route(c_ro, c_pp)

    # 3. Leg 2: Passenger Pickup -> Passenger Destination
    leg2 = get_road_route(c_pp, c_pd)

    # 4. Leg 3: Passenger Destination -> Rider Destination
    leg3 = get_road_route(c_pd, c_rd)

    joint_dist = round(leg1["distance_km"] + leg2["distance_km"] + leg3["distance_km"], 2)
    joint_time = leg1["duration_minutes"] + leg2["duration_minutes"] + leg3["duration_minutes"]

    detour_km = round(max(0.0, joint_dist - base_dist), 2)
    detour_mins = max(0, joint_time - base_time)

    # If joint route ends up slightly smaller due to discrete rounding, clamp to 0
    if detour_km < 0.1:
        detour_km = 0.0
        detour_mins = 0

    source = base_route["routing_source"]

    return {
        "detour_km": detour_km,
        "detour_minutes": detour_mins,
        "base_distance_km": base_dist,
        "joint_distance_km": joint_dist,
        "routing_source": source,
        "pickup_distance_km": leg1["distance_km"],
        "dest_distance_km": leg3["distance_km"],
    }
