import { t } from "../utils/i18n.js";

/**
 * About Page View (Fully Bilingual)
 */
export function renderAboutPage() {
  return `
    <!-- ABOUT HEADER -->
    <section class="section section-muted" style="padding-top: 4rem; padding-bottom: 3.5rem;">
      <div class="container text-center" style="max-width: 800px;">
        <span class="badge badge-primary">${t("about_badge")}</span>
        <h1 style="margin: 1rem 0 1.25rem 0;">${t("about_title")}</h1>
        <p style="font-size: 1.15rem;">
          ${t("about_desc")}
        </p>
      </div>
    </section>

    <!-- CORE MISSION & THE PROBLEM -->
    <section class="section">
      <div class="container">
        <div class="grid grid-2" style="align-items: center; gap: 4rem;">
          <div>
            <span class="badge badge-accent">${t("about_challenge_badge")}</span>
            <h2 style="margin: 0.75rem 0 1.25rem 0;">${t("about_challenge_title")}</h2>
            <p style="margin-bottom: 1.25rem;">
              ${t("about_challenge_p1")}
            </p>
            <p style="margin-bottom: 1.25rem;">
              ${t("about_challenge_p2")}
            </p>
            <p>
              <strong>${t("about_challenge_p3_strong")}</strong> ${t("about_challenge_p3")}
            </p>
          </div>

          <div style="background-color: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-xl); padding: 2.5rem; box-shadow: var(--shadow-md);">
            <h3 style="margin-bottom: 1.5rem; font-size: 1.35rem; color: var(--secondary);">${t("about_pillars_title")}</h3>
            
            <div style="display: flex; gap: 1.25rem; margin-bottom: 1.5rem;">
              <div style="font-weight: 800; color: var(--primary); font-size: 1.25rem;">01</div>
              <div>
                <h4 style="font-size: 1.05rem; margin-bottom: 0.25rem;">${t("about_pillar1_title")}</h4>
                <p style="font-size: 0.92rem;">${t("about_pillar1_desc")}</p>
              </div>
            </div>

            <div style="display: flex; gap: 1.25rem; margin-bottom: 1.5rem;">
              <div style="font-weight: 800; color: var(--primary); font-size: 1.25rem;">02</div>
              <div>
                <h4 style="font-size: 1.05rem; margin-bottom: 0.25rem;">${t("about_pillar2_title")}</h4>
                <p style="font-size: 0.92rem;">${t("about_pillar2_desc")}</p>
              </div>
            </div>

            <div style="display: flex; gap: 1.25rem;">
              <div style="font-weight: 800; color: var(--primary); font-size: 1.25rem;">03</div>
              <div>
                <h4 style="font-size: 1.05rem; margin-bottom: 0.25rem;">${t("about_pillar3_title")}</h4>
                <p style="font-size: 0.92rem;">${t("about_pillar3_desc")}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- MISSION STATEMENT BANNER -->
    <section class="section section-dark">
      <div class="container text-center" style="max-width: 820px;">
        <span class="badge" style="background-color: rgba(255,255,255,0.15); color: #2dd4bf;">${t("about_mission_badge")}</span>
        <h2 style="margin: 1rem 0 1.25rem 0; font-size: 2.1rem;">
          ${t("about_mission_quote")}
        </h2>
        <p style="font-size: 1.05rem; line-height: 1.7; opacity: 0.9;">
          ${t("about_mission_desc")}
        </p>
      </div>
    </section>

    <!-- ARCHITECTURE & DEVELOPMENT PHILOSOPHY -->
    <section class="section">
      <div class="container">
        <div class="text-center" style="max-width: 680px; margin: 0 auto 3.5rem auto;">
          <span class="badge badge-primary">${t("about_eng_badge")}</span>
          <h2 style="margin: 0.75rem 0 1rem 0;">${t("about_eng_title")}</h2>
          <p>
            ${t("about_eng_desc")}
          </p>
        </div>

        <div class="grid grid-3">
          <div class="card">
            <h3 class="card-title">${t("about_phase1_title")}</h3>
            <p style="font-size: 0.92rem; margin-bottom: 1rem;">
              ${t("about_phase1_desc")}
            </p>
            <span class="badge badge-live">${t("about_phase1_badge")}</span>
          </div>

          <div class="card" style="opacity: 0.85;">
            <h3 class="card-title">${t("about_phase2_title")}</h3>
            <p style="font-size: 0.92rem; margin-bottom: 1rem;">
              ${t("about_phase2_desc")}
            </p>
            <span class="badge badge-accent">${t("about_phase2_badge")}</span>
          </div>

          <div class="card" style="opacity: 0.7;">
            <h3 class="card-title">${t("about_phase3_title")}</h3>
            <p style="font-size: 0.92rem; margin-bottom: 1rem;">
              ${t("about_phase3_desc")}
            </p>
            <span class="badge">${t("about_phase3_badge")}</span>
          </div>
        </div>
      </div>
    </section>
  `;
}
