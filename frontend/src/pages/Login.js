import { setAuth, isAuthenticated, getUser, getRoleRedirectPath } from "../utils/auth.js";

/**
 * Premium Split-Screen Login Page View
 * Left: Modern visual commuter motorcycle brand experience
 * Right: Clean, focused authentication panel
 */
export function renderLoginPage() {
  return `
    <div class="auth-split-wrapper">
      
      <!-- LEFT SIDE: Brand & Visual Experience -->
      <div class="auth-visual-panel">
        <div class="auth-visual-overlay"></div>

        <div class="auth-visual-content">
          <!-- Top Branding -->
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <a href="#/" class="auth-visual-brand" aria-label="Varsity Chaka Home">
              <div class="brand-icon" style="width: 40px; height: 40px; background: rgba(13, 148, 136, 0.4); border: 1px solid rgba(45, 212, 191, 0.4);">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2dd4bf" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="6" cy="17" r="4"></circle>
                  <circle cx="18" cy="17" r="4"></circle>
                  <path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path>
                  <path d="M7 11h8"></path>
                  <path d="M16 6h3"></path>
                </svg>
              </div>
              <div class="auth-visual-brand-text">Varsity<span>Chaka</span></div>
            </a>
            <span class="badge" style="background: rgba(15, 23, 42, 0.6); color: #2dd4bf; border: 1px solid rgba(45, 212, 191, 0.3); font-size: 0.78rem;">
              DIU Launch Tenant
            </span>
          </div>

          <!-- Main Visual Messaging -->
          <div style="margin-top: auto; margin-bottom: 2rem;">
            <h2 class="auth-visual-headline">
              Ride Smarter.<br />
              <span>Travel Together.</span>
            </h2>
            <p class="auth-visual-subtitle">
              Connect with verified university students and make your daily campus commute safer, simpler, and more affordable.
            </p>
          </div>

          <!-- Bottom Visual Trust Note -->
          <div class="auth-visual-footer">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2dd4bf" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              <polyline points="9 12 11 14 15 10"></polyline>
            </svg>
            <span>Exclusive to verified university students & personnel</span>
          </div>
        </div>
      </div>

      <!-- RIGHT SIDE: Authentication Panel -->
      <div class="auth-form-panel">
        
        <!-- Top Action Bar -->
        <div class="auth-form-topbar">
          <a href="#/" class="auth-back-link" title="Return to home page">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            <span>Back to Home</span>
          </a>

          <!-- Subtle Mobile Brand Logo (visible on mobile only) -->
          <div class="mobile-only" style="display: none;">
            <a href="#/" style="font-family: var(--font-heading); font-weight: 800; font-size: 1.15rem; color: var(--text-main); text-decoration: none;">
              Varsity<span style="color: var(--primary);">Chaka</span>
            </a>
          </div>
        </div>

        <!-- Form Card Container -->
        <div class="auth-form-container">
          
          <div class="auth-form-header">
            <h1 class="auth-form-title">Welcome Back</h1>
            <p class="auth-form-subtitle">Sign in to continue to Varsity Chaka.</p>
          </div>

          <!-- Alert error box -->
          <div id="login-alert" class="form-feedback error" style="display: none; padding: 0.85rem 1rem; border-radius: var(--radius-sm); margin-bottom: 1.5rem; background-color: var(--danger-bg); border: 1px solid rgba(239, 68, 68, 0.2); font-size: 0.92rem;"></div>

          <form id="login-form" novalidate>
            <!-- Username or Email -->
            <div class="form-group" style="margin-bottom: 1.25rem;">
              <label class="form-label" for="login-ident" style="font-weight: 600;">Username or University Email</label>
              <input 
                type="text" 
                id="login-ident" 
                class="form-control" 
                placeholder="your.name@diu.edu.bd or username" 
                autocomplete="username" 
                required 
              />
              <div class="form-feedback error" id="login-ident-error" style="display: none; margin-top: 0.35rem; font-size: 0.82rem;"></div>
            </div>

            <!-- Password with Show/Hide Toggle -->
            <div class="form-group" style="margin-bottom: 0.75rem;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                <label class="form-label" for="login-password" style="font-weight: 600; margin-bottom: 0;">Password</label>
              </div>
              <div class="auth-input-wrapper">
                <input 
                  type="password" 
                  id="login-password" 
                  class="form-control" 
                  placeholder="Enter your password" 
                  autocomplete="current-password"
                  style="padding-right: 2.75rem;" 
                  required 
                />
                <button 
                  type="button" 
                  id="toggle-password-btn" 
                  class="auth-password-toggle"
                  aria-label="Toggle password visibility" 
                  title="Toggle password visibility"
                >
                  <svg id="eye-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                  <svg id="eye-off-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display: none;">
                    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path>
                    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"></path>
                    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"></path>
                    <line x1="2" y1="2" x2="22" y2="22"></line>
                  </svg>
                </button>
              </div>
              <div class="form-feedback error" id="login-password-error" style="display: none; margin-top: 0.35rem; font-size: 0.82rem;"></div>
            </div>

            <!-- Remember Me -->
            <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 1rem; margin-bottom: 1.5rem; font-size: 0.9rem;">
              <label style="display: inline-flex; align-items: center; gap: 0.55rem; cursor: pointer; color: var(--text-muted); user-select: none;">
                <input type="checkbox" id="login-remember" style="accent-color: var(--primary); width: 16px; height: 16px; cursor: pointer;" checked />
                <span>Remember me on this device</span>
              </label>
            </div>

            <!-- Submit Button -->
            <button type="submit" id="login-submit-btn" class="btn btn-primary btn-lg" style="width: 100%; border-radius: var(--radius-md); font-weight: 700;">
              <span>Sign In</span>
            </button>
          </form>

          <!-- Need Verification Link Container -->
          <div id="unverified-helper" style="display: none; margin-top: 1.25rem; padding: 0.9rem 1rem; background-color: var(--accent-light); border-radius: var(--radius-sm); font-size: 0.88rem; color: #92400e;">
            <div style="font-weight: 600;">Account registered but email not verified yet?</div>
            <a id="unverified-link" href="#/verify-email" style="font-weight: 700; color: #b45309; text-decoration: underline; margin-top: 0.25rem; display: inline-block;">
              Complete verification with code &rarr;
            </a>
          </div>

          <!-- Development Testing Quick-Fill Helper -->
          <div style="margin-top: 1.75rem; padding: 0.85rem 1rem; background-color: var(--bg-subtle); border-radius: var(--radius-md); border: 1px dashed var(--border-subtle); font-size: 0.82rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.45rem;">
              <span style="font-weight: 700; color: var(--text-muted);">Quick-Fill Credentials (Dev):</span>
            </div>
            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
              <button type="button" id="quick-admin-btn" class="btn btn-outline btn-sm" style="font-size: 0.78rem; padding: 0.3rem 0.65rem;">
                Admin (tarek)
              </button>
              <button type="button" id="quick-student-btn" class="btn btn-outline btn-sm" style="font-size: 0.78rem; padding: 0.3rem 0.65rem;">
                Student Demo
              </button>
            </div>
          </div>

          <!-- Registration Link -->
          <div class="auth-form-footer">
            Don't have an account? <a href="#/register">Create one</a>
          </div>

        </div>

        <!-- Subtle Copyright / Safety Footer -->
        <div style="text-align: center; font-size: 0.82rem; color: var(--text-light); padding-top: 1rem;">
          &copy; ${new Date().getFullYear()} Varsity Chaka &bull; Safe University Mobility
        </div>

      </div>

    </div>
  `;
}

