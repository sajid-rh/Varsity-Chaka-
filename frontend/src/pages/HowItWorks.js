import { t } from "../utils/i18n.js";
import { renderInfoSubnav } from "../components/InfoSubnav.js";

/**
 * How It Works Page View (Fully Bilingual, Modern & Comprehensive)
 */
export function renderHowItWorksPage() {
  return `
    <!-- SECTION 1: HERO / OPERATIONAL BLUEPRINT -->
    <section class="hiw-hero-section">
      <div class="container text-center" style="max-width: 820px;">
        ${renderInfoSubnav("how-it-works")}

        <span class="hiw-hero-badge">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
            <polyline points="2 17 12 22 22 17"></polyline>
            <polyline points="2 12 12 17 22 12"></polyline>
          </svg>
          ${t("hiw_badge")}
        </span>
        <h1 class="hiw-hero-title">${t("hiw_title")}</h1>
        <p class="hiw-hero-desc">
          ${t("hiw_desc")}
        </p>
      </div>
    </section>

    <!-- SECTION 2: 5-STEP RIDE-SHARING WORKFLOW -->
    <section class="hiw-steps-section">
      <div class="container">
        <div class="hiw-steps-track">
          
          <!-- Step 1 -->
          <div class="hiw-step-card step-theme-teal">
            <div class="hiw-step-header">
              <span class="hiw-step-badge-num">${t("hiw_step_label")} 1</span>
              <span class="hiw-step-badge-phase badge-teal">${t("hiw_step1_badge")}</span>
            </div>
            <h3 class="hiw-step-title">${t("hiw_step1_title")}</h3>
            <p class="hiw-step-desc">${t("hiw_step1_desc")}</p>
            <div class="hiw-step-note">
              <strong>${t("hiw_step1_badge")}:</strong> ${t("hiw_step1_note")}
            </div>
          </div>

          <!-- Step 2 -->
          <div class="hiw-step-card step-theme-teal">
            <div class="hiw-step-header">
              <span class="hiw-step-badge-num">${t("hiw_step_label")} 2</span>
              <span class="hiw-step-badge-phase badge-teal">${t("hiw_step2_badge")}</span>
            </div>
            <h3 class="hiw-step-title">${t("hiw_step2_title")}</h3>
            <p class="hiw-step-desc">${t("hiw_step2_desc")}</p>
            <div class="hiw-step-note">
              <strong>${t("nav_safety")}:</strong> ${t("hiw_step2_note")}
            </div>
          </div>

          <!-- Step 3 -->
          <div class="hiw-step-card step-theme-teal">
            <div class="hiw-step-header">
              <span class="hiw-step-badge-num">${t("hiw_step_label")} 3</span>
              <span class="hiw-step-badge-phase badge-teal">${t("hiw_step3_badge")}</span>
            </div>
            <h3 class="hiw-step-title">${t("hiw_step3_title")}</h3>
            <p class="hiw-step-desc">${t("hiw_step3_desc")}</p>
          </div>

          <!-- Step 4 -->
          <div class="hiw-step-card step-theme-amber">
            <div class="hiw-step-header">
              <span class="hiw-step-badge-num" style="color: #b45309;">${t("hiw_step_label")} 4</span>
              <span class="hiw-step-badge-phase badge-amber">${t("hiw_step4_badge")}</span>
            </div>
            <h3 class="hiw-step-title">${t("hiw_step4_title")}</h3>
            <p class="hiw-step-desc">${t("hiw_step4_desc")}</p>
            <div class="hiw-step-note" style="border-left-color: #f59e0b;">
              <strong>${t("safety_p3_title")}:</strong> ${t("hiw_step4_note")}
            </div>
          </div>

          <!-- Step 5 -->
          <div class="hiw-step-card step-theme-emerald">
            <div class="hiw-step-header">
              <span class="hiw-step-badge-num" style="color: #38b6ff;">${t("hiw_step_label")} 5</span>
              <span class="hiw-step-badge-phase badge-emerald">${t("hiw_step5_badge")}</span>
            </div>
            <h3 class="hiw-step-title">${t("hiw_step5_title")}</h3>
            <p class="hiw-step-desc">${t("hiw_step5_desc")}</p>
          </div>

        </div>
      </div>
    </section>

    <!-- SECTION 3: ONE JOURNEY, CONNECTED STEP BY STEP (1fr 1fr) -->
    <section class="hiw-journey-section">
      <div class="container">
        <div class="hiw-journey-grid">
          
          <!-- Left Column: Visual Presentation (Meta Animated B&W Canvas) -->
          <div class="hiw-journey-visual-wrap">
            <div class="meta-bw-canvas" style="border-radius: var(--radius-lg); min-height: 380px;">
              <div class="meta-orbit-ring meta-orbit-ring-lg">
                <div class="meta-orbit-dot"></div>
              </div>
              <div class="meta-icon-center anim-meta-float">
                <div class="meta-icon-badge meta-icon-badge-lg">
                  <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="5.5" cy="17.5" r="3.5"></circle>
                    <circle cx="18.5" cy="17.5" r="3.5"></circle>
                    <path d="M15 6h-3l-2.5 4.5H16l1.5-2.5H21"></path>
                    <path d="M9.5 10.5 6 17.5"></path>
                    <path d="M14 17.5l-3.5-7"></path>
                    <circle cx="12" cy="5" r="1.5" fill="#ffffff"></circle>
                  </svg>
                </div>
              </div>
            </div>
            <div class="hiw-journey-floating-pill">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2dd4bf" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
              <div>
                <strong style="display: block; font-size: 0.95rem;">${t("hiw_journey_badge_verified")}</strong>
                <span style="font-size: 0.78rem; opacity: 0.85;">100% University Verified Commute Network</span>
              </div>
            </div>
          </div>

          <!-- Right Column: 4-Stage Vertical Journey Flow -->
          <div>
            <span class="hiw-hero-badge" style="margin-bottom: 0.75rem;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              ${t("hiw_journey_badge")}
            </span>
            <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); line-height: 1.25; margin-bottom: 0.75rem;">
              ${t("hiw_journey_title")}
            </h2>
            <p style="color: var(--text-muted); font-size: 1rem; line-height: 1.6; margin-bottom: 1.75rem;">
              ${t("hiw_journey_desc")}
            </p>

            <div class="hiw-journey-flow-list">
              <!-- Stage 1 -->
              <div class="hiw-journey-stage-item">
                <div class="hiw-journey-stage-iconbox">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                </div>
                <div class="hiw-journey-stage-body">
                  <div class="hiw-journey-stage-top">
                    <span class="hiw-journey-stage-title">${t("hiw_journey_s1_title")}</span>
                    <span class="hiw-journey-stage-status">${t("hiw_journey_s1_status")}</span>
                  </div>
                  <p class="hiw-journey-stage-desc">${t("hiw_journey_s1_desc")}</p>
                </div>
              </div>

              <!-- Stage 2 -->
              <div class="hiw-journey-stage-item">
                <div class="hiw-journey-stage-iconbox">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  </svg>
                </div>
                <div class="hiw-journey-stage-body">
                  <div class="hiw-journey-stage-top">
                    <span class="hiw-journey-stage-title">${t("hiw_journey_s2_title")}</span>
                    <span class="hiw-journey-stage-status">${t("hiw_journey_s2_status")}</span>
                  </div>
                  <p class="hiw-journey-stage-desc">${t("hiw_journey_s2_desc")}</p>
                </div>
              </div>

              <!-- Stage 3 -->
              <div class="hiw-journey-stage-item">
                <div class="hiw-journey-stage-iconbox">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path>
                  </svg>
                </div>
                <div class="hiw-journey-stage-body">
                  <div class="hiw-journey-stage-top">
                    <span class="hiw-journey-stage-title">${t("hiw_journey_s3_title")}</span>
                    <span class="hiw-journey-stage-status">${t("hiw_journey_s3_status")}</span>
                  </div>
                  <p class="hiw-journey-stage-desc">${t("hiw_journey_s3_desc")}</p>
                </div>
              </div>

              <!-- Stage 4 -->
              <div class="hiw-journey-stage-item">
                <div class="hiw-journey-stage-iconbox">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                  </svg>
                </div>
                <div class="hiw-journey-stage-body">
                  <div class="hiw-journey-stage-top">
                    <span class="hiw-journey-stage-title">${t("hiw_journey_s4_title")}</span>
                    <span class="hiw-journey-stage-status" style="background: rgba(15, 118, 110, 0.15); color: var(--primary);">${t("hiw_journey_s4_status")}</span>
                  </div>
                  <p class="hiw-journey-stage-desc">${t("hiw_journey_s4_desc")}</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- SECTION 4: BUILT AROUND THE STUDENT JOURNEY (repeat(3, 1fr)) -->
    <section class="hiw-student-section">
      <div class="container">
        <div class="text-center" style="max-width: 680px; margin: 0 auto 3rem auto;">
          <span class="hiw-hero-badge">${t("hiw_student_badge")}</span>
          <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); margin-bottom: 0.75rem;">
            ${t("hiw_student_title")}
          </h2>
          <p style="color: var(--text-muted); font-size: 1.05rem;">
            ${t("hiw_student_desc")}
          </p>
        </div>

        <div class="hiw-student-grid">
          <!-- Card 1 -->
          <div class="hiw-student-card">
            <div class="hiw-student-img-wrap">
              <div class="meta-bw-canvas" style="min-height: 180px;">
                <div class="meta-icon-center anim-meta-float" style="margin-bottom: 0;">
                  <div class="meta-icon-badge" style="width: 72px; height: 72px;">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                      <path d="M9 12l2 2 4-4"></path>
                    </svg>
                  </div>
                </div>
              </div>
              <div class="hiw-student-icon-pill">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
              </div>
            </div>
            <div class="hiw-student-body">
              <h3 class="hiw-student-title">${t("hiw_student_c1_title")}</h3>
              <p class="hiw-student-desc">${t("hiw_student_c1_desc")}</p>
            </div>
          </div>

          <!-- Card 2 -->
          <div class="hiw-student-card">
            <div class="hiw-student-img-wrap">
              <div class="meta-bw-canvas" style="min-height: 180px;">
                <div class="meta-icon-center anim-meta-pulse" style="margin-bottom: 0;">
                  <div class="meta-icon-badge" style="width: 72px; height: 72px;">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="12" cy="12" r="10"></circle>
                      <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                  </div>
                </div>
              </div>
              <div class="hiw-student-icon-pill">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              </div>
            </div>
            <div class="hiw-student-body">
              <h3 class="hiw-student-title">${t("hiw_student_c2_title")}</h3>
              <p class="hiw-student-desc">${t("hiw_student_c2_desc")}</p>
            </div>
          </div>

          <!-- Card 3 -->
          <div class="hiw-student-card">
            <div class="hiw-student-img-wrap">
              <div class="meta-bw-canvas" style="min-height: 180px;">
                <div class="meta-icon-center anim-meta-float" style="margin-bottom: 0;">
                  <div class="meta-icon-badge" style="width: 72px; height: 72px;">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
                      <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
                    </svg>
                  </div>
                </div>
              </div>
              <div class="hiw-student-icon-pill">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>
              </div>
            </div>
            <div class="hiw-student-body">
              <h3 class="hiw-student-title">${t("hiw_student_c3_title")}</h3>
              <p class="hiw-student-desc">${t("hiw_student_c3_desc")}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 5: COMPARISON TABLE -->
    <section class="hiw-comp-section">
      <div class="container">
        <div class="text-center" style="max-width: 680px; margin: 0 auto 3rem auto;">
          <span class="hiw-hero-badge">${t("hiw_comp_badge")}</span>
          <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); margin-bottom: 0.75rem;">
            ${t("hiw_comp_title")}
          </h2>
          <p style="color: var(--text-muted); font-size: 1.05rem;">${t("hiw_comp_desc")}</p>
        </div>

        <div class="hiw-comp-table-container">
          <div class="hiw-table-wrapper">
            <table class="hiw-comp-table">
              <thead>
                <tr>
                  <th class="col-feature">${t("hiw_th_feature")}</th>
                  <th class="col-vc">
                    <div style="display: flex; align-items: center; gap: 0.4rem;">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                      </svg>
                      ${t("hiw_th_vc")}
                    </div>
                  </th>
                  <th class="col-commercial">${t("hiw_th_comm")}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="col-feature">${t("hiw_row1_feat")}</td>
                  <td class="col-vc">
                    <span style="display: inline-flex; align-items: center; gap: 0.4rem;">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#38b6ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      ${t("hiw_row1_vc")}
                    </span>
                  </td>
                  <td class="col-commercial">${t("hiw_row1_comm")}</td>
                </tr>
                <tr>
                  <td class="col-feature">${t("hiw_row2_feat")}</td>
                  <td class="col-vc">
                    <span style="display: inline-flex; align-items: center; gap: 0.4rem;">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#38b6ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      ${t("hiw_row2_vc")}
                    </span>
                  </td>
                  <td class="col-commercial">${t("hiw_row2_comm")}</td>
                </tr>
                <tr>
                  <td class="col-feature">${t("hiw_row3_feat")}</td>
                  <td class="col-vc">
                    <span style="display: inline-flex; align-items: center; gap: 0.4rem;">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#38b6ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      ${t("hiw_row3_vc")}
                    </span>
                  </td>
                  <td class="col-commercial">${t("hiw_row3_comm")}</td>
                </tr>
                <tr>
                  <td class="col-feature">${t("hiw_row4_feat")}</td>
                  <td class="col-vc">
                    <span style="display: inline-flex; align-items: center; gap: 0.4rem;">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#38b6ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      ${t("hiw_row4_vc")}
                    </span>
                  </td>
                  <td class="col-commercial">${t("hiw_row4_comm")}</td>
                </tr>
                <tr>
                  <td class="col-feature">${t("hiw_row5_feat")}</td>
                  <td class="col-vc">
                    <span style="display: inline-flex; align-items: center; gap: 0.4rem;">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#38b6ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      ${t("hiw_row5_vc")}
                    </span>
                  </td>
                  <td class="col-commercial">${t("hiw_row5_comm")}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 6: SAFETY BUILT INTO EVERY STEP (Navy Section) -->
    <section class="hiw-safety-section">
      <div class="container">
        <div class="hiw-safety-grid">
          
          <!-- Left Column: Visual (Meta Animated B&W Canvas) -->
          <div class="hiw-safety-visual-wrap">
            <div class="meta-bw-canvas" style="border-radius: var(--radius-lg); min-height: 380px;">
              <div class="meta-orbit-ring meta-orbit-ring-lg">
                <div class="meta-orbit-dot"></div>
              </div>
              <div class="meta-icon-center anim-meta-pulse">
                <div class="meta-icon-badge meta-icon-badge-lg">
                  <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                    <circle cx="12" cy="11" r="3"></circle>
                  </svg>
                </div>
              </div>
            </div>
            <div class="hiw-safety-pill-tag">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
              <span>Safe Campus Culture</span>
            </div>
          </div>

          <!-- Right Column: Safety Information -->
          <div>
            <span class="hiw-safety-badge">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
              ${t("hiw_safety_badge")}
            </span>
            <h2 class="hiw-safety-title">${t("hiw_safety_title")}</h2>
            <p class="hiw-safety-desc">${t("hiw_safety_desc")}</p>

            <div class="hiw-safety-features-grid">
              <!-- Point 1 -->
              <div class="hiw-safety-feat-item">
                <div class="hiw-safety-feat-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"></path><path d="M6 6h10"></path><path d="M6 10h10"></path></svg></div>
                <h4 class="hiw-safety-feat-title">${t("hiw_safety_p1_title")}</h4>
                <p class="hiw-safety-feat-desc">${t("hiw_safety_p1_desc")}</p>
              </div>

              <!-- Point 2 -->
              <div class="hiw-safety-feat-item">
                <div class="hiw-safety-feat-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg></div>
                <h4 class="hiw-safety-feat-title">${t("hiw_safety_p2_title")}</h4>
                <p class="hiw-safety-feat-desc">${t("hiw_safety_p2_desc")}</p>
              </div>

              <!-- Point 3 -->
              <div class="hiw-safety-feat-item">
                <div class="hiw-safety-feat-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg></div>
                <h4 class="hiw-safety-feat-title">${t("hiw_safety_p3_title")}</h4>
                <p class="hiw-safety-feat-desc">${t("hiw_safety_p3_desc")}</p>
              </div>

              <!-- Point 4 -->
              <div class="hiw-safety-feat-item">
                <div class="hiw-safety-feat-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg></div>
                <h4 class="hiw-safety-feat-title">${t("hiw_safety_p4_title")}</h4>
                <p class="hiw-safety-feat-desc">${t("hiw_safety_p4_desc")}</p>
              </div>
            </div>

            <a href="#/safety" class="hiw-safety-btn">
              <span>${t("hiw_safety_btn")}</span>
            </a>
          </div>

        </div>
      </div>
    </section>

    <!-- SECTION 7: WHAT MAKES THE EXPERIENCE DIFFERENT (repeat(3, 1fr)) -->
    <section class="hiw-diff-section">
      <div class="container">
        <div class="text-center" style="max-width: 680px; margin: 0 auto 3rem auto;">
          <span class="hiw-hero-badge">${t("hiw_diff_badge")}</span>
          <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); margin-bottom: 0.75rem;">
            ${t("hiw_diff_title")}
          </h2>
          <p style="color: var(--text-muted); font-size: 1.05rem;">
            ${t("hiw_diff_desc")}
          </p>
        </div>

        <div class="hiw-diff-grid">
          <!-- Card 1: Peer-to-Peer -->
          <div class="hiw-diff-card">
            <div class="hiw-diff-img-wrap">
              <div class="meta-bw-canvas" style="min-height: 160px;">
                <div class="meta-icon-center anim-meta-float" style="margin-bottom: 0;">
                  <div class="meta-icon-badge" style="width: 68px; height: 68px;">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="18" cy="5" r="3"></circle>
                      <circle cx="6" cy="12" r="3"></circle>
                      <circle cx="18" cy="19" r="3"></circle>
                      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
                    </svg>
                  </div>
                </div>
              </div>
            </div>
            <div class="hiw-diff-body">
              <div class="hiw-diff-icon-bar">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
              </div>
              <h3 class="hiw-diff-title">${t("hiw_diff_c1_title")}</h3>
              <p class="hiw-diff-desc">${t("hiw_diff_c1_desc")}</p>
              <div class="hiw-diff-accent-line"></div>
            </div>
          </div>

          <!-- Card 2: Non-Commercial -->
          <div class="hiw-diff-card">
            <div class="hiw-diff-img-wrap">
              <div class="meta-bw-canvas" style="min-height: 160px;">
                <div class="meta-icon-center anim-meta-pulse" style="margin-bottom: 0;">
                  <div class="meta-icon-badge" style="width: 68px; height: 68px;">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                      <line x1="12" y1="1" x2="12" y2="23"></line>
                      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                    </svg>
                  </div>
                </div>
              </div>
            </div>
            <div class="hiw-diff-body">
              <div class="hiw-diff-icon-bar" style="background: rgba(245, 158, 11, 0.12); color: #d97706;">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="12" y1="1" x2="12" y2="23"></line>
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                </svg>
              </div>
              <h3 class="hiw-diff-title">${t("hiw_diff_c2_title")}</h3>
              <p class="hiw-diff-desc">${t("hiw_diff_c2_desc")}</p>
              <div class="hiw-diff-accent-line" style="background: linear-gradient(90deg, #d97706 0%, transparent 100%);"></div>
            </div>
          </div>

          <!-- Card 3: Campus-Focused -->
          <div class="hiw-diff-card">
            <div class="hiw-diff-img-wrap">
              <div class="meta-bw-canvas" style="min-height: 160px;">
                <div class="meta-icon-center anim-meta-float" style="margin-bottom: 0;">
                  <div class="meta-icon-badge" style="width: 68px; height: 68px;">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                      <circle cx="12" cy="10" r="3"></circle>
                    </svg>
                  </div>
                </div>
              </div>
            </div>
            <div class="hiw-diff-body">
              <div class="hiw-diff-icon-bar" style="background: rgba(56, 182, 255, 0.12); color: #38b6ff;">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
              </div>
              <h3 class="hiw-diff-title">${t("hiw_diff_c3_title")}</h3>
              <p class="hiw-diff-desc">${t("hiw_diff_c3_desc")}</p>
              <div class="hiw-diff-accent-line" style="background: linear-gradient(90deg, #38b6ff 0%, transparent 100%);"></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 8: MADE FOR EVERYDAY CAMPUS LIFE (repeat(3, 1fr)) -->
    <section class="hiw-story-section">
      <div class="container">
        <div class="text-center" style="max-width: 680px; margin: 0 auto 3rem auto;">
          <span class="hiw-hero-badge">${t("hiw_story_badge")}</span>
          <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); margin-bottom: 0.75rem;">
            ${t("hiw_story_title")}
          </h2>
          <p style="color: var(--text-muted); font-size: 1.05rem;">
            ${t("hiw_story_desc")}
          </p>
        </div>

        <div class="hiw-story-grid">
          <!-- Story 1 -->
          <div class="hiw-story-card">
            <div class="meta-bw-canvas" style="min-height: 240px;">
              <div class="meta-icon-center anim-meta-float">
                <div class="meta-icon-badge">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 21h18"></path>
                    <path d="M5 21V7l7-4 7 4v14"></path>
                  </svg>
                </div>
              </div>
            </div>
            <div class="hiw-story-overlay">
              <h4 class="hiw-story-title">${t("hiw_story_img1_title")}</h4>
              <p class="hiw-story-sub">${t("hiw_story_img1_sub")}</p>
            </div>
          </div>

          <!-- Story 2 -->
          <div class="hiw-story-card">
            <div class="meta-bw-canvas" style="min-height: 240px;">
              <div class="meta-icon-center anim-meta-pulse">
                <div class="meta-icon-badge">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                  </svg>
                </div>
              </div>
            </div>
            <div class="hiw-story-overlay">
              <h4 class="hiw-story-title">${t("hiw_story_img2_title")}</h4>
              <p class="hiw-story-sub">${t("hiw_story_img2_sub")}</p>
            </div>
          </div>

          <!-- Story 3 -->
          <div class="hiw-story-card">
            <div class="meta-bw-canvas" style="min-height: 240px;">
              <div class="meta-icon-center anim-meta-float">
                <div class="meta-icon-badge">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                  </svg>
                </div>
              </div>
            </div>
            <div class="hiw-story-overlay">
              <h4 class="hiw-story-title">${t("hiw_story_img3_title")}</h4>
              <p class="hiw-story-sub">${t("hiw_story_img3_sub")}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 9: QUESTIONS BEFORE YOU RIDE? (Compact FAQ Preview) -->
    <section class="hiw-faq-section">
      <div class="container hiw-faq-container">
        <div class="text-center" style="margin-bottom: 2.75rem;">
          <span class="hiw-hero-badge">${t("hiw_faq_badge")}</span>
          <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); margin-bottom: 0.75rem;">
            ${t("hiw_faq_title")}
          </h2>
          <p style="color: var(--text-muted); font-size: 1.05rem;">
            ${t("hiw_faq_desc")}
          </p>
        </div>

        <div class="hiw-faq-accordion">
          <!-- FAQ 1 -->
          <details class="hiw-faq-item" open>
            <summary class="hiw-faq-summary">
              <span>${t("hiw_faq_q1")}</span>
              <span class="hiw-faq-chevron">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </span>
            </summary>
            <div class="hiw-faq-answer">
              ${t("hiw_faq_a1")}
            </div>
          </details>

          <!-- FAQ 2 -->
          <details class="hiw-faq-item">
            <summary class="hiw-faq-summary">
              <span>${t("hiw_faq_q2")}</span>
              <span class="hiw-faq-chevron">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </span>
            </summary>
            <div class="hiw-faq-answer">
              ${t("hiw_faq_a2")}
            </div>
          </details>

          <!-- FAQ 3 -->
          <details class="hiw-faq-item">
            <summary class="hiw-faq-summary">
              <span>${t("hiw_faq_q3")}</span>
              <span class="hiw-faq-chevron">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </span>
            </summary>
            <div class="hiw-faq-answer">
              ${t("hiw_faq_a3")}
            </div>
          </details>
        </div>

        <div class="text-center">
          <a href="#/faq" class="btn btn-outline" style="border-radius: 9999px; padding: 0.65rem 1.6rem; font-weight: 700;">
            ${t("hiw_faq_btn")}
          </a>
        </div>
      </div>
    </section>

    <!-- SECTION 10: IMPROVED FINAL CTA -->
    <section class="hiw-cta-section">
      <div class="container">
        <div class="hiw-cta-box">
          <h2 class="hiw-cta-title">${t("hiw_cta_title")}</h2>
          <p class="hiw-cta-desc">
            ${t("hiw_cta_desc")}
          </p>
          <div class="hiw-cta-btns">
            <a href="#/register" class="btn btn-primary btn-lg" style="font-weight: 700;">
              ${t("hiw_cta_btn2")} →
            </a>
            <a href="#/safety" class="btn btn-outline btn-lg" style="font-weight: 600;">
              ${t("hiw_cta_btn1")}
            </a>
          </div>
        </div>
      </div>
    </section>
  `;
}
