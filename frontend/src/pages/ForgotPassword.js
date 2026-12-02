import { t } from "../utils/i18n.js";

export function renderForgotPassword() {
  return `
    <div class="auth-page-container">
      <div class="forgot-card-wrapper" style="display: flex; flex-direction: column; width: 100%; max-width: 480px; margin: 2.5rem auto; padding: 2.25rem; background: var(--bg-card, #ffffff); border: 1px solid var(--border-subtle, #e2e8f0); box-shadow: 0 20px 48px -12px rgba(15, 23, 42, 0.08);">
        <div class="auth-form-header" style="text-align: center; margin-bottom: 1.5rem;">
          <a href="#/" style="display: inline-flex; align-items: center; justify-content: center; text-decoration: none; margin-bottom: 0.75rem;" title="Varsity Chaka">
            <img src="/images/varsity-chaka-logo.svg" alt="Varsity Chaka" style="height: 64px; max-width: 140px; object-fit: contain;" onerror="this.src='/images/varsity-chaka-logo.png'" />
          </a>
          <h1 class="auth-form-title" style="font-size: 1.6rem; font-weight: 700; color: var(--text-heading); margin-bottom: 0.5rem;">
            ${t("auth_forgot_title") || "Reset Your Password"}
          </h1>
          <p class="auth-form-subtitle" style="font-size: 0.9rem; color: var(--text-muted); line-height: 1.5;">
            ${t("auth_forgot_subtitle") || "Enter your university email address and we'll dispatch a secure recovery token to reset your credentials."}
          </p>
        </div>

        <div id="forgot-alert" class="form-feedback" style="display: none; padding: 0.75rem 1rem; border-radius: var(--radius-sm); margin-bottom: 1.25rem; font-size: 0.85rem; line-height: 1.4;"></div>

        <form id="forgot-form" novalidate>
          <div class="auth-field" style="margin-bottom: 1.25rem;">
            <label class="form-label" for="forgot-email" style="display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 0.4rem; color: var(--text-heading);">
              ${t("auth_login_ident_label") || "University Email"}
            </label>
            <input 
              type="email" 
              id="forgot-email" 
              class="form-control" 
              placeholder="e.g. yourname.dept@university.edu.bd" 
              required
              style="width: 100%; padding: 0.75rem 1rem; border: 1px solid var(--border); border-radius: var(--radius-sm); font-size: 0.95rem;"
            />
          </div>

          <button type="submit" id="forgot-submit-btn" class="btn btn-primary" style="width: 100%; padding: 0.85rem; font-size: 1rem; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 0.5rem; cursor: pointer;">
            <span id="forgot-btn-text">${t("auth_forgot_btn") || "Send Recovery Instructions"}</span>
          </button>
        </form>

        <div style="text-align: center; margin-top: 1.5rem; border-top: 1px solid var(--border); padding-top: 1.25rem;">
          <a href="#/login" style="font-size: 0.88rem; color: var(--primary); font-weight: 600; text-decoration: none;">
            &larr; ${t("auth_back_to_login") || "Back to Sign In"}
          </a>
        </div>
      </div>
    </div>
  `;
}

export function initForgotPassword() {
  const form = document.getElementById("forgot-form");
  const emailInput = document.getElementById("forgot-email");
  const alertBox = document.getElementById("forgot-alert");
  const submitBtn = document.getElementById("forgot-submit-btn");
  const btnText = document.getElementById("forgot-btn-text");

  if (!form || !emailInput) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = emailInput.value.trim();
    if (!email || !email.includes("@")) {
      showAlert("Please enter a valid university email address.", "error");
      return;
    }

    submitBtn.disabled = true;
    btnText.textContent = "Dispatching...";

    try {
      const res = await fetch("/api/v1/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = await res.json();

      if (res.ok) {
        showAlert(data.message || "Recovery instructions dispatched! Please check your email.", "success");
        form.reset();
      } else {
        showAlert(data.detail || "Unable to process password reset request.", "error");
      }
    } catch (err) {
      showAlert("Network error. Please verify your connection.", "error");
    } finally {
      submitBtn.disabled = false;
      btnText.textContent = t("auth_forgot_btn") || "Send Recovery Instructions";
    }
  });

  function showAlert(msg, type) {
    if (!alertBox) return;
    alertBox.style.display = "block";
    alertBox.textContent = msg;
    if (type === "success") {
      alertBox.style.background = "var(--success-bg, #ecfdf5)";
      alertBox.style.color = "#047857";
      alertBox.style.border = "1px solid rgba(16, 185, 129, 0.3)";
    } else {
      alertBox.style.background = "var(--danger-bg, #fef2f2)";
      alertBox.style.color = "#b91c1c";
      alertBox.style.border = "1px solid rgba(239, 68, 68, 0.3)";
    }
  }
}
