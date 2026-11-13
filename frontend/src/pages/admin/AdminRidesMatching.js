import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import {
  renderPageHeader,
  renderFilterBar,
  renderFutureNotice,
  renderEmptyState,
} from "../../components/AdminUI.js";

/**
 * Enterprise Ride Management & Ride Matching Views
 * Handles Area 7 (Ride Management) and Area 8 (Ride Matching)
 */
export function renderAdminRidesPage(subpage = "all") {
  const activeSidebarTab =
    subpage === "active"
      ? "rides-active"
      : subpage === "scheduled"
      ? "rides-scheduled"
      : subpage === "completed"
      ? "rides-completed"
      : subpage === "cancelled"
      ? "rides-cancelled"
      : subpage === "history"
      ? "rides-history"
      : "rides-all";

  const title =
    subpage === "active"
      ? "Active Campus Rides"
      : subpage === "scheduled"
      ? "Scheduled Commuter Rides"
      : subpage === "completed"
      ? "Completed Ride History"
      : subpage === "cancelled"
      ? "Cancelled Rides Audit"
      : subpage === "history"
      ? "Comprehensive Ride Log"
      : "Ride Management";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Commuter motorcycle ride schedules, campus corridors, and passenger cost-sharing records.",
    breadcrumbs: [
      { label: "Rides", href: "#/admin/rides" },
      { label: title },
    ],
  });

  const filterBarHtml = renderFilterBar({
    tabs: [
      { id: "all", label: "All Rides", href: "#/admin/rides" },
      { id: "active", label: "Active", href: "#/admin/rides/active" },
      { id: "scheduled", label: "Scheduled", href: "#/admin/rides/scheduled" },
      { id: "completed", label: "Completed", href: "#/admin/rides/completed" },
      { id: "cancelled", label: "Cancelled", href: "#/admin/rides/cancelled" },
      { id: "history", label: "History", href: "#/admin/rides/history" },
    ],
    activeTab: subpage,
    searchId: "ride-search-input",
    searchPlaceholder: "Search by rider, passenger, or route...",
  });

  const noticeHtml = renderFutureNotice(
    "Live Ride Telemetry & GPS Tracking",
    "Phase 4",
    "Real-time GPS ride matching, active transit monitoring, and automatic arrival detection are scheduled for Phase 4 implementation. The table below displays the structured schema ready for live trip ingestion."
  );

  const emptyStateHtml = renderEmptyState({
    title: `No ${subpage === "all" ? "current" : subpage} rides on record`,
    message: "Once Phase 4 is launched, peer ride offers and student commuter trips will automatically populate this dashboard.",
  });

  const content = `
    ${headerHtml}
    ${noticeHtml}
    ${filterBarHtml}

    <div class="admin-table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Trip ID &amp; Corridor</th>
            <th>Rider (Offering Peer)</th>
            <th>Passenger (Joined Peer)</th>
            <th>Pickup Location</th>
            <th>Destination (Campus)</th>
            <th>Departure Time</th>
            <th>Trip Status</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td colspan="7" style="padding: 0;">
              ${emptyStateHtml}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

export function renderAdminMatchingPage(subpage = "overview") {
  const activeSidebarTab =
    subpage === "active"
      ? "matching-active"
      : subpage === "pending"
      ? "matching-pending"
      : subpage === "history"
      ? "matching-history"
      : subpage === "rules"
      ? "matching-rules"
      : "matching-overview";

  const title =
    subpage === "active"
      ? "Active Corridor Matches"
      : subpage === "pending"
      ? "Pending Match Requests"
      : subpage === "history"
      ? "Match History & Analytics"
      : subpage === "rules"
      ? "Campus Matching Rules & Algorithms"
      : "Ride Matching Engine";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Route proximity matching, student peer verification checks, and corridor optimization.",
    breadcrumbs: [
      { label: "Matching", href: "#/admin/matching" },
      { label: title },
    ],
  });

  const filterBarHtml = renderFilterBar({
    tabs: [
      { id: "overview", label: "Overview", href: "#/admin/matching" },
      { id: "active", label: "Active Matches", href: "#/admin/matching/active" },
      { id: "pending", label: "Pending", href: "#/admin/matching/pending" },
      { id: "history", label: "History", href: "#/admin/matching/history" },
      { id: "rules", label: "Matching Rules", href: "#/admin/matching/rules" },
    ],
    activeTab: subpage,
  });

  let bodyContent = "";

  if (subpage === "rules") {
    bodyContent = `
      <div class="card" style="padding: 2rem;">
        <h4 style="font-size: 1.1rem; margin: 0 0 1rem 0; color: var(--secondary);">Configured Matching Algorithm Parameters</h4>
        <div class="admin-detail-grid">
          <div class="admin-detail-item">
            <span class="admin-detail-label">Institution Isolation</span>
            <span class="admin-detail-val">Strict 1:1 Domain Match (Only DIU with DIU)</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Maximum Rider Seat Allocation</span>
            <span class="admin-detail-val" style="color: #059669; font-weight: 700;">Strictly 1 Passenger</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Max Proximity Deviation</span>
            <span class="admin-detail-val">1.5 Kilometers off commuter corridor</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Gender Preference Filter</span>
            <span class="admin-detail-val">Optional (Student-configured preference)</span>
          </div>
        </div>
      </div>
    `;
  } else {
    bodyContent = `
      ${renderFutureNotice(
        "Automated Route Proximity Matching Engine",
        "Phase 4",
        "The algorithmic matching engine connecting riders and passengers on identical commuter paths will be deployed in Phase 4."
      )}
      ${renderEmptyState({
        title: "No Active Matches",
        message: "Matching queues will activate when student riders publish routes on campus corridors.",
      })}
    `;
  }

  const content = `
    ${headerHtml}
    ${filterBarHtml}
    ${bodyContent}
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

export function initAdminRidesEvents() {
  initAdminLayoutEvents();
}

export function initAdminMatchingEvents() {
  initAdminLayoutEvents();
}

