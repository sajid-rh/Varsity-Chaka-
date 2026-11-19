import { getUser, fetchWithAuth, isAuthenticated } from "../../utils/auth.js";
import { t } from "../../utils/i18n.js";

function getStatusBadge(status) {
  switch (status) {
    case "pending":
      return `<span class="badge" style="background: rgba(234, 179, 8, 0.15); color: #ca8a04; border: 1px solid rgba(234, 179, 8, 0.3); font-weight: 700; font-size: 0.75rem;">🟡 Pending</span>`;
    case "accepted":
      return `<span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #059669; border: 1px solid rgba(16, 185, 129, 0.3); font-weight: 700; font-size: 0.75rem;">🟢 Accepted</span>`;
    case "confirmed":
      return `<span class="badge" style="background: rgba(139, 92, 246, 0.15); color: #7c3aed; border: 1px solid rgba(139, 92, 246, 0.3); font-weight: 700; font-size: 0.75rem;">🟣 Confirmed</span>`;
    case "started":
      return `<span class="badge" style="background: rgba(249, 115, 22, 0.15); color: #ea580c; border: 1px solid rgba(249, 115, 22, 0.3); font-weight: 700; font-size: 0.75rem;">🟠 In Progress</span>`;
    case "completed":
      return `<span class="badge" style="background: rgba(34, 197, 94, 0.15); color: #16a34a; border: 1px solid rgba(34, 197, 94, 0.3); font-weight: 700; font-size: 0.75rem;">✅ Completed</span>`;
    case "declined":
      return `<span class="badge" style="background: rgba(239, 68, 68, 0.15); color: #dc2626; border: 1px solid rgba(239, 68, 68, 0.3); font-weight: 700; font-size: 0.75rem;">🔴 Declined</span>`;
    case "cancelled":
      return `<span class="badge" style="background: rgba(100, 116, 139, 0.15); color: #475569; border: 1px solid rgba(100, 116, 139, 0.3); font-weight: 700; font-size: 0.75rem;">⚫ Cancelled</span>`;
    default:
      return `<span class="badge" style="font-weight: 700; font-size: 0.75rem;">${(status || "").toUpperCase()}</span>`;
  }
}

// ==========================================
// 1. MY BOOKINGS PAGE
// ==========================================
export function renderMyBookingsPage() {
  if (!isAuthenticated()) {
    return `
      <section class="section text-center" style="padding: 4rem 1rem;">
        <div class="container" style="max-width: 500px;">
          <h2>${t("auth_required_title") || "Authentication Required"}</h2>
          <p style="margin: 1rem 0 1.5rem;">${t("auth_required_desc") || "Please log in to manage your bookings."}</p>
          <a href="#/login" class="btn btn-primary">${t("nav_login") || "Log In"}</a>
        </div>
      </section>
    `;
  }

  return `
    <div class="passenger-bookings-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        
        <!-- Header -->
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                🎒 Passenger Journeys
              </span>
              <span class="badge" style="background: rgba(59, 130, 246, 0.15); color: #3b82f6; font-weight: 700; font-size: 0.75rem;">
                Non-Profit Fuel Cost-Sharing
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_my_bookings") || "My Bookings"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Manage your active requests, confirmed seats, and commuter booking lifecycle.
            </p>
          </div>

          <div style="display: flex; gap: 0.75rem;">
            <a href="#/find-ride" class="btn btn-primary btn-sm">🔍 Find a Ride</a>
            <a href="#/live-map" class="btn btn-outline btn-sm">🗺️ Live Map</a>
          </div>
        </div>

        <div id="booking-alert" style="display: none; padding: 0.85rem 1.25rem; border-radius: var(--radius-md); margin-bottom: 1.25rem; font-size: 0.9rem;"></div>

        <!-- Filter Tabs -->
        <div class="tabs-nav" style="display: flex; gap: 0.5rem; border-bottom: 2px solid var(--border-subtle); margin-bottom: 1.5rem; overflow-x: auto; white-space: nowrap;">
          <button class="tab-btn active booking-filter-btn" data-filter="all" style="padding: 0.65rem 1.25rem; font-weight: 700; font-size: 0.9rem; border: none; background: none; cursor: pointer; color: var(--primary); border-bottom: 3px solid var(--primary); margin-bottom: -2px;">
            All Requests (<span id="all-count">0</span>)
          </button>
          <button class="tab-btn booking-filter-btn" data-filter="active" style="padding: 0.65rem 1.25rem; font-weight: 600; font-size: 0.9rem; border: none; background: none; cursor: pointer; color: var(--text-light); border-bottom: 3px solid transparent; margin-bottom: -2px;">
            Pending & Confirmed (<span id="active-count">0</span>)
          </button>
          <button class="tab-btn booking-filter-btn" data-filter="completed" style="padding: 0.65rem 1.25rem; font-weight: 600; font-size: 0.9rem; border: none; background: none; cursor: pointer; color: var(--text-light); border-bottom: 3px solid transparent; margin-bottom: -2px;">
            Completed (<span id="completed-count">0</span>)
          </button>
          <button class="tab-btn booking-filter-btn" data-filter="cancelled" style="padding: 0.65rem 1.25rem; font-weight: 600; font-size: 0.9rem; border: none; background: none; cursor: pointer; color: var(--text-light); border-bottom: 3px solid transparent; margin-bottom: -2px;">
            Cancelled / Declined (<span id="cancelled-count">0</span>)
          </button>
        </div>

        <!-- Bookings Container -->
        <div id="bookings-list-container">
          <div class="card" style="padding: 2.5rem; text-align: center; color: var(--text-light);">
            Loading your bookings...
          </div>
        </div>

      </div>
    </div>
  `;
}

