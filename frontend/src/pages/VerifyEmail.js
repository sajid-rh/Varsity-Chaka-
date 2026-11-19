import { t } from "../utils/i18n.js";
import { apiFetch } from "../utils/api.js";

/**
 * Email Verification Page View (Fully Bilingual)
 * Verifies student email using the 6-digit verification code
 */
export function renderVerifyEmailPage() {
  return `
    <section class="section" style="padding-top: 4rem; padding-bottom: 5rem;">
      <div class="container" style="max-width: 520px;">
        <div class="card" style="padding: 2.75rem 2.25rem; box-shadow: var(--shadow-xl);">
          
          <div class="text-center" style="margin-bottom: 2rem;">
            <div style="display: inline-flex; align-items: center; justify-content: center; width: 48px; height: 48px; border-radius: var(--radius-md); background: var(--primary-light); color: var(--primary); margin-bottom: 1rem;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                <polyline points="22,6 12,13 2,6"></polyline>
              </svg>
            </div>
            <h1 style="font-size: 1.85rem; margin-bottom: 0.5rem;">${t("verify_title")}</h1>
            <p style="font-size: 0.95rem;">${t("verify_subtitle")}</p>
          </div>

          <!-- Development Mode Notification Banner -->
          <div id="dev-code-box" style="background-color: var(--info-bg); border: 1.5px dashed var(--info); border-radius: var(--radius-md); padding: 1.25rem; margin-bottom: 1.5rem;">
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
              <span class="badge" style="background-color: var(--info); color: #fff; font-size: 0.75rem;">${t("verify_dev_badge")}</span>
              <span style="font-size: 0.82rem; font-weight: 600; color: var(--info);">${t("verify_dev_title")}</span>
            </div>
            <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.75rem;">
              ${t("verify_dev_desc")}
            </p>
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; flex-wrap: wrap;">
              <div id="dev-code-display" style="font-family: monospace; font-size: 1.1rem; font-weight: 800; color: var(--secondary); letter-spacing: 2px;">
                Code: ------
              </div>
              <button id="dev-fill-btn" class="btn btn-outline btn-sm" style="font-size: 0.8rem; padding: 0.35rem 0.75rem;">
                ${t("verify_dev_autofill")}
              </button>
            </div>
          </div>

          <!-- Alert message box -->
          <div id="verify-alert" class="form-feedback error" style="display: none; padding: 0.85rem 1rem; border-radius: var(--radius-sm); margin-bottom: 1.5rem; background-color: var(--danger-bg); border: 1px solid rgba(239, 68, 68, 0.2);"></div>
          <div id="verify-success" class="form-feedback success" style="display: none; padding: 0.85rem 1rem; border-radius: var(--radius-sm); margin-bottom: 1.5rem; background-color: var(--success-bg); border: 1px solid rgba(16, 185, 129, 0.2); text-align: center;"></div>

          <form id="verify-form" novalidate>
            <!-- Email -->
            <div class="form-group">
              <label class="form-label" for="verify-email">${t("verify_email_label")}</label>
              <input type="email" id="verify-email" class="form-control" placeholder="your.name@diu.edu.bd" required />
            </div>

            <!-- Verification Code -->
            <div class="form-group">
              <label class="form-label" for="verify-code">${t("verify_code_label")}</label>
              <input 
                type="text" 
                id="verify-code" 
                class="form-control" 
                placeholder="e.g. 123456" 
                maxlength="10" 
                style="letter-spacing: 4px; font-weight: 700; font-size: 1.25rem; text-align: center;" 
                required 
              />
              <div class="form-feedback error" id="verify-code-error" style="display: none;"></div>
            </div>

            <button type="submit" id="verify-submit-btn" class="btn btn-primary btn-lg" style="width: 100%; margin-top: 1rem;">
              <span>${t("verify_btn_submit")}</span>
            </button>
          </form>

          <!-- Resend Action -->
          <div style="margin-top: 1.75rem; text-align: center;">
            <button id="resend-btn" class="btn btn-outline btn-sm" style="font-size: 0.85rem;">
              ${t("verify_resend_btn")}
            </button>
            <div id="resend-feedback" class="form-feedback" style="display: none; margin-top: 0.5rem; font-size: 0.85rem;"></div>
          </div>

          <div style="margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid var(--border-subtle); text-align: center; font-size: 0.92rem; color: var(--text-muted);">
            <a href="#/login" style="font-weight: 600;">${t("verify_back_login")}</a>
          </div>

        </div>
      </div>
    </section>
  `;
}

