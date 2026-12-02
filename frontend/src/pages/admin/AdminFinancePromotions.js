import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { fetchWithAuth } from "../../utils/auth.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { modernConfirm } from "../../utils/modalDialog.js";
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
      ? "Fuel Fare-Sharing Contributions"
      : subpage === "history"
      ? "Peer Settlement & Trip Ledgers"
      : subpage === "settings"
      ? "Pricing & Fuel Splitting Benchmark"
      : subpage === "gateways"
      ? "Payment Gateway Integration Status"
      : "Financial & Fare-Sharing Oversight";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Fuel fare-sharing oversight, non-commercial peer contributions, and digital gateway status.",
    breadcrumbs: [
      { label: "Payments", href: "#/admin/payments" },
      { label: title },
    ],
  });

  const filterBarHtml = renderFilterBar({
    tabs: [
      { id: "overview", label: "Financial Overview", href: "#/admin/payments" },
      { id: "cost-sharing", label: "Fare-Sharing Ledgers", href: "#/admin/payments/cost-sharing" },
      { id: "history", label: "Settlement History", href: "#/admin/payments/history" },
      { id: "gateways", label: "MFS Gateways", href: "#/admin/payments/gateways" },
      { id: "settings", label: "Pricing Parameters", href: "#/admin/payments/settings" },
    ],
    activeTab: subpage,
  });

  let bodyContent = "";

  if (subpage === "settings") {
    bodyContent = `
      <div class="card" style="padding: 2rem; max-width:720px;">
        <h4 style="font-size: 1.1rem; margin: 0 0 0.5rem 0; color: var(--secondary);">Fare-Sharing &amp; Fuel Pricing Engine</h4>
        <p style="font-size: 0.85rem; color: var(--text-muted); margin: 0 0 1.5rem 0;">
          Parameters configured strictly under non-commercial peer fuel sharing principles. Commercial taxi profit margins are capped at 0.0%.
        </p>
        <div class="admin-detail-grid">
          <div class="admin-detail-item">
            <span class="admin-detail-label">Commercial Profit Factor</span>
            <span class="admin-detail-val" style="color:#059669; font-weight:700;">0.00% (Strict Fare-Sharing Only)</span>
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
          <p style="font-size:0.85rem; color:var(--text-muted); margin:0 0 0.75rem 0;">Automated MFS wallet settlements for cashless student fare sharing.</p>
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
      <div id="finance-kpis-container" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
        <div class="card" style="padding: 1.25rem;">
          <div style="font-size: 0.8rem; color: var(--text-muted);">Total Shared Fuel Contributions</div>
          <div id="kpi-fuel-total" style="font-size: 1.8rem; font-weight: 800; color: #059669;">--</div>
          <div style="font-size:0.75rem; color:var(--text-muted); margin-top:0.25rem;">Verified completed peer trips</div>
        </div>
        <div class="card" style="padding: 1.25rem;">
          <div style="font-size: 0.8rem; color: var(--text-muted);">Completed Settled Rides</div>
          <div id="kpi-completed-rides" style="font-size: 1.8rem; font-weight: 800; color: var(--secondary);">--</div>
          <div style="font-size:0.75rem; color:var(--text-muted); margin-top:0.25rem;">100% peer fare-sharing</div>
        </div>
        <div class="card" style="padding: 1.25rem;">
          <div style="font-size: 0.8rem; color: var(--text-muted);">Average Trip Contribution</div>
          <div id="kpi-avg-contribution" style="font-size: 1.8rem; font-weight: 800; color: var(--primary);">--</div>
          <div style="font-size:0.75rem; color:var(--text-muted); margin-top:0.25rem;">Benchmark: BDT 40-70 / commute</div>
        </div>
        <div class="card" style="padding: 1.25rem;">
          <div style="font-size: 0.8rem; color: var(--text-muted);">Platform Commercial Fee</div>
          <div style="font-size: 1.8rem; font-weight: 800; color: #64748b;">BDT 0.00</div>
          <div style="font-size:0.75rem; color:#059669; font-weight:600; margin-top:0.25rem;">Non-Profit Institutional Policy</div>
        </div>
      </div>

      <div class="card" style="padding: 1.5rem;">
        <h4 style="font-size: 1rem; margin: 0 0 1rem 0;">Recent Settled Fare-Sharing Transactions</h4>
        <div class="admin-table-container">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Trip ID</th>
                <th>Rider</th>
                <th>Passenger</th>
                <th>Corridor</th>
                <th>Fuel Contribution</th>
                <th>Payment Mode</th>
                <th>Settlement Status</th>
              </tr>
            </thead>
            <tbody id="finance-recent-tbody">
              <tr><td colspan="7" style="text-align:center; padding:2rem; color:var(--text-muted);">Loading transactions...</td></tr>
            </tbody>
          </table>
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
    ${headerHtml}
    ${filterBarHtml}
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

      const txResp = await fetchWithAuth("/api/v1/admin/finance/transactions?limit=10");
      if (txResp.ok) {
        const txData = await txResp.json();
        const tbody = document.getElementById("finance-recent-tbody");
        if (tbody) {
          if (txData.transactions.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2rem; color:var(--text-muted);">No completed transactions yet.</td></tr>`;
          } else {
            tbody.innerHTML = txData.transactions
              .map(
                (t) => `
              <tr>
                <td style="font-weight:700;">#${t.ride_id}</td>
                <td><strong>${t.rider_name}</strong></td>
                <td>${t.passenger_name}</td>
                <td>${t.corridor}</td>
                <td style="font-weight:700; color:#059669;">BDT ${t.contribution_bdt.toFixed(2)}</td>
                <td><span style="font-size:0.8rem; color:var(--text-muted);">${t.payment_method}</span></td>
                <td><span class="badge badge-verified">${t.status}</span></td>
              </tr>
            `
              )
              .join("");
          }
        }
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
                message: "Settled peer fare sharing transactions will appear here.",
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
        if (await modernConfirm(`Are you sure you want to delete promo code ${code}?`, "Delete Promotion")) {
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

export function initAdminPaymentsEvents() {
  initAdminLayoutEvents();

  const hash = window.location.hash;
  const subpage = hash.split("/")[3] || "overview";
  loadFinanceData(subpage);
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
