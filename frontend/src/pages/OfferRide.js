import { getUser, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";

/**
 * Phase 5: Offer a Ride (Strict 1:1 Motorcycle University Corridor Commuting)
 * Verified Rider Exclusive - Functional with motorcycle selection and route validation.
 */
export function renderOfferRidePage() {
  const user = getUser();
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

  // Gate check: Verified Rider requirement
  const isVerifiedRider = Boolean(user && user.is_rider && user.rider_verification_status === "approved");
  if (!isVerifiedRider) {
    return `
      <div class="offer-ride-page" style="padding: 2rem 0 4rem;">
        <div class="container" style="max-width: 800px; margin: 0 auto; padding: 0 1rem;">
          <div class="card" style="padding: 3rem 2rem; border-radius: 1rem; text-align: center; background: var(--bg-card); box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05); border-top: 5px solid #f59e0b;">
            <div style="width: 4rem; height: 4rem; border-radius: 50%; background: rgba(245, 158, 11, 0.15); color: #f59e0b; display: flex; align-items: center; justify-content: center; font-size: 2rem; margin: 0 auto 1.5rem;">
              🛡️
            </div>
            <h2 style="font-size: 1.6rem; font-weight: 800; color: var(--text-main); margin-bottom: 0.75rem;">
              ${t("offer_not_verified_title")}
            </h2>
            <p style="color: var(--text-light); font-size: 0.95rem; line-height: 1.6; max-width: 540px; margin: 0 auto 2rem;">
              ${t("offer_not_verified_desc")}
            </p>
            <div style="display: flex; justify-content: center; gap: 1rem; flex-wrap: wrap;">
              <a href="#/become-a-rider" class="btn btn-primary" style="padding: 0.75rem 1.75rem; font-weight: 700;">
                🏍️ ${t("offer_btn_become_rider")}
              </a>
              <a href="#/dashboard" class="btn btn-outline" style="padding: 0.75rem 1.5rem; font-weight: 700;">
                ${t("btn_back_dashboard") || "Return to Dashboard"}
              </a>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // Pre-fill tomorrow morning at 8:30 AM
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowDateStr = tomorrow.toISOString().split("T")[0];
  const todayDateStr = new Date().toISOString().split("T")[0];

  return `
    <div class="offer-ride-page" style="padding: 1.5rem 0 3.5rem;">
      <div class="container" style="max-width: 920px; margin: 0 auto; padding: 0 1rem; display: flex; flex-direction: column; gap: 1.5rem;">
        
        <!-- HERO BANNER -->
        <div class="card" style="padding: 1.75rem 2rem; border-radius: 1rem; border-left: 5px solid #10b981; background: var(--bg-card); box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04); position: relative; overflow: hidden;">
          <div style="display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; margin-bottom: 0.65rem;">
            <span class="badge" style="background: rgba(16, 185, 129, 0.12); color: #10b981; font-weight: 700; font-size: 0.72rem; padding: 0.25rem 0.65rem; border-radius: 9999px; display: inline-flex; align-items: center; gap: 0.35rem;">
              🏍️ ${t("offer_badge_campus_sharing")}
            </span>
            <span class="badge" style="background: rgba(99, 102, 241, 0.12); color: #6366f1; font-weight: 700; font-size: 0.72rem; padding: 0.25rem 0.65rem; border-radius: 9999px; display: inline-flex; align-items: center; gap: 0.35rem;">
              🛡️ ${t("offer_badge_limit")}
            </span>
            <span class="badge" style="background: rgba(16, 185, 129, 0.12); color: #10b981; font-weight: 700; font-size: 0.72rem; padding: 0.25rem 0.65rem; border-radius: 9999px;">
              ✓ Verified Rider
            </span>
          </div>

          <h1 style="font-size: 1.65rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.35rem; line-height: 1.25;">
            ${t("offer_page_title")}
          </h1>
          <p style="color: var(--text-light); font-size: 0.88rem; line-height: 1.5; margin: 0; max-width: 680px;">
            ${t("offer_page_desc")}
          </p>
        </div>

        <!-- Alert Notification Box -->
        <div id="offer-alert" style="display: none; padding: 0.9rem 1.25rem; border-radius: 0.65rem; font-size: 0.88rem; font-weight: 600;"></div>

        <!-- MAIN FORM CARD -->
        <div class="card" style="padding: 2rem; border-radius: 1rem; background: var(--bg-card); box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);">
          <form id="offer-ride-form" style="display: flex; flex-direction: column; gap: 1.5rem;">
            
            <!-- ROW 1: University Corridor & Registered Motorcycle Selection -->
            <div class="offer-grid-two">
              <!-- Travel Corridor -->
              <div class="offer-field-group">
                <label class="offer-label" for="offer-corridor">
                  <span>🗺️</span>
                  <span>${t("offer_lbl_corridor")}</span>
                  <span style="color: #ef4444;">*</span>
                </label>
                <select id="offer-corridor" class="offer-select" required>
                  <option value="" disabled selected>${t("offer_opt_select_corridor")}</option>
                  <option value="Mirpur 10 - Ashulia">Mirpur 10 ⇄ DIU Smart City (Ashulia)</option>
                  <option value="Dhanmondi - Ashulia">Dhanmondi / Sobhanbag ⇄ DIU Smart City (Ashulia)</option>
                  <option value="Uttara - Ashulia">Uttara (House Building) ⇄ DIU Smart City (Ashulia)</option>
                  <option value="Mohakhali - Ashulia">Mohakhali / Kakoli ⇄ DIU Smart City (Ashulia)</option>
                  <option value="Gazipur - Ashulia">Gazipur Chowrasta ⇄ DIU Smart City (Ashulia)</option>
                  <option value="Savar / Baipayl - Ashulia">Savar / Baipayl ⇄ DIU Smart City (Ashulia)</option>
                  <option value="Custom Corridor">Custom University Corridor</option>
                </select>
              </div>

              <!-- Registered Motorcycle Selector -->
              <div class="offer-field-group">
                <label class="offer-label" for="offer-motorcycle">
                  <span>🏍️</span>
                  <span>${t("offer_lbl_motorcycle")}</span>
                  <span style="color: #ef4444;">*</span>
                </label>
                <select id="offer-motorcycle" class="offer-select" required>
                  <option value="" disabled selected>${t("offer_opt_select_motorcycle")}</option>
                </select>
                <span id="moto-helper-msg" class="offer-helper"></span>
              </div>
            </div>

            <!-- ROW 2: Pickup Origin & Drop-off Destination -->
            <div class="offer-grid-two">
              <!-- Specific Pickup Location -->
              <div class="offer-field-group">
                <label class="offer-label" for="offer-origin">
                  <span>📍</span>
                  <span>${t("offer_lbl_origin")}</span>
                  <span style="color: #ef4444;">*</span>
                </label>
                <input type="text" id="offer-origin" class="offer-input" placeholder="${t("offer_placeholder_origin")}" required autocomplete="off">
                <span class="offer-helper">${t("offer_hint_origin")}</span>
              </div>

              <!-- Drop-off Destination -->
              <div class="offer-field-group">
                <label class="offer-label" for="offer-destination">
                  <span>🏛️</span>
                  <span>${t("offer_lbl_destination")}</span>
                  <span style="color: #ef4444;">*</span>
                </label>
                <input type="text" id="offer-destination" class="offer-input" placeholder="${t("offer_placeholder_dest")}" value="DIU Knowledge Tower, Ashulia" required autocomplete="off">
                <span class="offer-helper">${t("offer_hint_dest")}</span>
              </div>
            </div>

            <!-- ROW 3: Departure Date & Departure Time -->
            <div class="offer-grid-two">
              <!-- Departure Date -->
              <div class="offer-field-group">
                <label class="offer-label" for="offer-date">
                  <span>📅</span>
                  <span>${t("offer_lbl_date")}</span>
                  <span style="color: #ef4444;">*</span>
                </label>
                <input type="date" id="offer-date" class="offer-input" min="${todayDateStr}" value="${tomorrowDateStr}" required>
              </div>

              <!-- Departure Time -->
              <div class="offer-field-group">
                <label class="offer-label" for="offer-time">
                  <span>⏰</span>
                  <span>${t("offer_lbl_time")}</span>
                  <span style="color: #ef4444;">*</span>
                </label>
                <input type="time" id="offer-time" class="offer-input" value="08:30" required>
                <span class="offer-helper">${t("offer_hint_departure_time")}</span>
              </div>
            </div>

            <!-- ROW 4: Available Seats & Fuel Cost Sharing -->
            <div class="offer-grid-two">
              <!-- Available Seats Input -->
              <div class="offer-field-group">
                <label class="offer-label" for="offer-seats">
                  <span>👤</span>
                  <span>${t("offer_lbl_seats")}</span>
                  <span style="color: #ef4444;">*</span>
                </label>
                <div style="display: flex; align-items: center; gap: 0.75rem;">
                  <input type="number" id="offer-seats" class="offer-input" min="1" max="2" value="1" style="max-width: 120px;" required>
                  <span style="font-size: 0.8rem; color: #10b981; font-weight: 700; background: rgba(16, 185, 129, 0.12); padding: 0.35rem 0.75rem; border-radius: 6px;">
                    🛡️ Strict 1:1 Safety Policy
                  </span>
                </div>
                <span class="offer-helper">${t("offer_hint_capacity_safe")}</span>
              </div>

              <!-- Fuel Cost-Sharing Contribution -->
              <div class="offer-field-group">
                <label class="offer-label" for="offer-cost">
                  <span>⛽</span>
                  <span>${t("offer_lbl_contribution")} (BDT)</span>
                  <span style="color: #ef4444;">*</span>
                </label>
                <div class="offer-currency-wrap">
                  <span class="offer-currency-symbol">৳</span>
                  <input type="number" id="offer-cost" class="offer-input offer-currency-input" placeholder="70" min="20" max="300" value="70" required>
                </div>
                <div id="offer-cost-estimate-card" style="margin-top: 0.5rem;"></div>
                <span class="offer-helper">${t("offer_hint_fuel_subsidized")}</span>
              </div>
            </div>

            <!-- ROW 5: Safety Helmet Commitment & Optional Notes -->
            <div class="offer-grid-two">
              <!-- Passenger Helmet Option -->
              <div class="offer-field-group">
                <label class="offer-label">
                  <span>🪖</span>
                  <span>${t("offer_lbl_helmet_support")}</span>
                </label>
                <label class="offer-safety-card" for="offer-helmet">
                  <input type="checkbox" id="offer-helmet" checked>
                  <div style="min-width: 0; flex: 1;">
                    <div style="font-weight: 700; font-size: 0.86rem; color: var(--text-main);">
                      ${t("offer_chk_provide_helmet")}
                    </div>
                    <div style="font-size: 0.74rem; color: var(--text-light); margin-top: 0.15rem;">
                      ${t("offer_hint_helmet")}
                    </div>
                  </div>
                </label>
              </div>

              <!-- Rider Notes -->
              <div class="offer-field-group">
                <label class="offer-label" for="offer-notes">
                  <span>📝</span>
                  <span>${t("offer_lbl_notes")}</span>
                </label>
                <textarea id="offer-notes" class="offer-textarea" rows="2" placeholder="${t("offer_placeholder_notes")}"></textarea>
                <span class="offer-helper">${t("offer_hint_notes")}</span>
              </div>
            </div>

            <!-- FORM FOOTER ACTIONS -->
            <div class="offer-footer-actions" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 1px solid var(--border-subtle); padding-top: 1.5rem; margin-top: 0.5rem;">
              <a href="#/dashboard" class="btn btn-outline" style="min-height: 44px; padding: 0.65rem 1.35rem; font-size: 0.88rem; font-weight: 700; border-radius: 0.65rem; text-decoration: none;">
                &larr; ${t("offer_btn_cancel")}
              </a>
              <button type="submit" id="offer-submit-btn" class="btn btn-primary" style="min-height: 44px; padding: 0.75rem 2.25rem; font-size: 0.92rem; font-weight: 700; border-radius: 0.65rem; background: linear-gradient(135deg, #10b981 0%, #0f766e 100%); border: none; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.35); cursor: pointer;">
                ${t("offer_btn_publish_ride")}
              </button>
            </div>

          </form>
        </div>

      </div>
    </div>
  `;
}

export function initOfferRideEvents() {
  const form = document.getElementById("offer-ride-form");
  if (!form) return;

  const alertBox = document.getElementById("offer-alert");
  const showAlert = (msg, isError = false) => {
    if (!alertBox) return;
    alertBox.style.display = "block";
    alertBox.style.background = isError ? "rgba(239, 68, 68, 0.12)" : "rgba(16, 185, 129, 0.12)";
    alertBox.style.color = isError ? "#ef4444" : "#10b981";
    alertBox.style.border = `1.5px solid ${isError ? "rgba(239, 68, 68, 0.3)" : "rgba(16, 185, 129, 0.3)"}`;
    alertBox.textContent = msg;
    window.scrollTo({ top: 80, behavior: "smooth" });
  };

  // Load user's registered motorcycles
  const motoSelect = document.getElementById("offer-motorcycle");
  const motoHelper = document.getElementById("moto-helper-msg");
  fetchWithAuth("/api/v1/motorcycles")
    .then((res) => (res.ok ? res.json() : []))
    .then((bikes) => {
      if (!motoSelect) return;
      if (!bikes || bikes.length === 0) {
        motoSelect.innerHTML = `<option value="" disabled selected>${t("offer_no_motorcycle_warning")}</option>`;
        if (motoHelper) {
          motoHelper.innerHTML = `<a href="#/motorcycles" style="color: #ef4444; font-weight: 700; text-decoration: underline;">${t("offer_btn_manage_motorcycles")} &rarr;</a>`;
        }
        return;
      }

      motoSelect.innerHTML = bikes
        .map(
          (b) => `
          <option value="${b.id}" ${b.is_active ? "selected" : ""}>
            ${b.brand} ${b.model} (${b.license_plate}) ${b.is_active ? "• Active" : ""}
          </option>
        `
        )
        .join("");

      if (motoHelper) {
        motoHelper.textContent = `${bikes.length} registered motorcycle(s) available.`;
      }
    })
    .catch(() => {
      if (motoHelper) motoHelper.textContent = "Unable to load motorcycles.";
    });

  // Dynamic Fare & ETA Estimation (Phase 8)
  const originInput = document.getElementById("offer-origin");
  const destInput = document.getElementById("offer-destination");
  const corridorSelect = document.getElementById("offer-corridor");
  const costInput = document.getElementById("offer-cost");
  const estimateCard = document.getElementById("offer-cost-estimate-card");

  let debounceTimer = null;
  const updateFareEstimate = async () => {
    const origin = originInput ? originInput.value.trim() : "";
    const destination = destInput ? destInput.value.trim() : "";
    const corridor = corridorSelect ? corridorSelect.value.trim() : "";
    if (!origin || !destination || origin.length < 2 || destination.length < 2) {
      if (estimateCard) estimateCard.innerHTML = "";
      return;
    }
    try {
      const res = await fetchWithAuth(
        `/api/v1/rides/estimate-cost?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}${corridor ? `&corridor=${encodeURIComponent(corridor)}` : ""}`
      );
      if (res.ok) {
        const est = await res.json();
        const maxSplit = Math.min(250, Math.round(est.suggested_contribution_bdt * 1.2));
        if (costInput) {
          costInput.max = maxSplit;
          costInput.min = 25;
          if (!costInput.value || parseInt(costInput.value, 10) > maxSplit) {
            costInput.value = est.suggested_contribution_bdt;
          }
        }
        if (estimateCard) {
          estimateCard.innerHTML = `
            <div style="background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.25); border-radius: 8px; padding: 0.75rem; font-size: 0.82rem; margin-top: 0.4rem;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;">
                <span style="font-weight: 700; color: #10b981;">⛽ Fair Peer Split: ৳${est.suggested_contribution_bdt}</span>
                <span style="font-size: 0.75rem; color: var(--text-light);">${est.distance_km} km • ~${est.eta_minutes} mins</span>
              </div>
              <div style="font-size: 0.75rem; color: var(--text-muted); line-height: 1.4;">
                Full fuel cost: ৳${est.total_fuel_cost_bdt} (${est.fuel_liters_needed}L). 50% fair passenger split is ৳${est.suggested_contribution_bdt} (max ceiling: ৳${maxSplit}).
              </div>
              <div style="font-size: 0.73rem; color: #3b82f6; margin-top: 0.25rem;">
                ⚡ Passenger saves ~৳${est.student_savings_bdt} compared to commercial ride-hailing (~৳${est.commercial_alternative_bdt}).
              </div>
            </div>
          `;
        }
      }
    } catch (e) {
      // silently handle
    }
  };

  const scheduleEstimate = () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(updateFareEstimate, 400);
  };

  if (originInput) originInput.addEventListener("input", scheduleEstimate);
  if (destInput) destInput.addEventListener("input", scheduleEstimate);
  if (corridorSelect) corridorSelect.addEventListener("change", () => {
    const cVal = corridorSelect.value;
    if (cVal && cVal.includes(" - ")) {
      const parts = cVal.split(" - ");
      if (originInput && (!originInput.value || originInput.value.length < 3)) originInput.value = parts[0].trim();
      if (destInput && (!destInput.value || destInput.value.length < 3)) destInput.value = parts[1].trim();
    }
    scheduleEstimate();
  });

  scheduleEstimate();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const origin = document.getElementById("offer-origin").value.trim();
    const destination = document.getElementById("offer-destination").value.trim();
    const dateVal = document.getElementById("offer-date").value;
    const timeVal = document.getElementById("offer-time").value;
    const seatsVal = parseInt(document.getElementById("offer-seats").value, 10);
    const motoVal = document.getElementById("offer-motorcycle").value;

    // Validation 1: Pickup and Destination cannot be the same
    if (origin.toLowerCase() === destination.toLowerCase()) {
      showAlert(t("offer_err_same_location") || "Pickup location and destination cannot be identical.", true);
      return;
    }

    // Validation 2: Available seats must be positive
    if (!seatsVal || seatsVal < 1) {
      showAlert("Available seats must be a positive number (1 or 2).", true);
      return;
    }

    // Validation 3: Departure Date and Time must be in the future
    const departureIso = new Date(`${dateVal}T${timeVal}:00`).toISOString();
    if (new Date(departureIso) <= new Date()) {
      showAlert(t("offer_err_past_datetime") || "Departure time must be in the future.", true);
      return;
    }

    const btn = document.getElementById("offer-submit-btn");
    const originalText = btn ? btn.textContent : t("offer_btn_publish_ride");
    if (btn) {
      btn.disabled = true;
      btn.textContent = t("publishing") || "Publishing...";
    }

    const payload = {
      corridor: document.getElementById("offer-corridor").value || `${origin} - ${destination}`,
      origin: origin,
      destination: destination,
      departure_time: departureIso,
      available_seats: seatsVal,
      contribution_bdt: parseInt(document.getElementById("offer-cost").value, 10) || 70,
      helmet_provided: document.getElementById("offer-helmet").checked,
      notes: document.getElementById("offer-notes").value.trim() || null,
      motorcycle_id: motoVal ? parseInt(motoVal, 10) : null,
    };

    try {
      const res = await fetchWithAuth("/api/v1/rides", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        showAlert(t("offer_published_success"));
        setTimeout(() => {
          window.location.hash = "#/my-rides";
        }, 1200);
      } else {
        showAlert(data.detail || t("offer_publish_failed"), true);
      }
    } catch (err) {
      showAlert(t("offer_publish_failed"), true);
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = originalText;
      }
    }
  });
}
