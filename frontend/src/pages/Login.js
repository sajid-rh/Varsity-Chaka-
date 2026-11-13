import { setAuth } from "../utils/auth.js";

/**
 * Login Page View
 * Authenticates verified university students and campus personnel
 */
export function renderLoginPage() {
  return `
    <section class="section" style="padding-top: 4rem; padding-bottom: 5rem;">
      <div class="container" style="max-width: 480px;">
        <div class="card" style="padding: 2.75rem 2.25rem; box-shadow: var(--shadow-xl);">
          
          <div class="text-center" style="margin-bottom: 2rem;">
            <div style="display: inline-flex; align-items: center; justify-content: center; width: 48px; height: 48px; border-radius: var(--radius-md); background: var(--primary-light); color: var(--primary); margin-bottom: 1rem;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
            </div>
            <h1 style="font-size: 1.85rem; margin-bottom: 0.5rem;">Student Log In</h1>
            <p style="font-size: 0.95rem;">Enter your university credentials to continue.</p>
          </div>

          <!-- Alert message box -->
          <div id="login-alert" class="form-feedback error" style="display: none; padding: 0.85rem 1rem; border-radius: var(--radius-sm); margin-bottom: 1.5rem; background-color: var(--danger-bg); border: 1px solid rgba(239, 68, 68, 0.2);"></div>

          <form id="login-form" novalidate>
            <!-- Email -->
            <div class="form-group">
              <label class="form-label" for="login-email">Institutional Email</label>
              <input type="email" id="login-email" class="form-control" placeholder="your.name@diu.edu.bd" required />
              <div class="form-feedback error" id="login-email-error" style="display: none;"></div>
            </div>

            <!-- Password -->
            <div class="form-group">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                <label class="form-label" for="login-password" style="margin-bottom: 0;">Password</label>
              </div>
              <input type="password" id="login-password" class="form-control" placeholder="Enter your password" required />
              <div class="form-feedback error" id="login-password-error" style="display: none;"></div>
            </div>

            <button type="submit" id="login-submit-btn" class="btn btn-primary btn-lg" style="width: 100%; margin-top: 1rem;">
              <span>Log In</span>
            </button>
          </form>

          <!-- Need Verification Link Container -->
          <div id="unverified-helper" style="display: none; margin-top: 1.25rem; padding: 1rem; background-color: var(--accent-light); border-radius: var(--radius-sm); font-size: 0.88rem; color: #92400e;">
            <div>Account registered but email not verified yet?</div>
            <a id="unverified-link" href="#/verify-email" style="font-weight: 700; color: #b45309; text-decoration: underline; margin-top: 0.25rem; display: inline-block;">
              Complete verification with code &rarr;
            </a>
          </div>

          <div style="margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid var(--border-subtle); text-align: center; font-size: 0.92rem; color: var(--text-muted);">
            Don't have an account yet? <a href="#/register" style="font-weight: 600;">Register here</a>
          </div>

        </div>
      </div>
    </section>
  `;
}

export function initLoginEvents() {
  const form = document.getElementById("login-form");
  const alertBox = document.getElementById("login-alert");
  const unverifiedBox = document.getElementById("unverified-helper");
  const unverifiedLink = document.getElementById("unverified-link");
  const submitBtn = document.getElementById("login-submit-btn");

  // Pre-fill email if passed in query or session
  const urlParams = new URLSearchParams(window.location.hash.split("?")[1]);
  const prefillEmail = urlParams.get("email") || sessionStorage.getItem("verify_email");
  if (prefillEmail) {
    const emailInput = document.getElementById("login-email");
    if (emailInput) emailInput.value = prefillEmail;
  }

  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Reset error states
    document.querySelectorAll(".form-feedback.error").forEach((el) => {
      el.style.display = "none";
      el.textContent = "";
    });
    if (alertBox) alertBox.style.display = "none";
    if (unverifiedBox) unverifiedBox.style.display = "none";

    const email = document.getElementById("login-email").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;

    let hasError = false;

    if (!email || !email.includes("@")) {
      showError("login-email-error", "Please enter your university email address.");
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
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMsg = data.error?.message || data.detail || "Authentication failed.";
        if (alertBox) {
          alertBox.textContent = errorMsg;
          alertBox.style.display = "block";
        }

        // If error mentions unverified email, show direct verify helper
        if (errorMsg.toLowerCase().includes("not been verified") || errorMsg.toLowerCase().includes("unverified")) {
          if (unverifiedBox && unverifiedLink) {
            unverifiedLink.href = `#/verify-email?email=${encodeURIComponent(email)}`;
            unverifiedBox.style.display = "block";
          }
        }
      } else {
        // Successful login
        setAuth(data.access_token, data.user);
        // Redirect to Account page
        window.location.hash = "#/account";
      }
    } catch (err) {
      if (alertBox) {
        alertBox.textContent = "Unable to connect to the server. Please check backend status.";
        alertBox.style.display = "block";
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>Log In</span>`;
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

