import { setAuth, isAuthenticated, getUser, getRoleRedirectPath } from "../utils/auth.js";

/**
 * Unified Login Page View
 * Single authentication portal for all Varsity Chaka platform users
 * (Students, Administrators, and future platform roles).
 */
export function renderLoginPage() {
  return `
    <section class="section" style="padding-top: 4rem; padding-bottom: 5rem;">
      <div class="container" style="max-width: 480px;">
        <div class="card" style="padding: 2.75rem 2.25rem; box-shadow: var(--shadow-xl); border: 1px solid var(--border-subtle);">
          
          <div class="text-center" style="margin-bottom: 2rem;">
            <div style="display: inline-flex; align-items: center; justify-content: center; width: 52px; height: 52px; border-radius: var(--radius-md); background: linear-gradient(135deg, var(--primary) 0%, #059669 100%); color: #fff; margin-bottom: 1.25rem; box-shadow: 0 4px 14px rgba(13, 148, 136, 0.35);">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
            </div>
            <h1 style="font-size: 1.85rem; margin-bottom: 0.4rem; font-weight: 800;">Welcome Back</h1>
            <p style="font-size: 0.95rem; color: var(--text-muted);">Sign in to your Varsity Chaka account</p>
          </div>

          <!-- Alert message box -->
          <div id="login-alert" class="form-feedback error" style="display: none; padding: 0.85rem 1rem; border-radius: var(--radius-sm); margin-bottom: 1.5rem; background-color: var(--danger-bg); border: 1px solid rgba(239, 68, 68, 0.2);"></div>

          <form id="login-form" novalidate>
            <!-- Username or Email -->
            <div class="form-group" style="margin-bottom: 1.25rem;">
              <label class="form-label" for="login-ident">Username or University Email</label>
              <input 
                type="text" 
                id="login-ident" 
                class="form-control" 
                placeholder="your.name@diu.edu.bd or username" 
                autocomplete="username" 
                required 
              />
              <div class="form-feedback error" id="login-ident-error" style="display: none;"></div>
            </div>

            <!-- Password with Show/Hide Toggle -->
            <div class="form-group" style="margin-bottom: 0.5rem;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                <label class="form-label" for="login-password" style="margin-bottom: 0;">Password</label>
              </div>
              <div style="position: relative; display: flex; align-items: center;">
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
                  aria-label="Toggle password visibility" 
                  title="Toggle password visibility"
                  style="position: absolute; right: 0.75rem; background: none; border: none; cursor: pointer; color: var(--text-light); padding: 0.25rem; display: flex; align-items: center; justify-content: center;"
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
              <div class="form-feedback error" id="login-password-error" style="display: none;"></div>
            </div>

            <!-- Remember Me Option -->
            <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 1rem; margin-bottom: 1.5rem; font-size: 0.9rem;">
              <label style="display: inline-flex; align-items: center; gap: 0.5rem; cursor: pointer; color: var(--text-muted); user-select: none;">
                <input type="checkbox" id="login-remember" style="accent-color: var(--primary); width: 16px; height: 16px; cursor: pointer;" checked />
                <span>Remember me on this device</span>
              </label>
            </div>

            <button type="submit" id="login-submit-btn" class="btn btn-primary btn-lg" style="width: 100%;">
              <span>Sign In</span>
            </button>
          </form>

          <!-- Need Verification Link Container -->
          <div id="unverified-helper" style="display: none; margin-top: 1.25rem; padding: 1rem; background-color: var(--accent-light); border-radius: var(--radius-sm); font-size: 0.88rem; color: #92400e;">
            <div>Account registered but email not verified yet?</div>
            <a id="unverified-link" href="#/verify-email" style="font-weight: 700; color: #b45309; text-decoration: underline; margin-top: 0.25rem; display: inline-block;">
              Complete verification with code &rarr;
            </a>
          </div>

          <!-- Development Testing Quick-Fill Helper -->
          <div style="margin-top: 1.5rem; padding: 0.85rem; background-color: var(--bg-subtle); border-radius: var(--radius-sm); border: 1px dashed var(--border-subtle); font-size: 0.82rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
              <span style="font-weight: 600; color: var(--text-muted);">Development Testing Fill:</span>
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

          <div style="margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid var(--border-subtle); text-align: center; font-size: 0.92rem; color: var(--text-muted);">
            Don't have an account? <a href="#/register" style="font-weight: 700; color: var(--primary);">Create an account</a>
          </div>

        </div>
      </div>
    </section>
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