export async function initVerifyEmailEvents() {
  const form = document.getElementById("verify-form");
  const emailInput = document.getElementById("verify-email");
  const codeInput = document.getElementById("verify-code");
  const alertBox = document.getElementById("verify-alert");
  const successBox = document.getElementById("verify-success");
  const submitBtn = document.getElementById("verify-submit-btn");
  const resendBtn = document.getElementById("resend-btn");
  const resendFeedback = document.getElementById("resend-feedback");
  const devCodeDisplay = document.getElementById("dev-code-display");
  const devFillBtn = document.getElementById("dev-fill-btn");

  // Read email from URL query or session storage
  const urlParams = new URLSearchParams(window.location.hash.split("?")[1]);
  const passedEmail = urlParams.get("email") || sessionStorage.getItem("verify_email") || "";
  if (emailInput && passedEmail) {
    emailInput.value = passedEmail;
  }

  // Check for dev verification code saved in session or fetch from dev endpoint
  let devCode = sessionStorage.getItem("last_dev_code");

  async function checkDevCode() {
    const curEmail = emailInput ? emailInput.value.trim() : "";
    const devBox = document.getElementById("dev-code-box");
    if (!curEmail) {
      if (devBox) devBox.style.display = "none";
      return;
    }

    try {
      const res = await apiFetch(`/api/v1/auth/dev/code?email=${encodeURIComponent(curEmail)}`);
      if (res.ok && res.data && res.data.verification_code) {
        devCode = res.data.verification_code;
        if (devCodeDisplay) devCodeDisplay.textContent = `Code: ${devCode}`;
        if (devBox) devBox.style.display = "block";
      } else {
        if (devBox) devBox.style.display = "none";
      }
    } catch (e) {
      if (devBox) devBox.style.display = "none";
    }
  }

  if (devCode && devCodeDisplay) {
    devCodeDisplay.textContent = `Code: ${devCode}`;
  } else if (passedEmail) {
    checkDevCode();
  }

  if (devFillBtn) {
    devFillBtn.addEventListener("click", () => {
      if (devCode && codeInput) {
        codeInput.value = devCode;
      } else {
        checkDevCode().then(() => {
          if (devCode && codeInput) codeInput.value = devCode;
        });
      }
    });
  }

  if (emailInput) {
    emailInput.addEventListener("blur", () => {
      checkDevCode();
    });
  }

  // Handle Verify Form Submission
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (alertBox) alertBox.style.display = "none";
      if (successBox) successBox.style.display = "none";

      const email = emailInput ? emailInput.value.trim().toLowerCase() : "";
      const code = codeInput ? codeInput.value.trim() : "";

      if (!email || !email.includes("@")) {
        showAlert(t("contact_err_email"));
        return;
      }

      if (!code || code.length < 6) {
        showAlert(t("verify_code_label"));
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span>${t("verify_btn_verifying")}</span>`;
      }

      try {
        const res = await apiFetch("/api/v1/auth/verify-email", {
          method: "POST",
          skipAuthRedirect: true,
          body: JSON.stringify({ email, code }),
        });

        if (!res.ok) {
          const msg = res.isNetworkError
            ? t("auth_err_backend_offline") || t("verify_err_connect")
            : (res.error || t("auth_err_connect"));
          showAlert(msg);
        } else {
          sessionStorage.removeItem("last_dev_code");
          if (successBox) {
            successBox.innerHTML = `
              <strong>${t("verify_success_title")}</strong><br />
              ${t("verify_success_sub")}<br />
              <a href="#/login?email=${encodeURIComponent(email)}" class="btn btn-primary btn-sm" style="margin-top: 0.75rem;">
                ${t("verify_proceed_login")}
              </a>
            `;
            successBox.style.display = "block";
          }
          if (form) form.style.display = "none";
        }
      } catch (err) {
        showAlert(t("verify_err_connect"));
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `<span>${t("verify_btn_submit")}</span>`;
        }
      }
    });
  }

  // Handle Resend Verification Code
  if (resendBtn) {
    resendBtn.addEventListener("click", async () => {
      const email = emailInput ? emailInput.value.trim().toLowerCase() : "";
      if (!email) {
        showAlert(t("contact_err_email"));
        return;
      }

      resendBtn.disabled = true;
      resendBtn.textContent = "...";

      try {
        const res = await apiFetch("/api/v1/auth/resend-verification", {
          method: "POST",
          skipAuthRedirect: true,
          body: JSON.stringify({ email }),
        });

        if (res.ok) {
          if (resendFeedback) {
            resendFeedback.textContent = res.data?.message || "New verification code has been issued.";
            resendFeedback.className = "form-feedback success";
            resendFeedback.style.display = "block";
          }
          await checkDevCode();
        } else {
          showAlert(data.error?.message || data.detail || "Could not resend code.");
        }
      } catch (e) {
        showAlert("Network error while resending verification code.");
      } finally {
        resendBtn.disabled = false;
        resendBtn.textContent = t("verify_resend_btn");
      }
    });
  }

  function showAlert(msg) {
    if (alertBox) {
      alertBox.textContent = msg;
      alertBox.style.display = "block";
    }
  }
}
