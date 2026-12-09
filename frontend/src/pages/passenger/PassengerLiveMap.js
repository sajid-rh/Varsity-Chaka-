import { getUser, fetchWithAuth, isAuthenticated, getAppMode } from "../../utils/auth.js";
import { t } from "../../utils/i18n.js";
import {
  renderRideMapComponent,
  initRideMap,
  destroyRideMap,
  setPickupLocation,
  setDropoffLocation,
  updateDriverPosition,
  syncActiveTripSimulation,
} from "../../components/rideMap.js";
import { resolveCoordinates } from "../../components/LiveRideMap.js";

/**
 * Live Ride Map Page (Passenger & Rider Real-Time Trip Simulation)
 * Displays campus corridors, active commute telemetry, and the integrated Mapbox navigator.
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

  const user = getUser() || {};
  const isRider = Boolean(getAppMode() === "rider" && (user.is_rider || ["admin", "superadmin", "super_admin"].includes(user.role)));

  return `
    <div class="passenger-live-map-page" style="padding: 0.25rem 0 2.5rem; font-family: 'Inter', sans-serif;">
      <div class="container" style="max-width: 1200px; margin: 0 auto; padding: 0 1rem;">
        
        <!-- Header -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; color: var(--text-main); margin: 0; line-height: 1.25;">
              ${t("nav_live_map") || "Live Ride Map"}
            </h1>
          </div>

          <div style="display: flex; align-items: center; gap: 8px;">
            <a href="${isRider ? '#/upcoming-trips' : '#/my-bookings'}" style="height: 38px; padding: 0 16px; font-size: 13px; font-weight: 600; border-radius: 9px; border: 1px solid var(--border-subtle); color: var(--text-main); background: var(--bg-card); text-decoration: none; box-shadow: 0 1px 3px rgba(0,0,0,0.03); display: inline-flex; align-items: center; gap: 6px;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
              <span>${isRider ? (t("nav_upcoming_trips") || "Upcoming Trips") : (t("nav_my_bookings") || "My Bookings")}</span>
            </a>
          </div>
        </div>

        <!-- Corridors Quick Filter Strip -->
        <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 10px 16px; margin-bottom: 0.85rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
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

        <!-- Integrated Modern Ride-Hailing Map Container -->
        <div id="passenger-ride-map-wrapper">
          ${renderRideMapComponent()}
        </div>

        <!-- Active Trip Telemetry Card (If Commuting) -->
        <div id="passenger-active-trip-panel" style="display: none; margin-top: 1.25rem;"></div>

      </div>
    </div>
  `;
}

export async function initPassengerLiveMapEvents() {
  // Initialize the new Mapbox interactive map
  initRideMap("#ride-mapbox-canvas");

  // Check if passenger or rider currently has an active trip
  try {
    const res = await fetchWithAuth("/api/v1/my-rides");
    if (res.ok) {
      const data = await res.json();
      const user = getUser() || {};
      const isRider = Boolean(getAppMode() === "rider" && (user.is_rider || ["admin", "superadmin", "super_admin"].includes(user.role)));
      const requests = data.passenger_requests || data.booked_rides || [];
      const offered = data.offered_rides || [];

      const activeReq = requests.find((r) => ["started", "in_progress", "accepted", "confirmed"].includes(String(r.status || "").toLowerCase()));
      const activeOffered = offered.find((r) => ["in_progress", "started", "booked"].includes(String(r.status || "").toLowerCase()));

      const activeRideObj = isRider ? activeOffered : (activeReq?.ride || null);
      const activeStatus = isRider ? activeOffered?.status : activeReq?.status;

      const statusEl = document.getElementById("live-active-trip-status");
      const tripPanel = document.getElementById("passenger-active-trip-panel");

      if (activeRideObj) {
        const isStarted = ["in_progress", "started"].includes(String(activeStatus || "").toLowerCase());
        if (statusEl) {
          statusEl.innerHTML = `<span style="color: #10b981; font-weight: 700;">Active Trip: ${activeRideObj.origin} → ${activeRideObj.destination}</span>`;
        }

        if (isStarted) {
          syncActiveTripSimulation();
        } else {
          const oCoords = resolveCoordinates(activeRideObj.origin);
          const dCoords = resolveCoordinates(activeRideObj.destination);
          setPickupLocation([oCoords[1], oCoords[0]], activeRideObj.origin);
          setDropoffLocation([dCoords[1], dCoords[0]], activeRideObj.destination);
        }

        if (tripPanel) {
          tripPanel.style.display = "block";
          tripPanel.innerHTML = `
            <div class="card" style="padding: 1.5rem; border: 1px solid #10b981;">
              <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
                <div>
                  <span style="display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 600; color: ${isRider ? '#f97316' : '#0284C7'};">
                    <span style="width: 6px; height: 6px; border-radius: 50%; background: ${isRider ? '#f97316' : '#0284C7'};"></span>
                    ${isStarted ? "Live Commute In Progress" : "Upcoming Scheduled Trip"}
                  </span>
                  <h3 style="font-size: 1.25rem; font-weight: 700; margin: 0.5rem 0 0.25rem;">
                    ${activeRideObj.origin} &rarr; ${activeRideObj.destination}
                  </h3>
                  <div style="font-size: 0.85rem; color: var(--text-light);">
                    Corridor: <strong>${activeRideObj.corridor || "Campus Corridor"}</strong> • Status: <strong style="text-transform: uppercase; color: ${isRider ? '#f97316' : '#0284C7'};">${activeStatus}</strong>
                  </div>
                </div>
                <div style="display: flex; gap: 0.5rem;">
                  <a href="${isRider ? '#/booking-requests' : '#/my-bookings'}" class="btn btn-outline btn-sm">Trip Details</a>
                  <a href="${isRider ? '#/rider-safety' : '#/safety-center'}" class="btn btn-sm" style="background: #ef4444; color: #fff; font-weight: 600; display: inline-flex; align-items: center; gap: 5px;">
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

  // Corridor Filter Buttons wired to Mapbox route calculation
  document.querySelectorAll(".corridor-filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".corridor-filter-btn").forEach((b) => {
        b.classList.remove("active");
        b.style.borderColor = "var(--border-subtle)";
        b.style.background = "var(--bg-subtle)";
        b.style.color = "var(--text-muted)";
      });
      btn.classList.add("active");
      btn.style.borderColor = "#55B4F0";
      btn.style.background = "#55B4F0";
      btn.style.color = "#ffffff";

      const origin = btn.getAttribute("data-origin");
      const dest = btn.getAttribute("data-dest");

      if (origin && dest) {
        const oCoords = resolveCoordinates(origin); // [lat, lng]
        const dCoords = resolveCoordinates(dest); // [lat, lng]
        setPickupLocation([oCoords[1], oCoords[0]], origin);
        setDropoffLocation([dCoords[1], dCoords[0]], dest);
      }
    });
  });
}

/**
 * Clean up Mapbox map instance when navigating away
 */
export function destroyPassengerLiveMapEvents() {
  destroyRideMap();
}
