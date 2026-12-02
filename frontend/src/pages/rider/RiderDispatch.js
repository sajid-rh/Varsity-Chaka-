import { getUser, fetchWithAuth, isAuthenticated } from "../../utils/auth.js";
import { buildApiUrl } from "../../utils/api.js";
import { t } from "../../utils/i18n.js";
import { LiveRideMap } from "../../components/LiveRideMap.js";
import { showToast } from "../../utils/toast.js";
import { modernConfirm, modernPrompt, confirmStartTripIfEarly } from "../../utils/modalDialog.js";
import { renderTimelineRow } from "../../utils/timelineRail.js";
import { clearSimulationRun } from "../../utils/tripSimulation.js";

function escapeAttr(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function resolvePassengerAvatarSrc(passenger) {
  const raw = passenger?.profile_photo || passenger?.avatar_url || passenger?.photo_url;
  if (!raw || typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "null" || trimmed === "undefined") return "";
  if (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }
  return buildApiUrl(trimmed.startsWith("/") ? trimmed : `/${trimmed}`);
}

function renderPassengerAvatarContent(passenger) {
  const name = passenger?.full_name || "Student Peer";
  const initial = (name || "S").trim().charAt(0).toUpperCase() || "S";
  const src = resolvePassengerAvatarSrc(passenger);
  if (!src) return initial;
  return `<img src="${escapeAttr(src)}" alt="${escapeAttr(name)}" style="width: 100%; height: 100%; object-fit: cover; display: block;" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='inline-flex';"><span style="display: none; width: 100%; height: 100%; align-items: center; justify-content: center;">${initial}</span>`;
}

function getStatusBadge(status) {
  switch (status) {
    case "pending":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #D97706; font-family: Inter, sans-serif;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #D97706; display: inline-block;"></span>Pending</span>`;
    case "accepted":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #0284C7; font-family: Inter, sans-serif;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #0284C7; display: inline-block;"></span>Accepted</span>`;
    case "confirmed":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #16A34A; font-family: Inter, sans-serif;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #55B4F0; display: inline-block;"></span>Confirmed</span>`;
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

function renderRequestSummaryBlock({
  req,
  origin,
  destination,
  departureTime,
  proposedAmt,
  offeredAmt,
  counterAmt,
  netBaseAmt,
  extraBadgesHtml = "",
  defaultName = "Student Peer",
}) {
  return `
    <div style="display: flex; align-items: flex-start; gap: 14px; min-width: 0; flex: 1;">
      <div style="width: 40px; height: 40px; border-radius: 50%; background: rgba(85, 180, 240, 0.12); color: #0284C7; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14.5px; font-family: Inter, sans-serif; flex-shrink: 0; margin-top: 2px; overflow: hidden;">
        ${renderPassengerAvatarContent(req.passenger)}
      </div>
      <div style="min-width: 0; flex: 1;">
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 6px; flex-wrap: wrap;">
          <span style="font-weight: 700; font-size: 15.5px; color: var(--text-main); font-family: Inter, sans-serif;">
            ${req.passenger?.full_name || defaultName}
          </span>
          ${getStatusBadge(req.status)}
          ${extraBadgesHtml}
          ${req.passenger?.phone ? `<span style="font-size: 12.5px; color: var(--text-muted); font-family: Inter, sans-serif;">• ${req.passenger.phone}</span>` : ""}
        </div>
        <div style="font-size: 13.5px; font-weight: 700; color: var(--text-main); font-family: Inter, sans-serif; margin-bottom: 7px;">
          ${origin || "Origin"} &rarr; ${destination || "Destination"}
        </div>
        <div style="display: flex; align-items: center; gap: 14px; row-gap: 6px; flex-wrap: wrap; font-size: 12.5px; color: var(--text-muted); font-family: Inter, sans-serif;">
          <span>Pickup: <strong style="color: var(--text-main);">${req.pickup_point || "Campus Point"}</strong></span>
          <span>Proposed Rate: <strong style="color: var(--text-main);">৳${proposedAmt}</strong></span>
          ${offeredAmt && offeredAmt > proposedAmt ? `
            <span style="color: #16A36A; font-weight: 700;">Offered: ৳${offeredAmt}</span>
          ` : ""}
          ${counterAmt ? `
            <span style="color: #D97706; font-weight: 700;">Counter-Offer: ৳${counterAmt}</span>
          ` : ""}
          <span>Rider Net (95%): <strong style="color: #16A36A;">৳${(Number(netBaseAmt) * 0.95).toFixed(2)}</strong></span>
          ${departureTime ? `<span>Departure: <strong style="color: var(--text-main);">${new Date(departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong></span>` : ""}
        </div>
        ${req.note ? `<div style="font-size: 12px; color: var(--text-muted); margin-top: 6px; font-style: italic;">Note: "${req.note}"</div>` : ""}
      </div>
    </div>
  `;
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
            <div class="card text-center" style="padding: 1.35rem 1.5rem; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; max-width: 520px; margin: 0 auto; box-shadow: var(--shadow-sm); display: flex; flex-direction: column; align-items: center;">
              <div style="width: 34px; height: 34px; border-radius: 8px; background: rgba(249, 115, 22, 0.1); color: #f97316; display: inline-flex; align-items: center; justify-content: center; margin: 0 auto 8px;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
              </div>
              <h3 style="font-size: 14px; font-weight: 600; margin: 0 0 4px; color: var(--text-main); font-family: Inter, sans-serif;">No Pending Passenger Requests</h3>
              <p style="color: var(--text-muted); font-size: 13px; max-width: 440px; margin: 0 auto 0.85rem; font-family: Inter, sans-serif; line-height: 1.45;">
                When verified students request seats on your offered rides, their requests will appear here for review.
              </p>
              <a href="#/offer-ride" class="btn btn-primary btn-sm" style="display: inline-flex; width: auto; padding: 6px 18px; font-size: 13px; font-weight: 600; border-radius: 8px; font-family: Inter, sans-serif; text-decoration: none;">Publish a Ride</a>
            </div>
          `;
          return;
        }

        container.innerHTML = `
          <div style="display: flex; flex-direction: column; gap: 0.85rem;">
            ${incomingRequests.map(req => {
              const proposedAmt = req.proposed_fare_bdt != null ? req.proposed_fare_bdt : (req.rideFare || 0);
              const offeredAmt = req.offered_fare_bdt != null ? req.offered_fare_bdt : proposedAmt;
              const counterAmt = req.rider_counter_fare_bdt != null ? req.rider_counter_fare_bdt : null;
              const activeFare = counterAmt || req.payment_amount || offeredAmt || proposedAmt;
              return `
              <div class="card" style="padding: 18px 22px; border: 1px solid var(--border-subtle); background: var(--bg-card); border-radius: 12px; display: flex; flex-direction: row; justify-content: space-between; align-items: center; gap: 1.25rem; text-align: left; flex-wrap: wrap;">
                ${renderRequestSummaryBlock({
                  req,
                  origin: req.rideOrigin,
                  destination: req.rideDest,
                  departureTime: req.rideTime,
                  proposedAmt,
                  offeredAmt,
                  counterAmt,
                  netBaseAmt: activeFare,
                  defaultName: "Verified Student Peer",
                })}
                <div style="display: flex; gap: 0.5rem; align-items: center; flex-shrink: 0; flex-wrap: wrap;">
                  <button class="btn btn-sm btn-primary radar-accept-btn" data-id="${req.id}" style="background: #16A36A; border-color: #16A36A; color: #fff; font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; font-size: 13px; padding: 6px 14px;">
                    Accept${activeFare ? ` (৳${activeFare})` : ""}
                  </button>
                  <button class="btn btn-sm btn-outline radar-negotiate-btn" data-id="${req.id}" data-proposed="${proposedAmt}" data-current="${activeFare || 50}" style="color: #0284C7; border-color: #0284C7; font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; font-size: 13px; padding: 6px 14px;">
                    Negotiate Fare
                  </button>
                  <button class="btn btn-sm btn-outline radar-decline-btn" data-id="${req.id}" style="color: #EF4444; border-color: #EF4444; font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; font-size: 13px; padding: 6px 14px;">
                    Decline
                  </button>
                  <a href="#/booking-requests?id=${req.id}" class="btn btn-sm btn-outline" style="font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; font-size: 13px; padding: 6px 14px;">
                    View Details
                  </a>
                </div>
              </div>
            `;
            }).join("")}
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

        // Direct Negotiate Fare action
        container.querySelectorAll(".radar-negotiate-btn").forEach(btn => {
          btn.addEventListener("click", async () => {
            const reqId = btn.getAttribute("data-id");
            const proposed = parseInt(btn.getAttribute("data-proposed") || "50", 10);
            const current = parseInt(btn.getAttribute("data-current") || String(proposed), 10);
            const suggested = String(Math.max(proposed, current) + 10);
            const rawInput = await modernPrompt(
              `Proposed ride rate is ৳${proposed}. Enter the fare (BDT) you want to request from the passenger:`,
              suggested,
              "Negotiate Fare"
            );
            if (!rawInput) return;
            const counterFare = parseInt(rawInput, 10);
            if (isNaN(counterFare) || counterFare < 50) {
              showToast("Please enter a valid fare of at least ৳50.", "error");
              return;
            }
            const noteInput = (await modernPrompt("Optional short note to passenger (e.g. traffic/detour reason):", "", "Fare Note")) || "";
            try {
              const r = await fetchWithAuth(`/api/v1/ride-requests/${reqId}/counter-offer`, {
                method: "POST",
                body: JSON.stringify({ counter_fare_bdt: counterFare, note: noteInput.trim() || null }),
              });
              if (r.ok) {
                showToast(`Counter-offer of ৳${counterFare} sent to passenger!`, "success");
                loadRequests();
              } else {
                const err = await r.json().catch(() => ({}));
                showToast(err.detail || "Could not send counter-offer.", "error");
              }
            } catch (e) {
              showToast("Network error. Please try again.", "error");
            }
          });
        });

        // Direct Decline action
        container.querySelectorAll(".radar-decline-btn").forEach(btn => {
          btn.addEventListener("click", async () => {
            const reqId = btn.getAttribute("data-id");
            if (!await modernConfirm("Are you sure you want to decline this request?", "Decline Request")) return;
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
        <div class="tabs-nav" style="display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 20px; flex-wrap: wrap;">
          <div class="vc-box-tabs-wrap" style="width: auto; flex: 1;">
            <div class="vc-box-tabs" role="tablist" aria-label="Offered rides filter">
              <button type="button" role="tab" aria-selected="true" class="vc-box-tab active offered-filter-btn" data-filter="all">
                <span>All Rides</span>
                <span class="vc-box-tab-badge" id="offered-all-count">0</span>
              </button>
              <button type="button" role="tab" aria-selected="false" class="vc-box-tab offered-filter-btn" data-filter="active">
                <span>Scheduled &amp; Active</span>
                <span class="vc-box-tab-badge" id="offered-active-count">0</span>
              </button>
              <button type="button" role="tab" aria-selected="false" class="vc-box-tab offered-filter-btn" data-filter="completed">
                <span>Completed</span>
                <span class="vc-box-tab-badge" id="offered-completed-count">0</span>
              </button>
              <button type="button" role="tab" aria-selected="false" class="vc-box-tab offered-filter-btn" data-filter="cancelled">
                <span>Cancelled</span>
                <span class="vc-box-tab-badge" id="offered-cancelled-count">0</span>
              </button>
            </div>
          </div>
          <a href="#/offer-ride" class="btn btn-primary btn-sm" style="background: #55B4F0; border-color: #55B4F0; color: #fff; border-radius: 10px; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; padding: 8px 14px; text-decoration: none; display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0;">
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
        <div class="card text-center" style="max-width: 440px; margin: 2rem auto; padding: 1.75rem 1.5rem; display: flex; flex-direction: column; align-items: center; border-radius: 14px; border: 1px solid var(--border-subtle); background: var(--bg-card); box-shadow: 0 4px 16px -2px rgba(0, 0, 0, 0.04);">
          <div style="width: 40px; height: 40px; border-radius: 10px; background: rgba(85, 180, 240, 0.1); color: #55B4F0; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="17" r="4"></circle><circle cx="18" cy="17" r="4"></circle><path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path></svg>
          </div>
          <h3 style="font-size: 15px; font-weight: 600; margin: 0 0 6px; color: var(--text-main); font-family: Inter, sans-serif;">No Offered Rides Found</h3>
          <p style="color: var(--text-muted); font-size: 12.5px; max-width: 360px; margin: 0 auto 1.25rem; font-family: Inter, sans-serif; line-height: 1.5;">
            Heading to campus on your bike? Offer your spare seat to help peers and split fuel fares.
          </p>
          <a href="#/offer-ride" class="btn btn-primary btn-sm" style="background: #55B4F0; border-color: #55B4F0; color: #fff; border-radius: 8px; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; padding: 6px 16px; text-decoration: none;">Offer a Ride</a>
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
        if (!await modernConfirm("Are you sure you want to cancel this offered ride?", "Cancel Offered Ride")) return;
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
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      btn.scrollIntoView({ block: "nearest", inline: "nearest" });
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
        <div class="vc-box-tabs-wrap" style="margin-bottom: 20px;">
          <div class="vc-box-tabs booking-tabs-bar" role="tablist" aria-label="Booking requests status filter">
            <button type="button" role="tab" aria-selected="true" class="vc-box-tab booking-tab-btn active" data-tab="all">
              <span>All</span>
              <span class="vc-box-tab-badge" id="count-all">0</span>
            </button>
            <button type="button" role="tab" aria-selected="false" class="vc-box-tab booking-tab-btn" data-tab="pending">
              <span>Pending Review</span>
              <span class="vc-box-tab-badge" id="count-pending">0</span>
            </button>
            <button type="button" role="tab" aria-selected="false" class="vc-box-tab booking-tab-btn" data-tab="accepted">
              <span>Accepted &amp; Confirmed</span>
              <span class="vc-box-tab-badge" id="count-accepted">0</span>
            </button>
            <button type="button" role="tab" aria-selected="false" class="vc-box-tab booking-tab-btn" data-tab="completed">
              <span>Completed</span>
              <span class="vc-box-tab-badge" id="count-completed">0</span>
            </button>
          </div>
        </div>

        <!-- Requests Cards Container -->
        <div id="booking-requests-container">
          <div class="card text-center" style="max-width: 440px; margin: 2rem auto; padding: 1.75rem 1.5rem; display: flex; flex-direction: column; align-items: center; border-radius: 14px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-muted); font-size: 13px;">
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
      <div style="background: var(--bg-card, #ffffff); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 14px 16px; margin-bottom: 16px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <div style="width: 44px; height: 44px; border-radius: 50%; background: #55B4F0; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 16px; overflow: hidden; flex-shrink: 0;">
            ${renderPassengerAvatarContent(req.passenger)}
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
          <strong style="color: var(--text-main);">${req.pickup_point || "Campus Point"}</strong>
        </div>
        ${req.note ? `
          <div style="padding: 10px 12px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 8px;">
            <span style="color: var(--text-muted); font-size: 12px; display: block; margin-bottom: 2px;">Passenger Note:</span>
            <span style="font-style: italic; color: var(--text-main);">"${req.note}"</span>
          </div>
        ` : ""}
        <div style="display: flex; justify-content: space-between; padding: 8px 12px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 8px;">
          <span style="color: var(--text-muted);">Proposed Ride Rate:</span>
          <strong style="color: var(--text-main);">৳${req.proposed_fare_bdt ?? req.rideInfo?.contribution_bdt ?? 0} BDT</strong>
        </div>
        ${req.offered_fare_bdt && req.offered_fare_bdt > (req.proposed_fare_bdt ?? req.rideInfo?.contribution_bdt ?? 0) ? `
          <div style="display: flex; justify-content: space-between; padding: 8px 12px; background: rgba(22, 163, 106, 0.08); border: 1px solid rgba(22, 163, 106, 0.25); border-radius: 8px;">
            <span style="color: #16A36A; font-weight: 600;">Passenger Extra Offer:</span>
            <strong style="color: #16A36A;">৳${req.offered_fare_bdt} BDT</strong>
          </div>
        ` : ""}
        ${req.rider_counter_fare_bdt ? `
          <div style="display: flex; justify-content: space-between; padding: 8px 12px; background: rgba(217, 119, 6, 0.08); border: 1px solid rgba(217, 119, 6, 0.25); border-radius: 8px;">
            <span style="color: #D97706; font-weight: 600;">Your Counter-Offer:</span>
            <strong style="color: #D97706;">৳${req.rider_counter_fare_bdt} BDT</strong>
          </div>
        ` : ""}
        <div style="display: flex; justify-content: space-between; padding: 8px 12px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 8px;">
          <span style="color: var(--text-muted);">Trip Fare (Your 95% / 5% Platform):</span>
          <strong style="color: var(--text-main);">৳${req.payment_amount || req.rideInfo?.contribution_bdt || 0} (Rider: ৳${(Number(req.payment_amount || req.rideInfo?.contribution_bdt || 0) * 0.95).toFixed(2)})</strong>
        </div>
      </div>

      <!-- Fuel Fare-Sharing & Payment Dossier -->
      <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 14px 16px; margin-bottom: 16px; font-size: 13px; font-family: Inter, sans-serif;">
        <div style="font-weight: 700; color: var(--text-main); margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center;">
          <span>Fuel Fare-Sharing & Payment Dossier</span>
          ${req.payment_status === "paid" ? `
            <span style="color: #16A36A; font-weight: 600; font-size: 12px; display: inline-flex; align-items: center; gap: 4px;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
              ${req.payment_method === 'cash' ? 'Cash Received ✓' : 'Paid Online'}
            </span>
          ` : req.payment_status === "awaiting_cash_confirmation" ? `
            <span style="color: #D97706; font-weight: 600; font-size: 12px; display: inline-flex; align-items: center; gap: 4px;">
              <span style="width: 6px; height: 6px; border-radius: 50%; background: #D97706; display: inline-block;"></span>
              Awaiting Cash Confirmation
            </span>
          ` : `
            <span style="color: #EF4444; font-weight: 600; font-size: 12px;">Unpaid</span>
          `}
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
          <span style="color: var(--text-muted);">Payment Method:</span>
          <strong>${req.payment_method === 'cash' ? 'Physical Cash on Commute' : (req.payment_method || 'Pending Selection')}</strong>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span style="color: var(--text-muted);">Destination Arrival:</span>
          <strong>${req.destination_arrived ? 'Arrived at Destination ✓' : 'In Transit'}</strong>
        </div>
        ${req.cash_confirmed_at ? `
          <div style="margin-top: 8px; padding-top: 6px; border-top: 1px dashed var(--border-subtle); font-size: 11px; color: #16A36A;">
            Cash acknowledged & confirmed on ${new Date(req.cash_confirmed_at).toLocaleString()}
          </div>
        ` : ''}
      </div>

      <!-- Request Timeline Audit -->
      <div style="border-top: 1px solid var(--border-subtle); padding-top: 12px; margin-bottom: 20px; font-size: 12px; color: var(--text-muted); font-family: Inter, sans-serif;">
        <div style="font-weight: 600; color: var(--text-main); margin-bottom: 6px;">Lifecycle Audit Trail:</div>
        <div>• Requested: ${formattedCreated}</div>
        ${formattedStarted ? `<div>• Trip Started: ${formattedStarted}</div>` : ""}
        ${req.destination_arrived_at ? `<div>• Arrived at Destination: ${new Date(req.destination_arrived_at).toLocaleString()}</div>` : ""}
        ${formattedCompleted ? `<div>• Trip Completed: ${formattedCompleted}</div>` : ""}
        ${formattedCancelled ? `<div>• Cancelled: ${formattedCancelled} ${req.cancellation_reason ? `("${req.cancellation_reason}")` : ""}</div>` : ""}
      </div>

      <!-- Action Footer -->
      <div style="display: flex; justify-content: flex-end; gap: 8px; border-top: 1px solid var(--border-subtle); padding-top: 16px;">
        ${req.status === "pending" ? `
          <button class="btn btn-sm btn-primary modal-accept-btn" data-id="${req.id}" style="background: #16A36A; border-color: #16A36A; color: #fff; font-weight: 600; border-radius: 8px;">
            Accept Request
          </button>
          <button class="btn btn-sm btn-outline modal-negotiate-btn" data-id="${req.id}" data-proposed="${req.proposed_fare_bdt ?? req.rideInfo?.contribution_bdt ?? 50}" data-current="${req.payment_amount || req.rideInfo?.contribution_bdt || 50}" style="color: #0284C7; border-color: #0284C7; font-weight: 600; border-radius: 8px;">
            Negotiate Fare
          </button>
          <button class="btn btn-sm btn-outline modal-decline-btn" data-id="${req.id}" style="color: #EF4444; border-color: #EF4444; font-weight: 600; border-radius: 8px;">
            Decline
          </button>
        ` : (req.status === "started" || req.status === "confirmed") ? `
          ${!req.destination_arrived ? `
            <button class="btn btn-sm btn-outline modal-arrive-btn" data-id="${req.id}" style="color: #0284C7; border-color: #0284C7; font-weight: 600; border-radius: 8px; padding: 6px 14px;">
              Arrived at Destination
            </button>
          ` : `
            ${req.payment_method === "cash" && req.payment_status !== "paid" ? `
              <button class="btn btn-sm btn-primary modal-cash-received-btn" data-id="${req.id}" data-amount="${req.payment_amount || req.rideInfo?.contribution_bdt || 0}" data-passenger="${req.passenger?.full_name || 'Passenger'}" style="background: #16A36A; border-color: #16A36A; color: #fff; font-weight: 700; border-radius: 8px; padding: 7px 18px; box-shadow: 0 2px 8px rgba(22, 163, 106, 0.25);">
                Cash Received & Complete Trip
              </button>
            ` : `
              <button class="btn btn-sm btn-primary modal-complete-trip-btn" data-id="${req.id}" style="background: #16A36A; border-color: #16A36A; color: #fff; font-weight: 600; border-radius: 8px; padding: 6px 14px;">
                Complete Trip
              </button>
            `}
          `}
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
      if (!await modernConfirm(`Are you sure you want to ACCEPT the booking request from ${req.passenger?.full_name || "this student"}?`, "Accept Booking?")) return;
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

    modalContentEl.querySelector(".modal-negotiate-btn")?.addEventListener("click", async () => {
      const proposed = parseInt(req.proposed_fare_bdt ?? req.rideInfo?.contribution_bdt ?? 50, 10);
      const current = parseInt(req.payment_amount || proposed, 10);
      const suggested = String(Math.max(proposed, current) + 10);
      const rawInput = await modernPrompt(
        `Proposed ride rate is ৳${proposed}. Enter the fare (BDT) you want to ask from ${req.passenger?.full_name || "the passenger"}:`,
        suggested,
        "Negotiate Fare"
      );
      if (!rawInput) return;
      const counterFare = parseInt(rawInput, 10);
      if (isNaN(counterFare) || counterFare < 50) {
        showToast("Please enter a valid fare of at least ৳50.", "error");
        return;
      }
      const noteInput = (await modernPrompt("Optional short note to passenger:", "", "Fare Note")) || "";
      try {
        const r = await fetchWithAuth(`/api/v1/ride-requests/${req.id}/counter-offer`, {
          method: "POST",
          body: JSON.stringify({ counter_fare_bdt: counterFare, note: noteInput.trim() || null }),
        });
        if (r.ok) {
          showToast(`Counter-offer of ৳${counterFare} sent to passenger!`, "success");
          closeDetailsModal();
          loadRequests();
        } else {
          const err = await r.json().catch(() => ({}));
          showToast(err.detail || "Could not send counter-offer", "error");
        }
      } catch (e) {
        showToast("Network error. Please try again.", "error");
      }
    });

    modalContentEl.querySelector(".modal-decline-btn")?.addEventListener("click", async () => {
      if (!await modernConfirm(`Are you sure you want to DECLINE the booking request from ${req.passenger?.full_name || "this student"}?`, "Decline Booking")) return;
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

    modalContentEl.querySelector(".modal-arrive-btn")?.addEventListener("click", async () => {
      try {
        const r = await fetchWithAuth(`/api/v1/ride-requests/${req.id}/arrive`, { method: "POST" });
        if (r.ok) {
          showToast("Destination arrival confirmed! Passenger notified.", "success");
          closeDetailsModal();
          loadRequests();
        } else {
          const err = await r.json().catch(() => ({}));
          showToast(err.detail || "Error confirming arrival", "error");
        }
      } catch (e) {
        showToast("Network error. Please try again.", "error");
      }
    });

    modalContentEl.querySelector(".modal-cash-received-btn")?.addEventListener("click", async () => {
      const fuelAmt = req.payment_amount || req.rideInfo?.contribution_bdt || 0;
      const passName = req.passenger?.full_name || "Passenger";
      if (!await modernConfirm(`Confirm that you have received ৳${fuelAmt} physical cash from ${passName}?\n\nPressing Confirm confirms cash receipt and marks the trip completed.`, "Confirm Cash Payment")) return;
      try {
        const r = await fetchWithAuth(`/api/v1/ride-requests/${req.id}/cash-received`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirm_arrival: true })
        });
        if (r.ok) {
          showToast("Cash received! Payment confirmed & trip completed.", "success");
          closeDetailsModal();
          window.location.hash = "#/payment-collected";
        } else {
          const err = await r.json().catch(() => ({}));
          showToast(err.detail || "Error confirming cash payment", "error");
        }
      } catch (e) {
        showToast("Network error. Please try again.", "error");
      }
    });

    modalContentEl.querySelector(".modal-complete-trip-btn")?.addEventListener("click", async () => {
      if (!await modernConfirm("Complete this trip now?", "Complete Trip")) return;
      try {
        const r = await fetchWithAuth(`/api/v1/ride-requests/${req.id}/complete`, { method: "POST" });
        if (r.ok) {
          showToast("Trip completed successfully!", "success");
          closeDetailsModal();
          loadRequests();
        } else {
          const err = await r.json().catch(() => ({}));
          showToast(err.detail || "Error completing trip", "error");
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

      container.innerHTML = `
        <div class="card text-center" style="max-width: 440px; margin: 2rem auto; padding: 1.75rem 1.5rem; display: flex; flex-direction: column; align-items: center; border-radius: 14px; border: 1px solid var(--border-subtle); background: var(--bg-card); box-shadow: 0 4px 16px -2px rgba(0, 0, 0, 0.04);">
          <div style="width: 40px; height: 40px; border-radius: 10px; background: rgba(85, 180, 240, 0.1); color: #55B4F0; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
          </div>
          <h3 style="font-size: 15px; font-weight: 600; margin: 0; color: var(--text-main); font-family: Inter, sans-serif;">${tabLabels[currentTab] || "No Requests Found"}</h3>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="vc-timeline-list">
        ${filtered.map(req => {
          const fuelAmt = req.payment_amount || req.rideInfo?.contribution_bdt || 0;
          const paymentBadgeHtml = req.payment_method === 'cash' ? (
            req.payment_status === 'paid'
              ? `<span style="font-size: 12px; font-weight: 700; color: var(--text-main, #0f172a);"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" style="margin-right:3px;vertical-align:-1px;"><polyline points="20 6 9 17 4 12"></polyline></svg>Cash Received</span>`
              : `<span style="font-size: 11.5px; font-weight: 600; color: #D97706; background: rgba(217, 119, 6, 0.08); padding: 2px 8px; border-radius: 6px; border: 1px solid rgba(217, 119, 6, 0.2);"><span style="width: 5px; height: 5px; border-radius: 50%; background: #D97706; display: inline-block; margin-right: 4px;"></span>Awaiting Cash Confirmation</span>`
          ) : req.payment_status === 'paid' ? (
            `<span style="font-size: 12px; font-weight: 700; color: var(--text-main, #0f172a);">Paid Online</span>`
          ) : '';
          const proposedAmt = req.proposed_fare_bdt ?? req.rideInfo?.contribution_bdt ?? 0;
          const cardHtml = `
          <div class="card" style="padding: 18px 22px; border: 1px solid var(--border-subtle); background: var(--bg-card); border-radius: 12px; display: flex; flex-direction: row; justify-content: space-between; align-items: center; gap: 1.25rem; text-align: left; flex-wrap: wrap;">
            ${renderRequestSummaryBlock({
              req,
              origin: req.rideInfo?.origin,
              destination: req.rideInfo?.destination,
              departureTime: req.rideInfo?.departure_time,
              proposedAmt,
              offeredAmt: req.offered_fare_bdt,
              counterAmt: req.rider_counter_fare_bdt,
              netBaseAmt: fuelAmt,
              extraBadgesHtml: paymentBadgeHtml,
              defaultName: "Student Peer",
            })}

            <div style="display: flex; gap: 0.5rem; align-items: center; flex-shrink: 0; flex-wrap: wrap;">
              ${req.status === "pending" ? `
                <button class="btn btn-sm btn-primary accept-req-action" data-id="${req.id}" style="background: #16A36A; border-color: #16A36A; color: #fff; font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; font-size: 13px; padding: 6px 14px;">
                  Accept${fuelAmt ? ` (৳${fuelAmt})` : ""}
                </button>
                <button class="btn btn-sm btn-outline negotiate-req-action" data-id="${req.id}" data-proposed="${req.proposed_fare_bdt ?? req.rideInfo?.contribution_bdt ?? 50}" data-current="${fuelAmt || 50}" style="color: #0284C7; border-color: #0284C7; font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; font-size: 13px; padding: 6px 14px;">
                  Negotiate Fare
                </button>
                <button class="btn btn-sm btn-outline decline-req-action" data-id="${req.id}" style="color: #EF4444; border-color: #EF4444; font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; font-size: 13px; padding: 6px 14px;">
                  Decline
                </button>
              ` : req.status === "accepted" ? `
                <span style="color: #0284C7; font-weight: 600; font-size: 12px; font-family: Inter, sans-serif; margin-right: 4px;">
                  Awaiting Passenger Confirmation
                </span>
              ` : req.status === "confirmed" ? `
                <button class="btn btn-sm btn-primary start-req-action" data-id="${req.id}" style="background: #0284C7; border-color: #0284C7; color: #fff; font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; font-size: 13px; padding: 6px 14px;">
                  Start Trip
                </button>
              ` : (req.status === "started" || req.status === "in_progress" || req.status === "active") ? `
                ${!req.destination_arrived ? `
                  <button class="btn btn-sm btn-outline arrive-req-action" data-id="${req.id}" style="color: #0284C7; border-color: #0284C7; font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; font-size: 13px; padding: 6px 14px;">
                    Arrived at Destination
                  </button>
                ` : `
                  ${req.payment_method === "cash" && req.payment_status !== "paid" ? `
                    <button class="btn btn-sm btn-primary cash-received-action" data-id="${req.id}" data-amount="${fuelAmt}" data-passenger="${req.passenger?.full_name || 'Passenger'}" style="background: #16A36A; border-color: #16A36A; color: #fff; font-weight: 700; font-family: Inter, sans-serif; border-radius: 8px; font-size: 13px; padding: 6px 16px; box-shadow: 0 2px 8px rgba(22, 163, 106, 0.25);">
                      Cash Received
                    </button>
                  ` : `
                    <button class="btn btn-sm btn-primary complete-req-action" data-id="${req.id}" style="background: #16A36A; border-color: #16A36A; color: #fff; font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; font-size: 13px; padding: 6px 14px;">
                      Complete Trip
                    </button>
                  `}
                `}
              ` : req.status === "completed" ? `
                <span style="color: #16A36A; font-weight: 600; font-size: 12px; font-family: Inter, sans-serif; margin-right: 4px;">
                  ${req.payment_method === 'cash' ? 'Cash Received ✓' : 'Trip Completed ✓'}
                </span>
              ` : ''}
              <button class="btn btn-sm btn-outline view-req-details" data-id="${req.id}" style="font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; font-size: 13px; padding: 6px 14px;">
                ${req.status === "completed" ? "View Completed Trip" : "View Details"}
              </button>
            </div>
          </div>
        `;
          return renderTimelineRow(req.rideInfo?.departure_time || req.created_at, req.status, cardHtml);
        }).join("")}
      </div>
    `;

    // Attach card event listeners
    container.querySelectorAll(".accept-req-action").forEach(btn => {
      btn.addEventListener("click", async () => {
        const reqId = btn.getAttribute("data-id");
        const req = allRequests.find(r => String(r.id) === String(reqId));
        if (!await modernConfirm(`Are you sure you want to ACCEPT the booking request from ${req?.passenger?.full_name || "this student"}?`, "Accept Booking?")) return;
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

    container.querySelectorAll(".negotiate-req-action").forEach(btn => {
      btn.addEventListener("click", async () => {
        const reqId = btn.getAttribute("data-id");
        const req = allRequests.find(r => String(r.id) === String(reqId));
        const proposed = parseInt(btn.getAttribute("data-proposed") || "50", 10);
        const current = parseInt(btn.getAttribute("data-current") || String(proposed), 10);
        const suggested = String(Math.max(proposed, current) + 10);
        const rawInput = await modernPrompt(
          `Proposed rate is ৳${proposed}. Enter the fare (BDT) to request from ${req?.passenger?.full_name || "this student"}:`,
          suggested,
          "Negotiate Fare"
        );
        if (!rawInput) return;
        const counterFare = parseInt(rawInput, 10);
        if (isNaN(counterFare) || counterFare < 50) {
          showToast("Please enter a valid fare of at least ৳50.", "error");
          return;
        }
        const noteInput = (await modernPrompt("Optional reason/note to passenger:", "", "Fare Note")) || "";
        try {
          const r = await fetchWithAuth(`/api/v1/ride-requests/${reqId}/counter-offer`, {
            method: "POST",
            body: JSON.stringify({ counter_fare_bdt: counterFare, note: noteInput.trim() || null }),
          });
          if (r.ok) {
            showToast(`Counter-offer of ৳${counterFare} sent to passenger!`, "success");
            loadRequests();
          } else {
            const err = await r.json().catch(() => ({}));
            showToast(err.detail || "Could not send counter-offer.", "error");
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
        if (!await modernConfirm(`Are you sure you want to DECLINE the booking request from ${req?.passenger?.full_name || "this student"}?`, "Decline Booking")) return;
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

    container.querySelectorAll(".start-req-action").forEach(btn => {
      btn.addEventListener("click", async () => {
        const reqId = btn.getAttribute("data-id");
        const req = allRequests.find(r => String(r.id) === String(reqId));
        if (!await confirmStartTripIfEarly(req?.rideInfo?.departure_time)) return;
        try {
          const r = await fetchWithAuth(`/api/v1/ride-requests/${reqId}/start`, { method: "POST" });
          if (r.ok) {
            showToast("Trip started! Opening live map...", "success");
            window.dispatchEvent(new CustomEvent("varsitychaka:trip-started"));
            window.location.hash = "#/live-map";
          } else {
            const err = await r.json().catch(() => ({}));
            showToast(err.detail || "Error starting trip", "error");
          }
        } catch (e) {
          showToast("Network error. Please try again.", "error");
        }
      });
    });

    container.querySelectorAll(".arrive-req-action").forEach(btn => {
      btn.addEventListener("click", async () => {
        const reqId = btn.getAttribute("data-id");
        try {
          const r = await fetchWithAuth(`/api/v1/ride-requests/${reqId}/arrive`, { method: "POST" });
          if (r.ok) {
            showToast("Destination arrival confirmed! Passenger notified.", "success");
            loadRequests();
          } else {
            const err = await r.json().catch(() => ({}));
            showToast(err.detail || "Error confirming arrival", "error");
          }
        } catch (e) {
          showToast("Network error. Please try again.", "error");
        }
      });
    });

    container.querySelectorAll(".cash-received-action").forEach(btn => {
      btn.addEventListener("click", async () => {
        const reqId = btn.getAttribute("data-id");
        const amount = btn.getAttribute("data-amount");
        const passenger = btn.getAttribute("data-passenger");
        if (!await modernConfirm(`Confirm that you have received ৳${amount} physical cash from ${passenger}?\n\nPressing Confirm will confirm cash payment and mark the trip as Completed.`, "Confirm Cash Payment")) return;
        try {
          const r = await fetchWithAuth(`/api/v1/ride-requests/${reqId}/cash-received`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ confirm_arrival: true })
          });
          if (r.ok) {
            showToast("Cash received! Payment confirmed & trip completed.", "success");
            window.location.hash = "#/payment-collected";
          } else {
            const err = await r.json().catch(() => ({}));
            showToast(err.detail || "Error confirming cash payment", "error");
          }
        } catch (e) {
          showToast("Network error. Please try again.", "error");
        }
      });
    });

    container.querySelectorAll(".complete-req-action").forEach(btn => {
      btn.addEventListener("click", async () => {
        const reqId = btn.getAttribute("data-id");
        if (!await modernConfirm("Complete this trip now?", "Complete Trip")) return;
        try {
          const r = await fetchWithAuth(`/api/v1/ride-requests/${reqId}/complete`, { method: "POST" });
          if (r.ok) {
            showToast("Trip completed successfully!", "success");
            loadRequests();
          } else {
            const err = await r.json().catch(() => ({}));
            showToast(err.detail || "Error completing trip", "error");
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
      const isSelected = tab === currentTab;
      btn.classList.toggle("active", isSelected);
      btn.setAttribute("aria-selected", isSelected ? "true" : "false");
      if (isSelected) {
        btn.scrollIntoView({ block: "nearest", inline: "nearest" });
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

        const isActionableStatus = (s) => ["pending", "accepted", "confirmed", "started", "in_progress", "active"].includes(String(s || "").toLowerCase());
        requests.sort((a, b) => {
          const pa = isActionableStatus(a.status) ? 0 : 1;
          const pb = isActionableStatus(b.status) ? 0 : 1;
          if (pa !== pb) return pa - pb;
          const da = new Date(a.created_at || a.rideInfo?.departure_time || 0).getTime() || 0;
          const db = new Date(b.created_at || b.rideInfo?.departure_time || 0).getTime() || 0;
          if (db !== da) return db - da;
          return (b.id || 0) - (a.id || 0);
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
            const confirmedReq = (ride.requests || []).find(rq => rq.status === 'confirmed');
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

                <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
                  <button
                    type="button"
                    class="btn btn-sm btn-primary upcoming-start-trip-btn"
                    data-ride-id="${ride.id}"
                    data-req-id="${confirmedReq ? confirmedReq.id : ''}"
                    data-departure="${ride.departure_time || ''}"
                    style="background: #16A36A; border-color: #16A36A; color: #fff; border-radius: 8px; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; padding: 6px 14px;"
                  >
                    Start Trip
                  </button>
                  <a href="#/rides/${ride.id}" class="btn btn-sm btn-primary" style="background: #55B4F0; border-color: #55B4F0; color: #fff; border-radius: 8px; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; padding: 6px 14px;">
                    View Ride
                  </a>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;

      container.querySelectorAll(".upcoming-start-trip-btn").forEach(btn => {
        btn.addEventListener("click", async () => {
          const rideId = btn.getAttribute("data-ride-id");
          const reqId = btn.getAttribute("data-req-id");
          const depTime = btn.getAttribute("data-departure");
          if (!await confirmStartTripIfEarly(depTime)) return;
          const endpoint = reqId
            ? `/api/v1/ride-requests/${reqId}/start`
            : `/api/v1/rides/${rideId}/start`;
          try {
            const r = await fetchWithAuth(endpoint, { method: "POST" });
            if (r.ok) {
              showToast("Trip started! Opening live map...", "success");
              window.dispatchEvent(new CustomEvent("varsitychaka:trip-started"));
              window.location.hash = "#/live-map";
            } else {
              const err = await r.json().catch(() => ({}));
              showToast(err.detail || "Error starting trip", "error");
            }
          } catch (e) {
            showToast("Network error. Please try again.", "error");
          }
        });
      });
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
            <h3 style="font-size: 15px; font-weight: 600; margin: 0 0 1rem; color: var(--text-main); font-family: Inter, sans-serif;">No Live Trips Currently in Progress</h3>
            <a href="#/my-offered-rides" class="btn btn-outline btn-sm" style="display: inline-flex; width: auto; align-self: center; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; padding: 7px 18px;">View Offered Rides</a>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 0.85rem;">
          ${active.map(ride => {
            const reqs = Array.isArray(ride.requests) ? ride.requests : [];
            const paidReq = reqs.find(rq => ["started", "confirmed", "accepted"].includes(rq.status) && rq.payment_status === "paid");
            const cashReq = reqs.find(rq => ["started", "confirmed", "accepted"].includes(rq.status) && rq.payment_status === "awaiting_cash_confirmation");
            const cashReqId = cashReq ? cashReq.id : "";
            const payBadge = paidReq
              ? `<span style="font-size: 11px; font-weight: 700; color: #16a34a; background: rgba(22, 163, 74, 0.12); padding: 2px 8px; border-radius: 6px;">Paid ৳${paidReq.payment_amount || ride.contribution_bdt}</span>`
              : cashReq
              ? `<span style="font-size: 11px; font-weight: 700; color: #d97706; background: rgba(245, 158, 11, 0.14); padding: 2px 8px; border-radius: 6px;">Cash Selected (৳${cashReq.payment_amount || ride.contribution_bdt})</span>`
              : "";
            return `
            <div class="card" style="padding: 1.25rem 1.5rem; border: 1px solid var(--border-subtle); border-radius: 12px; background: var(--bg-card);">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem; margin-bottom: 0.85rem;">
                <div>
                  <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem; flex-wrap: wrap;">
                    <span style="font-size: 12px; color: #55B4F0; font-weight: 600; font-family: Inter, sans-serif;">${ride.corridor}</span>
                    <span>•</span>
                    ${getStatusBadge(ride.status)}
                    ${payBadge}
                  </div>
                  <h4 style="font-size: 16px; font-weight: 600; color: var(--text-main); margin: 0 0 0.25rem; font-family: Inter, sans-serif;">
                    ${ride.origin} &rarr; ${ride.destination}
                  </h4>
                  <div style="font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif;">
                    Fuel Split: <strong style="color: var(--text-main);">৳${ride.contribution_bdt}</strong> • Available Seats: <strong>${ride.available_seats}</strong>
                  </div>
                </div>

                <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                  <button class="btn btn-sm btn-primary live-complete-trip-btn" data-id="${ride.id}" data-cash-req-id="${cashReqId}" style="background: #16A36A; border: 1px solid #16A36A; color: #fff; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; padding: 6px 14px;">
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
                  <strong>Passenger Requests:</strong> ${reqs.length} registered
                </div>
                <div>
                  <strong>Safety Check:</strong> Extra Helmet Verified
                </div>
              </div>
            </div>
          `;
          }).join("")}
        </div>
      `;

      container.querySelectorAll(".live-complete-trip-btn").forEach(btn => {
        btn.addEventListener("click", async () => {
          const rideId = btn.getAttribute("data-id");
          const cashReqId = btn.getAttribute("data-cash-req-id");
          if (!await modernConfirm("Confirm completion of this trip?", "Complete Trip")) return;
          try {
            let cashConfirmed = false;
            if (cashReqId) {
              await fetchWithAuth(`/api/v1/ride-requests/${cashReqId}/arrive`, { method: "POST" }).catch(() => {});
              const cashRes = await fetchWithAuth(`/api/v1/ride-requests/${cashReqId}/cash-received`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ confirm_arrival: true }),
              }).catch(() => null);
              cashConfirmed = Boolean(cashRes && cashRes.ok);
            }
            if (cashConfirmed) {
              clearSimulationRun();
              showToast("Cash received! Payment confirmed & trip completed.", "success");
              window.location.hash = "#/payment-collected";
              return;
            }
            const r = await fetchWithAuth(`/api/v1/rides/${rideId}/complete`, { method: "PUT" });
            if (r.ok) {
              clearSimulationRun();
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
        <div class="vc-timeline-list">
          ${past.map(ride => renderTimelineRow(ride.departure_time || ride.created_at, ride.status, `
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
          `)).join("")}
        </div>
      `;
    }
  } catch (e) {
    container.innerHTML = `<div class="card text-center" style="padding: 2rem; color: var(--danger); font-family: Inter, sans-serif;">Error loading history.</div>`;
  }
}
