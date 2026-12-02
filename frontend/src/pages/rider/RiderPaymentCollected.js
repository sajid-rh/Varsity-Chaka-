/**
 * Varsity Chaka - Rider Payment Collected Page
 * 
 * Tracks payments actually received from passengers across:
 *  - bKash Mobile Financial Services
 *  - Bank Transfers / Card Payments
 *  - Direct Cash on Commute
 * 
 * Strictly pulls real records from /api/v1/payments/rider-collected.
 * Only confirmed, settled receipts contribute to Received KPI totals.
 */

import { fetchWithAuth, isAuthenticated, getUser } from "../../utils/auth.js";
import { t } from "../../utils/i18n.js";
import { modernAlert } from "../../utils/modalDialog.js";

let currentFilter = {
  method: "all",
  status: "all",
  search: "",
};

export function renderRiderPaymentCollectedPage() {
  if (!isAuthenticated()) {
    return `
      <section class="section text-center" style="padding: 4rem 1rem;">
        <h2>Authentication Required</h2>
        <a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a>
      </section>
    `;
  }

  return `
    <div class="rider-payment-collected-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1100px; margin: 0 auto; padding: 0 1rem;">
        
        <!-- 4 Compact KPI Summary Cards -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
          
          <!-- Total Received -->
          <div class="card" style="padding: 1.25rem 1.4rem; border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 12px; background: var(--bg-card, #ffffff); box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
              <span style="font-size: 11px; font-weight: 700; color: var(--text-muted, #64748b); text-transform: uppercase; letter-spacing: 0.5px; font-family: Inter, sans-serif;">
                Total Received
              </span>
              <span style="width: 24px; height: 24px; border-radius: 6px; background: var(--bg-subtle, #f1f5f9); color: var(--text-main, #0f172a); display: inline-flex; align-items: center; justify-content: center;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
              </span>
            </div>
            <div id="kpi-total-received" style="font-size: 26px; font-weight: 800; color: var(--text-main, #0f172a); font-family: Inter, sans-serif; line-height: 1.2;">৳0</div>
            <div id="kpi-net-share-sub" style="font-size: 11px; color: var(--text-muted, #64748b); margin-top: 4px; font-weight: 600;">Net Rider (95%): ৳0 • System (5%): ৳0</div>
          </div>

          <!-- bKash Received -->
          <div class="card" style="padding: 1.25rem 1.4rem; border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 12px; background: var(--bg-card, #ffffff); box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
              <span style="font-size: 11px; font-weight: 700; color: var(--text-muted, #64748b); text-transform: uppercase; letter-spacing: 0.5px; font-family: Inter, sans-serif;">
                bKash Received
              </span>
              <span style="width: 24px; height: 24px; border-radius: 6px; background: var(--bg-subtle, #f1f5f9); color: var(--text-main, #0f172a); display: inline-flex; align-items: center; justify-content: center; font-weight: 800; font-size: 11px;">
                bK
              </span>
            </div>
            <div id="kpi-bkash-received" style="font-size: 26px; font-weight: 800; color: var(--text-main, #0f172a); font-family: Inter, sans-serif; line-height: 1.2;">৳0</div>
          </div>

          <!-- Bank Received -->
          <div class="card" style="padding: 1.25rem 1.4rem; border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 12px; background: var(--bg-card, #ffffff); box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
              <span style="font-size: 11px; font-weight: 700; color: var(--text-muted, #64748b); text-transform: uppercase; letter-spacing: 0.5px; font-family: Inter, sans-serif;">
                Bank Received
              </span>
              <span style="width: 24px; height: 24px; border-radius: 6px; background: var(--bg-subtle, #f1f5f9); color: var(--text-main, #0f172a); display: inline-flex; align-items: center; justify-content: center;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg>
              </span>
            </div>
            <div id="kpi-bank-received" style="font-size: 26px; font-weight: 800; color: var(--text-main, #0f172a); font-family: Inter, sans-serif; line-height: 1.2;">৳0</div>
          </div>

          <!-- Cash Received -->
          <div class="card" style="padding: 1.25rem 1.4rem; border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 12px; background: var(--bg-card, #ffffff); box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
              <span style="font-size: 11px; font-weight: 700; color: var(--text-muted, #64748b); text-transform: uppercase; letter-spacing: 0.5px; font-family: Inter, sans-serif;">
                Cash Received
              </span>
              <span style="width: 24px; height: 24px; border-radius: 6px; background: var(--bg-subtle, #f1f5f9); color: var(--text-main, #0f172a); display: inline-flex; align-items: center; justify-content: center;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"></rect><circle cx="12" cy="12" r="2"></circle><path d="M6 12h.01M18 12h.01"></path></svg>
              </span>
            </div>
            <div id="kpi-cash-received" style="font-size: 26px; font-weight: 800; color: var(--text-main, #0f172a); font-family: Inter, sans-serif; line-height: 1.2;">৳0</div>
          </div>

        </div>

        <!-- Filter Controls Bar -->
        <div class="card" style="padding: 1rem 1.25rem; border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 12px; background: var(--bg-card, #ffffff); margin-bottom: 1.25rem; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;">
            
            <!-- Method Tabs -->
            <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;" id="payment-method-filters" role="tablist">
              <button class="btn btn-sm method-filter-btn" data-method="all" style="font-size: 12px; padding: 6px 12px; border-radius: 6px; font-weight: 600; background: #0284c7; color: #ffffff; border: 1px solid #0284c7;">
                All Methods
              </button>
              <button class="btn btn-sm btn-outline method-filter-btn" data-method="bkash" style="font-size: 12px; padding: 6px 12px; border-radius: 6px; font-weight: 600;">
                bKash
              </button>
              <button class="btn btn-sm btn-outline method-filter-btn" data-method="bank_card" style="font-size: 12px; padding: 6px 12px; border-radius: 6px; font-weight: 600;">
                Bank Transfer
              </button>
              <button class="btn btn-sm btn-outline method-filter-btn" data-method="cash" style="font-size: 12px; padding: 6px 12px; border-radius: 6px; font-weight: 600;">
                Cash Handover
              </button>
            </div>

            <!-- Status Dropdown & Search -->
            <div style="display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;">
              <select id="payment-status-select" style="padding: 6px 10px; font-size: 12px; border-radius: 6px; border: 1px solid var(--border-subtle, #cbd5e1); background: var(--bg-card, #ffffff); color: var(--text-main, #0f172a); font-family: Inter, sans-serif; font-weight: 600;">
                <option value="all">All Statuses</option>
                <option value="completed">Received (Confirmed)</option>
                <option value="pending">Pending Confirmation</option>
                <option value="refunded">Refunded / Reversed</option>
              </select>

              <div style="position: relative;">
                <input 
                  type="text" 
                  id="payment-search-input" 
                  placeholder="Search passenger, TRX ID, route..." 
                  style="padding: 6px 10px 6px 28px; font-size: 12px; border-radius: 6px; border: 1px solid var(--border-subtle, #cbd5e1); background: var(--bg-card, #ffffff); color: var(--text-main, #0f172a); font-family: Inter, sans-serif; width: 220px;"
                />
                <span style="position: absolute; left: 8px; top: 50%; transform: translateY(-50%); color: #94a3b8; display: flex; align-items: center; pointer-events: none;">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                </span>
              </div>
            </div>

          </div>
        </div>

        <!-- Payment Transaction History Table -->
        <div class="card" style="padding: 0; border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 12px; background: var(--bg-card, #ffffff); overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
          
          <div style="padding: 1rem 1.5rem; border-bottom: 1px solid var(--border-subtle, #e2e8f0); display: flex; justify-content: space-between; align-items: center; background: var(--bg-subtle, #f8fafc);">
            <div>
              <h3 style="font-size: 14px; font-weight: 700; color: var(--text-main, #0f172a); margin: 0; font-family: Inter, sans-serif;">
                Payment Transaction History
              </h3>
            </div>
            <div id="payment-table-count" style="font-size: 12px; color: var(--text-muted, #64748b); font-weight: 600;">
              Loading transactions...
            </div>
          </div>

          <div id="payment-table-container" style="overflow-x: auto;">
            <div style="padding: 3rem 1rem; text-align: center; color: var(--text-muted, #64748b); font-size: 13px; font-family: Inter, sans-serif;">
              Loading collected payment ledger...
            </div>
          </div>

        </div>

      </div>
    </div>
  `;
}

