import { t } from "../utils/i18n.js";

/**
 * How It Works Page View (Fully Bilingual)
 */
export function renderHowItWorksPage() {
  return `
    <!-- HEADER -->
    <section class="section section-muted" style="padding-top: 4rem; padding-bottom: 3.5rem;">
      <div class="container text-center" style="max-width: 800px;">
        <span class="badge badge-accent">${t("hiw_badge")}</span>
        <h1 style="margin: 1rem 0 1.25rem 0;">${t("hiw_title")}</h1>
        <p style="font-size: 1.15rem;">
          ${t("hiw_desc")}
        </p>
      </div>
    </section>

    <!-- 5-STEP RIDE-SHARING WORKFLOW -->
    <section class="section">
      <div class="container" style="max-width: 900px;">
        <div style="display: flex; flex-direction: column; gap: 2rem;">
          
          <!-- Step 1 -->
          <div class="card" style="padding: 2.25rem; border-left: 6px solid var(--primary);">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
              <span class="step-number" style="margin-bottom: 0;">${t("hiw_step_label")} 1</span>
              <span class="badge badge-primary">${t("hiw_step1_badge")}</span>
            </div>
            <h3 style="margin-bottom: 0.75rem;">${t("hiw_step1_title")}</h3>
            <p style="margin-bottom: 0.75rem;">
              ${t("hiw_step1_desc")}
            </p>
            <div style="background-color: var(--bg-subtle); padding: 0.75rem 1rem; border-radius: var(--radius-sm); font-size: 0.88rem; color: var(--text-muted);">
              <strong>${t("hiw_step1_badge")}:</strong> ${t("hiw_step1_note")}
            </div>
          </div>

          <!-- Step 2 -->
          <div class="card" style="padding: 2.25rem; border-left: 6px solid var(--primary);">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
              <span class="step-number" style="margin-bottom: 0;">${t("hiw_step_label")} 2</span>
              <span class="badge badge-primary">${t("hiw_step2_badge")}</span>
            </div>
            <h3 style="margin-bottom: 0.75rem;">${t("hiw_step2_title")}</h3>
            <p style="margin-bottom: 0.75rem;">
              ${t("hiw_step2_desc")}
            </p>
            <div style="background-color: var(--bg-subtle); padding: 0.75rem 1rem; border-radius: var(--radius-sm); font-size: 0.88rem; color: var(--text-muted);">
              <strong>${t("nav_safety")}:</strong> ${t("hiw_step2_note")}
            </div>
          </div>

          <!-- Step 3 -->
          <div class="card" style="padding: 2.25rem; border-left: 6px solid var(--primary);">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
              <span class="step-number" style="margin-bottom: 0;">${t("hiw_step_label")} 3</span>
              <span class="badge badge-primary">${t("hiw_step3_badge")}</span>
            </div>
            <h3 style="margin-bottom: 0.75rem;">${t("hiw_step3_title")}</h3>
            <p style="margin-bottom: 0.75rem;">
              ${t("hiw_step3_desc")}
            </p>
          </div>

          <!-- Step 4 -->
          <div class="card" style="padding: 2.25rem; border-left: 6px solid var(--accent);">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
              <span class="step-number" style="margin-bottom: 0; color: var(--accent);">${t("hiw_step_label")} 4</span>
              <span class="badge badge-accent">${t("hiw_step4_badge")}</span>
            </div>
            <h3 style="margin-bottom: 0.75rem;">${t("hiw_step4_title")}</h3>
            <p style="margin-bottom: 0.75rem;">
              ${t("hiw_step4_desc")}
            </p>
            <div style="background-color: var(--bg-subtle); padding: 0.75rem 1rem; border-radius: var(--radius-sm); font-size: 0.88rem; color: var(--text-muted);">
              <strong>${t("safety_p3_title")}:</strong> ${t("hiw_step4_note")}
            </div>
          </div>

          <!-- Step 5 -->
          <div class="card" style="padding: 2.25rem; border-left: 6px solid #10b981;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
              <span class="step-number" style="margin-bottom: 0; color: #10b981;">${t("hiw_step_label")} 5</span>
              <span class="badge" style="background-color: #ecfdf5; color: #065f46;">${t("hiw_step5_badge")}</span>
            </div>
            <h3 style="margin-bottom: 0.75rem;">${t("hiw_step5_title")}</h3>
            <p style="margin-bottom: 0.75rem;">
              ${t("hiw_step5_desc")}
            </p>
          </div>

        </div>
      </div>
    </section>

    <!-- COMPARISON TABLE: VARSITY CHAKA VS COMMERCIAL APPS -->
    <section class="section section-muted">
      <div class="container">
        <div class="text-center" style="max-width: 650px; margin: 0 auto 3rem auto;">
          <span class="badge badge-primary">${t("hiw_comp_badge")}</span>
          <h2 style="margin: 0.75rem 0 1rem 0;">${t("hiw_comp_title")}</h2>
          <p>${t("hiw_comp_desc")}</p>
        </div>

        <div style="background: var(--bg-card); border-radius: var(--radius-xl); border: 1px solid var(--border-subtle); overflow-x: auto; box-shadow: var(--shadow-md);">
          <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.95rem;">
            <thead>
              <tr style="background-color: var(--bg-subtle); border-bottom: 1.5px solid var(--border-subtle);">
                <th style="padding: 1.25rem 1.5rem; font-weight: 700; color: var(--text-main);">${t("hiw_th_feature")}</th>
                <th style="padding: 1.25rem 1.5rem; font-weight: 700; color: var(--primary);">${t("hiw_th_vc")}</th>
                <th style="padding: 1.25rem 1.5rem; font-weight: 700; color: var(--text-light);">${t("hiw_th_comm")}</th>
              </tr>
            </thead>
            <tbody>
              <tr style="border-bottom: 1px solid var(--border-subtle);">
                <td style="padding: 1.25rem 1.5rem; font-weight: 600;">${t("hiw_row1_feat")}</td>
                <td style="padding: 1.25rem 1.5rem; color: #059669; font-weight: 600;">${t("hiw_row1_vc")}</td>
                <td style="padding: 1.25rem 1.5rem; color: var(--text-muted);">${t("hiw_row1_comm")}</td>
              </tr>
              <tr style="border-bottom: 1px solid var(--border-subtle);">
                <td style="padding: 1.25rem 1.5rem; font-weight: 600;">${t("hiw_row2_feat")}</td>
                <td style="padding: 1.25rem 1.5rem; color: #059669; font-weight: 600;">${t("hiw_row2_vc")}</td>
                <td style="padding: 1.25rem 1.5rem; color: var(--text-muted);">${t("hiw_row2_comm")}</td>
              </tr>
              <tr style="border-bottom: 1px solid var(--border-subtle);">
                <td style="padding: 1.25rem 1.5rem; font-weight: 600;">${t("hiw_row3_feat")}</td>
                <td style="padding: 1.25rem 1.5rem; color: #059669; font-weight: 600;">${t("hiw_row3_vc")}</td>
                <td style="padding: 1.25rem 1.5rem; color: var(--text-muted);">${t("hiw_row3_comm")}</td>
              </tr>
              <tr style="border-bottom: 1px solid var(--border-subtle);">
                <td style="padding: 1.25rem 1.5rem; font-weight: 600;">${t("hiw_row4_feat")}</td>
                <td style="padding: 1.25rem 1.5rem; color: #059669; font-weight: 600;">${t("hiw_row4_vc")}</td>
                <td style="padding: 1.25rem 1.5rem; color: var(--text-muted);">${t("hiw_row4_comm")}</td>
              </tr>
              <tr>
                <td style="padding: 1.25rem 1.5rem; font-weight: 600;">${t("hiw_row5_feat")}</td>
                <td style="padding: 1.25rem 1.5rem; color: #059669; font-weight: 600;">${t("hiw_row5_vc")}</td>
                <td style="padding: 1.25rem 1.5rem; color: var(--text-muted);">${t("hiw_row5_comm")}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="section text-center">
      <div class="container" style="max-width: 680px;">
        <h2>${t("hiw_cta_title")}</h2>
        <p style="margin: 1rem 0 2rem 0;">
          ${t("hiw_cta_desc")}
        </p>
        <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
          <a href="#/safety" class="btn btn-primary btn-lg">${t("hiw_cta_btn1")}</a>
          <a href="#/register" class="btn btn-outline btn-lg">${t("hiw_cta_btn2")}</a>
        </div>
      </div>
    </section>
  `;
}
