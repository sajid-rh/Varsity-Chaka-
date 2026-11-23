import { t } from "../utils/i18n.js";
import { apiFetch } from "../utils/api.js";

/**
 * Top 5 University Tenants (NSU, DU, AIUB, BRAC, IUB)
 */
export const TOP_UNIVERSITIES = [
  {
    name: "North South University",
    slug: "nsu",
    display_code: "NSU",
    email_domain: "northsouth.edu",
    primary_color: "#0d9488",
    is_active: true,
    corridors: [
      "Kuril / Bashundhara Gate ↔ NSU Campus",
      "Mirpur 10 / Agargaon ↔ Bashundhara R/A",
      "Uttara (Sector 3/7) ↔ NSU Bashundhara",
      "Badda / Rampura ↔ NSU Campus",
    ],
  },
  {
    name: "University of Dhaka",
    slug: "du",
    display_code: "DU",
    email_domain: "du.ac.bd",
    primary_color: "#dc2626",
    is_active: true,
    corridors: [
      "Mirpur 10 / Kazipara ↔ DU Curzon Hall / TSC",
      "Uttara / Mohakhali ↔ Nilkhet / DU Campus",
      "Dhanmondi / Science Lab ↔ TSC",
      "Old Dhaka / Chankharpul ↔ DU Campus",
    ],
  },
  {
    name: "American International University-Bangladesh",
    slug: "aiub",
    display_code: "AIUB",
    email_domain: "aiub.edu",
    primary_color: "#3b82f6",
    is_active: true,
    corridors: [
      "Kuril Flyover / Bishwa Road ↔ AIUB Campus",
      "Mirpur (10, 1, 2) ↔ Kuratoli / AIUB",
      "Uttara / Airport Road ↔ AIUB Permanent Campus",
      "Banani / Mohakhali ↔ AIUB Campus",
    ],
  },
  {
    name: "BRAC University",
    slug: "bracu",
    display_code: "BRAC",
    email_domain: "g.bracu.ac.bd",
    primary_color: "#0284c7",
    is_active: true,
    corridors: [
      "Rampura / Hatirjheel ↔ BRACU Merul Badda",
      "Dhanmondi / Farmgate ↔ BRACU Campus",
      "Uttara / Airport ↔ Merul Badda",
      "Badda Link Road / Gulshan 1 ↔ BRACU Campus",
    ],
  },
  {
    name: "Independent University, Bangladesh",
    slug: "iub",
    display_code: "IUB",
    email_domain: "iub.edu.bd",
    primary_color: "#7c3aed",
    is_active: true,
    corridors: [
      "Kuril / 300 Feet Road ↔ IUB Campus",
      "Mirpur 10 / Shewrapara ↔ Bashundhara R/A",
      "Uttara (Azampur / Rajlakshmi) ↔ IUB Campus",
      "Mohakhali / Banani ↔ Bashundhara R/A",
    ],
  },
];

function renderUniversityCard(u) {
  const code = u.display_code || (u.slug === "bracu" ? "BRAC" : u.slug.toUpperCase());
  const corridors = u.corridors && u.corridors.length > 0 ? u.corridors : [
    t("uni_corridor1"),
    t("uni_corridor2"),
    t("uni_corridor3"),
    t("uni_corridor4"),
  ];

  return `
    <div class="card" style="border: 2px solid ${u.primary_color || "var(--primary)"}; position: relative; overflow: hidden; border-radius: var(--radius-xl, 1.25rem);">
      <div style="position: absolute; top: 1.25rem; right: 1.25rem;">
        <span class="badge badge-live">${u.is_active ? t("uni_active_badge") : t("uni_upcoming_badge")}</span>
      </div>

      <div style="display: flex; align-items: center; gap: 1.25rem; margin-bottom: 1.5rem;">
        <div style="width: 58px; height: 58px; border-radius: var(--radius-md); background: ${u.primary_color || "var(--primary)"}; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 800; font-size: 1.2rem; box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15); flex-shrink: 0;">
          ${code}
        </div>
        <div>
          <h3 style="font-size: 1.35rem; margin-bottom: 0.2rem; font-weight: 700;">${u.name}</h3>
          <div style="font-size: 0.85rem; color: var(--text-muted);">
            ${t("uni_slug_label")} <code>${u.slug}</code> &bull; ${t("uni_domain_label")} <code>@${u.email_domain}</code>
          </div>
        </div>
      </div>

      <p style="font-size: 0.95rem; margin-bottom: 1.25rem; color: var(--text-muted); line-height: 1.6;">
        ${t("uni_tenant_dynamic_desc", { domain: u.email_domain })}
      </p>

      <div style="background-color: var(--bg-subtle); padding: 1rem 1.25rem; border-radius: var(--radius-md); margin-bottom: 1.5rem; border: 1px solid var(--border-subtle);">
        <div style="font-weight: 700; font-size: 0.88rem; color: var(--text-main); margin-bottom: 0.5rem;">${t("uni_corridors_title")}</div>
        <ul style="font-size: 0.88rem; color: var(--text-muted); padding-left: 1.2rem; display: flex; flex-direction: column; gap: 0.35rem;">
          ${corridors.map((c) => `<li>${c}</li>`).join("")}
        </ul>
      </div>

      <div style="display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap;">
        <a href="#/register" class="btn btn-primary btn-sm" style="font-weight: 700;">${t("uni_btn_signup", { domain: u.email_domain })}</a>
        <a href="#/contact" class="btn btn-outline btn-sm">${t("uni_btn_support")}</a>
      </div>
    </div>
  `;
}

