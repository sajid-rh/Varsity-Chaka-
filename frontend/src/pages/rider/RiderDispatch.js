import { getUser, fetchWithAuth, isAuthenticated } from "../../utils/auth.js";
import { t } from "../../utils/i18n.js";
import { LiveRideMap } from "../../components/LiveRideMap.js";
import { showToast } from "../../utils/toast.js";

function getStatusBadge(status) {
  switch (status) {
    case "pending":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #D97706; font-family: Inter, sans-serif;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #D97706; display: inline-block;"></span>Pending</span>`;
    case "accepted":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #0284C7; font-family: Inter, sans-serif;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #0284C7; display: inline-block;"></span>Accepted</span>`;
    case "confirmed":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #16A34A; font-family: Inter, sans-serif;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #16A34A; display: inline-block;"></span>Confirmed</span>`;
    case "started":
    case "in_progress":
    case "active":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #0284C7; font-family: Inter, sans-serif;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #0284C7; display: inline-block;"></span>Active</span>`;
    case "completed":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #16A34A; font-family: Inter, sans-serif;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>Completed</span>`;
    case "declined":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #DC2626; font-family: Inter, sans-serif;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #DC2626; display: inline-block;"></span>Declined</span>`;
    case "cancelled":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #DC2626; font-family: Inter, sans-serif;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #DC2626; display: inline-block;"></span>Cancelled</span>`;
    default:
      return `<span style="font-weight: 600; font-size: 12px; color: var(--text-muted); font-family: Inter, sans-serif;">${status || ""}</span>`;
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
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 18px 24px;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; font-family: Inter, sans-serif; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_find_passenger_requests") || "Find Passenger Requests"}
            </h1>
            <p style="color: var(--text-light); font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif; margin: 0;">
              Discover compatible student commute requests heading toward campus along your route.
            </p>
          </div>
          <a href="#/offer-ride" class="btn btn-primary btn-sm" style="background: #55B4F0; border-color: #55B4F0; color: #fff; border-radius: 9px; font-weight: 600; font-family: Inter, sans-serif;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 4px;"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>Offer a Scheduled Ride
          </a>
        </div>

        <div id="radar-alert" style="display: none; padding: 0.75rem 1rem; border-radius: 8px; margin-bottom: 1rem; font-size: 13px; font-family: Inter, sans-serif;"></div>

        <div id="passenger-requests-list">
          <div class="card" style="padding: 2.5rem; text-align: center; color: var(--text-light); background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px;">
            Scanning active campus passenger requests...
          </div>
        </div>
      </div>
    </div>
  `;
}

export async function initPassengerRequestsEvents() {
  const container = document.getElementById("passenger-requests-list");
  const alertEl = document.getElementById("radar-alert");
  if (!container) return;

  const showAlert = (msg, isErr = false) => {
    if (!alertEl) return;
    alertEl.style.display = "block";
    alertEl.style.background = isErr ? "rgba(239, 68, 68, 0.12)" : "rgba(22, 163, 106, 0.12)";
    alertEl.style.color = isErr ? "#DC2626" : "#16A36A";
    alertEl.style.border = `1px solid ${isErr ? "rgba(239, 68, 68, 0.25)" : "rgba(22, 163, 106, 0.25)"}`;
    alertEl.textContent = msg;
    setTimeout(() => { if (alertEl) alertEl.style.display = "none"; }, 4000);
  };

  const loadRequests = async () => {
    try {
      const res = await fetchWithAuth("/api/v1/my-rides");
      if (res.ok) {
        const data = await res.json();
        const offered = data.offered_rides || [];
        const incomingRequests = [];

        // Filter specifically for pending requests requiring rider attention
        offered.forEach(ride => {
          (ride.requests || []).forEach(req => {
            if (req.status === "pending") {
              incomingRequests.push({
                ...req,
                rideCorridor: ride.corridor,
                rideOrigin: ride.origin,
                rideDest: ride.destination,
                rideTime: ride.departure_time,
                rideFare: ride.contribution_bdt
              });
            }
          });
        });

        if (incomingRequests.length === 0) {
          container.innerHTML = `
            <div class="card text-center" style="padding: 3rem 1.5rem; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px;">
              <div style="width: 44px; height: 44px; border-radius: 12px; background: rgba(85, 180, 240, 0.1); color: #55B4F0; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
              </div>
              <h3 style="font-size: 15px; font-weight: 600; margin-bottom: 6px; color: var(--text-main); font-family: Inter, sans-serif;">No Pending Passenger Requests</h3>
              <p style="color: var(--text-muted); font-size: 13px; max-width: 420px; margin: 0 auto 1.25rem; font-family: Inter, sans-serif; line-height: 1.5;">
                When verified students request seats on your offered rides, their requests will appear here for review.
              </p>
              <a href="#/offer-ride" class="btn btn-primary btn-sm" style="background: #55B4F0; border-color: #55B4F0; color: #fff; border-radius: 8px; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; padding: 6px 14px;">Publish a Ride</a>
            </div>
          `;
          return;
        }

        container.innerHTML = `
          <div style="display: flex; flex-direction: column; gap: 0.85rem;">
            ${incomingRequests.map(req => `
              <div class="card" style="padding: 1.15rem 1.4rem; border: 1px solid var(--border-subtle); background: var(--bg-card); border-radius: 12px; display: flex; flex-direction: row; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; text-align: left;">
                <div>
                  <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                    <span style="font-size: 12px; color: #55B4F0; font-weight: 600; font-family: Inter, sans-serif;">${req.rideCorridor || 'Campus Corridor'}</span>
                    <span>•</span>
                    ${getStatusBadge(req.status)}
                  </div>
                  <h4 style="font-size: 15px; font-weight: 600; color: var(--text-main); margin: 0 0 0.25rem; font-family: Inter, sans-serif;">
                    ${req.passenger?.full_name || "Verified Student Peer"}
                  </h4>
                  <div style="font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif; line-height: 1.45;">
                    Route: <strong>${req.rideOrigin} &rarr; ${req.rideDest}</strong>
                    • Pickup: <strong>${req.pickup_point || "Campus Point"}</strong> ${req.note ? `("${req.note}")` : ""}
                    ${req.rideTime ? `• Departure: <strong>${new Date(req.rideTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong>` : ""}
                    • Seats: <strong>${req.seats_requested || 1}</strong>
                  </div>
                </div>
                <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
                  <button class="btn btn-sm btn-primary radar-accept-btn" data-id="${req.id}" style="background: #16A36A; border-color: #16A36A; color: #fff; border-radius: 8px; font-weight: 600; font-size: 13px; font-family: Inter, sans-serif; padding: 6px 14px;">
                    Accept
                  </button>
                  <button class="btn btn-sm btn-outline radar-decline-btn" data-id="${req.id}" style="color: #EF4444; border-color: rgba(239, 68, 68, 0.3); border-radius: 8px; font-weight: 600; font-size: 13px; font-family: Inter, sans-serif; padding: 6px 14px;">
                    Decline
                  </button>
                  <a href="#/booking-requests?id=${req.id}" class="btn btn-sm btn-outline" style="border-radius: 8px; font-weight: 600; font-size: 13px; font-family: Inter, sans-serif; padding: 6px 14px;">
                    Details
                  </a>
                </div>
              </div>
            `).join("")}
          </div>
        `;

        // Direct Accept action
        container.querySelectorAll(".radar-accept-btn").forEach(btn => {
          btn.addEventListener("click", async () => {
            const reqId = btn.getAttribute("data-id");
            btn.disabled = true;
            try {
              const r = await fetchWithAuth(`/api/v1/ride-requests/${reqId}/accept`, { method: "POST" });
              if (r.ok) {
                showToast("Booking request accepted! Passenger notified.", "success");
                showAlert("Booking request accepted successfully!");
                loadRequests();
              } else {
                const err = await r.json().catch(() => ({}));
                showToast(err.detail || "Error accepting request", "error");
                btn.disabled = false;
              }
            } catch (e) {
              showToast("Network error. Please try again.", "error");
              btn.disabled = false;
            }
          });
        });

        // Direct Decline action
        container.querySelectorAll(".radar-decline-btn").forEach(btn => {
          btn.addEventListener("click", async () => {
            const reqId = btn.getAttribute("data-id");
            if (!confirm("Are you sure you want to decline this request?")) return;
            btn.disabled = true;
            try {
              const r = await fetchWithAuth(`/api/v1/ride-requests/${reqId}/decline`, { method: "POST" });
              if (r.ok) {
                showToast("Request declined.", "info");
                showAlert("Booking request declined.");
                loadRequests();
              } else {
                const err = await r.json().catch(() => ({}));
                showToast(err.detail || "Error declining request", "error");
                btn.disabled = false;
              }
            } catch (e) {
              showToast("Network error. Please try again.", "error");
              btn.disabled = false;
            }
          });
        });
      }
    } catch (e) {
      container.innerHTML = `<div class="card text-center" style="padding: 2rem; color: var(--danger); font-family: Inter, sans-serif;">Failed to scan passenger requests.</div>`;
    }
  };

  loadRequests();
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
        <div id="rider-offered-alert" style="display: none; padding: 0.85rem 1.25rem; border-radius: var(--radius-md); margin-bottom: 1.25rem; font-size: 0.9rem;"></div>

        <!-- Filter Tabs & Quick Action -->
        <div class="tabs-nav" style="display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 20px; flex-wrap: wrap;">
          <div style="display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px;">
            <button class="booking-tab-btn active offered-filter-btn" data-filter="all" style="padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; cursor: pointer; border: 1px solid transparent; background: #55B4F0; color: #fff; transition: all 0.15s ease;">
              All Rides (<span id="offered-all-count">0</span>)
            </button>
            <button class="booking-tab-btn offered-filter-btn" data-filter="active" style="padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; cursor: pointer; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-muted); transition: all 0.15s ease;">
              Scheduled & Active (<span id="offered-active-count">0</span>)
            </button>
            <button class="booking-tab-btn offered-filter-btn" data-filter="completed" style="padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; cursor: pointer; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-muted); transition: all 0.15s ease;">
              Completed (<span id="offered-completed-count">0</span>)
            </button>
            <button class="booking-tab-btn offered-filter-btn" data-filter="cancelled" style="padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; cursor: pointer; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-muted); transition: all 0.15s ease;">
              Cancelled (<span id="offered-cancelled-count">0</span>)
            </button>
          </div>
          <a href="#/offer-ride" class="btn btn-primary btn-sm" style="background: #55B4F0; border-color: #55B4F0; color: #fff; border-radius: 8px; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; padding: 6px 14px; text-decoration: none; display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Offer New Ride
          </a>
        </div>

        <div id="offered-rides-container">
          <div class="card" style="padding: 2.5rem; text-align: center; color: var(--text-light); background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px;">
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
    alertEl.style.background = isErr ? "rgba(239, 68, 68, 0.12)" : "rgba(22, 163, 106, 0.12)";
    alertEl.style.color = isErr ? "#DC2626" : "#16A36A";
    alertEl.style.border = `1px solid ${isErr ? "rgba(239, 68, 68, 0.25)" : "rgba(22, 163, 106, 0.25)"}`;
    alertEl.textContent = msg;
    setTimeout(() => { if (alertEl) alertEl.style.display = "none"; }, 5000);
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
        <div class="card text-center" style="padding: 3rem 1.5rem; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px;">
          <div style="width: 44px; height: 44px; border-radius: 12px; background: rgba(85, 180, 240, 0.1); color: #55B4F0; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="17" r="4"></circle><circle cx="18" cy="17" r="4"></circle><path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path></svg>
          </div>
          <h3 style="font-size: 15px; font-weight: 600; margin-bottom: 6px; color: var(--text-main); font-family: Inter, sans-serif;">No Offered Rides Found</h3>
          <p style="color: var(--text-muted); font-size: 13px; max-width: 420px; margin: 0 auto 1.25rem; font-family: Inter, sans-serif; line-height: 1.5;">
            Heading to campus on your bike? Offer your spare seat to help peers and split fuel costs.
          </p>
          <a href="#/offer-ride" class="btn btn-primary btn-sm" style="background: #55B4F0; border-color: #55B4F0; color: #fff; border-radius: 8px; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; padding: 6px 14px;">Offer a Ride</a>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 0.85rem;">
        ${filtered.map(ride => {
          const depDate = ride.departure_time ? new Date(ride.departure_time) : null;
          return `
            <div class="card" style="padding: 1.15rem 1.4rem; border: 1px solid var(--border-subtle); border-radius: 12px; background: var(--bg-card); display: flex; flex-direction: row; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; text-align: left;">
              <div>
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                  <span style="font-size: 12px; color: #55B4F0; font-weight: 600; font-family: Inter, sans-serif;">${ride.corridor || "Corridor"}</span>
                  <span>•</span>
                  ${getStatusBadge(ride.status)}
                </div>
                <h4 style="font-size: 15px; font-weight: 600; color: var(--text-main); margin: 0 0 0.25rem; font-family: Inter, sans-serif;">
                  ${ride.origin} &rarr; ${ride.destination}
                </h4>
                <div style="font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif; line-height: 1.45;">
                  ${depDate ? `${depDate.toLocaleDateString()} at ${depDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}` : 'Flexible Schedule'}
                  • Fuel Split: <strong style="color: var(--text-main);">৳${ride.contribution_bdt}</strong>
                  • Available Seats: <strong>${ride.available_seats}</strong>
                </div>
              </div>

              <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
                <a href="#/booking-requests" class="btn btn-outline btn-sm" style="font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; padding: 6px 14px;">
                  Manage Bookings (${(ride.requests || []).length})
                </a>
                ${["active", "booked", "in_progress"].includes(ride.status) ? `
                  <button class="btn btn-outline btn-sm cancel-offered-ride-btn" data-id="${ride.id}" style="color: #EF4444; border-color: rgba(239, 68, 68, 0.3); font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; padding: 6px 14px;">
                    Cancel Ride
                  </button>
                ` : ""}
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
          const res = await fetchWithAuth(`/api/v1/rides/${id}/cancel`, { method: "PUT" });
          if (res.ok) {
            showToast("Ride cancelled successfully.", "info");
            showAlert("Ride cancelled.");
            loadData();
          } else {
            const err = await res.json().catch(() => ({}));
            showAlert(err.detail || "Error cancelling ride", true);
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
      container.innerHTML = `<div class="card text-center" style="padding: 2rem; color: var(--danger); font-family: Inter, sans-serif;">Error loading offered rides.</div>`;
    }
  };

  document.querySelectorAll(".offered-filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".offered-filter-btn").forEach(b => {
        b.classList.remove("active");
        b.style.background = "var(--bg-card)";
        b.style.color = "var(--text-muted)";
        b.style.border = "1px solid var(--border-subtle)";
      });
      btn.classList.add("active");
      btn.style.background = "#55B4F0";
      btn.style.color = "#fff";
      btn.style.border = "1px solid transparent";
      currentFilter = btn.getAttribute("data-filter");
      renderList();
    });
  });

  loadData();
}

