import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { UniAdminService } from "../../services/uniAdminService.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getUser, fetchWithAuth } from "../../utils/auth.js";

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

    <!-- University SaaS Subscription & Billing Card -->
    <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 0; margin-bottom: 1.25rem;">
      <div style="padding: 1rem 1.25rem; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;">
        <div>
          <h3 style="font-size: 0.98rem; font-weight: 800; color: var(--text-primary); margin: 0;">Platform Subscription &amp; Billing</h3>
          <p style="font-size: 0.75rem; color: var(--text-muted); margin: 0.15rem 0 0 0;">Subscribe or renew your campus portal plan and submit payment reference for verification.</p>
        </div>
        <button type="button" id="uni-open-pay-modal-btn" class="btn btn-primary btn-sm" style="font-weight: 700; font-size: 0.78rem; padding: 0.42rem 0.9rem; cursor: pointer;">
          + Pay / Renew Plan
        </button>
      </div>
      <div class="table-responsive">
        <table class="table admin-table" style="width: 100%; font-size: 0.82rem; margin: 0;">
          <thead>
            <tr>
              <th>Invoice No</th>
              <th>Plan &amp; Cycle</th>
              <th>Amount (BDT)</th>
              <th>Method</th>
              <th>Reference / Notes</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody id="uni-billing-tbody">
            <tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 1.25rem;">Loading subscription invoices...</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Pay / Subscribe Modal -->
    <div id="uni-sub-pay-modal" style="display: none; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.55); backdrop-filter: blur(4px); z-index: 1500; align-items: center; justify-content: center; padding: 1rem;">
      <div style="background: var(--bg-surface, #fff); border: 1px solid var(--border-color); border-radius: var(--radius-lg, 12px); width: 100%; max-width: 440px; padding: 1.5rem; box-shadow: 0 20px 40px rgba(0,0,0,0.2);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
          <h4 style="margin: 0; font-size: 1.05rem; font-weight: 800; color: var(--text-primary);">Subscribe / Pay Campus Fee</h4>
          <button type="button" id="uni-close-pay-modal" style="border: none; background: transparent; font-size: 1.2rem; cursor: pointer; color: var(--text-muted);">✕</button>
        </div>
        <form id="uni-sub-pay-form" style="display: flex; flex-direction: column; gap: 0.85rem;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
            <div>
              <label style="display: block; font-size: 0.78rem; font-weight: 700; margin-bottom: 0.25rem;">Plan</label>
              <select id="uni-pay-plan" class="form-control" style="width: 100%;">
                <option value="Starter">Starter (৳10,000/mo)</option>
                <option value="Standard" selected>Standard (৳15,000/mo)</option>
                <option value="Enterprise">Enterprise (৳1,50,000/yr)</option>
              </select>
            </div>
            <div>
              <label style="display: block; font-size: 0.78rem; font-weight: 700; margin-bottom: 0.25rem;">Cycle</label>
              <select id="uni-pay-cycle" class="form-control" style="width: 100%;">
                <option value="Monthly">Monthly</option>
                <option value="Yearly">Yearly</option>
              </select>
            </div>
          </div>
          <div>
            <label style="display: block; font-size: 0.78rem; font-weight: 700; margin-bottom: 0.25rem;">Payment Method</label>
            <select id="uni-pay-method" class="form-control" style="width: 100%;">
              <option value="bKash Merchant">bKash Merchant</option>
              <option value="Nagad">Nagad</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Cheque">Cheque</option>
            </select>
          </div>
          <div>
            <label style="display: block; font-size: 0.78rem; font-weight: 700; margin-bottom: 0.25rem;">Transaction ID / Bank Reference</label>
            <input type="text" id="uni-pay-ref" class="form-control" placeholder="e.g. TRX8A92K10 or Bank Ref #" style="width: 100%;" required />
          </div>
          <div style="display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 0.35rem;">
            <button type="button" id="uni-cancel-pay-modal" class="btn btn-outline btn-sm">Cancel</button>
            <button type="submit" class="btn btn-primary btn-sm" style="font-weight: 700;">Submit Payment</button>
          </div>
        </form>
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

  async function loadUniBilling() {
    const billTbody = document.getElementById("uni-billing-tbody");
    if (!billTbody) return;
    try {
      const resp = await fetchWithAuth("/api/v1/uni-admin/billing");
      if (!resp.ok) throw new Error("Failed to load billing");
      const data = await resp.json();
      const invoices = data.invoices || [];
      if (invoices.length === 0) {
        billTbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 1.25rem;">No subscription invoices yet. Click <strong>+ Pay / Renew Plan</strong> to subscribe.</td></tr>`;
        return;
      }
      billTbody.innerHTML = invoices.map((inv) => {
        const badgeStyle = inv.status === "Paid"
          ? "background: rgba(16, 185, 129, 0.14); color: #059669;"
          : "background: rgba(245, 158, 11, 0.14); color: #d97706;";
        return `
          <tr>
            <td style="font-weight: 700;">${inv.invoice_no}</td>
            <td>${inv.plan_name} (${inv.billing_cycle})</td>
            <td style="font-weight: 700;">BDT ${Number(inv.amount_bdt || 0).toLocaleString()}</td>
            <td>${inv.payment_method}</td>
            <td style="color: var(--text-muted);">${inv.notes || "--"}</td>
            <td><span class="badge" style="${badgeStyle} font-weight: 700; font-size: 0.72rem;">${inv.status}</span></td>
          </tr>
        `;
      }).join("");
    } catch (e) {
      billTbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 1.25rem;">Unable to load billing records.</td></tr>`;
    }
  }

  const payModal = document.getElementById("uni-sub-pay-modal");
  const openPayBtn = document.getElementById("uni-open-pay-modal-btn");
  const closePayBtn = document.getElementById("uni-close-pay-modal");
  const cancelPayBtn = document.getElementById("uni-cancel-pay-modal");
  const closePayModal = () => { if (payModal) payModal.style.display = "none"; };
  if (openPayBtn && payModal) openPayBtn.addEventListener("click", () => { payModal.style.display = "flex"; });
  if (closePayBtn) closePayBtn.addEventListener("click", closePayModal);
  if (cancelPayBtn) cancelPayBtn.addEventListener("click", closePayModal);

  const payPlan = document.getElementById("uni-pay-plan");
  const payCycle = document.getElementById("uni-pay-cycle");
  if (payPlan && payCycle) {
    payPlan.addEventListener("change", () => {
      payCycle.value = payPlan.value === "Enterprise" ? "Yearly" : "Monthly";
    });
  }

  const payForm = document.getElementById("uni-sub-pay-form");
  if (payForm) {
    payForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const resp = await fetchWithAuth("/api/v1/uni-admin/billing/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            plan_name: document.getElementById("uni-pay-plan").value,
            billing_cycle: document.getElementById("uni-pay-cycle").value,
            payment_method: document.getElementById("uni-pay-method").value,
            transaction_ref: document.getElementById("uni-pay-ref").value.trim(),
          }),
        });
        if (!resp.ok) {
          const err = await resp.json().catch(() => ({}));
          throw new Error(err.detail || "Failed to submit payment");
        }
        showAdminToast("Payment submitted! Super Admin will verify & approve.", "success");
        payForm.reset();
        closePayModal();
        loadUniBilling();
      } catch (err) {
        showAdminToast(`Error: ${err.message}`, "error");
      }
    });
  }

  loadUniBilling();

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
