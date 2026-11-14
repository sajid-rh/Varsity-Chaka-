import { t } from "../utils/i18n.js";

/**
 * Phase 2 Preview & Roadmap Modal Component (Fully Bilingual)
 * Used for Login and Get Started buttons in Phase 1.
 */
export function renderPhase2Modal() {
  return `
    <div id="phase2-modal" class="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-content">
        <button id="modal-close-btn" class="modal-close" aria-label="Close dialog">&times;</button>
        
        <div style="display: inline-flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem;">
          <span class="badge badge-accent">${t("modal_badge")}</span>
        </div>

        <h3 id="modal-title" style="margin-bottom: 0.75rem;">${t("modal_title")}</h3>
        
        <p style="font-size: 0.95rem; margin-bottom: 1.25rem;">
          ${t("modal_desc")}
        </p>

        <div style="background-color: var(--bg-subtle); border-radius: var(--radius-md); padding: 1.25rem; margin-bottom: 1.5rem; border-left: 4px solid var(--primary);">
          <div style="font-weight: 700; font-size: 0.9rem; color: var(--text-main); margin-bottom: 0.35rem;">${t("modal_arrivals_title")}</div>
          <ul style="font-size: 0.85rem; color: var(--text-muted); padding-left: 1.2rem; line-height: 1.6;">
            <li>${t("modal_arr1")}</li>
            <li>${t("modal_arr2")}</li>
            <li>${t("modal_arr3")}</li>
            <li>${t("modal_arr4")}</li>
          </ul>
        </div>

        <form id="waitlist-form" style="display: flex; flex-direction: column; gap: 0.75rem;">
          <label for="waitlist-email" style="font-size: 0.85rem; font-weight: 600; color: var(--text-main);">
            ${t("modal_early_label")}
          </label>
          <div style="display: flex; gap: 0.5rem;">
            <input 
              type="email" 
              id="waitlist-email" 
              class="form-control" 
              placeholder="student@diu.edu.bd" 
              required 
              style="font-size: 0.9rem;"
            />
            <button type="submit" class="btn btn-primary btn-sm" style="white-space: nowrap;">${t("modal_notify_btn")}</button>
          </div>
          <div id="waitlist-feedback" class="form-feedback" style="display: none;"></div>
        </form>

        <div style="margin-top: 1.5rem; text-align: center;">
          <button id="modal-dismiss-btn" class="btn btn-outline btn-sm" style="width: 100%;">${t("modal_return_btn")}</button>
        </div>
      </div>
    </div>
  `;
}

export function initPhase2ModalEvents() {
  const modal = document.getElementById("phase2-modal");
  const closeBtn = document.getElementById("modal-close-btn");
  const dismissBtn = document.getElementById("modal-dismiss-btn");
  const form = document.getElementById("waitlist-form");
  const feedback = document.getElementById("waitlist-feedback");

  if (!modal) return;

  const closeModal = () => modal.classList.remove("active");

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (dismissBtn) dismissBtn.addEventListener("click", closeModal);

  // Close on backdrop click
  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  // Close on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("active")) {
      closeModal();
    }
  });

  // Hook all buttons that open this modal
  document.querySelectorAll("[data-open-phase2-modal]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      modal.classList.add("active");
    });
  });

  // Handle Waitlist Form
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("waitlist-email").value.trim();
      if (feedback) {
        feedback.textContent = `Thank you! (${email}) has been added to our early campus deployment list.`;
        feedback.className = "form-feedback success";
        feedback.style.display = "block";
      }
      form.reset();
    });
  }
}
