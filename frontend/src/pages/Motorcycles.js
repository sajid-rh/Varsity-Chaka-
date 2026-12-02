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

      <!-- Action Feedback Alert Box -->
      <div id="moto-alert" style="display: none; padding: 0.85rem 1.15rem; border-radius: 0.75rem; font-size: 0.85rem; font-weight: 600;"></div>



      <!-- ==============================================
           3. MOTORCYCLES LIST CONTAINER (CARDS / EMPTY)
           ============================================== -->
      <div id="motorcycles-list-container">
        <div style="text-align: center; padding: 3rem; color: var(--text-light);">
          <div style="display: flex; justify-content: center; margin-bottom: 0.5rem; opacity: 0.6;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"></circle><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="15" cy="5" r="1"></circle><path d="M12 17.5V14l-3-3 4-3 2 3h2"></path></svg></div>
          <p style="font-size: 0.88rem;">${t("moto_loading")}</p>
        </div>
      </div>



    </div>

    <!-- Scoped Modern Styling for Motorcycle Modal -->
    <style>
      .moto-modern-modal-card {
        width: 100%;
        max-width: 530px;
        background: var(--bg-card, #ffffff);
        border: 1px solid var(--border-subtle, #e2e8f0);
        border-radius: 18px;
        box-shadow: 0 25px 50px -12px rgba(15, 23, 42, 0.25), 0 0 0 1px rgba(249, 115, 22, 0.08);
        max-height: 92vh;
        overflow-y: auto;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        position: relative;
        padding: 1.75rem 2rem;
      }
      .moto-modern-modal-card::before {
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 4px;
        background: linear-gradient(90deg, #f97316 0%, #fb923c 50%, #ea580c 100%);
        border-radius: 18px 18px 0 0;
      }
      .moto-input-field {
        width: 100%;
        height: 42px;
        padding: 0 14px;
        border-radius: 10px;
        border: 1.5px solid var(--border-subtle, #e2e8f0);
        background: var(--bg-card, #ffffff);
        color: var(--text-main, #0f172a);
        font-size: 13.5px;
        font-family: inherit;
        transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        outline: none;
        box-sizing: border-box;
      }
      .moto-input-field::placeholder {
        color: #94a3b8;
        font-size: 13px;
      }
      .moto-input-field:hover {
        border-color: #cbd5e1;
      }
      .moto-input-field:focus {
        border-color: #f97316 !important;
        box-shadow: 0 0 0 3.5px rgba(249, 115, 22, 0.15) !important;
      }
      [data-theme="dark"] .moto-input-field {
        border-color: rgba(255, 255, 255, 0.1);
        background: rgba(30, 41, 59, 0.5);
      }
      [data-theme="dark"] .moto-input-field:hover {
        border-color: rgba(255, 255, 255, 0.2);
      }
      [data-theme="dark"] .moto-input-field:focus {
        border-color: #f97316 !important;
        box-shadow: 0 0 0 3.5px rgba(249, 115, 22, 0.25) !important;
      }
      .moto-label {
        display: block;
        font-size: 13px;
        font-weight: 600;
        color: var(--text-main, #0f172a);
        margin-bottom: 6px;
        letter-spacing: -0.1px;
      }
      .moto-label .required-dot {
        color: #f97316;
        font-weight: 700;
        margin-left: 2px;
      }
      .moto-close-btn {
        width: 32px;
        height: 32px;
        border-radius: 9px;
        border: 1px solid var(--border-subtle, rgba(0,0,0,0.06));
        background: var(--bg-card, #ffffff);
        color: var(--text-muted, #64748b);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .moto-close-btn:hover {
        background: var(--bg-subtle, #f1f5f9);
        color: var(--text-main, #0f172a);
        border-color: rgba(249, 115, 22, 0.3);
      }
      .moto-cancel-btn {
        padding: 9px 18px;
        border-radius: 10px;
        font-size: 13.5px;
        font-weight: 600;
        border: 1.5px solid var(--border-subtle, #e2e8f0);
        background: var(--bg-card, #ffffff);
        color: var(--text-muted, #64748b);
        cursor: pointer;
        transition: all 0.2s ease;
      }
      .moto-cancel-btn:hover {
        background: var(--bg-subtle, #f1f5f9);
        color: var(--text-main, #0f172a);
      }
      .moto-submit-btn {
        padding: 9px 24px;
        border-radius: 10px;
        font-size: 13.5px;
        font-weight: 700;
        border: none;
        background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
        color: #ffffff;
        cursor: pointer;
        box-shadow: 0 4px 14px rgba(249, 115, 22, 0.35);
        transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .moto-submit-btn:hover {
        box-shadow: 0 6px 20px rgba(249, 115, 22, 0.45);
        transform: translateY(-1px);
        filter: brightness(1.05);
      }
      .moto-submit-btn:disabled {
        opacity: 0.65;
        cursor: not-allowed;
        transform: none;
      }
    </style>

    <!-- ==============================================
         ADD / EDIT MOTORCYCLE MODAL
         ============================================== -->
    <div id="moto-form-modal" style="display: none; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.65); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); z-index: 1000; align-items: center; justify-content: center; padding: 1rem;">
      <div class="moto-modern-modal-card">
        
        <!-- Header -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.25rem; padding-bottom: 1rem; border-bottom: 1px solid var(--border-subtle);">
          <div style="display: flex; align-items: center; gap: 12px;">
            <div style="width: 42px; height: 42px; border-radius: 12px; background: rgba(249, 115, 22, 0.12); color: #f97316; display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: inset 0 0 0 1px rgba(249, 115, 22, 0.2);">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="18.5" cy="17.5" r="3.5"></circle>
                <circle cx="5.5" cy="17.5" r="3.5"></circle>
                <circle cx="15" cy="5" r="1"></circle>
                <path d="M12 17.5V14l-3-3 4-3 2 3h2"></path>
              </svg>
            </div>
            <div>
              <h2 id="moto-modal-title" style="font-size: 1.22rem; font-weight: 800; color: var(--text-main); margin: 0; line-height: 1.25; letter-spacing: -0.2px;">
                ${t("moto_modal_add_title")}
              </h2>
              <p style="font-size: 12.5px; color: var(--text-muted); margin: 3px 0 0; line-height: 1.35;">
                Register motorcycle details for campus transit authorization
              </p>
            </div>
          </div>
          <button id="moto-modal-close-btn" class="moto-close-btn" type="button" aria-label="Close modal">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <form id="moto-modal-form" style="display: flex; flex-direction: column; gap: 1.05rem;">
          <input type="hidden" id="form-moto-id" value="">

          <!-- Brand & Model -->
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.9rem;">
            <div>
              <label class="moto-label">${t("moto_field_brand")} <span class="required-dot">*</span></label>
              <input type="text" id="form-moto-brand" class="moto-input-field" placeholder="e.g. Yamaha, Honda, Bajaj" required>
            </div>
            <div>
              <label class="moto-label">${t("moto_field_model")} <span class="required-dot">*</span></label>
              <input type="text" id="form-moto-model" class="moto-input-field" placeholder="e.g. FZS V3, CB Hornet" required>
            </div>
          </div>

          <!-- Year & Color -->
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.9rem;">
            <div>
              <label class="moto-label">${t("moto_field_year")} <span class="required-dot">*</span></label>
              <input type="number" id="form-moto-year" class="moto-input-field" placeholder="e.g. 2024" min="1990" max="2026" required>
            </div>
            <div>
              <label class="moto-label">${t("moto_field_color")} <span class="required-dot">*</span></label>
              <input type="text" id="form-moto-color" class="moto-input-field" placeholder="e.g. Matte Black, Red" required>
            </div>
          </div>

          <!-- Registration Plate Number -->
          <div>
            <label class="moto-label">${t("moto_field_plate")} <span class="required-dot">*</span></label>
            <input type="text" id="form-moto-plate" class="moto-input-field" placeholder="e.g. Dhaka Metro-La 12-3456" required>
          </div>

          <!-- BRTA Reg No & CC -->
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.9rem;">
            <div>
              <label class="moto-label">${t("moto_field_reg_no")}</label>
              <input type="text" id="form-moto-reg-no" class="moto-input-field" placeholder="Optional BRTA Reg. No">
            </div>
            <div>
              <label class="moto-label">${t("moto_field_cc")}</label>
              <input type="number" id="form-moto-cc" class="moto-input-field" placeholder="e.g. 150">
            </div>
          </div>

          <!-- Active Primary Vehicle Card -->
          <div style="background: rgba(249, 115, 22, 0.05); border: 1.5px solid rgba(249, 115, 22, 0.2); border-radius: 12px; padding: 12px 14px; display: flex; align-items: flex-start; gap: 12px;">
            <input type="checkbox" id="form-moto-active" checked style="width: 18px; height: 18px; accent-color: #f97316; cursor: pointer; flex-shrink: 0; margin-top: 2px;">
            <label for="form-moto-active" style="cursor: pointer; margin: 0; user-select: none;">
              <span style="font-size: 13.5px; font-weight: 600; color: var(--text-main); display: block; line-height: 1.3;">
                ${t("moto_set_active_hint")}
              </span>
              <span style="font-size: 12px; color: var(--text-muted); display: block; margin-top: 2px;">
                Set as your primary bike for offering scheduled campus rides
              </span>
            </label>
          </div>

          <!-- Footer Actions -->
          <div style="display: flex; justify-content: flex-end; align-items: center; gap: 0.75rem; margin-top: 0.35rem; padding-top: 1rem; border-top: 1px solid var(--border-subtle);">
            <button type="button" id="moto-modal-cancel-btn" class="moto-cancel-btn">${t("btn_cancel")}</button>
            <button type="submit" id="form-moto-submit-btn" class="moto-submit-btn">${t("moto_btn_save_bike")}</button>
          </div>
        </form>
      </div>
    </div>

    <!-- ==============================================
         DELETE CONFIRMATION MODAL
         ============================================== -->
    <div id="moto-delete-modal" style="display: none; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.65); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); z-index: 1000; align-items: center; justify-content: center; padding: 1rem;">
      <div class="card" style="width: 100%; max-width: 440px; padding: 2rem 1.75rem; border-radius: 18px; box-shadow: 0 25px 50px -12px rgba(15, 23, 42, 0.25); text-align: center; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: var(--bg-card); border: 1px solid var(--border-subtle);">
        <div style="width: 48px; height: 48px; border-radius: 50%; background: rgba(239, 68, 68, 0.1); color: #ef4444; display: flex; align-items: center; justify-content: center; margin: 0 auto 0.85rem;">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 6h18"></path>
            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
          </svg>
        </div>
        <h3 style="font-size: 1.18rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.4rem; letter-spacing: -0.2px;">
          ${t("moto_delete_modal_title")}
        </h3>
        <p style="font-size: 13px; color: var(--text-muted); margin: 0 0 1.15rem; line-height: 1.45;">
          ${t("moto_confirm_delete")}
        </p>
        <p id="moto-delete-warning" style="display: none; font-size: 12px; color: #f59e0b; background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.2); padding: 0.65rem; border-radius: 10px; margin-bottom: 1.15rem;">
          ${t("moto_delete_modal_warning")}
        </p>

        <div style="display: flex; justify-content: center; gap: 0.75rem;">
          <button type="button" id="moto-delete-cancel-btn" class="moto-cancel-btn" style="padding: 8px 18px; font-size: 13px;">${t("btn_cancel")}</button>
          <button type="button" id="moto-delete-confirm-btn" style="padding: 8px 20px; border-radius: 10px; font-size: 13px; font-weight: 700; border: none; background: #ef4444; color: #fff; cursor: pointer; transition: all 0.2s ease; box-shadow: 0 2px 8px rgba(239, 68, 68, 0.3);">${t("moto_btn_delete")}</button>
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

  const loadMotorcycles = async () => {
    const container = document.getElementById("motorcycles-list-container");
    if (!container) return;

    try {
      const res = await fetchWithAuth("/api/v1/motorcycles");
      if (!res.ok) throw new Error("API error");
      const bikes = await res.json();
      currentMotorcycles = Array.isArray(bikes) ? bikes : [];

      if (currentMotorcycles.length === 0) {
        container.innerHTML = `
          <div class="card" style="max-width: 480px; margin: 1.5rem auto; padding: 1.5rem 1.75rem; border-radius: 12px; border: 1px solid var(--border-subtle); background: var(--bg-card); display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
            <div style="width: 40px; height: 40px; border-radius: 10px; background: rgba(249, 115, 22, 0.1); color: #f97316; display: flex; align-items: center; justify-content: center; margin-bottom: 0.65rem;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="18.5" cy="17.5" r="3.5"></circle>
                <circle cx="5.5" cy="17.5" r="3.5"></circle>
                <circle cx="15" cy="5" r="1"></circle>
                <path d="M12 17.5V14l-3-3 4-3 2 3h2"></path>
              </svg>
            </div>
            <h3 style="font-size: 15px; font-weight: 700; color: var(--text-main); margin: 0 0 1rem; font-family: 'Inter', -apple-system, sans-serif;">
              ${t("moto_none_found")}
            </h3>
            <button id="moto-empty-add-btn" class="btn btn-primary btn-sm" style="width: 100%; max-width: 340px; padding: 9px 18px; border-radius: 8px; font-size: 13.5px; font-weight: 600; font-family: 'Inter', -apple-system, sans-serif;">
              ${t("moto_btn_add_first")}
            </button>
          </div>
        `;
        document.getElementById("moto-empty-add-btn")?.addEventListener("click", () => openAddModal());
        return;
      }

      container.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 1rem;">
          <div style="display: flex; justify-content: flex-end; align-items: center;">
            <button id="moto-add-open-btn" class="btn btn-primary btn-sm" style="display: inline-flex; align-items: center; gap: 0.45rem; padding: 0.55rem 1.15rem; font-weight: 600; font-size: 13px; border-radius: 8px; background: #f97316; border-color: #f97316; color: #fff; box-shadow: 0 4px 14px rgba(249, 115, 22, 0.35);">
              <span>${t("moto_btn_add_bike")}</span>
            </button>
          </div>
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

      // Attach add button listener
      container.querySelector("#moto-add-open-btn")?.addEventListener("click", () => openAddModal());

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
