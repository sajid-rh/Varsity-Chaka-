import { getUser, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";

/**
 * Phase 4: Student Motorcycle Management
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
    <div class="motorcycles-page" style="padding: 3rem 0 5rem;">
      <div class="container" style="max-width: 960px;">
        
        <!-- Header -->
        <div class="card" style="padding: 2.25rem; margin-bottom: 2rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1.5rem;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge badge-primary">🏍️ ${t("moto_badge_fleet")}</span>
              <span class="badge badge-live">1:1 Safety Policy</span>
            </div>
            <h1 style="font-size: 1.85rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.35rem;">
              ${t("moto_page_title")}
            </h1>
            <p style="color: var(--text-light); font-size: 0.92rem; margin: 0;">
              ${t("moto_page_desc")}
            </p>
          </div>

          <button id="moto-add-modal-btn" class="btn btn-primary" style="display: inline-flex; align-items: center; gap: 0.5rem;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            <span>${t("moto_btn_add_bike")}</span>
          </button>
        </div>

        <div id="moto-alert" style="display: none; padding: 1rem 1.25rem; border-radius: 8px; margin-bottom: 1.5rem; font-size: 0.92rem;"></div>

        <!-- Motorcycles List Container -->
        <div id="motorcycles-list-container">
          <div style="text-align: center; padding: 3rem; color: var(--text-light);">
            <div class="spinner" style="margin: 0 auto 1rem;"></div>
            <p>${t("moto_loading")}</p>
          </div>
        </div>

      </div>
    </div>

    <!-- Add Motorcycle Modal -->
    <div id="moto-add-modal" style="display: none; position: fixed; inset: 0; background: rgba(0, 0, 0, 0.6); z-index: 1000; align-items: center; justify-content: center; padding: 1rem;">
      <div class="card" style="width: 100%; max-width: 520px; padding: 2.25rem; box-shadow: var(--shadow-2xl); max-height: 90vh; overflow-y: auto;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
          <h2 style="font-size: 1.3rem; font-weight: 700; color: var(--text-main); margin: 0;">
            ${t("moto_modal_add_title")}
          </h2>
          <button id="moto-modal-close" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; color: var(--text-light);">&times;</button>
        </div>

        <form id="moto-create-form">
          <div class="grid grid-2" style="gap: 1rem; margin-bottom: 1rem;">
            <div>
              <label class="form-label">${t("rider_lbl_moto_brand")} *</label>
              <input type="text" id="add-moto-brand" class="form-input" placeholder="e.g. Yamaha" required>
            </div>
            <div>
              <label class="form-label">${t("rider_lbl_moto_model")} *</label>
              <input type="text" id="add-moto-model" class="form-input" placeholder="e.g. FZS V3" required>
            </div>
          </div>

          <div style="margin-bottom: 1rem;">
            <label class="form-label">${t("rider_lbl_license_plate")} *</label>
            <input type="text" id="add-moto-plate" class="form-input" placeholder="e.g. Dhaka Metro-La 12-3456" required>
          </div>

          <div class="grid grid-2" style="gap: 1rem; margin-bottom: 1.25rem;">
            <div>
              <label class="form-label">${t("rider_lbl_moto_color")} *</label>
              <input type="text" id="add-moto-color" class="form-input" placeholder="e.g. Matte Black" required>
            </div>
            <div>
              <label class="form-label">${t("rider_lbl_moto_cc")}</label>
              <input type="number" id="add-moto-cc" class="form-input" placeholder="e.g. 150">
            </div>
          </div>

          <div style="margin-bottom: 1.5rem;">
            <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer; font-size: 0.9rem;">
              <input type="checkbox" id="add-moto-active" checked>
              <span>${t("moto_set_active_hint")}</span>
            </label>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 0.75rem;">
            <button type="button" id="moto-modal-cancel" class="btn btn-outline">${t("btn_cancel")}</button>
            <button type="submit" id="add-moto-submit-btn" class="btn btn-primary">${t("moto_btn_save_bike")}</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

export function initMotorcyclesEvents() {
  if (!isAuthenticated()) return;

  const alertBox = document.getElementById("moto-alert");
  const showAlert = (msg, isError = false) => {
    if (!alertBox) return;
    alertBox.style.display = "block";
    alertBox.style.background = isError ? "rgba(239, 68, 68, 0.15)" : "rgba(22, 163, 74, 0.15)";
    alertBox.style.color = isError ? "#ef4444" : "#16a34a";
    alertBox.style.border = `1px solid ${isError ? "#ef4444" : "#16a34a"}`;
    alertBox.textContent = msg;
  };

  const loadBikes = async () => {
    const container = document.getElementById("motorcycles-list-container");
    if (!container) return;

    try {
      const res = await fetchWithAuth("/api/v1/motorcycles");
      const bikes = await res.json();

      if (!bikes || bikes.length === 0) {
        container.innerHTML = `
          <div class="card" style="padding: 3rem 1.5rem; text-align: center;">
            <div style="font-size: 2.5rem; margin-bottom: 1rem;">🏍️</div>
            <h3 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 0.5rem;">${t("moto_none_found")}</h3>
            <p style="color: var(--text-light); max-width: 450px; margin: 0 auto 1.5rem;">${t("moto_none_desc")}</p>
            <button class="btn btn-primary btn-sm open-add-modal-trigger">${t("moto_btn_add_first")}</button>
          </div>
        `;
        document.querySelector(".open-add-modal-trigger")?.addEventListener("click", () => {
          modal.style.display = "flex";
        });
        return;
      }

      container.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 1.25rem;">
          ${bikes.map(bike => `
            <div class="card" style="padding: 1.75rem; border: 1px solid ${bike.is_active ? 'var(--primary)' : 'var(--border-subtle)'}; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1.25rem; position: relative; overflow: hidden;">
              ${bike.is_active ? `<div style="position: absolute; top: 0; left: 0; right: 0; height: 3px; background: var(--primary);"></div>` : ''}
              
              <div style="display: flex; align-items: center; gap: 1.25rem;">
                <div style="width: 56px; height: 56px; border-radius: 12px; background: ${bike.is_active ? 'rgba(22, 163, 74, 0.12)' : 'var(--bg-surface)'}; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; color: var(--primary);">
                  🏍️
                </div>
                <div>
                  <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                    <h3 style="font-size: 1.15rem; font-weight: 700; color: var(--text-main); margin: 0;">
                      ${bike.brand} ${bike.model}
                    </h3>
                    ${bike.is_active ? `<span class="badge badge-primary">★ ${t("moto_badge_active_primary")}</span>` : ''}
                    <span class="badge" style="background: rgba(147, 51, 234, 0.1); color: #9333ea;">✓ ${t("moto_badge_verified")}</span>
                  </div>
                  <div style="font-size: 0.88rem; color: var(--text-light); display: flex; gap: 1rem; flex-wrap: wrap;">
                    <span><strong>Plate:</strong> ${bike.license_plate}</span>
                    <span><strong>Color:</strong> ${bike.color}</span>
                    ${bike.cc ? `<span><strong>Displacement:</strong> ${bike.cc} cc</span>` : ''}
                  </div>
                </div>
              </div>

              <div style="display: flex; align-items: center; gap: 0.75rem;">
                ${
                  !bike.is_active
                    ? `<button class="btn btn-outline btn-sm activate-bike-btn" data-id="${bike.id}">${t("moto_btn_make_active")}</button>`
                    : ''
                }
                <button class="btn btn-sm delete-bike-btn" data-id="${bike.id}" style="color: var(--danger); border: 1px solid var(--border-subtle); background: none;" title="${t("moto_btn_delete")}">
                  🗑️
                </button>
              </div>
            </div>
          `).join("")}
        </div>
      `;

      // Attach activate listeners
      container.querySelectorAll(".activate-bike-btn").forEach(btn => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-id");
          try {
            const res = await fetchWithAuth(`/api/v1/motorcycles/${id}/activate`, { method: "POST" });
            if (res.ok) {
              showAlert(t("moto_activated_success"));
              loadBikes();
            }
          } catch (e) {
            showAlert("Failed to set active bike", true);
          }
        });
      });

      // Attach delete listeners
      container.querySelectorAll(".delete-bike-btn").forEach(btn => {
        btn.addEventListener("click", async () => {
          if (!confirm(t("moto_confirm_delete"))) return;
          const id = btn.getAttribute("data-id");
          try {
            const res = await fetchWithAuth(`/api/v1/motorcycles/${id}`, { method: "DELETE" });
            if (res.ok) {
              showAlert(t("moto_deleted_success"));
              loadBikes();
            }
          } catch (e) {
            showAlert("Failed to delete bike", true);
          }
        });
      });

    } catch (err) {
      container.innerHTML = `<p style="color: var(--danger); text-align: center;">${t("moto_failed_load")}</p>`;
    }
  };

  loadBikes();

  // Modal events
  const modal = document.getElementById("moto-add-modal");
  const openBtn = document.getElementById("moto-add-modal-btn");
  const closeBtn = document.getElementById("moto-modal-close");
  const cancelBtn = document.getElementById("moto-modal-cancel");
  const addForm = document.getElementById("moto-create-form");

  if (openBtn && modal) {
    openBtn.addEventListener("click", () => {
      modal.style.display = "flex";
    });
  }
  const closeModal = () => {
    if (modal) modal.style.display = "none";
    if (addForm) addForm.reset();
  };
  closeBtn?.addEventListener("click", closeModal);
  cancelBtn?.addEventListener("click", closeModal);

  // Submit new bike
  addForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById("add-moto-submit-btn");
    if (submitBtn) submitBtn.disabled = true;

    const payload = {
      brand: document.getElementById("add-moto-brand").value.trim(),
      model: document.getElementById("add-moto-model").value.trim(),
      license_plate: document.getElementById("add-moto-plate").value.trim(),
      color: document.getElementById("add-moto-color").value.trim(),
      cc: parseInt(document.getElementById("add-moto-cc").value, 10) || null,
      is_active: document.getElementById("add-moto-active").checked,
    };

    try {
      const res = await fetchWithAuth("/api/v1/motorcycles", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        closeModal();
        showAlert(t("moto_added_success"));
        loadBikes();
      } else {
        const errData = await res.json();
        showAlert(errData.detail || "Failed to add motorcycle", true);
      }
    } catch (err) {
      showAlert("Network error adding motorcycle", true);
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