export async function initRiderPaymentCollectedEvents() {
  const container = document.getElementById("payment-table-container");
  if (!container) return;

  currentFilter = {
    method: "all",
    status: "all",
    search: "",
  };

  // Wire Method Buttons
  document.querySelectorAll(".method-filter-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      document.querySelectorAll(".method-filter-btn").forEach((b) => {
        b.style.background = "transparent";
        b.style.color = "var(--text-main, #334155)";
        b.style.borderColor = "var(--border-subtle, #cbd5e1)";
      });
      btn.style.background = "#0284c7";
      btn.style.color = "#ffffff";
      btn.style.borderColor = "#0284c7";

      currentFilter.method = btn.getAttribute("data-method") || "all";
      loadPaymentData();
    });
  });

  // Wire Status Select
  const statusSelect = document.getElementById("payment-status-select");
  if (statusSelect) {
    statusSelect.addEventListener("change", (e) => {
      currentFilter.status = e.target.value;
      loadPaymentData();
    });
  }

  // Wire Search Input
  const searchInput = document.getElementById("payment-search-input");
  if (searchInput) {
    let debounceTimer = null;
    searchInput.addEventListener("input", (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        currentFilter.search = e.target.value.trim().toLowerCase();
        loadPaymentData();
      }, 250);
    });
  }

  // Initial Load
  await loadPaymentData();
}

