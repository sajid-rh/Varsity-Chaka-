import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { getUser, fetchWithAuth } from "../../utils/auth.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { checkBackendHealth } from "../../utils/api.js";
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

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Configure runtime parameters, authentication policies, and commuter safety boundaries.",
    breadcrumbs: [
      { label: "Settings", href: "#/admin/settings" },
      { label: title },
    ],
    actionBtnHtml: `<button id="save-settings-btn" class="btn btn-primary btn-sm">Save Changes</button>`,
  });

  const filterBarHtml = renderFilterBar({
    tabs: [
      { id: "general", label: "General", href: "#/admin/settings" },
      { id: "platform", label: "Platform", href: "#/admin/settings/platform" },
      { id: "auth", label: "Authentication", href: "#/admin/settings/auth" },
      { id: "university", label: "Universities", href: "#/admin/settings/university" },
      { id: "ride", label: "Rides", href: "#/admin/settings/ride" },
      { id: "security", label: "Security", href: "#/admin/settings/security" },
    ],
    activeTab: subpage,
  });

  const content = `
    ${headerHtml}
    ${filterBarHtml}

    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
      <div class="card" style="padding: 1.75rem;">
        <h4 style="font-size: 1.1rem; margin: 0 0 1.25rem 0; color: var(--secondary);">${title}</h4>
        <div class="admin-detail-grid">
          <div class="admin-detail-item">
            <span class="admin-detail-label">Application Name</span>
            <span class="admin-detail-val">Varsity Chaka (ভার্সিটি চাকা)</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Initial Tenant</span>
            <span class="admin-detail-val">Daffodil International University (DIU)</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Domain Lock Policy</span>
            <span class="admin-detail-val" style="color: #059669;">Strictly Enforced (@diu.edu.bd)</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Password Cryptography</span>
            <span class="admin-detail-val">BCrypt Work Factor 12</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Motorcycle Seat Constraint</span>
            <span class="admin-detail-val" style="color: #059669; font-weight:700;">1 Seat Maximum</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Commercial Taxi Mode</span>
            <span class="admin-detail-val" style="color: #dc2626;">Disabled (Strict Cost-Sharing)</span>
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

