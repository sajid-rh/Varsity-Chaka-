import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { UniAdminService } from "../../services/uniAdminService.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getUser } from "../../utils/auth.js";

/**
 * University Admin - Payments & Fare Sharing Page
 */
export function renderUniAdminFinancePage() {
  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "Daffodil International University";

  const content = `
    <!-- Top Action Toolbar -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.75rem;">
      <div>
        <h2 style="font-size: 1.25rem; font-weight: 800; color: var(--text-primary); margin: 0;">Payments & Fare Sharing</h2>
        <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0.2rem 0 0 0;">Fuel fare-sharing audit, commuter fare transactions & financial telemetry for <strong>${uniName}</strong></p>
      </div>
      <div style="display: flex; gap: 0.5rem;">
        <button id="uni-fin-refresh-btn" class="btn btn-outline btn-sm" style="display: inline-flex; align-items: center; gap: 0.35rem;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
          Refresh Ledger
        </button>
      </div>
    </div>

    <!-- Financial KPI Cards -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1.25rem;">
      <div class="admin-stat-card">
        <div style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600;">TOTAL FARE SHARED</div>
        <div style="font-size: 1.6rem; font-weight: 800; color: #10b981; margin: 0.25rem 0;" id="fin-gross-vol">৳ --</div>
        <div style="font-size: 0.72rem; color: var(--text-muted);">Fuel contribution across campus</div>
      </div>
      <div class="admin-stat-card">
        <div style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600;">AVG FARE PER SEAT</div>
        <div style="font-size: 1.6rem; font-weight: 800; color: #0284c7; margin: 0.25rem 0;">৳ 42.50</div>
        <div style="font-size: 0.72rem; color: var(--text-muted);">Standardized corridor rate</div>
      </div>
      <div class="admin-stat-card">
        <div style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600;">STUDENT SAVINGS</div>
        <div style="font-size: 1.6rem; font-weight: 800; color: #f59e0b; margin: 0.25rem 0;" id="fin-savings-est">৳ --</div>
        <div style="font-size: 0.72rem; color: var(--text-muted);">Saved vs commercial ride-hailing</div>
      </div>
      <div class="admin-stat-card">
        <div style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600;">PLATFORM FEE SURCHARGE</div>
        <div style="font-size: 1.6rem; font-weight: 800; color: var(--color-primary); margin: 0.25rem 0;">0%</div>
        <div style="font-size: 0.72rem; color: var(--text-muted);">100% Non-profit campus mobility</div>
      </div>
    </div>

    <!-- Cost Sharing Transactions Table -->
    <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 0;">
      <div style="padding: 1rem 1.25rem; border-bottom: 1px solid var(--border-color);">
        <h3 style="font-size: 0.95rem; font-weight: 700; color: var(--text-primary); margin: 0;">Recent Ride Fare-Sharing Settlements</h3>
      </div>
      <div class="table-responsive">
        <table class="table admin-table" style="width: 100%; font-size: 0.82rem; margin: 0;">
          <thead>
            <tr>
              <th>Ride Reference</th>
              <th>Campus Route</th>
              <th>Rider</th>
              <th>Fuel Contribution</th>
              <th>Settlement Method</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody id="uni-fin-table-body">
            <tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">Loading financial records...</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `;

  return renderUniAdminLayout("uni-finance", content, "Payments & Finance | University Admin");
}

export function initUniAdminFinanceEvents() {
  initUniAdminLayoutEvents();

  const tbody = document.getElementById("uni-fin-table-body");
  const refreshBtn = document.getElementById("uni-fin-refresh-btn");

  async function loadFinance() {
    if (!tbody) return;
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">Loading settlements...</td></tr>`;

    try {
      const dash = await UniAdminService.getDashboard();
      const ridesRes = await UniAdminService.getRides({ limit: 20 });
      const rides = ridesRes.items || [];

      const gross = dash.gross_sharing_volume || 0;
      const grossEl = document.getElementById("fin-gross-vol");
      const savingsEl = document.getElementById("fin-savings-est");

      if (grossEl) grossEl.textContent = `৳ ${gross.toLocaleString()}`;
      if (savingsEl) savingsEl.textContent = `৳ ${(gross * 2.8).toLocaleString()}`;

      if (rides.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">No ride settlements found.</td></tr>`;
        return;
      }

      tbody.innerHTML = rides.map(r => `
        <tr>
          <td style="font-family: monospace; font-weight: 700; color: var(--color-primary);">#RIDE-${r.id}</td>
          <td style="font-weight: 600; color: var(--text-primary);">${r.origin} ➔ ${r.destination}</td>
          <td style="color: var(--text-secondary);">${r.rider_name || 'Campus Rider'}</td>
          <td style="font-weight: 800; color: #10b981;">৳ ${r.price_per_seat || 40}</td>
          <td><span class="badge" style="background: rgba(13, 148, 136, 0.1); color: var(--color-primary); font-size: 0.7rem;">bKash / Cash</span></td>
          <td>
            <span class="badge" style="background: ${r.status === 'completed' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(99, 102, 241, 0.1)'}; color: ${r.status === 'completed' ? '#10b981' : '#6366f1'}; font-size: 0.7rem;">
              ${r.status === 'completed' ? 'Settled' : 'Pending'}
            </span>
          </td>
        </tr>
      `).join("");

    } catch (err) {
      console.error(err);
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: #ef4444; padding: 1.5rem;">Failed to load financial ledger: ${err.message}</td></tr>`;
    }
  }

  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      loadFinance();
      showAdminToast("Refreshing financial ledger...", "info");
    });
  }

  loadFinance();
}