/**
 * Universities Page View (Fully Bilingual, Modern & Comprehensive)
 * Fetches dynamic universities from backend API (/api/v1/universities)
 */
export function renderUniversitiesPage() {
  return `
    <!-- HEADER / HERO -->
    <section class="uni-hero-section">
      <div class="container text-center" style="max-width: 820px;">
        <span class="uni-hero-badge">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
            <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
          </svg>
          ${t("uni_badge")}
        </span>
        <h1 class="uni-hero-title">${t("uni_title")}</h1>
        <p class="uni-hero-desc">
          ${t("uni_desc")}
        </p>
      </div>
    </section>

    <!-- 1. UNIVERSITY NETWORK OVERVIEW (2-Column) -->
    <section class="uni-overview-section">
      <div class="container">
        <div class="uni-overview-grid">
          
          <!-- Left: Modern Campus Mobility Visual (Meta Animated B&W Canvas) -->
          <div class="uni-overview-visual-wrap">
            <div class="meta-bw-canvas" style="border-radius: var(--radius-lg); min-height: 380px;">
              <div class="meta-orbit-ring meta-orbit-ring-lg">
                <div class="meta-orbit-dot"></div>
              </div>
              <div class="meta-icon-center anim-meta-float">
                <div class="meta-icon-badge meta-icon-badge-lg">
                  <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 21h18"></path>
                    <path d="M5 21V7l7-4 7 4v14"></path>
                    <path d="M9 10h1M14 10h1M9 14h1M14 14h1M12 21v-4"></path>
                  </svg>
                </div>
              </div>
            </div>
            <div class="uni-overview-floating-tag">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2dd4bf" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
              <div>
                <strong style="display: block; font-size: 0.95rem;">Multi-University Network</strong>
                <span style="font-size: 0.78rem; opacity: 0.85;">Isolated Domain Security & Tenant Architecture</span>
              </div>
            </div>
          </div>

          <!-- Right: Key Highlights Column -->
          <div>
            <span class="uni-hero-badge" style="margin-bottom: 0.75rem;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="2" y1="12" x2="22" y2="12"></line>
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
              </svg>
              ${t("uni_overview_badge")}
            </span>
            <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); line-height: 1.25; margin-bottom: 0.75rem;">
              ${t("uni_overview_title")}
            </h2>
            <p style="color: var(--text-muted); font-size: 1rem; line-height: 1.6; margin-bottom: 1.75rem;">
              ${t("uni_overview_desc")}
            </p>

            <div class="uni-overview-cards-col">
              <!-- Card 1 -->
              <div class="uni-overview-card">
                <div class="uni-overview-card-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg></div>
                <div>
                  <h4 class="uni-overview-card-title">${t("uni_overview_c1_title")}</h4>
                  <p class="uni-overview-card-desc">${t("uni_overview_c1_desc")}</p>
                </div>
              </div>

              <!-- Card 2 -->
              <div class="uni-overview-card">
                <div class="uni-overview-card-icon" style="background: rgba(245, 158, 11, 0.12); color: #d97706;"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg></div>
                <div>
                  <h4 class="uni-overview-card-title">${t("uni_overview_c2_title")}</h4>
                  <p class="uni-overview-card-desc">${t("uni_overview_c2_desc")}</p>
                </div>
              </div>

              <!-- Card 3 -->
              <div class="uni-overview-card">
                <div class="uni-overview-card-icon" style="background: rgba(85, 180, 240, 0.12); color: #55B4F0;"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg></div>
                <div>
                  <h4 class="uni-overview-card-title">${t("uni_overview_c3_title")}</h4>
                  <p class="uni-overview-card-desc">${t("uni_overview_c3_desc")}</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- LIVE TENANTS CONTAINER (Existing Core Section) -->
    <section class="uni-tenants-section">
      <div class="container">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h2 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin-bottom: 0.25rem;">${t("uni_tenants_title")}</h2>
            <p style="font-size: 0.95rem; color: var(--text-muted);">${t("uni_tenants_desc")}</p>
          </div>
          <div id="uni-status-indicator" class="badge badge-live">
            <span class="pulse-dot"></span>
            <span>${t("uni_tenants_online", { count: TOP_UNIVERSITIES.length, plural: "s" })}</span>
          </div>
        </div>

        <!-- Dynamic University Cards Grid (Top 5: NSU, DU, AIUB, BRAC, IUB) -->
        <div id="universities-grid" class="grid grid-2">
          ${TOP_UNIVERSITIES.map(renderUniversityCard).join("")}
        </div>
      </div>
    </section>

    <!-- 2. HOW A UNIVERSITY JOINS (3 Cards Grid 1fr 1fr 1fr) -->
    <section class="uni-join-section">
      <div class="container">
        <div class="text-center" style="max-width: 680px; margin: 0 auto 3rem auto;">
          <span class="uni-hero-badge">${t("uni_join_badge")}</span>
          <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); margin-bottom: 0.75rem;">
            ${t("uni_join_title")}
          </h2>
          <p style="color: var(--text-muted); font-size: 1.05rem;">
            ${t("uni_join_desc")}
          </p>
        </div>

        <div class="uni-join-grid">
          <!-- Step 1: Connect -->
          <div class="uni-join-card">
            <span class="uni-join-step-badge">STEP 01</span>
            <div class="uni-join-iconbox"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg></div>
            <h3 class="uni-join-title">${t("uni_join_step1_title")}</h3>
            <p class="uni-join-desc">${t("uni_join_step1_desc")}</p>
          </div>

          <!-- Step 2: Verify -->
          <div class="uni-join-card">
            <span class="uni-join-step-badge" style="background: rgba(245, 158, 11, 0.12); color: #d97706;">STEP 02</span>
            <div class="uni-join-iconbox"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg></div>
            <h3 class="uni-join-title">${t("uni_join_step2_title")}</h3>
            <p class="uni-join-desc">${t("uni_join_step2_desc")}</p>
          </div>

          <!-- Step 3: Launch -->
          <div class="uni-join-card">
            <span class="uni-join-step-badge" style="background: rgba(56, 182, 255, 0.12); color: #38b6ff;">STEP 03</span>
            <div class="uni-join-iconbox"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m12 14 4-4"></path><path d="M3.34 19a10 10 0 1 1 17.32 0"></path></svg></div>
            <h3 class="uni-join-title">${t("uni_join_step3_title")}</h3>
            <p class="uni-join-desc">${t("uni_join_step3_desc")}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. CAMPUS COMMUNITY SHOWCASE (Top 2 images 1fr 1fr, Bottom 3 images 1fr 1fr 1fr) -->
    <section class="uni-showcase-section">
      <div class="container">
        <div class="text-center" style="max-width: 680px; margin: 0 auto 3rem auto;">
          <span class="uni-hero-badge">${t("uni_showcase_badge")}</span>
          <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); margin-bottom: 0.75rem;">
            ${t("uni_showcase_title")}
          </h2>
          <p style="color: var(--text-muted); font-size: 1.05rem;">
            ${t("uni_showcase_desc")}
          </p>
        </div>

        <!-- Top Row: 2 Meta Animated B&W Cards (1fr 1fr) -->
        <div class="uni-showcase-top-row">
          <div class="uni-showcase-card">
            <div class="meta-bw-canvas" style="min-height: 280px;">
              <div class="meta-orbit-ring meta-orbit-ring-1"></div>
              <div class="meta-icon-center anim-meta-float">
                <div class="meta-icon-badge">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 21h18"></path>
                    <path d="M5 21V7l7-4 7 4v14"></path>
                  </svg>
                </div>
              </div>
            </div>
            <div class="uni-showcase-overlay">
              <h4 class="uni-showcase-item-title">${t("uni_show_img1_title")}</h4>
              <p class="uni-showcase-item-sub">${t("uni_show_img1_sub")}</p>
            </div>
          </div>

          <div class="uni-showcase-card">
            <div class="meta-bw-canvas" style="min-height: 280px;">
              <div class="meta-orbit-ring meta-orbit-ring-1"></div>
              <div class="meta-icon-center anim-meta-pulse">
                <div class="meta-icon-badge">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                  </svg>
                </div>
              </div>
            </div>
            <div class="uni-showcase-overlay">
              <h4 class="uni-showcase-item-title">${t("uni_show_img2_title")}</h4>
              <p class="uni-showcase-item-sub">${t("uni_show_img2_sub")}</p>
            </div>
          </div>
        </div>

        <!-- Bottom Row: 3 Meta Animated B&W Cards (1fr 1fr 1fr) -->
        <div class="uni-showcase-bottom-row">
          <div class="uni-showcase-card">
            <div class="meta-bw-canvas" style="min-height: 240px;">
              <div class="meta-icon-center anim-meta-float">
                <div class="meta-icon-badge" style="width: 72px; height: 72px;">
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>
                  </svg>
                </div>
              </div>
            </div>
            <div class="uni-showcase-overlay">
              <h4 class="uni-showcase-item-title">${t("uni_show_img3_title")}</h4>
              <p class="uni-showcase-item-sub">${t("uni_show_img3_sub")}</p>
            </div>
          </div>

          <div class="uni-showcase-card">
            <div class="meta-bw-canvas" style="min-height: 240px;">
              <div class="meta-icon-center anim-meta-pulse">
                <div class="meta-icon-badge" style="width: 72px; height: 72px;">
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                    <path d="M9 12l2 2 4-4"></path>
                  </svg>
                </div>
              </div>
            </div>
            <div class="uni-showcase-overlay">
              <h4 class="uni-showcase-item-title">${t("uni_show_img4_title")}</h4>
              <p class="uni-showcase-item-sub">${t("uni_show_img4_sub")}</p>
            </div>
          </div>

          <div class="uni-showcase-card">
            <div class="meta-bw-canvas" style="min-height: 240px;">
              <div class="meta-icon-center anim-meta-float">
                <div class="meta-icon-badge" style="width: 72px; height: 72px;">
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="18" cy="5" r="3"></circle>
                    <circle cx="6" cy="12" r="3"></circle>
                    <circle cx="18" cy="19" r="3"></circle>
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
                  </svg>
                </div>
              </div>
            </div>
            <div class="uni-showcase-overlay">
              <h4 class="uni-showcase-item-title">${t("uni_show_img5_title")}</h4>
              <p class="uni-showcase-item-sub">${t("uni_show_img5_sub")}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. WHY UNIVERSITIES BENEFIT (3 Feature Cards 1fr 1fr 1fr) -->
    <section class="uni-benefit-section">
      <div class="container">
        <div class="text-center" style="max-width: 680px; margin: 0 auto 3rem auto;">
          <span class="uni-hero-badge">${t("uni_benefit_badge")}</span>
          <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); margin-bottom: 0.75rem;">
            ${t("uni_benefit_title")}
          </h2>
          <p style="color: var(--text-muted); font-size: 1.05rem;">
            ${t("uni_benefit_desc")}
          </p>
        </div>

        <div class="uni-benefit-grid">
          <!-- Card 1 -->
          <div class="uni-benefit-card">
            <div class="uni-benefit-iconbox"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg></div>
            <h3 class="uni-benefit-title">${t("uni_benefit_f1_title")}</h3>
            <p class="uni-benefit-desc">${t("uni_benefit_f1_desc")}</p>
            <div class="uni-benefit-line"></div>
          </div>

          <!-- Card 2 -->
          <div class="uni-benefit-card">
            <div class="uni-benefit-iconbox" style="background: rgba(245, 158, 11, 0.12); color: #d97706;"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg></div>
            <h3 class="uni-benefit-title">${t("uni_benefit_f2_title")}</h3>
            <p class="uni-benefit-desc">${t("uni_benefit_f2_desc")}</p>
            <div class="uni-benefit-line" style="background: linear-gradient(90deg, #d97706 0%, transparent 100%);"></div>
          </div>

          <!-- Card 3 -->
          <div class="uni-benefit-card">
            <div class="uni-benefit-iconbox" style="background: rgba(85, 180, 240, 0.12); color: #55B4F0;"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"></path><path d="M6 6h10"></path><path d="M6 10h10"></path></svg></div>
            <h3 class="uni-benefit-title">${t("uni_benefit_f3_title")}</h3>
            <p class="uni-benefit-desc">${t("uni_benefit_f3_desc")}</p>
            <div class="uni-benefit-line" style="background: linear-gradient(90deg, #38b6ff 0%, transparent 100%);"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- 5. UNIVERSITY PARTNERSHIP VISUAL SECTION (2-Column 1fr 1fr) -->
    <section class="uni-partner-section">
      <div class="container">
        <div class="uni-partner-grid">
          
          <!-- Left: Meta Animated B&W Canvas -->
          <div class="uni-partner-img-wrap">
            <div class="meta-bw-canvas" style="border-radius: var(--radius-lg); min-height: 340px;">
              <div class="meta-orbit-ring meta-orbit-ring-lg">
                <div class="meta-orbit-dot"></div>
              </div>
              <div class="meta-icon-center anim-meta-float">
                <div class="meta-icon-badge meta-icon-badge-lg">
                  <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <!-- Right: Narrative + Checklist + CTA -->
          <div>
            <span class="uni-hero-badge" style="margin-bottom: 0.75rem;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              ${t("uni_partner_badge")}
            </span>
            <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); line-height: 1.25; margin-bottom: 0.75rem;">
              ${t("uni_partner_title")}
            </h2>
            <p style="color: var(--text-muted); font-size: 1rem; line-height: 1.6; margin-bottom: 1.5rem;">
              ${t("uni_partner_desc")}
            </p>

            <div class="uni-partner-checklist">
              <div class="uni-partner-check-item">
                <div class="uni-partner-check-icon"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></div>
                <span>${t("uni_partner_chk1")}</span>
              </div>
              <div class="uni-partner-check-item">
                <div class="uni-partner-check-icon"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></div>
                <span>${t("uni_partner_chk2")}</span>
              </div>
              <div class="uni-partner-check-item">
                <div class="uni-partner-check-icon"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></div>
                <span>${t("uni_partner_chk3")}</span>
              </div>
              <div class="uni-partner-check-item">
                <div class="uni-partner-check-icon"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></div>
                <span>${t("uni_partner_chk4")}</span>
              </div>
            </div>

            <div>
              <a href="#request" class="uni-partner-btn">
                <span>${t("uni_partner_btn")} ↓</span>
              </a>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- 6. EXPANDING THE NETWORK (Nationwide Growth Stats) -->
    <section class="uni-expand-section">
      <div class="container">
        <div class="uni-expand-box">
          <span class="uni-hero-badge" style="background: rgba(20, 184, 166, 0.2); color: #2dd4bf; border-color: rgba(20, 184, 166, 0.4); margin-bottom: 1rem;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="2" y1="12" x2="22" y2="12"></line>
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
            </svg>
            ${t("uni_expand_badge")}
          </span>
          <h2 class="uni-expand-title">${t("uni_expand_title")}</h2>
          <p class="uni-expand-desc">
            ${t("uni_expand_desc")}
          </p>

          <div class="uni-expand-stats-grid">
            <div class="uni-expand-stat-item">
              <div class="uni-expand-stat-num">${t("uni_expand_stat1_num")}</div>
              <div class="uni-expand-stat-label">${t("uni_expand_stat1_label")}</div>
            </div>

            <div class="uni-expand-stat-item">
              <div class="uni-expand-stat-num">${t("uni_expand_stat2_num")}</div>
              <div class="uni-expand-stat-label">${t("uni_expand_stat2_label")}</div>
            </div>

            <div class="uni-expand-stat-item">
              <div class="uni-expand-stat-num">${t("uni_expand_stat3_num")}</div>
              <div class="uni-expand-stat-label">${t("uni_expand_stat3_label")}</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 7. IMPROVED CAMPUS EXPANSION REQUEST SECTION (Existing Form Enhanced) -->
    <section class="uni-req-section" id="request">
      <div class="container" style="max-width: 860px;">
        <div class="uni-req-card">
          <div class="text-center" style="margin-bottom: 2.25rem;">
            <span class="uni-hero-badge">${t("uni_req_badge")}</span>
            <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); margin: 0.75rem 0 0.5rem 0;">${t("uni_req_title")}</h2>
            <p style="font-size: 0.98rem; color: var(--text-muted); max-width: 650px; margin: 0 auto; line-height: 1.6;">
              ${t("uni_req_desc")}
            </p>
          </div>

          <form id="uni-request-form" style="display: flex; flex-direction: column; gap: 1.35rem;">
            <div class="grid grid-2" style="gap: 1.25rem;">
              <div>
                <label class="form-label" for="req-uni-name" style="font-weight: 600;">${t("uni_req_name_label")}</label>
                <input type="text" id="req-uni-name" class="form-control" placeholder="${t("uni_req_name_ph")}" required />
              </div>
              <div>
                <label class="form-label" for="req-uni-domain" style="font-weight: 600;">${t("uni_req_domain_label")}</label>
                <input type="text" id="req-uni-domain" class="form-control" placeholder="${t("uni_req_domain_ph")}" required />
              </div>
            </div>

            <div>
              <label class="form-label" for="req-uni-contact" style="font-weight: 600;">${t("uni_req_email_label")}</label>
              <input type="email" id="req-uni-contact" class="form-control" placeholder="${t("uni_req_email_ph")}" required />
            </div>

            <div>
              <label class="form-label" for="req-uni-routes" style="font-weight: 600;">${t("uni_req_corridors_label")}</label>
              <input type="text" id="req-uni-routes" class="form-control" placeholder="${t("uni_req_corridors_ph")}" />
            </div>

            <div>
              <label class="form-label" for="req-uni-commuters" style="font-weight: 600;">${t("uni_req_commuters_label")}</label>
              <input type="text" id="req-uni-commuters" class="form-control" placeholder="${t("uni_req_commuters_ph")}" />
            </div>

            <div style="text-align: center; margin-top: 0.75rem;">
              <button type="submit" class="btn btn-primary btn-lg" style="font-weight: 700; padding: 0.85rem 2.25rem; border-radius: 0.75rem;">
                ${t("uni_req_btn")} →
              </button>
            </div>
            <div id="req-feedback" class="form-feedback" style="display: none; text-align: center; margin-top: 1rem;"></div>
          </form>
        </div>
      </div>
    </section>
  `;
}