async function loadPaymentData() {
  const container = document.getElementById("payment-table-container");
  if (!container) return;

  try {
    let url = `/api/v1/payments/rider-collected?limit=100`;
    if (currentFilter.method && currentFilter.method !== "all") {
      url += `&method=${encodeURIComponent(currentFilter.method)}`;
    }
    if (currentFilter.status && currentFilter.status !== "all") {
      url += `&status=${encodeURIComponent(currentFilter.status)}`;
    }

    const res = await fetchWithAuth(url);
    if (!res.ok) {
      container.innerHTML = `
        <div style="padding: 2.5rem 1rem; text-align: center; color: #ef4444; font-size: 13px;">
          Failed to load payment transactions. Please try refreshing the page.
        </div>
      `;
      return;
    }

    const data = await res.json();
    const summary = data.summary || {
      total_received: 0,
      bkash_received: 0,
      bank_received: 0,
      cash_received: 0,
    };

    // Update Summary KPI Cards
    const elTotal = document.getElementById("kpi-total-received");
    const elBkash = document.getElementById("kpi-bkash-received");
    const elBank = document.getElementById("kpi-bank-received");
    const elCash = document.getElementById("kpi-cash-received");

    if (elTotal) elTotal.textContent = `৳${summary.total_received.toLocaleString()}`;
    const elNetSub = document.getElementById("kpi-net-share-sub");
    if (elNetSub) {
      const netVal = summary.rider_net_total != null ? summary.rider_net_total : Math.round(summary.total_received * 0.95 * 100) / 100;
      const feeVal = summary.platform_fee_total != null ? summary.platform_fee_total : Math.round(summary.total_received * 0.05 * 100) / 100;
      elNetSub.textContent = `Rider Share (95%): ৳${netVal} • System (5%): ৳${feeVal}`;
    }
    if (elBkash) elBkash.textContent = `৳${summary.bkash_received.toLocaleString()}`;
    if (elBank) elBank.textContent = `৳${summary.bank_received.toLocaleString()}`;
    if (elCash) elCash.textContent = `৳${summary.cash_received.toLocaleString()}`;

    let txs = data.transactions || [];

    // Apply Client-Side Search Filter if typed
    if (currentFilter.search) {
      const q = currentFilter.search;
      txs = txs.filter((t) => {
        const pName = (t.passenger_name || "").toLowerCase();
        const trx = (t.trx_id || "").toLowerCase();
        const route = (t.route || "").toLowerCase();
        const bookId = String(t.booking_id || "");
        return pName.includes(q) || trx.includes(q) || route.includes(q) || bookId.includes(q);
      });
    }

    const countEl = document.getElementById("payment-table-count");
    if (countEl) {
      countEl.textContent = `${txs.length} ${txs.length === 1 ? "transaction" : "transactions"}`;
    }

    if (txs.length === 0) {
      container.innerHTML = `
        <div style="padding: 3rem 1rem; text-align: center;">
          <div style="width: 48px; height: 48px; border-radius: 12px; background: rgba(56, 189, 248, 0.1); color: #0284c7; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"></path><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"></path><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"></path></svg>
          </div>
          <h4 style="font-size: 14px; font-weight: 700; color: var(--text-main, #0f172a); margin: 0;">No Payment Records Found</h4>
        </div>
      `;
      return;
    }

    // Render Table
    container.innerHTML = `
      <table class="table" style="width: 100%; border-collapse: collapse; font-family: Inter, sans-serif; font-size: 13px;">
        <thead>
          <tr style="border-bottom: 1px solid var(--border-subtle, #e2e8f0); text-align: left; color: var(--text-muted, #64748b); font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; background: var(--bg-subtle, #f8fafc);">
            <th style="padding: 10px 16px;">Transaction ID</th>
            <th style="padding: 10px 14px;">Booking Ref</th>
            <th style="padding: 10px 14px;">Passenger</th>
            <th style="padding: 10px 14px;">Route</th>
            <th style="padding: 10px 14px;">Payment Date</th>
            <th style="padding: 10px 14px;">Method</th>
            <th style="padding: 10px 14px; text-align: right;">Amount</th>
            <th style="padding: 10px 16px; text-align: center;">Status</th>
            <th style="padding: 10px 16px; text-align: right;">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${txs.map((tx) => renderTransactionRow(tx)).join("")}
        </tbody>
      </table>
    `;

    // Attach Cash Confirm Handlers
    container.querySelectorAll(".btn-confirm-cash-receipt").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        const bookingId = btn.getAttribute("data-booking-id");
        if (!bookingId) return;

        btn.disabled = true;
        btn.innerHTML = `<span style="display: inline-block; animation: spin 1s linear infinite;">⏳</span> Confirming...`;

        try {
          const confRes = await fetchWithAuth(`/api/v1/ride-requests/${bookingId}/cash-received`, {
            method: "POST",
            body: JSON.stringify({ confirm_arrival: true }),
          });
          if (confRes.ok) {
            await loadPaymentData();
          } else {
            const err = await confRes.json();
            await modernAlert(err.detail || "Unable to confirm cash receipt. Please ensure you have reached destination.");
            btn.disabled = false;
            btn.textContent = "Cash Received";
          }
        } catch (err) {
          await modernAlert("Network error confirming cash receipt.");
          btn.disabled = false;
          btn.textContent = "Cash Received";
        }
      });
    });

  } catch (err) {
    container.innerHTML = `
      <div style="padding: 2.5rem 1rem; text-align: center; color: #ef4444; font-size: 13px;">
        An unexpected error occurred while loading payment transactions.
      </div>
    `;
  }
}

