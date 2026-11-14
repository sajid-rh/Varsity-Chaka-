import { setAuth } from "../../utils/auth.js";
import { apiFetch } from "../../utils/api.js";

/**
 * Admin Login Page View (Phase 3)
 * Dedicated authentication portal for platform administrators.
 */
export function renderAdminLoginPage() {
  return `
    <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle at 50% 10%, #1e293b 0%, #0f172a 100%); padding: 1.5rem;">
      <div class="card" style="max-width: 440px; width: 100%; padding: 2.75rem 2.25rem; box-shadow: var(--shadow-xl); border-color: rgba(255, 255, 255, 0.1);">
        
        <div class="text-center" style="margin-bottom: 2rem;">
          <div style="display: inline-flex; align-items: center; justify-content: center; width: 52px; height: 52px; border-radius: var(--radius-md); background: linear-gradient(135deg, var(--primary) 0%, #059669 100%); color: #fff; margin-bottom: 1rem; box-shadow: 0 4px 14px rgba(13, 148, 136, 0.4);">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              <circle cx="12" cy="11" r="3"></circle>
            </svg>
          </div>
          <h1 style="font-size: 1.75rem; margin-bottom: 0.35rem;">Admin Portal</h1>
          <p style="font-size: 0.9rem; color: var(--text-muted);">Varsity Chaka Governance & Operations</p>
        </div>

        <!-- Development Mode Notice -->
        <div style="background-color: var(--bg-subtle); border-radius: var(--radius-sm); padding: 0.75rem 1rem; margin-bottom: 1.5rem; font-size: 0.82rem; border-left: 3px solid var(--accent); color: var(--text-muted);">
          <strong>Development Mode:</strong><br />
          Default admin credentials: <code>tarek</code> / <code>tarek12345</code>
        </div>

        <!-- Alert Error Message -->
        <div id="admin-login-alert" class="form-feedback error" style="display: none; padding: 0.85rem 1rem; border-radius: var(--radius-sm); margin-bottom: 1.5rem; background-color: var(--danger-bg); border: 1px solid rgba(239, 68, 68, 0.2);"></div>

        <form id="admin-login-form" novalidate>
          <!-- Username or Email -->
          <div class="form-group">
            <label class="form-label" for="admin-ident">Username or Email</label>
            <input 
              type="text" 
              id="admin-ident" 
              class="form-control" 
              placeholder="e.g. tarek or admin@varsitychaka.com" 
              value="tarek"
              required 
            />
            <div class="form-feedback error" id="admin-ident-error" style="display: none;"></div>
          </div>

          <!-- Password -->
          <div class="form-group">
            <label class="form-label" for="admin-pass">Password</label>
            <input 
              type="password" 
              id="admin-pass" 
              class="form-control" 
              placeholder="Enter admin password" 
              value="tarek12345"
              required 
            />
            <div class="form-feedback error" id="admin-pass-error" style="display: none;"></div>
          </div>

          <button type="submit" id="admin-submit-btn" class="btn btn-primary btn-lg" style="width: 100%; margin-top: 1rem;">
            <span>Sign In to Dashboard</span>
          </button>
        </form>

        <div style="margin-top: 2rem; padding-top: 1.25rem; border-top: 1px solid var(--border-subtle); text-align: center; font-size: 0.85rem;">
          <a href="#/" style="color: var(--text-muted);">&larr; Return to Public Website</a>
        </div>

      </div>
    </div>
  `;
}

export function initAdminLoginEvents() {
  const form = document.getElementById("admin-login-form");
  const alertBox = document.getElementById("admin-login-alert");
  const submitBtn = document.getElementById("admin-submit-btn");

  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (alertBox) alertBox.style.display = "none";
    document.querySelectorAll(".form-feedback.error").forEach((el) => (el.style.display = "none"));

    const ident = document.getElementById("admin-ident").value.trim();
    const pass = document.getElementById("admin-pass").value;

    let hasError = false;
    if (!ident) {
      const err = document.getElementById("admin-ident-error");
      if (err) {
        err.textContent = "Please enter your admin username or email.";
        err.style.display = "block";
      }
      hasError = true;
    }

    if (!pass) {
      const err = document.getElementById("admin-pass-error");
      if (err) {
        err.textContent = "Please enter your password.";
        err.style.display = "block";
      }
      hasError = true;
    }

    if (hasError) return;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Signing In...</span>`;
    }

    try {
      const result = await apiFetch("/api/v1/admin/login", {
        method: "POST",
        skipAuthRedirect: true,
        body: JSON.stringify({
          username_or_email: ident,
          password: pass,
        }),
      });

      if (!result.ok) {
        let msg = "";
        if (result.isNetworkError) {
          msg = "Unable to connect to the backend server (http://127.0.0.1:8000). Please verify it is running.";
        } else if (result.status === 401) {
          msg = result.error || "Authentication failed. Invalid administrator credentials.";
        } else {
          msg = result.error || "Authentication failed. Please check backend status.";
        }
        if (alertBox) {
          alertBox.textContent = msg;
          alertBox.style.display = "block";
        }
      } else {
        setAuth(result.data.access_token, result.data.user);
        window.location.hash = "#/admin/dashboard";
      }
    } catch (err) {
      if (alertBox) {
        alertBox.textContent = "Unable to connect to the backend server. Please verify it is running.";
        alertBox.style.display = "block";
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>Sign In to Dashboard</span>`;
      }
    }
  });
}

