import { getUser, clearAuth, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";

/**
 * Basic Account Page View (Fully Bilingual)
 * Verifies that authentication, JWT tokens, and protected routes operate correctly.
 */
export function renderAccountPage() {
  const user = getUser();

  if (!isAuthenticated()) {
    return `
      <section class="section text-center" style="padding-top: 5rem;">
        <div class="container" style="max-width: 500px;">
          <h2>${t("acc_require_title")}</h2>
          <p style="margin: 1rem 0 1.5rem 0;">${t("acc_require_desc")}</p>
          <a href="#/login" class="btn btn-primary">${t("acc_require_btn")}</a>
        </div>
      </section>
    `;
  }

  return `
    <div class="account-settings-page" style="display: flex; flex-direction: column; gap: 1.75rem; max-width: 960px;">

      <!-- Account Profile Details Card -->
      <div class="card" style="padding: 2rem; border-radius: 1.15rem; background: var(--bg-card); border: 1px solid var(--border-subtle);">
        <h2 style="font-size: 1.15rem; font-weight: 800; color: var(--text-main); margin: 0 0 1.25rem; border-bottom: 1px solid var(--border-subtle); padding-bottom: 0.75rem;">
          ${t("acc_profile_title")}
        </h2>

        <div class="grid grid-2" style="gap: 1.5rem;">
          <!-- Full Name -->
          <div>
            <div style="font-size: 0.75rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 0.25rem;">
              ${t("acc_fullname")}
            </div>
            <div style="font-size: 1rem; font-weight: 700; color: var(--text-main);" id="acc-full-name">
              ${user ? user.full_name : "N/A"}
            </div>
          </div>

          <!-- Email -->
          <div>
            <div style="font-size: 0.75rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 0.25rem;">
              ${t("acc_email")}
            </div>
            <div style="font-size: 1rem; font-weight: 700; color: var(--text-main);" id="acc-email">
              ${user ? user.email : "N/A"}
            </div>
          </div>

          <!-- Username -->
          <div>
            <div style="font-size: 0.75rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 0.25rem;">
              ${t("acc_username")}
            </div>
            <div style="font-size: 1rem; font-weight: 700; color: var(--text-main);" id="acc-username">
              ${user && user.username ? user.username : "N/A"}
            </div>
          </div>

          <!-- University -->
          <div>
            <div style="font-size: 0.75rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 0.25rem;">
              ${t("acc_university")}
            </div>
            <div style="font-size: 1rem; font-weight: 700; color: var(--text-main);">
              Daffodil International University (DIU)
            </div>
          </div>

          <!-- Role -->
          <div>
            <div style="font-size: 0.75rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 0.25rem;">
              ${t("acc_role")}
            </div>
            <div style="display: inline-flex; align-items: center; gap: 0.5rem; margin-top: 0.25rem;">
              <span class="meta-tag" style="font-weight: 600; font-size: 12px;" id="acc-role-badge">
                ${user ? user.role : t("acc_verified_student")}
              </span>
            </div>
          </div>

          <!-- Status -->
          <div>
            <div style="font-size: 0.75rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 0.25rem;">
              ${t("acc_status")}
            </div>
            <div style="display: inline-flex; align-items: center; gap: 0.75rem; margin-top: 0.25rem;">
              <span style="display: inline-flex; align-items: center; gap: 5px; font-size: 13px; font-weight: 600; color: #16A34A;">
                <span class="pulse-dot"></span>
                <span>${user && user.is_active ? t("acc_active") : "Inactive"}</span>
              </span>
              <span style="display: inline-flex; align-items: center; gap: 4px; font-size: 13px; font-weight: 600; color: ${user && (user.is_verified || user.is_email_verified || user.student_id_verified || user.rider_verification_status === 'approved') ? '#16A34A' : '#D97706'};">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                ${user && (user.is_verified || user.is_email_verified || user.student_id_verified || user.rider_verification_status === 'approved') ? t("acc_verified") : "Unverified"}
              </span>
            </div>
          </div>
        </div>

        <div style="margin-top: 1.5rem; padding-top: 1.25rem; border-top: 1px solid var(--border-subtle); display: flex; gap: 0.75rem; flex-wrap: wrap; align-items: center;">
          <a href="#/profile" class="btn btn-primary btn-sm" style="font-size: 0.82rem; ${isRider ? 'background: #f97316; border-color: #f97316;' : ''}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: -2px; margin-right: 4px;"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>${t("dash_edit_profile")}
          </a>
          <button id="acc-toggle-pwd-btn" class="btn btn-outline btn-sm" style="font-size: 0.82rem; display: inline-flex; align-items: center; gap: 6px; cursor: pointer;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="${isRider ? '#f97316' : '#55B4F0'}" stroke-width="2" style="vertical-align: -1px;"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            Change My Password
          </button>
        </div>

        <!-- Collapsible Password Change Section -->
        <div id="acc-pwd-card" style="display: none; margin-top: 1.25rem; padding: 1.25rem 1.5rem; border-radius: 12px; background: var(--bg-subtle); border: 1px solid var(--border-subtle); max-width: 480px;">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${isRider ? '#f97316' : '#55B4F0'}" stroke-width="2"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <h3 style="font-size: 15px; font-weight: 600; color: var(--text-main); margin: 0;">
              ${t("profile_password_title") || "Security & Password"}
            </h3>
          </div>
          <p style="font-size: 12px; color: var(--text-muted); margin: 0 0 14px;">
            ${t("profile_password_sec_desc") || "Manage your account authentication credentials securely"}
          </p>

          <div id="acc-pwd-alert" style="display: none; padding: 8px 12px; border-radius: 8px; margin-bottom: 12px; font-size: 13px; font-weight: 500;"></div>

          <form id="acc-pwd-form" style="display: flex; flex-direction: column; gap: 10px;">
            <div>
              <label style="display: block; font-size: 12px; font-weight: 600; color: var(--text-muted); margin-bottom: 4px;">
                ${t("profile_current_pwd") || "Current Password"}
              </label>
              <input type="password" id="acc-curr-pwd" required autocomplete="current-password" placeholder="Enter current password" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
            </div>

            <div>
              <label style="display: block; font-size: 12px; font-weight: 600; color: var(--text-muted); margin-bottom: 4px;">
                ${t("profile_new_pwd") || "New Password (min 8 chars)"}
              </label>
              <input type="password" id="acc-new-pwd" minlength="8" required autocomplete="new-password" placeholder="Enter new password" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
              <span style="font-size: 11px; color: #94A3B8; margin-top: 3px; display: block;">${t("profile_pwd_hint") || "Must be at least 8 characters long with numbers and letters."}</span>
            </div>

            <div style="display: flex; gap: 8px; margin-top: 4px;">
              <button type="submit" id="acc-change-pwd-submit-btn" class="btn btn-primary btn-sm" style="padding: 8px 16px; border-radius: 8px; font-weight: 600; font-size: 13px; background: ${isRider ? '#f97316' : '#55B4F0'}; border-color: ${isRider ? '#f97316' : '#55B4F0'}; color: #fff; cursor: pointer;">
                ${t("profile_btn_change_pwd") || "Update Password"}
              </button>
              <button type="button" id="acc-cancel-pwd-btn" class="btn btn-outline btn-sm" style="padding: 8px 14px; border-radius: 8px; font-size: 13px;">Cancel</button>
            </div>
          </form>
        </div>
      </div>

    </div>
  `;
}

export function initAccountEvents() {
  const logoutBtn = document.getElementById("acc-logout-btn");

  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      try {
        await fetchWithAuth("/api/v1/auth/logout", { method: "POST" });
      } catch (e) {
        // Continue clearing local state
      }
      clearAuth();
      window.location.hash = "#/login";
    });
  }

  // Change Password Toggle & Submission
  const toggleBtn = document.getElementById("acc-toggle-pwd-btn");
  const pwdCard = document.getElementById("acc-pwd-card");
  const cancelBtn = document.getElementById("acc-cancel-pwd-btn");
  const pwdForm = document.getElementById("acc-pwd-form");
  const alertEl = document.getElementById("acc-pwd-alert");

  const showPwdAlert = (msg, isErr = false) => {
    if (!alertEl) return;
    alertEl.style.display = "block";
    alertEl.style.background = isErr ? "rgba(239, 68, 68, 0.1)" : "rgba(22, 163, 106, 0.1)";
    alertEl.style.color = isErr ? "#EF4444" : "#16A36A";
    alertEl.style.border = `1px solid ${isErr ? "#EF4444" : "#16A36A"}`;
    alertEl.textContent = msg;
  };

  if (toggleBtn && pwdCard) {
    toggleBtn.addEventListener("click", () => {
      const isHidden = pwdCard.style.display === "none";
      pwdCard.style.display = isHidden ? "block" : "none";
      if (isHidden) {
        document.getElementById("acc-curr-pwd")?.focus();
      }
    });
  }

  if (cancelBtn && pwdCard) {
    cancelBtn.addEventListener("click", () => {
      pwdCard.style.display = "none";
      pwdForm?.reset();
      if (alertEl) alertEl.style.display = "none";
    });
  }

  if (pwdForm) {
    pwdForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const currPwd = document.getElementById("acc-curr-pwd")?.value;
      const newPwd = document.getElementById("acc-new-pwd")?.value;
      const submitBtn = document.getElementById("acc-change-pwd-submit-btn");
      const origText = submitBtn ? submitBtn.textContent : (t("profile_btn_change_pwd") || "Update Password");
      if (submitBtn) submitBtn.disabled = true;

      try {
        const res = await fetchWithAuth("/api/v1/users/change-password", {
          method: "POST",
          body: JSON.stringify({ current_password: currPwd, new_password: newPwd }),
        });
        const data = await res.json();
        if (res.ok) {
          showPwdAlert(t("profile_password_changed") || "Password updated successfully!", false);
          pwdForm.reset();
          setTimeout(() => {
            if (pwdCard) pwdCard.style.display = "none";
            if (alertEl) alertEl.style.display = "none";
          }, 2000);
        } else {
          showPwdAlert(data.detail || t("profile_password_failed") || "Failed to change password. Verify your current password.", true);
        }
      } catch (err) {
        showPwdAlert(t("profile_password_failed") || "Failed to change password. Verify your current password.", true);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origText;
        }
      }
    });
  }
}
