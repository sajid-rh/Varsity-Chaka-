import { getUser, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";

/**
 * Varsity Chaka - Premium My Motorcycles Management Page
 * Rendered exclusively inside the Student Dashboard Application Shell.
 */
export function renderMotorcyclesPage() {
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
    <div class="motorcycles-management-page" style="display: flex; flex-direction: column; gap: 1.75rem;">
      
      <!-- ==============================================
           1. HERO BANNER & HEADER
           ============================================== -->
      <div class="card" style="padding: 1.75rem 2rem; border-radius: 1.15rem; background: var(--bg-card); border: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1.25rem;">
        <div>
          <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
            <span class="meta-tag">
              ${t("moto_badge_fleet")}
            </span>
            <span class="meta-tag">
              1:1 Campus Safety Standard
            </span>
          </div>
          <h1 style="font-size: 1.65rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
            ${t("moto_page_title")}
          </h1>
          <p style="color: var(--text-light); font-size: 0.85rem; margin: 0; max-width: 600px; line-height: 1.4;">
            ${t("moto_page_desc")}
          </p>
        </div>

        <div>
          <button id="moto-add-open-btn" class="btn btn-primary" style="display: inline-flex; align-items: center; gap: 0.45rem; padding: 0.65rem 1.25rem; font-weight: 700; font-size: 0.88rem; border-radius: 0.65rem; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);">
            <span>${t("moto_btn_add_bike")}</span>
          </button>
        </div>
      </div>

      <!-- Action Feedback Alert Box -->
      <div id="moto-alert" style="display: none; padding: 0.85rem 1.15rem; border-radius: 0.75rem; font-size: 0.85rem; font-weight: 600;"></div>

      <!-- ==============================================
           2. SUMMARY STAT CARDS (4 CARDS)
           ============================================== -->
      <div id="moto-summary-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
        
        <!-- Summary 1: Total Motorcycles -->
        <div class="card" style="padding: 1.15rem 1.25rem; border-radius: 0.85rem; display: flex; align-items: center; gap: 0.85rem; border: 1px solid var(--border-subtle);">
          <div style="width: 2.75rem; height: 2.75rem; border-radius: 0.65rem; background: rgba(16, 185, 129, 0.12); color: #10b981; display: flex; align-items: center; justify-content: center; flex-shrink: 0;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"></circle><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="15" cy="5" r="1"></circle><path d="M12 17.5V14l-3-3 4-3 2 3h2"></path></svg></div>
          <div style="min-width: 0;">
            <p style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-light); margin: 0;">${t("moto_summary_total")}</p>
            <h3 id="stat-moto-total" style="font-size: 1.45rem; font-weight: 900; color: var(--text-main); margin: 0.15rem 0 0;">0</h3>
          </div>
        </div>

        <!-- Summary 2: Verified -->
        <div class="card" style="padding: 1.15rem 1.25rem; border-radius: 0.85rem; display: flex; align-items: center; gap: 0.85rem; border: 1px solid var(--border-subtle);">
          <div style="width: 2.75rem; height: 2.75rem; border-radius: 0.65rem; background: rgba(14, 165, 233, 0.12); color: #0ea5e9; display: flex; align-items: center; justify-content: center; flex-shrink: 0;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg></div>
          <div style="min-width: 0;">
            <p style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-light); margin: 0;">${t("moto_summary_verified")}</p>
            <h3 id="stat-moto-verified" style="font-size: 1.45rem; font-weight: 900; color: #0ea5e9; margin: 0.15rem 0 0;">0</h3>
          </div>
        </div>

        <!-- Summary 3: Pending Review -->
        <div class="card" style="padding: 1.15rem 1.25rem; border-radius: 0.85rem; display: flex; align-items: center; gap: 0.85rem; border: 1px solid var(--border-subtle);">
          <div style="width: 2.75rem; height: 2.75rem; border-radius: 0.65rem; background: rgba(245, 158, 11, 0.12); color: #f59e0b; display: flex; align-items: center; justify-content: center; flex-shrink: 0;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg></div>
          <div style="min-width: 0;">
            <p style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-light); margin: 0;">${t("moto_summary_pending")}</p>
            <h3 id="stat-moto-pending" style="font-size: 1.45rem; font-weight: 900; color: #f59e0b; margin: 0.15rem 0 0;">0</h3>
          </div>
        </div>

        <!-- Summary 4: Primary Motorcycle -->
        <div class="card" style="padding: 1.15rem 1.25rem; border-radius: 0.85rem; display: flex; align-items: center; gap: 0.85rem; border: 1px solid var(--border-subtle);">
          <div style="width: 2.75rem; height: 2.75rem; border-radius: 0.65rem; background: rgba(99, 102, 241, 0.12); color: #6366f1; display: flex; align-items: center; justify-content: center; flex-shrink: 0;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg></div>
          <div style="min-width: 0;">
            <p style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-light); margin: 0;">${t("moto_summary_primary")}</p>
            <h3 id="stat-moto-primary-name" style="font-size: 0.95rem; font-weight: 800; color: var(--text-main); margin: 0.25rem 0 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">None</h3>
          </div>
        </div>

      </div>

      <!-- ==============================================
           3. MOTORCYCLES LIST CONTAINER (CARDS / EMPTY)
           ============================================== -->
      <div id="motorcycles-list-container">
        <div style="text-align: center; padding: 3rem; color: var(--text-light);">
          <div style="display: flex; justify-content: center; margin-bottom: 0.5rem; opacity: 0.6;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"></circle><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="15" cy="5" r="1"></circle><path d="M12 17.5V14l-3-3 4-3 2 3h2"></path></svg></div>
          <p style="font-size: 0.88rem;">${t("moto_loading")}</p>
        </div>
      </div>

      <!-- ==============================================
           4. SAFETY & VERIFICATION POLICY FOOTNOTE
           ============================================== -->
      <div class="card" style="padding: 1.25rem 1.5rem; border-radius: 0.85rem; background: linear-gradient(135deg, rgba(16, 185, 129, 0.06), rgba(14, 165, 233, 0.04)); border: 1px solid rgba(16, 185, 129, 0.2); display: flex; align-items: flex-start; gap: 1rem;">
        <div style="display: flex; align-items: center; flex-shrink: 0; margin-top: 0.1rem;"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg></div>
        <div>
          <h4 style="font-size: 0.92rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.2rem;">
            ${t("moto_safety_notice_title")}
          </h4>
          <p style="font-size: 0.78rem; color: var(--text-light); margin: 0; line-height: 1.45;">
            ${t("moto_safety_notice_desc")}
          </p>
        </div>
      </div>

    </div>

    <!-- ==============================================
         ADD / EDIT MOTORCYCLE MODAL
         ============================================== -->
    <div id="moto-form-modal" style="display: none; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.65); backdrop-filter: blur(4px); z-index: 1000; align-items: center; justify-content: center; padding: 1rem;">
      <div class="card" style="width: 100%; max-width: 520px; padding: 1.75rem 2rem; border-radius: 1rem; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2); max-height: 90vh; overflow-y: auto;">
        
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; padding-bottom: 0.75rem; border-bottom: 1px solid var(--border-subtle);">
          <h2 id="moto-modal-title" style="font-size: 1.2rem; font-weight: 800; color: var(--text-main); margin: 0;">
            ${t("moto_modal_add_title")}
          </h2>
          <button id="moto-modal-close-btn" style="background: none; border: none; font-size: 1.4rem; cursor: pointer; color: var(--text-light); line-height: 1;">&times;</button>
        </div>

        <form id="moto-modal-form" style="display: flex; flex-direction: column; gap: 1rem;">
          <input type="hidden" id="form-moto-id" value="">

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem;">
            <div>
              <label class="form-label" style="font-size: 0.78rem; font-weight: 700;">${t("moto_field_brand")} *</label>
              <input type="text" id="form-moto-brand" class="form-input" placeholder="e.g. Yamaha, Honda, Bajaj" required style="font-size: 0.85rem; padding: 0.55rem 0.75rem;">
            </div>
            <div>
              <label class="form-label" style="font-size: 0.78rem; font-weight: 700;">${t("moto_field_model")} *</label>
              <input type="text" id="form-moto-model" class="form-input" placeholder="e.g. FZS V3, CB Hornet" required style="font-size: 0.85rem; padding: 0.55rem 0.75rem;">
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem;">
            <div>
              <label class="form-label" style="font-size: 0.78rem; font-weight: 700;">${t("moto_field_year")} *</label>
              <input type="number" id="form-moto-year" class="form-input" placeholder="e.g. 2023" min="1990" max="2026" required style="font-size: 0.85rem; padding: 0.55rem 0.75rem;">
            </div>
            <div>
              <label class="form-label" style="font-size: 0.78rem; font-weight: 700;">${t("moto_field_color")} *</label>
              <input type="text" id="form-moto-color" class="form-input" placeholder="e.g. Matte Black, Red" required style="font-size: 0.85rem; padding: 0.55rem 0.75rem;">
            </div>
          </div>

          <div>
            <label class="form-label" style="font-size: 0.78rem; font-weight: 700;">${t("moto_field_plate")} *</label>
            <input type="text" id="form-moto-plate" class="form-input" placeholder="e.g. Dhaka Metro-La 12-3456" required style="font-size: 0.85rem; padding: 0.55rem 0.75rem;">
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem;">
            <div>
              <label class="form-label" style="font-size: 0.78rem; font-weight: 700;">${t("moto_field_reg_no")}</label>
              <input type="text" id="form-moto-reg-no" class="form-input" placeholder="Optional BRTA Reg. No" style="font-size: 0.85rem; padding: 0.55rem 0.75rem;">
            </div>
            <div>
              <label class="form-label" style="font-size: 0.78rem; font-weight: 700;">${t("moto_field_cc")}</label>
              <input type="number" id="form-moto-cc" class="form-input" placeholder="e.g. 150" style="font-size: 0.85rem; padding: 0.55rem 0.75rem;">
            </div>
          </div>

          <div style="padding: 0.5rem 0;">
            <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer; font-size: 0.82rem; color: var(--text-main); font-weight: 600;">
              <input type="checkbox" id="form-moto-active" checked style="width: 1rem; height: 1rem; accent-color: #10b981;">
              <span>${t("moto_set_active_hint")}</span>
            </label>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 0.65rem; margin-top: 0.5rem; padding-top: 0.75rem; border-top: 1px solid var(--border-subtle);">
            <button type="button" id="moto-modal-cancel-btn" class="btn btn-outline btn-sm" style="font-size: 0.82rem;">${t("btn_cancel")}</button>
            <button type="submit" id="form-moto-submit-btn" class="btn btn-primary btn-sm" style="font-size: 0.82rem;">${t("moto_btn_save_bike")}</button>
          </div>
        </form>
      </div>
    </div>

    <!-- ==============================================
         DELETE CONFIRMATION MODAL
         ============================================== -->
    <div id="moto-delete-modal" style="display: none; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.65); backdrop-filter: blur(4px); z-index: 1000; align-items: center; justify-content: center; padding: 1rem;">
      <div class="card" style="width: 100%; max-width: 440px; padding: 1.75rem; border-radius: 1rem; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2); text-align: center;">
        <div style="display: flex; justify-content: center; margin-bottom: 0.5rem; color: #ef4444;"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg></div>
        <h3 style="font-size: 1.15rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.4rem;">
          ${t("moto_delete_modal_title")}
        </h3>
        <p style="font-size: 0.82rem; color: var(--text-light); margin: 0 0 1rem; line-height: 1.45;">
          ${t("moto_confirm_delete")}
        </p>
        <p id="moto-delete-warning" style="display: none; font-size: 0.75rem; color: #f59e0b; background: rgba(245, 158, 11, 0.1); padding: 0.5rem; border-radius: 0.5rem; margin-bottom: 1rem;">
          ${t("moto_delete_modal_warning")}
        </p>

        <div style="display: flex; justify-content: center; gap: 0.65rem;">
          <button type="button" id="moto-delete-cancel-btn" class="btn btn-outline btn-sm" style="font-size: 0.82rem;">${t("btn_cancel")}</button>
          <button type="button" id="moto-delete-confirm-btn" class="btn btn-sm" style="background: #ef4444; color: #fff; font-size: 0.82rem; font-weight: 700;">${t("moto_btn_delete")}</button>
        </div>
      </div>
    </div>
  `;
}

/**
 * Initializes motorcycle management interactions and API data binding
 */
export function initMotorcyclesEvents() {
  if (!isAuthenticated()) return;

  let currentMotorcycles = [];
  let pendingDeleteId = null;

  const alertBox = document.getElementById("moto-alert");
  const showAlert = (msg, isError = false) => {
    if (!alertBox) return;
    alertBox.style.display = "block";
    alertBox.style.background = isError ? "rgba(239, 68, 68, 0.12)" : "rgba(16, 185, 129, 0.12)";
    alertBox.style.color = isError ? "#ef4444" : "#10b981";
    alertBox.style.border = `1px solid ${isError ? "rgba(239, 68, 68, 0.3)" : "rgba(16, 185, 129, 0.3)"}`;
    alertBox.textContent = msg;

    setTimeout(() => {
      if (alertBox) alertBox.style.display = "none";
    }, 4500);
  };

  const updateSummaryCards = (bikes) => {
    const totalEl = document.getElementById("stat-moto-total");
    const verifiedEl = document.getElementById("stat-moto-verified");
    const pendingEl = document.getElementById("stat-moto-pending");
    const primaryNameEl = document.getElementById("stat-moto-primary-name");

    const total = bikes.length;
    const verified = bikes.filter(b => b.is_verified).length;
    const pending = bikes.filter(b => !b.is_verified).length;
    const primary = bikes.find(b => b.is_active);

    if (totalEl) totalEl.innerText = total;
    if (verifiedEl) verifiedEl.innerText = verified;
    if (pendingEl) pendingEl.innerText = pending;
    if (primaryNameEl) primaryNameEl.innerText = primary ? `${primary.brand} ${primary.model}` : "None";
  };

  const loadMotorcycles = async () => {
    const container = document.getElementById("motorcycles-list-container");
    if (!container) return;

    try {
      const res = await fetchWithAuth("/api/v1/motorcycles");
      if (!res.ok) throw new Error("API error");
      const bikes = await res.json();
      currentMotorcycles = Array.isArray(bikes) ? bikes : [];

      updateSummaryCards(currentMotorcycles);

      if (currentMotorcycles.length === 0) {
        container.innerHTML = `
          <div class="card" style="padding: 3rem 1.5rem; text-align: center; border-radius: 1rem; border: 1px dashed var(--border-subtle);">
            <div style="display: flex; justify-content: center; margin-bottom: 0.75rem; color: #55B4F0;"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"></circle><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="15" cy="5" r="1"></circle><path d="M12 17.5V14l-3-3 4-3 2 3h2"></path></svg></div>
            <h3 style="font-size: 1.2rem; font-weight: 800; color: var(--text-main); margin-bottom: 0.35rem;">
              ${t("moto_none_found")}
            </h3>
            <p style="color: var(--text-light); max-width: 440px; margin: 0 auto 1.35rem; font-size: 0.82rem; line-height: 1.4;">
              ${t("moto_none_desc")}
            </p>
            <button id="moto-empty-add-btn" class="btn btn-primary btn-sm" style="font-size: 0.82rem;">
              ${t("moto_btn_add_first")}
            </button>
          </div>
        `;
        document.getElementById("moto-empty-add-btn")?.addEventListener("click", () => openAddModal());
        return;
      }

      container.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 1rem;">
          ${currentMotorcycles.map(bike => {
            const isPrimary = Boolean(bike.is_active);
            const isVerified = Boolean(bike.is_verified);

            return `
              <div class="card" style="padding: 1.35rem 1.65rem; border-radius: 1rem; border: 1.5px solid ${isPrimary ? '#10b981' : 'var(--border-subtle)'}; background: var(--bg-card); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; position: relative; overflow: hidden; box-shadow: ${isPrimary ? '0 4px 14px rgba(16, 185, 129, 0.12)' : 'none'};">
                
                ${isPrimary ? `<div style="position: absolute; top: 0; left: 0; right: 0; height: 3.5px; background: #10b981;"></div>` : ''}

                <!-- Left: Motorcycle Icon & Specs -->
                <div style="display: flex; align-items: center; gap: 1.15rem; min-width: 260px;">
                  <div style="width: 3.25rem; height: 3.25rem; border-radius: 0.85rem; background: ${isPrimary ? 'rgba(85, 180, 240, 0.15)' : 'var(--bg-subtle)'}; display: flex; align-items: center; justify-content: center; color: #55B4F0; flex-shrink: 0;">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"></circle><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="15" cy="5" r="1"></circle><path d="M12 17.5V14l-3-3 4-3 2 3h2"></path></svg>
                  </div>

                  <div style="min-width: 0;">
                    <div style="display: flex; align-items: center; gap: 0.45rem; flex-wrap: wrap;">
                      <h3 style="font-size: 1.05rem; font-weight: 800; color: var(--text-main); margin: 0;">
                        ${bike.brand} ${bike.model}
                      </h3>
                      
                      ${isPrimary ? `
                        <span class="meta-tag" style="color: #16A34A; border-color: rgba(22, 163, 74, 0.3); font-size: 11px; font-weight: 600;">
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2.5" style="margin-right: 2px;"><polyline points="20 6 9 17 4 12"/></svg>${t("moto_badge_active_primary")}
                        </span>
                      ` : ''}

                      <span style="display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 600; color: ${isVerified ? '#16A34A' : '#D97706'};">
                        ${isVerified 
                          ? `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>${t("moto_badge_verified")}`
                          : `<span style="width: 5px; height: 5px; border-radius: 50%; background: #D97706;"></span>${t("moto_badge_pending")}`}
                      </span>
                    </div>

                    <div style="font-size: 0.78rem; color: var(--text-light); margin-top: 0.25rem; display: flex; gap: 0.85rem; flex-wrap: wrap;">
                      <span><strong>Plate:</strong> <span style="font-family: monospace; font-weight: 700; color: var(--text-main);">${bike.license_plate}</span></span>
                      <span>•</span>
                      <span><strong>Color:</strong> ${bike.color}</span>
                      ${bike.cc ? `<span>•</span><span><strong>Engine:</strong> ${bike.cc} cc</span>` : ''}
                      ${bike.registration_number ? `<span>•</span><span><strong>Reg:</strong> ${bike.registration_number}</span>` : ''}
                    </div>
                  </div>
                </div>

                <!-- Right: Action Buttons (Set Primary, Edit, Delete) -->
                <div style="display: flex; align-items: center; gap: 0.5rem; flex-shrink: 0;">
                  ${!isPrimary ? `
                    <button class="btn btn-outline btn-sm activate-bike-btn" data-id="${bike.id}" style="font-size: 0.75rem; font-weight: 700; padding: 0.35rem 0.75rem; border-radius: 0.5rem;">
                      ${t("moto_btn_make_active")}
                    </button>
                  ` : ''}

                  <button class="btn btn-outline btn-sm edit-bike-btn" data-id="${bike.id}" style="font-size: 0.75rem; font-weight: 700; padding: 0.35rem 0.65rem; border-radius: 0.5rem;" title="${t("moto_btn_edit")}">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 4px;"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg><span class="hidden sm:inline">${t("moto_btn_edit")}</span>
                  </button>

                  <button class="btn btn-sm delete-bike-btn" data-id="${bike.id}" data-primary="${isPrimary}" style="font-size: 0.75rem; color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.3); background: rgba(239, 68, 68, 0.06); padding: 0.35rem 0.65rem; border-radius: 0.5rem; display: flex; align-items: center; justify-content: center;" title="${t("moto_btn_delete")}">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                  </button>
                </div>

              </div>
            `;
          }).join("")}
        </div>
      `;

      // Attach activate primary listeners
      container.querySelectorAll(".activate-bike-btn").forEach(btn => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-id");
          try {
            const actRes = await fetchWithAuth(`/api/v1/motorcycles/${id}/activate`, { method: "POST" });
            if (actRes.ok) {
              showAlert(t("moto_activated_success"));
              loadMotorcycles();
            } else {
              showAlert("Failed to set primary motorcycle", true);
            }
          } catch {
            showAlert("Network error setting primary motorcycle", true);
          }
        });
      });

      // Attach edit listeners
      container.querySelectorAll(".edit-bike-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = parseInt(btn.getAttribute("data-id"), 10);
          const bike = currentMotorcycles.find(b => b.id === id);
          if (bike) openEditModal(bike);
        });
      });

      // Attach delete trigger listeners
      container.querySelectorAll(".delete-bike-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = parseInt(btn.getAttribute("data-id"), 10);
          const isPrimary = btn.getAttribute("data-primary") === "true";
          openDeleteModal(id, isPrimary);
        });
      });

    } catch {
      container.innerHTML = `<p style="color: #ef4444; text-align: center; padding: 2rem;">${t("moto_failed_load")}</p>`;
    }
  };

  loadMotorcycles();

  // ==============================================
  // MODAL LOGIC: ADD & EDIT
  // ==============================================
  const formModal = document.getElementById("moto-form-modal");
  const modalTitle = document.getElementById("moto-modal-title");
  const submitBtn = document.getElementById("form-moto-submit-btn");
  const form = document.getElementById("moto-modal-form");
  const closeBtn = document.getElementById("moto-modal-close-btn");
  const cancelBtn = document.getElementById("moto-modal-cancel-btn");

  const openAddModal = () => {
    if (!formModal) return;
    form.reset();
    document.getElementById("form-moto-id").value = "";
    document.getElementById("form-moto-year").value = new Date().getFullYear();
    document.getElementById("form-moto-active").checked = true;
    modalTitle.textContent = t("moto_modal_add_title");
    submitBtn.textContent = t("moto_btn_save_bike");
    formModal.style.display = "flex";
  };

  const openEditModal = (bike) => {
    if (!formModal) return;
    document.getElementById("form-moto-id").value = bike.id;
    document.getElementById("form-moto-brand").value = bike.brand || "";
    document.getElementById("form-moto-model").value = bike.model || "";
    document.getElementById("form-moto-year").value = new Date().getFullYear();
    document.getElementById("form-moto-color").value = bike.color || "";
    document.getElementById("form-moto-plate").value = bike.license_plate || "";
    document.getElementById("form-moto-reg-no").value = bike.registration_number || "";
    document.getElementById("form-moto-cc").value = bike.cc || "";
    document.getElementById("form-moto-active").checked = Boolean(bike.is_active);

    modalTitle.textContent = t("moto_modal_edit_title");
    submitBtn.textContent = t("moto_btn_update_bike");
    formModal.style.display = "flex";
  };

  const closeFormModal = () => {
    if (formModal) formModal.style.display = "none";
    form.reset();
  };

  document.getElementById("moto-add-open-btn")?.addEventListener("click", openAddModal);
  closeBtn?.addEventListener("click", closeFormModal);
  cancelBtn?.addEventListener("click", closeFormModal);

  // Submit Handler for Add / Edit
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (submitBtn) submitBtn.disabled = true;

    const motoId = document.getElementById("form-moto-id").value;
    const isEdit = Boolean(motoId);

    const payload = {
      brand: document.getElementById("form-moto-brand").value.trim(),
      model: document.getElementById("form-moto-model").value.trim(),
      license_plate: document.getElementById("form-moto-plate").value.trim(),
      color: document.getElementById("form-moto-color").value.trim(),
      cc: parseInt(document.getElementById("form-moto-cc").value, 10) || null,
      registration_number: document.getElementById("form-moto-reg-no").value.trim() || null,
      is_active: document.getElementById("form-moto-active").checked,
    };

    try {
      const url = isEdit ? `/api/v1/motorcycles/${motoId}` : "/api/v1/motorcycles";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetchWithAuth(url, {
        method,
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        closeFormModal();
        showAlert(isEdit ? t("moto_updated_success") : t("moto_added_success"));
        loadMotorcycles();
      } else {
        const err = await res.json();
        showAlert(err.detail || "Failed to save motorcycle details.", true);
      }
    } catch {
      showAlert("Network error saving motorcycle details.", true);
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  // ==============================================
  // MODAL LOGIC: DELETE CONFIRMATION
  // ==============================================
  const deleteModal = document.getElementById("moto-delete-modal");
  const deleteConfirmBtn = document.getElementById("moto-delete-confirm-btn");
  const deleteCancelBtn = document.getElementById("moto-delete-cancel-btn");
  const deleteWarning = document.getElementById("moto-delete-warning");

  const openDeleteModal = (id, isPrimary) => {
    pendingDeleteId = id;
    if (deleteWarning) deleteWarning.style.display = isPrimary ? "block" : "none";
    if (deleteModal) deleteModal.style.display = "flex";
  };

  const closeDeleteModal = () => {
    pendingDeleteId = null;
    if (deleteModal) deleteModal.style.display = "none";
  };

  deleteCancelBtn?.addEventListener("click", closeDeleteModal);

  deleteConfirmBtn?.addEventListener("click", async () => {
    if (!pendingDeleteId) return;
    try {
      const res = await fetchWithAuth(`/api/v1/motorcycles/${pendingDeleteId}`, { method: "DELETE" });
      if (res.ok) {
        closeDeleteModal();
        showAlert(t("moto_deleted_success"));
        loadMotorcycles();
      } else {
        showAlert("Failed to delete motorcycle.", true);
      }
    } catch {
      showAlert("Network error deleting motorcycle.", true);
    }
  });
}
