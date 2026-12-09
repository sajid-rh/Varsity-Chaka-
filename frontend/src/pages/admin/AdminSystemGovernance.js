import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { getUser, setAuth, fetchWithAuth } from "../../utils/auth.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { checkBackendHealth } from "../../utils/api.js";
import { setCachedBranding, updateDomBranding, DEFAULT_BRANDING } from "../../utils/branding.js";
import {
  renderPageHeader,
  renderFilterBar,
  renderStatusBadge,
  renderSummaryCards,
  renderEmptyState,
} from "../../components/AdminUI.js";

/**
 * Enterprise System Governance, Administration, Health & Configuration Views
 * Handles Area 17 (Audit Logs), Area 19 (Settings), Area 20 (Admins & RBAC), Area 21 (Health), and Area 22 (Configuration)
 */

// AREA 17: AUDIT & ACTIVITY LOGS
export function renderAdminAuditLogsPage(subpage = "system") {
  const activeSidebarTab =
    subpage === "admins"
      ? "audit-admins"
      : subpage === "users"
        ? "audit-users"
        : subpage === "security"
          ? "audit-security"
          : subpage === "system-events" || subpage === "system"
            ? "audit-events"
            : "audit-system";

  const title =
    subpage === "admins"
      ? "Administrator Activity Log"
      : subpage === "users"
        ? "User Account Events Log"
        : subpage === "security"
          ? "Security & Access Interceptions"
          : subpage === "system-events" || subpage === "system"
            ? "System Engine Logs"
            : "Audit & Activity Logs";

  const user = getUser();
  const currentAdmin = user ? user.username || user.full_name : "tarek";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Immutable audit trail of security checkpoints, administrative actions, and campus authentications.",
    breadcrumbs: [
      { label: "Audit Logs", href: "#/admin/audit-logs" },
      { label: title },
    ],
  });

  const filterBarHtml = renderFilterBar({
    tabs: [
      { id: "all", label: "All Activity", href: "#/admin/audit-logs" },
      { id: "admins", label: "Admin Logs", href: "#/admin/audit-logs/admins" },
      { id: "users", label: "User Logs", href: "#/admin/audit-logs/users" },
      { id: "security", label: "Security Events", href: "#/admin/audit-logs/security" },
      { id: "system", label: "System Events", href: "#/admin/audit-logs/system" },
    ],
    activeTab: subpage,
    searchId: "audit-search-input",
    searchPlaceholder: "Search logs by actor or event...",
  });

  const content = `
    ${headerHtml}
    ${filterBarHtml}

    <div class="admin-table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Timestamp</th>
            <th>Category</th>
            <th>Actor</th>
            <th>Event Action</th>
            <th>Target Scope</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody id="audit-table-tbody">
          <tr data-category="admins">
            <td style="font-size: 0.82rem; color: var(--text-light);">Just Now</td>
            <td><span class="badge badge-accent">ADMIN</span></td>
            <td><strong>@${currentAdmin}</strong></td>
            <td>Admin session verified via Bearer JWT</td>
            <td><code>#/admin/audit-logs</code></td>
            <td><span class="badge badge-live">SUCCESS</span></td>
          </tr>
          <tr data-category="users">
            <td style="font-size: 0.82rem; color: var(--text-light);">Today, 10:15 AM</td>
            <td><span class="badge badge-primary">USER</span></td>
            <td><strong>Student Peer</strong></td>
            <td>Institutional OTP validation passed</td>
            <td><code>@diu.edu.bd</code></td>
            <td><span class="badge badge-live">SUCCESS</span></td>
          </tr>
          <tr data-category="security">
            <td style="font-size: 0.82rem; color: var(--text-light);">Today, 09:40 AM</td>
            <td><span class="badge" style="background: #fef3c7; color: #b45309;">SECURITY</span></td>
            <td><strong>Route Guard</strong></td>
            <td>Unauthorized endpoint access blocked</td>
            <td><code>/api/v1/admin/*</code></td>
            <td><span class="badge" style="background:#fee2e2; color:#b91c1c;">BLOCKED</span></td>
          </tr>
          <tr data-category="system">
            <td style="font-size: 0.82rem; color: var(--text-light);">Yesterday, 02:10 PM</td>
            <td><span class="badge" style="background: var(--bg-subtle); color: var(--text-muted);">SYSTEM</span></td>
            <td><strong>Alembic DB</strong></td>
            <td>Migration 0003_add_username_column active</td>
            <td>SQLite DB Engine</td>
            <td><span class="badge badge-live">APPLIED</span></td>
          </tr>
        </tbody>
      </table>
    </div>
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

// AREA 19: SYSTEM SETTINGS
export function renderAdminSettingsPage(subpage = "general") {
  const activeSidebarTab =
    subpage === "platform"
      ? "settings-platform"
      : subpage === "auth"
        ? "settings-auth"
        : subpage === "university"
          ? "settings-uni"
          : subpage === "ride"
            ? "settings-ride"
            : subpage === "security"
              ? "settings-security"
              : "settings-general";

  const title =
    subpage === "platform"
      ? "Platform Configuration Parameters"
      : subpage === "auth"
        ? "Authentication & Domain Constraints"
        : subpage === "university"
          ? "Institutional Multi-Tenant Policies"
          : subpage === "ride"
            ? "Campus Ride & Mobility Parameters"
            : subpage === "security"
              ? "Security & Cryptographic Settings"
              : "Platform System Settings";

  const currentAdmin = getUser() || {};
  const adminInitials = (currentAdmin.full_name || currentAdmin.username || "TA")
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const topBarHtml = `
    <div class="admin-users-filter-toolbar" style="margin-top: 0; margin-bottom: 1.25rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;">
      <div style="display: flex; align-items: center; gap: 0.75rem;">
        <button
          id="settings-toolbar-back-btn"
          class="admin-toolbar-back-btn"
          title="Go Back"
          aria-label="Go Back"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
        </button>
        <div>
          <h3 style="font-size: 1.25rem; font-weight: 700; margin: 0; color: var(--text-main, #0f172a); letter-spacing: -0.01em;">${title}</h3>
          <p style="font-size: 0.84rem; color: var(--text-muted, #64748b); margin: 0.15rem 0 0 0;">
            Manage system parameters, Super Admin account security, and global platform branding.
          </p>
        </div>
      </div>
    </div>
  `;

  const content = `
    <style>
      .sa-settings-stack {
        display: flex;
        flex-direction: column;
        gap: 1.25rem;
      }
      .sa-settings-card {
        background: var(--bg-card, #ffffff);
        border: 1px solid var(--border-subtle, #e2e8f0);
        border-radius: 14px;
        padding: 1.5rem;
        box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
      }
      .sa-settings-card-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 1rem;
        padding-bottom: 1rem;
        margin-bottom: 1.25rem;
        border-bottom: 1px solid var(--border-subtle, #e2e8f0);
        flex-wrap: wrap;
      }
      .sa-settings-badge {
        display: inline-flex;
        align-items: center;
        padding: 0.25rem 0.65rem;
        border-radius: 9999px;
        font-size: 0.72rem;
        font-weight: 600;
        background: var(--bg-subtle, #f8fafc);
        color: var(--text-muted, #475569);
        border: 1px solid var(--border-subtle, #cbd5e1);
      }
      .sa-policy-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 0.85rem;
      }
      .sa-policy-tile {
        background: var(--bg-subtle, #f8fafc);
        border: 1px solid var(--border-subtle, #e2e8f0);
        border-radius: 10px;
        padding: 0.85rem 1rem;
      }
      .sa-policy-k {
        font-size: 0.72rem;
        font-weight: 600;
        color: var(--text-muted, #64748b);
      }
      .sa-policy-v {
        font-size: 0.9rem;
        font-weight: 600;
        color: var(--text-main, #0f172a);
        margin-top: 0.25rem;
      }
      .sa-split-layout {
        display: grid;
        grid-template-columns: 230px 1fr;
        gap: 1.5rem;
        align-items: start;
      }
      .sa-branding-split {
        display: grid;
        grid-template-columns: 310px 1fr;
        gap: 1.5rem;
        align-items: start;
      }
      .sa-drop-tile {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.75rem;
        background: var(--bg-subtle, #f8fafc);
        padding: 1.15rem;
        border-radius: 12px;
        border: 1px dashed var(--border-subtle, #cbd5e1);
      }
      .sa-two-col {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1rem;
      }
      .sa-field-group {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
      }
      .sa-field-label {
        font-size: 0.8rem;
        font-weight: 600;
        color: var(--text-main, #0f172a);
      }
      .sa-field-input {
        width: 100%;
        height: 40px;
        padding: 0 0.75rem;
        font-size: 0.85rem;
        color: var(--text-main, #0f172a);
        background: var(--bg-subtle, #f8fafc);
        border: 1px solid var(--border-subtle, #cbd5e1);
        border-radius: 8px;
        outline: none;
        box-sizing: border-box;
        transition: border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
      }
      .sa-field-input:focus {
        background: var(--bg-card, #ffffff);
        border-color: #0284c7;
        box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.14);
      }
      .sa-btn-primary {
        height: 40px;
        padding: 0 1.15rem;
        border: none;
        border-radius: 8px;
        background: #0284c7;
        color: #ffffff;
        font-size: 0.84rem;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        transition: background-color 0.15s ease;
      }
      .sa-btn-primary:hover {
        background: #0369a1;
      }
      .sa-btn-secondary {
        height: 40px;
        padding: 0 1rem;
        border-radius: 8px;
        background: var(--bg-card, #ffffff);
        color: var(--text-main, #0f172a);
        border: 1px solid var(--border-subtle, #cbd5e1);
        font-size: 0.84rem;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .sa-btn-secondary:hover {
        background: var(--bg-subtle, #f8fafc);
      }
      @media (max-width: 960px) {
        .sa-policy-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .sa-split-layout, .sa-branding-split { grid-template-columns: 1fr; }
      }
      @media (max-width: 640px) {
        .sa-policy-grid, .sa-two-col { grid-template-columns: 1fr; }
      }
    </style>

    ${topBarHtml}

    <div class="sa-settings-stack">
      <!-- 1. SYSTEM CONFIGURATION -->
      <div class="sa-settings-card">
        <div class="sa-settings-card-header">
          <div>
            <h4 style="font-size: 1rem; font-weight: 700; margin: 0; color: var(--text-main, #0f172a);">System Configuration</h4>
            <p style="font-size: 0.78rem; color: var(--text-muted, #64748b); margin: 0.2rem 0 0 0;">Platform-wide runtime policies and governance safeguards.</p>
          </div>
          <span class="sa-settings-badge">Runtime Policy</span>
        </div>
        <div class="sa-policy-grid">
          <div class="sa-policy-tile">
            <div class="sa-policy-k">Application Name</div>
            <div class="sa-policy-v">Varsity Chaka</div>
          </div>
          <div class="sa-policy-tile">
            <div class="sa-policy-k">Initial Tenant</div>
            <div class="sa-policy-v">Daffodil International University (DIU)</div>
          </div>
          <div class="sa-policy-tile">
            <div class="sa-policy-k">Domain Lock Policy</div>
            <div class="sa-policy-v">Strictly Enforced</div>
          </div>
          <div class="sa-policy-tile">
            <div class="sa-policy-k">Password Cryptography</div>
            <div class="sa-policy-v">BCrypt Work Factor 12</div>
          </div>
          <div class="sa-policy-tile">
            <div class="sa-policy-k">Motorcycle Seat Limit</div>
            <div class="sa-policy-v">1 Passenger Maximum</div>
          </div>
          <div class="sa-policy-tile">
            <div class="sa-policy-k">Commercial Taxi Mode</div>
            <div class="sa-policy-v">Disabled (Cost-Sharing Only)</div>
          </div>
        </div>
      </div>

      <!-- 2. SUPER ADMIN ACCOUNT, PROFILE PHOTO & CREDENTIALS -->
      <div class="sa-settings-card" id="super-admin-account-card">
        <div class="sa-settings-card-header">
          <div>
            <h4 style="font-size: 1rem; font-weight: 700; margin: 0; color: var(--text-main, #0f172a);">Super Admin Account &amp; Credentials</h4>
            <p style="font-size: 0.78rem; color: var(--text-muted, #64748b); margin: 0.2rem 0 0 0;">Update your profile photo, display name, login username, and password.</p>
          </div>
          <span class="sa-settings-badge">Account Security</span>
        </div>

        <div class="sa-split-layout">
          <div class="sa-drop-tile">
            <span style="font-size: 0.74rem; font-weight: 600; color: var(--text-muted, #64748b);">Profile Photo</span>
            <div id="settings-profile-avatar-box" style="width: 84px; height: 84px; border-radius: 50%; overflow: hidden; display: flex; align-items: center; justify-content: center; background: #0284c7; color: #ffffff; font-weight: 700; font-size: 1.35rem; border: 2px solid var(--border-subtle, #cbd5e1);">
              ${currentAdmin.profile_photo ? `<img id="settings-profile-preview-img" src="${currentAdmin.profile_photo}" alt="Admin Profile" style="width: 100%; height: 100%; object-fit: cover;" />` : `<span id="settings-profile-initials">${adminInitials}</span>`}
            </div>
            <label class="sa-btn-secondary" style="height: 34px; font-size: 0.78rem; padding: 0 0.85rem; width: 100%; box-sizing: border-box;">
              <span>Upload Photo</span>
              <input type="file" id="settings-profile-file-input" accept="image/png,image/jpeg,image/webp,image/svg+xml" style="display: none;" />
            </label>
          </div>

          <div style="display: flex; flex-direction: column; gap: 1rem;">
            <div class="sa-two-col">
              <div class="sa-field-group">
                <label for="settings-admin-fullname" class="sa-field-label">Full Name</label>
                <input type="text" id="settings-admin-fullname" autocomplete="off" class="sa-field-input" value="${currentAdmin.full_name || "Tarek Administrator"}" />
              </div>
              <div class="sa-field-group">
                <label for="settings-admin-username" class="sa-field-label">Login Username</label>
                <input type="text" id="settings-admin-username" autocomplete="off" class="sa-field-input" style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;" value="${currentAdmin.username || ""}" placeholder="e.g. tarek" />
              </div>
            </div>

            <div class="sa-two-col">
              <div class="sa-field-group">
                <label for="settings-admin-current-pw" class="sa-field-label">Current Password</label>
                <input type="password" id="settings-admin-current-pw" autocomplete="new-password" class="sa-field-input" placeholder="Enter current password" />
              </div>
              <div class="sa-field-group">
                <label for="settings-admin-new-pw" class="sa-field-label">New Password (min 8 chars)</label>
                <div style="position: relative; display: flex; align-items: center;">
                  <input type="password" id="settings-admin-new-pw" autocomplete="new-password" class="sa-field-input" style="padding-right: 3.6rem;" placeholder="Leave blank to keep current" />
                  <button type="button" id="toggle-settings-admin-pw" style="position: absolute; right: 0.45rem; background: var(--bg-card, #ffffff); border: 1px solid var(--border-subtle, #cbd5e1); color: var(--text-muted, #475569); font-size: 0.7rem; font-weight: 600; padding: 0.2rem 0.5rem; border-radius: 6px; cursor: pointer;">Show</button>
                </div>
              </div>
            </div>

            <div style="display: flex; justify-content: flex-end; padding-top: 0.5rem; border-top: 1px solid var(--border-subtle, #e2e8f0);">
              <button type="button" id="admin-save-account-btn" class="sa-btn-primary">Update Account &amp; Password</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. DYNAMIC CENTRAL BRANDING, LOGO & FAVICON MANAGEMENT (Super Admin) -->
      <div class="sa-settings-card" id="super-admin-branding-card">
        <div class="sa-settings-card-header">
          <div>
            <h4 style="font-size: 1rem; font-weight: 700; margin: 0; color: var(--text-main, #0f172a);">Platform Branding, Logo &amp; Favicon</h4>
            <p style="font-size: 0.78rem; color: var(--text-muted, #64748b); margin: 0.2rem 0 0 0;">Customize the central logo, browser tab favicon, and accent identity across all portals.</p>
          </div>
          <span class="sa-settings-badge">Global Branding</span>
        </div>

        <div class="sa-branding-split">
          <div class="sa-two-col" style="gap: 0.85rem;">
            <div class="sa-drop-tile" style="padding: 0.9rem;">
              <span style="font-size: 0.72rem; font-weight: 600; color: var(--text-muted, #64748b);">Central Logo</span>
              <div style="width: 100%; height: 72px; display: flex; align-items: center; justify-content: center; background: var(--bg-card, #ffffff); border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 8px; padding: 0.4rem; box-sizing: border-box;">
                <img id="admin-logo-preview-img" src="/images/varsity-chaka-logo.svg" alt="Active Central Logo" style="max-height: 100%; max-width: 100%; object-fit: contain;" />
              </div>
              <label class="sa-btn-secondary" style="height: 32px; font-size: 0.76rem; width: 100%; box-sizing: border-box;">
                <span>Upload Logo</span>
                <input type="file" id="admin-logo-file-input" accept="image/svg+xml,image/png,image/jpeg,image/webp" style="display: none;" />
              </label>
            </div>

            <div class="sa-drop-tile" style="padding: 0.9rem;">
              <span style="font-size: 0.72rem; font-weight: 600; color: var(--text-muted, #64748b);">Tab Favicon</span>
              <div style="width: 100%; height: 72px; display: flex; align-items: center; justify-content: center; background: var(--bg-card, #ffffff); border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 8px; padding: 0.4rem; box-sizing: border-box;">
                <img id="admin-favicon-preview-img" src="/images/varsity-chaka-mark.svg" alt="Active Favicon" style="width: 36px; height: 36px; object-fit: contain;" />
              </div>
              <label class="sa-btn-secondary" style="height: 32px; font-size: 0.76rem; width: 100%; box-sizing: border-box;">
                <span>Upload Favicon</span>
                <input type="file" id="admin-favicon-file-input" accept="image/x-icon,image/svg+xml,image/png,image/jpeg,image/webp" style="display: none;" />
              </label>
            </div>
          </div>

          <div style="display: flex; flex-direction: column; gap: 1rem;">
            <div class="sa-two-col">
              <div class="sa-field-group">
                <label for="admin-branding-logo-url" class="sa-field-label">Central Logo URL / Data URI</label>
                <input type="text" id="admin-branding-logo-url" class="sa-field-input" placeholder="/images/varsity-chaka-logo.svg" />
              </div>
              <div class="sa-field-group">
                <label for="admin-branding-favicon-url" class="sa-field-label">Favicon URL / Data URI</label>
                <input type="text" id="admin-branding-favicon-url" class="sa-field-input" placeholder="/images/varsity-chaka-mark.svg" />
              </div>
            </div>

            <div class="sa-two-col">
              <div class="sa-field-group">
                <label for="admin-branding-name" class="sa-field-label">Platform Brand Name</label>
                <input type="text" id="admin-branding-name" class="sa-field-input" value="Varsity Chaka" />
              </div>
              <div class="sa-field-group">
                <label for="admin-branding-color-text" class="sa-field-label">Primary Brand Color</label>
                <div style="display: flex; gap: 0.5rem; align-items: center;">
                  <input type="color" id="admin-branding-color-picker" value="#0c66e4" style="width: 40px; height: 40px; padding: 2px; background: var(--bg-subtle, #f8fafc); border: 1px solid var(--border-subtle, #cbd5e1); border-radius: 8px; cursor: pointer; flex-shrink: 0;" />
                  <input type="text" id="admin-branding-color-text" class="sa-field-input" style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;" value="#0c66e4" />
                </div>
              </div>
            </div>

            <div style="display: flex; justify-content: flex-end; gap: 0.65rem; padding-top: 0.5rem; border-top: 1px solid var(--border-subtle, #e2e8f0); flex-wrap: wrap;">
              <button type="button" id="admin-reset-branding-btn" class="sa-btn-secondary">Reset to Default</button>
              <button type="button" id="admin-save-branding-btn" class="sa-btn-primary">Save &amp; Broadcast Branding</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

// AREA 20: ADMINISTRATION & ACCESS CONTROL
export function renderAdminAccessPage(subpage = "overview") {
  const activeSidebarTab =
    subpage === "all"
      ? "admins-all"
      : subpage === "roles"
        ? "admins-roles"
        : subpage === "activity"
          ? "admins-activity"
          : subpage === "access"
            ? "admins-access"
            : "admins-overview";

  const title =
    subpage === "all"
      ? "Platform Administrators Directory"
      : subpage === "roles"
        ? "Roles & Permission Schemes"
        : subpage === "activity"
          ? "Administrator Operational Activity"
          : subpage === "access"
            ? "Privileged Access History"
            : "Administrator Management";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Manage administrative role hierarchies, permissions, and security staff credentials.",
    breadcrumbs: [
      { label: "Administration", href: "#/admin/admins" },
      { label: title },
    ],
  });

  const filterBarHtml = renderFilterBar({
    tabs: [
      { id: "overview", label: "Overview", href: "#/admin/admins" },
      { id: "all", label: "All Admins", href: "#/admin/admins/all" },
      { id: "roles", label: "Roles & RBAC", href: "#/admin/admins/roles" },
      { id: "activity", label: "Admin Activity", href: "#/admin/admins/activity" },
      { id: "access", label: "Access History", href: "#/admin/admins/access" },
    ],
    activeTab: subpage,
  });

  const content = `
    ${headerHtml}
    ${filterBarHtml}

    <div class="card" style="padding: 1.75rem; margin-bottom: 1.5rem;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <h4 style="font-size: 1.05rem; margin: 0;">Role-Based Access Control (RBAC) Architecture</h4>
        <span class="badge badge-live">Active Protection</span>
      </div>
      <p style="font-size: 0.88rem; color: var(--text-muted); line-height: 1.6; margin: 0;">
        Administrators are partitioned into Super Admin, University Admin, and Admin. Self-demotion and self-suspension protection is enforced at the API layer.
      </p>
    </div>

    <div class="admin-table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Admin Name</th>
            <th>Username</th>
            <th>Institutional Email</th>
            <th>Role Level</th>
            <th>Protection Guard</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Tareq (Platform Administrator)</strong></td>
            <td><code>@tarek</code></td>
            <td><code>admin@diu.edu.bd</code></td>
            <td><span class="badge badge-accent">Admin</span></td>
            <td><span style="color:#059669; font-weight:700;">Self-Action Protected</span></td>
            <td><span class="badge badge-live">Active Session</span></td>
          </tr>
        </tbody>
      </table>
    </div>
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

// AREA 21: SYSTEM HEALTH
export function renderAdminHealthPage(subpage = "overview") {
  const activeSidebarTab =
    subpage === "api"
      ? "health-api"
      : subpage === "db"
        ? "health-db"
        : subpage === "integrations"
          ? "health-integrations"
          : subpage === "errors"
            ? "health-errors"
            : "health-overview";

  const title =
    subpage === "api"
      ? "FastAPI Engine Health"
      : subpage === "db"
        ? "Database Engine Diagnostics"
        : subpage === "integrations"
          ? "Institutional Service Integrations"
          : subpage === "errors"
            ? "Error Monitoring & Exception Logs"
            : "System Health & Diagnostics";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Real-time backend availability, database connectivity, and runtime metrics.",
    breadcrumbs: [
      { label: "System Health", href: "#/admin/health" },
      { label: title },
    ],
    actionBtnHtml: `<button id="health-check-btn" class="btn btn-outline btn-sm">Run Health Check</button>`,
  });

  const filterBarHtml = renderFilterBar({
    tabs: [
      { id: "overview", label: "Overview", href: "#/admin/health" },
      { id: "api", label: "API Health", href: "#/admin/health/api" },
      { id: "db", label: "Database", href: "#/admin/health/db" },
      { id: "integrations", label: "Integrations", href: "#/admin/health/integrations" },
      { id: "errors", label: "Error Logs", href: "#/admin/health/errors" },
    ],
    activeTab: subpage,
  });

  const content = `
    ${headerHtml}
    ${filterBarHtml}

    <div class="grid grid-3" style="gap: 1.25rem; margin-bottom: 2rem;">
      <div class="card" style="padding: 1.5rem;">
        <span style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; color: var(--text-light);">FastAPI Backend</span>
        <div style="font-size: 1.6rem; font-weight: 800; color: #059669; margin-top: 0.25rem;" id="health-api-status">Healthy</div>
        <div style="font-size: 0.8rem; color: #059669; margin-top: 0.25rem;">Response: 200 OK (/api/v1/health)</div>
      </div>
      <div class="card" style="padding: 1.5rem;">
        <span style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; color: var(--text-light);">Database Engine</span>
        <div style="font-size: 1.6rem; font-weight: 800; color: #059669; margin-top: 0.25rem;">Connected</div>
        <div style="font-size: 0.8rem; color: #059669; margin-top: 0.25rem;">SQLite ORM session verified</div>
      </div>
      <div class="card" style="padding: 1.5rem;">
        <span style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; color: var(--text-light);">Alembic Migrations</span>
        <div style="font-size: 1.6rem; font-weight: 800; color: var(--primary); margin-top: 0.25rem;">0003 Head</div>
        <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.25rem;">Schema up to date</div>
      </div>
    </div>

    <div class="card" style="padding: 1.75rem;">
      <h4 style="font-size: 1.05rem; margin: 0 0 1rem 0; color: var(--secondary);">Live Diagnostics Snapshot</h4>
      <div class="admin-detail-grid">
        <div class="admin-detail-item">
          <span class="admin-detail-label">Backend Python Version</span>
          <span class="admin-detail-val">Python 3.13 (Virtualenv)</span>
        </div>
        <div class="admin-detail-item">
          <span class="admin-detail-label">Web Framework</span>
          <span class="admin-detail-val">FastAPI + Uvicorn ASGI</span>
        </div>
        <div class="admin-detail-item">
          <span class="admin-detail-label">Frontend Engine</span>
          <span class="admin-detail-val">Vite 6 (ES Modules)</span>
        </div>
        <div class="admin-detail-item">
          <span class="admin-detail-label">Security Protocol</span>
          <span class="admin-detail-val">HS256 JWT Signed Headers</span>
        </div>
      </div>
    </div>
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

// AREA 22: PLATFORM CONFIGURATION
export function renderAdminConfigPage(subpage = "overview") {
  const activeSidebarTab =
    subpage === "features"
      ? "cfg-features"
      : subpage === "launch"
        ? "cfg-launch"
        : subpage === "env"
          ? "cfg-env"
          : subpage === "maintenance"
            ? "cfg-maintenance"
            : "cfg-overview";

  const title =
    subpage === "features"
      ? "Platform Feature Flags & Toggles"
      : subpage === "launch"
        ? "Campus Launch Profile"
        : subpage === "env"
          ? "Environment Overview & Secrets"
          : subpage === "maintenance"
            ? "Maintenance Mode Controls"
            : "Platform Configuration";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Enterprise feature flags, campus rollout parameters, and maintenance controls.",
    breadcrumbs: [
      { label: "Configuration", href: "#/admin/configuration" },
      { label: title },
    ],
  });

  const filterBarHtml = renderFilterBar({
    tabs: [
      { id: "overview", label: "Overview", href: "#/admin/configuration" },
      { id: "features", label: "Feature Flags", href: "#/admin/configuration/features" },
      { id: "launch", label: "Launch Profile", href: "#/admin/configuration/launch" },
      { id: "env", label: "Environment", href: "#/admin/configuration/env" },
      { id: "maintenance", label: "Maintenance", href: "#/admin/configuration/maintenance" },
    ],
    activeTab: subpage,
  });

  const content = `
    ${headerHtml}
    ${filterBarHtml}

    <div class="card" style="padding: 2rem;">
      <h4 style="font-size: 1.1rem; margin: 0 0 1rem 0; color: var(--secondary);">Active Feature Flags</h4>
      <div class="admin-detail-grid">
        <div class="admin-detail-item">
          <span class="admin-detail-label">Student Self-Registration</span>
          <span class="admin-detail-val" style="color:#059669; font-weight:700;">Enabled (Active)</span>
        </div>
        <div class="admin-detail-item">
          <span class="admin-detail-label">Unified Split-Screen Login</span>
          <span class="admin-detail-val" style="color:#059669; font-weight:700;">Enabled (Active)</span>
        </div>
        <div class="admin-detail-item">
          <span class="admin-detail-label">Multi-University Partitioning</span>
          <span class="admin-detail-val">Enabled (DIU Active, Expansion Ready)</span>
        </div>
        <div class="admin-detail-item">
          <span class="admin-detail-label">Commercial Ride-Hailing</span>
          <span class="admin-detail-val" style="color:#dc2626; font-weight:700;">Disabled (Prohibited)</span>
        </div>
      </div>
    </div>
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

// Initialization Handlers
export function initAdminAuditLogsEvents() {
  initAdminLayoutEvents();
}

export function initAdminSettingsEvents() {
  initAdminLayoutEvents();

  // Branding Inputs & Controls
  const logoPreview = document.getElementById("admin-logo-preview-img");
  const logoUrlInput = document.getElementById("admin-branding-logo-url");
  const logoFileInput = document.getElementById("admin-logo-file-input");
  const faviconPreview = document.getElementById("admin-favicon-preview-img");
  const faviconUrlInput = document.getElementById("admin-branding-favicon-url");
  const faviconFileInput = document.getElementById("admin-favicon-file-input");
  const brandNameInput = document.getElementById("admin-branding-name");
  const colorPicker = document.getElementById("admin-branding-color-picker");
  const colorText = document.getElementById("admin-branding-color-text");
  const saveBtn = document.getElementById("admin-save-branding-btn");
  const resetBtn = document.getElementById("admin-reset-branding-btn");

  // Super Admin Account & Profile Inputs
  const profileFileInput = document.getElementById("settings-profile-file-input");
  const profileAvatarBox = document.getElementById("settings-profile-avatar-box");
  const adminFullnameInput = document.getElementById("settings-admin-fullname");
  const adminUsernameInput = document.getElementById("settings-admin-username");
  const adminCurrentPwInput = document.getElementById("settings-admin-current-pw");
  const adminNewPwInput = document.getElementById("settings-admin-new-pw");
  const toggleAdminPwBtn = document.getElementById("toggle-settings-admin-pw");
  const saveAccountBtn = document.getElementById("admin-save-account-btn");
  let pendingProfilePhotoData = null;

  if (toggleAdminPwBtn && adminNewPwInput) {
    toggleAdminPwBtn.addEventListener("click", () => {
      const isPw = adminNewPwInput.type === "password";
      adminNewPwInput.type = isPw ? "text" : "password";
      toggleAdminPwBtn.textContent = isPw ? "Hide" : "Show";
    });
  }

  profileFileInput?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        pendingProfilePhotoData = reader.result;
        if (profileAvatarBox) {
          profileAvatarBox.innerHTML = `<img id="settings-profile-preview-img" src="${pendingProfilePhotoData}" alt="Admin Profile" style="width: 100%; height: 100%; object-fit: cover;" />`;
        }
      };
      reader.readAsDataURL(file);
    }
  });

  saveAccountBtn?.addEventListener("click", async () => {
    const fullName = adminFullnameInput?.value?.trim();
    const username = adminUsernameInput?.value?.trim().toLowerCase();
    const currentPw = adminCurrentPwInput?.value || "";
    const newPw = adminNewPwInput?.value || "";

    if (newPw && !currentPw) {
      showAdminToast("Please enter your current password to set a new password.", "error");
      return;
    }
    if (newPw && newPw.length < 8) {
      showAdminToast("New password must be at least 8 characters long.", "error");
      return;
    }

    saveAccountBtn.disabled = true;
    saveAccountBtn.innerText = "Saving...";

    try {
      const profilePayload = {};
      if (fullName) profilePayload.full_name = fullName;
      if (username) profilePayload.username = username;
      if (pendingProfilePhotoData) profilePayload.profile_photo = pendingProfilePhotoData;

      const profRes = await fetchWithAuth("/api/v1/users/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profilePayload),
      });

      if (!profRes.ok) {
        const err = await profRes.json().catch(() => ({}));
        throw new Error(err.detail || "Failed to update profile");
      }

      const updatedUser = await profRes.json();

      if (newPw) {
        const pwRes = await fetchWithAuth("/api/v1/users/change-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            current_password: currentPw,
            new_password: newPw,
          }),
        });
        if (!pwRes.ok) {
          const pwErr = await pwRes.json().catch(() => ({}));
          throw new Error(pwErr.detail || "Profile saved, but password change failed");
        }
        if (adminCurrentPwInput) adminCurrentPwInput.value = "";
        if (adminNewPwInput) adminNewPwInput.value = "";
      }

      // Sync varsity_chaka_user in localStorage & topbar avatar
      const existingObj = getUser() || {};
      const merged = { ...existingObj, ...updatedUser };
      setAuth(null, merged);

      const topbarAvatarBtn = document.getElementById("admin-profile-btn");
      if (topbarAvatarBtn && updatedUser.profile_photo) {
        topbarAvatarBtn.innerHTML = `<img src="${updatedUser.profile_photo}" alt="${updatedUser.full_name}" style="width: 100%; height: 100%; object-fit: cover;">`;
      }

      pendingProfilePhotoData = null;
      showAdminToast("Super Admin profile & credentials updated successfully!", "success");
    } catch (err) {
      showAdminToast(err.message || "Error updating account", "error");
    } finally {
      saveAccountBtn.disabled = false;
      saveAccountBtn.innerText = "Update Account & Password";
    }
  });

  // Load existing branding
  const loadBranding = async () => {
    try {
      const res = await fetch("/api/v1/platform/branding");
      if (res.ok) {
        const data = await res.json();
        if (logoPreview && data.platform_logo_url) logoPreview.src = data.platform_logo_url;
        if (logoUrlInput && data.platform_logo_url) logoUrlInput.value = data.platform_logo_url;
        if (faviconPreview && data.platform_favicon_url) faviconPreview.src = data.platform_favicon_url;
        if (faviconUrlInput && data.platform_favicon_url) faviconUrlInput.value = data.platform_favicon_url;
        if (brandNameInput && data.platform_name) brandNameInput.value = data.platform_name;
        if (colorPicker && data.primary_color) colorPicker.value = data.primary_color;
        if (colorText && data.primary_color) colorText.value = data.primary_color;
      }
    } catch (e) {
      console.warn("Could not load branding settings:", e);
    }
  };

  loadBranding();

  // Color picker sync
  colorPicker?.addEventListener("input", (e) => {
    if (colorText) colorText.value = e.target.value;
  });
  colorText?.addEventListener("input", (e) => {
    if (colorPicker) colorPicker.value = e.target.value;
  });

  // Logo file selection
  logoFileInput?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result;
        if (logoPreview) logoPreview.src = base64;
        if (logoUrlInput) logoUrlInput.value = base64;
      };
      reader.readAsDataURL(file);
    }
  });

  // Logo URL text change
  logoUrlInput?.addEventListener("input", (e) => {
    const url = e.target.value.trim() || "/images/varsity-chaka-logo.svg";
    if (logoPreview) logoPreview.src = url;
  });

  // Favicon file selection
  faviconFileInput?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result;
        if (faviconPreview) faviconPreview.src = base64;
        if (faviconUrlInput) faviconUrlInput.value = base64;
      };
      reader.readAsDataURL(file);
    }
  });

  // Favicon URL text change
  faviconUrlInput?.addEventListener("input", (e) => {
    const url = e.target.value.trim() || "/images/varsity-chaka-mark.svg";
    if (faviconPreview) faviconPreview.src = url;
  });

  // Reset to default logo & favicon
  resetBtn?.addEventListener("click", () => {
    const defaultUrl = DEFAULT_BRANDING.platform_logo_url;
    const defaultFav = DEFAULT_BRANDING.platform_favicon_url;
    if (logoPreview) logoPreview.src = defaultUrl;
    if (logoUrlInput) logoUrlInput.value = defaultUrl;
    if (faviconPreview) faviconPreview.src = defaultFav;
    if (faviconUrlInput) faviconUrlInput.value = defaultFav;
    if (brandNameInput) brandNameInput.value = DEFAULT_BRANDING.platform_name;
    if (colorPicker) colorPicker.value = DEFAULT_BRANDING.primary_color;
    if (colorText) colorText.value = DEFAULT_BRANDING.primary_color;
    showAdminToast("Reset values to system default. Click 'Save & Broadcast Branding' to persist.", "info");
  });

  // Save branding (Super Admin)
  saveBtn?.addEventListener("click", async () => {
    saveBtn.disabled = true;
    saveBtn.innerText = "Saving...";
    try {
      const payload = {
        platform_name: brandNameInput?.value?.trim() || "Varsity Chaka",
        platform_logo_url: logoUrlInput?.value?.trim() || "/images/varsity-chaka-logo.svg",
        platform_favicon_url: faviconUrlInput?.value?.trim() || "/images/varsity-chaka-mark.svg",
        primary_color: colorPicker?.value || "#0c66e4",
      };

      const res = await fetchWithAuth("/api/v1/admin/branding", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        showAdminToast("Failed to update platform branding.", "error");
      } else {
        const updated = await res.json();
        setCachedBranding(updated);
        updateDomBranding(updated);
        window.dispatchEvent(new CustomEvent("varsity:branding-updated", { detail: updated }));
        showAdminToast("Central platform logo & branding updated across all pages!", "success");
      }
    } catch (err) {
      showAdminToast("Network error saving branding: " + err.message, "error");
    } finally {
      saveBtn.disabled = false;
      saveBtn.innerText = "Save & Broadcast Logo";
    }
  });

  document.getElementById("settings-toolbar-back-btn")?.addEventListener("click", () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.hash = "#/admin/dashboard";
    }
  });

  document.getElementById("save-settings-btn")?.addEventListener("click", () => {
    showAdminToast("Settings parameters locked to development profile.", "info");
  });
}

export function initAdminAccessEvents() {
  initAdminLayoutEvents();
}

export async function initAdminHealthEvents() {
  initAdminLayoutEvents();
  const checkBtn = document.getElementById("health-check-btn");
  if (checkBtn) {
    checkBtn.addEventListener("click", async () => {
      showAdminToast("Testing backend endpoints...", "info");
      try {
        const health = await checkBackendHealth();
        if (health.isOnline) {
          showAdminToast(`Backend API operational (${health.status || "healthy"}). DB: ${health.database || "connected"}`, "success");
        } else {
          showAdminToast(`API health check failed: ${health.error || health.status}`, "warning");
        }
      } catch (e) {
        showAdminToast("API health check failed.", "error");
      }
    });
  }
}

export function initAdminConfigEvents() {
  initAdminLayoutEvents();
}