export async function initUniversitiesEvents() {
  const grid = document.getElementById("universities-grid");
  const indicator = document.getElementById("uni-status-indicator");
  const form = document.getElementById("uni-request-form");
  const feedback = document.getElementById("req-feedback");

  // Attempt to fetch universities dynamically from the backend
  try {
    const res = await apiFetch("/api/v1/universities");
    if (res.ok && Array.isArray(res.data)) {
      const apiMap = new Map();
      res.data.forEach((u) => {
        if (u && u.slug) apiMap.set(u.slug.toLowerCase(), u);
      });

      // Filter and merge top 5 universities (NSU, DU, AIUB, BRAC, IUB)
      const topUniversities = TOP_UNIVERSITIES.map((top) => {
        const fromApi = apiMap.get(top.slug.toLowerCase());
        if (!fromApi) return top;
        return {
          ...top,
          name: fromApi.name || top.name,
          email_domain: fromApi.email_domain || top.email_domain,
          primary_color: fromApi.primary_color || top.primary_color,
          is_active: fromApi.is_active !== undefined ? fromApi.is_active : top.is_active,
        };
      });

      if (indicator) {
        indicator.innerHTML = `<span class="pulse-dot"></span><span>${t("uni_tenants_online", { count: topUniversities.length, plural: topUniversities.length > 1 ? "s" : "" })}</span>`;
        indicator.className = "badge badge-live";
      }

      if (grid && topUniversities.length > 0) {
        grid.innerHTML = topUniversities.map(renderUniversityCard).join("");
      }
    }
  } catch (err) {
    if (indicator) {
      indicator.innerHTML = `<span class="pulse-dot"></span><span>${t("uni_tenants_online", { count: TOP_UNIVERSITIES.length, plural: "s" })}</span>`;
      indicator.className = "badge badge-live";
    }
  }

  // Handle University Request Form
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const uniName = document.getElementById("req-uni-name").value.trim();
      if (feedback) {
        feedback.textContent = t("uni_req_success", { uni: uniName });
        feedback.className = "form-feedback success";
        feedback.style.display = "block";
      }
      form.reset();
    });
  }
}
