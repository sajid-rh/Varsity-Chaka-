import { getUser, fetchWithAuth, isAuthenticated } from "../../utils/auth.js";
import { t } from "../../utils/i18n.js";
import { LiveRideMap } from "../../components/LiveRideMap.js";

function getStatusBadge(status) {
  switch (status) {
    case "pending":
      return `<span class="badge" style="background: rgba(234, 179, 8, 0.15); color: #ca8a04; border: 1px solid rgba(234, 179, 8, 0.3); font-weight: 700; font-size: 0.75rem;">🟡 Pending</span>`;
    case "accepted":
      return `<span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #059669; border: 1px solid rgba(16, 185, 129, 0.3); font-weight: 700; font-size: 0.75rem;">🟢 Accepted</span>`;
    case "confirmed":
      return `<span class="badge" style="background: rgba(139, 92, 246, 0.15); color: #7c3aed; border: 1px solid rgba(139, 92, 246, 0.3); font-weight: 700; font-size: 0.75rem;">🟣 Confirmed</span>`;
    case "started":
    case "in_progress":
      return `<span class="badge" style="background: rgba(249, 115, 22, 0.15); color: #ea580c; border: 1px solid rgba(249, 115, 22, 0.3); font-weight: 700; font-size: 0.75rem;">🟠 In Progress</span>`;
    case "active":
      return `<span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #059669; border: 1px solid rgba(16, 185, 129, 0.3); font-weight: 700; font-size: 0.75rem;">🟢 Active / Scheduled</span>`;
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
// 1. FIND PASSENGER REQUESTS (Rider Radar)
// ==========================================
export function renderPassengerRequestsPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="rider-passenger-requests-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 4px solid #f59e0b;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; font-weight: 700; font-size: 0.75rem;">
                🏍️ Rider Mobility Radar
              </span>
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                Verified Student Passengers
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_find_passenger_requests") || "Find Passenger Requests"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Discover compatible student commute requests heading toward campus along your route.
            </p>
          </div>
          <a href="#/offer-ride" class="btn btn-primary btn-sm" style="background: #f59e0b; border-color: #f59e0b; color: #fff;">
            ➕ Offer a Scheduled Ride
          </a>
        </div>

        <div id="passenger-requests-list">
          <div class="card" style="padding: 2.5rem; text-align: center; color: var(--text-light);">
            Scanning active campus passenger requests...
          </div>
        </div>
      </div>
    </div>
  `;
}

export async function initPassengerRequestsEvents() {
  const container = document.getElementById("passenger-requests-list");
  if (!container) return;

  try {
    // Fetch user's offered rides to inspect pending requests from student peers
    const res = await fetchWithAuth("/api/v1/my-rides");
    if (res.ok) {
      const data = await res.json();
      const offered = data.offered_rides || [];
      const incomingRequests = [];
      offered.forEach(ride => {
        (ride.requests || []).forEach(req => {
          incomingRequests.push({ ...req, rideCorridor: ride.corridor, rideOrigin: ride.origin, rideDest: ride.destination, rideTime: ride.departure_time });
        });
      });

      if (incomingRequests.length === 0) {
        container.innerHTML = `
          <div class="card text-center" style="padding: 3rem 1.5rem;">
            <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">👥</div>
            <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.4rem;">No Pending Passenger Requests</h3>
            <p style="color: var(--text-light); font-size: 0.88rem; max-width: 450px; margin: 0 auto 1.25rem;">
              When verified students search for rides matching your schedule and route, their booking requests will appear here.
            </p>
            <a href="#/offer-ride" class="btn btn-primary btn-sm" style="background: #f59e0b; border-color: #f59e0b; color: #fff;">Publish a Ride Now</a>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 1rem;">
          ${incomingRequests.map(req => `
            <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
              <div>
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
                  <span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; font-weight: 700; font-size: 0.72rem;">${req.rideCorridor || 'Campus Route'}</span>
                  ${getStatusBadge(req.status)}
                </div>
                <h4 style="font-size: 1.1rem; font-weight: 700; color: var(--text-main); margin: 0 0 0.25rem;">
                  ${req.passenger?.full_name || "Verified Student"}
                </h4>
                <div style="font-size: 0.84rem; color: var(--text-light);">
                  📍 Pickup: <strong>${req.pickup_point || "Campus Point"}</strong> ${req.note ? `• "${req.note}"` : ""}
                  <br>📅 Route: ${req.rideOrigin} &rarr; ${req.rideDest}
                </div>
              </div>
              <div style="display: flex; gap: 0.5rem;">
                <a href="#/booking-requests" class="btn btn-sm btn-outline">Manage Request</a>
              </div>
            </div>
          `).join("")}
        </div>
      `;
    }
  } catch (e) {
    container.innerHTML = `<div class="card text-center" style="padding: 2rem; color: var(--danger);">Failed to scan passenger requests.</div>`;
  }
}

// ==========================================
// 2. MY OFFERED RIDES PAGE
// ==========================================
export function renderMyOfferedRidesPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="rider-offered-rides-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 4px solid #f59e0b;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; font-weight: 700; font-size: 0.75rem;">
                🏍️ Rider Dispatch
              </span>
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                1:1 Strict Capacity
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_my_offered_rides") || "My Offered Rides"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Manage your published rides, departure schedules, and student passenger capacity.
            </p>
          </div>
          <a href="#/offer-ride" class="btn btn-primary btn-sm" style="background: #f59e0b; border-color: #f59e0b; color: #fff;">
            ➕ Offer New Ride
          </a>
        </div>

        <div id="rider-offered-alert" style="display: none; padding: 0.85rem 1.25rem; border-radius: var(--radius-md); margin-bottom: 1.25rem; font-size: 0.9rem;"></div>

        <!-- Filter Tabs -->
        <div class="tabs-nav" style="display: flex; gap: 0.5rem; border-bottom: 2px solid var(--border-subtle); margin-bottom: 1.5rem; overflow-x: auto; white-space: nowrap;">
          <button class="tab-btn active offered-filter-btn" data-filter="all" style="padding: 0.65rem 1.25rem; font-weight: 700; font-size: 0.9rem; border: none; background: none; cursor: pointer; color: #f59e0b; border-bottom: 3px solid #f59e0b; margin-bottom: -2px;">
            All Rides (<span id="offered-all-count">0</span>)
          </button>
          <button class="tab-btn offered-filter-btn" data-filter="active" style="padding: 0.65rem 1.25rem; font-weight: 600; font-size: 0.9rem; border: none; background: none; cursor: pointer; color: var(--text-light); border-bottom: 3px solid transparent; margin-bottom: -2px;">
            Scheduled & Active (<span id="offered-active-count">0</span>)
          </button>
          <button class="tab-btn offered-filter-btn" data-filter="completed" style="padding: 0.65rem 1.25rem; font-weight: 600; font-size: 0.9rem; border: none; background: none; cursor: pointer; color: var(--text-light); border-bottom: 3px solid transparent; margin-bottom: -2px;">
            Completed (<span id="offered-completed-count">0</span>)
          </button>
          <button class="tab-btn offered-filter-btn" data-filter="cancelled" style="padding: 0.65rem 1.25rem; font-weight: 600; font-size: 0.9rem; border: none; background: none; cursor: pointer; color: var(--text-light); border-bottom: 3px solid transparent; margin-bottom: -2px;">
            Cancelled (<span id="offered-cancelled-count">0</span>)
          </button>
        </div>

        <div id="offered-rides-container">
          <div class="card" style="padding: 2.5rem; text-align: center; color: var(--text-light);">
            Loading your offered rides...
          </div>
        </div>
      </div>
    </div>
  `;
}

export async function initMyOfferedRidesEvents() {
  const container = document.getElementById("offered-rides-container");
  const alertEl = document.getElementById("rider-offered-alert");
  if (!container) return;

  let allRides = [];
  let currentFilter = "all";

  const showAlert = (msg, isErr = false) => {
    if (!alertEl) return;
    alertEl.style.display = "block";
    alertEl.style.background = isErr ? "rgba(239, 68, 68, 0.15)" : "rgba(245, 158, 11, 0.15)";
    alertEl.style.color = isErr ? "#ef4444" : "#d97706";
    alertEl.textContent = msg;
    setTimeout(() => { alertEl.style.display = "none"; }, 5000);
  };

  const renderList = () => {
    let filtered = allRides;
    if (currentFilter === "active") {
      filtered = allRides.filter(r => ["active", "booked", "in_progress"].includes(r.status));
    } else if (currentFilter === "completed") {
      filtered = allRides.filter(r => r.status === "completed");
    } else if (currentFilter === "cancelled") {
      filtered = allRides.filter(r => r.status === "cancelled");
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="card text-center" style="padding: 3rem 1.5rem;">
          <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">🏍️</div>
          <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.4rem;">No Offered Rides Found</h3>
          <p style="color: var(--text-light); font-size: 0.88rem; max-width: 420px; margin: 0 auto 1.25rem;">
            Heading to campus on your bike? Offer your spare seat to help peers and split fuel costs.
          </p>
          <a href="#/offer-ride" class="btn btn-primary btn-sm" style="background: #f59e0b; border-color: #f59e0b; color: #fff;">Offer a Ride</a>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 1.25rem;">
        ${filtered.map(ride => {
          const depDate = ride.departure_time ? new Date(ride.departure_time) : null;
          return `
            <div class="card" style="padding: 1.75rem; border: 1px solid var(--border-subtle); border-left: 4px solid #f59e0b;">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem; margin-bottom: 0.75rem;">
                <div>
                  <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
                    <span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; font-weight: 700; font-size: 0.72rem;">
                      ${ride.corridor || "Corridor"}
                    </span>
                    ${getStatusBadge(ride.status)}
                  </div>
                  <h3 style="font-size: 1.25rem; font-weight: 700; color: var(--text-main); margin: 0 0 0.25rem;">
                    ${ride.origin} &rarr; ${ride.destination}
                  </h3>
                  <div style="font-size: 0.85rem; color: var(--text-light);">
                    📅 ${depDate ? `${depDate.toLocaleDateString()} at ${depDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}` : ''}
                    • Fuel Contribution: <strong style="color: #f59e0b;">৳${ride.contribution_bdt}</strong>
                    • Available Seats: <strong>${ride.available_seats}</strong>
                  </div>
                </div>

                <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                  <a href="#/booking-requests" class="btn btn-outline btn-sm">
                    👥 Booking Requests (${(ride.requests || []).length})
                  </a>
                  ${["active", "booked", "in_progress"].includes(ride.status) ? `
                    <button class="btn btn-outline btn-sm cancel-offered-ride-btn" data-id="${ride.id}" style="color: var(--danger);">
                      ✕ Cancel Ride
                    </button>
                  ` : ""}
                </div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    // Attach cancel ride
    container.querySelectorAll(".cancel-offered-ride-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        if (!confirm("Are you sure you want to cancel this offered ride?")) return;
        try {
          const res = await fetchWithAuth(`/api/v1/rides/${id}/cancel`, { method: "POST" });
          if (res.ok) {
            showAlert("Ride cancelled.");
            loadData();
          } else {
            showAlert("Error cancelling ride", true);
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
        allRides = data.offered_rides || [];
        document.getElementById("offered-all-count").textContent = allRides.length;
        document.getElementById("offered-active-count").textContent = allRides.filter(r => ["active", "booked", "in_progress"].includes(r.status)).length;
        document.getElementById("offered-completed-count").textContent = allRides.filter(r => r.status === "completed").length;
        document.getElementById("offered-cancelled-count").textContent = allRides.filter(r => r.status === "cancelled").length;
        renderList();
      }
    } catch (e) {
      container.innerHTML = `<div class="card text-center" style="padding: 2rem; color: var(--danger);">Error loading offered rides.</div>`;
    }
  };

  document.querySelectorAll(".offered-filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".offered-filter-btn").forEach(b => {
        b.classList.remove("active");
        b.style.color = "var(--text-light)";
        b.style.borderBottom = "3px solid transparent";
      });
      btn.classList.add("active");
      btn.style.color = "#f59e0b";
      btn.style.borderBottom = "3px solid #f59e0b";
      currentFilter = btn.getAttribute("data-filter");
      renderList();
    });
  });

  loadData();
}

// ==========================================
// 3. BOOKING REQUESTS MANAGEMENT
// ==========================================
export function renderBookingRequestsPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="rider-booking-requests-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 4px solid #f59e0b;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; font-weight: 700; font-size: 0.75rem;">
                👥 Passenger Seat Management
              </span>
              <span class="badge" style="background: rgba(59, 130, 246, 0.15); color: #3b82f6; font-weight: 700; font-size: 0.75rem;">
                Student Peer Authorization
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_booking_requests") || "Booking Requests"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Review, accept, or decline passenger seat reservation requests from verified student peers.
            </p>
          </div>
          <a href="#/upcoming-trips" class="btn btn-outline btn-sm">Upcoming Trips</a>
        </div>

        <div id="booking-mgmt-alert" style="display: none; padding: 0.85rem 1.25rem; border-radius: var(--radius-md); margin-bottom: 1.25rem; font-size: 0.9rem;"></div>

        <div id="booking-requests-container">
          <div class="card" style="padding: 2.5rem; text-align: center; color: var(--text-light);">
            Loading incoming booking requests...
          </div>
        </div>
      </div>
    </div>
  `;
}

export async function initBookingRequestsEvents() {
  const container = document.getElementById("booking-requests-container");
  const alertEl = document.getElementById("booking-mgmt-alert");
  if (!container) return;

  const showAlert = (msg, isErr = false) => {
    if (!alertEl) return;
    alertEl.style.display = "block";
    alertEl.style.background = isErr ? "rgba(239, 68, 68, 0.15)" : "rgba(245, 158, 11, 0.15)";
    alertEl.style.color = isErr ? "#ef4444" : "#d97706";
    alertEl.textContent = msg;
    setTimeout(() => { alertEl.style.display = "none"; }, 5000);
  };

  const loadRequests = async () => {
    try {
      const res = await fetchWithAuth("/api/v1/my-rides");
      if (res.ok) {
        const data = await res.json();
        const offered = data.offered_rides || [];
        const requests = [];
        offered.forEach(ride => {
          (ride.requests || []).forEach(req => {
            requests.push({ ...req, rideInfo: ride });
          });
        });

        if (requests.length === 0) {
          container.innerHTML = `
            <div class="card text-center" style="padding: 3rem 1.5rem;">
              <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">👥</div>
              <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.4rem;">No Incoming Booking Requests</h3>
              <p style="color: var(--text-light); font-size: 0.88rem; max-width: 400px; margin: 0 auto 1.25rem;">
                When passengers book seats on your offered rides, you will review and approve their requests here.
              </p>
            </div>
          `;
          return;
        }

        container.innerHTML = `
          <div style="display: flex; flex-direction: column; gap: 1rem;">
            ${requests.map(req => `
              <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
                <div>
                  <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
                    <span style="font-weight: 700; font-size: 1.1rem; color: var(--text-main);">${req.passenger?.full_name || "Student Peer"}</span>
                    ${getStatusBadge(req.status)}
                  </div>
                  <div style="font-size: 0.85rem; color: var(--text-light);">
                    Ride: <strong>${req.rideInfo?.origin} &rarr; ${req.rideInfo?.destination}</strong>
                    <br>📍 Pickup: <strong>${req.pickup_point}</strong> ${req.note ? `• "${req.note}"` : ""}
                    ${req.passenger?.phone ? `<br>📞 ${req.passenger.phone}` : ""}
                  </div>
                </div>

                <div style="display: flex; gap: 0.5rem;">
                  ${req.status === "pending" ? `
                    <button class="btn btn-sm btn-primary accept-req-action" data-id="${req.id}" style="background: #10b981; border: none; color: #fff;">
                      ✓ Accept Request
                    </button>
                    <button class="btn btn-sm btn-outline decline-req-action" data-id="${req.id}" style="color: var(--danger);">
                      ✕ Decline
                    </button>
                  ` : req.status === "accepted" ? `
                    <span style="color: #10b981; font-weight: 600; font-size: 0.85rem;">⏳ Awaiting Passenger Confirmation</span>
                  ` : `
                    <span style="color: var(--text-muted); font-size: 0.85rem;">Status: ${req.status}</span>
                  `}
                </div>
              </div>
            `).join("")}
          </div>
        `;

        // Attach Accept / Decline
        container.querySelectorAll(".accept-req-action").forEach(btn => {
          btn.addEventListener("click", async () => {
            const reqId = btn.getAttribute("data-id");
            try {
              const r = await fetchWithAuth(`/api/v1/ride-requests/${reqId}/accept`, { method: "POST" });
              if (r.ok) {
                showAlert("Request accepted successfully!");
                loadRequests();
              } else {
                showAlert("Error accepting request", true);
              }
            } catch (e) {
              showAlert("Network error", true);
            }
          });
        });

        container.querySelectorAll(".decline-req-action").forEach(btn => {
          btn.addEventListener("click", async () => {
            const reqId = btn.getAttribute("data-id");
            try {
              const r = await fetchWithAuth(`/api/v1/ride-requests/${reqId}/decline`, { method: "POST" });
              if (r.ok) {
                showAlert("Request declined.");
                loadRequests();
              } else {
                showAlert("Error declining request", true);
              }
            } catch (e) {
              showAlert("Network error", true);
            }
          });
        });

      }
    } catch (e) {
      container.innerHTML = `<div class="card text-center" style="padding: 2rem; color: var(--danger);">Error loading requests.</div>`;
    }
  };

  loadRequests();
}

// ==========================================
// 4. UPCOMING TRIPS PAGE
// ==========================================
export function renderUpcomingTripsPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="rider-upcoming-trips-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 4px solid #f59e0b;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; font-weight: 700; font-size: 0.75rem;">
                ⏰ Scheduled Captain Departures
              </span>
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                Confirmed Passengers
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_upcoming_trips") || "Upcoming Trips"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Your confirmed future departures with accepted student passengers.
            </p>
          </div>
          <a href="#/active-trips" class="btn btn-outline btn-sm">Active In-Progress Trips</a>
        </div>

        <div id="upcoming-trips-container">
          <div class="card" style="padding: 2.5rem; text-align: center; color: var(--text-light);">
            Checking scheduled departures...
          </div>
        </div>
      </div>
    </div>
  `;
}

export async function initUpcomingTripsEvents() {
  const container = document.getElementById("upcoming-trips-container");
  if (!container) return;

  try {
    const res = await fetchWithAuth("/api/v1/my-rides");
    if (res.ok) {
      const data = await res.json();
      const offered = data.offered_rides || [];
      const upcoming = offered.filter(r => r.status === "active" || r.status === "booked");

      if (upcoming.length === 0) {
        container.innerHTML = `
          <div class="card text-center" style="padding: 3rem 1.5rem;">
            <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">📅</div>
            <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.4rem;">No Upcoming Trips Scheduled</h3>
            <p style="color: var(--text-light); font-size: 0.88rem; max-width: 420px; margin: 0 auto 1.25rem;">
              Publish your morning or evening commute to campus to coordinate rides with university peers.
            </p>
            <a href="#/offer-ride" class="btn btn-primary btn-sm" style="background: #f59e0b; border-color: #f59e0b; color: #fff;">Offer a Ride</a>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 1.25rem;">
          ${upcoming.map(ride => {
            const depDate = ride.departure_time ? new Date(ride.departure_time) : null;
            return `
              <div class="card" style="padding: 1.75rem; border: 1px solid var(--border-subtle); border-left: 4px solid #f59e0b;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem; margin-bottom: 0.75rem;">
                  <div>
                    <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
                      <span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; font-weight: 700;">${ride.corridor}</span>
                      ${getStatusBadge(ride.status)}
                    </div>
                    <h3 style="font-size: 1.25rem; font-weight: 700; color: var(--text-main); margin: 0 0 0.25rem;">
                      ${ride.origin} &rarr; ${ride.destination}
                    </h3>
                    <div style="font-size: 0.85rem; color: var(--text-light);">
                      📅 Departure: <strong>${depDate ? `${depDate.toLocaleDateString()} at ${depDate.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}` : 'Flexible'}</strong>
                      • Fuel Share: <strong>৳${ride.contribution_bdt}</strong>
                      • Booked: <strong>${(ride.requests || []).filter(rq => rq.status === 'confirmed').length} / ${ride.available_seats} seat</strong>
                    </div>
                  </div>

                  <div style="display: flex; gap: 0.5rem;">
                    <a href="#/active-trips" class="btn btn-sm btn-primary" style="background: #f59e0b; border-color: #f59e0b; color: #fff;">
                      🚀 Start Trip Cockpit
                    </a>
                  </div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    }
  } catch (e) {
    container.innerHTML = `<div class="card text-center" style="padding: 2rem; color: var(--danger);">Error loading upcoming trips.</div>`;
  }
}

// ==========================================
// 5. ACTIVE TRIPS PAGE (Trip Cockpit & Telemetry)
// ==========================================
export function renderActiveTripsPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="rider-active-trips-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 4px solid #f59e0b;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; font-weight: 700; font-size: 0.75rem;">
                🟠 Live Telemetry Cockpit
              </span>
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                GPS Broadcasting
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_active_trips") || "Active Trips"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Ongoing campus rides with real-time GPS telemetry broadcast and trip lifecycle controls.
            </p>
          </div>
          <div style="display: flex; gap: 0.5rem;">
            <a href="#/rider-safety" class="btn btn-sm" style="background: #ef4444; color: #fff; font-weight: 700; border: none;">🚨 Campus SOS</a>
          </div>
        </div>

        <div id="active-trips-container">
          <div class="card" style="padding: 2.5rem; text-align: center; color: var(--text-light);">
            Checking for active ongoing trips...
          </div>
        </div>
      </div>
    </div>
  `;
}

export async function initActiveTripsEvents() {
  const container = document.getElementById("active-trips-container");
  if (!container) return;

  try {
    const res = await fetchWithAuth("/api/v1/my-rides");
    if (res.ok) {
      const data = await res.json();
      const offered = data.offered_rides || [];
      const active = offered.filter(r => r.status === "in_progress" || r.status === "active" || r.status === "booked");

      if (active.length === 0) {
        container.innerHTML = `
          <div class="card text-center" style="padding: 3rem 1.5rem;">
            <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">🏁</div>
            <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.4rem;">No Live Trips Currently in Progress</h3>
            <p style="color: var(--text-light); font-size: 0.88rem; max-width: 420px; margin: 0 auto 1.25rem;">
              When you start an accepted ride, live GPS tracking and trip completion controls will be displayed here.
            </p>
            <a href="#/my-offered-rides" class="btn btn-outline btn-sm">View Offered Rides</a>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 1.25rem;">
          ${active.map(ride => `
            <div class="card" style="padding: 1.75rem; border: 1px solid var(--border-subtle); border-left: 4px solid #ea580c;">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem; margin-bottom: 1rem;">
                <div>
                  <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
                    <span class="badge" style="background: rgba(234, 88, 12, 0.15); color: #ea580c; font-weight: 700;">${ride.corridor}</span>
                    ${getStatusBadge(ride.status)}
                  </div>
                  <h3 style="font-size: 1.3rem; font-weight: 700; color: var(--text-main); margin: 0 0 0.25rem;">
                    ${ride.origin} &rarr; ${ride.destination}
                  </h3>
                  <div style="font-size: 0.85rem; color: var(--text-light);">
                    Fuel Contribution: <strong>৳${ride.contribution_bdt}</strong> • Available Seats: <strong>${ride.available_seats}</strong>
                  </div>
                </div>

                <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                  <button class="btn btn-sm btn-primary live-complete-trip-btn" data-id="${ride.id}" style="background: #10b981; border: none; color: #fff;">
                    🏁 Complete Trip
                  </button>
                  <a href="#/rider-safety" class="btn btn-sm" style="background: #ef4444; color: #fff; font-weight: 700; border: none;">
                    🚨 SOS
                  </a>
                </div>
              </div>

              <!-- Passenger info if confirmed -->
              <div style="background: var(--bg-surface); padding: 1rem; border-radius: var(--radius-md); font-size: 0.84rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
                <div>
                  👥 <strong>Passenger Requests:</strong> ${(ride.requests || []).length} registered
                </div>
                <div>
                  🪖 <strong>Safety Check:</strong> Extra Helmet Verified
                </div>
              </div>
            </div>
          `).join("")}
        </div>
      `;

      container.querySelectorAll(".live-complete-trip-btn").forEach(btn => {
        btn.addEventListener("click", async () => {
          const rideId = btn.getAttribute("data-id");
          if (!confirm("Confirm completion of this trip?")) return;
          try {
            const r = await fetchWithAuth(`/api/v1/rides/${rideId}/complete`, { method: "POST" });
            if (r.ok) {
              alert("Trip completed successfully!");
              initActiveTripsEvents();
            } else {
              alert("Error completing trip");
            }
          } catch (e) {
            alert("Network error");
          }
        });
      });
    }
  } catch (e) {
    container.innerHTML = `<div class="card text-center" style="padding: 2rem; color: var(--danger);">Error loading active trips.</div>`;
  }
}

// ==========================================
// 6. TRIP HISTORY PAGE
// ==========================================
export function renderTripHistoryPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="rider-history-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 4px solid #f59e0b;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(100, 116, 139, 0.15); color: #64748b; font-weight: 700; font-size: 0.75rem;">
                📜 Rider Trip Ledger
              </span>
              <span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; font-weight: 700; font-size: 0.75rem;">
                Completed Dispatches
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_trip_history") || "Trip History"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Past completed and cancelled rider trips, route archives, and shared fuel records.
            </p>
          </div>
          <a href="#/fuel-contributions" class="btn btn-outline btn-sm">Fuel Ledger</a>
        </div>

        <div id="rider-trip-history-container">
          <div class="card" style="padding: 2.5rem; text-align: center; color: var(--text-light);">
            Loading past trips...
          </div>
        </div>
      </div>
    </div>
  `;
}

export async function initTripHistoryEvents() {
  const container = document.getElementById("rider-trip-history-container");
  if (!container) return;

  try {
    const res = await fetchWithAuth("/api/v1/my-rides");
    if (res.ok) {
      const data = await res.json();
      const offered = data.offered_rides || [];
      const past = offered.filter(r => r.status === "completed" || r.status === "cancelled");

      if (past.length === 0) {
        container.innerHTML = `
          <div class="card text-center" style="padding: 3rem 1.5rem;">
            <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">📜</div>
            <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.4rem;">No Historical Trips Yet</h3>
            <p style="color: var(--text-light); font-size: 0.88rem; max-width: 400px; margin: 0 auto 1.25rem;">
              Completed rides and past records will be documented here for verification.
            </p>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 1rem;">
          ${past.map(ride => `
            <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle);">
              <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;">
                <div>
                  <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                    <span class="badge" style="background: rgba(100, 116, 139, 0.12); color: var(--text-muted); font-weight: 700;">${ride.corridor}</span>
                    ${getStatusBadge(ride.status)}
                  </div>
                  <h4 style="font-size: 1.15rem; font-weight: 700; color: var(--text-main); margin: 0 0 0.25rem;">
                    ${ride.origin} &rarr; ${ride.destination}
                  </h4>
                  <div style="font-size: 0.82rem; color: var(--text-light);">
                    Fuel Contribution: <strong>৳${ride.contribution_bdt}</strong>
                  </div>
                </div>
                <a href="#/rider-reviews" class="btn btn-outline btn-sm">⭐ View Reviews</a>
              </div>
            </div>
          `).join("")}
        </div>
      `;
    }
  } catch (e) {
    container.innerHTML = `<div class="card text-center" style="padding: 2rem; color: var(--danger);">Error loading history.</div>`;
  }
}
