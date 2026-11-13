import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { showAdminToast } from "../../utils/adminToast.js";
import {
  renderPageHeader,
  renderFilterBar,
  renderStatusBadge,
  renderFutureNotice,
  renderEmptyState,
} from "../../components/AdminUI.js";

/**
 * Enterprise Payment, Cost Sharing & Promotion Management Views
 * Handles Area 14 (Payments & Cost Management) and Area 15 (Promotions & Coupons)
 */
export function renderAdminPaymentsPage(subpage = "overview") {
  const activeSidebarTab =
    subpage === "cost-sharing"
      ? "pay-cost-sharing"
      : subpage === "history"
      ? "pay-history"
      : subpage === "pending"
      ? "pay-pending"
      : subpage === "refunds"
      ? "pay-refunds"
      : subpage === "settings"
      ? "pay-settings"
      : "pay-overview";

  const title =
    subpage === "cost-sharing"
      ? "Cost-Sharing Contributions"
      : subpage === "history"
      ? "Settlement & Payment History"
      : subpage === "pending"
      ? "Pending Peer Settlements"
      : subpage === "refunds"
      ? "Peer Refund Disputations"
      : subpage === "settings"
      ? "Cost-Sharing Contribution Parameters"
      : "Financial & Cost-Sharing Overview";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Fuel cost-sharing oversight, non-commercial peer contributions, and payout thresholds.",
    breadcrumbs: [
      { label: "Payments", href: "#/admin/payments" },
      { label: title },
    ],
  });

  const filterBarHtml = renderFilterBar({
    tabs: [
      { id: "overview", label: "Overview", href: "#/admin/payments" },
      { id: "cost-sharing", label: "Cost Sharing", href: "#/admin/payments/cost-sharing" },
      { id: "history", label: "History", href: "#/admin/payments/history" },
      { id: "pending", label: "Pending", href: "#/admin/payments/pending" },
      { id: "refunds", label: "Refunds", href: "#/admin/payments/refunds" },
      { id: "settings", label: "Settings", href: "#/admin/payments/settings" },
    ],
    activeTab: subpage,
  });

  const noticeHtml = renderFutureNotice(
    "Peer Fuel Cost-Sharing & Digital Gateway Pipeline",
    "Phase 4 / 5",
    "Automated bKash/Nagad fuel cost splitting and direct non-commercial peer settlements are scheduled for subsequent phases. Varsity Chaka operates strictly as an institutional cost-sharing platform, not a commercial taxi business."
  );

  let bodyContent = "";

  if (subpage === "settings") {
    bodyContent = `
      <div class="card" style="padding: 2rem;">
        <h4 style="font-size: 1.1rem; margin: 0 0 1rem 0; color: var(--secondary);">Fuel Contribution Limits</h4>
        <div class="admin-detail-grid">
          <div class="admin-detail-item">
            <span class="admin-detail-label">Commercial Profit Factor</span>
            <span class="admin-detail-val" style="color:#059669;">0% (Strict Cost-Sharing Only)</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Base Fuel Splitting Rate</span>
            <span class="admin-detail-val">BDT 4.50 / km (Ashulia Corridor)</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Maximum Commuter Fare Cap</span>
            <span class="admin-detail-val">BDT 120.00 maximum per single trip</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Supported Methods</span>
            <span class="admin-detail-val">Cash on Campus &bull; Future MFS (bKash/Nagad)</span>
          </div>
        </div>
      </div>
    `;
  } else {
    bodyContent = renderEmptyState({
      title: "No Financial Records",
      message: "Fuel cost-sharing ledgers will populate when student rides are completed in future phases.",
    });
  }

  const content = `
    ${headerHtml}
    ${noticeHtml}
    ${filterBarHtml}
    ${bodyContent}
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

export function renderAdminPromotionsPage(subpage = "overview") {
  const activeSidebarTab =
    subpage === "active"
      ? "promo-active"
      : subpage === "coupons"
      ? "promo-coupons"
      : subpage === "history"
      ? "promo-history"
      : "promo-overview";

  const title =
    subpage === "active"
      ? "Active Campus Campaigns"
      : subpage === "coupons"
      ? "Subsidized Campus Coupons"
      : subpage === "history"
      ? "Campaign Archive"
      : "Promotions & Campus Subsidies";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Student commuter subsidy programs, campus launch incentives, and discount codes.",
    breadcrumbs: [
      { label: "Promotions", href: "#/admin/promotions" },
      { label: title },
    ],
  });

  const filterBarHtml = renderFilterBar({
    tabs: [
      { id: "overview", label: "Overview", href: "#/admin/promotions" },
      { id: "active", label: "Active", href: "#/admin/promotions/active" },
      { id: "coupons", label: "Coupons", href: "#/admin/promotions/coupons" },
      { id: "history", label: "History", href: "#/admin/promotions/history" },
    ],
    activeTab: subpage,
  });

  const content = `
    ${headerHtml}
    ${filterBarHtml}

    <div class="card" style="padding: 1.75rem; border-left: 4px solid var(--primary); margin-bottom: 1.5rem;">
      <h4 style="font-size: 1.05rem; margin: 0 0 0.35rem 0;">DIU Ashulia Launch Subsidy Program</h4>
      <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0 0 0.75rem 0;">
        First 100 verified Daffodil International University students receive campus commute badges and cost subsidy matching.
      </p>
      <span class="badge badge-live">Campaign Live</span>
    </div>
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

export function initAdminPaymentsEvents() {
  initAdminLayoutEvents();
}

export function initAdminPromotionsEvents() {
  initAdminLayoutEvents();
}

