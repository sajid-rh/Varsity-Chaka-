import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { fetchWithAuth } from "../../utils/auth.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { t } from "../../utils/i18n.js";
import { modernConfirm } from "../../utils/modalDialog.js";

let cachedUniversities = [];

/**
 * Premium Animated Add User Account Floating Modal (Enterprise SaaS Experience)
 * Route: #/admin/users/add
 * Matches the visual design system and interaction pattern of Add University Modal.
 *
 * Features:
 *  - Centered floating modal card (max 850px, max 760px / 88vh)
 *  - Blurred translucent backdrop overlay (6px blur, subtle dark tint)
 *  - Smooth entrance animation (scale 0.94 -> 1, translateY 24px -> 0, fade-in)
 *  - Smooth reverse exit animation on Close/Back/Cancel/Backdrop/Escape
 *  - Pinned sticky header & sticky footer with independent scrolling body
 *  - Preserves identity, institutional parameters, capabilities, password generator, and API integration
 */
export function renderAdminUserAddPage() {
  const modalTitle = t("admin_users_add_modal_title") || t("admin_users_add_page_title") || "Add New User Account";
  const modalSubtitle =
    t("admin_users_add_modal_subtitle") ||
    t("admin_users_add_page_subtitle") ||
    "Register a verified institutional commuter or platform administrator.";

  // Background directory view visible behind the blurred overlay
  const backgroundDashboardHtml = `
    <!-- Background User Directory Dashboard (Blurred Behind Modal) -->
    <div class="admin-users-filter-toolbar" style="margin-top: 0; pointer-events: none; opacity: 0.85;" aria-hidden="true">
      <div class="admin-toolbar-total-badge">
        <span style="width: 7px; height: 7px; border-radius: 50%; background: #10b981; display: inline-block;"></span>
        <span>${t("admin_users_total_count_label") || "Total Users"}:</span>
        <span style="font-weight: 800; font-size: 0.82rem;">12</span>
      </div>
      <div style="flex: 1 1 200px; max-width: 320px;">
        <input type="text" class="form-control" placeholder="${t("admin_users_search_placeholder") || "Search users..."}" disabled style="width: 100%; padding: 0.48rem 0.85rem; font-size: 0.84rem; background: var(--bg-main);" />
      </div>
      <div style="display: flex; gap: 0.5rem;">
        <span class="badge" style="background: var(--bg-subtle); color: var(--text-muted); padding: 0.45rem 0.85rem; font-size: 0.8rem; font-weight: 600; border: 1px solid var(--border-subtle);">${t("admin_users_filter_all_roles") || "All Roles"}</span>
        <span class="badge" style="background: var(--bg-subtle); color: var(--text-muted); padding: 0.45rem 0.85rem; font-size: 0.8rem; font-weight: 600; border: 1px solid var(--border-subtle);">${t("admin_users_filter_all_status") || "All Statuses"}</span>
      </div>
    </div>

    <div class="admin-table-container" style="pointer-events: none; opacity: 0.75; min-height: 480px;" aria-hidden="true">
      <table class="admin-table admin-table-responsive" style="width: 100%;">
        <thead>
          <tr>
            <th style="width: 28%;">${t("admin_users_col_name") || "User & Identity"}</th>
            <th style="width: 22%;">${t("admin_users_col_university") || "Institution"}</th>
            <th style="width: 16%;">${t("admin_users_col_role") || "System Role"}</th>
            <th style="width: 14%;">${t("admin_users_col_status") || "Account Status"}</th>
            <th style="width: 10%;">${t("admin_users_col_verified") || "Verified"}</th>
            <th style="width: 10%; text-align: right;">${t("admin_users_col_actions") || "Actions"}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Tanvir Ahmed</strong><br><small style="color: var(--text-muted);">tanvir.student@diu.edu.bd</small></td>
            <td><code>Daffodil Intl University</code></td>
            <td><span class="badge" style="background: rgba(56, 182, 255, 0.1); color: var(--primary);">STUDENT</span></td>
            <td><span class="badge badge-active">Active</span></td>
            <td><span style="color: #10b981; font-weight: 700;">Yes</span></td>
            <td style="text-align: right;"><button class="btn btn-sm btn-outline">...</button></td>
          </tr>
          <tr>
            <td><strong>Sadia Rahman</strong><br><small style="color: var(--text-muted);">sadia.rider@g.bracu.ac.bd</small></td>
            <td><code>BRAC University</code></td>
            <td><span class="badge" style="background: rgba(59, 130, 246, 0.1); color: #3b82f6;">RIDER</span></td>
            <td><span class="badge badge-active">Active</span></td>
            <td><span style="color: #10b981; font-weight: 700;">Yes</span></td>
            <td style="text-align: right;"><button class="btn btn-sm btn-outline">...</button></td>
          </tr>
          <tr>
            <td><strong>Platform Admin</strong><br><small style="color: var(--text-muted);">admin@varsitychaka.ac.bd</small></td>
            <td><code>System Wide</code></td>
            <td><span class="badge" style="background: rgba(239, 68, 68, 0.1); color: #ef4444;">ADMIN</span></td>
            <td><span class="badge badge-active">Active</span></td>
            <td><span style="color: #10b981; font-weight: 700;">Yes</span></td>
            <td style="text-align: right;"><button class="btn btn-sm btn-outline">...</button></td>
          </tr>
        </tbody>
      </table>
    </div>
  `;

  // Premium Centered Modal Container with Scoped Styles and Keyframe Animations
  const modalHtml = `
    <style>
      /* Modal Backdrop with Gaussian Blur & Soft Dark Tint */
      .vc-modal-overlay {
        position: fixed;
        inset: 0;
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1.25rem;
        background: rgba(15, 23, 42, 0.58);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        opacity: 0;
        transition: opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      }

      .vc-modal-overlay.vc-modal-active {
        opacity: 1;
      }

      /* Modal Card Container */
      .vc-modal-dialog {
        width: 100%;
        max-width: min(850px, calc(100vw - 48px));
        max-height: min(760px, calc(100vh - 80px));
        display: flex;
        flex-direction: column;
        background: var(--bg-card);
        border: 1px solid var(--border-subtle);
        border-radius: 18px;
        box-shadow: 0 25px 60px -15px rgba(0, 0, 0, 0.3), 0 0 0 1px var(--border-subtle);
        overflow: hidden;
        opacity: 0;
        transform: translateY(24px) scale(0.94);
        transition: transform 0.32s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      }

      .vc-modal-overlay.vc-modal-active .vc-modal-dialog {
        opacity: 1;
        transform: translateY(0) scale(1);
      }

      /* Closing Animation State */
      .vc-modal-overlay.vc-modal-closing {
        opacity: 0;
        transition: opacity 0.25s ease-in;
      }

      .vc-modal-overlay.vc-modal-closing .vc-modal-dialog {
        opacity: 0;
        transform: translateY(20px) scale(0.94);
        transition: transform 0.25s ease-in, opacity 0.25s ease-in;
      }

      /* Modal Header (Pinned Sticky Top) */
      .vc-modal-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1.15rem 1.65rem;
        background: var(--bg-card);
        border-bottom: 1px solid var(--border-subtle);
        border-top-left-radius: 18px;
        border-top-right-radius: 18px;
        flex-shrink: 0;
        gap: 0.75rem;
      }

      /* Modal Body (Independent Scrollable Area) */
      .vc-modal-body {
        flex: 1 1 auto;
        overflow-y: auto;
        padding: 1.5rem 1.75rem;
        -webkit-overflow-scrolling: touch;
      }

      /* Modal Footer (Pinned Sticky Bottom) */
      .vc-modal-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1rem 1.65rem;
        background: var(--bg-card);
        border-top: 1px solid var(--border-subtle);
        border-bottom-left-radius: 18px;
        border-bottom-right-radius: 18px;
        flex-shrink: 0;
        gap: 0.75rem;
      }

      /* Responsive Dimensions */
      @media (max-width: 900px) {
        .vc-modal-dialog {
          max-width: calc(100vw - 40px);
          max-height: calc(100vh - 48px);
        }
      }

      @media (max-width: 640px) {
        .vc-modal-overlay {
          padding: 0.5rem;
        }
        .vc-modal-dialog {
          max-width: calc(100vw - 20px);
          max-height: calc(100dvh - 24px);
          border-radius: 14px;
        }
        .vc-modal-header {
          padding: 1rem 1.15rem;
          border-top-left-radius: 14px;
          border-top-right-radius: 14px;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        .vc-modal-body {
          padding: 1.15rem;
        }
        .vc-modal-footer {
          padding: 0.85rem 1.15rem;
          flex-direction: column-reverse;
          border-bottom-left-radius: 14px;
          border-bottom-right-radius: 14px;
        }
        .vc-modal-footer > * {
          width: 100%;
          justify-content: center;
          text-align: center;
        }
        .vc-form-grid-2 {
          grid-template-columns: 1fr !important;
          gap: 1rem !important;
        }
      }
    </style>

    <!-- Modal Backdrop Overlay -->
    <div id="add-user-modal-backdrop" class="vc-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-user-title-heading">
      <!-- Centered Modal Card -->
      <div id="add-user-modal-dialog" class="vc-modal-dialog" tabindex="-1">

        <!-- 1. Pinned Sticky Modal Header -->
        <header class="vc-modal-header">
          <!-- Left: User Icon + Title & Subtitle -->
          <div style="display: flex; align-items: center; gap: 0.65rem; min-width: 0;">
            <span style="display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 50%; background: rgba(56, 182, 255, 0.12); color: var(--primary, #38b6ff); font-size: 0.8rem; font-weight: 800; flex-shrink: 0;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </span>
            <div style="min-width: 0;">
              <h2 id="modal-user-title-heading" style="font-size: 1.08rem; font-weight: 800; color: var(--text-main); margin: 0; letter-spacing: -0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                ${modalTitle}
              </h2>
              <p style="font-size: 0.74rem; color: var(--text-muted); margin: 0.15rem 0 0 0; line-height: 1.35; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                ${modalSubtitle}
              </p>
            </div>
          </div>

          <!-- Right: Action Controls (Refresh, Return to All Users, Close X) -->
          <div style="display: flex; align-items: center; gap: 0.45rem; flex-shrink: 0;">
            <!-- Refresh Button -->
            <button
              id="add-user-refresh-btn"
              type="button"
              class="btn btn-outline btn-sm admin-refresh-btn"
              style="display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.78rem; font-weight: 600; padding: 0.42rem 0.75rem; border-radius: var(--radius-md); background: var(--bg-card); color: var(--text-main); border: 1px solid var(--border-subtle); box-shadow: var(--shadow-xs); transition: all 0.2s ease; cursor: pointer; white-space: nowrap;"
              title="${t("admin_users_refresh") || "Refresh"}"
              aria-label="${t("admin_users_refresh") || "Refresh"}"
            >
              <svg id="add-user-refresh-svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);">
                <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
              </svg>
              <span id="add-user-refresh-label">${t("admin_users_refresh") || "Refresh"}</span>
            </button>

            <!-- Return to All Users Button -->
            <button
              id="modal-back-btn"
              type="button"
              class="btn btn-outline btn-sm"
              style="display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.78rem; font-weight: 600; padding: 0.42rem 0.85rem; border-radius: var(--radius-md); background: var(--bg-card); color: var(--text-main); border: 1px solid var(--border-subtle); box-shadow: var(--shadow-xs); cursor: pointer; white-space: nowrap;"
              title="${t("admin_users_add_btn_return") || "Return to All Users"}"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              <span>${t("admin_users_add_btn_return") || "Return to All Users"}</span>
            </button>

            <!-- Close (X) Icon Button -->
            <button
              id="modal-close-x-btn"
              type="button"
              class="btn btn-outline btn-sm"
              style="display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; padding: 0; border-radius: var(--radius-md); background: var(--bg-card); color: var(--text-muted); border: 1px solid var(--border-subtle); box-shadow: var(--shadow-xs); cursor: pointer; transition: all 0.2s ease;"
              title="Close (Esc)"
              aria-label="Close"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
        </header>

        <!-- 2. Independent Scrollable Modal Body -->
        <main class="vc-modal-body">
          <!-- Security Policy Assurance Banner -->
          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem; background: var(--bg-subtle); border: 1px solid var(--border-subtle); border-left: 4px solid var(--primary); border-radius: var(--radius-md); padding: 0.75rem 1.15rem; margin-bottom: 1.25rem; box-shadow: var(--shadow-xs);">
            <div style="display: flex; align-items: center; gap: 0.65rem;">
              <span style="display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; border-radius: 50%; background: rgba(56, 182, 255, 0.12); color: var(--primary); flex-shrink: 0;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                </svg>
              </span>
              <div>
                <div style="font-size: 0.82rem; font-weight: 700; color: var(--text-main);">Institutional Security Standard Enforced</div>
                <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 0.05rem;">
                  Institutional domain verification, Bcrypt password hashing, and real-time immutable audit trail generation are automatically applied.
                </div>
              </div>
            </div>
            <span class="badge badge-live" style="font-size: 0.7rem; padding: 0.2rem 0.5rem;">
              Enterprise Security Active
            </span>
          </div>

          <!-- Error Banner (Client & Server Validation) -->
          <div id="add-user-error-banner" style="display: none; padding: 0.85rem 1.15rem; background: #fef2f2; border: 1px solid #fecaca; border-left: 4px solid #ef4444; border-radius: var(--radius-md); color: #b91c1c; font-size: 0.82rem; font-weight: 600; margin-bottom: 1.25rem;">
            <div style="display: flex; align-items: center; gap: 0.6rem;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="flex-shrink: 0;">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <span id="add-user-error-text">Failed to create user.</span>
            </div>
          </div>

          <!-- Success Feedback Container -->
          <div id="add-user-success-box" style="display: none; padding: 1.35rem; background: var(--bg-card); border: 1px solid rgba(16, 185, 129, 0.3); border-left: 5px solid #10b981; border-radius: var(--radius-lg); margin-bottom: 1.5rem; box-shadow: var(--shadow-sm);">
            <div style="display: flex; align-items: flex-start; gap: 0.85rem;">
              <span style="display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 50%; background: rgba(16, 185, 129, 0.15); color: #10b981; flex-shrink: 0; margin-top: 0.1rem;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </span>
              <div style="flex: 1;">
                <h4 style="font-size: 1rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.3rem 0;">User Account Successfully Created!</h4>
                <p id="success-user-summary" style="font-size: 0.82rem; color: var(--text-muted); margin: 0 0 0.85rem 0; line-height: 1.45;">
                  The new account has been persisted in the database and is now live.
                </p>
                <div style="display: flex; flex-wrap: wrap; gap: 0.65rem;">
                  <button id="view-users-dir-btn" type="button" class="btn btn-primary btn-sm" style="display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.8rem; font-weight: 700; cursor: pointer;">
                    <span>View in All Users Directory</span>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
                  </button>
                  <button id="add-another-user-btn" type="button" class="btn btn-outline btn-sm" style="font-size: 0.8rem; font-weight: 600; cursor: pointer;">
                    + ${t("admin_users_add_btn_another") || "Add Another User"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Main User Registration Form Card -->
          <div id="add-user-form-card">
            <form id="dedicated-add-user-form" novalidate style="display: flex; flex-direction: column; gap: 1.5rem;">
              
              <!-- SECTION 1: IDENTITY & CREDENTIALS -->
              <fieldset style="border: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 1rem;">
                <div style="display: flex; align-items: center; gap: 0.5rem; padding-bottom: 0.45rem; border-bottom: 1px solid var(--border-subtle);">
                  <span style="display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(56, 182, 255, 0.12); color: var(--primary, #38b6ff); font-size: 0.7rem; font-weight: 800;">1</span>
                  <div>
                    <h3 style="font-size: 0.88rem; font-weight: 700; color: var(--text-main); margin: 0; text-transform: uppercase; letter-spacing: 0.03em;">
                      ${t("admin_users_add_sec_identity") || "Section 1 — Identity & Credentials"}
                    </h3>
                    <p style="font-size: 0.72rem; color: var(--text-light); margin: 0.1rem 0 0 0;">
                      Institutional commuter name, official email address, and authentication credentials.
                    </p>
                  </div>
                </div>

                <div class="vc-form-grid-2" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.15rem;">
                  <!-- Full Name -->
                  <div class="form-group">
                    <label for="new-fullname" style="display: block; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                      ${t("admin_users_add_fullname_label") || "Full Name"} <span style="color: #ef4444;">*</span>
                    </label>
                    <input
                      type="text"
                      id="new-fullname"
                      class="form-control"
                      placeholder="e.g. Tanvir Ahmed"
                      style="font-size: 0.86rem; width: 100%; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.52rem 0.85rem; background: var(--bg-main); color: var(--text-main);"
                      required
                    />
                    <span style="font-size: 0.72rem; color: var(--text-light); display: block; margin-top: 0.25rem;">
                      Official name as listed in campus academic registry.
                    </span>
                  </div>

                  <!-- Institutional Email -->
                  <div class="form-group">
                    <label for="new-email" style="display: block; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                      ${t("admin_users_add_email_label") || "Institutional Email"} <span style="color: #ef4444;">*</span>
                    </label>
                    <input
                      type="email"
                      id="new-email"
                      class="form-control"
                      placeholder="e.g. tanvir.student@diu.edu.bd"
                      style="font-size: 0.86rem; width: 100%; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.52rem 0.85rem; background: var(--bg-main); color: var(--text-main);"
                      required
                    />
                    <span style="font-size: 0.72rem; color: var(--text-light); display: block; margin-top: 0.25rem;">
                      Must belong to an authorized partner university tenant.
                    </span>
                  </div>
                </div>

                <!-- Password Row with Generator & Reveal -->
                <div class="form-group">
                  <label for="new-password" style="display: block; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                    ${t("admin_users_add_password_label") || "Password / Temporary Password"} <span style="color: #ef4444;">*</span>
                  </label>
                  <div style="display: flex; gap: 0.5rem; align-items: center; max-width: 580px;">
                    <div style="position: relative; flex: 1;">
                      <input
                        type="password"
                        id="new-password"
                        class="form-control"
                        placeholder="Minimum 6 characters"
                        style="font-size: 0.86rem; width: 100%; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.52rem 2.4rem 0.52rem 0.85rem; background: var(--bg-main); color: var(--text-main);"
                        required
                      />
                      <button
                        type="button"
                        id="toggle-password-visibility"
                        title="Toggle Password Visibility"
                        style="position: absolute; right: 0.6rem; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: var(--text-muted); display: inline-flex; align-items: center; padding: 0.2rem;"
                      >
                        <svg id="eye-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                          <circle cx="12" cy="12" r="3"></circle>
                        </svg>
                      </button>
                    </div>
                    <button
                      type="button"
                      id="generate-password-btn"
                      class="btn btn-outline btn-sm"
                      style="display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.78rem; font-weight: 600; padding: 0.5rem 0.85rem; white-space: nowrap; flex-shrink: 0; background: var(--bg-card); cursor: pointer;"
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="2" y="2" width="20" height="20" rx="5"></rect>
                        <circle cx="8" cy="8" r="1.5"></circle>
                        <circle cx="16" cy="16" r="1.5"></circle>
                        <circle cx="12" cy="12" r="1.5"></circle>
                      </svg>
                      <span>Generate Random</span>
                    </button>
                  </div>
                  <span style="font-size: 0.72rem; color: var(--text-light); display: block; margin-top: 0.25rem;">
                    Secured with one-way Bcrypt hashing. User can update password after first login.
                  </span>
                </div>
              </fieldset>

              <!-- SECTION 2: INSTITUTIONAL PARAMETERS -->
              <fieldset style="border: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 1rem;">
                <div style="display: flex; align-items: center; gap: 0.5rem; padding-bottom: 0.45rem; border-bottom: 1px solid var(--border-subtle);">
                  <span style="display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(56, 182, 255, 0.12); color: var(--primary, #38b6ff); font-size: 0.7rem; font-weight: 800;">2</span>
                  <div>
                    <h3 style="font-size: 0.88rem; font-weight: 700; color: var(--text-main); margin: 0; text-transform: uppercase; letter-spacing: 0.03em;">
                      ${t("admin_users_add_sec_institutional") || "Section 2 — Institutional Parameters"}
                    </h3>
                    <p style="font-size: 0.72rem; color: var(--text-light); margin: 0.1rem 0 0 0;">
                      Partner university allocation, system role authorization, and optional academic identifier.
                    </p>
                  </div>
                </div>

                <div class="vc-form-grid-2" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.15rem;">
                  <!-- University Select -->
                  <div class="form-group">
                    <label for="new-university" style="display: block; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                      ${t("admin_users_add_uni_label") || "University / Institution"} <span style="color: #ef4444;">*</span>
                    </label>
                    <select
                      id="new-university"
                      class="form-control"
                      style="font-size: 0.86rem; width: 100%; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.52rem 0.85rem; background: var(--bg-main); color: var(--text-main); font-weight: 600;"
                      required
                    >
                      <option value="">Loading partner universities...</option>
                    </select>
                  </div>

                  <!-- Role Select -->
                  <div class="form-group">
                    <label for="new-role" style="display: block; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                      ${t("admin_users_add_role_label") || "User Role"} <span style="color: #ef4444;">*</span>
                    </label>
                    <select
                      id="new-role"
                      class="form-control"
                      style="font-size: 0.86rem; width: 100%; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.52rem 0.85rem; background: var(--bg-main); color: var(--text-main); font-weight: 600;"
                      required
                    >
                      <option value="student">Student (Commuter)</option>
                      <option value="passenger">Passenger Only</option>
                      <option value="rider">Registered Rider</option>
                      <option value="university_admin">University Admin</option>
                      <option value="admin">Platform Administrator</option>
                    </select>
                  </div>

                  <!-- Student ID -->
                  <div class="form-group">
                    <label for="new-studentid" style="display: block; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                      ${t("admin_users_add_studentid_label") || "Student ID (Optional)"}
                    </label>
                    <input
                      type="text"
                      id="new-studentid"
                      class="form-control"
                      placeholder="e.g. 221-15-7890"
                      style="font-size: 0.86rem; width: 100%; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.52rem 0.85rem; background: var(--bg-main); color: var(--text-main);"
                    />
                  </div>
                </div>
              </fieldset>

              <!-- SECTION 3: CAPABILITIES & ACCOUNT STATUS -->
              <fieldset style="border: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 1rem;">
                <div style="display: flex; align-items: center; gap: 0.5rem; padding-bottom: 0.45rem; border-bottom: 1px solid var(--border-subtle);">
                  <span style="display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(56, 182, 255, 0.12); color: var(--primary, #38b6ff); font-size: 0.7rem; font-weight: 800;">3</span>
                  <div>
                    <h3 style="font-size: 0.88rem; font-weight: 700; color: var(--text-main); margin: 0; text-transform: uppercase; letter-spacing: 0.03em;">
                      ${t("admin_users_add_sec_capabilities") || "Section 3 — Capabilities & Account Status"}
                    </h3>
                    <p style="font-size: 0.72rem; color: var(--text-light); margin: 0.1rem 0 0 0;">
                      Account login status, motorcycle driving eligibility, and institutional email verification override.
                    </p>
                  </div>
                </div>

                <div class="vc-form-grid-2" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.15rem;">
                  <!-- Account Status -->
                  <div class="form-group">
                    <label for="new-status" style="display: block; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                      ${t("admin_users_add_status_label") || "Account Status"}
                    </label>
                    <select
                      id="new-status"
                      class="form-control"
                      style="font-size: 0.86rem; width: 100%; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.52rem 0.85rem; background: var(--bg-main); color: var(--text-main); font-weight: 600;"
                    >
                      <option value="true">Active (Can log in & commute)</option>
                      <option value="false">Suspended (Access restricted)</option>
                    </select>
                  </div>

                  <!-- Rider Checkbox Box -->
                  <div style="display: flex; flex-direction: column; justify-content: center; background: var(--bg-subtle); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.75rem 0.95rem;">
                    <div style="display: flex; align-items: center; gap: 0.65rem;">
                      <input
                        type="checkbox"
                        id="new-isrider"
                        style="width: 16px; height: 16px; cursor: pointer; accent-color: var(--primary);"
                      />
                      <label for="new-isrider" style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); cursor: pointer; margin: 0;">
                        ${t("admin_users_add_rider_label") || "Enable Rider Eligibility"}
                      </label>
                    </div>
                    <span style="font-size: 0.7rem; color: var(--text-light); margin-top: 0.2rem; padding-left: 1.65rem; line-height: 1.3;">
                      Grants permission to register motorcycle and offer campus rides.
                    </span>
                  </div>

                  <!-- Email Verified Checkbox Box -->
                  <div style="display: flex; flex-direction: column; justify-content: center; background: var(--bg-subtle); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.75rem 0.95rem;">
                    <div style="display: flex; align-items: center; gap: 0.65rem;">
                      <input
                        type="checkbox"
                        id="new-isemailverified"
                        checked
                        style="width: 16px; height: 16px; cursor: pointer; accent-color: var(--primary);"
                      />
                      <label for="new-isemailverified" style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); cursor: pointer; margin: 0;">
                        ${t("admin_users_add_verified_label") || "Mark Email Verified"}
                      </label>
                    </div>
                    <span style="font-size: 0.7rem; color: var(--text-light); margin-top: 0.2rem; padding-left: 1.65rem; line-height: 1.3;">
                      Waives institutional email OTP verification requirement for this account.
                    </span>
                  </div>
                </div>
              </fieldset>

            </form>
          </div>
        </main>

        <!-- 3. Pinned Sticky Modal Footer -->
        <footer class="vc-modal-footer">
          <!-- Left: Cancel Button -->
          <button
            id="modal-cancel-btn"
            type="button"
            class="btn btn-outline btn-sm"
            style="font-weight: 600; padding: 0.48rem 1.15rem; font-size: 0.84rem; border-radius: var(--radius-md); color: var(--text-main); background: var(--bg-card); border: 1px solid var(--border-subtle); cursor: pointer;"
          >
            ${t("admin_users_add_cancel") || "Cancel"}
          </button>

          <!-- Right: Primary CTA Submit with ONE Plus Icon -->
          <button
            type="submit"
            form="dedicated-add-user-form"
            id="new-user-submit-btn"
            class="btn btn-primary btn-sm"
            style="display: inline-flex; align-items: center; gap: 0.45rem; font-weight: 700; padding: 0.5rem 1.35rem; font-size: 0.85rem; border-radius: var(--radius-md); box-shadow: var(--shadow-xs); cursor: pointer;"
          >
            <svg id="submit-user-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 5v14M5 12h14"></path>
            </svg>
            <span id="submit-btn-text">${t("admin_users_add_submit") || "Create Account"}</span>
          </button>
        </footer>

      </div>
    </div>
  `;

  // Render Admin Layout with the User Directory in the Background and the Modal on Top
  return renderAdminLayout("users-add", backgroundDashboardHtml + modalHtml, modalTitle);
}