// ==========================================
// 3. BOOKING REQUESTS MANAGEMENT
// ==========================================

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
        <div id="booking-mgmt-alert" style="display: none; padding: 0.85rem 1.25rem; border-radius: var(--radius-md); margin-bottom: 1.25rem; font-size: 0.9rem;"></div>

        <!-- Filter Tabs -->
        <div class="booking-tabs-bar" style="display: flex; gap: 8px; margin-bottom: 20px; overflow-x: auto; padding-bottom: 6px;">
          <button class="booking-tab-btn active" data-tab="all" style="padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; cursor: pointer; border: 1px solid transparent; background: #55B4F0; color: #fff; transition: all 0.15s ease;">
            All (<span id="count-all">0</span>)
          </button>
          <button class="booking-tab-btn" data-tab="pending" style="padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; cursor: pointer; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-muted); transition: all 0.15s ease;">
            Pending Review (<span id="count-pending">0</span>)
          </button>
          <button class="booking-tab-btn" data-tab="accepted" style="padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; cursor: pointer; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-muted); transition: all 0.15s ease;">
            Accepted & Confirmed (<span id="count-accepted">0</span>)
          </button>
          <button class="booking-tab-btn" data-tab="completed" style="padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; cursor: pointer; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-muted); transition: all 0.15s ease;">
            Completed (<span id="count-completed">0</span>)
          </button>
        </div>

        <!-- Requests Cards Container -->
        <div id="booking-requests-container">
          <div class="card" style="padding: 2.5rem; text-align: center; color: var(--text-light); background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px;">
            Loading incoming booking requests...
          </div>
        </div>

        <!-- Booking Details Modal -->
        <div id="booking-dossier-modal" style="display: none; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(4px); z-index: 9999; align-items: center; justify-content: center; padding: 16px;">
          <div class="card" style="width: 100%; max-width: 580px; max-height: 90vh; overflow-y: auto; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 14px; padding: 24px; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);">
            <div id="booking-dossier-modal-content">
              <!-- Injected dynamically -->
            </div>
          </div>
        </div>

      </div>
    </div>
  `;
}

export async function initBookingRequestsEvents() {
  const container = document.getElementById("booking-requests-container");
  const alertEl = document.getElementById("booking-mgmt-alert");
  const modalEl = document.getElementById("booking-dossier-modal");
  const modalContentEl = document.getElementById("booking-dossier-modal-content");
  if (!container) return;

  let allRequests = [];
  let currentTab = "all";

  // Parse URL query parameters
  const urlHash = window.location.hash;
  const paramString = urlHash.includes("?") ? urlHash.split("?")[1] : "";
  const urlParams = new URLSearchParams(paramString);
  const queryId = urlParams.get("id");
  const queryStatus = urlParams.get("status");

  if (queryStatus) {
    currentTab = queryStatus;
  }

  const showAlert = (msg, isErr = false) => {
    if (!alertEl) return;
    alertEl.style.display = "block";
    alertEl.style.background = isErr ? "rgba(239, 68, 68, 0.15)" : "rgba(245, 158, 11, 0.15)";
    alertEl.style.color = isErr ? "#ef4444" : "#d97706";
    alertEl.textContent = msg;
    setTimeout(() => { if (alertEl) alertEl.style.display = "none"; }, 5000);
  };

  const closeDetailsModal = () => {
    if (modalEl) modalEl.style.display = "none";
  };

  const openDetailsModal = (req) => {
    if (!modalEl || !modalContentEl) return;
    const isMaskedPhone = !req.passenger?.phone || req.passenger?.phone.includes("*");
    const formattedCreated = req.created_at ? new Date(req.created_at).toLocaleString() : "N/A";
    const formattedStarted = req.started_at ? new Date(req.started_at).toLocaleString() : null;
    const formattedCompleted = req.completed_at ? new Date(req.completed_at).toLocaleString() : null;
    const formattedCancelled = req.cancelled_at ? new Date(req.cancelled_at).toLocaleString() : null;

    modalContentEl.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 18px; border-bottom: 1px solid var(--border-subtle); padding-bottom: 14px;">
        <div>
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
            <h3 style="font-size: 18px; font-weight: 700; color: var(--text-main); margin: 0; font-family: Inter, sans-serif;">
              Booking Request Dossier
            </h3>
            ${getStatusBadge(req.status)}
          </div>
          <span style="font-size: 12px; color: var(--text-muted); font-family: Inter, sans-serif;">
            Request ID: #${req.id} • Ride ID: #${req.ride_id || req.rideInfo?.id}
          </span>
        </div>
        <button id="modal-close-x-btn" type="button" style="background: none; border: none; font-size: 22px; cursor: pointer; color: var(--text-muted); line-height: 1; padding: 2px 6px;">&times;</button>
      </div>

      <!-- Passenger Profile -->
      <div style="background: rgba(85, 180, 240, 0.05); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 14px 16px; margin-bottom: 16px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <div style="width: 44px; height: 44px; border-radius: 50%; background: #55B4F0; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 16px;">
            ${(req.passenger?.full_name || "S")[0].toUpperCase()}
          </div>
          <div>
            <h4 style="font-size: 15px; font-weight: 700; color: var(--text-main); margin: 0 0 2px; font-family: Inter, sans-serif;">
              ${req.passenger?.full_name || "Student Peer"}
            </h4>
            <div style="font-size: 12px; color: var(--text-muted); font-family: Inter, sans-serif;">
              ${req.passenger?.department || "Daffodil International University"} • <svg width="12" height="12" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" stroke-width="1" style="vertical-align: -1px; display: inline-block;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg> ${req.passenger?.rating_avg ? req.passenger.rating_avg.toFixed(1) : "5.0"}
            </div>
          </div>
        </div>

        <div style="margin-top: 12px; padding-top: 10px; border-top: 1px dashed var(--border-subtle); font-size: 13px; font-family: Inter, sans-serif;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
            <span style="color: var(--text-muted);">Contact Phone:</span>
            <strong>
              ${req.passenger?.phone ? `<a href="tel:${req.passenger.phone}" style="color: #55B4F0; text-decoration: none;">${req.passenger.phone}</a>` : "Protected until confirmation"}
            </strong>
          </div>
          ${isMaskedPhone ? `<div style="font-size: 11px; color: var(--text-muted); font-style: italic;">* Contact numbers are revealed after trip confirmation in accordance with campus safety protocols.</div>` : ""}
        </div>
      </div>

      <!-- Ride & Route Logistics -->
      <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px; font-size: 13px; font-family: Inter, sans-serif;">
        <div style="display: flex; justify-content: space-between; padding: 8px 12px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 8px;">
          <span style="color: var(--text-muted);">Route:</span>
          <strong>${req.rideInfo?.origin || "Origin"} &rarr; ${req.rideInfo?.destination || "Destination"}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 8px 12px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 8px;">
          <span style="color: var(--text-muted);">Campus Corridor:</span>
          <strong>${req.rideInfo?.corridor || "Gazipur - Ashulia"}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 8px 12px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 8px;">
          <span style="color: var(--text-muted);">Designated Pickup Point:</span>
          <strong style="color: #0284C7;">${req.pickup_point || "Campus Point"}</strong>
        </div>
        ${req.note ? `
          <div style="padding: 10px 12px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 8px;">
            <span style="color: var(--text-muted); font-size: 12px; display: block; margin-bottom: 2px;">Passenger Note:</span>
            <span style="font-style: italic; color: var(--text-main);">"${req.note}"</span>
          </div>
        ` : ""}
        <div style="display: flex; justify-content: space-between; padding: 8px 12px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 8px;">
          <span style="color: var(--text-muted);">Fuel Split Contribution:</span>
          <strong style="color: #16A36A;">৳${req.rideInfo?.contribution_bdt || 0}</strong>
        </div>
      </div>

      <!-- Request Timeline Audit -->
      <div style="border-top: 1px solid var(--border-subtle); padding-top: 12px; margin-bottom: 20px; font-size: 12px; color: var(--text-muted); font-family: Inter, sans-serif;">
        <div style="font-weight: 600; color: var(--text-main); margin-bottom: 6px;">Lifecycle Audit Trail:</div>
        <div>• Requested: ${formattedCreated}</div>
        ${formattedStarted ? `<div>• Trip Started: ${formattedStarted}</div>` : ""}
        ${formattedCompleted ? `<div>• Trip Completed: ${formattedCompleted}</div>` : ""}
        ${formattedCancelled ? `<div>• Cancelled: ${formattedCancelled} ${req.cancellation_reason ? `("${req.cancellation_reason}")` : ""}</div>` : ""}
      </div>

      <!-- Action Footer -->
      <div style="display: flex; justify-content: flex-end; gap: 8px; border-top: 1px solid var(--border-subtle); padding-top: 16px;">
        ${req.status === "pending" ? `
          <button class="btn btn-sm btn-primary modal-accept-btn" data-id="${req.id}" style="background: #16A36A; border-color: #16A36A; color: #fff; font-weight: 600; border-radius: 8px;">
            Accept Request
          </button>
          <button class="btn btn-sm btn-outline modal-decline-btn" data-id="${req.id}" style="color: #EF4444; border-color: #EF4444; font-weight: 600; border-radius: 8px;">
            Decline
          </button>
        ` : ""}
        <button id="modal-close-footer-btn" class="btn btn-sm btn-outline" style="font-weight: 600; border-radius: 8px;">
          Close
        </button>
      </div>
    `;

    modalEl.style.display = "flex";

    // Attach modal close handlers
    document.getElementById("modal-close-x-btn")?.addEventListener("click", closeDetailsModal);
    document.getElementById("modal-close-footer-btn")?.addEventListener("click", closeDetailsModal);

    // Modal Accept / Decline handlers
    modalContentEl.querySelector(".modal-accept-btn")?.addEventListener("click", async () => {
      if (!confirm(`Are you sure you want to ACCEPT the booking request from ${req.passenger?.full_name || "this student"}?`)) return;
      try {
        const r = await fetchWithAuth(`/api/v1/ride-requests/${req.id}/accept`, { method: "POST" });
        if (r.ok) {
          showToast("Booking request accepted! Passenger notified.", "success");
          closeDetailsModal();
          loadRequests();
        } else {
          const err = await r.json().catch(() => ({}));
          showToast(err.detail || "Error accepting request", "error");
        }
      } catch (e) {
        showToast("Network error. Please try again.", "error");
      }
    });

    modalContentEl.querySelector(".modal-decline-btn")?.addEventListener("click", async () => {
      if (!confirm(`Are you sure you want to DECLINE the booking request from ${req.passenger?.full_name || "this student"}?`)) return;
      try {
        const r = await fetchWithAuth(`/api/v1/ride-requests/${req.id}/decline`, { method: "POST" });
        if (r.ok) {
          showToast("Booking request declined.", "info");
          closeDetailsModal();
          loadRequests();
        } else {
          const err = await r.json().catch(() => ({}));
          showToast(err.detail || "Error declining request", "error");
        }
      } catch (e) {
        showToast("Network error. Please try again.", "error");
      }
    });
  };

  // Close modal when clicking outside
  if (modalEl) {
    modalEl.addEventListener("click", (e) => {
      if (e.target === modalEl) closeDetailsModal();
    });
  }

  const renderFilteredRequests = () => {
    let filtered = [];
    if (currentTab === "all") {
      filtered = allRequests;
    } else if (currentTab === "pending") {
      filtered = allRequests.filter(r => r.status === "pending");
    } else if (currentTab === "accepted") {
      filtered = allRequests.filter(r => r.status === "accepted" || r.status === "confirmed");
    } else if (currentTab === "active") {
      filtered = allRequests.filter(r => r.status === "started" || r.status === "in_progress" || r.status === "active");
    } else if (currentTab === "completed") {
      filtered = allRequests.filter(r => r.status === "completed");
    }

    if (filtered.length === 0) {
      const tabLabels = {
        all: "No Booking Requests Found",
        pending: "No Pending Booking Requests",
        accepted: "No Accepted or Confirmed Bookings",
        active: "No Active Commutes In Progress",
        completed: "No Completed Trips Documented"
      };
      const tabDescs = {
        all: "When students book seats on your offered rides, all historical and active reservations will be organized here.",
        pending: "You currently have zero pending seat requests requiring approval.",
        accepted: "Accepted requests awaiting passenger payment or departure will appear here.",
        active: "Trips currently underway on campus corridors will appear here.",
        completed: "Historical trips and fuel contributions successfully completed will appear here."
      };

      container.innerHTML = `
        <div class="card text-center" style="padding: 3rem 1.5rem; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px;">
          <div style="width: 48px; height: 48px; border-radius: 12px; background: rgba(85, 180, 240, 0.1); color: #55B4F0; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 14px;">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
          </div>
          <h3 style="font-size: 16px; font-weight: 600; margin-bottom: 6px; color: var(--text-main); font-family: Inter, sans-serif;">${tabLabels[currentTab] || "No Requests Found"}</h3>
          <p style="color: var(--text-muted); font-size: 13px; max-width: 440px; margin: 0 auto 1.25rem; font-family: Inter, sans-serif; line-height: 1.5;">
            ${tabDescs[currentTab] || "No requests found for this filter."}
          </p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 0.85rem;">
        ${filtered.map(req => `
          <div class="card" style="padding: 14px 20px; border: 1px solid var(--border-subtle); background: var(--bg-card); border-radius: 12px; display: flex; flex-direction: row; justify-content: space-between; align-items: center; gap: 1rem; text-align: left;">
            <div style="display: flex; align-items: center; gap: 14px; min-width: 0;">
              <div style="width: 38px; height: 38px; border-radius: 50%; background: rgba(85, 180, 240, 0.12); color: #0284C7; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; font-family: Inter, sans-serif; flex-shrink: 0;">
                ${(req.passenger?.full_name || "S")[0].toUpperCase()}
              </div>
              <div style="min-width: 0;">
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 2px; flex-wrap: wrap;">
                  <span style="font-weight: 700; font-size: 15px; color: var(--text-main); font-family: Inter, sans-serif;">
                    ${req.passenger?.full_name || "Student Peer"}
                  </span>
                  ${getStatusBadge(req.status)}
                  ${req.passenger?.phone ? `<span style="font-size: 12px; color: var(--text-muted); font-family: Inter, sans-serif;">• ${req.passenger.phone}</span>` : ""}
                </div>
                <div style="font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif; line-height: 1.45;">
                  Route: <strong style="color: var(--text-main);">${req.rideInfo?.origin || "Origin"} &rarr; ${req.rideInfo?.destination || "Destination"}</strong>
                  <span style="margin: 0 4px; color: var(--border-subtle);">•</span> Pickup: <strong>${req.pickup_point || "Campus Point"}</strong> ${req.note ? `• "${req.note}"` : ""}
                  ${req.rideInfo?.departure_time ? `<span style="margin: 0 4px; color: var(--border-subtle);">•</span> Departure: <strong>${new Date(req.rideInfo.departure_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong>` : ""}
                </div>
              </div>
            </div>

            <div style="display: flex; gap: 0.5rem; align-items: center; flex-shrink: 0;">
              ${req.status === "pending" ? `
                <button class="btn btn-sm btn-primary accept-req-action" data-id="${req.id}" style="background: #16A36A; border-color: #16A36A; color: #fff; font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; font-size: 13px; padding: 6px 14px;">
                  Accept Request
                </button>
                <button class="btn btn-sm btn-outline decline-req-action" data-id="${req.id}" style="color: #EF4444; border-color: #EF4444; font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; font-size: 13px; padding: 6px 14px;">
                  Decline
                </button>
                <button class="btn btn-sm btn-outline view-req-details" data-id="${req.id}" style="font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; font-size: 13px; padding: 6px 14px;">
                  View Details
                </button>
              ` : req.status === "accepted" ? `
                <span style="color: #0284C7; font-weight: 600; font-size: 12px; font-family: Inter, sans-serif; margin-right: 4px;">
                  Awaiting Passenger Confirmation
                </span>
                <button class="btn btn-sm btn-outline view-req-details" data-id="${req.id}" style="font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; font-size: 13px; padding: 6px 14px;">
                  View Details
                </button>
              ` : req.status === "confirmed" ? `
                <button class="btn btn-sm btn-outline view-req-details" data-id="${req.id}" style="font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; font-size: 13px; padding: 6px 14px;">
                  View Details
                </button>
              ` : (req.status === "started" || req.status === "in_progress" || req.status === "active") ? `
                <button class="btn btn-sm btn-outline view-req-details" data-id="${req.id}" style="font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; font-size: 13px; padding: 6px 14px;">
                  View Details
                </button>
              ` : req.status === "completed" ? `
                <button class="btn btn-sm btn-outline view-req-details" data-id="${req.id}" style="font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; font-size: 13px; padding: 6px 14px;">
                  View Completed Trip
                </button>
              ` : `
                <button class="btn btn-sm btn-outline view-req-details" data-id="${req.id}" style="font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; font-size: 13px; padding: 6px 14px;">
                  View Details
                </button>
              `}
            </div>
          </div>
        `).join("")}
      </div>
    `;

    // Attach card event listeners
    container.querySelectorAll(".accept-req-action").forEach(btn => {
      btn.addEventListener("click", async () => {
        const reqId = btn.getAttribute("data-id");
        const req = allRequests.find(r => String(r.id) === String(reqId));
        if (!confirm(`Are you sure you want to ACCEPT the booking request from ${req?.passenger?.full_name || "this student"}?`)) return;
        try {
          const r = await fetchWithAuth(`/api/v1/ride-requests/${reqId}/accept`, { method: "POST" });
          if (r.ok) {
            showToast("Booking request accepted! Passenger notified.", "success");
            showAlert("Booking request accepted successfully!");
            loadRequests();
          } else {
            const err = await r.json().catch(() => ({}));
            showToast(err.detail || "Error accepting request", "error");
          }
        } catch (e) {
          showToast("Network error. Please try again.", "error");
        }
      });
    });

    container.querySelectorAll(".decline-req-action").forEach(btn => {
      btn.addEventListener("click", async () => {
        const reqId = btn.getAttribute("data-id");
        const req = allRequests.find(r => String(r.id) === String(reqId));
        if (!confirm(`Are you sure you want to DECLINE the booking request from ${req?.passenger?.full_name || "this student"}?`)) return;
        try {
          const r = await fetchWithAuth(`/api/v1/ride-requests/${reqId}/decline`, { method: "POST" });
          if (r.ok) {
            showToast("Booking request declined.", "info");
            showAlert("Booking request declined.");
            loadRequests();
          } else {
            const err = await r.json().catch(() => ({}));
            showToast(err.detail || "Error declining request", "error");
          }
        } catch (e) {
          showToast("Network error. Please try again.", "error");
        }
      });
    });

    container.querySelectorAll(".view-req-details").forEach(btn => {
      btn.addEventListener("click", () => {
        const reqId = btn.getAttribute("data-id");
        const req = allRequests.find(r => String(r.id) === String(reqId));
        if (req) openDetailsModal(req);
      });
    });
  };

  const updateTabUI = () => {
    document.querySelectorAll(".booking-tab-btn").forEach(btn => {
      const tab = btn.getAttribute("data-tab");
      if (tab === currentTab) {
        btn.style.background = "#55B4F0";
        btn.style.borderColor = "transparent";
        btn.style.color = "#fff";
      } else {
        btn.style.background = "var(--bg-card)";
        btn.style.borderColor = "var(--border-subtle)";
        btn.style.color = "var(--text-muted)";
      }
    });
  };

  // Attach tab switcher click listeners
  document.querySelectorAll(".booking-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      currentTab = btn.getAttribute("data-tab");
      updateTabUI();
      renderFilteredRequests();
    });
  });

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

        allRequests = requests;

        // Update tab count badges
        const countAll = requests.length;
        const countPending = requests.filter(r => r.status === "pending").length;
        const countAccepted = requests.filter(r => r.status === "accepted" || r.status === "confirmed").length;
        const countActive = requests.filter(r => r.status === "started" || r.status === "in_progress" || r.status === "active").length;
        const countCompleted = requests.filter(r => r.status === "completed").length;

        const elAll = document.getElementById("count-all");
        const elPending = document.getElementById("count-pending");
        const elAccepted = document.getElementById("count-accepted");
        const elActive = document.getElementById("count-active");
        const elCompleted = document.getElementById("count-completed");

        if (elAll) elAll.textContent = countAll;
        if (elPending) elPending.textContent = countPending;
        if (elAccepted) elAccepted.textContent = countAccepted;
        if (elActive) elActive.textContent = countActive;
        if (elCompleted) elCompleted.textContent = countCompleted;

        // If target ID was passed in URL, auto-open that request's modal!
        if (queryId) {
          const targetReq = allRequests.find(r => String(r.id) === String(queryId));
          if (targetReq) {
            // Select appropriate tab if needed
            if (targetReq.status === "pending") currentTab = "pending";
            else if (targetReq.status === "completed") currentTab = "completed";
            else if (targetReq.status === "accepted" || targetReq.status === "confirmed") currentTab = "accepted";
            openDetailsModal(targetReq);
          }
        }

        updateTabUI();
        renderFilteredRequests();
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
          <div class="card text-center" style="max-width: 440px; margin: 1.5rem auto; padding: 2rem 1.5rem; display: flex; flex-direction: column; align-items: center; border-radius: 14px; border: 1px solid var(--border-subtle); background: var(--bg-card); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);">
            <div style="width: 40px; height: 40px; border-radius: 10px; background: rgba(85, 180, 240, 0.1); color: #55B4F0; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
            </div>
            <h3 style="font-size: 15px; font-weight: 600; color: var(--text-main); margin: 0 0 1rem; font-family: Inter, sans-serif;">
              No Upcoming Trips Scheduled
            </h3>
            <a href="#/offer-ride" class="btn btn-primary btn-sm" style="display: inline-flex; align-items: center; justify-content: center; gap: 6px; width: auto; align-self: center; background: #55B4F0; border-color: #55B4F0; color: #fff; border-radius: 8px; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; padding: 7px 18px; text-decoration: none; box-shadow: none;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              Offer a Ride
            </a>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 0.85rem;">
          ${upcoming.map(ride => {
            const depDate = ride.departure_time ? new Date(ride.departure_time) : null;
            return `
              <div class="card" style="padding: 1.15rem 1.4rem; border: 1px solid var(--border-subtle); border-radius: 12px; background: var(--bg-card); display: flex; flex-direction: row; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; text-align: left;">
                <div>
                  <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                    <span class="meta-tag">${ride.corridor || "Corridor"}</span>
                    <span>•</span>
                    ${getStatusBadge(ride.status)}
                  </div>
                  <h4 style="font-size: 15px; font-weight: 600; color: var(--text-main); margin: 0 0 0.25rem; font-family: Inter, sans-serif;">
                    ${ride.origin} &rarr; ${ride.destination}
                  </h4>
                  <div style="font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif; line-height: 1.45;">
                    Departure: <strong>${depDate ? `${depDate.toLocaleDateString()} at ${depDate.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}` : 'Flexible Schedule'}</strong>
                    • Fuel Split: <strong style="color: var(--text-main);">৳${ride.contribution_bdt}</strong>
                    • Booked: <strong>${(ride.requests || []).filter(rq => rq.status === 'confirmed').length} / ${ride.available_seats} seat</strong>
                  </div>
                </div>

                <div style="display: flex; gap: 0.5rem; align-items: center;">
                  <a href="#/rides/${ride.id}" class="btn btn-sm btn-primary" style="background: #55B4F0; border-color: #55B4F0; color: #fff; border-radius: 8px; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; padding: 6px 14px;">
                    View Ride
                  </a>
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
        <div id="active-trips-container">
          <div class="card" style="padding: 2.5rem; text-align: center; color: var(--text-light); background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px;">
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
          <div class="card text-center" style="max-width: 440px; margin: 1.5rem auto; padding: 2rem 1.5rem; display: flex; flex-direction: column; align-items: center; border-radius: 14px; border: 1px solid var(--border-subtle); background: var(--bg-card); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);">
            <div style="width: 40px; height: 40px; border-radius: 10px; background: rgba(85, 180, 240, 0.1); color: #55B4F0; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"></polygon></svg></div>
            <h3 style="font-size: 15px; font-weight: 600; margin-bottom: 6px; color: var(--text-main); font-family: Inter, sans-serif;">No Live Trips Currently in Progress</h3>
            <p style="color: var(--text-muted); font-size: 13px; max-width: 380px; margin: 0 auto 1.25rem; font-family: Inter, sans-serif; line-height: 1.5;">
              When you start an accepted ride, live GPS tracking and trip completion controls will be displayed here.
            </p>
            <a href="#/my-offered-rides" class="btn btn-outline btn-sm" style="display: inline-flex; width: auto; align-self: center; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; padding: 7px 18px;">View Offered Rides</a>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 0.85rem;">
          ${active.map(ride => `
            <div class="card" style="padding: 1.25rem 1.5rem; border: 1px solid var(--border-subtle); border-radius: 12px; background: var(--bg-card);">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem; margin-bottom: 0.85rem;">
                <div>
                  <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                    <span style="font-size: 12px; color: #55B4F0; font-weight: 600; font-family: Inter, sans-serif;">${ride.corridor}</span>
                    <span>•</span>
                    ${getStatusBadge(ride.status)}
                  </div>
                  <h4 style="font-size: 16px; font-weight: 600; color: var(--text-main); margin: 0 0 0.25rem; font-family: Inter, sans-serif;">
                    ${ride.origin} &rarr; ${ride.destination}
                  </h4>
                  <div style="font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif;">
                    Fuel Split: <strong style="color: var(--text-main);">৳${ride.contribution_bdt}</strong> • Available Seats: <strong>${ride.available_seats}</strong>
                  </div>
                </div>

                <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                  <button class="btn btn-sm btn-primary live-complete-trip-btn" data-id="${ride.id}" style="background: #16A36A; border: 1px solid #16A36A; color: #fff; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; padding: 6px 14px;">
                    Complete Trip
                  </button>
                  <a href="#/rider-safety" class="btn btn-sm" style="background: #EF4444; color: #fff; font-weight: 600; font-size: 13px; font-family: Inter, sans-serif; border-radius: 8px; border: none; padding: 6px 14px; text-decoration: none;">
                    SOS
                  </a>
                </div>
              </div>

              <!-- Passenger info if confirmed -->
              <div style="background: var(--bg-subtle); padding: 0.75rem 1rem; border-radius: 8px; border: 1px solid var(--border-subtle); font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
                <div>
                  <strong>Passenger Requests:</strong> ${(ride.requests || []).length} registered
                </div>
                <div>
                  <strong>Safety Check:</strong> Extra Helmet Verified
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
            const r = await fetchWithAuth(`/api/v1/rides/${rideId}/complete`, { method: "PUT" });
            if (r.ok) {
              showToast("Trip completed successfully! Ride closed.", "success");
              initActiveTripsEvents();
            } else {
              const err = await r.json().catch(() => ({}));
              showToast(err.detail || "Error completing trip", "error");
            }
          } catch (e) {
            showToast("Network error. Please try again.", "error");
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
        <div id="rider-trip-history-container">
          <div class="card" style="padding: 2.5rem; text-align: center; color: var(--text-light); background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px;">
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
          <div class="card text-center" style="max-width: 440px; margin: 1.5rem auto; padding: 2rem 1.5rem; display: flex; flex-direction: column; align-items: center; border-radius: 14px; border: 1px solid var(--border-subtle); background: var(--bg-card); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);">
            <div style="width: 40px; height: 40px; border-radius: 10px; background: rgba(85, 180, 240, 0.1); color: #55B4F0; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 8 12 12 14 14"></polyline></svg></div>
            <h3 style="font-size: 15px; font-weight: 600; margin-bottom: 6px; color: var(--text-main); font-family: Inter, sans-serif;">No Historical Trips Yet</h3>
            <p style="color: var(--text-muted); font-size: 13px; max-width: 380px; margin: 0 auto; font-family: Inter, sans-serif; line-height: 1.5;">
              Completed rides and past records will be documented here for verification.
            </p>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 0.85rem;">
          ${past.map(ride => `
            <div class="card" style="padding: 1.15rem 1.4rem; border: 1px solid var(--border-subtle); border-radius: 12px; background: var(--bg-card); display: flex; flex-direction: row; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.85rem; text-align: left;">
              <div>
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                  <span style="font-size: 12px; color: var(--text-muted); font-weight: 600; font-family: Inter, sans-serif;">${ride.corridor}</span>
                  <span>•</span>
                  ${getStatusBadge(ride.status)}
                </div>
                <h4 style="font-size: 15px; font-weight: 600; color: var(--text-main); margin: 0 0 0.25rem; font-family: Inter, sans-serif;">
                  ${ride.origin} &rarr; ${ride.destination}
                </h4>
                <div style="font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif;">
                  Fuel Contribution: <strong style="color: var(--text-main);">৳${ride.contribution_bdt}</strong>
                </div>
              </div>
              <a href="#/rider-reviews" class="btn btn-outline btn-sm" style="font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; padding: 6px 14px;">View Reviews</a>
            </div>
          `).join("")}
        </div>
      `;
    }
  } catch (e) {
    container.innerHTML = `<div class="card text-center" style="padding: 2rem; color: var(--danger); font-family: Inter, sans-serif;">Error loading history.</div>`;
  }
}
