import { getUser, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";
import { LiveRideMap } from "../components/LiveRideMap.js";

function getStatusBadge(status) {
  switch (status) {
    case "pending":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #D97706; font-family: Inter, sans-serif;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #D97706; display: inline-block;"></span>${t("myrides_status_pending")}</span>`;
    case "accepted":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #0284C7; font-family: Inter, sans-serif;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #0284C7; display: inline-block;"></span>${t("myrides_status_accepted")}</span>`;
    case "confirmed":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #16A34A; font-family: Inter, sans-serif;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #16A34A; display: inline-block;"></span>${t("myrides_status_confirmed")}</span>`;
    case "started":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #0284C7; font-family: Inter, sans-serif;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #0284C7; display: inline-block;"></span>${t("myrides_status_started")}</span>`;
    case "completed":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #16A34A; font-family: Inter, sans-serif;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>Complete</span>`;
    case "declined":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #DC2626; font-family: Inter, sans-serif;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #DC2626; display: inline-block;"></span>${t("myrides_status_declined")}</span>`;
    case "cancelled":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #DC2626; font-family: Inter, sans-serif;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #DC2626; display: inline-block;"></span>${t("myrides_status_cancelled")}</span>`;
    default:
      return `<span style="font-weight: 600; font-size: 12px; color: var(--text-muted); font-family: Inter, sans-serif;">${(status || "").toUpperCase()}</span>`;
  }
}

/**
 * Phase 4 & Phase 7: My Rides Dashboard (Offered & Requested Rides)
 */
export function renderMyRidesPage() {
  if (!isAuthenticated()) {
    return `
      <section class="section text-center" style="padding: 5rem 1rem;">
        <div class="container" style="max-width: 500px;">
          <h2>${t("auth_required_title")}</h2>
          <p style="margin: 1rem 0 1.5rem;">${t("auth_required_desc")}</p>
          <a href="#/login" class="btn btn-primary">${t("nav_login")}</a>
        </div>
      </section>
    `;
  }

  return `
    <div class="my-rides-page" style="padding: 3rem 0 5rem;">
      <div class="container" style="max-width: 1040px;">
        
        <!-- Header Banner -->
        <div class="card" style="padding: 2.25rem 2.5rem; margin-bottom: 2rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1.5rem;">
          <div>
            <h1 style="font-size: 1.85rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("myrides_page_title")}
            </h1>
            <p style="color: var(--text-light); font-size: 0.92rem; margin: 0;">
              ${t("myrides_page_desc")}
            </p>
          </div>

          <div style="display: flex; gap: 0.75rem;">
            <a href="#/find-ride" class="btn btn-outline btn-sm">${t("dash_btn_find_ride")}</a>
            <a href="#/offer-ride" class="btn btn-primary btn-sm">${t("dash_btn_offer_ride")}</a>
          </div>
        </div>

        <div id="myrides-alert" style="display: none; padding: 1rem 1.25rem; border-radius: 8px; margin-bottom: 1.5rem; font-size: 0.92rem;"></div>

        <!-- Tabs Navigation -->
        <div class="tabs-nav" style="display: flex; gap: 0.5rem; border-bottom: 2px solid var(--border-subtle); margin-bottom: 2rem; overflow-x: auto; scrollbar-width: none; -ms-overflow-style: none; white-space: nowrap;">
          <button id="tab-offered-btn" class="tab-btn active" style="padding: 0.75rem 1.5rem; font-weight: 700; font-size: 0.95rem; border: none; background: none; cursor: pointer; color: var(--primary); border-bottom: 3px solid var(--primary); margin-bottom: -2px;">
            ${t("myrides_tab_offered")} (<span id="offered-count">0</span>)
          </button>
          <button id="tab-requested-btn" class="tab-btn" style="padding: 0.75rem 1.5rem; font-weight: 600; font-size: 0.95rem; border: none; background: none; cursor: pointer; color: var(--text-light); border-bottom: 3px solid transparent; margin-bottom: -2px;">
            ${t("myrides_tab_requested")} (<span id="requested-count">0</span>)
          </button>
        </div>

        <!-- Tab 1: Offered Rides (Rider) -->
        <div id="tab-offered-content">
          <div style="text-align: center; padding: 3rem; color: var(--text-light);">
            <div class="spinner" style="margin: 0 auto 1rem;"></div>
            <p>${t("myrides_loading")}</p>
          </div>
        </div>

        <!-- Tab 2: Requested Rides (Passenger) -->
        <div id="tab-requested-content" style="display: none;">
          <div style="text-align: center; padding: 3rem; color: var(--text-light);">
            <div class="spinner" style="margin: 0 auto 1rem;"></div>
            <p>${t("myrides_loading")}</p>
          </div>
        </div>

      </div>
    </div>

    <!-- Review & Rating Modal -->
    <div id="review-modal" style="display: none; position: fixed; inset: 0; background: rgba(0, 0, 0, 0.65); z-index: 1000; align-items: center; justify-content: center; padding: 1rem;">
      <div class="card" style="width: 100%; max-width: 480px; padding: 2.25rem; box-shadow: var(--shadow-2xl);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
          <h2 style="font-size: 1.25rem; font-weight: 700; color: var(--text-main); margin: 0;">
            ${t("myrides_modal_review_title")}
          </h2>
          <button id="review-modal-close" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; color: var(--text-light);">&times;</button>
        </div>

        <form id="review-submit-form">
          <input type="hidden" id="rev-ride-id">
          <input type="hidden" id="rev-reviewee-id">

          <div style="margin-bottom: 1.5rem; text-align: center;">
            <label class="form-label" style="display: block; margin-bottom: 0.5rem;">${t("myrides_lbl_star_rating")}</label>
            <div style="font-size: 2rem; cursor: pointer; display: flex; justify-content: center; gap: 0.5rem;" id="star-rating-group">
              <span class="star-rating-item" data-value="1" style="display: inline-flex; align-items: center; color: #ca8a04;"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></span>
              <span class="star-rating-item" data-value="2" style="display: inline-flex; align-items: center; color: #ca8a04;"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></span>
              <span class="star-rating-item" data-value="3" style="display: inline-flex; align-items: center; color: #ca8a04;"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></span>
              <span class="star-rating-item" data-value="4" style="display: inline-flex; align-items: center; color: #ca8a04;"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></span>
              <span class="star-rating-item" data-value="5" style="display: inline-flex; align-items: center; color: #ca8a04;"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></span>
            </div>
            <input type="hidden" id="rev-rating-value" value="5">
          </div>

          <div style="margin-bottom: 1.5rem;">
            <label class="form-label">${t("myrides_lbl_feedback_comment")}</label>
            <textarea id="rev-comment" class="form-input" rows="3" placeholder="${t("myrides_placeholder_review")}"></textarea>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 0.75rem;">
            <button type="button" id="review-modal-cancel" class="btn btn-outline">${t("btn_cancel")}</button>
            <button type="submit" id="review-submit-btn" class="btn btn-primary">${t("myrides_btn_submit_review")}</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

export function initMyRidesEvents() {
  if (!isAuthenticated()) return;

  const tabOfferedBtn = document.getElementById("tab-offered-btn");
  const tabRequestedBtn = document.getElementById("tab-requested-btn");
  const tabOfferedContent = document.getElementById("tab-offered-content");
  const tabRequestedContent = document.getElementById("tab-requested-content");
  const alertBox = document.getElementById("myrides-alert");

  const activeMapInstances = {};
  let activeBroadcasterId = null;
  let activeWatchId = null;

  const showAlert = (msg, isErr = false) => {
    if (!alertBox) return;
    alertBox.style.display = "block";
    alertBox.style.background = isErr ? "rgba(239, 68, 68, 0.15)" : "rgba(22, 163, 74, 0.15)";
    alertBox.style.color = isErr ? "#ef4444" : "#16a34a";
    alertBox.textContent = msg;
    window.scrollTo({ top: 100, behavior: "smooth" });
  };

  // Switch tabs
  tabOfferedBtn?.addEventListener("click", () => {
    tabOfferedBtn.classList.add("active");
    tabOfferedBtn.style.color = "var(--primary)";
    tabOfferedBtn.style.borderBottom = "3px solid var(--primary)";
    tabRequestedBtn.classList.remove("active");
    tabRequestedBtn.style.color = "var(--text-light)";
    tabRequestedBtn.style.borderBottom = "3px solid transparent";
    tabOfferedContent.style.display = "block";
    tabRequestedContent.style.display = "none";
  });

  tabRequestedBtn?.addEventListener("click", () => {
    tabRequestedBtn.classList.add("active");
    tabRequestedBtn.style.color = "var(--primary)";
    tabRequestedBtn.style.borderBottom = "3px solid var(--primary)";
    tabOfferedBtn.classList.remove("active");
    tabOfferedBtn.style.color = "var(--text-light)";
    tabOfferedBtn.style.borderBottom = "3px solid transparent";
    tabOfferedContent.style.display = "none";
    tabRequestedContent.style.display = "block";
  });

  // Load Data
  const loadDashboard = async () => {
    try {
      const res = await fetchWithAuth("/api/v1/my-rides");
      const data = await res.json();
      if (!res.ok) throw new Error();

      const offeredRides = data.offered_rides || [];
      const requestedRides = data.passenger_requests || [];

      document.getElementById("offered-count").textContent = offeredRides.length;
      document.getElementById("requested-count").textContent = requestedRides.length;

      // 1. Render Offered Rides (As Rider)
      if (offeredRides.length === 0) {
        tabOfferedContent.innerHTML = `
          <div class="card" style="padding: 3rem 1.5rem; text-align: center;">
            
            <h3 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 0.5rem;">${t("myrides_no_offered_title")}</h3>
            <p style="color: var(--text-light); max-width: 450px; margin: 0 auto 1.5rem;">${t("myrides_no_offered_desc")}</p>
            <a href="#/offer-ride" class="btn btn-primary">${t("dash_btn_offer_ride")}</a>
          </div>
        `;
      } else {
        tabOfferedContent.innerHTML = `
          <div style="display: flex; flex-direction: column; gap: 1.75rem;">
            ${offeredRides.map(ride => `
              <div class="card" style="padding: 2rem; border: 1px solid var(--border-subtle);">
                
                <!-- Ride Header -->
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.75rem;">
                  <div>
                    <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
                      <span class="meta-tag">${ride.corridor}</span>
                      ${getStatusBadge(ride.status)}
                    </div>
                    <h3 style="font-size: 1.25rem; font-weight: 700; color: var(--text-main); margin: 0 0 0.25rem;">
                      ${ride.origin} &rarr; ${ride.destination}
                    </h3>
                    <div style="font-size: 0.85rem; color: var(--text-light);">
                      ${new Date(ride.departure_time).toLocaleDateString()} at ${new Date(ride.departure_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • Contribution: <strong>৳${ride.contribution_bdt}</strong> • Available Seats: <strong>${ride.available_seats}</strong>
                    </div>
                  </div>

                  <!-- Rider Lifecycle Actions for Ride -->
                  <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                    <button class="btn btn-sm btn-outline toggle-rider-map-btn" data-id="${ride.id}" data-origin="${ride.origin}" data-dest="${ride.destination}">
                      Map
                    </button>
                    ${
                      ride.status === 'in_progress'
                        ? `
                          <button class="btn btn-sm btn-primary rider-gps-btn" data-id="${ride.id}" style="background: linear-gradient(135deg, #2563eb, #1d4ed8); border:none; color:white;">
                            Broadcast GPS
                          </button>
                        `
                        : ''
                    }
                    ${
                      ride.status === 'active' || ride.status === 'booked' || ride.status === 'in_progress'
                        ? `
                          <button class="btn btn-sm btn-outline mark-completed-btn" data-id="${ride.id}">
                            ${t("myrides_btn_complete")}
                          </button>
                          <button class="btn btn-sm cancel-ride-btn" data-id="${ride.id}" style="color: var(--danger); border: 1px solid var(--border-subtle);">
                            ${t("myrides_btn_cancel_ride")}
                          </button>
                        `
                        : ''
                    }
                  </div>
                </div>

                <div id="rider-map-wrap-${ride.id}" style="display: none; margin-bottom: 1.25rem; width: 100%; height: 260px; border-radius: 8px; overflow: hidden; border: 1px solid var(--border-subtle); position: relative; z-index: 1;"></div>

                <!-- Incoming Passenger Booking Requests Section -->
                <div style="background: var(--bg-surface); padding: 1.25rem; border-radius: 8px; border: 1px solid var(--border-subtle);">
                  <div style="font-size: 0.88rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.75rem; display: flex; align-items: center; gap: 0.5rem;">
                     ${t("myrides_passenger_requests_title")} (${(ride.requests || []).length})
                  </div>

                  ${
                    (!ride.requests || ride.requests.length === 0)
                      ? `<p style="font-size: 0.82rem; color: var(--text-light); margin: 0;">${t("myrides_no_passenger_requests_yet")}</p>`
                      : `
                        <div style="display: flex; flex-direction: column; gap: 0.75rem;">
                          ${ride.requests.map(req => `
                            <div style="padding: 0.85rem 1rem; background: var(--card-bg); border-radius: 6px; border: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;">
                              <div>
                                <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                                  <span style="font-weight: 700; font-size: 0.92rem; color: var(--text-main);">
                                    ${req.passenger?.full_name || "Student Commuter"}
                                  </span>
                                  ${getStatusBadge(req.status)}
                                </div>
                                <div style="font-size: 0.8rem; color: var(--text-light); margin-top: 0.2rem;">
                                  <strong>Pickup:</strong> ${req.pickup_point} ${req.note ? `• "${req.note}"` : ''}
                                </div>
                                ${req.passenger?.phone ? `<div style="font-size: 0.8rem; ${req.passenger.is_phone_masked ? 'color: var(--text-light);' : 'color: #16a34a; font-weight: 600;'} margin-top: 0.2rem;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: -1px; margin-right: 3px;"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>${req.passenger.is_phone_masked ? t("myrides_lbl_contact_protected") : t("myrides_lbl_phone")} ${req.passenger.phone}</div>` : ''}
                                
                                <!-- Timestamps & Details -->
                                ${req.started_at ? `<div style="font-size: 0.78rem; color: #ea580c; margin-top: 0.2rem;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: -1px; margin-right: 3px;"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>${t("myrides_lbl_started_at")}: ${new Date(req.started_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>` : ''}
                                ${req.completed_at ? `<div style="font-size: 0.78rem; color: #16a34a; margin-top: 0.2rem;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: -1px; margin-right: 3px;"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>${t("myrides_lbl_completed_at")}: ${new Date(req.completed_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>` : ''}
                                ${req.cancelled_at ? `<div style="font-size: 0.78rem; color: #64748b; margin-top: 0.2rem;"><svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor" stroke="none" style="vertical-align: 1px; margin-right: 4px;"><circle cx="12" cy="12" r="10"/></svg>${t("myrides_lbl_cancelled_at")}: ${new Date(req.cancelled_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} ${req.cancellation_reason ? `(${t("myrides_lbl_cancel_reason")}: "${req.cancellation_reason}")` : ''}</div>` : ''}
                              </div>

                              <!-- Action Buttons for Request -->
                              <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                                ${
                                  req.status === 'pending'
                                    ? `
                                      <button class="btn btn-primary btn-sm accept-req-btn" data-id="${req.id}">${t("myrides_btn_accept")}</button>
                                      <button class="btn btn-outline btn-sm decline-req-btn" data-id="${req.id}" style="color: var(--danger);">${t("myrides_btn_decline")}</button>
                                    `
                                    : req.status === 'accepted'
                                    ? `
                                      <span style="font-size: 0.8rem; color: #059669; font-weight: 600;">${t("myrides_status_accepted_rider")}</span>
                                      <button class="btn btn-outline btn-sm cancel-req-btn" data-id="${req.id}" style="color: var(--danger); font-size: 0.78rem;">${t("myrides_btn_cancel_request")}</button>
                                    `
                                    : req.status === 'confirmed'
                                    ? `
                                      <button class="btn btn-primary btn-sm start-trip-btn" data-id="${req.id}">${t("myrides_btn_start_trip")}</button>
                                      <button class="btn btn-outline btn-sm cancel-req-btn" data-id="${req.id}" style="color: var(--danger); font-size: 0.78rem;">${t("myrides_btn_cancel_request")}</button>
                                    `
                                    : req.status === 'started'
                                    ? `
                                      <button class="btn btn-primary btn-sm complete-trip-btn" data-id="${req.id}">${t("myrides_btn_complete_trip")}</button>
                                      <button class="btn btn-sm trigger-sos-btn" data-ride="${ride.id}" style="background: #ef4444; color: #fff; border: none; font-weight: 700;">SOS</button>
                                    `
                                    : ''
                                }
                              </div>
                            </div>
                          `).join("")}
                        </div>
                      `
                  }
                </div>

              </div>
            `).join("")}
          </div>
        `;

        // Attach Rider Actions
        tabOfferedContent.querySelectorAll(".accept-req-btn").forEach(btn => {
          btn.addEventListener("click", async () => {
            const reqId = btn.getAttribute("data-id");
            try {
              const r = await fetchWithAuth(`/api/v1/ride-requests/${reqId}/accept`, { method: "POST" });
              if (r.ok) {
                showAlert(t("myrides_request_accepted"));
                loadDashboard();
              } else {
                const err = await r.json().catch(() => ({}));
                showAlert(err.detail || "Error accepting request", true);
              }
            } catch (e) {
              showAlert("Error accepting request", true);
            }
          });
        });

        tabOfferedContent.querySelectorAll(".decline-req-btn").forEach(btn => {
          btn.addEventListener("click", async () => {
            const reqId = btn.getAttribute("data-id");
            try {
              const r = await fetchWithAuth(`/api/v1/ride-requests/${reqId}/decline`, { method: "POST" });
              if (r.ok) {
                showAlert(t("myrides_request_declined"));
                loadDashboard();
              } else {
                const err = await r.json().catch(() => ({}));
                showAlert(err.detail || "Error declining request", true);
              }
            } catch (e) {
              showAlert("Error declining request", true);
            }
          });
        });

        tabOfferedContent.querySelectorAll(".start-trip-btn").forEach(btn => {
          btn.addEventListener("click", async () => {
            const reqId = btn.getAttribute("data-id");
            try {
              const r = await fetchWithAuth(`/api/v1/ride-requests/${reqId}/start`, { method: "POST" });
              if (r.ok) {
                showAlert(t("myrides_trip_started_msg"));
                loadDashboard();
              } else {
                const err = await r.json().catch(() => ({}));
                showAlert(err.detail || "Error starting trip", true);
              }
            } catch (e) {
              showAlert("Error starting trip", true);
            }
          });
        });

        tabOfferedContent.querySelectorAll(".complete-trip-btn").forEach(btn => {
          btn.addEventListener("click", async () => {
            const reqId = btn.getAttribute("data-id");
            try {
              const r = await fetchWithAuth(`/api/v1/ride-requests/${reqId}/complete`, { method: "POST" });
              if (r.ok) {
                showAlert(t("myrides_trip_completed_msg"));
                loadDashboard();
              } else {
                const err = await r.json().catch(() => ({}));
                showAlert(err.detail || "Error completing trip", true);
              }
            } catch (e) {
              showAlert("Error completing trip", true);
            }
          });
        });

        tabOfferedContent.querySelectorAll(".cancel-req-btn").forEach(btn => {
          btn.addEventListener("click", async () => {
            const rId = btn.getAttribute("data-id");
            const reason = prompt(t("myrides_prompt_cancel_reason") || "Optional cancellation reason:");
            if (reason === null) return;
            try {
              const body = reason.trim() ? JSON.stringify({ reason: reason.trim() }) : JSON.stringify({});
              const r = await fetchWithAuth(`/api/v1/ride-requests/${rId}/cancel`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body,
              });
              if (r.ok) {
                showAlert(t("myrides_request_cancelled"));
                loadDashboard();
              } else {
                const err = await r.json().catch(() => ({}));
                showAlert(err.detail || "Error cancelling request", true);
              }
            } catch (e) {
              showAlert("Error cancelling request", true);
            }
          });
        });

        tabOfferedContent.querySelectorAll(".mark-completed-btn").forEach(btn => {
          btn.addEventListener("click", async () => {
            const rId = btn.getAttribute("data-id");
            try {
              const r = await fetchWithAuth(`/api/v1/rides/${rId}/complete`, { method: "PUT" });
              if (r.ok) {
                showAlert(t("myrides_ride_completed"));
                loadDashboard();
              }
            } catch (e) {
              showAlert("Error completing ride", true);
            }
          });
        });

        tabOfferedContent.querySelectorAll(".cancel-ride-btn").forEach(btn => {
          btn.addEventListener("click", async () => {
            if (!confirm(t("myrides_confirm_cancel_ride"))) return;
            const rId = btn.getAttribute("data-id");
            try {
              const r = await fetchWithAuth(`/api/v1/rides/${rId}/cancel`, { method: "PUT" });
              if (r.ok) {
                showAlert(t("myrides_ride_cancelled"));
                loadDashboard();
              }
            } catch (e) {
              showAlert("Error cancelling ride", true);
            }
          });
        });

        // Rider Map & GPS Broadcast Listeners (Phase 9)
        tabOfferedContent.querySelectorAll(".toggle-rider-map-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            const rideId = btn.getAttribute("data-id");
            const origin = btn.getAttribute("data-origin");
            const dest = btn.getAttribute("data-dest");
            const wrap = document.getElementById(`rider-map-wrap-${rideId}`);
            if (!wrap) return;

            if (wrap.style.display === "none") {
              wrap.style.display = "block";
              btn.textContent = "Close Map";
              if (!activeMapInstances[`rider-${rideId}`]) {
                activeMapInstances[`rider-${rideId}`] = new LiveRideMap({
                  containerId: `rider-map-wrap-${rideId}`,
                  origin,
                  destination: dest,
                  rideId: parseInt(rideId, 10),
                });
              }
            } else {
              wrap.style.display = "none";
              btn.textContent = "Map";
              if (activeMapInstances[`rider-${rideId}`]) {
                activeMapInstances[`rider-${rideId}`].destroy();
                delete activeMapInstances[`rider-${rideId}`];
              }
            }
          });
        });

        tabOfferedContent.querySelectorAll(".rider-gps-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            const rideId = btn.getAttribute("data-id");
            if (activeBroadcasterId === rideId) {
              if (activeWatchId !== null) {
                navigator.geolocation.clearWatch(activeWatchId);
                activeWatchId = null;
              }
              activeBroadcasterId = null;
              btn.style.background = "linear-gradient(135deg, #2563eb, #1d4ed8)";
              btn.textContent = "Broadcast GPS";
              showAlert("GPS Broadcasting stopped.");
              return;
            }

            if (!navigator.geolocation) {
              showAlert("Geolocation is not supported by your browser.", true);
              return;
            }

            btn.style.background = "linear-gradient(135deg, #dc2626, #b91c1c)";
            btn.textContent = "Stop GPS";
            activeBroadcasterId = rideId;
            showAlert("Live GPS broadcasting active. Pinging server.");

            activeWatchId = navigator.geolocation.watchPosition(
              async (pos) => {
                const payload = {
                  latitude: pos.coords.latitude,
                  longitude: pos.coords.longitude,
                  speed_kmh: pos.coords.speed ? pos.coords.speed * 3.6 : 0.0,
                  heading_deg: pos.coords.heading || 0.0,
                };
                try {
                  await fetchWithAuth(`/api/v1/rides/${rideId}/location`, {
                    method: "POST",
                    body: JSON.stringify(payload),
                  });
                } catch (e) {
                  // ignore
                }
              },
              (err) => {
                showAlert("GPS access error: " + (err.message || "Permission denied"), true);
                btn.style.background = "linear-gradient(135deg, #2563eb, #1d4ed8)";
                btn.textContent = "Broadcast GPS";
                activeBroadcasterId = null;
              },
              { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
            );
          });
        });
      }

      // 2. Render Requested Rides (As Passenger)
      if (requestedRides.length === 0) {
        tabRequestedContent.innerHTML = `
          <div class="card" style="padding: 3rem 1.5rem; text-align: center;">
            
            <h3 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 0.5rem;">${t("myrides_no_requested_title")}</h3>
            <p style="color: var(--text-light); max-width: 450px; margin: 0 auto 1.5rem;">${t("myrides_no_requested_desc")}</p>
            <a href="#/find-ride" class="btn btn-primary">${t("dash_btn_find_ride")}</a>
          </div>
        `;
      } else {
        tabRequestedContent.innerHTML = `
          <div style="display: flex; flex-direction: column; gap: 1.5rem;">
            ${requestedRides.map(req => `
              <div class="card" style="padding: 1.75rem; border: 1px solid var(--border-subtle);">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem; flex-wrap: wrap; gap: 0.75rem;">
                  <div>
                    <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
                      <span class="meta-tag">${req.ride?.corridor || "Corridor"}</span>
                      ${getStatusBadge(req.status)}
                    </div>
                    <h3 style="font-size: 1.2rem; font-weight: 700; color: var(--text-main); margin: 0 0 0.25rem;">
                      ${req.ride?.origin} &rarr; ${req.ride?.destination}
                    </h3>
                    <div style="font-size: 0.85rem; color: var(--text-light);">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: -1px; margin-right: 3px;"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>${req.ride?.departure_time ? new Date(req.ride.departure_time).toLocaleDateString() : ''} at ${req.ride?.departure_time ? new Date(req.ride.departure_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''} • Fuel Share: <strong>৳${req.ride?.contribution_bdt || 0}</strong>
                    </div>
                  </div>

                  <!-- Actions for Passenger -->
                  <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
                    ${
                      req.status === 'accepted'
                        ? `
                          <button class="btn btn-primary btn-sm confirm-req-btn" data-id="${req.id}">${t("myrides_btn_confirm_trip")}</button>
                          <button class="btn btn-outline btn-sm cancel-req-btn" data-id="${req.id}" style="color: var(--danger);">${t("myrides_btn_cancel_request")}</button>
                        `
                        : req.status === 'pending'
                        ? `
                          <button class="btn btn-outline btn-sm cancel-req-btn" data-id="${req.id}" style="color: var(--danger);">${t("myrides_btn_cancel_request")}</button>
                        `
                        : req.status === 'confirmed'
                        ? `
                          <span style="font-size: 0.8rem; color: #7c3aed; font-weight: 600;">Confirmed</span>
                          <button class="btn btn-outline btn-sm track-map-btn" data-req="${req.id}" data-ride="${req.ride?.id}" data-origin="${req.ride?.origin}" data-dest="${req.ride?.destination}">Map</button>
                          <button class="btn btn-outline btn-sm cancel-req-btn" data-id="${req.id}" style="color: var(--danger); font-size: 0.78rem;">${t("myrides_btn_cancel_request")}</button>
                        `
                        : req.status === 'started'
                        ? `
                          <span style="font-size: 0.82rem; color: #ea580c; font-weight: 700;">In Progress</span>
                          <button class="btn btn-primary btn-sm track-map-btn" data-req="${req.id}" data-ride="${req.ride?.id}" data-origin="${req.ride?.origin}" data-dest="${req.ride?.destination}" style="background: linear-gradient(135deg, #10b981, #0f766e); border: none;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: -2px; margin-right: 4px;"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>Live Map</button>
                          <button class="btn btn-sm trigger-sos-btn" data-ride="${req.ride?.id}" style="background: #ef4444; color: #fff; border: none; font-weight: 700; margin-left: 0.35rem;">SOS</button>
                        `
                        : req.status === 'completed'
                        ? `
                          <button class="btn btn-primary btn-sm open-review-btn" data-ride="${req.ride?.id}" data-rider="${req.ride?.rider_id}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: -2px; margin-right: 4px;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>${t("myrides_btn_rate_rider")}</button>
                          <button class="btn btn-outline btn-sm report-safety-btn" data-ride="${req.ride?.id}" data-reported="${req.ride?.rider_id}" style="color: #ef4444; border-color: rgba(239, 68, 68, 0.3); font-size: 0.78rem;"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: -2px; margin-right: 3px;"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>Report</button>
                        `
                        : ''
                    }
                  </div>
                </div>

                <div style="padding: 1rem; border-radius: 8px; background: var(--bg-surface); border: 1px solid var(--border-subtle); font-size: 0.85rem;">
                  <div><strong>Pickup Spot:</strong> ${req.pickup_point} ${req.note ? `• "${req.note}"` : ''}</div>
                  
                  <!-- Timestamps & Details -->
                  ${req.started_at ? `<div style="font-size: 0.78rem; color: #ea580c; margin-top: 0.35rem;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: -1px; margin-right: 3px;"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>${t("myrides_lbl_started_at")}: ${new Date(req.started_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>` : ''}
                  ${req.completed_at ? `<div style="font-size: 0.78rem; color: #16a34a; margin-top: 0.35rem;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: -1px; margin-right: 3px;"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>${t("myrides_lbl_completed_at")}: ${new Date(req.completed_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>` : ''}
                  ${req.cancelled_at ? `<div style="font-size: 0.78rem; color: #64748b; margin-top: 0.35rem;"><svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor" stroke="none" style="vertical-align: 1px; margin-right: 4px;"><circle cx="12" cy="12" r="10"/></svg>${t("myrides_lbl_cancelled_at")}: ${new Date(req.cancelled_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} ${req.cancellation_reason ? `(${t("myrides_lbl_cancel_reason")}: "${req.cancellation_reason}")` : ''}</div>` : ''}

                  ${
                    (req.status === 'accepted' || req.status === 'confirmed' || req.status === 'started') && req.ride?.rider
                      ? `
                        <div style="margin-top: 0.5rem; padding-top: 0.5rem; border-top: 1px solid var(--border-subtle); color: #16a34a; font-weight: 600;">
                          Connected with Rider: ${req.ride.rider.full_name} (${req.ride.motorcycle ? `${req.ride.motorcycle.brand} ${req.ride.motorcycle.model} • ${req.ride.motorcycle.color}` : 'Bike'}) ${req.ride.rider.phone ? `• <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: -1px; margin-right: 3px;"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>${req.ride.rider.phone}` : ''}
                        </div>
                      `
                      : ''
                  }
                </div>

                <div id="passenger-map-wrap-${req.id}" style="display: none; margin-top: 1rem; width: 100%; height: 260px; border-radius: 8px; overflow: hidden; border: 1px solid var(--border-subtle); position: relative; z-index: 1;"></div>
              </div>
            `).join("")}
          </div>
        `;

        // Attach Passenger Actions
        tabRequestedContent.querySelectorAll(".confirm-req-btn").forEach(btn => {
          btn.addEventListener("click", async () => {
            const rId = btn.getAttribute("data-id");
            try {
              const r = await fetchWithAuth(`/api/v1/ride-requests/${rId}/confirm`, { method: "POST" });
              if (r.ok) {
                showAlert(t("myrides_trip_confirmed_msg"));
                loadDashboard();
              } else {
                const err = await r.json().catch(() => ({}));
                showAlert(err.detail || "Error confirming trip", true);
              }
            } catch (e) {
              showAlert("Error confirming trip", true);
            }
          });
        });

        tabRequestedContent.querySelectorAll(".cancel-req-btn").forEach(btn => {
          btn.addEventListener("click", async () => {
            const rId = btn.getAttribute("data-id");
            const reason = prompt(t("myrides_prompt_cancel_reason") || "Optional cancellation reason:");
            if (reason === null) return;
            try {
              const body = reason.trim() ? JSON.stringify({ reason: reason.trim() }) : JSON.stringify({});
              const r = await fetchWithAuth(`/api/v1/ride-requests/${rId}/cancel`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body,
              });
              if (r.ok) {
                showAlert(t("myrides_request_cancelled"));
                loadDashboard();
              } else {
                const err = await r.json().catch(() => ({}));
                showAlert(err.detail || "Error cancelling request", true);
              }
            } catch (e) {
              showAlert("Error cancelling request", true);
            }
          });
        });

        // Passenger Live Map Tracking Listener (Phase 9)
        tabRequestedContent.querySelectorAll(".track-map-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            const reqId = btn.getAttribute("data-req");
            const rideId = btn.getAttribute("data-ride");
            const origin = btn.getAttribute("data-origin");
            const dest = btn.getAttribute("data-dest");
            const wrap = document.getElementById(`passenger-map-wrap-${reqId}`);
            if (!wrap) return;

            if (wrap.style.display === "none") {
              wrap.style.display = "block";
              btn.textContent = "Close Map";
              if (!activeMapInstances[`req-${reqId}`]) {
                const map = new LiveRideMap({
                  containerId: `passenger-map-wrap-${reqId}`,
                  origin,
                  destination: dest,
                  rideId: parseInt(rideId, 10),
                });
                map.startTracking(4000);
                activeMapInstances[`req-${reqId}`] = map;
              }
            } else {
              wrap.style.display = "none";
              btn.textContent = "Map";
              if (activeMapInstances[`req-${reqId}`]) {
                activeMapInstances[`req-${reqId}`].destroy();
                delete activeMapInstances[`req-${reqId}`];
              }
            }
          });
        });

        // Attach Review Modal listener
        tabRequestedContent.querySelectorAll(".open-review-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            const rideId = btn.getAttribute("data-ride");
            const riderId = btn.getAttribute("data-rider");
            document.getElementById("rev-ride-id").value = rideId;
            document.getElementById("rev-reviewee-id").value = riderId;
            document.getElementById("review-modal").style.display = "flex";
          });
        });

        // Emergency SOS Listener (Offered and Requested)
        document.querySelectorAll(".trigger-sos-btn").forEach(btn => {
          btn.addEventListener("click", async () => {
            const rideId = btn.getAttribute("data-ride");
            if (!confirm("TRIGGER EMERGENCY SOS?\n\nThis will instantly dispatch an emergency alert with your location to Campus Security and your Emergency Contacts.")) return;

            btn.disabled = true;
            btn.textContent = "Sending...";

            const sendSos = async (lat, lng) => {
              try {
                const res = await fetchWithAuth(`/api/v1/safety/rides/${rideId}/sos`, {
                  method: "POST",
                  body: JSON.stringify({
                    latitude: lat,
                    longitude: lng,
                    accuracy: 10.0,
                    notes: "SOS triggered by student during live ride"
                  })
                });
                const data = await res.json();
                if (res.ok) {
                  showAlert("EMERGENCY SOS BROADCAST SENT! Campus Security and your emergency contacts have been notified.", false);
                } else {
                  showAlert(data.detail || "Error sending SOS", true);
                }
              } catch (e) {
                showAlert("Error sending emergency SOS", true);
              } finally {
                btn.disabled = false;
                btn.textContent = "SOS";
              }
            };

            if (navigator.geolocation) {
              navigator.geolocation.getCurrentPosition(
                pos => sendSos(pos.coords.latitude, pos.coords.longitude),
                () => sendSos(23.8769, 90.3204),
                { timeout: 5000 }
              );
            } else {
              sendSos(23.8769, 90.3204);
            }
          });
        });

        // Safety Incident Report Listener
        document.querySelectorAll(".report-safety-btn").forEach(btn => {
          btn.addEventListener("click", async () => {
            const rideId = btn.getAttribute("data-ride");
            const reportedUserId = btn.getAttribute("data-reported");
            const desc = prompt("Describe the safety issue or policy violation:");
            if (!desc || !desc.trim()) return;

            try {
              const res = await fetchWithAuth("/api/v1/safety/reports", {
                method: "POST",
                body: JSON.stringify({
                  ride_id: rideId ? parseInt(rideId, 10) : null,
                  reported_user_id: reportedUserId ? parseInt(reportedUserId, 10) : null,
                  incident_type: "general",
                  severity: "medium",
                  description: desc.trim()
                })
              });
              if (res.ok) {
                showAlert("Incident report submitted to Campus Trust & Safety desk.", false);
              } else {
                const err = await res.json().catch(() => ({}));
                showAlert(err.detail || "Failed to submit incident report", true);
              }
            } catch (e) {
              showAlert("Network error submitting report", true);
            }
          });
        });
      }

    } catch (err) {
      console.error(err);
    }
  };

  loadDashboard();

  // Review Modal Events
  const reviewModal = document.getElementById("review-modal");
  const closeRev = document.getElementById("review-modal-close");
  const cancelRev = document.getElementById("review-modal-cancel");
  const revForm = document.getElementById("review-submit-form");
  const starItems = document.querySelectorAll(".star-rating-item");

  const closeReviewModal = () => {
    if (reviewModal) reviewModal.style.display = "none";
    if (revForm) revForm.reset();
  };
  closeRev?.addEventListener("click", closeReviewModal);
  cancelRev?.addEventListener("click", closeReviewModal);

  // Star selector
  starItems.forEach(star => {
    star.addEventListener("click", () => {
      const val = parseInt(star.getAttribute("data-value"), 10);
      document.getElementById("rev-rating-value").value = val;
      starItems.forEach(s => {
        const v = parseInt(s.getAttribute("data-value"), 10);
        s.style.color = v <= val ? "#ca8a04" : "var(--text-light)";
      });
    });
  });

  // Submit Review
  revForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById("review-submit-btn");
    if (submitBtn) submitBtn.disabled = true;

    const payload = {
      ride_id: parseInt(document.getElementById("rev-ride-id").value, 10),
      reviewee_id: parseInt(document.getElementById("rev-reviewee-id").value, 10),
      rating: parseInt(document.getElementById("rev-rating-value").value, 10) || 5,
      comment: document.getElementById("rev-comment").value.trim() || null,
    };

    try {
      const res = await fetchWithAuth("/api/v1/reviews", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        closeReviewModal();
        showAlert(t("myrides_review_submitted"));
      } else {
        const err = await res.json();
        showAlert(err.detail || "Failed to submit review", true);
      }
    } catch (e) {
      showAlert("Error submitting review", true);
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