function renderTransactionRow(tx) {
  // Method Badge
  let methodBadge = `<span style="font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 4px; background: #f1f5f9; color: #475569;">${tx.payment_method}</span>`;
  const m = (tx.payment_method || "").toLowerCase();
  if (m === "bkash") {
    methodBadge = `<span style="font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 4px; background: rgba(226, 19, 110, 0.1); color: #E2136E;">bKash (${tx.account_mask || "PIN"})</span>`;
  } else if (m === "bank_card" || m === "bank" || m === "card") {
    methodBadge = `<span style="font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 4px; background: rgba(79, 70, 229, 0.1); color: #4F46E5;">${tx.card_brand || "Bank Card"}</span>`;
  } else if (m === "cash") {
    methodBadge = `<span style="font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 4px; background: rgba(16, 185, 129, 0.1); color: #10b981;">Cash Handover</span>`;
  }

  // Status Badge
  let statusBadge = `<span style="font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 20px; background: rgba(16, 185, 129, 0.12); color: #10b981;">Received</span>`;
  const st = (tx.status || "").toLowerCase();
  if (st === "pending" || st === "awaiting_cash_confirmation") {
    statusBadge = `<span style="font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 20px; background: rgba(245, 158, 11, 0.15); color: #d97706;">Pending Confirmation</span>`;
  } else if (st === "failed") {
    statusBadge = `<span style="font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 20px; background: rgba(239, 68, 68, 0.15); color: #dc2626;">Failed</span>`;
  } else if (st === "refunded") {
    statusBadge = `<span style="font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 20px; background: rgba(100, 116, 139, 0.15); color: #475569;">Refunded</span>`;
  }

  // Format Date
  const dateStr = tx.confirmed_at || tx.created_at;
  const formattedDate = dateStr
    ? new Date(dateStr).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
    : "—";

  return `
    <tr style="border-bottom: 1px solid var(--border-subtle, #f1f5f9); transition: background 0.15s ease;">
      <!-- TRX ID -->
      <td style="padding: 12px 16px; font-family: monospace; font-size: 12px; font-weight: 600; color: #0284c7;">
        ${escapeHtml(tx.trx_id || `TRX-${tx.id}`)}
      </td>

      <!-- Booking Ref -->
      <td style="padding: 12px 14px; font-size: 12px; color: var(--text-main, #0f172a);">
        ${tx.booking_id ? `<span style="font-weight: 600;">#${tx.booking_id}</span>` : `<span style="color: #94a3b8;">Trip #${tx.ride_id || "—"}</span>`}
      </td>

      <!-- Passenger -->
      <td style="padding: 12px 14px;">
        <div style="font-weight: 600; color: var(--text-main, #0f172a); font-size: 13px;">${escapeHtml(tx.passenger_name || "Commuter")}</div>
        ${tx.passenger_phone ? `<div style="font-size: 11px; color: var(--text-muted, #64748b);">${escapeHtml(tx.passenger_phone)}</div>` : ""}
      </td>

      <!-- Route -->
      <td style="padding: 12px 14px; font-size: 12px; color: #334155; max-width: 220px;">
        <div style="font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(tx.route || "")}">
          ${escapeHtml(tx.route || "Campus Corridor")}
        </div>
        ${tx.corridor ? `<div style="font-size: 11px; color: #64748b;">${escapeHtml(tx.corridor)}</div>` : ""}
      </td>

      <!-- Payment Date -->
      <td style="padding: 12px 14px; font-size: 12px; color: var(--text-muted, #64748b); white-space: nowrap;">
        ${formattedDate}
      </td>

      <!-- Method -->
      <td style="padding: 12px 14px; white-space: nowrap;">
        ${methodBadge}
      </td>

      <!-- Amount -->
      <td style="padding: 12px 14px; text-align: right; font-weight: 800; font-size: 14px; color: var(--text-main, #0f172a); white-space: nowrap;">
        <div>৳${tx.amount_bdt}</div>
        <div style="font-size: 10.5px; font-weight: 600; color: #16A36A;">Rider: ৳${tx.rider_earnings_bdt != null ? tx.rider_earnings_bdt : (tx.amount_bdt * 0.95).toFixed(2)}</div>
        <div style="font-size: 10px; font-weight: 500; color: var(--text-muted, #64748b);">5% System: ৳${tx.platform_fee_bdt != null ? tx.platform_fee_bdt : (tx.amount_bdt * 0.05).toFixed(2)}</div>
      </td>

      <!-- Status -->
      <td style="padding: 12px 16px; text-align: center; white-space: nowrap;">
        ${statusBadge}
      </td>

      <!-- Actions -->
      <td style="padding: 12px 16px; text-align: right; white-space: nowrap;">
        ${tx.can_confirm_cash ? `
          <button 
            type="button" 
            class="btn btn-sm btn-confirm-cash-receipt" 
            data-booking-id="${tx.booking_id}"
            style="background: #10b981; color: white; border: none; padding: 4px 10px; font-size: 11px; font-weight: 700; border-radius: 6px; cursor: pointer;"
            title="Confirm cash payment received at destination"
          >
            Cash Received
          </button>
        ` : `
          <span style="font-size: 11px; color: #94a3b8;">—</span>
        `}
      </td>
    </tr>
  `;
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
