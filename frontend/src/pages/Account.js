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
    <section class="section" style="padding-top: 3.5rem; padding-bottom: 5rem;">
      <div class="container" style="max-width: 780px;">
        
        <!-- Header Banner -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <div style="display: inline-flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
              <span class="badge badge-primary">${t("acc_badge")}</span>
              <span class="badge badge-live">${t("acc_badge_route")}</span>
            </div>
            <h1 style="font-size: 2.1rem; margin-bottom: 0.25rem;" id="acc-welcome-name">
              ${t("acc_welcome")} ${user ? user.full_name : t("nav_student_commuter")}
            </h1>
            <p style="font-size: 0.95rem;">${t("acc_status_desc")}</p>
          </div>

          <div>
            <button id="acc-logout-btn" class="btn btn-outline btn-sm">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              <span>${t("acc_logout")}</span>
            </button>
          </div>
        </div>

        <!-- Account Profile Details Card -->
        <div class="card" style="padding: 2.5rem; box-shadow: var(--shadow-lg); margin-bottom: 2rem;">
          <h2 style="font-size: 1.35rem; margin-bottom: 1.5rem; border-bottom: 1px solid var(--border-subtle); padding-bottom: 0.75rem;">
            ${t("acc_profile_title")}
          </h2>

          <div class="grid grid-2" style="gap: 1.75rem;">
            <!-- Full Name -->
            <div>
              <div style="font-size: 0.82rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 0.35rem;">
                ${t("acc_fullname")}
              </div>
              <div style="font-size: 1.05rem; font-weight: 600; color: var(--text-main);" id="acc-full-name">
                ${user ? user.full_name : "N/A"}
              </div>
            </div>

            <!-- Email -->
            <div>
              <div style="font-size: 0.82rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 0.35rem;">
                ${t("acc_email")}
              </div>
              <div style="font-size: 1.05rem; font-weight: 600; color: var(--text-main);" id="acc-email">
                ${user ? user.email : "N/A"}
              </div>
            </div>

            <!-- Username -->
            <div>
              <div style="font-size: 0.82rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 0.35rem;">
                ${t("acc_username")}
              </div>
              <div style="font-size: 1.05rem; font-weight: 600; color: var(--text-main);" id="acc-username">
                ${user && user.username ? user.username : "N/A"}
              </div>
            </div>

            <!-- University -->
            <div>
              <div style="font-size: 0.82rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 0.35rem;">
                ${t("acc_university")}
              </div>
              <div style="font-size: 1.05rem; font-weight: 600; color: var(--text-main);">
                Daffodil International University (DIU)
              </div>
            </div>

            <!-- Role -->
            <div>
              <div style="font-size: 0.82rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 0.35rem;">
                ${t("acc_role")}
              </div>
              <div style="display: inline-flex; align-items: center; gap: 0.5rem; margin-top: 0.25rem;">
                <span class="badge badge-primary" id="acc-role-badge">
                  ${user ? user.role : t("acc_verified_student")}
                </span>
              </div>
            </div>

            <!-- Status -->
            <div>
              <div style="font-size: 0.82rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 0.35rem;">
                ${t("acc_status")}
              </div>
              <div style="display: inline-flex; align-items: center; gap: 0.5rem; margin-top: 0.25rem;">
                <span class="badge badge-live">
                  <span class="pulse-dot"></span>
                  <span>${user && user.is_active ? t("acc_active") : "Inactive"}</span>
                </span>
                <span class="badge" style="background-color: var(--primary-light); color: var(--primary);">
                  ${user && user.is_verified ? t("acc_verified") : "Unverified"}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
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
