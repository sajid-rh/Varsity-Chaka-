import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { fetchWithAuth } from "../../utils/auth.js";

/**
 * Admin Dashboard Overview View (Phase 3)
 * Displays live database statistics and platform status.
 */
export function renderAdminDashboardPage() {
  const content = `
    <!-- Top KPI Cards Grid -->
    <div class="grid grid-4" style="gap: 1.25rem; margin-bottom: 2rem;" id="admin-stats-grid">
      <!-- Total Users -->
      <div class="admin-stat-card">
        <div>
          <div style="font-size: 0.8rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.05em;">Total Users</div>
          <div style="font-size: 2rem; font-weight: 800; color: var(--text-main); margin-top: 0.25rem;" id="stat-total-users">--</div>
          <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.25rem;">Registered in system</div>
        </div>
        <div style="width: 44px; height: 44px; border-radius: var(--radius-md); background: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center;">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>
        </div>
      </div>

      <!-- Verified Accounts -->
      <div class="admin-stat-card">
        <div>
          <div style="font-size: 0.8rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.05em;">Verified Users</div>
          <div style="font-size: 2rem; font-weight: 800; color: #059669; margin-top: 0.25rem;" id="stat-verified-users">--</div>
          <div style="font-size: 0.8rem; color: #059669; margin-top: 0.25rem;">Email validated peers</div>
        </div>
        <div style="width: 44px; height: 44px; border-radius: var(--radius-md); background: #ecfdf5; color: #059669; display: flex; align-items: center; justify-content: center;">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
      </div>

      <!-- Pending Verifications -->
      <div class="admin-stat-card">
        <div>
          <div style="font-size: 0.8rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.05em;">Pending Verification</div>
          <div style="font-size: 2rem; font-weight: 800; color: #d97706; margin-top: 0.25rem;" id="stat-pending-users">--</div>
          <div style="font-size: 0.8rem; color: #d97706; margin-top: 0.25rem;">Awaiting code confirmation</div>
        </div>
        <div style="width: 44px; height: 44px; border-radius: var(--radius-md); background: #fef3c7; color: #d97706; display: flex; align-items: center; justify-content: center;">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
        </div>
      </div>

      <!-- Universities -->
      <div class="admin-stat-card">
        <div>
          <div style="font-size: 0.8rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.05em;">Campus Tenants</div>
          <div style="font-size: 2rem; font-weight: 800; color: var(--secondary); margin-top: 0.25rem;" id="stat-total-unis">--</div>
          <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.25rem;">Active university scopes</div>
        </div>
        <div style="width: 44px; height: 44px; border-radius: var(--radius-md); background: var(--bg-subtle); color: var(--secondary); display: flex; align-items: center; justify-content: center;">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
        </div>
      </div>
    </div>

    <!-- System Status & Quick Actions -->
    <div class="grid grid-2" style="gap: 1.5rem; margin-bottom: 2rem;">
      <!-- Active Tenant Snapshot -->
      <div class="card" style="padding: 1.75rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
          <h3 style="font-size: 1.15rem; margin: 0;">Launch Tenant Status</h3>
          <span class="badge badge-live">Operational</span>
        </div>
        <div style="background-color: var(--bg-subtle); border-radius: var(--radius-md); padding: 1.25rem; margin-bottom: 1.25rem;">
          <div style="font-weight: 700; font-size: 1.05rem; color: var(--text-main); margin-bottom: 0.25rem;">
            Daffodil International University (DIU)
          </div>
          <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.75rem;">
            Authorized Domain: <code>@diu.edu.bd</code> &bull; Corridors: Ashulia DSC &amp; Dhanmondi
          </div>
          <div style="font-size: 0.82rem; color: var(--text-light);">
            Registered students are validated automatically against DIU directory partition.
          </div>
        </div>
        <div>
          <a href="#/admin/universities" class="btn btn-outline btn-sm">Inspect Universities &rarr;</a>
        </div>
      </div>

      <!-- Phase 3 Architecture Milestone -->
      <div class="card" style="padding: 1.75rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
          <h3 style="font-size: 1.15rem; margin: 0;">Phase 3 Milestone</h3>
          <span class="badge badge-primary">Admin Foundation</span>
        </div>
        <p style="font-size: 0.92rem; margin-bottom: 1rem; color: var(--text-muted);">
          The Admin Portal provides platform operators with governance visibility over registered users and participating institutions.
        </p>
        <ul style="font-size: 0.85rem; color: var(--text-muted); padding-left: 1.2rem; display: flex; flex-direction: column; gap: 0.35rem; margin-bottom: 1.25rem;">
          <li>Real database counts for users and institutions</li>
          <li>Role-based route protection on API and frontend</li>
          <li>Separation of administrative governance from student UI</li>
        </ul>
        <div>
          <a href="#/admin/users" class="btn btn-primary btn-sm">Manage User Directory &rarr;</a>
        </div>
      </div>
    </div>

    <!-- Future Scope Notification Card -->
    <div style="background-color: #ffffff; border: 1px solid var(--border-subtle); border-left: 4px solid var(--primary); border-radius: var(--radius-md); padding: 1.5rem;">
      <h4 style="font-size: 0.95rem; margin-bottom: 0.35rem; color: var(--secondary);">Development Boundary Notice</h4>
      <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0; line-height: 1.6;">
        Varsity Chaka is currently executing <strong>Phase 3: Admin Foundation</strong>. 
        Rider document approvals, active ride matching telemetry, and fare reconciliation engines will be integrated in future phases.
      </p>
    </div>
  `;

  return renderAdminLayout("dashboard", content, "Platform Overview");
}

export async function initAdminDashboardEvents() {
  initAdminLayoutEvents();

  // Load real metrics from backend
  try {
    const res = await fetchWithAuth("/api/v1/admin/dashboard");
    if (res.ok) {
      const stats = await res.json();
      const elUsers = document.getElementById("stat-total-users");
      const elVerified = document.getElementById("stat-verified-users");
      const elPending = document.getElementById("stat-pending-users");
      const elUnis = document.getElementById("stat-total-unis");

      if (elUsers) elUsers.textContent = stats.total_users;
      if (elVerified) elVerified.textContent = stats.verified_users;
      if (elPending) elPending.textContent = stats.pending_verifications;
      if (elUnis) elUnis.textContent = stats.total_universities;
    }
  } catch (err) {
    // If request fails
  }
}

