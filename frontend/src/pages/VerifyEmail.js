import { t } from "../utils/i18n.js";
import { apiFetch } from "../utils/api.js";

/**
 * Email Verification Page View (Fully Bilingual)
 * Supports single-click Brevo verification links as well as 6-digit manual codes.
 */
export function renderVerifyEmailPage() {
  return `
    <section class="section" style="padding-top: 4rem; padding-bottom: 5rem; min-height: 80vh; display: flex; align-items: center;">
      <div class="container" style="max-width: 520px;">
        <div class="card" style="padding: 2.75rem 2.25rem; box-shadow: var(--shadow-xl); border-radius: var(--radius-lg, 16px); border: 1px solid var(--border-subtle, #e2e8f0);">
          
          <div class="text-center" style="margin-bottom: 2rem;">
            <a href="#/" style="display: inline-flex; align-items: center; justify-content: center; text-decoration: none; margin-bottom: 1rem;" title="Varsity Chaka">
              <img src="/images/varsity-chaka-logo.svg" alt="Varsity Chaka" style="height: 58px; max-width: 140px; object-fit: contain;" onerror="this.src='/images/varsity-chaka-logo.png'" />
            </a>
            <h1 id="verify-main-title" style="font-size: 1.75rem; font-weight: 800; margin-bottom: 0.5rem; color: var(--text-main, #0f172a);">
              ${t("verify_title")}
            </h1>
            <p id="verify-main-subtitle" style="font-size: 0.95rem; color: var(--text-muted, #64748b); line-height: 1.5;">
              ${t("verify_subtitle")}
            </p>
          </div>

          <!-- Token Auto-Verifying State -->
          <div id="token-verifying-state" style="display: none; text-align: center; padding: 2rem 1rem;">
            <div class="spinner" style="display: inline-block; width: 44px; height: 44px; border: 3px solid rgba(85, 180, 240, 0.2); border-top-color: #55B4F0; border-radius: 50%; animation: spin 0.8s linear infinite; margin-bottom: 1.25rem;"></div>
            <p style="font-size: 1.05rem; font-weight: 600; color: var(--text-main, #0f172a); margin: 0 0 0.5rem 0;">Verifying your email address...</p>
            <p style="font-size: 0.88rem; color: var(--text-muted, #64748b); margin: 0;">Validating your secure Brevo token with Varsity Chaka.</p>
          </div>

          <!-- Alert message box -->
          <div id="verify-alert" class="form-feedback error" style="display: none; padding: 0.95rem 1.1rem; border-radius: 8px; margin-bottom: 1.5rem; background-color: #fef2f2; border: 1px solid #fecaca; color: #b91c1c; font-size: 0.9rem; line-height: 1.5;"></div>
          
          <!-- Success message box -->
          <div id="verify-success" class="form-feedback success" style="display: none; padding: 1.5rem 1.25rem; border-radius: 10px; margin-bottom: 1.5rem; background-color: #f0fdf4; border: 1px solid #bbf7d0; text-align: center;"></div>

          <!-- Email verification info box (shown when user arrives after registration) -->
          <div id="verify-inbox-prompt" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 1.25rem; margin-bottom: 1.5rem;">
            <div style="display: flex; align-items: flex-start; gap: 0.75rem;">
              <span style="font-size: 1.4rem; line-height: 1;">📬</span>
              <div>
                <p style="font-size: 0.9rem; font-weight: 600; color: #0f172a; margin: 0 0 0.25rem 0;">Check your university inbox</p>
                <p id="inbox-prompt-text" style="font-size: 0.84rem; color: #64748b; margin: 0; line-height: 1.45;">
                  We have dispatched a verification email. Click <strong>Verify My Email</strong> inside the email to activate your account.
                </p>
              </div>
            </div>
          </div>

          <form id="verify-form" novalidate>
            <!-- Email -->
            <div class="form-group" style="margin-bottom: 1.25rem;">
              <label class="form-label" for="verify-email" style="display: block; font-size: 0.88rem; font-weight: 600; margin-bottom: 0.4rem; color: #334155;">
                ${t("verify_email_label")}
              </label>
              <input 
                type="email" 
                id="verify-email" 
                class="form-control" 
                placeholder="your.name@diu.edu.bd" 
                style="width: 100%; box-sizing: border-box; padding: 0.65rem 0.9rem; border-radius: 6px; border: 1px solid #cbd5e1;" 
                required 
              />
            </div>

            <!-- Manual 6-Digit Code Fallback -->
            <div class="form-group" style="margin-bottom: 1.25rem;">
              <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 0.4rem;">
                <label class="form-label" for="verify-code" style="font-size: 0.88rem; font-weight: 600; color: #334155; margin: 0;">
                  ${t("verify_code_label")}
                </label>
                <span style="font-size: 0.78rem; color: #94a3b8;">Optional fallback</span>
              </div>
              <input 
                type="text" 
                id="verify-code" 
                class="form-control" 
                placeholder="e.g. 123456" 
                maxlength="10" 
                style="width: 100%; box-sizing: border-box; letter-spacing: 4px; font-weight: 700; font-size: 1.2rem; text-align: center; padding: 0.65rem 0.9rem; border-radius: 6px; border: 1px solid #cbd5e1;" 
              />
            </div>

            <button type="submit" id="verify-submit-btn" class="btn btn-primary btn-lg" style="width: 100%; margin-top: 0.75rem; font-weight: 700; padding: 0.85rem;">
              <span>${t("verify_btn_submit")}</span>
            </button>
          </form>

          <!-- Resend Action -->
          <div style="margin-top: 1.75rem; text-align: center; padding-top: 1.25rem; border-top: 1px solid #f1f5f9;">
            <p style="font-size: 0.85rem; color: #64748b; margin-bottom: 0.6rem;">Didn't receive the email? Check spam or resend:</p>
            <button id="resend-btn" class="btn btn-outline btn-sm" style="font-size: 0.85rem; padding: 0.45rem 1rem; border-radius: 6px;">
              ${t("verify_resend_btn")}
            </button>
            <div id="resend-feedback" class="form-feedback" style="display: none; margin-top: 0.65rem; font-size: 0.85rem; line-height: 1.4;"></div>
          </div>

          <div style="margin-top: 1.5rem; text-align: center; font-size: 0.92rem; color: var(--text-muted, #64748b);">
            <a href="#/login" style="font-weight: 600; color: #0284c7; text-decoration: none;">&larr; ${t("verify_back_login")}</a>
          </div>

        </div>
      </div>
    </section>

    <style>
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    </style>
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
  const tokenVerifyingState = document.getElementById("token-verifying-state");
  const inboxPrompt = document.getElementById("verify-inbox-prompt");
  const inboxPromptText = document.getElementById("inbox-prompt-text");

  // Read params from hash (#/verify-email?token=...&email=...) or regular search
  const hashQuery = window.location.hash.includes("?")
    ? window.location.hash.split("?")[1]
    : "";
  const urlParams = new URLSearchParams(hashQuery || window.location.search.slice(1));
  const passedToken = (urlParams.get("token") || "").trim();
  const passedEmail = (urlParams.get("email") || sessionStorage.getItem("verify_email") || "").trim().toLowerCase();

  if (emailInput && passedEmail) {
    emailInput.value = passedEmail;
  }

  if (passedEmail && inboxPromptText) {
    inboxPromptText.innerHTML = `We sent a verification email to <strong>${escapeHtml(passedEmail)}</strong>. Click <strong>Verify My Email</strong> inside to activate your account.`;
  }

  // --- Automatic URL Token Verification ---
  if (passedToken) {
    if (form) form.style.display = "none";
    if (inboxPrompt) inboxPrompt.style.display = "none";
    if (tokenVerifyingState) tokenVerifyingState.style.display = "block";

    try {
      const res = await apiFetch("/api/v1/auth/verify-email", {
        method: "POST",
        skipAuthRedirect: true,
        body: JSON.stringify({
          token: passedToken,
          email: passedEmail || undefined,
        }),
      });

      if (tokenVerifyingState) tokenVerifyingState.style.display = "none";

      if (res.ok) {
        showSuccessState(passedEmail || res.data?.email || "");
      } else {
        const errorMsg = res.error || "This verification link is invalid or has expired. Please request a new one below.";
        showAlert(errorMsg);
        if (form) form.style.display = "block";
        if (inboxPrompt) inboxPrompt.style.display = "block";
      }
    } catch (err) {
      if (tokenVerifyingState) tokenVerifyingState.style.display = "none";
      showAlert("Network error connecting to verification service. Please try again.");
      if (form) form.style.display = "block";
    }
  }

  // --- Manual Form Submission (Code or Email submit) ---
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (alertBox) alertBox.style.display = "none";
      if (successBox) successBox.style.display = "none";

      const email = emailInput ? emailInput.value.trim().toLowerCase() : "";
      const code = codeInput ? codeInput.value.trim() : "";

      if (!email || !email.includes("@")) {
        showAlert("Please enter a valid university email address.");
        return;
      }

      if (!code) {
        showAlert("Please enter the 6-digit code or click the verification link in your email.");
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
          showAlert(res.error || "Invalid verification code. Please check and try again.");
        } else {
          showSuccessState(email);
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

  // --- Resend Verification Email with Rate Limiting Cooldown ---
  let resendCooldownTimer = null;
  if (resendBtn) {
    resendBtn.addEventListener("click", async () => {
      const email = emailInput ? emailInput.value.trim().toLowerCase() : passedEmail;
      if (!email || !email.includes("@")) {
        showAlert("Please enter your university email address above to receive a new link.");
        if (emailInput) emailInput.focus();
        return;
      }

      resendBtn.disabled = true;
      resendBtn.textContent = "Sending email...";

      try {
        const res = await apiFetch("/api/v1/auth/resend-verification", {
          method: "POST",
          skipAuthRedirect: true,
          body: JSON.stringify({ email }),
        });

        if (res.ok) {
          if (resendFeedback) {
            resendFeedback.innerHTML = `
              <div style="color: #166534; background-color: #dcfce7; border: 1px solid #bbf7d0; padding: 0.6rem 0.8rem; border-radius: 6px;">
                ✓ ${res.data?.message || "A fresh verification link has been sent to your inbox!"}
              </div>
            `;
            resendFeedback.style.display = "block";
          }
          startResendCooldown(60);
        } else {
          showAlert(res.error || "Unable to resend verification email. Please wait a moment.");
          resendBtn.disabled = false;
          resendBtn.textContent = t("verify_resend_btn");
        }
      } catch (e) {
        showAlert("Network error while requesting verification email.");
        resendBtn.disabled = false;
        resendBtn.textContent = t("verify_resend_btn");
      }
    });
  }

  function startResendCooldown(seconds) {
    let remaining = seconds;
    if (resendCooldownTimer) clearInterval(resendCooldownTimer);

    resendBtn.disabled = true;
    resendBtn.textContent = `Resend available in ${remaining}s`;

    resendCooldownTimer = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(resendCooldownTimer);
        resendBtn.disabled = false;
        resendBtn.textContent = t("verify_resend_btn");
      } else {
        resendBtn.textContent = `Resend available in ${remaining}s`;
      }
    }, 1000);
  }

  function showAlert(msg) {
    if (alertBox) {
      alertBox.textContent = msg;
      alertBox.style.display = "block";
    }
  }

  function showSuccessState(verifiedEmail) {
    if (form) form.style.display = "none";
    if (inboxPrompt) inboxPrompt.style.display = "none";
    if (alertBox) alertBox.style.display = "none";

    const mainTitle = document.getElementById("verify-main-title");
    const mainSubtitle = document.getElementById("verify-main-subtitle");
    if (mainTitle) mainTitle.textContent = "Email Verified!";
    if (mainSubtitle) mainSubtitle.textContent = "Your university account has been activated.";

    if (successBox) {
      successBox.innerHTML = `
        <div style="font-size: 2.75rem; line-height: 1; margin-bottom: 0.75rem;">🎉</div>
        <h3 style="font-size: 1.25rem; font-weight: 700; color: #166534; margin: 0 0 0.5rem 0;">
          ${t("verify_success_title")}
        </h3>
        <p style="font-size: 0.9rem; color: #15803d; margin: 0 0 1.25rem 0; line-height: 1.5;">
          ${t("verify_success_sub")} You can now sign in to your dashboard.
        </p>
        <a href="#/login?email=${encodeURIComponent(verifiedEmail)}" class="btn btn-primary btn-lg" style="display: inline-block; width: 100%; box-sizing: border-box; text-decoration: none; padding: 0.85rem; font-weight: 700; border-radius: 8px;">
          ${t("verify_proceed_login")}
        </a>
      `;
      successBox.style.display = "block";
    }
  }

  function escapeHtml(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  }
}
