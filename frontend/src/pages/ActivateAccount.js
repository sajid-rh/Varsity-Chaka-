import { t } from "../utils/i18n.js";

/**
 * Enterprise University Administrator Activation Page
 * Route: #/activate-account or #/activate?token=...
 * Validates single-use cryptographic invitation tokens, enforces password complexity,
 * and sets the initial administrator account to active.
 */
export function renderActivateAccountPage() {
  return `
    <div class="auth-page-container" style="min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 2rem 1rem; background: var(--bg-main);">
      <div class="activate-card-wrapper" style="display: flex; flex-direction: column; width: 100%; max-width: 520px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg, 16px); box-shadow: var(--shadow-lg); padding: 2.25rem 2rem;">
        <div style="text-align: center; margin-bottom: 1.25rem;">
          <a href="#/" style="display: inline-flex; align-items: center; justify-content: center; text-decoration: none;" title="Varsity Chaka">
            <img src="/images/varsity-chaka-logo.svg" alt="Varsity Chaka" style="height: 64px; max-width: 140px; object-fit: contain;" onerror="this.src='/images/varsity-chaka-logo.png'" />
          </a>
        </div>
        
        <!-- Loading State Indicator (Initial) -->
        <div id="activate-loading-state" style="text-align: center; padding: 2.5rem 1rem;">
          <div style="display: inline-flex; align-items: center; justify-content: center; width: 56px; height: 56px; border-radius: 50%; background: rgba(56, 182, 255, 0.12); color: var(--primary, #38b6ff); margin-bottom: 1.25rem;">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="animate-spin">
              <circle cx="12" cy="12" r="10" stroke-dasharray="31.4" stroke-dashoffset="10" fill="none"></circle>
            </svg>
          </div>
          <h2 style="font-size: 1.15rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.5rem 0;">Verifying Invitation...</h2>
          <p style="font-size: 0.85rem; color: var(--text-muted); margin: 0;">Authenticating cryptographic onboarding token.</p>
        </div>

        <!-- Invalid / Expired Token Error Screen -->
        <div id="activate-error-state" style="display: none; text-align: center; padding: 1.5rem 0.5rem;">
          <div style="display: inline-flex; align-items: center; justify-content: center; width: 56px; height: 56px; border-radius: 50%; background: rgba(239, 68, 68, 0.12); color: #ef4444; margin-bottom: 1.25rem;">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
          </div>
          <h2 style="font-size: 1.2rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.5rem 0;">Invitation Invalid or Expired</h2>
          <p id="activate-error-detail" style="font-size: 0.88rem; color: var(--text-muted); line-height: 1.5; margin: 0 0 1.5rem 0;">
            This activation link may have expired (48-hour validity), already been redeemed, or was revoked by a platform administrator.
          </p>
          <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            <a href="#/login" class="btn btn-primary" style="padding: 0.65rem 1.25rem; font-weight: 700; text-decoration: none; justify-content: center; display: inline-flex; align-items: center; gap: 0.4rem;">
              <span>Sign In to Your Account</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </a>
            <a href="#/" class="btn btn-outline" style="padding: 0.65rem 1.25rem; font-weight: 600; text-decoration: none; justify-content: center; display: inline-flex;">
              Return to Homepage
            </a>
          </div>
        </div>

        <!-- Success Screen (Post Activation) -->
        <div id="activate-success-state" style="display: none; text-align: center; padding: 1.5rem 0.5rem;">
          <div style="display: inline-flex; align-items: center; justify-content: center; width: 64px; height: 64px; border-radius: 50%; background: rgba(16, 185, 129, 0.15); color: #10b981; margin-bottom: 1.25rem; box-shadow: 0 0 0 8px rgba(16, 185, 129, 0.08);">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <h2 style="font-size: 1.3rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.5rem 0;">Account Activated!</h2>
          <p style="font-size: 0.88rem; color: var(--text-muted); line-height: 1.5; margin: 0 0 1.5rem 0;">
            Your credentials have been securely registered. You now have full University Administrator access to manage your campus tenant.
          </p>
          <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            <a href="#/login" class="btn btn-primary" style="padding: 0.75rem 1.5rem; font-weight: 700; text-decoration: none; justify-content: center; display: inline-flex; align-items: center; gap: 0.5rem; font-size: 0.95rem;">
              <span>Sign In with New Password</span>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </a>
          </div>
        </div>

        <!-- Active Password Creation Form -->
        <div id="activate-form-container" style="display: none;">
          <!-- Header: Tenant Branding & Welcome -->
          <div style="text-align: center; margin-bottom: 1.75rem;">
            <div style="display: inline-flex; align-items: center; gap: 0.45rem; padding: 0.35rem 0.85rem; border-radius: 9999px; background: rgba(56, 182, 255, 0.1); color: var(--primary, #38b6ff); font-size: 0.75rem; font-weight: 700; margin-bottom: 0.85rem;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
              <span>Institutional Tenant Setup</span>
            </div>
            <h1 id="activate-uni-name" style="font-size: 1.35rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.4rem 0; letter-spacing: -0.01em;">
              University Name
            </h1>
            <p style="font-size: 0.84rem; color: var(--text-muted); margin: 0; line-height: 1.45;">
              Create your permanent password to complete your University Administrator activation.
            </p>
          </div>

          <!-- Alert / Error Banner -->
          <div id="activate-inline-alert" role="alert" style="display: none; padding: 0.65rem 0.95rem; background: var(--danger-bg, #fef2f2); border: 1px solid rgba(239, 68, 68, 0.3); border-radius: var(--radius-md); color: #b91c1c; font-size: 0.82rem; font-weight: 600; margin-bottom: 1.25rem;"></div>

          <!-- Form -->
          <form id="activate-form" novalidate style="display: flex; flex-direction: column; gap: 1.15rem;">
            <!-- Administrator Profile Readonly Summary -->
            <div style="padding: 0.75rem 0.95rem; background: var(--bg-main); border: 1px solid var(--border-subtle); border-radius: var(--radius-md);">
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.2rem;">
                <span id="activate-admin-name" style="font-weight: 700; font-size: 0.84rem; color: var(--text-main);">Administrator Name</span>
                <span class="badge" style="background: rgba(56, 182, 255, 0.12); color: var(--primary, #38b6ff); font-size: 0.68rem; font-weight: 700; padding: 0.12rem 0.45rem; border-radius: 4px;">University Admin</span>
              </div>
              <div id="activate-admin-email" style="font-size: 0.78rem; font-family: var(--font-mono, monospace); color: var(--text-muted);">admin@university.edu.bd</div>
            </div>

            <!-- New Password -->
            <div class="form-group">
              <label for="activate-password" style="display: flex; align-items: center; justify-content: space-between; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                <span>New Password <span style="color: #ef4444;">*</span></span>
                <span id="password-strength-label" style="font-size: 0.72rem; font-weight: 600; color: var(--text-muted);">Min 8 chars (letters + numbers)</span>
              </label>
              <div style="position: relative;">
                <input
                  type="password"
                  id="activate-password"
                  class="form-control"
                  placeholder="••••••••••••"
                  required
                  minlength="8"
                  style="width: 100%; padding: 0.58rem 2.4rem 0.58rem 0.85rem; font-size: 0.9rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main);"
                />
                <button
                  type="button"
                  id="toggle-pass-visibility"
                  style="position: absolute; right: 0.75rem; top: 50%; transform: translateY(-50%); background: none; border: none; padding: 0; color: var(--text-light); cursor: pointer;"
                  title="Toggle visibility"
                  aria-label="Toggle password visibility"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                </button>
              </div>
              <!-- Strength Progress Bar -->
              <div style="height: 4px; background: var(--border-subtle); border-radius: 2px; margin-top: 0.4rem; overflow: hidden;">
                <div id="strength-meter-bar" style="width: 0%; height: 100%; background: #ef4444; transition: all 0.3s ease;"></div>
              </div>
            </div>

            <!-- Confirm Password -->
            <div class="form-group">
              <label for="activate-confirm-password" style="display: block; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                Confirm Password <span style="color: #ef4444;">*</span>
              </label>
              <input
                type="password"
                id="activate-confirm-password"
                class="form-control"
                placeholder="••••••••••••"
                required
                minlength="8"
                style="width: 100%; padding: 0.58rem 0.85rem; font-size: 0.9rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main);"
              />
            </div>

            <!-- Submit CTA -->
            <button
              type="submit"
              id="activate-submit-btn"
              class="btn btn-primary"
              style="width: 100%; padding: 0.72rem 1.25rem; font-size: 0.92rem; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; border-radius: var(--radius-md); box-shadow: var(--shadow-sm); cursor: pointer; margin-top: 0.5rem;"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span id="activate-btn-label">Activate Account & Set Password</span>
            </button>
          </form>

          <div style="text-align: center; margin-top: 1.5rem; padding-top: 1rem; border-top: 1px dashed var(--border-subtle);">
            <a href="#/login" style="font-size: 0.82rem; font-weight: 600; color: var(--primary, #38b6ff); text-decoration: none;">
              &larr; Return to Sign In
            </a>
          </div>
        </div>

      </div>
    </div>
  `;
}

