import { getUser, fetchWithAuth, isAuthenticated } from "../../utils/auth.js";
import { t } from "../../utils/i18n.js";
import { LiveRideMap, DHAKA_COORDINATES } from "../../components/LiveRideMap.js";

/**
 * Passenger Live Ride Map Page
 * Displays campus corridors, active commute telemetry, and live interactive Leaflet tracking.
 */
export function renderPassengerLiveMapPage() {
  if (!isAuthenticated()) {
    return `
      <section class="section text-center" style="padding: 4rem 1rem;">
        <div class="container" style="max-width: 500px;">
          <h2>${t("auth_required_title") || "Authentication Required"}</h2>
          <p style="margin: 1rem 0 1.5rem;">${t("auth_required_desc") || "Please log in to view the live ride map."}</p>
          <a href="#/login" class="btn btn-primary">${t("nav_login") || "Log In"}</a>
        </div>
      </section>
    `;
  }

  return `
    <div class="passenger-live-map-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1200px;">
        
        <!-- Header Banner -->
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                📍 Campus Mobility Radar
              </span>
              <span class="badge" style="background: rgba(59, 130, 246, 0.15); color: #3b82f6; font-weight: 700; font-size: 0.75rem;">
                🛰️ OpenStreetMap / Leaflet
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_live_map") || "Live Ride Map"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Real-time campus corridor tracking, verified pickup zones, and commuter telemetry.
            </p>
          </div>

          <div style="display: flex; gap: 0.75rem;">
            <a href="#/find-ride" class="btn btn-primary btn-sm">
              🔍 ${t("dash_btn_find_ride") || "Find a Ride"}
            </a>
            <a href="#/my-bookings" class="btn btn-outline btn-sm">
              🎒 ${t("nav_my_bookings") || "My Bookings"}
            </a>
          </div>
        </div>

        <!-- Corridors Quick Filter Strip -->
        <div class="card" style="padding: 1rem 1.25rem; margin-bottom: 1.5rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem; overflow-x: auto; white-space: nowrap; width: 100%; max-width: 850px;">
            <span style="font-size: 0.8rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Corridors:</span>
            <button class="btn btn-sm btn-outline corridor-filter-btn active" data-corridor="all" style="font-size: 0.78rem; padding: 0.25rem 0.65rem;">All Zones</button>
            <button class="btn btn-sm btn-outline corridor-filter-btn" data-origin="Mirpur 10" data-dest="DIU Ashulia" style="font-size: 0.78rem; padding: 0.25rem 0.65rem;">Mirpur 10 ⇄ DIU</button>
            <button class="btn btn-sm btn-outline corridor-filter-btn" data-origin="Dhanmondi 27" data-dest="DIU Ashulia" style="font-size: 0.78rem; padding: 0.25rem 0.65rem;">Dhanmondi ⇄ DIU</button>
            <button class="btn btn-sm btn-outline corridor-filter-btn" data-origin="Uttara Sector 7" data-dest="DIU Ashulia" style="font-size: 0.78rem; padding: 0.25rem 0.65rem;">Uttara ⇄ DIU</button>
            <button class="btn btn-sm btn-outline corridor-filter-btn" data-origin="Kuril" data-dest="DIU Ashulia" style="font-size: 0.78rem; padding: 0.25rem 0.65rem;">Kuril ⇄ DIU</button>
            <button class="btn btn-sm btn-outline corridor-filter-btn" data-origin="Farmgate" data-dest="DIU Ashulia" style="font-size: 0.78rem; padding: 0.25rem 0.65rem;">Farmgate ⇄ DIU</button>
          </div>
          <div id="live-active-trip-status" style="font-size: 0.82rem; color: var(--text-light); font-weight: 600;">
            Checking active trips...
          </div>
        </div>

        <!-- Interactive Map Container -->
        <div class="card" style="padding: 0; overflow: hidden; position: relative; border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm);">
          <div id="passenger-leaflet-map" style="width: 100%; height: 540px; position: relative; z-index: 1;"></div>
          
          <!-- Map Overlay HUD -->
          <div style="position: absolute; bottom: 1.25rem; left: 1.25rem; z-index: 10; background: var(--card-bg); padding: 0.75rem 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); backdrop-filter: blur(8px); max-width: 380px; box-shadow: var(--shadow-md);">
            <div style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); display: flex; align-items: center; gap: 0.4rem; margin-bottom: 0.25rem;">
              <span style="width: 8px; height: 8px; border-radius: 50%; background: #10b981; display: inline-block;"></span>
              Active University Commute Grid
            </div>
            <div style="font-size: 0.75rem; color: var(--text-light); line-height: 1.4;">
              Green markers indicate verified campus pickup nodes. Telemetry updates automatically every 10 seconds.
            </div>
          </div>
        </div>

        <!-- Active Trip Telemetry Card (If Commuting) -->
        <div id="passenger-active-trip-panel" style="display: none; margin-top: 1.5rem;"></div>

      </div>
    </div>
  `;
}

