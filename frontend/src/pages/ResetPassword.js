import { t } from "../utils/i18n.js";

export function renderResetPassword() {
  return `
    <div class="auth-page-container">
      <div class="reset-card-wrapper" style="display: flex; flex-direction: column; width: 100%; max-width: 480px; margin: 2.5rem auto; padding: 2.25rem; background: var(--bg-card, #ffffff); border: 1px solid var(--border-subtle, #e2e8f0); box-shadow: 0 20px 48px -12px rgba(15, 23, 42, 0.08);">
        <div class="auth-form-header" style="text-align: center; margin-bottom: 1.5rem;">
          <a href="#/" style="display: inline-flex; align-items: center; justify-content: center; text-decoration: none; margin-bottom: 0.75rem;" title="Varsity Chaka">
            <img src="/images/varsity-chaka-logo.svg" alt="Varsity Chaka" style="height: 64px; max-width: 140px; object-fit: contain;" onerror="this.src='/images/varsity-chaka-logo.png'" />
          </a>
          <h1 class="auth-form-title" style="font-size: 1.6rem; font-weight: 700; color: var(--text-heading); margin-bottom: 0.5rem;">
            ${t("auth_reset_title") || "Set New Password"}
          </h1>
          <p class="auth-form-subtitle" style="font-size: 0.9rem; color: var(--text-muted); line-height: 1.5;">
            ${t("auth_reset_subtitle") || "Enter your recovery token and choose a strong new password for your account."}
          </p>
        </div>

        <div id="reset-alert" class="form-feedback" style="display: none; padding: 0.75rem 1rem; border-radius: var(--radius-sm); margin-bottom: 1.25rem; font-size: 0.85rem; line-height: 1.4;"></div>

        <form id="reset-form" novalidate>
          <div class="auth-field" style="margin-bottom: 1rem;">
            <label class="form-label" for="reset-token" style="display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 0.4rem; color: var(--text-heading);">
              Recovery Token
            </label>
            <input 
              type="text" 
              id="reset-token" 
              class="form-control" 
              placeholder="Paste 32-character recovery token" 
              required
              style="width: 100%; padding: 0.75rem 1rem; border: 1px solid var(--border); border-radius: var(--radius-sm); font-size: 0.95rem; font-family: monospace;"
            />
          </div>

          <div class="auth-field" style="margin-bottom: 1rem;">
            <label class="form-label" for="reset-password-new" style="display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 0.4rem; color: var(--text-heading);">
              New Password (min 8 characters)
            </label>
            <input 
              type="password" 
              id="reset-password-new" 
              class="form-control" 
              placeholder="••••••••" 
              required
              minlength="8"
              style="width: 100%; padding: 0.75rem 1rem; border: 1px solid var(--border); border-radius: var(--radius-sm); font-size: 0.95rem;"
            />
          </div>

          <div class="auth-field" style="margin-bottom: 1.25rem;">
            <label class="form-label" for="reset-password-confirm" style="display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 0.4rem; color: var(--text-heading);">
              Confirm New Password
            </label>
            <input 
              type="password" 
              id="reset-password-confirm" 
              class="form-control" 
              placeholder="••••••••" 
              required
              minlength="8"
              style="width: 100%; padding: 0.75rem 1rem; border: 1px solid var(--border); border-radius: var(--radius-sm); font-size: 0.95rem;"
            />
          </div>

          <button type="submit" id="reset-submit-btn" class="btn btn-primary" style="width: 100%; padding: 0.85rem; font-size: 1rem; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 0.5rem; cursor: pointer;">
            <span id="reset-btn-text">Update Password</span>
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

export function initResetPassword() {
  const form = document.getElementById("reset-form");
  const tokenInput = document.getElementById("reset-token");
  const newPassInput = document.getElementById("reset-password-new");
  const confirmPassInput = document.getElementById("reset-password-confirm");
  const alertBox = document.getElementById("reset-alert");
  const submitBtn = document.getElementById("reset-submit-btn");
  const btnText = document.getElementById("reset-btn-text");

  if (!form || !tokenInput) return;

  // Extract token from hash or search query if present
  const fullUrl = window.location.href;
  const urlMatch = fullUrl.match(/[?&]token=([^&]+)/);
  if (urlMatch && urlMatch[1]) {
    tokenInput.value = decodeURIComponent(urlMatch[1]);
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const token = tokenInput.value.trim();
    const newPass = newPassInput.value;
    const confirmPass = confirmPassInput.value;

    if (!token) {
      showAlert("Please provide your password recovery token.", "error");
      return;
    }
    if (!newPass || newPass.length < 8) {
      showAlert("Password must be at least 8 characters long.", "error");
      return;
    }
    if (newPass !== confirmPass) {
      showAlert("Passwords do not match.", "error");
      return;
    }

    submitBtn.disabled = true;
    btnText.textContent = "Updating Password...";

    try {
      const res = await fetch("/api/v1/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: token,
          new_password: newPass
        })
      });
      const data = await res.json();

      if (res.ok) {
        showAlert(data.message || "Password updated successfully! Redirecting to login...", "success");
        setTimeout(() => {
          window.location.hash = "#/login";
        }, 1800);
      } else {
        showAlert(data.detail || "Unable to reset password. The token may be expired or already used.", "error");
        submitBtn.disabled = false;
        btnText.textContent = "Update Password";
      }
    } catch (err) {
      showAlert("Network connection error.", "error");
      submitBtn.disabled = false;
      btnText.textContent = "Update Password";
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