export function initActivateAccountEvents() {
  const loadingState = document.getElementById("activate-loading-state");
  const errorState = document.getElementById("activate-error-state");
  const errorDetail = document.getElementById("activate-error-detail");
  const formContainer = document.getElementById("activate-form-container");
  const successState = document.getElementById("activate-success-state");

  const uniNameEl = document.getElementById("activate-uni-name");
  const adminNameEl = document.getElementById("activate-admin-name");
  const adminEmailEl = document.getElementById("activate-admin-email");

  const form = document.getElementById("activate-form");
  const passInput = document.getElementById("activate-password");
  const confirmPassInput = document.getElementById("activate-confirm-password");
  const inlineAlert = document.getElementById("activate-inline-alert");
  const submitBtn = document.getElementById("activate-submit-btn");
  const submitLabel = document.getElementById("activate-btn-label");
  const togglePassBtn = document.getElementById("toggle-pass-visibility");
  const strengthBar = document.getElementById("strength-meter-bar");
  const strengthLabel = document.getElementById("password-strength-label");

  // Extract token from URL search query or hash query
  const fullHref = window.location.href;
  let token = "";
  const tokenMatch = fullHref.match(/[?&]token=([^&]+)/);
  if (tokenMatch && tokenMatch[1]) {
    token = decodeURIComponent(tokenMatch[1]);
  }

  if (!token) {
    if (loadingState) loadingState.style.display = "none";
    if (errorState) errorState.style.display = "block";
    if (errorDetail) {
      errorDetail.textContent = "No activation token was detected in your invitation URL. Please check your onboarding invitation link.";
    }
    return;
  }

  // Verify invitation token
  verifyToken(token);

  async function verifyToken(tok) {
    try {
      const res = await fetch(`/api/v1/auth/invitations/${encodeURIComponent(tok)}/verify`);
      if (res.ok) {
        const data = await res.json();
        if (loadingState) loadingState.style.display = "none";
        if (formContainer) formContainer.style.display = "block";

        if (uniNameEl) uniNameEl.textContent = data.university_name || "Varsity Chaka Campus";
        if (adminNameEl) adminNameEl.textContent = data.full_name || "University Administrator";
        if (adminEmailEl) adminEmailEl.textContent = data.email || "";
      } else {
        const err = await res.json().catch(() => ({}));
        const detailMsg = err.detail || err.message || "Invitation token has expired or is invalid.";
        if (loadingState) loadingState.style.display = "none";
        if (errorState) errorState.style.display = "block";
        if (errorDetail) errorDetail.textContent = detailMsg;
      }
    } catch (e) {
      if (loadingState) loadingState.style.display = "none";
      if (errorState) errorState.style.display = "block";
      if (errorDetail) errorDetail.textContent = "Network error connecting to activation service. Please ensure the server is online.";
    }
  }

  // Password visibility toggle
  if (togglePassBtn && passInput) {
    let visible = false;
    togglePassBtn.addEventListener("click", () => {
      visible = !visible;
      passInput.type = visible ? "text" : "password";
      togglePassBtn.style.color = visible ? "var(--primary, #38b6ff)" : "var(--text-light)";
    });
  }

  // Live password strength calculation
  if (passInput) {
    passInput.addEventListener("input", () => {
      const val = passInput.value;
      let score = 0;
      if (val.length >= 8) score += 35;
      if (val.length >= 12) score += 20;
      if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score += 20;
      if (/\d/.test(val)) score += 15;
      if (/[^A-Za-z0-9]/.test(val)) score += 10;

      if (strengthBar) {
        strengthBar.style.width = `${Math.min(100, score)}%`;
        if (score < 40) {
          strengthBar.style.background = "#ef4444";
          if (strengthLabel) strengthLabel.textContent = "Too weak (min 8 chars, letters + numbers)";
        } else if (score < 70) {
          strengthBar.style.background = "#f59e0b";
          if (strengthLabel) strengthLabel.textContent = "Good password";
        } else {
          strengthBar.style.background = "#10b981";
          if (strengthLabel) strengthLabel.textContent = "Strong password";
        }
      }
    });
  }

  // Form submission
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (inlineAlert) inlineAlert.style.display = "none";

      const password = passInput?.value.trim() || "";
      const confirmPassword = confirmPassInput?.value.trim() || "";

      if (password.length < 8) {
        showInlineError("Password must be at least 8 characters long.");
        passInput?.focus();
        return;
      }

      if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        showInlineError("Password must contain at least one letter and one number.");
        passInput?.focus();
        return;
      }

      if (password !== confirmPassword) {
        showInlineError("Passwords do not match. Please retype password confirmation.");
        confirmPassInput?.focus();
        return;
      }

      // Submit activation
      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = "Activating Account...";

      try {
        const res = await fetch(`/api/v1/auth/invitations/${encodeURIComponent(token)}/activate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password, confirm_password: confirmPassword }),
        });

        if (res.ok) {
          if (formContainer) formContainer.style.display = "none";
          if (successState) successState.style.display = "block";
        } else {
          const err = await res.json().catch(() => ({}));
          const msg = err.detail || err.message || "Failed to activate account.";
          showInlineError(msg);
        }
      } catch (err) {
        showInlineError(err.message || "Network error. Please try again.");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = "Activate Account & Set Password";
      }
    });
  }

  function showInlineError(msg) {
    if (inlineAlert) {
      inlineAlert.textContent = msg;
      inlineAlert.style.display = "block";
    }
  }
}
