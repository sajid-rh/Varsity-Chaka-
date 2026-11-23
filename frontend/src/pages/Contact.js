import { t } from "../utils/i18n.js";

/**
 * Contact Page View (Fully Bilingual, Modern & Comprehensive)
 * Frontend contact form with validation, campus support details, and assistance workflows
 */
export function renderContactPage() {
  return `
    <!-- 1. IMPROVED HERO SECTION -->
    <section class="contact-hero-section">
      <div class="container text-center" style="max-width: 820px;">
        <span class="contact-hero-badge">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
          ${t("contact_badge")}
        </span>
        <h1 class="contact-hero-title">${t("contact_title")}</h1>
        <p class="contact-hero-desc">
          ${t("contact_hero_sub")}
        </p>

        <!-- Trust Indicators Strip -->
        <div class="contact-trust-pill-strip">
          <div class="contact-trust-pill-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#38b6ff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <span>${t("contact_trust_i1")}</span>
          </div>
          <span style="opacity: 0.3;">•</span>
          <div class="contact-trust-pill-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            </svg>
            <span>${t("contact_trust_i2")}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. MAIN CONTACT SECTION: HUBS & SEND MESSAGE FORM -->
    <section class="contact-main-section">
      <div class="container">
        <div class="contact-main-grid">
          
          <!-- Left Column: Support Hubs & Information -->
          <div class="contact-hubs-col">
            <span class="contact-hero-badge" style="margin-bottom: 0.75rem;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M12 16v-4M12 8h.01"></path>
              </svg>
              ${t("contact_assist_badge")}
            </span>
            <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); line-height: 1.25; margin-bottom: 0.75rem;">
              ${t("contact_left_heading")}
            </h2>
            <p style="color: var(--text-muted); font-size: 1rem; line-height: 1.6;">
              ${t("contact_left_desc")}
            </p>

            <div class="contact-hubs-list">
              <!-- Hub 1: DIU Smart City Hub -->
              <div class="contact-hub-card">
                <div class="contact-hub-iconbox"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg></div>
                <div>
                  <h3 class="contact-hub-title">${t("contact_hub1_title")}</h3>
                  <p class="contact-hub-addr">${t("contact_hub1_addr")}</p>
                  <span class="contact-hub-badge">${t("contact_hub1_role")}</span>
                </div>
              </div>

              <!-- Hub 2: DIU Dhanmondi Hub -->
              <div class="contact-hub-card">
                <div class="contact-hub-iconbox" style="background: rgba(245, 158, 11, 0.12); color: #d97706;"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"></path><path d="M6 6h10"></path><path d="M6 10h10"></path></svg></div>
                <div>
                  <h3 class="contact-hub-title">${t("contact_hub2_title")}</h3>
                  <p class="contact-hub-addr">${t("contact_hub2_addr")}</p>
                  <span class="contact-hub-badge" style="color: #d97706;">${t("contact_hub2_role")}</span>
                </div>
              </div>

              <!-- Hub 3: Electronic Support Desk -->
              <div class="contact-hub-card">
                <div class="contact-hub-iconbox" style="background: rgba(85, 180, 240, 0.12); color: #55B4F0;"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg></div>
                <div>
                  <h3 class="contact-hub-title">${t("contact_hub3_title")}</h3>
                  <p class="contact-hub-addr"><code>${t("contact_hub3_addr")}</code></p>
                  <span class="contact-hub-badge" style="color: #38b6ff;">${t("contact_hub3_role")}</span>
                </div>
              </div>
            </div>

            <!-- Campus Support Banner -->
            <div class="contact-info-banner">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
              <div style="font-size: 0.9rem; color: var(--text-muted); line-height: 1.5;">
                <strong style="color: var(--text-main); display: block;">Institutional Coordination:</strong>
                All campus inquiries are routed directly to authorized university transit coordinators.
              </div>
            </div>
          </div>

          <!-- Right Column: Send a Message Form Card -->
          <div class="contact-form-card" id="contact-form-wrapper">
            <div class="contact-form-header-wrap">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
              <h3 class="contact-form-title">${t("contact_form_title")}</h3>
            </div>
            <p style="font-size: 0.95rem; color: var(--text-muted); margin-bottom: 1.75rem; line-height: 1.6;">
              ${t("contact_form_desc")}
            </p>

            <form id="contact-form" novalidate style="display: flex; flex-direction: column; gap: 1.25rem;">
              <div class="form-group">
                <label class="form-label" for="contact-name" style="font-weight: 600;">
                  ${t("contact_name_label")} <span style="color: var(--danger);">*</span>
                </label>
                <input type="text" id="contact-name" class="form-control" placeholder="${t("contact_name_ph")}" required />
                <div class="form-feedback error" id="name-error" style="display: none;"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="contact-email" style="font-weight: 600;">
                  ${t("contact_email_label")} <span style="color: var(--danger);">*</span>
                </label>
                <input type="email" id="contact-email" class="form-control" placeholder="${t("contact_email_ph")}" required />
                <div class="form-feedback error" id="email-error" style="display: none;"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="contact-role" style="font-weight: 600;">${t("contact_role_label")}</label>
                <select id="contact-role" class="form-control" style="cursor: pointer;">
                  <option value="student">${t("contact_role_student")}</option>
                  <option value="faculty">${t("contact_role_faculty")}</option>
                  <option value="staff">${t("contact_role_staff")}</option>
                  <option value="other_uni">${t("contact_role_other_uni")}</option>
                  <option value="other">${t("contact_role_other")}</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label" for="contact-subject" style="font-weight: 600;">
                  ${t("contact_subject_label")} <span style="color: var(--danger);">*</span>
                </label>
                <input type="text" id="contact-subject" class="form-control" placeholder="${t("contact_subject_ph")}" required />
                <div class="form-feedback error" id="subject-error" style="display: none;"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="contact-message" style="font-weight: 600;">
                  ${t("contact_message_label")} <span style="color: var(--danger);">*</span>
                </label>
                <textarea id="contact-message" class="form-control" rows="4" placeholder="${t("contact_message_ph")}" required></textarea>
                <div class="form-feedback error" id="message-error" style="display: none;"></div>
              </div>

              <button type="submit" class="btn btn-primary contact-submit-btn">
                <span>${t("contact_btn_submit")}</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                </svg>
              </button>

              <div id="contact-success" class="form-feedback success" style="display: none; font-size: 0.95rem; text-align: center; padding: 1rem; background-color: rgba(56, 182, 255, 0.12); color: #065f46; border: 1px solid rgba(16, 185, 129, 0.3); border-radius: 0.75rem;"></div>
            </form>
          </div>

        </div>
      </div>
    </section>

    <!-- 3. HOW WE CAN HELP YOU? (repeat(3, 1fr)) -->
    <section class="contact-help-section">
      <div class="container">
        <div class="text-center" style="max-width: 680px; margin: 0 auto 3rem auto;">
          <span class="contact-hero-badge">${t("contact_help_badge")}</span>
          <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); margin-bottom: 0.75rem;">
            ${t("contact_help_title")}
          </h2>
          <p style="color: var(--text-muted); font-size: 1.05rem;">
            ${t("contact_help_desc")}
          </p>
        </div>

        <div class="contact-help-grid">
          <!-- Card 1: Route & Commute Help -->
          <div class="contact-help-card card-accent-teal">
            <div class="contact-help-iconbox"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon><line x1="8" y1="2" x2="8" y2="18"></line><line x1="16" y1="6" x2="16" y2="22"></line></svg></div>
            <h3 class="contact-help-card-title">${t("contact_help_c1_title")}</h3>
            <p class="contact-help-card-desc">${t("contact_help_c1_desc")}</p>
          </div>

          <!-- Card 2: Account & Verification -->
          <div class="contact-help-card card-accent-amber">
            <div class="contact-help-iconbox"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg></div>
            <h3 class="contact-help-card-title">${t("contact_help_c2_title")}</h3>
            <p class="contact-help-card-desc">${t("contact_help_c2_desc")}</p>
          </div>

          <!-- Card 3: General Questions -->
          <div class="contact-help-card card-accent-emerald">
            <div class="contact-help-iconbox"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg></div>
            <h3 class="contact-help-card-title">${t("contact_help_c3_title")}</h3>
            <p class="contact-help-card-desc">${t("contact_help_c3_desc")}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. STUDENT SUPPORT VISUAL SECTION (1fr 1fr) -->
    <section class="contact-student-section">
      <div class="container">
        <div class="contact-student-grid">
          
          <!-- Left: Meta Animated B&W Canvas -->
          <div class="contact-student-img-wrap">
            <div class="meta-bw-canvas" style="border-radius: var(--radius-lg); min-height: 340px;">
              <div class="meta-orbit-ring meta-orbit-ring-lg">
                <div class="meta-orbit-dot"></div>
              </div>
              <div class="meta-icon-center anim-meta-float">
                <div class="meta-icon-badge meta-icon-badge-lg">
                  <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    <line x1="9" y1="10" x2="15" y2="10"></line>
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <!-- Right: Narrative + Checklist + CTA -->
          <div>
            <span class="contact-hero-badge" style="margin-bottom: 0.75rem;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              ${t("contact_student_badge")}
            </span>
            <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); line-height: 1.25; margin-bottom: 0.75rem;">
              ${t("contact_student_title")}
            </h2>
            <p style="color: var(--text-muted); font-size: 1rem; line-height: 1.6; margin-bottom: 1.5rem;">
              ${t("contact_student_desc")}
            </p>

            <div class="contact-student-checklist">
              <div class="contact-student-check-item">
                <div class="contact-student-check-icon"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                <span>${t("contact_student_chk1")}</span>
              </div>
              <div class="contact-student-check-item">
                <div class="contact-student-check-icon"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                <span>${t("contact_student_chk2")}</span>
              </div>
              <div class="contact-student-check-item">
                <div class="contact-student-check-icon"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                <span>${t("contact_student_chk3")}</span>
              </div>
            </div>

            <div>
              <a href="#/how-it-works" class="btn btn-primary" style="font-weight: 700; padding: 0.85rem 1.85rem;">
                ${t("contact_student_btn")} →
              </a>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- 5. RESPONSE PROCESS SECTION ("What Happens Next?") (repeat(3, 1fr)) -->
    <section class="contact-process-section">
      <div class="container">
        <div class="text-center" style="max-width: 680px; margin: 0 auto 3rem auto;">
          <span class="contact-hero-badge">${t("contact_process_badge")}</span>
          <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); margin-bottom: 0.75rem;">
            ${t("contact_process_title")}
          </h2>
          <p style="color: var(--text-muted); font-size: 1.05rem;">
            ${t("contact_process_desc")}
          </p>
        </div>

        <div class="contact-process-grid">
          <!-- Step 1 -->
          <div class="contact-process-card">
            <span class="contact-process-step-badge">STEP 01</span>
            <div class="contact-process-iconbox"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h9"></path><polyline points="22,7 12,13 2,7"></polyline><polyline points="16 19 19 22 22 19"></polyline></svg></div>
            <h3 class="contact-process-title">${t("contact_process_s1_title")}</h3>
            <p class="contact-process-desc">${t("contact_process_s1_desc")}</p>
          </div>

          <!-- Step 2 -->
          <div class="contact-process-card">
            <span class="contact-process-step-badge" style="background: rgba(245, 158, 11, 0.12); color: #d97706;">STEP 02</span>
            <div class="contact-process-iconbox"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg></div>
            <h3 class="contact-process-title">${t("contact_process_s2_title")}</h3>
            <p class="contact-process-desc">${t("contact_process_s2_desc")}</p>
          </div>

          <!-- Step 3 -->
          <div class="contact-process-card">
            <span class="contact-process-step-badge" style="background: rgba(56, 182, 255, 0.12); color: #38b6ff;">STEP 03</span>
            <div class="contact-process-iconbox"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg></div>
            <h3 class="contact-process-title">${t("contact_process_s3_title")}</h3>
            <p class="contact-process-desc">${t("contact_process_s3_desc")}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 6. QUICK HELP SECTION ("Looking for a Quick Answer?") (repeat(3, 1fr)) -->
    <section class="contact-quick-section">
      <div class="container">
        <div class="text-center" style="max-width: 680px; margin: 0 auto 3rem auto;">
          <span class="contact-hero-badge">${t("contact_quick_badge")}</span>
          <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); margin-bottom: 0.75rem;">
            ${t("contact_quick_title")}
          </h2>
        </div>

        <div class="contact-quick-grid">
          <!-- Option 1: FAQ -->
          <a href="#/faq" class="contact-quick-link-card">
            <div class="contact-quick-top">
              <div class="contact-quick-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg></div>
              <div class="contact-quick-arrow">→</div>
            </div>
            <h3 class="contact-quick-card-title">${t("contact_quick_c1_title")}</h3>
            <p class="contact-quick-card-desc">${t("contact_quick_c1_desc")}</p>
          </a>

          <!-- Option 2: Safety Guidelines -->
          <a href="#/safety" class="contact-quick-link-card">
            <div class="contact-quick-top">
              <div class="contact-quick-icon" style="background: rgba(85, 180, 240, 0.12); color: #55B4F0;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg></div>
              <div class="contact-quick-arrow">→</div>
            </div>
            <h3 class="contact-quick-card-title">${t("contact_quick_c2_title")}</h3>
            <p class="contact-quick-card-desc">${t("contact_quick_c2_desc")}</p>
          </a>

          <!-- Option 3: How It Works -->
          <a href="#/how-it-works" class="contact-quick-link-card">
            <div class="contact-quick-top">
              <div class="contact-quick-icon" style="background: rgba(245, 158, 11, 0.1); color: #d97706;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg></div>
              <div class="contact-quick-arrow">→</div>
            </div>
            <h3 class="contact-quick-card-title">${t("contact_quick_c3_title")}</h3>
            <p class="contact-quick-card-desc">${t("contact_quick_c3_desc")}</p>
          </a>
        </div>
      </div>
    </section>

    <!-- 7. PREMIUM FINAL CTA SECTION -->
    <section class="contact-cta-section">
      <div class="container">
        <div class="contact-cta-card">
          <h2 class="contact-cta-title">${t("contact_cta_title")}</h2>
          <p class="contact-cta-desc">
            ${t("contact_cta_desc")}
          </p>
          <div class="contact-cta-btns">
            <a href="#contact-form-wrapper" class="btn btn-primary btn-lg" style="font-weight: 700;">
              ${t("contact_cta_btn1")} →
            </a>
            <a href="#/faq" class="btn btn-outline btn-lg" style="font-weight: 600; color: #ffffff; border-color: rgba(255, 255, 255, 0.3);">
              ${t("contact_cta_btn2")}
            </a>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function initContactEvents() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("contact-name");
    const email = document.getElementById("contact-email");
    const role = document.getElementById("contact-role");
    const subject = document.getElementById("contact-subject");
    const message = document.getElementById("contact-message");
    const successBox = document.getElementById("contact-success");
    const submitBtn = form.querySelector("button[type='submit']");

    let hasError = false;

    // Reset error messages
    document.querySelectorAll(".form-feedback.error").forEach((el) => {
      el.style.display = "none";
      el.textContent = "";
    });

    if (!name.value.trim()) {
      showError("name-error", t("contact_err_name"));
      hasError = true;
    }

    if (!email.value.trim() || !email.value.includes("@") || !email.value.includes(".")) {
      showError("email-error", t("contact_err_email"));
      hasError = true;
    }

    if (!subject.value.trim()) {
      showError("subject-error", t("contact_err_subject"));
      hasError = true;
    }

    if (!message.value.trim() || message.value.trim().length < 10) {
      showError("message-error", t("contact_err_message"));
      hasError = true;
    }

    if (hasError) return;

    const originalBtnHtml = submitBtn ? submitBtn.innerHTML : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Sending inquiry...</span>`;
    }

    try {
      const response = await fetch("/api/v1/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.value.trim(),
          email: email.value.trim(),
          role: role ? role.value : "student",
          subject: subject.value.trim(),
          message: message.value.trim(),
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || "Failed to submit inquiry. Please try again.");
      }

      if (successBox) {
        successBox.textContent = t("contact_success", { name: name.value.trim(), email: email.value.trim() }) ||
          `Thank you, ${name.value.trim()}! Your message has been received by our campus desk.`;
        successBox.style.display = "block";
      }

      form.reset();
    } catch (err) {
      showError("message-error", err.message || "Network error. Please try again or email support directly.");
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
      }
    }
  });

  function showError(id, msg) {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = msg;
      el.style.display = "block";
    }
  }
}
