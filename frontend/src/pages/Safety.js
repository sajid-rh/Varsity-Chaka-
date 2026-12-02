import { t } from "../utils/i18n.js";
import { isAuthenticated } from "../utils/auth.js";
import { renderInfoSubnav } from "../components/InfoSubnav.js";

/**
 * Safety & Community Standards Page View (Fully Bilingual, Modern & Comprehensive)
 */
export function renderSafetyPage() {
  return `
    <!-- SECTION 1: HERO SECTION -->
    <section class="safe-hero-section">
      <div class="container text-center" style="max-width: 820px;">
        ${renderInfoSubnav("safety")}

        <span class="safe-hero-badge">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
          </svg>
          ${t("safety_badge")}
        </span>
        <h1 class="safe-hero-title">${t("safety_title")}</h1>
        <p class="safe-hero-desc">
          ${t("safety_desc")}
        </p>

        <!-- Compact Hero Visual Status Strip -->
        <div class="safe-hero-pill-strip">
          <div class="safe-hero-pill-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#38b6ff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            </svg>
            <span>Verified Campus Peer-to-Peer</span>
          </div>
          <span style="opacity: 0.3;">•</span>
          <div class="safe-hero-pill-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span>Strict 1:1 Passenger Limit</span>
          </div>
          <span style="opacity: 0.3;">•</span>
          <div class="safe-hero-pill-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
            </svg>
            <span>Mandatory Certified Helmets</span>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 2: 3 CORE SAFETY PRINCIPLES (repeat(3, 1fr)) -->
    <section class="safe-pillars-section">
      <div class="container">
        <div class="safe-pillars-grid">
          
          <!-- Pillar 1: Institutional Identity -->
          <div class="safe-pillar-card pillar-teal">
            <div class="safe-pillar-icon">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
            </div>
            <h3 class="safe-pillar-title">${t("safety_p1_title")}</h3>
            <p class="safe-pillar-desc">${t("safety_p1_desc")}</p>
          </div>

          <!-- Pillar 2: Strict 1:1 Passenger Limit -->
          <div class="safe-pillar-card pillar-amber">
            <div class="safe-pillar-icon">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>
            <h3 class="safe-pillar-title">${t("safety_p2_title")}</h3>
            <p class="safe-pillar-desc">${t("safety_p2_desc")}</p>
          </div>

          <!-- Pillar 3: Mandatory Helmet Standard -->
          <div class="safe-pillar-card pillar-emerald">
            <div class="safe-pillar-icon">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              </svg>
            </div>
            <h3 class="safe-pillar-title">${t("safety_p3_title")}</h3>
            <p class="safe-pillar-desc">${t("safety_p3_desc")}</p>
          </div>

        </div>
      </div>
    </section>

    <!-- SECTION 3: PHOTO + SAFETY STORY SECTION (1fr 1fr) -->
    <section class="safe-prep-section">
      <div class="container">
        <div class="safe-prep-grid">
          
          <!-- Left Column: Realistic Campus Rider Visual (Meta Animated B&W Canvas) -->
          <div class="safe-prep-visual-wrap">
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
            <div class="safe-prep-floating-badge">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2dd4bf" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
              <div>
                <strong style="display: block; font-size: 0.95rem;">Responsible Campus Mobility</strong>
                <span style="font-size: 0.78rem; opacity: 0.85;">Certified Helmet & Vehicle Compliance Verified</span>
              </div>
            </div>
          </div>

          <!-- Right Column: 4 Safety Checkpoints -->
          <div>
            <span class="safe-hero-badge" style="margin-bottom: 0.75rem;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              ${t("safety_prep_badge")}
            </span>
            <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); line-height: 1.25; margin-bottom: 0.75rem;">
              ${t("safety_prep_title")}
            </h2>
            <p style="color: var(--text-muted); font-size: 1rem; line-height: 1.6; margin-bottom: 1.75rem;">
              ${t("safety_prep_desc")}
            </p>

            <div class="safe-prep-checklist">
              <!-- Checkpoint 1 -->
              <div class="safe-prep-item">
                <div class="safe-prep-item-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </div>
                <div class="safe-prep-item-body">
                  <h4 class="safe-prep-item-title">${t("safety_prep_chk1")}</h4>
                  <p class="safe-prep-item-sub">${t("safety_prep_chk1_sub")}</p>
                </div>
              </div>

              <!-- Checkpoint 2 -->
              <div class="safe-prep-item">
                <div class="safe-prep-item-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </div>
                <div class="safe-prep-item-body">
                  <h4 class="safe-prep-item-title">${t("safety_prep_chk2")}</h4>
                  <p class="safe-prep-item-sub">${t("safety_prep_chk2_sub")}</p>
                </div>
              </div>

              <!-- Checkpoint 3 -->
              <div class="safe-prep-item">
                <div class="safe-prep-item-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </div>
                <div class="safe-prep-item-body">
                  <h4 class="safe-prep-item-title">${t("safety_prep_chk3")}</h4>
                  <p class="safe-prep-item-sub">${t("safety_prep_chk3_sub")}</p>
                </div>
              </div>

              <!-- Checkpoint 4 -->
              <div class="safe-prep-item">
                <div class="safe-prep-item-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </div>
                <div class="safe-prep-item-body">
                  <h4 class="safe-prep-item-title">${t("safety_prep_chk4")}</h4>
                  <p class="safe-prep-item-sub">${t("safety_prep_chk4_sub")}</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- SECTION 4: IMPROVED VERIFICATION & REPORTING SECTION -->
    <section class="safe-vetting-section">
      <div class="container">
        <div class="safe-vetting-grid">
          
          <!-- Left: Verification Vetting System -->
          <div class="safe-vetting-left">
            <span class="safe-hero-badge" style="margin-bottom: 0.75rem;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
              </svg>
              ${t("safety_vet_badge")}
            </span>
            <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); margin-bottom: 0.75rem;">
              ${t("safety_vet_title")}
            </h2>
            <p style="color: var(--text-muted); font-size: 1rem; line-height: 1.6; margin-bottom: 1.25rem;">
              ${t("safety_vet_desc")}
            </p>

            <div class="safe-vet-items-list">
              <div class="safe-vet-item-row">
                <div class="safe-vet-check-icon"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></div>
                <div class="safe-vet-item-text">${t("safety_vet_item1")}</div>
              </div>
              <div class="safe-vet-item-row">
                <div class="safe-vet-check-icon"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></div>
                <div class="safe-vet-item-text">${t("safety_vet_item2")}</div>
              </div>
              <div class="safe-vet-item-row">
                <div class="safe-vet-check-icon"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></div>
                <div class="safe-vet-item-text">${t("safety_vet_item3")}</div>
              </div>
              <div class="safe-vet-item-row">
                <div class="safe-vet-check-icon"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></div>
                <div class="safe-vet-item-text">${t("safety_vet_item4")}</div>
              </div>
            </div>
          </div>

          <!-- Right: Reporting & Disciplinary Policy Card -->
          <div class="safe-disc-card">
            <div>
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.75rem;">
                <h3 style="font-size: 1.35rem; font-weight: 800; color: var(--text-main);">${t("safety_disc_title")}</h3>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"></path><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"></path><path d="M7 21h10"></path><path d="M12 3v18"></path><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"></path></svg>
              </div>
              <p style="font-size: 0.95rem; color: var(--text-muted); line-height: 1.6;">
                ${t("safety_disc_desc")}
              </p>

              <div class="safe-disc-policy-list">
                <!-- Policy 1: Immediate Reporting -->
                <div class="safe-disc-policy-item policy-warning">
                  <div class="safe-disc-policy-head">${t("safety_disc_h1")}</div>
                  <div class="safe-disc-policy-desc">${t("safety_disc_p1")}</div>
                </div>

                <!-- Policy 2: Instant Account Suspension -->
                <div class="safe-disc-policy-item policy-urgent">
                  <div class="safe-disc-policy-head">${t("safety_disc_h2")}</div>
                  <div class="safe-disc-policy-desc">${t("safety_disc_p2")}</div>
                </div>

                <!-- Policy 3: University Coordination -->
                <div class="safe-disc-policy-item policy-info">
                  <div class="safe-disc-policy-head">${t("safety_disc_h3")}</div>
                  <div class="safe-disc-policy-desc">${t("safety_disc_p3")}</div>
                </div>
              </div>
            </div>

            <div style="margin-top: 1.75rem; padding-top: 1.25rem; border-top: 1px solid var(--border-subtle); display: flex; align-items: center; gap: 0.6rem; font-size: 0.85rem; color: var(--text-muted);">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="16" x2="12" y2="12"></line>
                <line x1="12" y1="8" x2="12.01" y2="8"></line>
              </svg>
              <span>Zero tolerance for reckless driving, non-compliance, or harassment.</span>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- SECTION 5: NEW "SAFE RIDE CHECKLIST" SECTION (repeat(3, 1fr)) -->
    <section class="safe-checklist-section">
      <div class="container">
        <div class="text-center" style="max-width: 680px; margin: 0 auto 3rem auto;">
          <span class="safe-hero-badge">${t("safety_check_badge")}</span>
          <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); margin-bottom: 0.75rem;">
            ${t("safety_check_title")}
          </h2>
          <p style="color: var(--text-muted); font-size: 1.05rem;">
            ${t("safety_check_desc")}
          </p>
        </div>

        <div class="safe-checklist-grid">
          <!-- Card 1: Check Your Match -->
          <div class="safe-check-card">
            <div class="safe-check-img-wrap">
              <div class="meta-bw-canvas" style="min-height: 180px;">
                <div class="meta-icon-center anim-meta-float" style="margin-bottom: 0;">
                  <div class="meta-icon-badge" style="width: 72px; height: 72px;">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="11" cy="11" r="8"></circle>
                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                  </div>
                </div>
              </div>
              <div class="safe-check-step-tag">STEP 01</div>
              <div class="safe-check-icon-badge">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              </div>
            </div>
            <div class="safe-check-body">
              <h3 class="safe-check-title">${t("safety_check_c1_title")}</h3>
              <p class="safe-check-desc">${t("safety_check_c1_desc")}</p>
            </div>
          </div>

          <!-- Card 2: Confirm the Journey -->
          <div class="safe-check-card">
            <div class="safe-check-img-wrap">
              <div class="meta-bw-canvas" style="min-height: 180px;">
                <div class="meta-icon-center anim-meta-pulse" style="margin-bottom: 0;">
                  <div class="meta-icon-badge" style="width: 72px; height: 72px;">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                      <circle cx="12" cy="10" r="3"></circle>
                    </svg>
                  </div>
                </div>
              </div>
              <div class="safe-check-step-tag">STEP 02</div>
              <div class="safe-check-icon-badge">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              </div>
            </div>
            <div class="safe-check-body">
              <h3 class="safe-check-title">${t("safety_check_c2_title")}</h3>
              <p class="safe-check-desc">${t("safety_check_c2_desc")}</p>
            </div>
          </div>

          <!-- Card 3: Wear Your Helmet -->
          <div class="safe-check-card">
            <div class="safe-check-img-wrap">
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
              <div class="safe-check-step-tag">STEP 03</div>
              <div class="safe-check-icon-badge">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
              </div>
            </div>
            <div class="safe-check-body">
              <h3 class="safe-check-title">${t("safety_check_c3_title")}</h3>
              <p class="safe-check-desc">${t("safety_check_c3_desc")}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 6: SAFETY CULTURE PHOTO GALLERY (repeat(3, 1fr)) -->
    <section class="safe-gallery-section">
      <div class="container">
        <div class="text-center" style="max-width: 680px; margin: 0 auto 3rem auto;">
          <span class="safe-hero-badge">${t("safety_culture_badge")}</span>
          <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); margin-bottom: 0.75rem;">
            ${t("safety_culture_title")}
          </h2>
          <p style="color: var(--text-muted); font-size: 1.05rem;">
            ${t("safety_culture_desc")}
          </p>
        </div>

        <div class="safe-gallery-grid">
          <!-- Photo 1 -->
          <div class="safe-gallery-card">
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
            <div class="safe-gallery-overlay">
              <h4 class="safe-gallery-title">${t("safety_cult_img1_title")}</h4>
              <p class="safe-gallery-sub">${t("safety_cult_img1_sub")}</p>
            </div>
          </div>

          <!-- Photo 2 -->
          <div class="safe-gallery-card">
            <div class="meta-bw-canvas" style="min-height: 240px;">
              <div class="meta-icon-center anim-meta-pulse">
                <div class="meta-icon-badge">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                  </svg>
                </div>
              </div>
            </div>
            <div class="safe-gallery-overlay">
              <h4 class="safe-gallery-title">${t("safety_cult_img2_title")}</h4>
              <p class="safe-gallery-sub">${t("safety_cult_img2_sub")}</p>
            </div>
          </div>

          <!-- Photo 3 -->
          <div class="safe-gallery-card">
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
            <div class="safe-gallery-overlay">
              <h4 class="safe-gallery-title">${t("safety_cult_img3_title")}</h4>
              <p class="safe-gallery-sub">${t("safety_cult_img3_sub")}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 7: BUILDING A SAFER CAMPUS COMMUNITY (repeat(3, 1fr)) -->
    <section class="safe-support-section">
      <div class="container">
        <div class="text-center" style="max-width: 680px; margin: 0 auto 3rem auto;">
          <span class="safe-hero-badge">${t("safety_support_badge")}</span>
          <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); margin-bottom: 0.75rem;">
            ${t("safety_support_title")}
          </h2>
          <p style="color: var(--text-muted); font-size: 1.05rem;">
            ${t("safety_support_desc")}
          </p>
        </div>

        <div class="safe-support-grid">
          <!-- Card 1: Verified Members -->
          <div class="safe-support-card">
            <div class="safe-support-iconbox">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
            </div>
            <h3 class="safe-support-title">${t("safety_supp_c1_title")}</h3>
            <p class="safe-support-desc">${t("safety_supp_c1_desc")}</p>
            <div class="safe-support-line"></div>
          </div>

          <!-- Card 2: Clear Accountability -->
          <div class="safe-support-card">
            <div class="safe-support-iconbox" style="background: rgba(245, 158, 11, 0.12); color: #d97706;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M12 6v6l4 2"></path>
              </svg>
            </div>
            <h3 class="safe-support-title">${t("safety_supp_c2_title")}</h3>
            <p class="safe-support-desc">${t("safety_supp_c2_desc")}</p>
            <div class="safe-support-line" style="background: linear-gradient(90deg, #d97706 0%, transparent 100%);"></div>
          </div>

          <!-- Card 3: Community Support -->
          <div class="safe-support-card">
            <div class="safe-support-iconbox" style="background: rgba(56, 182, 255, 0.12); color: #38b6ff;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>
            <h3 class="safe-support-title">${t("safety_supp_c3_title")}</h3>
            <p class="safe-support-desc">${t("safety_supp_c3_desc")}</p>
            <div class="safe-support-line" style="background: linear-gradient(90deg, #38b6ff 0%, transparent 100%);"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 8: IMPROVED OPERATIONAL TRANSPARENCY SECTION -->
    <section class="safe-trans-section">
      <div class="container">
        <div class="safe-trans-box">
          <span class="safe-hero-badge" style="margin-bottom: 0.75rem;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="16" x2="12" y2="12"></line>
              <line x1="12" y1="8" x2="12.01" y2="8"></line>
            </svg>
            ${t("safety_trans_badge")}
          </span>
          <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); margin-bottom: 0.75rem;">
            ${t("safety_trans_title")}
          </h2>
          <p style="color: var(--text-muted); font-size: 1.05rem; line-height: 1.65; max-width: 660px; margin: 0 auto;">
            ${t("safety_trans_desc")}
          </p>

          <!-- 3 Established Standards -->
          <div class="safe-trans-indicators-grid">
            <div class="safe-trans-indicator-item">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#38b6ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span>${t("safety_ops_item1")}</span>
            </div>
            <div class="safe-trans-indicator-item">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#38b6ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span>${t("safety_ops_item2")}</span>
            </div>
            <div class="safe-trans-indicator-item">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#38b6ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span>${t("safety_ops_item3")}</span>
            </div>
          </div>

          <div>
            <a href="#/how-it-works" class="btn btn-outline" style="border-radius: 9999px; padding: 0.75rem 1.85rem; font-weight: 700;">
              ${t("safety_trans_btn")}
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 9: PREMIUM FINAL SAFETY CTA -->
    <section class="safe-cta-section">
      <div class="container">
        <div class="safe-cta-box">
          <span class="safe-cta-badge">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            </svg>
            Trust & Community Charter
          </span>
          <h2 class="safe-cta-title">${t("safety_cta_title")}</h2>
          <p class="safe-cta-desc">
            ${t("safety_cta_desc")}
          </p>
          <div class="safe-cta-btns">
            <a href="${isAuthenticated() ? '#/dashboard' : '#/register'}" class="safe-cta-btn-primary">
              <span>${t("safety_cta_btn1")}</span>
            </a>
            <a href="#/how-it-works" class="safe-cta-btn-secondary">
              <span>${t("safety_cta_btn2")}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  `;
}
