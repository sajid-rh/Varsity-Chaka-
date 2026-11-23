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
    <div class="passenger-live-map-page" style="padding: 1.5rem 0 3rem; font-family: 'Inter', sans-serif;">
      <div class="container" style="max-width: 1200px; margin: 0 auto; padding: 0 1rem;">
        
        <!-- Header -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; color: var(--text-main); margin: 0 0 4px 0; line-height: 1.25;">
              ${t("nav_live_map") || "Live Ride Map"}
            </h1>
            <p style="font-size: 13px; color: var(--text-muted); margin: 0;">
              Real-time campus corridor tracking and verified commuter telemetry.
            </p>
          </div>

          <div style="display: flex; align-items: center; gap: 8px;">
            <a href="#/my-bookings" style="height: 38px; padding: 0 16px; font-size: 13px; font-weight: 600; border-radius: 9px; border: 1px solid var(--border-subtle); color: var(--text-main); background: var(--bg-card); text-decoration: none; box-shadow: 0 1px 3px rgba(0,0,0,0.03); display: inline-flex; align-items: center; gap: 6px;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
              <span>${t("nav_my_bookings") || "My Bookings"}</span>
            </a>
          </div>
        </div>

        <!-- Corridors Quick Filter Strip -->
        <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 12px 18px; margin-bottom: 1.25rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
          <div style="display: flex; align-items: center; gap: 8px; overflow-x: auto; white-space: nowrap; width: 100%; max-width: 860px; padding: 2px 0;">
            <span style="font-size: 12px; font-weight: 700; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.04em;">Corridors:</span>
            <button class="corridor-filter-btn active" data-corridor="all" style="font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 6px; border: 1px solid #55B4F0; background: #55B4F0; color: #ffffff; cursor: pointer;">All Zones</button>
            <button class="corridor-filter-btn" data-origin="Mirpur 10" data-dest="DIU Ashulia" style="font-size: 12px; font-weight: 500; padding: 4px 10px; border-radius: 6px; border: 1px solid var(--border-subtle); background: var(--bg-subtle); color: var(--text-muted); cursor: pointer;">Mirpur 10 ⇄ DIU</button>
            <button class="corridor-filter-btn" data-origin="Dhanmondi 27" data-dest="DIU Ashulia" style="font-size: 12px; font-weight: 500; padding: 4px 10px; border-radius: 6px; border: 1px solid var(--border-subtle); background: var(--bg-subtle); color: var(--text-muted); cursor: pointer;">Dhanmondi ⇄ DIU</button>
            <button class="corridor-filter-btn" data-origin="Uttara Sector 7" data-dest="DIU Ashulia" style="font-size: 12px; font-weight: 500; padding: 4px 10px; border-radius: 6px; border: 1px solid var(--border-subtle); background: var(--bg-subtle); color: var(--text-muted); cursor: pointer;">Uttara ⇄ DIU</button>
            <button class="corridor-filter-btn" data-origin="Kuril" data-dest="DIU Ashulia" style="font-size: 12px; font-weight: 500; padding: 4px 10px; border-radius: 6px; border: 1px solid var(--border-subtle); background: var(--bg-subtle); color: var(--text-muted); cursor: pointer;">Kuril ⇄ DIU</button>
            <button class="corridor-filter-btn" data-origin="Farmgate" data-dest="DIU Ashulia" style="font-size: 12px; font-weight: 500; padding: 4px 10px; border-radius: 6px; border: 1px solid var(--border-subtle); background: var(--bg-subtle); color: var(--text-muted); cursor: pointer;">Farmgate ⇄ DIU</button>
          </div>
          <div id="live-active-trip-status" style="font-size: 12px; color: var(--text-muted); font-weight: 600;">
            Checking active trips...
          </div>
        </div>

        <!-- Interactive Map Container -->
        <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; overflow: hidden; position: relative; box-shadow: 0 2px 8px rgba(0,0,0,0.03);">
          <div id="passenger-leaflet-map" style="width: 100%; height: 560px; position: relative; z-index: 1;"></div>
          
          <!-- Map Overlay HUD -->
          <div style="position: absolute; bottom: 18px; left: 18px; z-index: 10; background: var(--bg-card); padding: 12px 18px; border-radius: 10px; border: 1px solid var(--border-subtle); max-width: 360px; box-shadow: 0 4px 14px rgba(0,0,0,0.08);">
            <div style="font-size: 13px; font-weight: 700; color: var(--text-main); display: flex; align-items: center; gap: 6px; margin-bottom: 3px;">
              <span style="width: 7px; height: 7px; border-radius: 50%; background: #16A36A; display: inline-block;"></span>
              Active University Commute Grid
            </div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.4;">
              Green markers indicate verified campus pickup nodes. Telemetry updates automatically every 10 seconds.
            </div>
          </div>
        </div>

        <!-- Active Trip Telemetry Card (If Commuting) -->
        <div id="passenger-active-trip-panel" style="display: none; margin-top: 1.25rem;"></div>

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
          statusEl.innerHTML = `<span style="color: #10b981; font-weight: 700;">Active Trip: ${activeReq.ride.origin} → ${activeReq.ride.destination}</span>`;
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
                  <span style="display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 600; color: #0284C7;">
                    <span style="width: 6px; height: 6px; border-radius: 50%; background: #0284C7;"></span>
                    Live Commute In Progress
                  </span>
                  <h3 style="font-size: 1.25rem; font-weight: 700; margin: 0.5rem 0 0.25rem;">
                    ${activeReq.ride.origin} &rarr; ${activeReq.ride.destination}
                  </h3>
                  <div style="font-size: 0.85rem; color: var(--text-light);">
                    Corridor: <strong>${activeReq.ride.corridor}</strong> • Status: <strong style="text-transform: uppercase; color: #0284C7;">${activeReq.status}</strong>
                  </div>
                </div>
                <div style="display: flex; gap: 0.5rem;">
                  <a href="#/my-bookings" class="btn btn-outline btn-sm">Trip Details</a>
                  <a href="#/safety-center" class="btn btn-sm" style="background: #ef4444; color: #fff; font-weight: 600; display: inline-flex; align-items: center; gap: 5px;">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                    Safety / SOS
                  </a>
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
