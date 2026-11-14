import { getUser, setAuth, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";

/**
 * Phase 4: Rider Application & BRTA Vetting Flow
 * Premium UI/UX redesigned for Varsity Chaka Student Mobility Platform.
 */
export function renderBecomeRiderPage() {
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

  const isAlreadyRider = Boolean(user && user.is_rider);
  const university = user?.university_name || "Daffodil International University (DIU)";

  return `
    <div class="become-rider-page" style="padding: 1.5rem 0 3.5rem;">
      <div class="container" style="max-width: 920px; margin: 0 auto; padding: 0 1rem; display: flex; flex-direction: column; gap: 1.5rem;">
        
        <!-- ========================================================
             A. PREMIUM HERO SECTION
             ======================================================== -->
        <div class="card" style="padding: 1.75rem 2rem; border-radius: 1rem; border-left: 5px solid #10b981; background: var(--bg-card); box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04); position: relative; overflow: hidden;">
          <div style="display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; margin-bottom: 0.65rem;">
            <span class="badge" style="background: rgba(16, 185, 129, 0.12); color: #10b981; font-weight: 700; font-size: 0.72rem; padding: 0.25rem 0.65rem; border-radius: 9999px; display: inline-flex; align-items: center; gap: 0.35rem;">
              🏍️ ${t("rider_badge_community")}
            </span>
            <span class="badge" style="background: rgba(99, 102, 241, 0.12); color: #6366f1; font-weight: 700; font-size: 0.72rem; padding: 0.25rem 0.65rem; border-radius: 9999px; display: inline-flex; align-items: center; gap: 0.35rem;">
              🏛️ ${university}
            </span>
            ${user?.is_verified ? `
              <span class="badge" style="background: rgba(16, 185, 129, 0.1); color: #10b981; font-weight: 700; font-size: 0.72rem; padding: 0.25rem 0.65rem; border-radius: 9999px;">
                ✓ ${t("rider_verified_badge")}
              </span>
            ` : ''}
          </div>

          <h1 style="font-size: 1.65rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.35rem; line-height: 1.25;">
            ${isAlreadyRider ? t("rider_already_rider_title") : t("rider_application_title")}
          </h1>
          <p style="color: var(--text-light); font-size: 0.88rem; line-height: 1.5; margin: 0; max-width: 720px;">
            ${t("rider_application_desc")}
          </p>
        </div>

        ${
          isAlreadyRider
            ? `
              <!-- Already Verified State -->
              <div class="card" style="padding: 3rem 2rem; text-align: center; border-radius: 1rem; background: var(--bg-card); box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);">
                <div style="width: 4rem; height: 4rem; border-radius: 1rem; background: rgba(16, 185, 129, 0.12); color: #10b981; font-size: 2rem; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.25rem;">
                  ✓
                </div>
                <h2 style="font-size: 1.4rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.5rem;">
                  ${t("rider_already_verified_heading")}
                </h2>
                <p style="color: var(--text-light); font-size: 0.9rem; max-width: 520px; margin: 0 auto 1.75rem; line-height: 1.5;">
                  ${t("rider_already_verified_text")}
                </p>
                <div style="display: flex; justify-content: center; gap: 0.85rem; flex-wrap: wrap;">
                  <a href="#/offer-ride" class="btn btn-primary" style="min-height: 44px; padding: 0.65rem 1.75rem; border-radius: 0.65rem; font-weight: 700;">
                    ${t("dash_btn_offer_ride")}
                  </a>
                  <a href="#/my-motorcycles" class="btn btn-outline" style="min-height: 44px; padding: 0.65rem 1.75rem; border-radius: 0.65rem; font-weight: 700;">
                    ${t("nav_my_motorcycles")}
                  </a>
                </div>
              </div>
            `
            : `
              <!-- Application Alert Notification Box -->
              <div id="rider-app-alert" style="display: none; padding: 0.9rem 1.25rem; border-radius: 0.65rem; font-size: 0.88rem; font-weight: 600;"></div>

              <!-- ========================================================
                   B. MULTI-SECTION APPLICATION FORM CARD
                   ======================================================== -->
              <div class="card" style="padding: 2rem; border-radius: 1rem; background: var(--bg-card); box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);">
                <form id="rider-apply-form" style="display: flex; flex-direction: column; gap: 2rem;">
                  
                  <!-- STEP 1: BRTA Driving License Details -->
                  <div style="display: flex; flex-direction: column; gap: 1.25rem; border-bottom: 1px solid var(--border-subtle); padding-bottom: 1.75rem;">
                    <div>
                      <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                        <span class="form-step-badge">${t("rider_badge_step1")}</span>
                        <h3 style="font-size: 1.15rem; font-weight: 800; color: var(--text-main); margin: 0;">
                          ${t("rider_step1_title")}
                        </h3>
                      </div>
                      <p style="font-size: 0.82rem; color: var(--text-light); margin: 0.2rem 0 0; line-height: 1.4;">
                        ${t("rider_step1_desc")}
                      </p>
                    </div>

                    <div class="offer-grid-two">
                      <div class="offer-field-group">
                        <label class="offer-label" for="rider-license-no">
                          <span>🪪</span>
                          <span>${t("rider_lbl_license_no")}</span>
                          <span style="color: #ef4444;">*</span>
                        </label>
                        <input type="text" id="rider-license-no" class="offer-input" placeholder="e.g. DK01234567" required autocomplete="off">
                        <span class="offer-helper">${t("rider_license_hint")}</span>
                      </div>

                      <div class="offer-field-group">
                        <label class="offer-label" for="rider-license-expiry">
                          <span>📅</span>
                          <span>${t("rider_lbl_license_expiry")}</span>
                          <span style="color: #ef4444;">*</span>
                        </label>
                        <input type="date" id="rider-license-expiry" class="offer-input" required>
                        <span class="offer-helper">${t("moto_field_expiry_hint") || "Must be valid for campus ride scheduling"}</span>
                      </div>
                    </div>
                  </div>

                  <!-- STEP 2: Primary Motorcycle Details -->
                  <div style="display: flex; flex-direction: column; gap: 1.25rem; border-bottom: 1px solid var(--border-subtle); padding-bottom: 1.75rem;">
                    <div>
                      <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                        <span class="form-step-badge">${t("rider_badge_step2")}</span>
                        <h3 style="font-size: 1.15rem; font-weight: 800; color: var(--text-main); margin: 0;">
                          ${t("rider_step2_title")}
                        </h3>
                      </div>
                      <p style="font-size: 0.82rem; color: var(--text-light); margin: 0.2rem 0 0; line-height: 1.4;">
                        ${t("rider_step2_desc")}
                      </p>
                    </div>

                    <!-- Brand & Model -->
                    <div class="offer-grid-two">
                      <div class="offer-field-group">
                        <label class="offer-label" for="rider-moto-brand">
                          <span>🏷️</span>
                          <span>${t("rider_lbl_moto_brand")}</span>
                          <span style="color: #ef4444;">*</span>
                        </label>
                        <input type="text" id="rider-moto-brand" class="offer-input" placeholder="e.g. Yamaha, Honda, Suzuki" required autocomplete="off">
                      </div>

                      <div class="offer-field-group">
                        <label class="offer-label" for="rider-moto-model">
                          <span>🏍️</span>
                          <span>${t("rider_lbl_moto_model")}</span>
                          <span style="color: #ef4444;">*</span>
                        </label>
                        <input type="text" id="rider-moto-model" class="offer-input" placeholder="e.g. FZS V3, CB Hornet 160R" required autocomplete="off">
                      </div>
                    </div>

                    <!-- Plate, Color, CC -->
                    <div class="grid-three-moto">
                      <div class="offer-field-group">
                        <label class="offer-label" for="rider-moto-plate">
                          <span>🔢</span>
                          <span>${t("rider_lbl_license_plate")}</span>
                          <span style="color: #ef4444;">*</span>
                        </label>
                        <input type="text" id="rider-moto-plate" class="offer-input" placeholder="e.g. Dhaka Metro-La 12-3456" required autocomplete="off">
                      </div>

                      <div class="offer-field-group">
                        <label class="offer-label" for="rider-moto-color">
                          <span>🎨</span>
                          <span>${t("rider_lbl_moto_color")}</span>
                          <span style="color: #ef4444;">*</span>
                        </label>
                        <input type="text" id="rider-moto-color" class="offer-input" placeholder="e.g. Matte Black" required autocomplete="off">
                      </div>

                      <div class="offer-field-group">
                        <label class="offer-label" for="rider-moto-cc">
                          <span>⚙️</span>
                          <span>${t("rider_lbl_moto_cc")}</span>
                        </label>
                        <input type="number" id="rider-moto-cc" class="offer-input" placeholder="150" min="50" max="500">
                      </div>
                    </div>
                  </div>

                  <!-- STEP 3: Safety & Community Commitment Cards -->
                  <div style="display: flex; flex-direction: column; gap: 1.25rem;">
                    <div>
                      <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                        <span class="form-step-badge">${t("rider_badge_step3")}</span>
                        <h3 style="font-size: 1.15rem; font-weight: 800; color: var(--text-main); margin: 0;">
                          ${t("rider_step3_title")}
                        </h3>
                      </div>
                      <p style="font-size: 0.82rem; color: var(--text-light); margin: 0.2rem 0 0; line-height: 1.4;">
                        ${t("rider_pledge_card_hint")}
                      </p>
                    </div>
                    
                    <div style="display: flex; flex-direction: column; gap: 0.85rem;">
                      
                      <!-- Commitment 1 -->
                      <label class="form-commitment-card" for="rider-pledge-capacity">
                        <input type="checkbox" id="rider-pledge-capacity" required>
                        <div style="min-width: 0; flex: 1;">
                          <div style="font-size: 0.88rem; font-weight: 700; color: var(--text-main); line-height: 1.35;">
                            🛡️ <strong>${t("rider_pledge_1_bold")}</strong>
                          </div>
                          <div style="font-size: 0.78rem; color: var(--text-light); margin-top: 0.25rem; line-height: 1.4;">
                            ${t("rider_pledge_1_text")}
                          </div>
                        </div>
                      </label>

                      <!-- Commitment 2 -->
                      <label class="form-commitment-card" for="rider-pledge-helmet">
                        <input type="checkbox" id="rider-pledge-helmet" required>
                        <div style="min-width: 0; flex: 1;">
                          <div style="font-size: 0.88rem; font-weight: 700; color: var(--text-main); line-height: 1.35;">
                            🪖 <strong>${t("rider_pledge_2_bold")}</strong>
                          </div>
                          <div style="font-size: 0.78rem; color: var(--text-light); margin-top: 0.25rem; line-height: 1.4;">
                            ${t("rider_pledge_2_text")}
                          </div>
                        </div>
                      </label>

                      <!-- Commitment 3 -->
                      <label class="form-commitment-card" for="rider-pledge-cost">
                        <input type="checkbox" id="rider-pledge-cost" required>
                        <div style="min-width: 0; flex: 1;">
                          <div style="font-size: 0.88rem; font-weight: 700; color: var(--text-main); line-height: 1.35;">
                            🤝 <strong>${t("rider_pledge_3_bold")}</strong>
                          </div>
                          <div style="font-size: 0.78rem; color: var(--text-light); margin-top: 0.25rem; line-height: 1.4;">
                            ${t("rider_pledge_3_text")}
                          </div>
                        </div>
                      </label>

                    </div>
                  </div>

                  <!-- ACTION AREA FOOTER -->
                  <div class="offer-footer-actions" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 1px solid var(--border-subtle); padding-top: 1.5rem; margin-top: 0.5rem;">
                    <a href="#/dashboard" class="btn btn-outline" style="min-height: 44px; padding: 0.65rem 1.35rem; font-size: 0.88rem; font-weight: 700; border-radius: 0.65rem; text-decoration: none;">
                      &larr; ${t("btn_cancel")}
                    </a>
                    <button type="submit" id="rider-submit-btn" class="btn btn-primary" style="min-height: 44px; padding: 0.75rem 2.25rem; font-size: 0.92rem; font-weight: 700; border-radius: 0.65rem; background: linear-gradient(135deg, #10b981 0%, #0f766e 100%); border: none; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.35); cursor: pointer;">
                      ${t("rider_btn_submit_application")}
                    </button>
                  </div>

                </form>
              </div>
            `
        }

      </div>
    </div>
  `;
}

export function initBecomeRiderEvents() {
  const form = document.getElementById("rider-apply-form");
  if (!form) return;

  const alertBox = document.getElementById("rider-app-alert");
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
    const btn = document.getElementById("rider-submit-btn");
    const originalText = btn ? btn.textContent : t("rider_btn_submit_application");
    if (btn) {
      btn.disabled = true;
      btn.textContent = t("submitting");
    }

    const payload = {
      driving_license_number: document.getElementById("rider-license-no").value.trim(),
      driving_license_expiry: document.getElementById("rider-license-expiry").value,
      motorcycle_brand: document.getElementById("rider-moto-brand").value.trim(),
      motorcycle_model: document.getElementById("rider-moto-model").value.trim(),
      license_plate: document.getElementById("rider-moto-plate").value.trim(),
      motorcycle_color: document.getElementById("rider-moto-color").value.trim(),
      motorcycle_cc: parseInt(document.getElementById("rider-moto-cc").value, 10) || 150,
    };

    try {
      const res = await fetchWithAuth("/api/v1/users/apply-rider", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        setAuth(null, data);
        showAlert(t("rider_application_success"));
        setTimeout(() => {
          window.location.hash = "#/offer-ride";
        }, 1500);
      } else {
        showAlert(data.detail || t("rider_application_failed"), true);
      }
    } catch (err) {
      showAlert(t("rider_application_failed"), true);
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = originalText;
      }
    }
  });
}
