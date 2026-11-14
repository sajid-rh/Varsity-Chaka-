import { t } from "../utils/i18n.js";

/**
 * Safety & Community Standards Page View (Fully Bilingual)
 */
export function renderSafetyPage() {
  return `
    <!-- HEADER -->
    <section class="section section-muted" style="padding-top: 4rem; padding-bottom: 3.5rem;">
      <div class="container text-center" style="max-width: 800px;">
        <span class="badge badge-primary">${t("safety_badge")}</span>
        <h1 style="margin: 1rem 0 1.25rem 0;">${t("safety_title")}</h1>
        <p style="font-size: 1.15rem;">
          ${t("safety_desc")}
        </p>
      </div>
    </section>

    <!-- CORE SAFETY PRINCIPLES -->
    <section class="section">
      <div class="container">
        <div class="grid grid-3">
          
          <!-- Pillar 1 -->
          <div class="card">
            <div class="card-icon" style="background-color: var(--primary-light); color: var(--primary);">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
            </div>
            <h3 class="card-title">${t("safety_p1_title")}</h3>
            <p style="font-size: 0.95rem;">
              ${t("safety_p1_desc")}
            </p>
          </div>

          <!-- Pillar 2 -->
          <div class="card">
            <div class="card-icon" style="background-color: var(--accent-light); color: #b45309;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
            </div>
            <h3 class="card-title">${t("safety_p2_title")}</h3>
            <p style="font-size: 0.95rem;">
              ${t("safety_p2_desc")}
            </p>
          </div>

          <!-- Pillar 3 -->
          <div class="card">
            <div class="card-icon" style="background-color: #ecfdf5; color: #059669;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              </svg>
            </div>
            <h3 class="card-title">${t("safety_p3_title")}</h3>
            <p style="font-size: 0.95rem;">
              ${t("safety_p3_desc")}
            </p>
          </div>

        </div>
      </div>
    </section>

    <!-- VERIFICATION PROCESS & ACCOUNTABILITY -->
    <section class="section section-muted">
      <div class="container">
        <div class="grid grid-2" style="align-items: center; gap: 4rem;">
          <div>
            <span class="badge badge-accent">${t("safety_vet_badge")}</span>
            <h2 style="margin: 0.75rem 0 1.25rem 0;">${t("safety_vet_title")}</h2>
            <p style="margin-bottom: 1.25rem;">
              ${t("safety_vet_desc")}
            </p>

            <ul style="display: flex; flex-direction: column; gap: 0.85rem; padding-left: 1.25rem; color: var(--text-muted); font-size: 0.95rem;">
              <li>${t("safety_vet_item1")}</li>
              <li>${t("safety_vet_item2")}</li>
              <li>${t("safety_vet_item3")}</li>
              <li>${t("safety_vet_item4")}</li>
            </ul>
          </div>

          <div class="card" style="padding: 2.5rem; background-color: var(--bg-card);">
            <h3 style="margin-bottom: 1.25rem; color: var(--secondary);">${t("safety_disc_title")}</h3>
            <p style="font-size: 0.95rem; margin-bottom: 1.25rem;">
              ${t("safety_disc_desc")}
            </p>

            <div style="display: flex; flex-direction: column; gap: 1rem;">
              <div style="border-left: 3px solid var(--danger); padding-left: 1rem;">
                <div style="font-weight: 700; color: var(--text-main); font-size: 0.95rem;">${t("safety_disc_h1")}</div>
                <div style="font-size: 0.88rem; color: var(--text-muted);">${t("safety_disc_p1")}</div>
              </div>

              <div style="border-left: 3px solid var(--danger); padding-left: 1rem;">
                <div style="font-weight: 700; color: var(--text-main); font-size: 0.95rem;">${t("safety_disc_h2")}</div>
                <div style="font-size: 0.88rem; color: var(--text-muted);">${t("safety_disc_p2")}</div>
              </div>

              <div style="border-left: 3px solid var(--primary); padding-left: 1rem;">
                <div style="font-weight: 700; color: var(--text-main); font-size: 0.95rem;">${t("safety_disc_h3")}</div>
                <div style="font-size: 0.88rem; color: var(--text-muted);">${t("safety_disc_p3")}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- TRANSPARENT ROADMAP NOTE -->
    <section class="section text-center">
      <div class="container" style="max-width: 780px;">
        <span class="badge badge-primary">${t("safety_trans_badge")}</span>
        <h2 style="margin: 1rem 0 1rem 0;">${t("safety_trans_title")}</h2>
        <p style="margin-bottom: 2rem;">
          ${t("safety_trans_desc")}
        </p>
        <a href="#/how-it-works" class="btn btn-outline">${t("safety_trans_btn")}</a>
      </div>
    </section>
  `;
}
