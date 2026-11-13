import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { getUser } from "../../utils/auth.js";

/**
 * Admin Audit & Activity Logs View (Phase 3 Expanded)
 * Tracks security events, admin actions, and institutional lifecycle logs.
 */
export function renderAdminAuditLogsPage() {
  const user = getUser();
  const currentAdminName = user ? user.username || user.full_name : "tarek";

  const content = `
    <!-- Top Action Bar -->
    <div class="admin-filter-bar">
      <div>
        <h3 style="font-size: 1.25rem; margin: 0;">Audit &amp; Activity Trail</h3>
        <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0.25rem 0 0 0;">
          System security events, administrative session logs, and verification activity.
        </p>
      </div>

      <div style="display: flex; gap: 0.75rem; align-items: center;">
        <input 
          type="text" 
          id="audit-search-input" 
          class="form-control" 
          placeholder="Filter logs by actor or event..." 
          style="font-size: 0.85rem; padding: 0.5rem 0.85rem; max-width: 260px;"
        />
        <select id="audit-category-select" class="form-control" style="font-size: 0.85rem; padding: 0.5rem 0.85rem; width: 170px;">
          <option value="all">All Categories</option>
          <option value="auth">Authentication</option>
          <option value="verification">Verification</option>
          <option value="security">Security &amp; RBAC</option>
        </select>
      </div>
    </div>

    <!-- Audit Events Table Container -->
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
          <!-- Static System Audit Logs for Development Profile -->
          <tr data-category="auth">
            <td style="font-size: 0.82rem; color: var(--text-light);">Just Now</td>
            <td><span class="badge" style="background: #e0f2fe; color: #0284c7; font-size: 0.72rem;">AUTH</span></td>
            <td><strong>@${currentAdminName}</strong></td>
            <td>Admin session verified via JWT Bearer</td>
            <td><code>#/admin/audit-logs</code></td>
            <td><span class="badge badge-live" style="font-size: 0.72rem;">SUCCESS</span></td>
          </tr>
          <tr data-category="verification">
            <td style="font-size: 0.82rem; color: var(--text-light);">Today, 10:15 AM</td>
            <td><span class="badge badge-primary" style="font-size: 0.72rem;">VERIFICATION</span></td>
            <td><strong>System Engine</strong></td>
            <td>Domain whitelist filter evaluated</td>
            <td><code>@diu.edu.bd</code></td>
            <td><span class="badge badge-live" style="font-size: 0.72rem;">SUCCESS</span></td>
          </tr>
          <tr data-category="security">
            <td style="font-size: 0.82rem; color: var(--text-light);">Today, 09:40 AM</td>
            <td><span class="badge badge-accent" style="font-size: 0.72rem;">SECURITY</span></td>
            <td><strong>@${currentAdminName}</strong></td>
            <td>Multi-tenant partition audit</td>
            <td>Tenant: DIU (#1)</td>
            <td><span class="badge badge-live" style="font-size: 0.72rem;">RESOLVED</span></td>
          </tr>
          <tr data-category="auth">
            <td style="font-size: 0.82rem; color: var(--text-light);">Yesterday, 04:22 PM</td>
            <td><span class="badge" style="background: #e0f2fe; color: #0284c7; font-size: 0.72rem;">AUTH</span></td>
            <td><strong>Student Peer</strong></td>
            <td>Institutional OTP validation requested</td>
            <td><code>DIU Mail Gateway</code></td>
            <td><span class="badge badge-live" style="font-size: 0.72rem;">DELIVERED</span></td>
          </tr>
          <tr data-category="security">
            <td style="font-size: 0.82rem; color: var(--text-light);">Yesterday, 02:10 PM</td>
            <td><span class="badge badge-accent" style="font-size: 0.72rem;">SECURITY</span></td>
            <td><strong>Security Guard</strong></td>
            <td>Unauthorized access attempt intercepted</td>
            <td>Non-Admin Route Guard</td>
            <td><span class="badge" style="background: #fee2e2; color: #dc2626; font-size: 0.72rem;">BLOCKED</span></td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Audit System Information Notice -->
    <div style="margin-top: 1.5rem; background: #ffffff; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 1.25rem 1.5rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
      <div>
        <div style="font-size: 0.88rem; font-weight: 700; color: var(--text-main);">Dedicated Audit Logging Engine</div>
        <div style="font-size: 0.82rem; color: var(--text-muted); margin-top: 0.2rem;">
          Event streaming and persistent immutable audit logging tables are configured in the platform roadmap for security audits.
        </div>
      </div>
      <span class="badge" style="background: var(--bg-subtle); color: var(--text-muted);">Development Audit Mode</span>
    </div>
  `;

  return renderAdminLayout("audit-logs", content, "Audit & Activity Logs");
}

export function initAdminAuditLogsEvents() {
  initAdminLayoutEvents();

  const searchInput = document.getElementById("audit-search-input");
  const categorySelect = document.getElementById("audit-category-select");
  const tbody = document.getElementById("audit-table-tbody");

  function filterLogs() {
    if (!tbody) return;
    const q = searchInput ? searchInput.value.toLowerCase().trim() : "";
    const cat = categorySelect ? categorySelect.value : "all";

    const rows = tbody.querySelectorAll("tr");
    rows.forEach((row) => {
      const rowCat = row.getAttribute("data-category");
      const text = row.textContent.toLowerCase();

      const matchesCat = cat === "all" || rowCat === cat;
      const matchesSearch = !q || text.includes(q);

      row.style.display = matchesCat && matchesSearch ? "" : "none";
    });
  }

  if (searchInput) searchInput.addEventListener("input", filterLogs);
  if (categorySelect) categorySelect.addEventListener("change", filterLogs);
}

