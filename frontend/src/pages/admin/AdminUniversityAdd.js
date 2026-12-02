import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { fetchWithAuth } from "../../utils/auth.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { t } from "../../utils/i18n.js";

/**
 * Premium Animated Add University Tenant Modal (Enterprise SaaS Experience)
 * Route: #/admin/universities/add & #/admin/universities/new
 * Features:
 *  - Centered floating modal card (760-820px, max 88vh)
 *  - Blurred translucent backdrop overlay (5-8px blur)
 *  - Smooth entrance animation (scale 0.94 -> 1, translateY 24px -> 0, fade-in)
 *  - Smooth reverse exit animation on Close/Back/Cancel/Backdrop/Escape
 *  - Pinned sticky header & sticky footer with independent scrolling body
 *  - Preserves auto-slug, color sync, domain sanitization, and backend integration
 */
export function renderAdminUniversityAddPage() {
  const pageTitle = t("admin_unis_add_title") || "Add University Tenant";
  const modalSubtitle =
    t("admin_unis_modal_subtitle") || "Configure a new institutional tenant.";

  // Background directory view visible behind the blurred overlay
  const backgroundDashboardHtml = `
    <!-- Background Dashboard University Directory View (Blurred Behind Modal) -->
    <div class="admin-users-filter-toolbar admin-uni-filter-toolbar" style="margin-top: 0; pointer-events: none; opacity: 0.85;" aria-hidden="true">
      <div class="admin-toolbar-total-badge">
        <span style="width: 7px; height: 7px; border-radius: 50%; background: #10b981; display: inline-block;"></span>
        <span>${t("admin_unis_total_count_label") || "Total Universities"}:</span>
        <span style="font-weight: 800; font-size: 0.82rem;">6</span>
      </div>
      <div style="flex: 1 1 200px; max-width: 320px;">
        <input type="text" class="form-control" placeholder="${t("admin_unis_search_placeholder") || "Search universities..."}" disabled style="width: 100%; padding: 0.48rem 0.85rem; font-size: 0.84rem; background: var(--bg-main);" />
      </div>
      <div style="display: flex; gap: 0.5rem;">
        <span class="badge" style="background: var(--bg-subtle); color: var(--text-muted); padding: 0.45rem 0.85rem; font-size: 0.8rem; font-weight: 600; border: 1px solid var(--border-subtle);">${t("admin_unis_filter_all_domains") || "All Domains"}</span>
        <span class="badge" style="background: var(--bg-subtle); color: var(--text-muted); padding: 0.45rem 0.85rem; font-size: 0.8rem; font-weight: 600; border: 1px solid var(--border-subtle);">${t("admin_unis_filter_all_status") || "All Statuses"}</span>
      </div>
    </div>

    <div class="admin-table-container" style="pointer-events: none; opacity: 0.75; min-height: 480px;" aria-hidden="true">
      <table class="admin-table admin-table-responsive" style="width: 100%;">
        <thead>
          <tr>
            <th style="width: 32%;">${t("admin_unis_col_name") || "University & Identity"}</th>
            <th style="width: 18%;">${t("admin_unis_col_slug") || "Slug"}</th>
            <th style="width: 28%;">${t("admin_unis_col_domain") || "Institutional Domain"}</th>
            <th style="width: 12%;">${t("admin_unis_col_status") || "Tenant Status"}</th>
            <th style="width: 10%; text-align: right;">${t("admin_unis_col_actions") || "Actions"}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Daffodil International University</strong></td>
            <td><code>diu</code></td>
            <td><code>@diu.edu.bd</code></td>
            <td><span class="badge badge-active">${t("admin_unis_status_active_desc") ? "Active" : "Active"}</span></td>
            <td style="text-align: right;"><button class="btn btn-sm btn-outline">...</button></td>
          </tr>
          <tr>
            <td><strong>BRAC University</strong></td>
            <td><code>bracu</code></td>
            <td><code>@g.bracu.ac.bd</code></td>
            <td><span class="badge badge-active">Active</span></td>
            <td style="text-align: right;"><button class="btn btn-sm btn-outline">...</button></td>
          </tr>
          <tr>
            <td><strong>North South University</strong></td>
            <td><code>nsu</code></td>
            <td><code>@northsouth.edu</code></td>
            <td><span class="badge badge-active">Active</span></td>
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
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        opacity: 0;
        transition: opacity 0.32s cubic-bezier(0.16, 1, 0.3, 1);
      }

      .vc-modal-overlay.vc-modal-active {
        opacity: 1;
      }

      /* Modal Card Container */
      .vc-modal-dialog {
        width: 100%;
        max-width: 820px;
        max-height: 88vh;
        display: flex;
        flex-direction: column;
        background: var(--bg-card);
        border: 1px solid var(--border-subtle);
        border-radius: 18px;
        box-shadow: 0 25px 60px -15px rgba(0, 0, 0, 0.3), 0 0 0 1px var(--border-subtle);
        overflow: hidden;
        opacity: 0;
        transform: translateY(24px) scale(0.94);
        transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.32s cubic-bezier(0.16, 1, 0.3, 1);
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

      /* Two-Column Responsive Form Grid */
      .vc-modal-grid-2 {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 1.15rem;
      }

      /* Mobile Dialog Optimization */
      @media (max-width: 640px) {
        .vc-modal-overlay {
          padding: 0.5rem;
        }
        .vc-modal-dialog {
          max-height: 94vh;
          border-radius: 14px;
        }
        .vc-modal-header {
          padding: 1rem 1.15rem;
          border-top-left-radius: 14px;
          border-top-right-radius: 14px;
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
        .vc-modal-grid-2 {
          grid-template-columns: 1fr;
          gap: 1rem;
        }
      }
    </style>

    <!-- Modal Backdrop Overlay -->
    <div id="add-uni-modal-backdrop" class="vc-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title-heading">
      <!-- Centered Modal Card -->
      <div id="add-uni-modal-dialog" class="vc-modal-dialog" tabindex="-1">
        
        <!-- 1. Pinned Sticky Modal Header -->
        <header class="vc-modal-header">
          <!-- Left: Title & Subtitle -->
          <div style="min-width: 0;">
            <h2 id="modal-title-heading" style="font-size: 1.12rem; font-weight: 800; color: var(--text-main); margin: 0; letter-spacing: -0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
              ${pageTitle}
            </h2>
            <p style="font-size: 0.76rem; color: var(--text-muted); margin: 0.2rem 0 0 0; line-height: 1.35;">
              ${modalSubtitle}
            </p>
          </div>

          <!-- Right: Action Controls (Refresh, Back, Close X) -->
          <div style="display: flex; align-items: center; gap: 0.45rem; flex-shrink: 0;">
            <!-- Refresh Button (Resets form fields without closing modal) -->
            <button
              id="add-uni-refresh-btn"
              type="button"
              class="btn btn-outline btn-sm admin-refresh-btn"
              style="display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.78rem; font-weight: 600; padding: 0.42rem 0.75rem; border-radius: var(--radius-md); background: var(--bg-card); color: var(--text-main); border: 1px solid var(--border-subtle); box-shadow: var(--shadow-xs); transition: all 0.2s ease; cursor: pointer; white-space: nowrap;"
              title="${t("admin_unis_refresh") || "Refresh"}"
              aria-label="${t("admin_unis_refresh") || "Refresh"}"
            >
              <svg id="add-uni-refresh-svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);">
                <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
              </svg>
              <span id="add-uni-refresh-label">${t("admin_unis_refresh") || "Refresh"}</span>
            </button>

            <!-- Back to Directory Action -->
            <button
              id="modal-back-btn"
              type="button"
              class="btn btn-outline btn-sm"
              style="display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.78rem; font-weight: 600; padding: 0.42rem 0.85rem; border-radius: var(--radius-md); background: var(--bg-card); color: var(--text-main); border: 1px solid var(--border-subtle); box-shadow: var(--shadow-xs); cursor: pointer;"
              title="${t("admin_unis_modal_back_tooltip") || "Back to Universities Directory"}"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              <span>${t("admin_unis_btn_back_short") || "Back"}</span>
            </button>

            <!-- Close Dialog (X) Button -->
            <button
              id="modal-close-x-btn"
              type="button"
              class="admin-topbar-icon-btn"
              style="display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-main); color: var(--text-muted); cursor: pointer; transition: all 0.2s ease;"
              title="${t("admin_unis_modal_close_tooltip") || "Close Dialog"}"
              aria-label="Close"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
        </header>

        <!-- 2. Scrollable Modal Form Body -->
        <main class="vc-modal-body">
          <!-- Multi-Tenant Security Policy Banner -->
          <div
            class="admin-tenant-security-banner"
            style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem; background: var(--bg-main); border: 1px solid var(--border-subtle); border-left: 3px solid var(--primary, #38b6ff); border-radius: var(--radius-md); padding: 0.65rem 0.95rem; margin-bottom: 1.25rem;"
          >
            <div style="display: flex; align-items: center; gap: 0.65rem; min-width: 0; flex: 1;">
              <span style="display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 50%; background: rgba(56, 182, 255, 0.12); color: var(--primary, #38b6ff); flex-shrink: 0;">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                </svg>
              </span>
              <div style="min-width: 0;">
                <div style="font-size: 0.8rem; font-weight: 700; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                  ${t("admin_unis_banner_title") || "Multi-Tenant Domain Isolation & Partitioning"}
                </div>
                <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 0.1rem; line-height: 1.35;">
                  ${t("admin_unis_banner_desc") || "Varsity Chaka enforces strict multi-tenant partitioning. Commuters only discover and fare-share rides with verified peers from their own institution."}
                </div>
              </div>
            </div>
            <span class="badge badge-live" style="font-size: 0.68rem; font-weight: 700; padding: 0.15rem 0.5rem; border-radius: 9999px; letter-spacing: 0.02em; flex-shrink: 0;">
              ${t("admin_unis_banner_badge") || "Zero-Trust Partitioning"}
            </span>
          </div>

          <!-- Server / Client Error Banner -->
          <div
            id="add-uni-error-banner"
            role="alert"
            style="display: none; padding: 0.75rem 1rem; background: var(--danger-bg, #fef2f2); border: 1px solid rgba(239, 68, 68, 0.35); border-left: 4px solid #ef4444; border-radius: var(--radius-md); color: #b91c1c; font-size: 0.82rem; font-weight: 600; margin-bottom: 1.25rem; box-shadow: var(--shadow-xs);"
          >
            <div style="display: flex; align-items: flex-start; gap: 0.6rem;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="flex-shrink: 0; margin-top: 0.1rem;">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <div style="flex: 1;">
                <span id="add-uni-error-text">Failed to onboard university.</span>
              </div>
            </div>
          </div>

          <!-- Success Feedback Container -->
          <div
            id="add-uni-success-box"
            style="display: none; padding: 1.35rem 1.5rem; background: var(--bg-main); border: 1px solid rgba(16, 185, 129, 0.35); border-left: 4px solid #10b981; border-radius: var(--radius-lg); margin-bottom: 1.5rem; box-shadow: var(--shadow-sm);"
          >
            <div style="display: flex; align-items: flex-start; gap: 0.85rem;">
              <span style="display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 50%; background: rgba(16, 185, 129, 0.15); color: #10b981; flex-shrink: 0; margin-top: 0.1rem;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </span>
              <div style="flex: 1; min-width: 0;">
                <h4 style="font-size: 1rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem 0;">
                  ${t("admin_unis_success_title") || "University Tenant & Administrator Successfully Onboarded!"}
                </h4>
                <p id="success-uni-summary" style="font-size: 0.82rem; color: var(--text-muted); margin: 0 0 0.85rem 0; line-height: 1.45;">
                  ${t("admin_unis_success_desc") || "The new institutional tenant partition has been created and the initial administrator account provisioned."}
                </p>

                <!-- Initial Admin Details Card -->
                <div id="success-admin-card" style="margin-bottom: 0.95rem; padding: 0.85rem 1rem; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-md);">
                  <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.45rem;">
                    <div style="display: flex; align-items: center; gap: 0.45rem;">
                      <span style="font-weight: 800; font-size: 0.85rem; color: var(--text-main);" id="success-admin-name">Administrator Name</span>
                      <span class="badge" style="background: rgba(56, 182, 255, 0.12); color: var(--primary, #38b6ff); font-size: 0.68rem; font-weight: 700;">University Admin</span>
                    </div>
                    <span id="success-admin-status-badge" class="badge" style="background: #fef3c7; color: #92400e; font-size: 0.7rem; font-weight: 700;">Pending Activation</span>
                  </div>
                  <div style="font-size: 0.78rem; color: var(--text-muted); font-family: var(--font-mono, monospace);" id="success-admin-email">admin@institution.edu</div>
                </div>

                <!-- Activation Link Box -->
                <div id="success-activation-box" style="margin-bottom: 1rem; padding: 0.85rem 1rem; background: var(--bg-card); border: 1px dashed var(--primary, #38b6ff); border-radius: var(--radius-md);">
                  <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.4rem;">
                    <span style="font-size: 0.75rem; font-weight: 700; color: var(--text-main);">Administrator Activation Link</span>
                    <span style="font-size: 0.7rem; color: var(--text-light);">Valid for 48 Hours</span>
                  </div>
                  <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <input type="text" id="success-activation-input" readonly style="flex: 1; padding: 0.4rem 0.7rem; font-size: 0.78rem; font-family: var(--font-mono, monospace); border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); background: var(--bg-main); color: var(--text-main);" />
                    <button type="button" id="copy-activation-btn" class="btn btn-outline btn-sm" style="font-size: 0.75rem; font-weight: 700; padding: 0.4rem 0.75rem; white-space: nowrap; cursor: pointer;">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                      <span id="copy-btn-text">Copy Link</span>
                    </button>
                    <a id="test-activation-link" href="#" class="btn btn-primary btn-sm" style="font-size: 0.75rem; font-weight: 700; padding: 0.4rem 0.75rem; white-space: nowrap; text-decoration: none;">
                      Open Link &rarr;
                    </a>
                  </div>
                </div>

                <div style="display: flex; flex-wrap: wrap; gap: 0.65rem;">
                  <button id="view-directory-btn" type="button" class="btn btn-primary btn-sm" style="display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.78rem; font-weight: 700; padding: 0.42rem 0.95rem;">
                    <span>${t("admin_unis_view_all") || "View in All Universities Directory"}</span>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
                  </button>
                  <button id="add-another-uni-btn" type="button" class="btn btn-outline btn-sm" style="font-size: 0.78rem; font-weight: 600; padding: 0.42rem 0.85rem;">
                    + ${t("admin_unis_btn_another") || "Add Another University"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Main Input Form -->
          <form id="add-uni-form" novalidate style="display: flex; flex-direction: column; gap: 1.35rem;">
            
            <!-- SECTION A: UNIVERSITY IDENTITY -->
            <fieldset style="border: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.95rem;">
              <div style="display: flex; align-items: center; gap: 0.5rem; padding-bottom: 0.4rem; border-bottom: 1px dashed var(--border-subtle);">
                <span style="display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 50%; background: rgba(56, 182, 255, 0.12); color: var(--primary, #38b6ff); font-size: 0.68rem; font-weight: 800;">A</span>
                <div>
                  <h4 style="font-size: 0.86rem; font-weight: 700; color: var(--text-main); margin: 0;">
                    ${t("admin_unis_sec_identity") || "Section A — University Identity"}
                  </h4>
                  <p style="font-size: 0.7rem; color: var(--text-light); margin: 0.1rem 0 0 0;">
                    ${t("admin_unis_sec_identity_sub") || "Official academic name, system URL slug, and authorized student email domain."}
                  </p>
                </div>
              </div>

              <!-- A.1: University Full Name (Full Width) -->
              <div class="form-group">
                <label for="new-uni-name" style="display: flex; align-items: center; justify-content: space-between; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                  <span>${t("admin_unis_label_name") || "University Full Name"} <span style="color: #ef4444;">*</span></span>
                  <span id="uni-name-feedback" style="font-size: 0.72rem; font-weight: 500; color: var(--text-light);"></span>
                </label>
                <input
                  type="text"
                  id="new-uni-name"
                  class="form-control"
                  placeholder="e.g. Jahangirnagar University"
                  style="width: 100%; padding: 0.52rem 0.85rem; font-size: 0.86rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main); transition: border-color 0.2s ease, box-shadow 0.2s ease;"
                  required
                  autocomplete="off"
                />
                <span style="font-size: 0.72rem; color: var(--text-light); margin-top: 0.25rem; display: block; line-height: 1.35;">
                  ${t("admin_unis_help_name") || "The official English name of the higher education institution."}
                </span>
              </div>

              <!-- A.2 & A.3: Slug Identifier (50%) & Institutional Domain (50%) -->
              <div class="vc-modal-grid-2">
                <!-- Slug Identifier -->
                <div class="form-group">
                  <label for="new-uni-slug" style="display: flex; align-items: center; justify-content: space-between; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                    <span>${t("admin_unis_label_slug") || "Slug Identifier"} <span style="color: #ef4444;">*</span></span>
                    <span id="slug-override-badge" style="font-size: 0.68rem; font-weight: 600; color: var(--text-light); display: none;">Manual Override</span>
                  </label>
                  <input
                    type="text"
                    id="new-uni-slug"
                    class="form-control"
                    placeholder="e.g. ju"
                    style="width: 100%; padding: 0.52rem 0.85rem; font-size: 0.86rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main); font-family: var(--font-mono, monospace); font-weight: 600; transition: border-color 0.2s ease;"
                    required
                    autocomplete="off"
                  />
                  <span style="font-size: 0.72rem; color: var(--text-light); margin-top: 0.25rem; display: block; line-height: 1.35;">
                    ${t("admin_unis_help_slug") || "Unique lowercase code used in URLs and partitions (e.g. diu, bracu)."}
                  </span>
                </div>

                <!-- Institutional Domain -->
                <div class="form-group">
                  <label for="new-uni-domain" style="display: block; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                    ${t("admin_unis_label_domain") || "Institutional Domain"} <span style="color: #ef4444;">*</span>
                  </label>
                  <div style="position: relative; display: flex; align-items: center;">
                    <span style="position: absolute; left: 0.75rem; color: var(--text-light); font-family: monospace; font-weight: 800; font-size: 0.88rem; pointer-events: none; user-select: none;">@</span>
                    <input
                      type="text"
                      id="new-uni-domain"
                      class="form-control"
                      placeholder="juniv.edu"
                      style="width: 100%; padding: 0.52rem 0.85rem 0.52rem 1.85rem; font-size: 0.86rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main); font-family: var(--font-mono, monospace); transition: border-color 0.2s ease;"
                      required
                      autocomplete="off"
                    />
                  </div>
                  <span style="font-size: 0.72rem; color: var(--text-light); margin-top: 0.25rem; display: block; line-height: 1.35;">
                    ${t("admin_unis_help_domain") || "Official campus email suffix. Strict suffix matching is enforced during student registration."}
                  </span>
                </div>
              </div>
            </fieldset>

            <!-- SECTION B: BRANDING & CAMPUS INFORMATION -->
            <fieldset style="border: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.95rem;">
              <div style="display: flex; align-items: center; gap: 0.5rem; padding-bottom: 0.4rem; border-bottom: 1px dashed var(--border-subtle);">
                <span style="display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 50%; background: rgba(56, 182, 255, 0.12); color: var(--primary, #38b6ff); font-size: 0.68rem; font-weight: 800;">B</span>
                <div>
                  <h4 style="font-size: 0.86rem; font-weight: 700; color: var(--text-main); margin: 0;">
                    ${t("admin_unis_sec_branding") || "Section B — Branding & Campus Information"}
                  </h4>
                  <p style="font-size: 0.7rem; color: var(--text-light); margin: 0.1rem 0 0 0;">
                    ${t("admin_unis_sec_branding_sub") || "Brand accent color, primary campus location, and commuter corridor boundaries."}
                  </p>
                </div>
              </div>

              <!-- B.1 & B.2: Brand Accent Color (50%) & Primary Campus City (50%) -->
              <div class="vc-modal-grid-2">
                <!-- Brand Color with Picker & Synchronized Live Badge -->
                <div class="form-group">
                  <label for="new-uni-color" style="display: flex; align-items: center; justify-content: space-between; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                    <span>${t("admin_unis_label_color") || "Brand Accent Color"}</span>
                    <span id="uni-color-hex-label" style="font-size: 0.72rem; font-family: monospace; color: var(--text-muted);">#16a34a</span>
                  </label>
                  <div style="display: flex; align-items: center; gap: 0.55rem;">
                    <input
                      type="color"
                      id="new-uni-color-picker"
                      value="#16a34a"
                      title="Choose institution brand color"
                      aria-label="Brand accent color picker"
                      style="width: 38px; height: 38px; padding: 2px; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); cursor: pointer; background: var(--bg-main); flex-shrink: 0;"
                    />
                    <input
                      type="text"
                      id="new-uni-color"
                      class="form-control"
                      placeholder="#16a34a"
                      value="#16a34a"
                      maxlength="7"
                      style="flex: 1; padding: 0.52rem 0.85rem; font-size: 0.86rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main); font-family: var(--font-mono, monospace); font-weight: 600;"
                    />
                    <!-- Live Color Preview Badge -->
                    <div
                      id="uni-color-preview-badge"
                      style="display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.38rem 0.7rem; border-radius: var(--radius-md); font-size: 0.74rem; font-weight: 700; color: #ffffff; background: #16a34a; white-space: nowrap; transition: background 0.2s ease; box-shadow: var(--shadow-xs); flex-shrink: 0;"
                    >
                      <span style="width: 7px; height: 7px; border-radius: 50%; background: rgba(255, 255, 255, 0.8);"></span>
                      <span id="uni-color-preview-label">Tenant Brand</span>
                    </div>
                  </div>
                  <span style="font-size: 0.72rem; color: var(--text-light); margin-top: 0.25rem; display: block; line-height: 1.35;">
                    ${t("admin_unis_help_color") || "Hex color used for UI highlights, badges, and campus markers."}
                  </span>
                </div>

                <!-- Primary Campus City / Location -->
                <div class="form-group">
                  <label for="new-uni-city" style="display: block; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                    ${t("admin_unis_label_city") || "Primary Campus City / Location"}
                  </label>
                  <input
                    type="text"
                    id="new-uni-city"
                    class="form-control"
                    placeholder="e.g. Savar, Dhaka"
                    style="width: 100%; padding: 0.52rem 0.85rem; font-size: 0.86rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main);"
                  />
                  <span style="font-size: 0.72rem; color: var(--text-light); margin-top: 0.25rem; display: block; line-height: 1.35;">
                    ${t("admin_unis_help_city") || "Geographical center for ride-matching geofence calculations."}
                  </span>
                </div>
              </div>

              <!-- B.3: Campus Corridors & Commuter Boundaries (Full Width) -->
              <div class="form-group">
                <label for="new-uni-corridors" style="display: block; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                  ${t("admin_unis_label_corridors") || "Campus Corridors & Commuter Boundaries"}
                </label>
                <textarea
                  id="new-uni-corridors"
                  class="form-control"
                  rows="3"
                  placeholder="e.g. Mirpur 10 - Gabtoli - Savar Highway, Uttara - Ashulia Bypass corridor routes..."
                  style="width: 100%; padding: 0.52rem 0.85rem; font-size: 0.84rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main); line-height: 1.45; resize: vertical;"
                ></textarea>
                <span style="font-size: 0.72rem; color: var(--text-light); margin-top: 0.25rem; display: block; line-height: 1.35;">
                  ${t("admin_unis_help_corridors") || "Recommended commuter corridors for transit radius and smart matching."}
                </span>
              </div>
            </fieldset>

            <!-- SECTION C: TENANT CONFIGURATION -->
            <fieldset style="border: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.95rem;">
              <div style="display: flex; align-items: center; gap: 0.5rem; padding-bottom: 0.4rem; border-bottom: 1px dashed var(--border-subtle);">
                <span style="display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 50%; background: rgba(56, 182, 255, 0.12); color: var(--primary, #38b6ff); font-size: 0.68rem; font-weight: 800;">C</span>
                <div>
                  <h4 style="font-size: 0.86rem; font-weight: 700; color: var(--text-main); margin: 0;">
                    ${t("admin_unis_sec_config") || "Section C — Tenant Configuration"}
                  </h4>
                  <p style="font-size: 0.7rem; color: var(--text-light); margin: 0.1rem 0 0 0;">
                    ${t("admin_unis_sec_config_sub") || "Partition operational status and commuter onboarding availability."}
                  </p>
                </div>
              </div>

              <!-- C.1: Tenant Status Selector with Clean Explanation -->
              <div class="form-group">
                <label for="new-uni-status" style="display: block; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                  ${t("admin_unis_label_status") || "Tenant Status"}
                </label>
                <select
                  id="new-uni-status"
                  class="form-control"
                  style="width: 100%; padding: 0.52rem 0.85rem; font-size: 0.86rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main); font-weight: 600;"
                >
                  <option value="true" selected>${t("admin_unis_status_active_desc") || "Active: Institutional commuters can register and ride."}</option>
                  <option value="false">${t("admin_unis_status_inactive_desc") || "Inactive: New institutional participation is disabled."}</option>
                </select>
                <span style="font-size: 0.72rem; color: var(--text-light); margin-top: 0.35rem; display: block; line-height: 1.35;">
                  Active partition enables instant student email verification and ride sharing matching upon creation.
                </span>
              </div>
            </fieldset>

            <!-- SECTION D: INITIAL UNIVERSITY ADMINISTRATOR -->
            <fieldset style="border: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.95rem;">
              <div style="display: flex; align-items: center; justify-content: space-between; padding-bottom: 0.4rem; border-bottom: 1px dashed var(--border-subtle);">
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                  <span style="display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 50%; background: rgba(56, 182, 255, 0.12); color: var(--primary, #38b6ff); font-size: 0.68rem; font-weight: 800;">D</span>
                  <div>
                    <h4 style="font-size: 0.86rem; font-weight: 700; color: var(--text-main); margin: 0;">
                      Section D — Initial University Administrator
                    </h4>
                    <p style="font-size: 0.7rem; color: var(--text-light); margin: 0.1rem 0 0 0;">
                      Provision the designated institutional tenant administrator with a secure activation invitation.
                    </p>
                  </div>
                </div>
                <span class="badge" style="background: rgba(16, 185, 129, 0.1); color: #059669; border: 1px solid rgba(16, 185, 129, 0.25); font-weight: 700; font-size: 0.68rem; padding: 0.18rem 0.5rem; border-radius: 9999px;">
                  Tenant Admin
                </span>
              </div>

              <!-- D.1 & D.2: Full Name & Institutional Email -->
              <div class="vc-modal-grid-2">
                <!-- Administrator Full Name -->
                <div class="form-group">
                  <label for="new-uni-admin-name" style="display: flex; align-items: center; justify-content: space-between; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                    <span>Administrator Full Name <span style="color: #ef4444;">*</span></span>
                  </label>
                  <input
                    type="text"
                    id="new-uni-admin-name"
                    class="form-control"
                    placeholder="e.g. Dr. Mohammad Rafiqul Islam"
                    style="width: 100%; padding: 0.52rem 0.85rem; font-size: 0.86rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main);"
                    required
                    autocomplete="off"
                  />
                  <span style="font-size: 0.72rem; color: var(--text-light); margin-top: 0.25rem; display: block; line-height: 1.35;">
                    Designated campus focal person, dean, or transport director.
                  </span>
                </div>

                <!-- Institutional Email -->
                <div class="form-group">
                  <label for="new-uni-admin-email" style="display: flex; align-items: center; justify-content: space-between; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                    <span>Institutional Email <span style="color: #ef4444;">*</span></span>
                    <span id="admin-email-domain-badge" style="font-size: 0.68rem; font-weight: 600; font-family: var(--font-mono, monospace); color: var(--primary, #38b6ff);">Domain: @...</span>
                  </label>
                  <input
                    type="email"
                    id="new-uni-admin-email"
                    class="form-control"
                    placeholder="admin@university.edu.bd"
                    style="width: 100%; padding: 0.52rem 0.85rem; font-size: 0.86rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main); font-family: var(--font-mono, monospace);"
                    required
                    autocomplete="off"
                  />
                  <span id="admin-email-helper" style="font-size: 0.72rem; color: var(--text-light); margin-top: 0.25rem; display: block; line-height: 1.35;">
                    Must strictly match the institutional domain entered above in Section A.
                  </span>
                </div>
              </div>

              <!-- D.3 & D.4: Phone Number & Account Role -->
              <div class="vc-modal-grid-2">
                <!-- Phone Number (Optional) -->
                <div class="form-group">
                  <label for="new-uni-admin-phone" style="display: block; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                    Official Phone Number <span style="font-size: 0.72rem; font-weight: 400; color: var(--text-muted);">(Optional)</span>
                  </label>
                  <input
                    type="tel"
                    id="new-uni-admin-phone"
                    class="form-control"
                    placeholder="e.g. +880 1711 000000"
                    style="width: 100%; padding: 0.52rem 0.85rem; font-size: 0.86rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main);"
                    autocomplete="off"
                  />
                  <span style="font-size: 0.72rem; color: var(--text-light); margin-top: 0.25rem; display: block; line-height: 1.35;">
                    Direct institutional contact line for administrative verifications.
                  </span>
                </div>

                <!-- Account Role (Fixed: University Admin) -->
                <div class="form-group">
                  <label style="display: block; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                    Assigned Account Role
                  </label>
                  <div style="display: flex; align-items: center; gap: 0.6rem; padding: 0.5rem 0.85rem; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-md);">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--primary, #38b6ff); flex-shrink: 0;"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                    <span style="font-weight: 700; font-size: 0.84rem; color: var(--text-main);">University Administrator</span>
                    <span class="badge" style="margin-left: auto; background: rgba(56, 182, 255, 0.1); color: var(--primary, #38b6ff); font-size: 0.68rem; font-weight: 700; padding: 0.12rem 0.45rem; border-radius: 4px;">Role Fixed</span>
                  </div>
                  <span style="font-size: 0.72rem; color: var(--text-light); margin-top: 0.25rem; display: block; line-height: 1.35;">
                    Scoped tenant administrative authority for this university only.
                  </span>
                </div>
              </div>

              <!-- D.5: Activation Method -->
              <div class="form-group">
                <label style="display: block; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.4rem;">
                  Account Activation Method
                </label>
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.75rem;">
                  <label id="opt-method-invite" style="display: flex; align-items: flex-start; gap: 0.6rem; padding: 0.65rem 0.85rem; border: 1.5px solid var(--primary, #38b6ff); background: rgba(56, 182, 255, 0.05); border-radius: var(--radius-md); cursor: pointer; transition: all 0.2s ease;">
                    <input type="radio" name="admin_activation_method" value="email_invite" checked style="margin-top: 0.2rem; cursor: pointer;" />
                    <div>
                      <div style="font-size: 0.82rem; font-weight: 700; color: var(--text-main);">Email Invitation</div>
                      <div style="font-size: 0.72rem; color: var(--text-muted); line-height: 1.3; margin-top: 0.15rem;">Dispatches a secure time-limited invitation token (valid for 48 hours).</div>
                    </div>
                  </label>
                  <label id="opt-method-dev" style="display: flex; align-items: flex-start; gap: 0.6rem; padding: 0.65rem 0.85rem; border: 1px solid var(--border-subtle); background: var(--bg-main); border-radius: var(--radius-md); cursor: pointer; transition: all 0.2s ease;">
                    <input type="radio" name="admin_activation_method" value="dev_link" style="margin-top: 0.2rem; cursor: pointer;" />
                    <div>
                      <div style="font-size: 0.82rem; font-weight: 700; color: var(--text-main);">Direct Activation Link</div>
                      <div style="font-size: 0.72rem; color: var(--text-muted); line-height: 1.3; margin-top: 0.15rem;">Generates an instant copyable activation link for rapid provisioning.</div>
                    </div>
                  </label>
                </div>
              </div>
            </fieldset>
          </form>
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
            ${t("admin_unis_btn_cancel") || t("admin_users_btn_cancel") || "Cancel"}
          </button>

          <!-- Right: Primary CTA Submit -->
          <button
            type="submit"
            form="add-uni-form"
            id="submit-uni-btn"
            class="btn btn-primary btn-sm"
            style="display: inline-flex; align-items: center; gap: 0.45rem; font-weight: 700; padding: 0.5rem 1.35rem; font-size: 0.85rem; border-radius: var(--radius-md); box-shadow: var(--shadow-xs); cursor: pointer;"
          >
            <svg id="submit-uni-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 5v14M5 12h14"></path>
            </svg>
            <span id="submit-uni-label">${t("admin_unis_btn_onboard") || t("admin_unis_btn_create") || "Onboard University"}</span>
          </button>
        </footer>
      </div>
    </div>
  `;

  // Render Admin Layout with the Directory in the Background and the Modal on Top
  return renderAdminLayout("unis-add", backgroundDashboardHtml + modalHtml, pageTitle);
}

