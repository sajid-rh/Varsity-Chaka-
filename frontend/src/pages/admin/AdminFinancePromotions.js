import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { fetchWithAuth } from "../../utils/auth.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getBrandLogoUrl } from "../../utils/branding.js";
import {
  renderPageHeader,
  renderFilterBar,
  renderEmptyState,
} from "../../components/AdminUI.js";

/**
 * Enterprise Financial, Cost-Sharing & Promotions Views
 */
export function renderAdminPaymentsPage(subpage = "overview") {
  const activeSidebarTab =
    subpage === "cost-sharing"
      ? "pay-cost-sharing"
      : subpage === "history"
      ? "pay-history"
      : subpage === "settings"
      ? "pay-settings"
      : subpage === "gateways"
      ? "pay-gateways"
      : "pay-overview";

  const title =
    subpage === "cost-sharing"
      ? "Fuel Cost-Sharing Contributions"
      : subpage === "history"
      ? "Peer Settlement & Trip Ledgers"
      : subpage === "settings"
      ? "Pricing & Fuel Splitting Benchmark"
      : subpage === "gateways"
      ? "Payment Gateway Integration Status"
      : "Financial & Cost-Sharing Oversight";

  const topBarHtml = `
    <div class="admin-filter-bar" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 1.25rem;">
      <div style="display: flex; align-items: center; gap: 0.75rem;">
        <button
          id="finance-toolbar-back-btn"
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
          <h3 style="font-size: 1.25rem; margin: 0; color: #0f172a;">${title}</h3>
          <p style="font-size: 0.88rem; color: #0f172a; margin: 0.25rem 0 0 0; opacity: 0.8;">
            Fuel cost-sharing oversight, non-commercial peer contributions, and transaction records.
          </p>
        </div>
      </div>

      <div style="display: flex; gap: 0.55rem; align-items: center; flex-wrap: wrap;">
        <button id="finance-refresh-btn" class="btn btn-outline btn-sm" style="display: flex; align-items: center; gap: 0.4rem; color: #0f172a; border-color: var(--border-subtle); font-weight: 600;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
          <span>Refresh</span>
        </button>
      </div>
    </div>
  `;

  let bodyContent = "";

  if (subpage === "settings") {
    bodyContent = `
      <div class="card" style="padding: 2rem; max-width:720px;">
        <h4 style="font-size: 1.1rem; margin: 0 0 0.5rem 0; color: var(--secondary);">Cost-Sharing &amp; Fuel Pricing Engine</h4>
        <p style="font-size: 0.85rem; color: var(--text-muted); margin: 0 0 1.5rem 0;">
          Parameters configured strictly under non-commercial peer fuel sharing principles. Commercial taxi profit margins are capped at 0.0%.
        </p>
        <div class="admin-detail-grid">
          <div class="admin-detail-item">
            <span class="admin-detail-label">Commercial Profit Factor</span>
            <span class="admin-detail-val" style="color:#059669; font-weight:700;">0.00% (Strict Cost-Sharing Only)</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Fuel Octane Benchmark</span>
            <span class="admin-detail-val">BDT 125.00 / Liter</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Motorcycle Mileage Standard</span>
            <span class="admin-detail-val">35.0 KM / Liter</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Calculated Base Rate</span>
            <span class="admin-detail-val" style="color:var(--primary); font-weight:700;">~ BDT 3.57 - 4.50 / km</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Maximum Single Trip Cap</span>
            <span class="admin-detail-val">BDT 120.00 max per student</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Platform Service Fee</span>
            <span class="admin-detail-val">BDT 0.00 (Zero platform deduction)</span>
          </div>
        </div>
      </div>
    `;
  } else if (subpage === "gateways") {
    bodyContent = `
      <div class="grid grid-2" style="gap: 1.5rem;">
        <div class="card" style="padding: 1.5rem; border-left: 4px solid #059669;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem;">
            <h5 style="margin:0; font-size:1rem;">Campus Peer Fuel Sharing (Cash)</h5>
            <span class="badge badge-verified">OPERATIONAL</span>
          </div>
          <p style="font-size:0.85rem; color:var(--text-muted); margin:0 0 0.75rem 0;">Direct commuter cash handover upon completed trip on campus corridors.</p>
          <div style="font-size:0.8rem; color:#059669; font-weight:600;">Active Across All 99 University Campuses</div>
        </div>

        <div class="card" style="padding: 1.5rem; border-left: 4px solid #d97706;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem;">
            <h5 style="margin:0; font-size:1rem;">bKash Merchant Payment Gateway</h5>
            <span class="badge badge-pending">KEYS PENDING</span>
          </div>
          <p style="font-size:0.85rem; color:var(--text-muted); margin:0 0 0.75rem 0;">Automated MFS wallet settlements for cashless student cost sharing.</p>
          <div style="font-size:0.8rem; color:var(--text-muted);">Status: Sandbox credentials ready; awaiting enterprise merchant contract approval.</div>
        </div>

        <div class="card" style="padding: 1.5rem; border-left: 4px solid #d97706;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem;">
            <h5 style="margin:0; font-size:1rem;">Nagad Digital Payment Gateway</h5>
            <span class="badge badge-pending">KEYS PENDING</span>
          </div>
          <p style="font-size:0.85rem; color:var(--text-muted); margin:0 0 0.75rem 0;">Direct postal digital bank disbursement for commuter fuel contributions.</p>
          <div style="font-size:0.8rem; color:var(--text-muted);">Status: Gateway SDK integrated; live merchant token disabled.</div>
        </div>
      </div>
    `;
  } else if (subpage === "overview") {
    bodyContent = `
      <!-- Sub-navigation Tabs: University SaaS Billing vs Student Fuel Cost-Sharing -->
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 1.25rem;">
        <div id="finance-mode-tabs" style="display: inline-flex; background: var(--bg-subtle); padding: 3px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); gap: 3px;">
          <button type="button" class="fin-mode-tab active" data-tab="saas" style="padding: 0.42rem 0.95rem; font-size: 0.82rem; font-weight: 700; border: none; border-radius: var(--radius-sm); background: var(--bg-card); color: #0f172a; cursor: pointer; box-shadow: 0 1px 2px rgba(0,0,0,0.06);">University SaaS Billing</button>
          <button type="button" class="fin-mode-tab" data-tab="fuel" style="padding: 0.42rem 0.95rem; font-size: 0.82rem; font-weight: 600; border: none; border-radius: var(--radius-sm); background: transparent; color: var(--text-muted); cursor: pointer;">Student Fuel Cost-Sharing</button>
        </div>
        <button type="button" id="open-create-uni-invoice-btn" class="btn btn-primary btn-sm" style="font-weight: 700; font-size: 0.8rem; padding: 0.45rem 0.95rem; border-radius: var(--radius-md); cursor: pointer;">
          + Create University Invoice
        </button>
      </div>

      <!-- TAB 1: UNIVERSITY SAAS BILLING -->
      <div id="finance-tab-saas">
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 1rem; margin-bottom: 1.35rem;">
          <div class="card" style="padding: 1.15rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #0f172a; letter-spacing: 0.04em;">Total SaaS Revenue (Paid)</div>
            <div id="saas-kpi-revenue" style="font-size: 1.7rem; font-weight: 800; color: #059669; margin-top: 0.25rem;">BDT 0.00</div>
          </div>
          <div class="card" style="padding: 1.15rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #0f172a; letter-spacing: 0.04em;">Pending / Due Amount</div>
            <div id="saas-kpi-pending" style="font-size: 1.7rem; font-weight: 800; color: #d97706; margin-top: 0.25rem;">BDT 0.00</div>
          </div>
          <div class="card" style="padding: 1.15rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #0f172a; letter-spacing: 0.04em;">Paid Invoices</div>
            <div id="saas-kpi-paid-count" style="font-size: 1.7rem; font-weight: 800; color: #0f172a; margin-top: 0.25rem;">0</div>
          </div>
          <div class="card" style="padding: 1.15rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #0f172a; letter-spacing: 0.04em;">Pending Invoices</div>
            <div id="saas-kpi-pending-count" style="font-size: 1.7rem; font-weight: 800; color: #0f172a; margin-top: 0.25rem;">0</div>
          </div>
        </div>

        <div class="admin-table-container">
          <table class="admin-table">
            <thead>
              <tr>
                <th style="color: #0f172a;">Invoice No</th>
                <th style="color: #0f172a;">University</th>
                <th style="color: #0f172a;">Plan &amp; Cycle</th>
                <th style="color: #0f172a;">Amount (BDT)</th>
                <th style="color: #0f172a;">Payment Method</th>
                <th style="color: #0f172a;">Status</th>
                <th style="text-align: right; color: #0f172a;">Action</th>
              </tr>
            </thead>
            <tbody id="saas-invoices-tbody">
              <tr><td colspan="7" style="text-align:center; padding:2rem; color:#0f172a;">Loading university billing ledger...</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- TAB 2: STUDENT FUEL COST-SHARING -->
      <div id="finance-tab-fuel" style="display: none;">
        <div id="finance-kpis-container" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
          <div class="card" style="padding: 1.15rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #0f172a; letter-spacing: 0.04em;">Total Shared Fuel Contributions</div>
            <div id="kpi-fuel-total" style="font-size: 1.75rem; font-weight: 800; color: #0f172a; margin-top: 0.25rem;">--</div>
          </div>
          <div class="card" style="padding: 1.15rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #0f172a; letter-spacing: 0.04em;">Completed Settled Rides</div>
            <div id="kpi-completed-rides" style="font-size: 1.75rem; font-weight: 800; color: #0f172a; margin-top: 0.25rem;">--</div>
          </div>
          <div class="card" style="padding: 1.15rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #0f172a; letter-spacing: 0.04em;">Average Trip Contribution</div>
            <div id="kpi-avg-contribution" style="font-size: 1.75rem; font-weight: 800; color: #0f172a; margin-top: 0.25rem;">--</div>
          </div>
          <div class="card" style="padding: 1.15rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #0f172a; letter-spacing: 0.04em;">Platform Commercial Fee</div>
            <div style="font-size: 1.75rem; font-weight: 800; color: #0f172a; margin-top: 0.25rem;">BDT 0.00</div>
          </div>
        </div>

        <div class="admin-table-container">
          <table class="admin-table">
            <thead>
              <tr>
                <th style="color: #0f172a;">Trip ID</th>
                <th style="color: #0f172a;">Rider</th>
                <th style="color: #0f172a;">Passenger</th>
                <th style="color: #0f172a;">Corridor</th>
                <th style="color: #0f172a;">Fuel Contribution</th>
                <th style="color: #0f172a;">Payment Mode</th>
                <th style="color: #0f172a;">Settlement Status</th>
              </tr>
            </thead>
            <tbody id="finance-recent-tbody">
              <tr><td colspan="7" style="text-align:center; padding:2rem; color:#0f172a;">Loading transactions...</td></tr>
            </tbody>
          </table>
          <div id="finance-recent-footer" style="padding: 0.75rem 1.25rem; border-top: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem;"></div>
        </div>
      </div>

      <!-- Create University Invoice Modal -->
      <div id="uni-billing-modal" style="display: none; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.55); backdrop-filter: blur(4px); z-index: 1500; align-items: center; justify-content: center; padding: 1rem;">
        <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); width: 100%; max-width: 480px; padding: 1.5rem; box-shadow: var(--shadow-xl);">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
            <h4 style="margin: 0; font-size: 1.08rem; font-weight: 800; color: #0f172a;">Create University SaaS Invoice</h4>
            <button type="button" id="close-uni-invoice-modal" style="border: none; background: transparent; font-size: 1.2rem; cursor: pointer; color: var(--text-muted);">✕</button>
          </div>
          <form id="uni-billing-form" style="display: flex; flex-direction: column; gap: 0.85rem;">
            <div>
              <label style="display: block; font-size: 0.8rem; font-weight: 700; color: #0f172a; margin-bottom: 0.25rem;">University</label>
              <select id="bill-uni-id" class="form-control" style="width: 100%;" required></select>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
              <div>
                <label style="display: block; font-size: 0.8rem; font-weight: 700; color: #0f172a; margin-bottom: 0.25rem;">Subscription Plan</label>
                <select id="bill-plan" class="form-control" style="width: 100%;">
                  <option value="Starter">Starter</option>
                  <option value="Standard" selected>Standard</option>
                  <option value="Enterprise">Enterprise</option>
                </select>
              </div>
              <div>
                <label style="display: block; font-size: 0.8rem; font-weight: 700; color: #0f172a; margin-bottom: 0.25rem;">Billing Cycle</label>
                <select id="bill-cycle" class="form-control" style="width: 100%;">
                  <option value="Monthly">Monthly</option>
                  <option value="Yearly">Yearly</option>
                </select>
              </div>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
              <div>
                <label style="display: block; font-size: 0.8rem; font-weight: 700; color: #0f172a; margin-bottom: 0.25rem;">Amount (BDT)</label>
                <input type="number" id="bill-amount" class="form-control" value="15000" min="500" step="100" style="width: 100%;" required />
              </div>
              <div>
                <label style="display: block; font-size: 0.8rem; font-weight: 700; color: #0f172a; margin-bottom: 0.25rem;">Payment Method</label>
                <select id="bill-method" class="form-control" style="width: 100%;">
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="bKash Merchant">bKash Merchant</option>
                  <option value="Nagad">Nagad</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>
            </div>
            <div>
              <label style="display: block; font-size: 0.8rem; font-weight: 700; color: #0f172a; margin-bottom: 0.25rem;">Initial Status</label>
              <select id="bill-status" class="form-control" style="width: 100%;">
                <option value="Pending">Pending (Due)</option>
                <option value="Paid">Paid</option>
                <option value="Overdue">Overdue</option>
              </select>
            </div>
            <div>
              <label style="display: block; font-size: 0.8rem; font-weight: 700; color: #0f172a; margin-bottom: 0.25rem;">Notes (Optional)</label>
              <input type="text" id="bill-notes" class="form-control" placeholder="e.g. Semester license fee" style="width: 100%;" />
            </div>
            <div style="display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 0.35rem;">
              <button type="button" id="cancel-uni-invoice-modal" class="btn btn-outline btn-sm">Cancel</button>
              <button type="submit" class="btn btn-primary btn-sm" style="font-weight: 700;">Save Invoice</button>
            </div>
          </form>
        </div>
      </div>
    `;
  } else {
    bodyContent = `
      <div class="admin-table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Trip ID</th>
              <th>Offering Rider</th>
              <th>Passenger</th>
              <th>Corridor &amp; Route</th>
              <th>Fuel Contribution</th>
              <th>Settlement Method</th>
              <th>Status</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody id="finance-tx-tbody">
            <tr><td colspan="8" style="text-align:center; padding:2rem; color:var(--text-muted);">Loading transactions...</td></tr>
          </tbody>
        </table>
      </div>
    `;
  }

  const content = `
    ${topBarHtml}
    ${bodyContent}
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

/**
 * Enterprise Promotions & Voucher Management Views
 */
export function renderAdminPromotionsPage() {
  const activeSidebarTab = "promotions";
  const title = "Promotions & Fuel Subsidies";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Manage university promotional vouchers, peer fuel subsidies, and campus discounts.",
    breadcrumbs: [
      { label: "Promotions", href: "#/admin/promotions" },
      { label: title },
    ],
  });

  const content = `
    ${headerHtml}

    <div style="display:grid; grid-template-columns: 340px 1fr; gap: 1.5rem; align-items: start;">
      <!-- Create Promotion Form -->
      <div class="card" style="padding: 1.5rem;">
        <h4 style="font-size: 1rem; margin: 0 0 1rem 0; color: var(--secondary);">Create Fuel Voucher</h4>
        <form id="promo-form" style="display: flex; flex-direction: column; gap: 1rem;">
          <div>
            <label style="font-size:0.82rem; font-weight:700; display:block; margin-bottom:0.25rem;">Voucher Code</label>
            <input type="text" id="promo-code" class="form-control" placeholder="e.g. CAMPUS50" style="width:100%; font-size:0.88rem; text-transform:uppercase;" required />
          </div>

          <div>
            <label style="font-size:0.82rem; font-weight:700; display:block; margin-bottom:0.25rem;">Description</label>
            <input type="text" id="promo-desc" class="form-control" placeholder="e.g. Autumn Semester Corridor Discount" style="width:100%; font-size:0.88rem;" required />
          </div>

          <div>
            <label style="font-size:0.82rem; font-weight:700; display:block; margin-bottom:0.25rem;">Discount Value (BDT)</label>
            <input type="number" id="promo-discount" class="form-control" placeholder="50" min="5" max="200" style="width:100%; font-size:0.88rem;" required />
          </div>

          <div>
            <label style="font-size:0.82rem; font-weight:700; display:block; margin-bottom:0.25rem;">Validity Date</label>
            <input type="text" id="promo-validity" class="form-control" placeholder="Dec 31, 2026" style="width:100%; font-size:0.88rem;" />
          </div>

          <button type="submit" id="submit-promo-btn" class="btn btn-primary btn-sm" style="width:100%;">Create Voucher</button>
        </form>
      </div>

      <!-- Active Promotions Table -->
      <div class="card" style="padding: 1.5rem;">
        <h4 style="font-size: 1rem; margin: 0 0 1rem 0;">Active Campus Promotions</h4>
        <div class="admin-table-container">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Voucher Code</th>
                <th>Description</th>
                <th>Discount</th>
                <th>Valid Until</th>
                <th>Times Used</th>
                <th>Status</th>
                <th style="text-align: right;">Action</th>
              </tr>
            </thead>
            <tbody id="admin-promos-tbody">
              <tr><td colspan="7" style="text-align:center; padding:2rem; color:var(--text-muted);">Loading promotional codes...</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

/**
 * Loads Finance Overview and Transactions
 */
async function loadFinanceData(subpage = "overview") {
  if (subpage === "overview") {
    try {
      const resp = await fetchWithAuth("/api/v1/admin/finance/overview");
      if (resp.ok) {
        const d = await resp.json();
        const fTotal = document.getElementById("kpi-fuel-total");
        const cRides = document.getElementById("kpi-completed-rides");
        const aContrib = document.getElementById("kpi-avg-contribution");
        if (fTotal) fTotal.textContent = `BDT ${d.total_fuel_contributions_bdt.toFixed(2)}`;
        if (cRides) cRides.textContent = d.completed_cost_sharing_rides;
        if (aContrib) aContrib.textContent = `BDT ${d.average_contribution_per_ride_bdt.toFixed(2)}`;
      }

      const txResp = await fetchWithAuth("/api/v1/admin/finance/transactions?limit=200");
      if (txResp.ok) {
        const txData = await txResp.json();
        const allTx = txData.transactions || [];
        let txPage = 1;
        const PAGE_SIZE = 10;

        function drawRecentTx() {
          const tbody = document.getElementById("finance-recent-tbody");
          const footer = document.getElementById("finance-recent-footer");
          if (!tbody) return;

          if (allTx.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2rem; color:#0f172a;">No completed transactions yet.</td></tr>`;
            if (footer) footer.innerHTML = `<span style="color: #0f172a;">Showing <strong>0</strong> transactions</span>`;
            return;
          }

          const totalCount = allTx.length;
          const totalPages = Math.ceil(totalCount / PAGE_SIZE) || 1;
          if (txPage > totalPages) txPage = totalPages;
          if (txPage < 1) txPage = 1;
          const startIndex = (txPage - 1) * PAGE_SIZE;
          const endIndex = Math.min(startIndex + PAGE_SIZE, totalCount);
          const pageItems = allTx.slice(startIndex, endIndex);

          tbody.innerHTML = pageItems
            .map(
              (t) => `
            <tr>
              <td style="font-weight:700; color:#0f172a;">#${t.ride_id}</td>
              <td><strong style="color:#0f172a;">${t.rider_name}</strong></td>
              <td style="color:#0f172a;">${t.passenger_name}</td>
              <td style="color:#0f172a;">${t.corridor}</td>
              <td style="font-weight:700; color:#0f172a;">BDT ${t.contribution_bdt.toFixed(2)}</td>
              <td><span style="font-size:0.8rem; color:#0f172a;">${t.payment_method}</span></td>
              <td><span class="badge" style="background:#f1f5f9; color:#0f172a; border:1px solid #cbd5e1; font-weight:700; font-size:0.72rem;">${t.status}</span></td>
            </tr>
          `
            )
            .join("");

          if (footer) {
            footer.innerHTML = `
              <div style="font-size: 0.82rem; color: #0f172a; font-weight: 500;">
                Showing <strong style="color: #0f172a; font-weight: 700;">${startIndex + 1}</strong> to <strong style="color: #0f172a; font-weight: 700;">${endIndex}</strong> of <strong style="color: #0f172a; font-weight: 700;">${totalCount}</strong> transactions
              </div>
              ${totalPages > 1 ? `
                <div class="admin-pagination" style="display: flex; align-items: center; gap: 0.35rem;">
                  <button type="button" id="fin-page-prev" class="btn btn-outline btn-sm" style="padding: 0.35rem 0.75rem; font-size: 0.78rem; font-weight: 600; color: #0f172a; border-radius: var(--radius-md); ${txPage <= 1 ? "opacity: 0.4; cursor: not-allowed;" : "cursor: pointer;"}" ${txPage <= 1 ? "disabled" : ""}>&laquo; Prev</button>
                  ${Array.from({ length: totalPages }, (_, i) => i + 1).map(p => `
                    <button type="button" class="btn btn-sm admin-fin-page-num-btn" data-page="${p}" style="min-width: 32px; height: 32px; padding: 0 0.5rem; font-size: 0.8rem; font-weight: ${p === txPage ? "800" : "600"}; border-radius: var(--radius-md); ${p === txPage ? "background: #0f172a; color: #ffffff; border: 1px solid #0f172a;" : "background: var(--bg-card); color: #0f172a; border: 1px solid var(--border-subtle); cursor: pointer;"}">${p}</button>
                  `).join("")}
                  <button type="button" id="fin-page-next" class="btn btn-outline btn-sm" style="padding: 0.35rem 0.75rem; font-size: 0.78rem; font-weight: 600; color: #0f172a; border-radius: var(--radius-md); ${txPage >= totalPages ? "opacity: 0.4; cursor: not-allowed;" : "cursor: pointer;"}" ${txPage >= totalPages ? "disabled" : ""}>Next &raquo;</button>
                </div>
              ` : ""}
            `;
            document.getElementById("fin-page-prev")?.addEventListener("click", () => {
              if (txPage > 1) { txPage--; drawRecentTx(); }
            });
            document.getElementById("fin-page-next")?.addEventListener("click", () => {
              if (txPage < totalPages) { txPage++; drawRecentTx(); }
            });
            document.querySelectorAll(".admin-fin-page-num-btn").forEach(btn => {
              btn.addEventListener("click", (e) => {
                const p = parseInt(e.currentTarget.getAttribute("data-page"), 10);
                if (p && p !== txPage) { txPage = p; drawRecentTx(); }
              });
            });
          }
        }

        drawRecentTx();
      }
    } catch (e) {
      console.error("Finance overview error:", e);
    }
  } else if (subpage === "cost-sharing" || subpage === "history") {
    const tbody = document.getElementById("finance-tx-tbody");
    if (!tbody) return;

    try {
      const resp = await fetchWithAuth("/api/v1/admin/finance/transactions?limit=50");
      if (!resp.ok) throw new Error("Failed to load transactions.");
      const data = await resp.json();

      if (data.transactions.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="8" style="padding:0;">
              ${renderEmptyState({
                title: "No transactions on record",
                message: "Settled peer cost sharing transactions will appear here.",
              })}
            </td>
          </tr>
        `;
        return;
      }

      tbody.innerHTML = data.transactions
        .map((t) => {
          const dateFormatted = t.completed_at
            ? new Date(t.completed_at).toLocaleString("en-US", {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })
            : "Recent";

          return `
            <tr>
              <td style="font-weight:700;">#${t.ride_id}</td>
              <td><strong>${t.rider_name}</strong></td>
              <td>${t.passenger_name}</td>
              <td>
                <div style="font-weight:600; font-size:0.85rem;">${t.corridor}</div>
                <div style="font-size:0.75rem; color:var(--text-muted);">${t.origin} &rarr; ${t.destination}</div>
              </td>
              <td style="font-weight:700; color:#059669;">BDT ${t.contribution_bdt.toFixed(2)}</td>
              <td><span style="font-size:0.8rem; color:var(--text-muted);">${t.payment_method}</span></td>
              <td><span class="badge badge-verified">${t.status}</span></td>
              <td style="font-size:0.8rem; color:var(--text-muted);">${dateFormatted}</td>
            </tr>
          `;
        })
        .join("");
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="8" style="color:#dc2626; text-align:center; padding:2rem;">Error: ${err.message}</td></tr>`;
    }
  }
}

/**
 * Loads Promotions
 */
async function loadPromotions() {
  const tbody = document.getElementById("admin-promos-tbody");
  if (!tbody) return;

  try {
    const resp = await fetchWithAuth("/api/v1/admin/promotions");
    if (!resp.ok) throw new Error("Failed to load promotions.");
    const promos = await resp.json();

    if (promos.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2rem; color:var(--text-muted);">No active promotion codes found.</td></tr>`;
      return;
    }

    tbody.innerHTML = promos
      .map(
        (p) => `
      <tr>
        <td><strong style="color:var(--primary); font-size:0.95rem;">${p.code}</strong></td>
        <td>${p.description}</td>
        <td style="font-weight:700; color:#059669;">BDT ${p.discount_bdt.toFixed(2)}</td>
        <td style="font-size:0.85rem; color:var(--text-muted);">${p.valid_until}</td>
        <td style="font-size:0.85rem;">${p.times_used} / ${p.max_uses}</td>
        <td>
          <span class="badge ${p.is_active ? "badge-live" : "badge-suspended"}">
            ${p.is_active ? "ACTIVE" : "INACTIVE"}
          </span>
        </td>
        <td style="text-align: right;">
          <div style="display:inline-flex; gap:0.35rem;">
            <button class="btn btn-sm btn-outline toggle-promo-btn" data-code="${p.code}" data-active="${p.is_active}">
              ${p.is_active ? "Deactivate" : "Activate"}
            </button>
            <button class="btn btn-sm btn-danger delete-promo-btn" data-code="${p.code}">
              Delete
            </button>
          </div>
        </td>
      </tr>
    `
      )
      .join("");

    document.querySelectorAll(".toggle-promo-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const code = btn.getAttribute("data-code");
        const currentActive = btn.getAttribute("data-active") === "true";
        try {
          const uResp = await fetchWithAuth(`/api/v1/admin/promotions/${code}/status?is_active=${!currentActive}`, {
            method: "PATCH",
          });
          if (!uResp.ok) throw new Error("Status update failed.");
          showAdminToast(`Promotion ${code} updated.`, "success");
          loadPromotions();
        } catch (e) {
          showAdminToast(e.message, "error");
        }
      });
    });

    document.querySelectorAll(".delete-promo-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const code = btn.getAttribute("data-code");
        if (confirm(`Are you sure you want to delete promo code ${code}?`)) {
          try {
            const dResp = await fetchWithAuth(`/api/v1/admin/promotions/${code}`, { method: "DELETE" });
            if (!dResp.ok) throw new Error("Delete failed.");
            showAdminToast(`Promotion ${code} deleted.`, "success");
            loadPromotions();
          } catch (e) {
            showAdminToast(e.message, "error");
          }
        }
      });
    });
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="7" style="color:#dc2626; text-align:center; padding:2rem;">Error: ${err.message}</td></tr>`;
  }
}

async function loadUniversityBilling() {
  const tbody = document.getElementById("saas-invoices-tbody");
  if (!tbody) return;
  try {
    const resp = await fetchWithAuth("/api/v1/admin/finance/university-billing");
    if (!resp.ok) throw new Error("Failed to load university billing");
    const data = await resp.json();
    const s = data.summary || {};

    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setTxt("saas-kpi-revenue", `BDT ${(s.total_revenue_bdt || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}`);
    setTxt("saas-kpi-pending", `BDT ${(s.pending_amount_bdt || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}`);
    setTxt("saas-kpi-paid-count", s.paid_invoices ?? 0);
    setTxt("saas-kpi-pending-count", s.pending_invoices ?? 0);

    const uniSelect = document.getElementById("bill-uni-id");
    if (uniSelect && Array.isArray(data.universities)) {
      uniSelect.innerHTML = data.universities
        .map((u) => `<option value="${u.id}">${u.name} (${u.slug.toUpperCase()})</option>`)
        .join("");
    }

    const invoices = data.invoices || [];
    if (invoices.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2rem; color:var(--text-muted);">No university invoices created yet. Click <strong>+ Create University Invoice</strong> to record a subscription.</td></tr>`;
      return;
    }

    tbody.innerHTML = invoices.map((inv) => {
      const badgeStyle = inv.status === "Paid"
        ? "background: rgba(16, 185, 129, 0.14); color: #059669;"
        : inv.status === "Overdue"
          ? "background: rgba(239, 68, 68, 0.14); color: #dc2626;"
          : "background: rgba(245, 158, 11, 0.14); color: #d97706;";
      return `
        <tr>
          <td style="font-weight: 700; color: #0f172a;">${inv.invoice_no}</td>
          <td><strong style="color: #0f172a;">${inv.university_name}</strong></td>
          <td style="color: #0f172a;">${inv.plan_name} <span style="font-size:0.75rem; color:var(--text-muted);">(${inv.billing_cycle})</span></td>
          <td style="font-weight: 700; color: #0f172a;">BDT ${Number(inv.amount_bdt || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}</td>
          <td style="color: #0f172a; font-size: 0.82rem;">${inv.payment_method}</td>
          <td><span class="badge" style="${badgeStyle} font-weight: 700; font-size: 0.72rem;">${inv.status}</span></td>
          <td style="text-align: right; white-space: nowrap;">
            ${inv.status !== "Paid" ? `<button type="button" class="btn btn-sm saas-mark-paid-btn" data-id="${inv.id}" style="background:#059669; color:#fff; border:none; padding:0.28rem 0.6rem; font-size:0.74rem; font-weight:700; border-radius:var(--radius-sm); cursor:pointer; margin-right:0.35rem;">Mark Paid</button>` : ""}
            <button type="button" class="btn btn-outline btn-sm saas-print-inv-btn" data-id="${inv.id}" style="color:#0f172a; border-color:var(--border-subtle); padding:0.28rem 0.55rem; font-size:0.74rem; font-weight:600; border-radius:var(--radius-sm); cursor:pointer; margin-right:0.35rem;">Print</button>
            <button type="button" class="btn btn-outline btn-sm saas-delete-inv-btn" data-id="${inv.id}" style="color:#dc2626; border-color:rgba(239,68,68,0.3); padding:0.28rem 0.55rem; font-size:0.74rem; font-weight:600; border-radius:var(--radius-sm); cursor:pointer;">Delete</button>
          </td>
        </tr>
      `;
    }).join("");

    tbody.querySelectorAll(".saas-mark-paid-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        const r = await fetchWithAuth(`/api/v1/admin/finance/university-billing/${id}/mark-paid`, { method: "PATCH" });
        if (r.ok) {
          showAdminToast("Invoice marked as Paid!", "success");
          loadUniversityBilling();
        } else {
          showAdminToast("Failed to update invoice", "error");
        }
      });
    });

    tbody.querySelectorAll(".saas-print-inv-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = parseInt(btn.getAttribute("data-id"), 10);
        const inv = invoices.find((x) => x.id === id);
        if (!inv) return;
        const win = window.open("", "_blank", "width=760,height=620");
        if (!win) {
          showAdminToast("Please allow popups to print invoice", "warning");
          return;
        }
        const dateStr = inv.created_at ? new Date(inv.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : new Date().toLocaleDateString();
        const rawLogo = getBrandLogoUrl();
        const resolvedLogo = rawLogo.startsWith("data:") || rawLogo.startsWith("http")
          ? rawLogo
          : new URL(rawLogo, window.location.origin).href;
        win.document.write(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>Invoice ${inv.invoice_no}</title>
            <style>
              body { font-family: Arial, sans-serif; color: #0f172a; padding: 36px; max-width: 680px; margin: 0 auto; }
              .head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #e2e8f0; padding-bottom: 18px; margin-bottom: 24px; }
              .brand { font-size: 22px; font-weight: 800; color: #0f172a; }
              .brand span { color: #0284c7; }
              .meta { text-align: right; font-size: 13px; color: #475569; }
              .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 22px; }
              table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
              th, td { text-align: left; padding: 11px 10px; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
              th { background: #f1f5f9; font-size: 12px; text-transform: uppercase; color: #475569; }
              .total { text-align: right; font-size: 18px; font-weight: 800; }
              .badge { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; background: ${inv.status === "Paid" ? "#dcfce7" : "#fef3c7"}; color: ${inv.status === "Paid" ? "#166534" : "#92400e"}; }
              @media print { .no-print { display: none; } }
            </style>
          </head>
          <body>
            <div class="head">
              <div>
                <img src="${resolvedLogo}" alt="Logo" style="height: 48px; width: auto; object-fit: contain; display: block;" />
              </div>
              <div class="meta">
                <div style="font-weight:700; font-size:15px; color:#0f172a;">INVOICE</div>
                <div>${inv.invoice_no}</div>
                <div>Date: ${dateStr}</div>
              </div>
            </div>
            <div class="box">
              <div style="font-size:11px; text-transform:uppercase; color:#64748b; font-weight:700;">Billed To</div>
              <div style="font-size:16px; font-weight:700; margin-top:4px;">${inv.university_name}</div>
              <div style="font-size:13px; color:#475569; margin-top:4px;">Payment Method: <strong>${inv.payment_method}</strong> &nbsp;|&nbsp; Status: <span class="badge">${inv.status}</span></div>
            </div>
            <table>
              <thead>
                <tr><th>Description</th><th>Billing Cycle</th><th style="text-align:right;">Amount</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td>Varsity Chaka Campus Portal — <strong>${inv.plan_name} Plan</strong>${inv.notes ? `<br><small style="color:#64748b;">${inv.notes}</small>` : ""}</td>
                  <td>${inv.billing_cycle}</td>
                  <td style="text-align:right; font-weight:700;">BDT ${Number(inv.amount_bdt || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}</td>
                </tr>
              </tbody>
            </table>
            <div class="total">Total: BDT ${Number(inv.amount_bdt || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}</div>
            <div class="no-print" style="margin-top:28px; text-align:center;">
              <button onclick="window.print()" style="background:#0f172a; color:#fff; border:none; padding:10px 22px; border-radius:6px; font-weight:700; cursor:pointer;">Print / Save as PDF</button>
            </div>
          </body>
          </html>
        `);
        win.document.close();
      });
    });

    tbody.querySelectorAll(".saas-delete-inv-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        const r = await fetchWithAuth(`/api/v1/admin/finance/university-billing/${id}`, { method: "DELETE" });
        if (r.ok) {
          showAdminToast("Invoice deleted", "info");
          loadUniversityBilling();
        } else {
          showAdminToast("Failed to delete invoice", "error");
        }
      });
    });
  } catch (e) {
    console.error("University billing load error:", e);
  }
}

export function initAdminPaymentsEvents() {
  initAdminLayoutEvents();

  const hash = window.location.hash;
  const subpage = hash.split("/")[3] || "overview";
  loadFinanceData(subpage);
  if (subpage === "overview") {
    loadUniversityBilling();
  }

  document.querySelectorAll("#finance-mode-tabs .fin-mode-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("#finance-mode-tabs .fin-mode-tab").forEach((t) => {
        t.classList.remove("active");
        t.style.background = "transparent";
        t.style.color = "var(--text-muted)";
        t.style.boxShadow = "none";
      });
      tab.classList.add("active");
      tab.style.background = "var(--bg-card)";
      tab.style.color = "#0f172a";
      tab.style.boxShadow = "0 1px 2px rgba(0,0,0,0.06)";

      const mode = tab.getAttribute("data-tab");
      const saasEl = document.getElementById("finance-tab-saas");
      const fuelEl = document.getElementById("finance-tab-fuel");
      if (saasEl) saasEl.style.display = mode === "saas" ? "block" : "none";
      if (fuelEl) fuelEl.style.display = mode === "fuel" ? "block" : "none";
    });
  });

  const modal = document.getElementById("uni-billing-modal");
  const openModalBtn = document.getElementById("open-create-uni-invoice-btn");
  const closeModalBtn = document.getElementById("close-uni-invoice-modal");
  const cancelModalBtn = document.getElementById("cancel-uni-invoice-modal");
  const closeModal = () => { if (modal) modal.style.display = "none"; };
  if (openModalBtn && modal) openModalBtn.addEventListener("click", () => { modal.style.display = "flex"; });
  if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
  if (cancelModalBtn) cancelModalBtn.addEventListener("click", closeModal);

  const planSelect = document.getElementById("bill-plan");
  const cycleSelect = document.getElementById("bill-cycle");
  const amountInput = document.getElementById("bill-amount");
  if (planSelect && cycleSelect && amountInput) {
    planSelect.addEventListener("change", () => {
      if (planSelect.value === "Starter") {
        cycleSelect.value = "Monthly";
        amountInput.value = "10000";
      } else if (planSelect.value === "Standard") {
        cycleSelect.value = "Monthly";
        amountInput.value = "15000";
      } else if (planSelect.value === "Enterprise") {
        cycleSelect.value = "Yearly";
        amountInput.value = "150000";
      }
    });
  }

  const billingForm = document.getElementById("uni-billing-form");
  if (billingForm) {
    billingForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const resp = await fetchWithAuth("/api/v1/admin/finance/university-billing", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            university_id: parseInt(document.getElementById("bill-uni-id").value, 10),
            plan_name: document.getElementById("bill-plan").value,
            billing_cycle: document.getElementById("bill-cycle").value,
            amount_bdt: parseFloat(document.getElementById("bill-amount").value || "15000"),
            payment_method: document.getElementById("bill-method").value,
            status: document.getElementById("bill-status").value,
            notes: document.getElementById("bill-notes").value,
          }),
        });
        if (!resp.ok) {
          const err = await resp.json().catch(() => ({}));
          throw new Error(err.detail || "Failed to create invoice");
        }
        showAdminToast("University invoice created!", "success");
        billingForm.reset();
        closeModal();
        loadUniversityBilling();
      } catch (err) {
        showAdminToast(`Error: ${err.message}`, "error");
      }
    });
  }

  const backBtn = document.getElementById("finance-toolbar-back-btn");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.hash = "#/admin/dashboard";
      }
    });
  }

  const refreshBtn = document.getElementById("finance-refresh-btn");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      loadFinanceData(subpage);
      showAdminToast("Financial records refreshed.", "info");
    });
  }
}

export function initAdminPromotionsEvents() {
  initAdminLayoutEvents();

  loadPromotions();

  const form = document.getElementById("promo-form");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const code = document.getElementById("promo-code")?.value?.trim().toUpperCase();
      const desc = document.getElementById("promo-desc")?.value?.trim();
      const discount = parseFloat(document.getElementById("promo-discount")?.value || "0");
      const validity = document.getElementById("promo-validity")?.value?.trim() || "Ongoing";

      try {
        const resp = await fetchWithAuth("/api/v1/admin/promotions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code,
            description: desc,
            discount_bdt: discount,
            valid_until: validity,
            max_uses: 100,
          }),
        });

        if (!resp.ok) {
          const err = await resp.json().catch(() => ({}));
          throw new Error(err.detail || "Failed to create voucher.");
        }

        showAdminToast(`Voucher ${code} created successfully!`, "success");
        form.reset();
        loadPromotions();
      } catch (err) {
        showAdminToast(`Error: ${err.message}`, "error");
      }
    });
  }
}