export async function initPassengerLiveMapEvents() {
  let mapInstance = null;
  const container = document.getElementById("passenger-leaflet-map");
  if (!container) return;

  // Initialize Default Map centered on Dhaka Campus corridor
  mapInstance = new LiveRideMap({
    containerId: "passenger-leaflet-map",
    origin: "Mirpur 10",
    destination: "DIU Ashulia",
    rideId: null,
    rideStatus: "active"
  });
  mapInstance.init();

  // Check if passenger currently has an active trip (started or accepted)
  try {
    const res = await fetchWithAuth("/api/v1/my-rides");
    if (res.ok) {
      const data = await res.json();
      const requests = data.passenger_requests || [];
      const activeReq = requests.find(r => r.status === "started" || r.status === "accepted" || r.status === "confirmed");
      const statusEl = document.getElementById("live-active-trip-status");
      const tripPanel = document.getElementById("passenger-active-trip-panel");

      if (activeReq && activeReq.ride) {
        if (statusEl) {
          statusEl.innerHTML = `<span style="color: #10b981; font-weight: 700;">🟢 Active Trip: ${activeReq.ride.origin} → ${activeReq.ride.destination}</span>`;
        }
        
        // Re-focus map on this specific ride
        if (mapInstance) {
          mapInstance.origin = activeReq.ride.origin;
          mapInstance.destination = activeReq.ride.destination;
          mapInstance.rideId = activeReq.ride.id;
          mapInstance.rideStatus = activeReq.status;
          mapInstance.destroy();
          mapInstance = new LiveRideMap({
            containerId: "passenger-leaflet-map",
            origin: activeReq.ride.origin,
            destination: activeReq.ride.destination,
            rideId: activeReq.ride.id,
            rideStatus: activeReq.status
          });
          mapInstance.init();
        }

        if (tripPanel) {
          tripPanel.style.display = "block";
          tripPanel.innerHTML = `
            <div class="card" style="padding: 1.5rem; border: 1px solid #10b981;">
              <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
                <div>
                  <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700;">Live Commute In Progress</span>
                  <h3 style="font-size: 1.25rem; font-weight: 700; margin: 0.5rem 0 0.25rem;">
                    ${activeReq.ride.origin} &rarr; ${activeReq.ride.destination}
                  </h3>
                  <div style="font-size: 0.85rem; color: var(--text-light);">
                    Corridor: <strong>${activeReq.ride.corridor}</strong> • Status: <strong style="text-transform: uppercase; color: #10b981;">${activeReq.status}</strong>
                  </div>
                </div>
                <div style="display: flex; gap: 0.5rem;">
                  <a href="#/my-bookings" class="btn btn-outline btn-sm">Trip Details</a>
                  <a href="#/safety-center" class="btn btn-sm" style="background: #ef4444; color: #fff; font-weight: 700;">🚨 Safety / SOS</a>
                </div>
              </div>
            </div>
          `;
        }
      } else {
        if (statusEl) {
          statusEl.innerHTML = `<span style="color: var(--text-light);">0 active in-progress trips</span>`;
        }
      }
    }
  } catch (e) {
    // ignore
  }

  // Corridor Filter Buttons
  document.querySelectorAll(".corridor-filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".corridor-filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const origin = btn.getAttribute("data-origin");
      const dest = btn.getAttribute("data-dest");
      if (origin && dest && mapInstance) {
        mapInstance.origin = origin;
        mapInstance.destination = dest;
        mapInstance.destroy();
        mapInstance = new LiveRideMap({
          containerId: "passenger-leaflet-map",
          origin,
          destination: dest,
          rideId: null,
          rideStatus: "active"
        });
        mapInstance.init();
      }
    });
  });
}
