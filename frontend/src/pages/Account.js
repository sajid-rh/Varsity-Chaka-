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
      
      <!-- Header Banner -->
      <div class="card" style="padding: 1.75rem 2rem; border-radius: 1.15rem; background: var(--bg-card); border: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1.25rem;">
        <div>
          <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
            <span class="meta-tag">
              ${t("acc_badge")}
            </span>
            <span class="meta-tag">
              ${t("acc_badge_route")}
            </span>
          </div>
          <h1 style="font-size: 1.65rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;" id="acc-welcome-name">
            ${t("acc_welcome")}, <span style="color: #10b981;">${user ? user.full_name : t("nav_student_commuter")}</span>
          </h1>
          <p style="color: var(--text-light); font-size: 0.85rem; margin: 0;">${t("acc_status_desc")}</p>
        </div>

        <div>
          <button id="acc-logout-btn" class="btn btn-outline btn-sm" style="display: inline-flex; align-items: center; gap: 0.45rem; padding: 0.55rem 1rem; color: #ef4444; border-color: rgba(239, 68, 68, 0.3);">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
            <span>${t("acc_logout")}</span>
          </button>
        </div>
      </div>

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

        <div style="margin-top: 1.5rem; padding-top: 1.25rem; border-top: 1px solid var(--border-subtle); display: flex; gap: 0.75rem;">
          <a href="#/profile" class="btn btn-primary btn-sm" style="font-size: 0.82rem;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: -2px; margin-right: 4px;"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>${t("dash_edit_profile")}
          </a>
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
}
