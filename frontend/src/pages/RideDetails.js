import { getUser, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";

/**
 * Phase 4: Public Ride Details & Seat Booking Request
 */
export function renderRideDetailsPage() {
  return `
    <div class="ride-details-page" style="padding: 3rem 0 5rem;">
      <div class="container" style="max-width: 860px;" id="ride-details-content">
        <div style="text-align: center; padding: 4rem 1rem; color: var(--text-light);">
          <div class="spinner" style="margin: 0 auto 1rem;"></div>
          <p>${t("details_loading_ride")}</p>
        </div>
      </div>
    </div>

    <!-- Booking Request Modal -->
    <div id="booking-modal" style="display: none; position: fixed; inset: 0; background: rgba(0, 0, 0, 0.65); z-index: 1000; align-items: center; justify-content: center; padding: 1rem;">
      <div class="card" style="width: 100%; max-width: 500px; padding: 2.25rem; box-shadow: var(--shadow-2xl);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
          <h2 style="font-size: 1.3rem; font-weight: 700; color: var(--text-main); margin: 0;">
            ${t("details_modal_title")}
          </h2>
          <button id="booking-modal-close" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; color: var(--text-light);">&times;</button>
        </div>

        <div id="booking-modal-alert" style="display: none; padding: 0.85rem 1rem; border-radius: 6px; margin-bottom: 1.25rem; font-size: 0.88rem;"></div>

        <form id="booking-request-form">
          <div style="margin-bottom: 1.25rem;">
            <label class="form-label">${t("details_lbl_pickup_spot")} *</label>
            <input type="text" id="booking-pickup-spot" class="form-input" placeholder="${t("details_placeholder_pickup")}" required>
            <small style="color: var(--text-light); font-size: 0.78rem;">${t("details_hint_pickup")}</small>
          </div>

          <div style="margin-bottom: 1.5rem;">
            <label class="form-label">${t("details_lbl_note_to_rider")}</label>
            <textarea id="booking-note" class="form-input" rows="3" placeholder="${t("details_placeholder_note")}"></textarea>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 0.75rem;">
            <button type="button" id="booking-modal-cancel" class="btn btn-outline">${t("btn_cancel")}</button>
            <button type="submit" id="booking-modal-submit" class="btn btn-primary">${t("details_btn_confirm_request")}</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

export function initRideDetailsEvents() {
  const container = document.getElementById("ride-details-content");
  if (!container) return;

  // Extract ride ID from hash e.g. #/rides/12
  const hash = window.location.hash.split("?")[0];
  const parts = hash.split("/");
  const rideId = parts[parts.length - 1];

  if (!rideId || isNaN(parseInt(rideId, 10))) {
    container.innerHTML = `
      <div class="card" style="padding: 3rem; text-align: center;">
        <h2 style="color: var(--danger); margin-bottom: 1rem;">${t("details_invalid_ride_id")}</h2>
        <a href="#/find-ride" class="btn btn-primary">${t("find_page_title")}</a>
      </div>
    `;
    return;
  }

  fetchWithAuth(`/api/v1/rides/${rideId}`)
    .then((res) => (res.ok ? res.json() : null))
    .then((ride) => {
      if (!ride) {
        container.innerHTML = `
          <div class="card" style="padding: 3rem; text-align: center;">
            <h2 style="color: var(--danger); margin-bottom: 1rem;">${t("details_ride_not_found")}</h2>
            <a href="#/find-ride" class="btn btn-primary">${t("find_page_title")}</a>
          </div>
        `;
        return;
      }

      const currentUser = getUser();
      const isMyOwnRide = Boolean(currentUser && currentUser.id === ride.rider_id);
      const isFull = ride.available_seats < 1 || ride.status !== "active";

      container.innerHTML = `
        <!-- Top Back Navigation -->
        <div style="margin-bottom: 1.5rem;">
          <a href="#/find-ride" class="btn btn-outline btn-sm" style="display: inline-flex; align-items: center; gap: 0.35rem;">
            &larr; ${t("details_btn_back_to_search")}
          </a>
        </div>

        <!-- Main Ride Card -->
        <div class="card" style="padding: 2.5rem; margin-bottom: 2rem; position: relative;">
          
          <!-- Corridor & Price Header -->
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.75rem; flex-wrap: wrap; gap: 1rem;">
            <div>
              <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                <span class="badge badge-primary" style="font-size: 0.85rem; font-weight: 700;">${ride.corridor}</span>
                ${isFull ? `<span class="badge" style="background: rgba(239, 68, 68, 0.15); color: #ef4444;">${t("details_status_filled")}</span>` : `<span class="badge badge-live">1 Seat Available</span>`}
              </div>
              <h1 style="font-size: 1.85rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
                ${ride.origin} &rarr; ${ride.destination}
              </h1>
              <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
                📅 ${new Date(ride.departure_time).toLocaleDateString()} at ${new Date(ride.departure_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </p>
            </div>

            <div style="text-align: right; background: var(--bg-surface); padding: 1rem 1.5rem; border-radius: 12px; border: 1px solid var(--border-subtle);">
              <div style="font-size: 1.8rem; font-weight: 800; color: var(--primary);">
                ৳${ride.contribution_bdt}
              </div>
              <div style="font-size: 0.75rem; color: var(--text-light); text-transform: uppercase; font-weight: 700;">
                ${t("dash_fuel_share")}
              </div>
            </div>
          </div>

          <!-- Route Stops & Highlights Grid -->
          <div class="grid grid-2" style="gap: 1.5rem; margin-bottom: 2rem;">
            
            <!-- Trip Specifications -->
            <div style="padding: 1.5rem; border-radius: 10px; background: var(--bg-surface); border: 1px solid var(--border-subtle);">
              <h3 style="font-size: 1.05rem; font-weight: 700; margin-bottom: 1rem; color: var(--text-main); display: flex; align-items: center; gap: 0.5rem;">
                <span>📋</span> ${t("details_trip_specs")}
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
                  <strong style="color: #16a34a;">1:1 Motorcycle Capacity</strong>
                </li>
                <li style="display: flex; justify-content: space-between;">
                  <span style="color: var(--text-light);">${t("find_card_helmet")}:</span>
                  <strong style="color: ${ride.helmet_provided ? '#16a34a' : 'var(--text-light)'};">
                    ${ride.helmet_provided ? `🪖 ${t("find_helmet_provided")}` : t("find_bring_helmet")}
                  </strong>
                </li>
              </ul>
            </div>

            <!-- Motorcycle Specs -->
            <div style="padding: 1.5rem; border-radius: 10px; background: var(--bg-surface); border: 1px solid var(--border-subtle);">
              <h3 style="font-size: 1.05rem; font-weight: 700; margin-bottom: 1rem; color: var(--text-main); display: flex; align-items: center; gap: 0.5rem;">
                <span>🏍️</span> ${t("details_motorcycle_specs")}
              </h3>
              <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.65rem; font-size: 0.88rem;">
                <li style="display: flex; justify-content: space-between;">
                  <span style="color: var(--text-light);">${t("rider_lbl_moto_brand")}:</span>
                  <strong style="color: var(--text-main);">${ride.motorcycle?.brand || "Motorcycle"}</strong>
                </li>
                <li style="display: flex; justify-content: space-between;">
                  <span style="color: var(--text-light);">${t("rider_lbl_moto_model")}:</span>
                  <strong style="color: var(--text-main);">${ride.motorcycle?.model || "Verified Bike"}</strong>
                </li>
                <li style="display: flex; justify-content: space-between;">
                  <span style="color: var(--text-light);">${t("rider_lbl_moto_color")}:</span>
                  <strong style="color: var(--text-main);">${ride.motorcycle?.color || "Standard"}</strong>
                </li>
                <li style="display: flex; justify-content: space-between;">
                  <span style="color: var(--text-light);">${t("details_vehicle_safety")}:</span>
                  <strong style="color: #16a34a;">✓ BRTA Vetted</strong>
                </li>
              </ul>
            </div>

          </div>

          <!-- Notes Section -->
          ${
            ride.notes
              ? `
                <div style="padding: 1.25rem 1.5rem; border-radius: 10px; background: rgba(37, 99, 235, 0.05); border: 1px solid rgba(37, 99, 235, 0.15); margin-bottom: 2rem;">
                  <strong style="font-size: 0.88rem; color: #2563eb; display: block; margin-bottom: 0.35rem;">
                    💬 ${t("details_rider_notes")}:
                  </strong>
                  <p style="font-size: 0.88rem; color: var(--text-main); margin: 0; line-height: 1.5;">
                    "${ride.notes}"
                  </p>
                </div>
              `
              : ""
          }

          <!-- Rider Community Profile Card -->
          <div style="padding: 1.5rem 1.75rem; border-radius: 12px; border: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; margin-bottom: 2rem;">
            <div style="display: flex; align-items: center; gap: 1.25rem;">
              <div style="width: 58px; height: 58px; border-radius: 50%; background: var(--primary); color: #fff; font-size: 1.5rem; font-weight: 800; display: flex; align-items: center; justify-content: center;">
                ${ride.rider?.profile_photo ? `<img src="${ride.rider.profile_photo}" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;">` : (ride.rider?.full_name ? ride.rider.full_name.charAt(0).toUpperCase() : 'R')}
              </div>
              <div>
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                  <h3 style="font-size: 1.15rem; font-weight: 700; color: var(--text-main); margin: 0;">
                    ${ride.rider?.full_name || "Verified Student"}
                  </h3>
                  <span class="badge badge-primary">✓ Verified Student</span>
                </div>
                <div style="font-size: 0.85rem; color: var(--text-light);">
                  ${ride.rider?.department ? `${ride.rider.department} • ` : ""}Daffodil International University
                </div>
                <div style="font-size: 0.85rem; color: var(--text-main); margin-top: 0.25rem;">
                  ⭐ <strong>${ride.rider?.rating_avg ? ride.rider.rating_avg.toFixed(1) : "5.0"}</strong> <span style="color: var(--text-light);">(${ride.rider?.rating_count || 0} reviews)</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Action Booking Button Area -->
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 1px solid var(--border-subtle); padding-top: 1.75rem;">
            <a href="#/find-ride" class="btn btn-outline">&larr; ${t("btn_cancel")}</a>

            ${
              isMyOwnRide
                ? `<span class="badge badge-primary" style="padding: 0.65rem 1.25rem; font-size: 0.95rem;">${t("details_own_ride_badge")}</span>`
                : isFull
                ? `<button class="btn btn-disabled" disabled style="padding: 0.75rem 2rem;">${t("details_status_filled")}</button>`
                : `<button id="open-booking-modal-btn" class="btn btn-primary" style="padding: 0.75rem 2.25rem; font-weight: 700; font-size: 1rem;">
                    ${t("details_btn_request_seat")} &rarr;
                  </button>`
            }
          </div>

        </div>
      `;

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
        modalAlert.style.background = isErr ? "rgba(239, 68, 68, 0.15)" : "rgba(22, 163, 74, 0.15)";
        modalAlert.style.color = isErr ? "#ef4444" : "#16a34a";
        modalAlert.textContent = msg;
      };

      if (openBtn && modal) {
        openBtn.addEventListener("click", () => {
          if (!isAuthenticated()) {
            window.location.hash = "#/login";
            return;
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
        if (submitBtn) submitBtn.disabled = true;

        const payload = {
          pickup_point: document.getElementById("booking-pickup-spot").value.trim(),
          note: document.getElementById("booking-note").value.trim() || null,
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
          if (submitBtn) submitBtn.disabled = false;
        }
      });

    })
    .catch((err) => {
      container.innerHTML = `<p style="color: var(--danger); text-align: center;">${t("details_failed_load")}</p>`;
    });
}

