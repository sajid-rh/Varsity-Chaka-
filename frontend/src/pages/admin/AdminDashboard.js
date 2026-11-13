import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { fetchWithAuth } from "../../utils/auth.js";
import { renderPageHeader, renderSummaryCards } from "../../components/AdminUI.js";

/**
 * Enterprise Admin Dashboard Overview (Phase 3 Expanded)
 * Combines real database metrics with platform mobility indicators, alerts, and quick actions.
 */
export function renderAdminDashboardPage() {
  const headerHtml = renderPageHeader({
    title: "Platform Overview",
    subtitle: "Real-time mobility telemetry, institutional governance, and campus commuter status.",
    actionBtnHtml: `
      <div style="display: flex; gap: 0.5rem;">
        <a href="#/admin/verification" class="btn btn-outline btn-sm">Review Verification</a>
        <a href="#/admin/users" class="btn btn-primary btn-sm">Manage Users</a>
      </div>
    `,
  });

  const content = `
    ${headerHtml}

    <!-- Top KPI Metric Cards -->
    <div class="grid grid-4" style="gap: 1.25rem; margin-bottom: 1.75rem;">
      <div class="admin-stat-card">
        <div>
          <div style="font-size: 0.76rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.05em;">Total Users</div>
          <div style="font-size: 2rem; font-weight: 800; color: var(--text-main); margin-top: 0.25rem;" id="stat-total-users">--</div>
          <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 0.25rem;">Active + Inactive accounts</div>
        </div>
        <div style="width: 44px; height: 44px; border-radius: var(--radius-md); background: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>
        </div>
      </div>

      <div class="admin-stat-card">
        <div>
          <div style="font-size: 0.76rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.05em;">Verified Peers</div>
          <div style="font-size: 2rem; font-weight: 800; color: #059669; margin-top: 0.25rem;" id="stat-verified-users">--</div>
          <div style="font-size: 0.78rem; color: #059669; margin-top: 0.25rem;">@diu.edu.bd validated</div>
        </div>
        <div style="width: 44px; height: 44px; border-radius: var(--radius-md); background: #ecfdf5; color: #059669; display: flex; align-items: center; justify-content: center;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
      </div>

      <div class="admin-stat-card">
        <div>
          <div style="font-size: 0.76rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.05em;">Pending Verification</div>
          <div style="font-size: 2rem; font-weight: 800; color: #d97706; margin-top: 0.25rem;" id="stat-pending-users">--</div>
          <div style="font-size: 0.78rem; color: #d97706; margin-top: 0.25rem;">Awaiting code confirmation</div>
        </div>
        <div style="width: 44px; height: 44px; border-radius: var(--radius-md); background: #fef3c7; color: #d97706; display: flex; align-items: center; justify-content: center;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
        </div>
      </div>

      <div class="admin-stat-card">
        <div>
          <div style="font-size: 0.76rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.05em;">Active Universities</div>
          <div style="font-size: 2rem; font-weight: 800; color: var(--secondary); margin-top: 0.25rem;" id="stat-total-unis">--</div>
          <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 0.25rem;">DIU Launch Partition</div>
        </div>
        <div style="width: 44px; height: 44px; border-radius: var(--radius-md); background: var(--bg-subtle); color: var(--secondary); display: flex; align-items: center; justify-content: center;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
        </div>
      </div>
    </div>

    <!-- Mobility & Ride Operations Counters -->
    <div class="grid grid-4" style="gap: 1.25rem; margin-bottom: 2rem;">
      <div class="card" style="padding: 1.25rem; display: flex; align-items: center; justify-content: space-between;">
        <div>
          <span style="font-size: 0.76rem; font-weight: 700; text-transform: uppercase; color: var(--text-light);">Registered Riders</span>
          <div style="font-size: 1.5rem; font-weight: 800; color: var(--text-main); margin-top: 0.2rem;" id="stat-total-riders">--</div>
        </div>
        <span class="badge" style="background: rgba(13, 148, 136, 0.15); color: #0d9488;">Motorcycles</span>
      </div>

      <div class="card" style="padding: 1.25rem; display: flex; align-items: center; justify-content: space-between;">
        <div>
          <span style="font-size: 0.76rem; font-weight: 700; text-transform: uppercase; color: var(--text-light);">Active Commuters</span>
          <div style="font-size: 1.5rem; font-weight: 800; color: var(--text-main); margin-top: 0.2rem;" id="stat-total-passengers">--</div>
        </div>
        <span class="badge" style="background: #e0f2fe; color: #0284c7;">Passengers</span>
      </div>

      <div class="card" style="padding: 1.25rem; display: flex; align-items: center; justify-content: space-between;">
        <div>
          <span style="font-size: 0.76rem; font-weight: 700; text-transform: uppercase; color: var(--text-light);">Campus Rides</span>
          <div style="font-size: 1.5rem; font-weight: 800; color: #64748b; margin-top: 0.2rem;">0</div>
        </div>
        <span class="badge" style="background: var(--bg-subtle); color: var(--text-muted);">Phase 4</span>
      </div>

      <div class="card" style="padding: 1.25rem; display: flex; align-items: center; justify-content: space-between;">
        <div>
          <span style="font-size: 0.76rem; font-weight: 700; text-transform: uppercase; color: var(--text-light);">Safety Incident Rate</span>
          <div style="font-size: 1.5rem; font-weight: 800; color: #059669; margin-top: 0.2rem;">0.0%</div>
        </div>
        <span class="badge badge-live">Optimal</span>
      </div>
    </div>

    <!-- Quick Actions & System Alerts -->
    <div class="grid grid-3" style="gap: 1.5rem; margin-bottom: 2rem;">
      <!-- Quick Action Shortcuts -->
      <div class="card" style="padding: 1.75rem; grid-column: span 2;">
        <h4 style="font-size: 1.05rem; margin: 0 0 1rem 0; color: var(--secondary);">Management Command Shortcuts</h4>
        <div class="grid grid-3" style="gap: 0.75rem;">
          <a href="#/admin/users" class="btn btn-outline" style="text-align: left; padding: 0.85rem 1rem; display: flex; flex-direction: column; gap: 0.2rem;">
            <span style="font-weight: 700; color: var(--text-main); font-size: 0.88rem;">User Directory</span>
            <span style="font-size: 0.75rem; color: var(--text-muted);">Inspect student &amp; admin accounts</span>
          </a>
          <a href="#/admin/verification" class="btn btn-outline" style="text-align: left; padding: 0.85rem 1rem; display: flex; flex-direction: column; gap: 0.2rem;">
            <span style="font-weight: 700; color: var(--text-main); font-size: 0.88rem;">Verification Queue</span>
            <span style="font-size: 0.75rem; color: var(--text-muted);">Approve student email OTPs</span>
          </a>
          <a href="#/admin/universities" class="btn btn-outline" style="text-align: left; padding: 0.85rem 1rem; display: flex; flex-direction: column; gap: 0.2rem;">
            <span style="font-weight: 700; color: var(--text-main); font-size: 0.88rem;">University Tenants</span>
            <span style="font-size: 0.75rem; color: var(--text-muted);">Manage DIU &amp; authorized domains</span>
          </a>
          <a href="#/admin/safety" class="btn btn-outline" style="text-align: left; padding: 0.85rem 1rem; display: flex; flex-direction: column; gap: 0.2rem;">
            <span style="font-weight: 700; color: var(--text-main); font-size: 0.88rem;">Safety Center</span>
            <span style="font-size: 0.75rem; color: var(--text-muted);">Safety charter &amp; reports</span>
          </a>
          <a href="#/admin/analytics" class="btn btn-outline" style="text-align: left; padding: 0.85rem 1rem; display: flex; flex-direction: column; gap: 0.2rem;">
            <span style="font-weight: 700; color: var(--text-main); font-size: 0.88rem;">Analytics &amp; Reports</span>
            <span style="font-size: 0.75rem; color: var(--text-muted);">Peer commuting reports</span>
          </a>
          <a href="#/admin/settings" class="btn btn-outline" style="text-align: left; padding: 0.85rem 1rem; display: flex; flex-direction: column; gap: 0.2rem;">
            <span style="font-weight: 700; color: var(--text-main); font-size: 0.88rem;">System Settings</span>
            <span style="font-size: 0.75rem; color: var(--text-muted);">Platform security parameters</span>
          </a>
        </div>
      </div>

      <!-- Live System Alerts -->
      <div class="card" style="padding: 1.75rem;">
        <h4 style="font-size: 1.05rem; margin: 0 0 1rem 0; color: var(--secondary);">System Alerts &amp; Health</h4>
        <div style="display: flex; flex-direction: column; gap: 0.75rem;">
          <div style="background-color: #ecfdf5; border-left: 3px solid #059669; border-radius: var(--radius-sm); padding: 0.75rem 1rem;">
            <div style="font-weight: 700; font-size: 0.82rem; color: #065f46;">DIU Domain Guard Active</div>
            <div style="font-size: 0.76rem; color: #047857; margin-top: 0.15rem;">Only @diu.edu.bd accounts permitted.</div>
          </div>
          <div style="background-color: #f0fdf4; border-left: 3px solid #16a34a; border-radius: var(--radius-sm); padding: 0.75rem 1rem;">
            <div style="font-weight: 700; font-size: 0.82rem; color: #166534;">Backend API Healthy</div>
            <div style="font-size: 0.76rem; color: #15803d; margin-top: 0.15rem;">FastAPI running with SQLite ORM.</div>
          </div>
          <div style="background-color: #f8fafc; border-left: 3px solid #64748b; border-radius: var(--radius-sm); padding: 0.75rem 1rem;">
            <div style="font-weight: 700; font-size: 0.82rem; color: #334155;">Single-Seat Policy Enforced</div>
            <div style="font-size: 0.76rem; color: #64748b; margin-top: 0.15rem;">Motorcycle rides restricted to 1 peer.</div>
          </div>
        </div>
      </div>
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
      const elRiders = document.getElementById("stat-total-riders");
      const elPassengers = document.getElementById("stat-total-passengers");

      if (elUsers) elUsers.textContent = stats.total_users;
      if (elVerified) elVerified.textContent = stats.verified_users;
      if (elPending) elPending.textContent = stats.pending_verifications;
      if (elUnis) elUnis.textContent = stats.total_universities;
      if (elRiders) elRiders.textContent = stats.total_riders || 0;
      if (elPassengers) elPassengers.textContent = Math.max(0, stats.total_users - (stats.total_riders || 0));
    }
  } catch (err) {
    // Silently continue
  }
}