export function initAdminUniversityAddEvents() {
  initAdminLayoutEvents();

  const backdrop = document.getElementById("add-uni-modal-backdrop");
  const dialog = document.getElementById("add-uni-modal-dialog");
  const closeXBtn = document.getElementById("modal-close-x-btn");
  const backBtn = document.getElementById("modal-back-btn");
  const cancelBtn = document.getElementById("modal-cancel-btn");
  const viewDirBtn = document.getElementById("view-directory-btn");

  const form = document.getElementById("add-uni-form");
  const errorBanner = document.getElementById("add-uni-error-banner");
  const errorText = document.getElementById("add-uni-error-text");
  const successBox = document.getElementById("add-uni-success-box");
  const successSummary = document.getElementById("success-uni-summary");
  const submitBtn = document.getElementById("submit-uni-btn");
  const submitLabel = document.getElementById("submit-uni-label");
  const submitIcon = document.getElementById("submit-uni-icon");
  const refreshBtn = document.getElementById("add-uni-refresh-btn");
  const refreshSvg = document.getElementById("add-uni-refresh-svg");
  const addAnotherBtn = document.getElementById("add-another-uni-btn");

  const nameInput = document.getElementById("new-uni-name");
  const slugInput = document.getElementById("new-uni-slug");
  const domainInput = document.getElementById("new-uni-domain");
  const colorInput = document.getElementById("new-uni-color");
  const colorPicker = document.getElementById("new-uni-color-picker");
  const colorPreviewBadge = document.getElementById("uni-color-preview-badge");
  const colorHexLabel = document.getElementById("uni-color-hex-label");
  const statusSelect = document.getElementById("new-uni-status");
  const cityInput = document.getElementById("new-uni-city");
  const corridorsInput = document.getElementById("new-uni-corridors");
  const slugOverrideBadge = document.getElementById("slug-override-badge");

  // Section D: Initial Administrator inputs
  const adminNameInput = document.getElementById("new-uni-admin-name");
  const adminEmailInput = document.getElementById("new-uni-admin-email");
  const adminPhoneInput = document.getElementById("new-uni-admin-phone");
  const adminEmailDomainBadge = document.getElementById("admin-email-domain-badge");
  const optMethodInvite = document.getElementById("opt-method-invite");
  const optMethodDev = document.getElementById("opt-method-dev");

  // Success Box dynamic elements
  const successAdminCard = document.getElementById("success-admin-card");
  const successAdminName = document.getElementById("success-admin-name");
  const successAdminEmail = document.getElementById("success-admin-email");
  const successAdminStatusBadge = document.getElementById("success-admin-status-badge");
  const successActivationBox = document.getElementById("success-activation-box");
  const successActivationInput = document.getElementById("success-activation-input");
  const copyActivationBtn = document.getElementById("copy-activation-btn");
  const copyBtnText = document.getElementById("copy-btn-text");
  const testActivationLink = document.getElementById("test-activation-link");

  // Method switcher visual toggle
  const methodRadios = document.querySelectorAll('input[name="admin_activation_method"]');
  methodRadios.forEach((r) => {
    r.addEventListener("change", () => {
      if (r.value === "email_invite") {
        if (optMethodInvite) {
          optMethodInvite.style.border = "1.5px solid var(--primary, #38b6ff)";
          optMethodInvite.style.background = "rgba(56, 182, 255, 0.05)";
        }
        if (optMethodDev) {
          optMethodDev.style.border = "1px solid var(--border-subtle)";
          optMethodDev.style.background = "var(--bg-main)";
        }
      } else {
        if (optMethodDev) {
          optMethodDev.style.border = "1.5px solid var(--primary, #38b6ff)";
          optMethodDev.style.background = "rgba(56, 182, 255, 0.05)";
        }
        if (optMethodInvite) {
          optMethodInvite.style.border = "1px solid var(--border-subtle)";
          optMethodInvite.style.background = "var(--bg-main)";
        }
      }
    });
  });

  // Lock background scroll while modal is active
  document.body.style.overflow = "hidden";

  // Trigger smooth modal opening animation on next frame
  requestAnimationFrame(() => {
    if (backdrop) {
      backdrop.classList.add("vc-modal-active");
      nameInput?.focus();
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
      window.location.hash = "#/admin/universities";
    }, 260);
  }

  // Close handlers
  if (closeXBtn) closeXBtn.addEventListener("click", closeModal);
  if (backBtn) backBtn.addEventListener("click", closeModal);
  if (cancelBtn) cancelBtn.addEventListener("click", closeModal);
  if (viewDirBtn) viewDirBtn.addEventListener("click", closeModal);

  // Click on dark translucent backdrop (outside dialog) closes modal
  if (backdrop) {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) {
        closeModal();
      }
    });
  }

  // Escape key closes modal
  function handleKeyDown(e) {
    if (e.key === "Escape") {
      closeModal();
    }
  }
  window.addEventListener("keydown", handleKeyDown);

  // Clean up global listener if component re-renders
  window.addEventListener(
    "hashchange",
    () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    },
    { once: true }
  );

  // Sync color picker with text input and preview badge
  function updateColor(val) {
    if (!val) return;
    const clean = val.startsWith("#") ? val : `#${val}`;
    if (colorHexLabel) colorHexLabel.textContent = clean.toLowerCase();
    if (colorPreviewBadge) colorPreviewBadge.style.background = clean;
  }

  if (colorPicker && colorInput) {
    colorPicker.addEventListener("input", (e) => {
      const val = e.target.value.toLowerCase();
      colorInput.value = val;
      updateColor(val);
    });
    colorInput.addEventListener("input", (e) => {
      const val = e.target.value.trim();
      if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
        colorPicker.value = val;
        updateColor(val);
      }
    });
  }

  // Automatic slug generation from university name
  let userEditedSlug = false;
  if (slugInput) {
    slugInput.addEventListener("input", () => {
      userEditedSlug = slugInput.value.trim().length > 0;
      if (slugOverrideBadge) {
        slugOverrideBadge.style.display = userEditedSlug ? "inline" : "none";
      }
    });
  }

  function generateSlugFromName(fullName) {
    if (!fullName) return "";
    const clean = fullName.trim();
    const words = clean.split(/\s+/).filter(Boolean);
    if (words.length > 1) {
      // Pick initial characters of words, skipping minor stop words
      const significant = words.filter((w) => !["of", "and", "the", "for", "in", "to"].includes(w.toLowerCase()));
      if (significant.length >= 2) {
        return significant.map((w) => w[0]).join("").toLowerCase().replace(/[^a-z0-9]/g, "");
      }
      return words.map((w) => w[0]).join("").toLowerCase().replace(/[^a-z0-9]/g, "");
    } else if (words.length === 1) {
      return words[0].toLowerCase().replace(/[^a-z0-9]/g, "");
    }
    return "";
  }

  if (nameInput && slugInput) {
    nameInput.addEventListener("input", () => {
      if (!userEditedSlug) {
        const auto = generateSlugFromName(nameInput.value);
        if (auto) slugInput.value = auto;
      }
    });
  }

  // Domain cleanup on blur & live synchronization with Section D
  function syncDomainBadge(val) {
    const cleanD = (val || "").trim().toLowerCase().replace(/^@+/, "");
    if (adminEmailDomainBadge) {
      adminEmailDomainBadge.textContent = cleanD ? `Domain: @${cleanD}` : "Domain: @...";
    }
  }

  if (domainInput) {
    domainInput.addEventListener("input", () => {
      syncDomainBadge(domainInput.value);
    });
    domainInput.addEventListener("blur", () => {
      let val = domainInput.value.trim().toLowerCase();
      val = val.replace(/^@+/, "").replace(/^https?:\/\//, "").replace(/\/.*$/, "");
      domainInput.value = val;
      syncDomainBadge(val);
    });
  }

  // Reset form helper (Does NOT close the modal)
  function resetForm() {
    if (form) form.reset();
    if (colorPicker) colorPicker.value = "#16a34a";
    if (colorInput) colorInput.value = "#16a34a";
    updateColor("#16a34a");
    if (errorBanner) errorBanner.style.display = "none";
    if (successBox) successBox.style.display = "none";
    if (slugOverrideBadge) slugOverrideBadge.style.display = "none";
    if (adminEmailDomainBadge) adminEmailDomainBadge.textContent = "Domain: @...";
    if (optMethodInvite) {
      optMethodInvite.style.border = "1.5px solid var(--primary, #38b6ff)";
      optMethodInvite.style.background = "rgba(56, 182, 255, 0.05)";
    }
    if (optMethodDev) {
      optMethodDev.style.border = "1px solid var(--border-subtle)";
      optMethodDev.style.background = "var(--bg-main)";
    }
    userEditedSlug = false;
  }

  // Refresh button action (Spins icon and resets fields without closing modal)
  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      if (refreshSvg) {
        refreshSvg.style.transform = "rotate(360deg)";
        setTimeout(() => {
          refreshSvg.style.transform = "none";
        }, 600);
      }
      resetForm();
      showAdminToast(t("admin_users_refresh_success") || "Form fields reset successfully.", "info");
      nameInput?.focus();
    });
  }

  // Add Another University action
  if (addAnotherBtn) {
    addAnotherBtn.addEventListener("click", () => {
      resetForm();
      nameInput?.focus();
    });
  }

  // Form Submission
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (errorBanner) errorBanner.style.display = "none";

      const name = nameInput?.value.trim() || "";
      const slug = slugInput?.value.trim().toLowerCase() || "";
      let domain = domainInput?.value.trim().toLowerCase().replace(/^@+/, "") || "";
      const color = colorInput?.value.trim() || "#16a34a";
      const isActive = statusSelect?.value === "true";
      const city = cityInput?.value.trim() || "";
      const corridors = corridorsInput?.value.trim() || "";

      // Section D Initial Administrator inputs
      const adminName = adminNameInput?.value.trim() || "";
      const adminEmail = adminEmailInput?.value.trim().toLowerCase() || "";
      const adminPhone = adminPhoneInput?.value.trim() || "";
      const activationMethod = document.querySelector('input[name="admin_activation_method"]:checked')?.value || "email_invite";

      // Client-Side Field Validations
      if (!name || name.length < 2) {
        showError(t("admin_unis_val_name") || "University full name must be at least 2 characters.");
        nameInput?.focus();
        return;
      }
      if (!slug || slug.length < 2 || !/^[a-z0-9_-]+$/.test(slug)) {
        showError(t("admin_unis_val_slug") || "Slug identifier must contain only lowercase letters, numbers, hyphens, or underscores.");
        slugInput?.focus();
        return;
      }
      if (!domain || domain.length < 3 || !domain.includes(".") || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain)) {
        showError(t("admin_unis_val_domain") || "Please enter a valid domain format (e.g. 'diu.edu.bd' or 'juniv.edu').");
        domainInput?.focus();
        return;
      }
      if (color && !/^#[0-9A-Fa-f]{6}$/.test(color)) {
        showError(t("admin_unis_val_color") || "Please enter a valid 6-character HEX color code (e.g. #16a34a).");
        colorInput?.focus();
        return;
      }

      // Section D Validations
      if (!adminName || adminName.length < 2) {
        showError("Administrator full name is required and must be at least 2 characters.");
        adminNameInput?.focus();
        return;
      }
      if (!adminEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
        showError("Please enter a valid institutional email address for the administrator.");
        adminEmailInput?.focus();
        return;
      }
      // Strict suffix validation against university institutional domain
      if (!adminEmail.endsWith("@" + domain) && !adminEmail.endsWith("." + domain)) {
        showError(`Administrator institutional email must match university domain '@${domain}'.`);
        adminEmailInput?.focus();
        return;
      }

      // Set Loading State & Prevent Duplicate Submissions
      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = t("admin_unis_btn_onboarding") || "Onboarding...";
      if (submitIcon) {
        submitIcon.innerHTML = `<circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" fill="none" stroke-dasharray="31.4" stroke-dashoffset="10"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite"/></circle>`;
      }

      try {
        const payload = {
          name,
          slug,
          email_domain: domain,
          primary_color: color,
          is_active: isActive,
          initial_admin: {
            admin_full_name: adminName,
            admin_email: adminEmail,
            admin_phone: adminPhone || null,
            activation_method: activationMethod,
          },
        };

        const res = await fetchWithAuth("/api/v1/admin/universities", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (res.ok) {
          const created = await res.json();
          if (successBox) successBox.style.display = "block";
          if (successSummary) {
            successSummary.innerHTML = `<strong>${escapeHtml(created.name)}</strong> (Slug: <code>${escapeHtml(created.slug)}</code>, Domain: <code>@${escapeHtml(created.email_domain)}</code>) ${t("admin_unis_success_desc") || "is now an active institutional partition in Varsity Chaka."}`;
          }

          if (successAdminName) successAdminName.textContent = created.initial_admin_name || adminName;
          if (successAdminEmail) successAdminEmail.textContent = created.initial_admin_email || adminEmail;
          if (successAdminStatusBadge) {
            successAdminStatusBadge.textContent = created.initial_admin_status === "active" ? "Active" : "Pending Activation";
            successAdminStatusBadge.style.background = created.initial_admin_status === "active" ? "#d1fae5" : "#fef3c7";
            successAdminStatusBadge.style.color = created.initial_admin_status === "active" ? "#065f46" : "#92400e";
          }

          if (created.activation_url) {
            const fullUrl = `${window.location.origin}${window.location.pathname}${created.activation_url}`;
            if (successActivationBox) successActivationBox.style.display = "block";
            if (successActivationInput) successActivationInput.value = fullUrl;
            if (testActivationLink) {
              testActivationLink.href = created.activation_url;
            }
            if (copyActivationBtn) {
              copyActivationBtn.onclick = () => {
                navigator.clipboard.writeText(fullUrl).then(() => {
                  if (copyBtnText) copyBtnText.textContent = "Copied!";
                  showAdminToast("Activation link copied to clipboard!", "success");
                  setTimeout(() => {
                    if (copyBtnText) copyBtnText.textContent = "Copy Link";
                  }, 3000);
                }).catch(() => {
                  if (successActivationInput) {
                    successActivationInput.select();
                    document.execCommand("copy");
                    if (copyBtnText) copyBtnText.textContent = "Copied!";
                    showAdminToast("Activation link copied to clipboard!", "success");
                    setTimeout(() => {
                      if (copyBtnText) copyBtnText.textContent = "Copy Link";
                    }, 3000);
                  }
                });
              };
            }
          } else if (successActivationBox) {
            successActivationBox.style.display = "none";
          }

          showAdminToast(`University '${created.name}' onboarded successfully!`, "success");
          if (form) form.reset();
          const modalBody = document.querySelector(".vc-modal-body");
          if (modalBody) modalBody.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          const errData = await res.json().catch(() => ({}));
          const msg =
            errData.detail ||
            errData.message ||
            (errData.error && errData.error.message) ||
            "Failed to onboard university.";
          showError(msg);
        }
      } catch (err) {
        showError(err.message || "Network error. Please ensure the backend server is reachable.");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = t("admin_unis_btn_onboard") || t("admin_unis_btn_create") || "Onboard University";
        if (submitIcon) {
          submitIcon.innerHTML = `<path d="M12 5v14M5 12h14"></path>`;
        }
      }
    });
  }

  function showError(msg) {
    if (errorBanner && errorText) {
      errorText.textContent = msg;
      errorBanner.style.display = "block";
      errorBanner.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    showAdminToast(msg, "error");
  }
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
