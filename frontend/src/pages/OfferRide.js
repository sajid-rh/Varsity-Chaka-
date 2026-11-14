import { getUser, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";

/**
 * Phase 4: Offer a Ride (Strict 1:1 Motorcycle University Corridor Commuting)
 * Premium UI/UX polish adhering to Varsity Chaka modern SaaS dashboard design.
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
    <div class="offer-ride-page" style="padding: 1.5rem 0 3.5rem;">
      <div class="container" style="max-width: 920px; margin: 0 auto; padding: 0 1rem; display: flex; flex-direction: column; gap: 1.5rem;">
        
        <!-- ========================================================
             1. POLISHED HERO BANNER
             ======================================================== -->
        <div class="card" style="padding: 1.75rem 2rem; border-radius: 1rem; border-left: 5px solid #10b981; background: var(--bg-card); box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04); position: relative; overflow: hidden;">
          <div style="display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; margin-bottom: 0.65rem;">
            <span class="badge" style="background: rgba(16, 185, 129, 0.12); color: #10b981; font-weight: 700; font-size: 0.72rem; padding: 0.25rem 0.65rem; border-radius: 9999px; display: inline-flex; align-items: center; gap: 0.35rem;">
              🏍️ ${t("offer_badge_campus_sharing")}
            </span>
            <span class="badge" style="background: rgba(99, 102, 241, 0.12); color: #6366f1; font-weight: 700; font-size: 0.72rem; padding: 0.25rem 0.65rem; border-radius: 9999px; display: inline-flex; align-items: center; gap: 0.35rem;">
              🛡️ ${t("offer_badge_limit")}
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

        <!-- ========================================================
             2. MAIN OFFER RIDE FORM CARD
             ======================================================== -->
        <div class="card" style="padding: 2rem; border-radius: 1rem; background: var(--bg-card); box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);">
          <form id="offer-ride-form" style="display: flex; flex-direction: column; gap: 1.5rem;">
            
            <!-- FULL WIDTH: University Travel Corridor -->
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
                <option value="Other Campus Corridor">Other Verified Campus Route</option>
              </select>
            </div>

            <!-- TWO COLUMNS: BALANCED DESKTOP GRID -->
            <div class="offer-grid-two">
              
              <!-- LEFT COLUMN -->
              <div style="display: flex; flex-direction: column; gap: 1.35rem;">
                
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

                <!-- Departure Date & Time -->
                <div class="offer-field-group">
                  <label class="offer-label" for="offer-departure">
                    <span>⏰</span>
                    <span>${t("offer_lbl_departure_time")}</span>
                    <span style="color: #ef4444;">*</span>
                  </label>
                  <input type="datetime-local" id="offer-departure" class="offer-input" value="${isoTime}" required>
                  <span class="offer-helper">${t("offer_hint_departure_time")}</span>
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
                  <span class="offer-helper">${t("offer_hint_fuel_subsidized")}</span>
                </div>

                <!-- Rider Notes & Instructions -->
                <div class="offer-field-group">
                  <label class="offer-label" for="offer-notes">
                    <span>📝</span>
                    <span>${t("offer_lbl_notes")}</span>
                  </label>
                  <textarea id="offer-notes" class="offer-textarea" rows="3" placeholder="${t("offer_placeholder_notes")}"></textarea>
                  <span class="offer-helper">${t("offer_hint_notes")}</span>
                </div>

              </div>

              <!-- RIGHT COLUMN -->
              <div style="display: flex; flex-direction: column; gap: 1.35rem;">
                
                <!-- Drop-off Location / Campus Gate -->
                <div class="offer-field-group">
                  <label class="offer-label" for="offer-destination">
                    <span>🏛️</span>
                    <span>${t("offer_lbl_destination")}</span>
                    <span style="color: #ef4444;">*</span>
                  </label>
                  <input type="text" id="offer-destination" class="offer-input" placeholder="${t("offer_placeholder_dest")}" value="DIU Knowledge Tower, Ashulia" required autocomplete="off">
                  <span class="offer-helper">${t("offer_hint_dest")}</span>
                </div>

                <!-- Available Seats (Redesigned as Compact Informational Safety Card) -->
                <div class="offer-field-group">
                  <label class="offer-label">
                    <span>👤</span>
                    <span>${t("offer_lbl_seats")}</span>
                  </label>
                  <div class="offer-seats-card">
                    <div style="width: 2rem; height: 2rem; border-radius: 0.5rem; background: rgba(16, 185, 129, 0.16); color: #10b981; display: flex; align-items: center; justify-content: center; font-size: 1rem; flex-shrink: 0;">
                      🛡️
                    </div>
                    <div style="min-width: 0; flex: 1;">
                      <div style="font-weight: 800; font-size: 0.88rem; color: #10b981; line-height: 1.2;">
                        ${t("offer_seats_one_only")}
                      </div>
                      <div style="font-size: 0.74rem; color: var(--text-light); margin-top: 0.15rem;">
                        ${t("offer_seats_policy")}
                      </div>
                    </div>
                    <span style="font-size: 0.72rem; font-weight: 700; background: rgba(16, 185, 129, 0.15); color: #10b981; padding: 0.2rem 0.5rem; border-radius: 9999px; flex-shrink: 0;">
                      ✓ Max 1
                    </span>
                  </div>
                  <span class="offer-helper">${t("offer_hint_capacity_safe")}</span>
                </div>

                <!-- Passenger Safety Equipment (Redesigned into modern Safety Option Card) -->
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

              </div>

            </div>

            <!-- ========================================================
                 FORM FOOTER: CLEAR DIVIDER & RESPONSIVE ACTIONS
                 ======================================================== -->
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

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("offer-submit-btn");
    const originalText = btn ? btn.textContent : t("offer_btn_publish_ride");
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
        btn.textContent = originalText;
      }
    }
  });
}
