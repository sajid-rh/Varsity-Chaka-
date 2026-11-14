import { getUser, setAuth, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";

/**
 * Phase 4: Rider Application & BRTA Vetting Flow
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

  return `
    <div class="become-rider-page" style="padding: 3rem 0 5rem;">
      <div class="container" style="max-width: 860px;">
        
        <!-- Header Card -->
        <div class="card" style="padding: 2.5rem; margin-bottom: 2rem; background: linear-gradient(135deg, var(--card-bg) 0%, rgba(37, 99, 235, 0.08) 100%); border-left: 5px solid #2563eb;">
          <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
            <span class="badge" style="background: rgba(37, 99, 235, 0.15); color: #2563eb; font-weight: 700;">🏍️ ${t("rider_badge_community")}</span>
            <span class="badge badge-primary">${user?.university_name || "Daffodil International University"}</span>
          </div>
          <h1 style="font-size: 2rem; font-weight: 800; margin-bottom: 0.5rem; color: var(--text-main);">
            ${isAlreadyRider ? t("rider_already_rider_title") : t("rider_application_title")}
          </h1>
          <p style="color: var(--text-light); font-size: 0.95rem; line-height: 1.6; margin: 0;">
            ${t("rider_application_desc")}
          </p>
        </div>

        ${
          isAlreadyRider
            ? `
              <div class="card" style="padding: 2.5rem; text-align: center;">
                <div style="font-size: 3rem; margin-bottom: 1rem;">🎉</div>
                <h2 style="font-size: 1.5rem; font-weight: 700; color: #16a34a; margin-bottom: 0.5rem;">
                  ${t("rider_already_verified_heading")}
                </h2>
                <p style="color: var(--text-light); max-width: 500px; margin: 0 auto 1.5rem;">
                  ${t("rider_already_verified_text")}
                </p>
                <div style="display: flex; justify-content: center; gap: 1rem;">
                  <a href="#/offer-ride" class="btn btn-primary">${t("dash_btn_offer_ride")}</a>
                  <a href="#/my-motorcycles" class="btn btn-outline">${t("nav_my_motorcycles")}</a>
                </div>
              </div>
            `
            : `
              <!-- Application Form Card -->
              <div class="card" style="padding: 2.5rem;">
                
                <div id="rider-app-alert" style="display: none; padding: 1rem 1.25rem; border-radius: 8px; margin-bottom: 1.5rem; font-size: 0.92rem;"></div>

                <form id="rider-apply-form">
                  
                  <!-- Step 1: Driving License Information -->
                  <div style="margin-bottom: 2rem; border-bottom: 1px solid var(--border-subtle); padding-bottom: 1.75rem;">
                    <h3 style="font-size: 1.2rem; font-weight: 700; margin-bottom: 0.35rem; color: var(--text-main); display: flex; align-items: center; gap: 0.5rem;">
                      <span>1️⃣</span> ${t("rider_step1_title")}
                    </h3>
                    <p style="font-size: 0.85rem; color: var(--text-light); margin-bottom: 1.25rem;">
                      ${t("rider_step1_desc")}
                    </p>

                    <div class="grid grid-2" style="gap: 1.25rem;">
                      <div>
                        <label class="form-label">${t("rider_lbl_license_no")} *</label>
                        <input type="text" id="rider-license-no" class="form-input" placeholder="e.g. DK01234567" required>
                      </div>
                      <div>
                        <label class="form-label">${t("rider_lbl_license_expiry")} *</label>
                        <input type="date" id="rider-license-expiry" class="form-input" required>
                      </div>
                    </div>
                  </div>

                  <!-- Step 2: Primary Motorcycle Details -->
                  <div style="margin-bottom: 2rem; border-bottom: 1px solid var(--border-subtle); padding-bottom: 1.75rem;">
                    <h3 style="font-size: 1.2rem; font-weight: 700; margin-bottom: 0.35rem; color: var(--text-main); display: flex; align-items: center; gap: 0.5rem;">
                      <span>2️⃣</span> ${t("rider_step2_title")}
                    </h3>
                    <p style="font-size: 0.85rem; color: var(--text-light); margin-bottom: 1.25rem;">
                      ${t("rider_step2_desc")}
                    </p>

                    <div class="grid grid-2" style="gap: 1.25rem; margin-bottom: 1.25rem;">
                      <div>
                        <label class="form-label">${t("rider_lbl_moto_brand")} *</label>
                        <input type="text" id="rider-moto-brand" class="form-input" placeholder="e.g. Yamaha, Honda, Suzuki" required>
                      </div>
                      <div>
                        <label class="form-label">${t("rider_lbl_moto_model")} *</label>
                        <input type="text" id="rider-moto-model" class="form-input" placeholder="e.g. FZS V3, CB Hornet 160R" required>
                      </div>
                    </div>

                    <div class="grid grid-3" style="gap: 1.25rem;">
                      <div>
                        <label class="form-label">${t("rider_lbl_license_plate")} *</label>
                        <input type="text" id="rider-moto-plate" class="form-input" placeholder="e.g. Dhaka Metro-La 12-3456" required>
                      </div>
                      <div>
                        <label class="form-label">${t("rider_lbl_moto_color")} *</label>
                        <input type="text" id="rider-moto-color" class="form-input" placeholder="e.g. Matte Black" required>
                      </div>
                      <div>
                        <label class="form-label">${t("rider_lbl_moto_cc")}</label>
                        <input type="number" id="rider-moto-cc" class="form-input" placeholder="e.g. 150">
                      </div>
                    </div>
                  </div>

                  <!-- Step 3: Safety & Community Pledge -->
                  <div style="margin-bottom: 2rem;">
                    <h3 style="font-size: 1.2rem; font-weight: 700; margin-bottom: 0.35rem; color: var(--text-main); display: flex; align-items: center; gap: 0.5rem;">
                      <span>3️⃣</span> ${t("rider_step3_title")}
                    </h3>
                    
                    <div style="padding: 1.25rem; border-radius: 8px; background: var(--bg-surface); border: 1px solid var(--border-subtle); margin-bottom: 1.25rem;">
                      <label style="display: flex; align-items: flex-start; gap: 0.75rem; cursor: pointer;">
                        <input type="checkbox" id="rider-pledge-capacity" style="margin-top: 0.25rem;" required>
                        <span style="font-size: 0.88rem; color: var(--text-main); line-height: 1.5;">
                          <strong>${t("rider_pledge_1_bold")}</strong>: ${t("rider_pledge_1_text")}
                        </span>
                      </label>
                    </div>

                    <div style="padding: 1.25rem; border-radius: 8px; background: var(--bg-surface); border: 1px solid var(--border-subtle); margin-bottom: 1.25rem;">
                      <label style="display: flex; align-items: flex-start; gap: 0.75rem; cursor: pointer;">
                        <input type="checkbox" id="rider-pledge-helmet" style="margin-top: 0.25rem;" required>
                        <span style="font-size: 0.88rem; color: var(--text-main); line-height: 1.5;">
                          <strong>${t("rider_pledge_2_bold")}</strong>: ${t("rider_pledge_2_text")}
                        </span>
                      </label>
                    </div>

                    <div style="padding: 1.25rem; border-radius: 8px; background: var(--bg-surface); border: 1px solid var(--border-subtle);">
                      <label style="display: flex; align-items: flex-start; gap: 0.75rem; cursor: pointer;">
                        <input type="checkbox" id="rider-pledge-cost" style="margin-top: 0.25rem;" required>
                        <span style="font-size: 0.88rem; color: var(--text-main); line-height: 1.5;">
                          <strong>${t("rider_pledge_3_bold")}</strong>: ${t("rider_pledge_3_text")}
                        </span>
                      </label>
                    </div>
                  </div>

                  <!-- Submit Action -->
                  <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
                    <a href="#/dashboard" class="btn btn-outline">&larr; ${t("btn_cancel")}</a>
                    <button type="submit" id="rider-submit-btn" class="btn btn-primary" style="padding: 0.75rem 2rem; font-weight: 700;">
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
    alertBox.style.background = isError ? "rgba(239, 68, 68, 0.15)" : "rgba(22, 163, 74, 0.15)";
    alertBox.style.color = isError ? "#ef4444" : "#16a34a";
    alertBox.style.border = `1px solid ${isError ? "#ef4444" : "#16a34a"}`;
    alertBox.textContent = msg;
    window.scrollTo({ top: 100, behavior: "smooth" });
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("rider-submit-btn");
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
        btn.textContent = t("rider_btn_submit_application");
      }
    }
  });
}

