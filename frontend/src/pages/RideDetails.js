import { getUser, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";
import { LiveRideMap } from "../components/LiveRideMap.js";
import { confirmStartTripIfEarly } from "../utils/modalDialog.js";
import { showToast } from "../utils/toast.js";

/**
 * Phase 5: Public Ride Details & Seat Booking Request
 * Enforces seat availability, duplicate request prevention, and same-university security.
 */
export function renderRideDetailsPage() {
  return `
    <div class="ride-details-page" style="padding: 2rem 0 5rem;">
      <div class="container" style="max-width: 880px; margin: 0 auto; padding: 0 1rem;" id="ride-details-content">
        <div style="text-align: center; padding: 4rem 1rem; color: var(--text-light);">
          <div class="spinner" style="margin: 0 auto 1rem;"></div>
          <p>${t("details_loading_ride")}</p>
        </div>
      </div>
    </div>

    <!-- Booking Request Modal -->
    <div id="booking-modal" style="display: none; position: fixed; inset: 0; background: rgba(0, 0, 0, 0.65); z-index: 1000; align-items: center; justify-content: center; padding: 1rem;">
      <div class="card" style="width: 100%; max-width: 500px; padding: 2.25rem; border-radius: 1rem; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2); background: var(--bg-card); position: relative;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
          <h2 style="font-size: 1.3rem; font-weight: 800; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px; vertical-align: middle;"><circle cx="18.5" cy="17.5" r="3.5"></circle><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="15" cy="5" r="1"></circle><path d="M12 17.5V14l-3-3 4-3 2 3h2"></path></svg>
            <span>${t("details_modal_title")}</span>
          </h2>
          <button id="booking-modal-close" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; color: var(--text-light); line-height: 1;">&times;</button>
        </div>

        <div id="booking-modal-alert" style="display: none; padding: 0.85rem 1rem; border-radius: 0.5rem; margin-bottom: 1.25rem; font-size: 0.88rem; font-weight: 600;"></div>

        <form id="booking-request-form">
          <div style="margin-bottom: 1.25rem;">
            <label class="form-label" style="font-size: 0.85rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem; display: block;">
              ${t("details_lbl_pickup_spot")} *
            </label>
            <input type="text" id="booking-pickup-spot" class="form-input" placeholder="" required style="width: 100%; border-radius: 0.5rem; padding: 0.65rem 0.85rem; font-size: 0.88rem;">
          </div>

          <div style="margin-bottom: 1.25rem;">
            <label class="form-label" style="font-size: 0.85rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem; display: block;">
              Your Fare Offer (BDT) *
            </label>
            <input type="number" id="booking-offered-fare" class="form-input" placeholder="" min="50" step="1" required style="width: 100%; border-radius: 0.5rem; padding: 0.65rem 0.85rem; font-size: 0.88rem; font-weight: 700;">
            <span id="booking-offered-fare-hint" style="color: var(--text-light); font-size: 0.74rem; margin-top: 0.25rem; display: block;"></span>
          </div>

          <div style="margin-bottom: 1.5rem;">
            <label class="form-label" style="font-size: 0.85rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem; display: block;">
              ${t("details_lbl_note_to_rider")}
            </label>
            <textarea id="booking-note" class="form-input" rows="3" placeholder="" style="width: 100%; border-radius: 0.5rem; padding: 0.65rem 0.85rem; font-size: 0.88rem;"></textarea>
          </div>

          <div style="margin-bottom: 1.25rem; padding: 0.75rem 0.9rem; border-radius: 0.55rem; background: rgba(56, 182, 255, 0.08); border: 1px solid rgba(56, 182, 255, 0.25); font-size: 0.78rem; color: var(--text-main); line-height: 1.45;">
            <div><strong>Cancellation Policy:</strong> Free cancellation up to <strong>15 minutes</strong> before departure.</div>
            <div style="margin-top: 2px;"><strong>Payment Fee:</strong> <strong>৳0</strong> for Cash · <strong>2% gateway fee</strong> for bKash / SSLCommerz Card.</div>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 0.75rem;">
            <button type="button" id="booking-modal-cancel" class="btn btn-outline" style="padding: 0.65rem 1.25rem; font-weight: 700; border-radius: 0.5rem;">
              ${t("btn_cancel")}
            </button>
            <button type="submit" id="booking-modal-submit" class="btn btn-primary" style="padding: 0.65rem 1.75rem; font-weight: 700; border-radius: 0.5rem; background: #55B4F0; border: none; color: #ffffff;">
              ${t("details_btn_confirm_request")} &rarr;
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
}

export function initRideDetailsEvents() {
  const container = document.getElementById("ride-details-content");
  if (!container) return;

  const hash = window.location.hash.split("?")[0];
  const parts = hash.split("/");
  const rideId = parts[parts.length - 1];

  if (!rideId || isNaN(parseInt(rideId, 10))) {
    container.innerHTML = `
      <div class="card" style="padding: 3rem; text-align: center; border-radius: 1rem;">
        <h2 style="color: #ef4444; margin-bottom: 1rem;">${t("details_invalid_ride_id")}</h2>
        <a href="#/find-ride" class="btn btn-primary">${t("find_page_title")}</a>
      </div>
    `;
    return;
  }

  // Fetch ride details and user's existing request status (if logged in)
  const currentUser = getUser();
  const fetchRide = fetchWithAuth(`/api/v1/rides/${rideId}`).then((res) => (res.ok ? res.json() : null));
  const fetchMyRequest = currentUser
    ? fetchWithAuth(`/api/v1/rides/${rideId}/my-request`).then((res) => (res.ok ? res.json() : null))
    : Promise.resolve(null);

  Promise.all([fetchRide, fetchMyRequest])
    .then(async ([ride, myRequest]) => {
      if (!ride) {
        container.innerHTML = `
          <div class="card" style="padding: 3.5rem 2rem; text-align: center; border-radius: 1rem;">
            <div style="display: flex; justify-content: center; margin-bottom: 1rem; color: #55B4F0;"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg></div>
            <h2 style="color: #ef4444; margin-bottom: 0.5rem; font-size: 1.4rem; font-weight: 800;">${t("details_ride_not_found")}</h2>
            <p style="color: var(--text-light); margin-bottom: 1.5rem; font-size: 0.92rem;">This ride might have ended, been cancelled, or is not in your university tenant.</p>
            <a href="#/find-ride" class="btn btn-primary" style="padding: 0.65rem 1.5rem; font-weight: 700;">&larr; ${t("find_page_title")}</a>
          </div>
        `;
        return;
      }

      const isMyOwnRide = Boolean(currentUser && currentUser.id === ride.rider_id);
      let confirmedReq = null;
      let startedReq = null;
      if (isMyOwnRide) {
        try {
          const myRidesRes = await fetchWithAuth("/api/v1/my-rides");
          if (myRidesRes.ok) {
            const myRidesData = await myRidesRes.json();
            const matchedRide = (myRidesData.offered_rides || []).find((r) => Number(r.id) === Number(ride.id));
            const reqs = matchedRide?.requests || [];
            confirmedReq = reqs.find((rq) => rq.status === "confirmed") || null;
            startedReq = reqs.find((rq) => rq.status === "started") || null;
          }
        } catch {}
      }
      const isFull = ride.available_seats < 1 || ride.status !== "active";
      const hasActiveRequest = Boolean(myRequest && ["pending", "accepted"].includes(myRequest.status));
      const depDate = new Date(ride.departure_time);

      container.innerHTML = `
        <!-- Top Back Navigation -->
        <div style="margin-bottom: 1.25rem;">
          <a href="#/find-ride" class="btn btn-outline" style="display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.5rem 1rem; font-size: 0.85rem; font-weight: 700; border-radius: 0.5rem;">
            &larr; ${t("details_btn_back_to_search")}
          </a>
        </div>

        <!-- Main Ride Card -->
        <div class="card" style="padding: 2.5rem; margin-bottom: 2rem; position: relative; border-radius: 1rem; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05); background: var(--bg-card);">
          
          <!-- Corridor & Price Header -->
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.75rem; flex-wrap: wrap; gap: 1rem;">
            <div>
              <div style="display: flex; align-items: center; gap: 0.65rem; margin-bottom: 0.5rem; flex-wrap: wrap;">
                <span class="meta-tag" style="font-size: 12px; font-weight: 600; padding: 2px 8px;">
                  ${ride.corridor}
                </span>
                ${
                  isFull
                    ? `<span style="display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 600; color: #DC2626;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #DC2626;"></span>${t("details_status_filled")}</span>`
                    : `<span style="display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 600; color: var(--text-main);"><span style="width: 6px; height: 6px; border-radius: 50%; background: #55B4F0;"></span>${ride.available_seats} Seat Available</span>`
                }
                <span style="font-size: 12px; color: var(--text-muted); display: inline-flex; align-items: center; gap: 4px;">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/></svg>Daffodil International University
                </span>
              </div>
              <h1 style="font-size: 1.85rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.35rem; line-height: 1.25;">
                ${ride.origin} &rarr; ${ride.destination}
              </h1>
              <p style="color: var(--text-light); font-size: 0.92rem; margin: 0;">
                <strong>${depDate.toLocaleDateString([], { weekday: "long", year: "numeric", month: "short", day: "numeric" })}</strong> at <strong>${depDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</strong>
              </p>
            </div>

            <div style="text-align: right; background: var(--bg-subtle, #f8fafc); padding: 1rem 1.5rem; border-radius: 12px; border: 1px solid var(--border-subtle);">
              <div style="font-size: 1.9rem; font-weight: 800; color: var(--text-main); line-height: 1;">
                ৳${ride.contribution_bdt}
              </div>
              <div style="font-size: 0.72rem; color: var(--text-light); text-transform: uppercase; font-weight: 700; margin-top: 0.2rem;">
                ${t("dash_fuel_share")}
              </div>
            </div>
          </div>

          <!-- Route Stops & Highlights Grid -->
          <div class="grid grid-2" style="gap: 1.25rem; margin-bottom: 2rem;">
            
            <!-- Trip Specifications -->
            <div style="padding: 1.5rem; border-radius: 10px; background: var(--bg-subtle, #f8fafc); border: 1px solid var(--border-subtle);">
              <h3 style="font-size: 1rem; font-weight: 800; margin-bottom: 1rem; color: var(--text-main); display: flex; align-items: center; gap: 0.5rem;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px; vertical-align: middle;"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect></svg> ${t("details_trip_specs")}
              </h3>
              <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.65rem; font-size: 0.88rem;">
                <li style="display: flex; justify-content: space-between;">
                  <span style="color: var(--text-light);">${t("details_pickup_origin")}:</span>
                  <strong style="color: var(--text-main);">${ride.origin}</strong>
                </li>
                <li style="display: flex; justify-content: space-between;">
                  <span style="color: var(--text-light);">${t("details_dropoff_dest")}:</span>
                  <strong style="color: var(--text-main);">${ride.destination}</strong>
                </li>
                <li style="display: flex; justify-content: space-between;">
                  <span style="color: var(--text-light);">${t("details_capacity_limit")}:</span>
                  <strong style="color: var(--text-main);">1:1 Motorcycle Safety Limit</strong>
                </li>
                <li style="display: flex; justify-content: space-between;">
                  <span style="color: var(--text-light);">${t("find_card_helmet")}:</span>
                  <strong style="color: var(--text-main);">
                    ${ride.helmet_provided ? `${t("find_helmet_provided")}` : t("find_bring_helmet")}
                  </strong>
                </li>
              </ul>
            </div>

            <!-- Motorcycle Specs -->
            <div style="padding: 1.5rem; border-radius: 10px; background: var(--bg-subtle, #f8fafc); border: 1px solid var(--border-subtle);">
              <h3 style="font-size: 1rem; font-weight: 800; margin-bottom: 1rem; color: var(--text-main); display: flex; align-items: center; gap: 0.5rem;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px; vertical-align: middle;"><circle cx="18.5" cy="17.5" r="3.5"></circle><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="15" cy="5" r="1"></circle><path d="M12 17.5V14l-3-3 4-3 2 3h2"></path></svg> ${t("details_motorcycle_specs")}
              </h3>
              <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.65rem; font-size: 0.88rem;">
                <li style="display: flex; justify-content: space-between;">
                  <span style="color: var(--text-light);">${t("rider_lbl_moto_brand")}:</span>
                  <strong style="color: var(--text-main);">${ride.motorcycle?.brand || "Honda"}</strong>
                </li>
                <li style="display: flex; justify-content: space-between;">
                  <span style="color: var(--text-light);">${t("rider_lbl_moto_model")}:</span>
                  <strong style="color: var(--text-main);">${ride.motorcycle?.model || "Verified Campus Bike"}</strong>
                </li>
                <li style="display: flex; justify-content: space-between;">
                  <span style="color: var(--text-light);">${t("rider_lbl_moto_color")}:</span>
                  <strong style="color: var(--text-main);">${ride.motorcycle?.color || "Standard"}</strong>
                </li>
                <li style="display: flex; justify-content: space-between;">
                  <span style="color: var(--text-light);">${t("details_vehicle_safety")}:</span>
                  <strong style="color: var(--text-main);">Registered & Active</strong>
                </li>
              </ul>
            </div>

          </div>

          <!-- Interactive Live Route Map (Phase 9) -->
          <div style="margin-bottom: 2rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
              <h3 style="font-size: 1rem; font-weight: 800; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px; vertical-align: middle;"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon><line x1="8" y1="2" x2="8" y2="18"></line><line x1="16" y1="6" x2="16" y2="22"></line></svg> Route Geometry & Live Telemetry
              </h3>
              <span style="display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 600; color: ${ride.status === 'in_progress' ? '#0284C7' : 'var(--text-main)'};">
                <span style="width: 6px; height: 6px; border-radius: 50%; background: ${ride.status === 'in_progress' ? '#0284C7' : '#55B4F0'};"></span>
                ${ride.status === 'in_progress' ? 'Live Active Trip' : 'Verified Corridor'}
              </span>
            </div>
            <div id="ride-details-map-container" style="width: 100%; height: 320px; border-radius: 12px; overflow: hidden; border: 1px solid var(--border-subtle); box-shadow: inset 0 2px 4px rgba(0,0,0,0.04); position: relative; z-index: 1;"></div>
          </div>

          <!-- Notes Section -->
          ${
            ride.notes
              ? `
                <div style="padding: 1.25rem 1.5rem; border-radius: 10px; background: rgba(59, 130, 246, 0.05); border: 1px solid rgba(59, 130, 246, 0.2); margin-bottom: 2rem;">
                  <strong style="font-size: 0.88rem; color: #3b82f6; display: flex; align-items: center; gap: 0.4rem; margin-bottom: 0.35rem;">
                    ${t("details_rider_notes")}:
                  </strong>
                  <p style="font-size: 0.88rem; color: var(--text-main); margin: 0; line-height: 1.5;">
                    "${ride.notes}"
                  </p>
                </div>
              `
              : ""
          }

          <!-- Fair Fare Breakdown & ETA Insights (Phase 8) -->
          <div style="padding: 1.5rem; border-radius: 12px; background: var(--bg-subtle, #f8fafc); border: 1px solid var(--border-subtle); margin-bottom: 2rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; flex-wrap: wrap; gap: 0.5rem;">
              <h3 style="font-size: 1rem; font-weight: 800; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px; vertical-align: middle;"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg> Fuel Share Breakdown & Student Savings
              </h3>
              <span style="font-size: 12px; font-weight: 600; color: var(--text-muted); display: inline-flex; align-items: center; gap: 4px;">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>Peer Fare-Sharing Policy
              </span>
            </div>
            <div class="grid grid-3" style="gap: 1rem; text-align: center;">
              <div style="background: var(--bg-card); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-subtle);">
                <span style="font-size: 0.76rem; color: var(--text-light); text-transform: uppercase; font-weight: 700;">Proposed Fare Rate</span>
                <div style="font-size: 1.35rem; font-weight: 800; color: var(--text-main); margin-top: 0.25rem;">৳${ride.contribution_bdt}</div>
                <small style="color: var(--text-light); font-size: 0.72rem;">৳8/km (Min ৳50) · 95% Rider / 5% Platform</small>
              </div>
              <div style="background: var(--bg-card); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-subtle);">
                <span style="font-size: 0.76rem; color: var(--text-light); text-transform: uppercase; font-weight: 700;">Bike Benchmark</span>
                ${(() => {
                  const distKm = Number(ride.distance_km || ride.estimated_distance_km || ride.route_distance_km || 0);
                  const contrib = Number(ride.contribution_bdt || 0);
                  const bikeBenchmark = distKm > 0 ? Math.round(distKm * 15) : Math.round(contrib * 3);
                  const savePct = bikeBenchmark > 0 ? Math.max(0, Math.round(((bikeBenchmark - contrib) / bikeBenchmark) * 100)) : 0;
                  return `
                    <div style="font-size: 1.35rem; font-weight: 800; color: #94a3b8; text-decoration: line-through; margin-top: 0.25rem;">৳${bikeBenchmark}</div>
                    <small style="color: var(--text-muted); font-weight: 600; font-size: 0.72rem;">Save ~${savePct}% on Commute (৳15/km)</small>
                  `;
                })()}
              </div>
              <div style="background: var(--bg-card); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-subtle);">
                <span style="font-size: 0.76rem; color: var(--text-light); text-transform: uppercase; font-weight: 700;">Safety Guarantee</span>
                <div style="font-size: 1.15rem; font-weight: 800; color: #0284c7; margin-top: 0.35rem;">Live SOS & GPS</div>
                <small style="color: var(--text-light); font-size: 0.72rem;">Peer-Vetted Student Trip</small>
              </div>
            </div>
          </div>

          <!-- Rider Community Profile Card -->
          <div style="padding: 1.5rem 1.75rem; border-radius: 12px; border: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; margin-bottom: 2rem; background: var(--bg-card);">
            <div style="display: flex; align-items: center; gap: 1.25rem;">
              <div style="width: 54px; height: 54px; border-radius: 50%; overflow: hidden; background: linear-gradient(135deg, #0284c7, #38b6ff); color: #fff; font-size: 1.4rem; font-weight: 800; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                ${ride.rider?.profile_photo ? `<img src="${ride.rider.profile_photo}" style="width: 100%; height: 100%; object-fit: cover;">` : (ride.rider?.full_name ? ride.rider.full_name.charAt(0).toUpperCase() : "R")}
              </div>
              <div>
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem; flex-wrap: wrap;">
                  <h3 style="font-size: 1.15rem; font-weight: 800; color: var(--text-main); margin: 0;">
                    ${ride.rider?.full_name || "Verified Student Rider"}
                  </h3>
                  <span style="display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 600; color: var(--text-main);">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>Verified Student Rider
                  </span>
                </div>
                <div style="font-size: 0.82rem; color: var(--text-light);">
                  ${ride.rider?.department ? `${ride.rider.department} • ` : ""}Daffodil International University
                </div>
                <div style="font-size: 0.82rem; color: var(--text-main); margin-top: 0.25rem;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" stroke-width="1" style="margin-right: 4px; vertical-align: middle;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg><strong>${ride.rider?.rating_avg ? ride.rider.rating_avg.toFixed(1) : "5.0"}</strong> <span style="color: var(--text-light);">(${ride.rider?.rating_count || 0} reviews)</span>
                </div>
              </div>
            </div>
          </div>

          ${
            isMyOwnRide
              ? (confirmedReq && !startedReq && ["active", "booked"].includes(String(ride.status || "").toLowerCase())
                  ? `
          <!-- Rider Start Trip Action Bar -->
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 1px solid var(--border-subtle); padding-top: 1.75rem;">
            <div style="font-size: 0.9rem; font-weight: 600; color: var(--text-main);">
              Seat confirmed by <strong>${confirmedReq.passenger?.full_name || "Passenger"}</strong> · Ready to depart
            </div>
            <button
              type="button"
              id="ride-details-start-trip-btn"
              data-req-id="${confirmedReq.id}"
              data-ride-id="${ride.id}"
              data-departure="${ride.departure_time || ""}"
              class="btn btn-primary"
              style="padding: 0.75rem 2rem; font-weight: 700; font-size: 0.95rem; border-radius: 0.5rem; background: #16A36A; border: none; cursor: pointer; color: #ffffff;"
            >
              ${t("myrides_btn_start_trip") || "Start Trip"}
            </button>
          </div>
                  `
                  : (startedReq || ride.status === "in_progress")
                  ? `
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 1px solid var(--border-subtle); padding-top: 1.75rem;">
            <div style="font-size: 0.9rem; font-weight: 600; color: var(--text-main);">
              Trip is currently in progress
            </div>
            <a href="#/live-map" class="btn btn-primary" style="padding: 0.75rem 2rem; font-weight: 700; font-size: 0.95rem; border-radius: 0.5rem; text-decoration: none;">
              Open Live Map
            </a>
          </div>
                  `
                  : "")
              : `
          <!-- Action Booking Button Area -->
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 1px solid var(--border-subtle); padding-top: 1.75rem;">
            <a href="#/find-ride" class="btn btn-outline" style="padding: 0.65rem 1.25rem; font-weight: 700; border-radius: 0.5rem;">
              &larr; ${t("btn_cancel")}
            </a>

            ${
              hasActiveRequest
                ? `<div style="display: flex; align-items: center; gap: 0.65rem;">
                    <span style="font-size: 0.88rem; font-weight: 800; color: #3b82f6; background: rgba(59, 130, 246, 0.12); padding: 0.65rem 1.25rem; border-radius: 0.5rem;">
                      Request Submitted (${myRequest.status.toUpperCase()})
                    </span>
                    <a href="#/my-rides" class="btn btn-primary" style="padding: 0.65rem 1.25rem; font-weight: 700; border-radius: 0.5rem;">
                      View in My Rides &rarr;
                    </a>
                  </div>`
                : isFull
                ? `<button class="btn btn-disabled" disabled style="padding: 0.75rem 2rem; border-radius: 0.5rem; font-weight: 700;">
                    ${t("details_status_filled")}
                  </button>`
                : `
                  <button id="open-booking-modal-btn" class="btn btn-primary" style="padding: 0.75rem 2.25rem; font-weight: 800; font-size: 0.95rem; border-radius: 0.5rem; background: #55B4F0; border: none; cursor: pointer; color: #ffffff; box-shadow: 0 4px 14px rgba(85, 180, 240, 0.35);">
                    ${t("details_btn_request_seat")} &rarr;
                  </button>
                `
            }
          </div>
          `
          }

        </div>
      `;

      const startTripBtn = document.getElementById("ride-details-start-trip-btn");
      if (startTripBtn) {
        startTripBtn.addEventListener("click", async () => {
          const reqId = startTripBtn.getAttribute("data-req-id");
          const targetRideId = startTripBtn.getAttribute("data-ride-id");
          const depTime = startTripBtn.getAttribute("data-departure");
          if (!await confirmStartTripIfEarly(depTime)) return;
          startTripBtn.disabled = true;
          const endpoint = reqId
            ? `/api/v1/ride-requests/${reqId}/start`
            : `/api/v1/rides/${targetRideId}/start`;
          try {
            const res = await fetchWithAuth(endpoint, { method: "POST" });
            if (res.ok) {
              showToast("Trip started! Opening live map...", "success");
              window.dispatchEvent(new CustomEvent("varsitychaka:trip-started"));
              window.location.hash = "#/live-map";
            } else {
              const err = await res.json().catch(() => ({}));
              showToast(err.detail || "Error starting trip", "error");
              startTripBtn.disabled = false;
            }
          } catch {
            showToast("Network error. Please try again.", "error");
            startTripBtn.disabled = false;
          }
        });
      }

      // Modal Events
      const modal = document.getElementById("booking-modal");
      const openBtn = document.getElementById("open-booking-modal-btn");
      const closeBtn = document.getElementById("booking-modal-close");
      const cancelBtn = document.getElementById("booking-modal-cancel");
      const bookForm = document.getElementById("booking-request-form");
      const modalAlert = document.getElementById("booking-modal-alert");

      const showModalAlert = (msg, isErr = false) => {
        if (!modalAlert) return;
        modalAlert.style.display = "block";
        modalAlert.style.background = isErr ? "rgba(239, 68, 68, 0.12)" : "rgba(16, 185, 129, 0.12)";
        modalAlert.style.color = isErr ? "#ef4444" : "#0284c7";
        modalAlert.textContent = msg;
      };

      if (openBtn && modal) {
        openBtn.addEventListener("click", () => {
          if (!isAuthenticated()) {
            window.location.hash = "#/login";
            return;
          }
          const offerInput = document.getElementById("booking-offered-fare");
          const offerHint = document.getElementById("booking-offered-fare-hint");
          const baseRate = parseInt(ride.contribution_bdt, 10) || 50;
          if (offerInput) {
            offerInput.min = String(baseRate);
            offerInput.value = String(baseRate);
          }
          if (offerHint) {
            offerHint.textContent = `Proposed rate: ৳${baseRate}. You may offer higher to prioritize acceptance.`;
          }
          modal.style.display = "flex";
        });
      }

      const closeModal = () => {
        if (modal) modal.style.display = "none";
        if (bookForm) bookForm.reset();
        if (modalAlert) modalAlert.style.display = "none";
      };
      closeBtn?.addEventListener("click", closeModal);
      cancelBtn?.addEventListener("click", closeModal);

      bookForm?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const submitBtn = document.getElementById("booking-modal-submit");
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Sending...";
        }

        const offeredRaw = document.getElementById("booking-offered-fare")?.value;
        const offeredFare = offeredRaw ? parseInt(offeredRaw, 10) : null;
        const payload = {
          pickup_point: document.getElementById("booking-pickup-spot").value.trim(),
          note: document.getElementById("booking-note").value.trim() || null,
          ...(offeredFare ? { offered_fare_bdt: offeredFare } : {}),
        };

        try {
          const res = await fetchWithAuth(`/api/v1/rides/${ride.id}/request`, {
            method: "POST",
            body: JSON.stringify(payload),
          });
          const data = await res.json();
          if (res.ok) {
            showModalAlert(t("details_request_sent_success"));
            setTimeout(() => {
              closeModal();
              window.location.hash = "#/my-rides";
            }, 1200);
          } else {
            showModalAlert(data.detail || t("details_request_failed"), true);
          }
        } catch (err) {
          showModalAlert(t("details_request_failed"), true);
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = `${t("details_btn_confirm_request")} →`;
          }
        }
      });

      // Initialize Interactive Leaflet Map (Phase 9)
      try {
        const liveMap = new LiveRideMap({
          containerId: "ride-details-map-container",
          origin: ride.origin,
          destination: ride.destination,
          rideId: ride.id,
          rideStatus: ride.status,
        });
        if (ride.status === "in_progress") {
          liveMap.startTracking(4000);
        }
      } catch (mapErr) {
        console.warn("Leaflet map initialization notice:", mapErr);
      }
    })
    .catch(() => {
      container.innerHTML = `<p style="color: #ef4444; text-align: center; padding: 3rem;">${t("details_failed_load")}</p>`;
    });
}
