import { t } from "../utils/i18n.js";
import { apiFetch } from "../utils/api.js";

/**
 * Register Page View (Fully Bilingual)
 * Multi-University Student Registration with Domain Validation
 */
export function renderRegisterPage() {
  return `
    <section class="section" style="padding-top: 3.5rem; padding-bottom: 5rem;">
      <div class="container" style="max-width: 580px;">
        <div class="card" style="padding: 2.75rem 2.5rem; box-shadow: var(--shadow-xl);">
          
          <div class="text-center" style="margin-bottom: 2rem;">
            <div style="display: inline-flex; align-items: center; justify-content: center; width: 48px; height: 48px; border-radius: var(--radius-md); background: var(--primary-light); color: var(--primary); margin-bottom: 1rem;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <line x1="19" y1="8" x2="19" y2="14"></line>
                <line x1="22" y1="11" x2="16" y2="11"></line>
              </svg>
            </div>
            <h1 style="font-size: 1.85rem; margin-bottom: 0.5rem;">${t("nav_register")}</h1>
            <p style="font-size: 0.95rem;">${t("about_desc")}</p>
          </div>

          <!-- Alert message box -->
          <div id="register-alert" class="form-feedback error" style="display: none; padding: 0.75rem 1rem; border-radius: var(--radius-sm); margin-bottom: 1.5rem; background-color: var(--danger-bg); border: 1px solid rgba(239, 68, 68, 0.2);"></div>

          <form id="register-form" novalidate>
            <!-- Full Name -->
            <div class="form-group">
              <label class="form-label" for="reg-name">${t("auth_reg_name_label")} <span style="color: var(--danger);">*</span></label>
              <input type="text" id="reg-name" class="form-control" placeholder="${t("auth_reg_name_ph")}" required />
              <div class="form-feedback error" id="reg-name-error" style="display: none;"></div>
            </div>

            <!-- University Selector -->
            <div class="form-group">
              <label class="form-label" for="reg-university">${t("auth_reg_uni_label")} <span style="color: var(--danger);">*</span></label>
              <select id="reg-university" class="form-control" required>
                <option value="" disabled selected>${t("auth_reg_uni_loading")}</option>
              </select>
              <div id="reg-domain-hint" style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.35rem;"></div>
              <div class="form-feedback error" id="reg-uni-error" style="display: none;"></div>
            </div>

            <!-- Institutional Email -->
            <div class="form-group">
              <label class="form-label" for="reg-email">${t("auth_reg_email_label")} <span style="color: var(--danger);">*</span></label>
              <input type="email" id="reg-email" class="form-control" placeholder="${t("auth_reg_email_ph")}" required />
              <div class="form-feedback error" id="reg-email-error" style="display: none;"></div>
            </div>

            <!-- Student ID -->
            <div class="form-group">
              <label class="form-label" for="reg-student-id">${t("auth_reg_id_label")} <span style="color: var(--danger);">*</span></label>
              <input type="text" id="reg-student-id" class="form-control" placeholder="${t("auth_reg_id_ph")}" required />
              <div class="form-feedback error" id="reg-student-id-error" style="display: none;"></div>
            </div>

            <!-- Password -->
            <div class="form-group">
              <label class="form-label" for="reg-password">${t("auth_reg_pass_label")} <span style="color: var(--danger);">*</span></label>
              <input type="password" id="reg-password" class="form-control" placeholder="${t("auth_reg_pass_ph")}" autocomplete="new-password" required />
              <div class="form-feedback error" id="reg-password-error" style="display: none;"></div>
            </div>

            <!-- Terms -->
            <div class="form-group" style="margin-top: 1rem; margin-bottom: 1.5rem;">
              <label style="display: flex; align-items: flex-start; gap: 0.5rem; cursor: pointer; color: var(--text-muted); font-size: 0.85rem; line-height: 1.4;">
                <input type="checkbox" id="reg-terms" style="accent-color: var(--primary); margin-top: 2px;" required />
                <span>${t("auth_reg_agree")}</span>
              </label>
              <div class="form-feedback error" id="reg-terms-error" style="display: none;"></div>
            </div>

            <button type="submit" id="reg-submit-btn" class="btn btn-primary btn-lg" style="width: 100%;">
              <span>${t("auth_reg_btn_submit")}</span>
            </button>
          </form>

          <div style="margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid var(--border-subtle); text-align: center; font-size: 0.92rem; color: var(--text-muted);">
            <a href="#/login" style="font-weight: 600;">${t("auth_tab_login")}</a>
          </div>

        </div>
      </div>
    </section>
  `;
}