export function initLoginEvents() {
  // If already authenticated, redirect to authorized destination immediately
  if (isAuthenticated()) {
    const user = getUser();
    const dest = getRoleRedirectPath(user);
    window.location.hash = dest;
    return;
  }

  const form = document.getElementById("login-form");
  const alertBox = document.getElementById("login-alert");
  const unverifiedBox = document.getElementById("unverified-helper");
  const unverifiedLink = document.getElementById("unverified-link");
  const submitBtn = document.getElementById("login-submit-btn");
  const identInput = document.getElementById("login-ident");
  const passwordInput = document.getElementById("login-password");
  const rememberCheckbox = document.getElementById("login-remember");
  const togglePassBtn = document.getElementById("toggle-password-btn");
  const eyeIcon = document.getElementById("eye-icon");
  const eyeOffIcon = document.getElementById("eye-off-icon");

  // Pre-fill email or username if passed in URL query or session
  const urlParams = new URLSearchParams(window.location.hash.split("?")[1]);
  const prefill = urlParams.get("email") || urlParams.get("username") || sessionStorage.getItem("verify_email");
  if (prefill && identInput) {
    identInput.value = prefill;
  }

  // Show/Hide password toggle logic
  if (togglePassBtn && passwordInput) {
    togglePassBtn.addEventListener("click", () => {
      const isPassword = passwordInput.type === "password";
      passwordInput.type = isPassword ? "text" : "password";
      if (eyeIcon && eyeOffIcon) {
        eyeIcon.style.display = isPassword ? "none" : "block";
        eyeOffIcon.style.display = isPassword ? "block" : "none";
      }
    });
  }

  // Quick fill development testing helpers
  const quickAdminBtn = document.getElementById("quick-admin-btn");
  if (quickAdminBtn && identInput && passwordInput) {
    quickAdminBtn.addEventListener("click", () => {
      identInput.value = "tarek";
      passwordInput.value = "tarek12345";
      clearErrors();
    });
  }

  const quickStudentBtn = document.getElementById("quick-student-btn");
  if (quickStudentBtn && identInput && passwordInput) {
    quickStudentBtn.addEventListener("click", () => {
      identInput.value = "student.lifecycle@diu.edu.bd";
      passwordInput.value = "SecurePassword123!";
      clearErrors();
    });
  }

  if (!form) return;

  function clearErrors() {
    document.querySelectorAll(".form-feedback.error").forEach((el) => {
      el.style.display = "none";
      el.textContent = "";
    });
    if (alertBox) alertBox.style.display = "none";
    if (unverifiedBox) unverifiedBox.style.display = "none";
  }

  function showError(id, msg) {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = msg;
      el.style.display = "block";
    }
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearErrors();

    const usernameOrEmail = identInput.value.trim();
    const password = passwordInput.value;
    const rememberMe = rememberCheckbox ? rememberCheckbox.checked : true;

    let hasError = false;

    if (!usernameOrEmail) {
      showError("login-ident-error", "Please enter your username or university email.");
      hasError = true;
    }

    if (!password) {
      showError("login-password-error", "Please enter your password.");
      hasError = true;
    }

    if (hasError) return;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Signing In...</span>`;
    }

    try {
      const response = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username_or_email: usernameOrEmail,
          password: password,
          remember_me: rememberMe,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMsg = data.error?.message || data.detail || "Authentication failed. Please verify your credentials.";
        if (alertBox) {
          alertBox.textContent = errorMsg;
          alertBox.style.display = "block";
        }

        // If error mentions unverified email, offer direct verification link
        if (
          errorMsg.toLowerCase().includes("not been verified") ||
          errorMsg.toLowerCase().includes("unverified")
        ) {
          if (unverifiedBox && unverifiedLink) {
            unverifiedLink.href = `#/verify-email?email=${encodeURIComponent(usernameOrEmail)}`;
            unverifiedBox.style.display = "block";
          }
        }
      } else {
        // Successful authentication: persist session and perform role-based redirect
        setAuth(data.access_token, data.user, rememberMe);

        const targetRoute = getRoleRedirectPath(data.user);
        window.location.hash = targetRoute;
      }
    } catch (err) {
      if (alertBox) {
        alertBox.textContent = "Unable to connect to the authentication service. Please ensure backend is active.";
        alertBox.style.display = "block";
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>Sign In</span>`;
      }
    }
  });
}