export async function initMyBookingsEvents() {
  const container = document.getElementById("bookings-list-container");
  const alertEl = document.getElementById("booking-alert");
  if (!container) return;

  let allRequests = [];
  let currentFilter = "all";

  const showAlert = (msg, isErr = false) => {
    if (!alertEl) return;
    alertEl.style.display = "block";
    alertEl.style.background = isErr ? "rgba(239, 68, 68, 0.15)" : "rgba(16, 185, 129, 0.15)";
    alertEl.style.color = isErr ? "#ef4444" : "#10b981";
    alertEl.textContent = msg;
    setTimeout(() => { alertEl.style.display = "none"; }, 5000);
  };

  const renderList = () => {
    let filtered = allRequests;
    if (currentFilter === "active") {
      filtered = allRequests.filter(r => ["pending", "accepted", "confirmed", "started"].includes(r.status));
    } else if (currentFilter === "completed") {
      filtered = allRequests.filter(r => r.status === "completed");
    } else if (currentFilter === "cancelled") {
      filtered = allRequests.filter(r => ["cancelled", "declined"].includes(r.status));
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="card text-center" style="padding: 3rem 1.5rem;">
          <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">🎒</div>
          <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.4rem;">No Bookings Found</h3>
          <p style="color: var(--text-light); font-size: 0.88rem; max-width: 400px; margin: 0 auto 1.25rem;">
            You have no rides under this category. Search scheduled campus rides to book your commute.
          </p>
          <a href="#/find-ride" class="btn btn-primary btn-sm">Find a Ride Now</a>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        ${filtered.map(req => {
          const ride = req.ride || {};
          const depDate = ride.departure_time ? new Date(ride.departure_time) : null;
          return `
            <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle); transition: all 0.2s ease;">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 0.75rem;">
                <div>
                  <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
                    <span class="badge" style="background: rgba(13, 148, 136, 0.12); color: var(--primary); font-weight: 700; font-size: 0.75rem;">
                      ${ride.corridor || "Campus Corridor"}
                    </span>
                    ${getStatusBadge(req.status)}
                  </div>
                  <h3 style="font-size: 1.2rem; font-weight: 700; color: var(--text-main); margin: 0 0 0.25rem;">
                    ${ride.origin || "Pickup"} &rarr; ${ride.destination || "Destination"}
                  </h3>
                  <div style="font-size: 0.85rem; color: var(--text-light);">
                    📅 ${depDate ? `${depDate.toLocaleDateString()} at ${depDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}` : 'Flexible Schedule'} 
                    • Fuel Contribution: <strong style="color: #10b981;">৳${ride.contribution_bdt || 0}</strong>
                  </div>
                </div>

                <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
                  ${req.status === "accepted" ? `
                    <button class="btn btn-primary btn-sm confirm-booking-btn" data-id="${req.id}">
                      ✓ Confirm Seat
                    </button>
                    <button class="btn btn-outline btn-sm cancel-booking-btn" data-id="${req.id}" style="color: var(--danger);">
                      ✕ Cancel
                    </button>
                  ` : req.status === "pending" ? `
                    <button class="btn btn-outline btn-sm cancel-booking-btn" data-id="${req.id}" style="color: var(--danger);">
                      ✕ Cancel Request
                    </button>
                  ` : req.status === "started" ? `
                    <a href="#/live-map" class="btn btn-primary btn-sm">
                      🛰️ View Live Map
                    </a>
                  ` : req.status === "completed" ? `
                    <a href="#/my-reviews" class="btn btn-outline btn-sm">
                      ⭐ Rate Rider
                    </a>
                  ` : ""}
                </div>
              </div>

              <!-- Pickup & Rider info -->
              <div style="background: var(--bg-surface); padding: 0.85rem 1.15rem; border-radius: var(--radius-md); font-size: 0.82rem; color: var(--text-muted); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
                <div>
                  📍 <strong>Pickup Point:</strong> ${req.pickup_point || "Campus Gate"} ${req.note ? `• "${req.note}"` : ""}
                </div>
                ${req.rider?.phone ? `
                  <div style="color: #10b981; font-weight: 600;">
                    📞 Rider: ${req.rider.full_name || "Captain"} (${req.rider.phone})
                  </div>
                ` : ""}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    // Attach actions
    container.querySelectorAll(".confirm-booking-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        try {
          const res = await fetchWithAuth(`/api/v1/ride-requests/${id}/confirm`, { method: "POST" });
          if (res.ok) {
            showAlert("Seat confirmed successfully!");
            loadData();
          } else {
            const err = await res.json().catch(() => ({}));
            showAlert(err.detail || "Error confirming seat", true);
          }
        } catch (e) {
          showAlert("Network error", true);
        }
      });
    });

    container.querySelectorAll(".cancel-booking-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        const reason = prompt("Optional reason for cancellation:") || "";
        try {
          const res = await fetchWithAuth(`/api/v1/ride-requests/${id}/cancel`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ reason })
          });
          if (res.ok) {
            showAlert("Booking request cancelled.");
            loadData();
          } else {
            const err = await res.json().catch(() => ({}));
            showAlert(err.detail || "Error cancelling request", true);
          }
        } catch (e) {
          showAlert("Network error", true);
        }
      });
    });
  };

  const loadData = async () => {
    try {
      const res = await fetchWithAuth("/api/v1/my-rides");
      if (res.ok) {
        const data = await res.json();
        allRequests = data.passenger_requests || [];
        
        document.getElementById("all-count").textContent = allRequests.length;
        document.getElementById("active-count").textContent = allRequests.filter(r => ["pending", "accepted", "confirmed", "started"].includes(r.status)).length;
        document.getElementById("completed-count").textContent = allRequests.filter(r => r.status === "completed").length;
        document.getElementById("cancelled-count").textContent = allRequests.filter(r => ["cancelled", "declined"].includes(r.status)).length;

        renderList();
      } else {
        container.innerHTML = `<div class="card text-center" style="padding: 2rem; color: var(--danger);">Failed to load bookings.</div>`;
      }
    } catch (e) {
      container.innerHTML = `<div class="card text-center" style="padding: 2rem; color: var(--danger);">Network error loading bookings.</div>`;
    }
  };

  // Filter Buttons
  document.querySelectorAll(".booking-filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".booking-filter-btn").forEach(b => {
        b.classList.remove("active");
        b.style.color = "var(--text-light)";
        b.style.borderBottom = "3px solid transparent";
      });
      btn.classList.add("active");
      btn.style.color = "var(--primary)";
      btn.style.borderBottom = "3px solid var(--primary)";
      currentFilter = btn.getAttribute("data-filter");
      renderList();
    });
  });

  loadData();
}

// ==========================================
// 2. UPCOMING RIDES PAGE
// ==========================================
export function renderUpcomingRidesPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="passenger-upcoming-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                ⏰ Commuter Schedule
              </span>
              <span class="badge" style="background: rgba(139, 92, 246, 0.15); color: #7c3aed; font-weight: 700; font-size: 0.75rem;">
                Verified Institutional Riders
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_upcoming_rides") || "Upcoming Rides"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Your scheduled campus departures and confirmed rides awaiting pickup.
            </p>
          </div>
          <div style="display: flex; gap: 0.75rem;">
            <a href="#/find-ride" class="btn btn-primary btn-sm">Book Another Ride</a>
            <a href="#/live-map" class="btn btn-outline btn-sm">Live Radar</a>
          </div>
        </div>

        <div id="upcoming-rides-container">
          <div class="card" style="padding: 2.5rem; text-align: center; color: var(--text-light);">
            Checking upcoming rides...
          </div>
        </div>
      </div>
    </div>
  `;
}

export async function initUpcomingRidesEvents() {
  const container = document.getElementById("upcoming-rides-container");
  if (!container) return;

  try {
    const res = await fetchWithAuth("/api/v1/my-rides");
    if (res.ok) {
      const data = await res.json();
      const requests = data.passenger_requests || [];
      const upcoming = requests.filter(r => ["accepted", "confirmed", "started"].includes(r.status));

      if (upcoming.length === 0) {
        container.innerHTML = `
          <div class="card text-center" style="padding: 3rem 1.5rem;">
            <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">📅</div>
            <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.4rem;">No Upcoming Rides</h3>
            <p style="color: var(--text-light); font-size: 0.88rem; max-width: 420px; margin: 0 auto 1.25rem;">
              You have no scheduled rides coming up. Search campus routes to reserve your next commute.
            </p>
            <a href="#/find-ride" class="btn btn-primary btn-sm">Find a Ride</a>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 1.25rem;">
          ${upcoming.map(req => {
            const ride = req.ride || {};
            const depDate = ride.departure_time ? new Date(ride.departure_time) : null;
            return `
              <div class="card" style="padding: 1.75rem; border: 1px solid var(--border-subtle); border-left: 4px solid #10b981;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem; margin-bottom: 1rem;">
                  <div>
                    <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.4rem;">
                      <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700;">
                        ${ride.corridor || "Campus Corridor"}
                      </span>
                      ${getStatusBadge(req.status)}
                    </div>
                    <h3 style="font-size: 1.3rem; font-weight: 700; color: var(--text-main); margin: 0 0 0.35rem;">
                      ${ride.origin} &rarr; ${ride.destination}
                    </h3>
                    <div style="font-size: 0.9rem; color: var(--text-light);">
                      Departure: <strong>${depDate ? `${depDate.toLocaleDateString()} at ${depDate.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}` : 'Soon'}</strong>
                      • Fuel Share: <strong style="color: #10b981;">৳${ride.contribution_bdt || 0}</strong>
                    </div>
                  </div>

                  <div style="display: flex; gap: 0.5rem;">
                    <a href="#/live-map" class="btn btn-primary btn-sm">🛰️ Track on Map</a>
                    <a href="#/safety-center" class="btn btn-outline btn-sm">🛡️ Safety Guide</a>
                  </div>
                </div>

                <div style="background: var(--bg-surface); padding: 1rem; border-radius: var(--radius-md); font-size: 0.85rem; display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.75rem;">
                  <div>📍 <strong>Pickup:</strong> ${req.pickup_point || "Campus Point"}</div>
                  <div>🏍️ <strong>Bike:</strong> ${ride.rider?.motorcycle_model || "Campus Verified Bike"}</div>
                  <div>🪖 <strong>Helmet:</strong> Provided by Rider (Mandatory)</div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    }
  } catch (e) {
    container.innerHTML = `<div class="card text-center" style="padding: 2rem; color: var(--danger);">Error loading upcoming rides.</div>`;
  }
}

// ==========================================
// 3. RIDE HISTORY PAGE
// ==========================================
export function renderRideHistoryPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="passenger-history-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                📜 Commute Archive
              </span>
              <span class="badge" style="background: rgba(100, 116, 139, 0.15); color: #64748b; font-weight: 700; font-size: 0.75rem;">
                Past Trips & Receipts
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_ride_history") || "Ride History"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Past completed and past trips, fuel contributions, and review records.
            </p>
          </div>
          <a href="#/my-contributions" class="btn btn-outline btn-sm">💳 View Fuel Ledger</a>
        </div>

        <div id="ride-history-container">
          <div class="card" style="padding: 2.5rem; text-align: center; color: var(--text-light);">
            Loading past trips...
          </div>
        </div>
      </div>
    </div>
  `;
}

export async function initRideHistoryEvents() {
  const container = document.getElementById("ride-history-container");
  if (!container) return;

  try {
    const res = await fetchWithAuth("/api/v1/my-rides");
    if (res.ok) {
      const data = await res.json();
      const requests = data.passenger_requests || [];
      const history = requests.filter(r => ["completed", "cancelled", "declined"].includes(r.status));

      if (history.length === 0) {
        container.innerHTML = `
          <div class="card text-center" style="padding: 3rem 1.5rem;">
            <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">📜</div>
            <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.4rem;">No Past Trips Yet</h3>
            <p style="color: var(--text-light); font-size: 0.88rem; max-width: 400px; margin: 0 auto 1.25rem;">
              Completed rides and past bookings will appear here for your records.
            </p>
            <a href="#/find-ride" class="btn btn-primary btn-sm">Find a Ride</a>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 1rem;">
          ${history.map(req => {
            const ride = req.ride || {};
            const depDate = ride.departure_time ? new Date(ride.departure_time) : null;
            return `
              <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle);">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 0.75rem;">
                  <div>
                    <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
                      <span class="badge" style="background: rgba(100, 116, 139, 0.12); color: var(--text-muted); font-weight: 700;">
                        ${ride.corridor || "Corridor"}
                      </span>
                      ${getStatusBadge(req.status)}
                    </div>
                    <h3 style="font-size: 1.15rem; font-weight: 700; color: var(--text-main); margin: 0 0 0.25rem;">
                      ${ride.origin || "Pickup"} &rarr; ${ride.destination || "Destination"}
                    </h3>
                    <div style="font-size: 0.85rem; color: var(--text-light);">
                      📅 ${depDate ? `${depDate.toLocaleDateString()}` : 'Past Trip'} 
                      • Fuel Contribution: <strong>৳${ride.contribution_bdt || 0}</strong>
                    </div>
                  </div>

                  <div style="display: flex; gap: 0.5rem;">
                    ${req.status === "completed" ? `
                      <a href="#/my-reviews" class="btn btn-outline btn-sm">⭐ Review Rider</a>
                    ` : ""}
                  </div>
                </div>

                <div style="font-size: 0.8rem; color: var(--text-light);">
                  📍 Pickup: ${req.pickup_point || "Campus Spot"} ${req.cancellation_reason ? `• Reason: "${req.cancellation_reason}"` : ""}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    }
  } catch (e) {
    container.innerHTML = `<div class="card text-center" style="padding: 2rem; color: var(--danger);">Error loading ride history.</div>`;
  }
}

// ==========================================
// 4. SAVED ROUTES PAGE
// ==========================================
const DEFAULT_SAVED_ROUTES = [
  { id: "route-1", name: "Mirpur 10 ⇄ DIU Smart City", origin: "Mirpur 10", destination: "DIU Ashulia", corridor: "Mirpur - Ashulia" },
  { id: "route-2", name: "Dhanmondi 27 ⇄ DIU Ashulia", origin: "Dhanmondi 27", destination: "DIU Ashulia", corridor: "Dhanmondi - Ashulia" },
  { id: "route-3", name: "Uttara Sector 7 ⇄ DIU Ashulia", origin: "Uttara Sector 7", destination: "DIU Ashulia", corridor: "Uttara - Ashulia" },
];

export function renderSavedRoutesPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="passenger-saved-routes-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                📌 Quick Commute Shortcuts
              </span>
              <span class="badge" style="background: rgba(59, 130, 246, 0.15); color: #3b82f6; font-weight: 700; font-size: 0.75rem;">
                1-Click Search
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_saved_routes") || "Saved Routes"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Save your frequent campus corridors for instant ride discovery and matching.
            </p>
          </div>
          <button id="add-saved-route-btn" class="btn btn-primary btn-sm">
            ➕ Save New Route
          </button>
        </div>

        <div id="saved-route-alert" style="display: none; padding: 0.75rem 1rem; border-radius: var(--radius-md); margin-bottom: 1rem; font-size: 0.85rem;"></div>

        <!-- Add Route Modal / Form -->
        <div id="add-route-card" class="card" style="display: none; padding: 1.5rem; margin-bottom: 1.5rem; border: 1px solid var(--primary);">
          <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 1rem;">Save a Frequent Corridor</h3>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1rem;">
            <div>
              <label style="font-size: 0.82rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 0.35rem;">Route Label</label>
              <input type="text" id="route-name-input" class="form-input" placeholder="e.g. Daily Campus Morning" style="width: 100%; padding: 0.55rem 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);">
            </div>
            <div>
              <label style="font-size: 0.82rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 0.35rem;">Origin Point</label>
              <input type="text" id="route-origin-input" class="form-input" placeholder="e.g. Mirpur 10" style="width: 100%; padding: 0.55rem 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);">
            </div>
            <div>
              <label style="font-size: 0.82rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 0.35rem;">Destination Point</label>
              <input type="text" id="route-dest-input" class="form-input" placeholder="e.g. DIU Ashulia" style="width: 100%; padding: 0.55rem 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);">
            </div>
          </div>
          <div style="display: flex; gap: 0.5rem; justify-content: flex-end;">
            <button id="cancel-route-btn" class="btn btn-outline btn-sm">Cancel</button>
            <button id="save-route-submit-btn" class="btn btn-primary btn-sm">Save Route</button>
          </div>
        </div>

        <!-- Saved Routes Grid -->
        <div id="saved-routes-container"></div>
      </div>
    </div>
  `;
}

export function initSavedRoutesEvents() {
  const container = document.getElementById("saved-routes-container");
  const addBtn = document.getElementById("add-saved-route-btn");
  const addCard = document.getElementById("add-route-card");
  const cancelBtn = document.getElementById("cancel-route-btn");
  const saveSubmitBtn = document.getElementById("save-route-submit-btn");
  const alertEl = document.getElementById("saved-route-alert");

  if (!container) return;

  const showAlert = (msg, isErr = false) => {
    if (!alertEl) return;
    alertEl.style.display = "block";
    alertEl.style.background = isErr ? "rgba(239, 68, 68, 0.15)" : "rgba(16, 185, 129, 0.15)";
    alertEl.style.color = isErr ? "#ef4444" : "#10b981";
    alertEl.textContent = msg;
    setTimeout(() => { alertEl.style.display = "none"; }, 5000);
  };

  const fetchRoutes = async () => {
    try {
      const res = await fetchWithAuth("/api/v1/users/saved-routes");
      if (res.ok) {
        const data = await res.json();
        return Array.isArray(data) ? data : [];
      }
      return DEFAULT_SAVED_ROUTES;
    } catch (e) {
      return DEFAULT_SAVED_ROUTES;
    }
  };

  const renderRoutes = async () => {
    container.innerHTML = `<div class="card text-center" style="padding: 2rem; color: var(--text-light);">Loading saved routes...</div>`;
    const routes = await fetchRoutes();

    if (routes.length === 0) {
      container.innerHTML = `
        <div class="card text-center" style="padding: 3rem 1.5rem;">
          <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">📍</div>
          <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.4rem;">No Saved Routes</h3>
          <p style="color: var(--text-light); font-size: 0.88rem; max-width: 400px; margin: 0 auto 1.25rem;">
            Save your everyday university commute corridor to quickly search with 1 click.
          </p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap: 1.25rem;">
        ${routes.map(r => `
          <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle); display: flex; flex-direction: column; justify-content: space-between;">
            <div>
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
                <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.72rem;">
                  ⭐ Saved Corridor
                </span>
                <button class="delete-route-btn" data-id="${r.id}" style="background: none; border: none; cursor: pointer; color: var(--danger); font-size: 0.85rem;" title="Delete Route">
                  🗑️
                </button>
              </div>
              <h3 style="font-size: 1.15rem; font-weight: 700; color: var(--text-main); margin: 0 0 0.5rem;">
                ${r.name || `${r.origin} ⇄ ${r.destination}`}
              </h3>
              <div style="font-size: 0.85rem; color: var(--text-light); margin-bottom: 1rem;">
                📍 <strong>Origin:</strong> ${r.origin}<br>
                🏁 <strong>Destination:</strong> ${r.destination}
              </div>
            </div>

            <div style="display: flex; gap: 0.5rem;">
              <a href="#/find-ride" class="btn btn-primary btn-sm" style="flex: 1; text-align: center;">
                🔍 Find Rides Now
              </a>
              <a href="#/live-map" class="btn btn-outline btn-sm" style="text-align: center;">
                🗺️ Map
              </a>
            </div>
          </div>
        `).join("")}
      </div>
    `;

    // Attach delete handlers
    container.querySelectorAll(".delete-route-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        if (confirm("Remove this saved route shortcut?")) {
          try {
            await fetchWithAuth(`/api/v1/users/saved-routes/${id}`, { method: "DELETE" });
            showAlert("Saved route removed successfully.");
            renderRoutes();
          } catch (e) {
            showAlert("Could not delete route. Please try again.", true);
          }
        }
      });
    });
  };

  addBtn?.addEventListener("click", () => {
    if (addCard) addCard.style.display = addCard.style.display === "none" ? "block" : "none";
  });

  cancelBtn?.addEventListener("click", () => {
    if (addCard) addCard.style.display = "none";
  });

  saveSubmitBtn?.addEventListener("click", async () => {
    const name = document.getElementById("route-name-input")?.value?.trim();
    const origin = document.getElementById("route-origin-input")?.value?.trim();
    const destination = document.getElementById("route-dest-input")?.value?.trim();

    if (!origin || !destination) {
      showAlert("Origin and Destination are required.", true);
      return;
    }

    try {
      const res = await fetchWithAuth("/api/v1/users/saved-routes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name || `${origin} ⇄ ${destination}`,
          origin,
          destination,
          corridor: `${origin} - ${destination}`
        })
      });

      if (res.ok) {
        showAlert("Route saved successfully!");
        if (addCard) addCard.style.display = "none";
        document.getElementById("route-name-input").value = "";
        document.getElementById("route-origin-input").value = "";
        document.getElementById("route-dest-input").value = "";
        renderRoutes();
      } else {
        const err = await res.json().catch(() => ({}));
        showAlert(err.detail || "Failed to save route.", true);
      }
    } catch (e) {
      showAlert("Network error saving route.", true);
    }
  });

  renderRoutes();
}