export async function initRegisterEvents() {
  const form = document.getElementById("register-form");
  const uniSelect = document.getElementById("reg-university");
  const domainHint = document.getElementById("reg-domain-hint");
  const nameInput = document.getElementById("reg-name");
  const emailInput = document.getElementById("reg-email");
  const studentIdInput = document.getElementById("reg-student-id");
  const passInput = document.getElementById("reg-password");
  const termsInput = document.getElementById("reg-terms");
  const alertBox = document.getElementById("register-alert");
  const submitBtn = document.getElementById("reg-submit-btn");

  let universities = [];

  try {
    const res = await apiFetch("/api/v1/universities/");
    if (res.ok && Array.isArray(res.data)) {
      universities = res.data;
      if (uniSelect) {
        uniSelect.innerHTML = universities
          .map((u) => `<option value="${u.id}" data-domain="${u.email_domain}">${u.name} (@${u.email_domain})</option>`)
          .join("");
        const diu = universities.find((u) => u.slug === "diu");
        if (diu) {
          uniSelect.value = diu.id;
          updateDomainHint(diu.email_domain);
        }
      }
    }
  } catch (err) {
    if (uniSelect) {
      uniSelect.innerHTML = `<option value="1" data-domain="diu.edu.bd">Daffodil International University (@diu.edu.bd)</option>`;
      updateDomainHint("diu.edu.bd");
    }
  }

  function updateDomainHint(domain) {
    if (domainHint && domain) {
      domainHint.innerHTML = `${t("uni_domain_label")} <strong>@${domain}</strong>`;
    }
  }

  if (uniSelect) {
    uniSelect.addEventListener("change", () => {
      const selected = uniSelect.options[uniSelect.selectedIndex];
      const domain = selected.getAttribute("data-domain");
      updateDomainHint(domain);
    });
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      document.querySelectorAll(".form-feedback.error").forEach((el) => {
        el.style.display = "none";
        el.textContent = "";
      });
      if (alertBox) alertBox.style.display = "none";

      const name = nameInput.value.trim();
      const uniId = parseInt(uniSelect.value, 10);
      const email = emailInput.value.trim().toLowerCase();
      const studentId = studentIdInput.value.trim();
      const password = passInput.value;
      const termsAccepted = termsInput.checked;

      let hasError = false;

      if (!name || name.length < 2) {
        showError("reg-name-error", t("contact_err_name"));
        hasError = true;
      }

      if (!uniId) {
        showError("reg-uni-error", t("auth_reg_uni_label"));
        hasError = true;
      }

      const selectedOption = uniSelect.options[uniSelect.selectedIndex];
      const expectedDomain = selectedOption ? selectedOption.getAttribute("data-domain") : "";

      if (!email || !email.includes("@")) {
        showError("reg-email-error", t("contact_err_email"));
        hasError = true;
      } else if (expectedDomain && !email.endsWith("@" + expectedDomain) && !email.endsWith("." + expectedDomain)) {
        showError("reg-email-error", `Email must match @${expectedDomain}`);
        hasError = true;
      }

      if (!studentId || studentId.length < 3) {
        showError("reg-student-id-error", t("auth_reg_id_label"));
        hasError = true;
      }

      if (!password || password.length < 8) {
        showError("reg-password-error", t("auth_reg_pass_ph"));
        hasError = true;
      }

      if (!termsAccepted) {
        showError("reg-terms-error", t("auth_reg_agree"));
        hasError = true;
      }

      if (hasError) return;

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span>${t("auth_reg_registering")}</span>`;
      }

      try {
        const result = await apiFetch("/api/v1/auth/register", {
          method: "POST",
          skipAuthRedirect: true,
          body: JSON.stringify({
            full_name: name,
            university_id: uniId,
            email: email,
            student_id: studentId,
            password: password,
          }),
        });

        if (!result.ok) {
          const errorMsg = result.isNetworkError
            ? t("auth_err_backend_offline") || t("auth_err_connect")
            : (result.error || t("auth_err_connect"));
          if (alertBox) {
            alertBox.textContent = errorMsg;
            alertBox.style.display = "block";
          }
        } else {
          if (result.data?.dev_verification_code) {
            sessionStorage.setItem("last_dev_code", result.data.dev_verification_code);
          }
          sessionStorage.setItem("verify_email", email);
          window.location.hash = `#/verify-email?email=${encodeURIComponent(email)}`;
        }
      } catch (err) {
        if (alertBox) {
          alertBox.textContent = t("auth_err_connect");
          alertBox.style.display = "block";
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `<span>${t("auth_reg_btn_submit")}</span>`;
        }
      }
    });
  }

  function showError(id, msg) {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = msg;
      el.style.display = "block";
    }
  }
}