/**
 * Event Handlers for Animated Floating Add User Modal
 */
export async function initAdminUserAddEvents() {
  initAdminLayoutEvents();

  const backdrop = document.getElementById("add-user-modal-backdrop");
  const dialog = document.getElementById("add-user-modal-dialog");
  const closeXBtn = document.getElementById("modal-close-x-btn");
  const backBtn = document.getElementById("modal-back-btn");
  const cancelBtn = document.getElementById("modal-cancel-btn");
  const viewDirBtn = document.getElementById("view-users-dir-btn");

  const form = document.getElementById("dedicated-add-user-form");
  const uniSelect = document.getElementById("new-university");
  const roleSelect = document.getElementById("new-role");
  const riderCheckbox = document.getElementById("new-isrider");
  const passwordInput = document.getElementById("new-password");
  const generateBtn = document.getElementById("generate-password-btn");
  const toggleVisibilityBtn = document.getElementById("toggle-password-visibility");
  const eyeIcon = document.getElementById("eye-icon");
  const errorBanner = document.getElementById("add-user-error-banner");
  const errorText = document.getElementById("add-user-error-text");
  const successBox = document.getElementById("add-user-success-box");
  const successSummary = document.getElementById("success-user-summary");
  const addAnotherBtn = document.getElementById("add-another-user-btn");
  const submitBtn = document.getElementById("new-user-submit-btn");
  const submitLabel = document.getElementById("submit-btn-text");
  const submitIcon = document.getElementById("submit-user-icon");
  const refreshBtn = document.getElementById("add-user-refresh-btn");
  const refreshSvg = document.getElementById("add-user-refresh-svg");

  // Lock background scroll while modal is active
  document.body.style.overflow = "hidden";

  // Trigger smooth modal opening animation on next frame
  requestAnimationFrame(() => {
    if (backdrop) {
      backdrop.classList.add("vc-modal-active");
      const fullNameInput = document.getElementById("new-fullname");
      fullNameInput?.focus();
    }
  });

  // Modal Closing Controller with smooth reverse animation
  let isClosing = false;
  function closeModal() {
    if (isClosing) return;
    isClosing = true;

    // Restore background scrolling
    document.body.style.overflow = "";

    if (backdrop) {
      backdrop.classList.remove("vc-modal-active");
      backdrop.classList.add("vc-modal-closing");
    }

    // Wait for 260ms animation before route transition
    setTimeout(() => {
      window.location.hash = "#/admin/users";
    }, 260);
  }

  // Safe close: prompts confirmation if user has unsaved input
  function isFormDirty() {
    const fullName = document.getElementById("new-fullname")?.value.trim();
    const email = document.getElementById("new-email")?.value.trim();
    const password = document.getElementById("new-password")?.value.trim();
    return Boolean(fullName || email || password);
  }

  async function safeClose() {
    if (isFormDirty()) {
      if (!await modernConfirm("You have unsaved changes. Discard and return to User Directory?", "Discard Changes")) {
        return;
      }
    }
    closeModal();
  }

  // Close handlers
  if (closeXBtn) closeXBtn.addEventListener("click", safeClose);
  if (backBtn) backBtn.addEventListener("click", safeClose);
  if (cancelBtn) cancelBtn.addEventListener("click", safeClose);
  if (viewDirBtn) viewDirBtn.addEventListener("click", closeModal);

  // Click on dark translucent backdrop (outside dialog) closes modal
  if (backdrop) {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) {
        safeClose();
      }
    });
  }

  // Escape key closes modal
  function handleKeyDown(e) {
    if (e.key === "Escape") {
      safeClose();
    }
  }
  window.addEventListener("keydown", handleKeyDown);

  // Clean up global listeners on navigation
  window.addEventListener(
    "hashchange",
    () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    },
    { once: true }
  );

  const showError = (msg) => {
    if (errorBanner && errorText) {
      errorText.textContent = msg;
      errorBanner.style.display = "block";
      errorBanner.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    showAdminToast(msg, "error");
  };

  const clearError = () => {
    if (errorBanner) {
      errorBanner.style.display = "none";
    }
  };

  // 1. Fetch & Populate Universities
  const loadUniversities = async () => {
    try {
      const res = await fetchWithAuth("/api/v1/admin/universities");
      if (res.ok) {
        cachedUniversities = await res.json();
      }
    } catch (e) {
      // fallback
    }

    if (uniSelect) {
      if (Array.isArray(cachedUniversities) && cachedUniversities.length > 0) {
        uniSelect.innerHTML = `
          <option value="">-- Select Partner University --</option>
          ${cachedUniversities
            .map((u) => `<option value="${u.id}">${u.name} (${u.slug.toUpperCase()})</option>`)
            .join("")}
        `;
      } else {
        uniSelect.innerHTML = `
          <option value="">-- Select Partner University --</option>
          <option value="1">Daffodil International University (DIU)</option>
          <option value="2">BRAC University (BRACU)</option>
          <option value="3">North South University (NSU)</option>
          <option value="4">American International University-Bangladesh (AIUB)</option>
          <option value="5">Independent University, Bangladesh (IUB)</option>
          <option value="6">University of Dhaka (DU)</option>
        `;
      }
    }
  };

  await loadUniversities();

  // Refresh Button Listener
  if (refreshBtn) {
    refreshBtn.addEventListener("click", async () => {
      if (refreshSvg) {
        refreshSvg.style.transform = "rotate(360deg)";
        setTimeout(() => {
          if (refreshSvg) refreshSvg.style.transform = "none";
        }, 600);
      }
      refreshBtn.disabled = true;
      refreshBtn.style.opacity = "0.7";
      try {
        await loadUniversities();
        clearError();
        showAdminToast(t("admin_users_refresh_success") || "Page refreshed successfully.", "info");
      } catch (_) {
      } finally {
        refreshBtn.disabled = false;
        refreshBtn.style.opacity = "1";
      }
    });
  }

  // 2. Role change listener: automatically check rider if role is rider
  if (roleSelect && riderCheckbox) {
    roleSelect.addEventListener("change", () => {
      if (roleSelect.value === "rider") {
        riderCheckbox.checked = true;
      }
    });
  }

  // 3. Password Generator
  if (generateBtn && passwordInput) {
    generateBtn.addEventListener("click", () => {
      const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%";
      let pwd = "Varsity#";
      for (let i = 0; i < 4; i++) {
        pwd += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      passwordInput.value = pwd;
      passwordInput.type = "text";
      if (eyeIcon) {
        eyeIcon.innerHTML = `
          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
          <line x1="1" y1="1" x2="23" y2="23"></line>
        `;
      }
      clearError();
    });
  }

  // 4. Password Visibility Toggle
  if (toggleVisibilityBtn && passwordInput) {
    toggleVisibilityBtn.addEventListener("click", () => {
      if (passwordInput.type === "password") {
        passwordInput.type = "text";
        if (eyeIcon) {
          eyeIcon.innerHTML = `
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
            <line x1="1" y1="1" x2="23" y2="23"></line>
          `;
        }
      } else {
        passwordInput.type = "password";
        if (eyeIcon) {
          eyeIcon.innerHTML = `
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
            <circle cx="12" cy="12" r="3"></circle>
          `;
        }
      }
    });
  }

  // 5. Add Another User Button
  if (addAnotherBtn) {
    addAnotherBtn.addEventListener("click", () => {
      if (form) form.reset();
      clearError();
      if (successBox) successBox.style.display = "none";
      const formCard = document.getElementById("add-user-form-card");
      if (formCard) formCard.style.display = "block";
      const fullNameInput = document.getElementById("new-fullname");
      if (fullNameInput) fullNameInput.focus();
    });
  }

  // 6. Form Submission & Validation
  let isSubmitting = false;
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (isSubmitting) return;
      clearError();

      const fullName = document.getElementById("new-fullname")?.value.trim();
      const email = document.getElementById("new-email")?.value.trim();
      const password = document.getElementById("new-password")?.value;
      const universityId = document.getElementById("new-university")?.value;
      const role = document.getElementById("new-role")?.value || "student";
      const studentId = document.getElementById("new-studentid")?.value.trim();
      const isRider = document.getElementById("new-isrider")?.checked || false;
      const isActive = document.getElementById("new-status")?.value === "true";
      const isEmailVerified = document.getElementById("new-isemailverified")?.checked || false;

      // Validation
      if (!fullName || fullName.length < 2) {
        showError("Please enter a valid full name (minimum 2 characters).");
        return;
      }

      if (!email || !email.includes("@") || !email.includes(".")) {
        showError("Please enter a valid institutional email address.");
        return;
      }

      if (!password || password.length < 6) {
        showError("Password must be at least 6 characters long.");
        return;
      }

      if (!universityId) {
        showError("Please select a partner university.");
        return;
      }

      isSubmitting = true;
      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = "Saving Account...";
      if (submitIcon) {
        submitIcon.innerHTML = `
          <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" fill="none" stroke-dasharray="31.4" stroke-dashoffset="10" style="animation: spin 0.6s linear infinite; transform-origin: center;"></circle>
        `;
      }

      try {
        const payload = {
          full_name: fullName,
          email: email,
          password: password,
          university_id: parseInt(universityId, 10),
          role: role,
          student_id: studentId || null,
          is_rider: isRider,
          is_active: isActive,
          is_email_verified: isEmailVerified,
        };

        const res = await fetchWithAuth("/api/v1/admin/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (res.ok) {
          const newUser = await res.json();
          showAdminToast(t("admin_users_add_success") || "User account created successfully.", "success");

          // Display Success Box
          if (successBox) {
            successBox.style.display = "block";
            successBox.scrollIntoView({ behavior: "smooth", block: "start" });
          }
          if (successSummary) {
            const uniName = newUser.university?.name || "Selected Partner University";
            successSummary.innerHTML = `
              <strong>${newUser.full_name}</strong> (<code>${newUser.email}</code>) has been successfully registered under <strong>${uniName}</strong> with role <code>${newUser.role.toUpperCase()}</code> (Status: <span style="color: ${newUser.is_active ? '#10b981' : '#dc2626'}; font-weight: 700;">${newUser.is_active ? 'Active' : 'Suspended'}</span>, Rider: <span style="font-weight: 700;">${newUser.is_rider ? 'Yes' : 'No'}</span>).
            `;
          }

          form.reset();
        } else {
          const err = await res.json().catch(() => ({}));
          const errMsg = err.detail || (err.error && err.error.message) || "Failed to create user account. Please check your inputs.";
          showError(errMsg);
        }
      } catch (err) {
        showError(err.message || "Network error communicating with backend server.");
      } finally {
        isSubmitting = false;
        if (submitBtn) submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = t("admin_users_add_submit") || "Create Account";
        if (submitIcon) {
          submitIcon.innerHTML = `<path d="M12 5v14M5 12h14"></path>`;
        }
      }
    });
  }

  // Live Language Switcher Sync
  const onLanguageChange = () => {
    const appEl = document.getElementById("app");
    if (appEl && window.location.hash.toLowerCase().startsWith("#/admin/users/add")) {
      appEl.innerHTML = renderAdminUserAddPage();
      initAdminUserAddEvents();
    }
  };
  window.addEventListener("languageChanged", onLanguageChange);
}
