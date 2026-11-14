import { getUser, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";

/**
 * Phase 4: Offer a Ride (Strict 1:1 Motorcycle University Corridor Commuting)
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

  // Pre-fill tomorrow morning at 8:30 AM
  const defaultTime = new Date();
  defaultTime.setHours(defaultTime.getHours() + 14);
  defaultTime.setMinutes(30);
  const isoTime = defaultTime.toISOString().slice(0, 16);

  return `
    <div class="offer-ride-page" style="padding: 3rem 0 5rem;">
      <div class="container" style="max-width: 860px;">
        
        <!-- Header Banner -->
        <div class="card" style="padding: 2.5rem; margin-bottom: 2rem; background: linear-gradient(135deg, var(--card-bg) 0%, rgba(22, 163, 74, 0.08) 100%); border-left: 5px solid var(--primary);">
          <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
            <span class="badge badge-primary">🏍️ ${t("offer_badge_campus_sharing")}</span>
            <span class="badge badge-live">1:1 Maximum Passenger Limit</span>
          </div>
          <h1 style="font-size: 2rem; font-weight: 800; color: var(--text-main); margin-bottom: 0.35rem;">
            ${t("offer_page_title")}
          </h1>
          <p style="color: var(--text-light); font-size: 0.95rem; line-height: 1.5; margin: 0;">
            ${t("offer_page_desc")}
          </p>
        </div>

        <div id="offer-alert" style="display: none; padding: 1rem 1.25rem; border-radius: 8px; margin-bottom: 1.5rem; font-size: 0.92rem;"></div>

        <!-- Offer Ride Form Card -->
        <div class="card" style="padding: 2.5rem;">
          <form id="offer-ride-form">
            
            <!-- Route Corridor Selection -->
            <div style="margin-bottom: 1.75rem;">
              <label class="form-label">${t("offer_lbl_corridor")} *</label>
              <select id="offer-corridor" class="form-input" required>
                <option value="" disabled selected>${t("offer_opt_select_corridor")}</option>
                <option value="Mirpur 10 - Ashulia">Mirpur 10 &harr; DIU Smart City (Ashulia)</option>
                <option value="Dhanmondi - Ashulia">Dhanmondi / Sobhanbag &harr; DIU Smart City (Ashulia)</option>
                <option value="Uttara - Ashulia">Uttara (House Building) &harr; DIU Smart City (Ashulia)</option>
                <option value="Mohakhali - Ashulia">Mohakhali / Kakoli &harr; DIU Smart City (Ashulia)</option>
                <option value="Gazipur - Ashulia">Gazipur Chowrasta &harr; DIU Smart City (Ashulia)</option>
                <option value="Savar / Baipayl - Ashulia">Savar / Baipayl &harr; DIU Smart City (Ashulia)</option>
                <option value="Other Campus Corridor">Other Verified Campus Route</option>
              </select>
            </div>

            <!-- Origin and Destination Specific Points -->
            <div class="grid grid-2" style="gap: 1.25rem; margin-bottom: 1.75rem;">
              <div>
                <label class="form-label">${t("offer_lbl_origin")} *</label>
                <input type="text" id="offer-origin" class="form-input" placeholder="${t("offer_placeholder_origin")}" required>
                <small style="color: var(--text-light); font-size: 0.78rem;">${t("offer_hint_origin")}</small>
              </div>
              <div>
                <label class="form-label">${t("offer_lbl_destination")} *</label>
                <input type="text" id="offer-destination" class="form-input" placeholder="${t("offer_placeholder_dest")}" value="DIU Knowledge Tower, Ashulia" required>
                <small style="color: var(--text-light); font-size: 0.78rem;">${t("offer_hint_dest")}</small>
              </div>
            </div>

            <!-- Schedule & Capacity Grid -->
            <div class="grid grid-2" style="gap: 1.25rem; margin-bottom: 1.75rem;">
              <div>
                <label class="form-label">${t("offer_lbl_departure_time")} *</label>
                <input type="datetime-local" id="offer-departure" class="form-input" value="${isoTime}" required>
              </div>
              <div>
                <label class="form-label">${t("offer_lbl_seats")}</label>
                <!-- Fixed strictly to 1:1 motorcycle capacity -->
                <input type="text" class="form-input" value="1 Seat (Strict 1:1 Safety Capacity)" disabled style="background: var(--bg-surface); opacity: 0.85; font-weight: 600;">
                <small style="color: #16a34a; font-size: 0.78rem; font-weight: 600;">✓ ${t("offer_hint_capacity_safe")}</small>
              </div>
            </div>

            <!-- Fuel Cost Contribution & Helmet Grid -->
            <div class="grid grid-2" style="gap: 1.25rem; margin-bottom: 1.75rem;">
              <div>
                <label class="form-label">${t("offer_lbl_contribution")} (BDT) *</label>
                <div style="position: relative;">
                  <span style="position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); font-weight: 700; color: var(--text-light);">৳</span>
                  <input type="number" id="offer-cost" class="form-input" style="padding-left: 2rem;" placeholder="e.g. 70" min="20" max="300" value="70" required>
                </div>
                <small style="color: var(--text-light); font-size: 0.78rem;">${t("offer_hint_fuel_subsidized")}</small>
              </div>

              <div>
                <label class="form-label">${t("offer_lbl_helmet_support")}</label>
                <div style="padding: 0.65rem 1rem; border: 1px solid var(--border-subtle); border-radius: 8px; background: var(--bg-surface); margin-top: 0.15rem;">
                  <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer; font-size: 0.9rem; margin: 0;">
                    <input type="checkbox" id="offer-helmet" checked>
                    <span>🪖 <strong>${t("offer_chk_provide_helmet")}</strong></span>
                  </label>
                </div>
              </div>
            </div>

            <!-- Rider Notes / Guidelines -->
            <div style="margin-bottom: 2rem;">
              <label class="form-label">${t("offer_lbl_notes")}</label>
              <textarea id="offer-notes" class="form-input" rows="3" placeholder="${t("offer_placeholder_notes")}"></textarea>
            </div>

            <!-- Submit Button Area -->
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 1px solid var(--border-subtle); padding-top: 1.5rem;">
              <a href="#/dashboard" class="btn btn-outline">&larr; ${t("btn_cancel")}</a>
              <button type="submit" id="offer-submit-btn" class="btn btn-primary" style="padding: 0.75rem 2.25rem; font-weight: 700;">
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
    alertBox.style.background = isError ? "rgba(239, 68, 68, 0.15)" : "rgba(22, 163, 74, 0.15)";
    alertBox.style.color = isError ? "#ef4444" : "#16a34a";
    alertBox.style.border = `1px solid ${isError ? "#ef4444" : "#16a34a"}`;
    alertBox.textContent = msg;
    window.scrollTo({ top: 100, behavior: "smooth" });
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("offer-submit-btn");
    if (btn) {
      btn.disabled = true;
      btn.textContent = t("publishing");
    }

    const payload = {
      corridor: document.getElementById("offer-corridor").value,
      origin: document.getElementById("offer-origin").value.trim(),
      destination: document.getElementById("offer-destination").value.trim(),
      departure_time: new Date(document.getElementById("offer-departure").value).toISOString(),
      contribution_bdt: parseInt(document.getElementById("offer-cost").value, 10) || 70,
      helmet_provided: document.getElementById("offer-helmet").checked,
      notes: document.getElementById("offer-notes").value.trim() || null,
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
        btn.textContent = t("offer_btn_publish_ride");
      }
    }
  });
}

