import { t } from "../utils/i18n.js";

/**
 * Contact Page View (Fully Bilingual)
 * Frontend contact form with validation and campus support details
 */
export function renderContactPage() {
  return `
    <!-- HEADER -->
    <section class="section section-muted" style="padding-top: 4rem; padding-bottom: 3.5rem;">
      <div class="container text-center" style="max-width: 800px;">
        <span class="badge badge-primary">${t("contact_badge")}</span>
        <h1 style="margin: 1rem 0 1.25rem 0;">${t("contact_title")}</h1>
        <p style="font-size: 1.15rem;">
          ${t("contact_desc")}
        </p>
      </div>
    </section>

    <!-- CONTENT & FORM -->
    <section class="section">
      <div class="container">
        <div class="grid grid-2" style="gap: 4rem;">
          
          <!-- Contact Information & Campus Hubs -->
          <div>
            <span class="badge badge-accent">${t("contact_assist_badge")}</span>
            <h2 style="margin: 0.75rem 0 1.25rem 0;">${t("contact_assist_title")}</h2>
            <p style="margin-bottom: 2rem;">
              ${t("contact_assist_desc")}
            </p>

            <div style="display: flex; flex-direction: column; gap: 1.75rem;">
              
              <!-- Hub 1 -->
              <div style="display: flex; gap: 1.25rem;">
                <div class="card-icon" style="margin-bottom: 0; min-width: 52px;">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                </div>
                <div>
                  <h3 style="font-size: 1.1rem; margin-bottom: 0.25rem;">${t("contact_hub1_title")}</h3>
                  <p style="font-size: 0.92rem; margin-bottom: 0.2rem;">${t("contact_hub1_addr")}</p>
                  <span style="font-size: 0.85rem; color: var(--primary); font-weight: 600;">${t("contact_hub1_role")}</span>
                </div>
              </div>

              <!-- Hub 2 -->
              <div style="display: flex; gap: 1.25rem;">
                <div class="card-icon" style="margin-bottom: 0; min-width: 52px;">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                </div>
                <div>
                  <h3 style="font-size: 1.1rem; margin-bottom: 0.25rem;">${t("contact_hub2_title")}</h3>
                  <p style="font-size: 0.92rem; margin-bottom: 0.2rem;">${t("contact_hub2_addr")}</p>
                  <span style="font-size: 0.85rem; color: var(--primary); font-weight: 600;">${t("contact_hub2_role")}</span>
                </div>
              </div>

              <!-- Email & Response -->
              <div style="display: flex; gap: 1.25rem;">
                <div class="card-icon" style="margin-bottom: 0; min-width: 52px;">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                    <polyline points="22,6 12,13 2,6"></polyline>
                  </svg>
                </div>
                <div>
                  <h3 style="font-size: 1.1rem; margin-bottom: 0.25rem;">${t("contact_hub3_title")}</h3>
                  <p style="font-size: 0.92rem; margin-bottom: 0.2rem;">${t("contact_hub3_addr")}</p>
                  <span style="font-size: 0.85rem; color: var(--text-light);">${t("contact_hub3_role")}</span>
                </div>
              </div>

            </div>
          </div>

          <!-- Contact Form Card -->
          <div class="card" style="padding: 2.5rem;">
            <h3 style="margin-bottom: 0.5rem;">${t("contact_form_title")}</h3>
            <p style="font-size: 0.92rem; margin-bottom: 1.5rem;">${t("contact_form_desc")}</p>

            <form id="contact-form" novalidate>
              <div class="form-group">
                <label class="form-label" for="contact-name">${t("contact_name_label")} <span style="color: var(--danger);">*</span></label>
                <input type="text" id="contact-name" class="form-control" placeholder="${t("contact_name_ph")}" required />
                <div class="form-feedback error" id="name-error" style="display: none;"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="contact-email">${t("contact_email_label")} <span style="color: var(--danger);">*</span></label>
                <input type="email" id="contact-email" class="form-control" placeholder="${t("contact_email_ph")}" required />
                <div class="form-feedback error" id="email-error" style="display: none;"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="contact-role">${t("contact_role_label")}</label>
                <select id="contact-role" class="form-control">
                  <option value="student">${t("contact_role_student")}</option>
                  <option value="faculty">${t("contact_role_faculty")}</option>
                  <option value="staff">${t("contact_role_staff")}</option>
                  <option value="other_uni">${t("contact_role_other_uni")}</option>
                  <option value="other">${t("contact_role_other")}</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label" for="contact-subject">${t("contact_subject_label")} <span style="color: var(--danger);">*</span></label>
                <input type="text" id="contact-subject" class="form-control" placeholder="${t("contact_subject_ph")}" required />
                <div class="form-feedback error" id="subject-error" style="display: none;"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="contact-message">${t("contact_message_label")} <span style="color: var(--danger);">*</span></label>
                <textarea id="contact-message" class="form-control" placeholder="${t("contact_message_ph")}" required></textarea>
                <div class="form-feedback error" id="message-error" style="display: none;"></div>
              </div>

              <button type="submit" class="btn btn-primary" style="width: 100%;">
                <span>${t("contact_btn_submit")}</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                </svg>
              </button>

              <div id="contact-success" class="form-feedback success" style="display: none; font-size: 0.95rem; margin-top: 1rem; text-align: center; padding: 0.75rem; background-color: var(--success-bg); border-radius: var(--radius-sm);"></div>
            </form>
          </div>

        </div>
      </div>
    </section>
  `;
}

export function initContactEvents() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("contact-name");
    const email = document.getElementById("contact-email");
    const subject = document.getElementById("contact-subject");
    const message = document.getElementById("contact-message");
    const successBox = document.getElementById("contact-success");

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

    // Show simulated success feedback
    if (successBox) {
      successBox.textContent = t("contact_success", { name: name.value.trim(), email: email.value.trim() });
      successBox.style.display = "block";
    }

    form.reset();
  });

  function showError(id, msg) {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = msg;
      el.style.display = "block";
    }
  }
}
