import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { fetchWithAuth } from "../../utils/auth.js";
import { showAdminToast } from "../../utils/adminToast.js";
import {
  renderPageHeader,
  renderFilterBar,
  renderStatusBadge,
  renderEmptyState,
} from "../../components/AdminUI.js";

let currentRidesState = {
  rides: [],
  total: 0,
  page: 1,
  limit: 25,
  status: "all",
  search: "",
  isLoading: false,
};

let currentMatchingState = {
  overview: null,
  requests: [],
  total: 0,
  status: "all",
  isLoading: false,
};

/**
 * Enterprise Ride Management & Oversight View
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
      : "Ride Management & Oversight";

  const content = `
    <!-- Horizontal Toolbar (Matching University & User Management) -->
    <div class="admin-users-filter-toolbar" style="margin-top: 0;">
      <button
        id="rides-toolbar-back-btn"
        class="admin-toolbar-back-btn"
        title="Go Back"
        aria-label="Go Back"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
      </button>

      <div id="rides-toolbar-total-badge" class="admin-toolbar-total-badge" style="background: #f8fafc !important; color: #0f172a !important; border: 1px solid #cbd5e1 !important; box-shadow: none !important;">
        <span style="width: 7px; height: 7px; border-radius: 50%; background: #0f172a; display: inline-block;"></span>
        <span style="color: #0f172a;">Total Rides:</span>
        <span id="rides-toolbar-total-count" style="font-weight: 800; font-size: 0.82rem; font-variant-numeric: tabular-nums; color: #0f172a;">--</span>
      </div>

      <div style="position: relative; flex: 1 1 180px; min-width: 140px; max-width: 320px;">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="position: absolute; left: 0.85rem; top: 50%; transform: translateY(-50%); color: #0f172a; pointer-events: none;">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input
          type="text"
          id="ride-search-input"
          class="form-control"
          placeholder="Search rider, corridor, origin, dest..."
          style="width: 100%; padding: 0.48rem 0.85rem 0.48rem 2.35rem; font-size: 0.84rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: #0f172a;"
        />
      </div>

      <div style="position: relative; display: flex; align-items: center; flex: 0 1 auto; max-width: 170px;">
        <select id="ride-status-filter" class="form-control" style="width: 100%; padding: 0.48rem 2rem 0.48rem 0.8rem; font-size: 0.82rem; font-weight: 500; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-card); color: #0f172a; cursor: pointer; appearance: none; -webkit-appearance: none;">
          <option value="all" ${subpage === "all" ? "selected" : ""}>All Statuses</option>
          <option value="active" ${subpage === "active" ? "selected" : ""}>Active</option>
          <option value="scheduled" ${subpage === "scheduled" ? "selected" : ""}>Scheduled</option>
          <option value="completed" ${subpage === "completed" ? "selected" : ""}>Completed</option>
          <option value="cancelled" ${subpage === "cancelled" ? "selected" : ""}>Cancelled</option>
        </select>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="position: absolute; right: 0.7rem; pointer-events: none; color: #0f172a;"><polyline points="6 9 12 15 18 9"></polyline></svg>
      </div>

      <button id="admin-rides-refresh-btn" class="btn btn-outline btn-sm admin-refresh-btn" style="display: inline-flex; align-items: center; gap: 0.45rem; font-size: 0.8rem; font-weight: 600; padding: 0.48rem 0.85rem; border-radius: var(--radius-md); background: var(--bg-card); color: #0f172a; border: 1px solid var(--border-subtle); cursor: pointer; white-space: nowrap; flex-shrink: 0;">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
        <span>Refresh</span>
      </button>
    </div>

    <div class="admin-table-container">
      <table class="admin-table" id="admin-rides-table">
        <thead>
          <tr>
            <th style="color: #0f172a;">Trip ID &amp; Corridor</th>
            <th style="color: #0f172a;">Rider (Offering Peer)</th>
            <th style="color: #0f172a;">Institution</th>
            <th style="color: #0f172a;">Route (Origin &rarr; Campus)</th>
            <th style="color: #0f172a;">Departure</th>
            <th style="color: #0f172a;">Seats / Contribution</th>
            <th style="color: #0f172a;">Trip Status</th>
            <th style="text-align: right; color: #0f172a;">Oversight Actions</th>
          </tr>
        </thead>
        <tbody id="admin-rides-tbody">
          <tr>
            <td colspan="8" style="text-align:center; padding: 2.5rem; color: #0f172a;">
              Loading live commuter rides from database...
            </td>
          </tr>
        </tbody>
      </table>
      <div id="admin-rides-footer" style="padding: 0.75rem 1.25rem; border-top: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem;"></div>
    </div>

    <!-- Ride Dossier Modal Container -->
    <div id="ride-modal-container"></div>
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

/**
 * Enterprise Matching Engine Oversight View
 */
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
            <span class="admin-detail-val" style="color:#059669; font-weight:700;">Strict 1:1 Domain Match (DIU &harr; DIU only)</span>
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
            <span class="admin-detail-label">Helmet Mandatory Check</span>
            <span class="admin-detail-val" style="color: #059669; font-weight: 700;">Enforced for Both Rider & Passenger</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Algorithm Scheduling Interval</span>
            <span class="admin-detail-val">Real-time dynamic corridor assignment</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Commercial Profit Factor</span>
            <span class="admin-detail-val">0% (Pure Fuel Cost Sharing Benchmark)</span>
          </div>
        </div>
      </div>
    `;
  } else if (subpage === "overview") {
    bodyContent = `
      <div id="matching-kpi-container" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
        <div class="card" style="padding: 1.25rem;">
          <div style="font-size: 0.8rem; color: var(--text-muted);">Active Corridor Rides</div>
          <div id="kpi-matching-rides" style="font-size: 1.8rem; font-weight: 800; color: var(--primary);">--</div>
        </div>
        <div class="card" style="padding: 1.25rem;">
          <div style="font-size: 0.8rem; color: var(--text-muted);">Pending Match Requests</div>
          <div id="kpi-matching-pending" style="font-size: 1.8rem; font-weight: 800; color: #d97706;">--</div>
        </div>
        <div class="card" style="padding: 1.25rem;">
          <div style="font-size: 0.8rem; color: var(--text-muted);">Confirmed Peer Matches</div>
          <div id="kpi-matching-confirmed" style="font-size: 1.8rem; font-weight: 800; color: #059669;">--</div>
        </div>
        <div class="card" style="padding: 1.25rem;">
          <div style="font-size: 0.8rem; color: var(--text-muted);">Match Conversion Rate</div>
          <div id="kpi-matching-rate" style="font-size: 1.8rem; font-weight: 800; color: #2563eb;">--</div>
        </div>
      </div>

      <div class="card" style="padding: 1.5rem; margin-bottom: 1.5rem;">
        <h4 style="font-size: 1rem; margin: 0 0 1rem 0;">High-Demand Campus Corridors</h4>
        <div id="matching-corridors-list" style="display:flex; flex-direction:column; gap:0.75rem;">
          <div style="color:var(--text-muted);">Loading corridor density...</div>
        </div>
      </div>
    `;
  } else {
    bodyContent = `
      <div class="admin-table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Request ID</th>
              <th>Passenger (Requesting Peer)</th>
              <th>Offering Rider</th>
              <th>Route Details</th>
              <th>Pickup Point</th>
              <th>Match Status</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody id="admin-matching-requests-tbody">
            <tr>
              <td colspan="7" style="text-align:center; padding: 2.5rem; color: var(--text-muted);">
                Loading live matching requests...
              </td>
            </tr>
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
 * Loads dynamic rides table from backend API
 */
async function loadAdminRides(subpage = "all") {
  const tbody = document.getElementById("admin-rides-tbody");
  if (!tbody) return;

  tbody.innerHTML = `
    <tr>
      <td colspan="8" style="text-align:center; padding: 2.5rem; color: var(--text-muted);">
        <div style="display:inline-block; width:18px; height:18px; border:2px solid var(--primary); border-top-color:transparent; border-radius:50%; animation:spin 0.8s linear infinite; margin-right:8px; vertical-align:middle;"></div>
        Fetching live rides from backend...
      </td>
    </tr>
  `;

  try {
    const searchVal = document.getElementById("ride-search-input")?.value || "";
    const statusSelectVal = document.getElementById("ride-status-filter")?.value || subpage || "all";
    const params = new URLSearchParams({
      status: statusSelectVal,
      skip: "0",
      limit: "200",
    });
    if (searchVal) params.append("search", searchVal);

    const resp = await fetchWithAuth(`/api/v1/admin/rides?${params.toString()}`);
    if (!resp.ok) {
      throw new Error(`Failed to load rides (HTTP ${resp.status})`);
    }

    const data = await resp.json();
    currentRidesState.rides = data.rides || [];
    currentRidesState.total = data.total || currentRidesState.rides.length;
    currentRidesState.page = 1;

    const totalCountEl = document.getElementById("rides-toolbar-total-count");
    if (totalCountEl) {
      totalCountEl.textContent = String(currentRidesState.rides.length);
    }

    renderPaginatedRidesRows();
  } catch (err) {
    console.error("Load rides error:", err);
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align:center; padding: 2.5rem; color: #0f172a;">
          Failed to load live rides: ${err.message}. Please check connection.
        </td>
      </tr>
    `;
  }
}

function renderPaginatedRidesRows() {
  const tbody = document.getElementById("admin-rides-tbody");
  const footer = document.getElementById("admin-rides-footer");
  if (!tbody) return;

  const rides = currentRidesState.rides || [];
  const PAGE_SIZE = 10;

  if (rides.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="padding: 0;">
          ${renderEmptyState({
            title: "No rides found",
            message: "No commuter trips matched your filter criteria in the live database.",
          })}
        </td>
      </tr>
    `;
    if (footer) {
      footer.innerHTML = `<span style="color: #0f172a;">Showing <strong>0</strong> rides</span>`;
    }
    return;
  }

  const totalCount = rides.length;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE) || 1;
  if (currentRidesState.page > totalPages) currentRidesState.page = totalPages;
  if (currentRidesState.page < 1) currentRidesState.page = 1;

  const startIndex = (currentRidesState.page - 1) * PAGE_SIZE;
  const endIndex = Math.min(startIndex + PAGE_SIZE, totalCount);
  const pageItems = rides.slice(startIndex, endIndex);

  tbody.innerHTML = pageItems
    .map((r) => {
      const departureFormatted = new Date(r.departure_time).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });

      const statusText = (r.status || "active").toUpperCase();

      return `
        <tr>
          <td>
            <div style="font-weight: 700; color: #0f172a;">#${r.id}</div>
            <div style="font-size: 0.78rem; color: #0f172a; opacity: 0.75;">${r.corridor}</div>
          </td>
          <td>
            <div style="font-weight: 700; color: #0f172a;">${r.rider_name}</div>
            <div style="font-size: 0.76rem; color: #0f172a; opacity: 0.75;">${r.rider_email}</div>
            ${r.motorcycle_info ? `<div style="font-size: 0.74rem; color: #0f172a; font-weight: 600;">${r.motorcycle_info}</div>` : ""}
          </td>
          <td>
            <span class="badge" style="background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; font-size: 0.74rem; font-weight: 600;">${r.university_name}</span>
          </td>
          <td>
            <div style="font-size: 0.84rem; font-weight: 600; color: #0f172a;">${r.origin}</div>
            <div style="font-size: 0.78rem; color: #0f172a; opacity: 0.75;">&darr; ${r.destination}</div>
          </td>
          <td>
            <div style="font-size: 0.84rem; color: #0f172a; font-weight: 600;">${departureFormatted}</div>
          </td>
          <td>
            <div style="font-weight: 700; color: #0f172a;">BDT ${r.contribution_bdt.toFixed(2)}</div>
            <div style="font-size: 0.75rem; color: #0f172a; opacity: 0.75;">${r.available_seats} seat &bull; ${r.helmet_provided ? "Helmet &#10003;" : "No helmet"}</div>
          </td>
          <td style="white-space: nowrap;">
            <span style="color: #0f172a; font-weight: 700; font-size: 0.8rem; display: inline-flex; align-items: center; gap: 0.35rem;">
              <span style="width: 6px; height: 6px; border-radius: 50%; background: #0f172a; display: inline-block;"></span>
              <span>${statusText}</span>
            </span>
          </td>
          <td style="text-align: right;">
            <div style="display: inline-flex; gap: 0.35rem; justify-content: flex-end;">
              <button
                class="btn btn-sm btn-outline view-ride-detail-btn"
                data-ride-id="${r.id}"
                title="View Complete Ride Dossier"
                style="color: #0f172a; border-color: #cbd5e1; font-weight: 600;"
              >
                View Dossier
              </button>
              ${
                r.status !== "cancelled" && r.status !== "completed"
                  ? `
                <button
                  class="btn btn-sm btn-outline cancel-ride-admin-btn"
                  data-ride-id="${r.id}"
                  data-ride-corridor="${r.corridor}"
                  title="Administrative Cancellation"
                  style="color: #0f172a; border-color: #cbd5e1; font-weight: 600;"
                >
                  Cancel Trip
                </button>
              `
                  : ""
              }
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  if (footer) {
    footer.innerHTML = `
      <div style="font-size: 0.82rem; color: #0f172a; font-weight: 500;">
        Showing <strong style="color: #0f172a; font-weight: 700;">${startIndex + 1}</strong> to <strong style="color: #0f172a; font-weight: 700;">${endIndex}</strong> of <strong style="color: #0f172a; font-weight: 700;">${totalCount}</strong> rides
      </div>
      ${
        totalPages > 1
          ? `
        <div class="admin-pagination" style="display: flex; align-items: center; gap: 0.35rem;">
          <button type="button" id="ride-page-prev" class="btn btn-outline btn-sm" style="padding: 0.35rem 0.75rem; font-size: 0.78rem; font-weight: 600; color: #0f172a; border-radius: var(--radius-md); ${currentRidesState.page <= 1 ? "opacity: 0.4; cursor: not-allowed;" : "cursor: pointer;"}" ${currentRidesState.page <= 1 ? "disabled" : ""}>&laquo; Prev</button>
          ${Array.from({ length: totalPages }, (_, i) => i + 1)
            .map(
              (p) => `
            <button type="button" class="btn btn-sm admin-ride-page-num-btn" data-page="${p}" style="min-width: 32px; height: 32px; padding: 0 0.5rem; font-size: 0.8rem; font-weight: ${p === currentRidesState.page ? "800" : "600"}; border-radius: var(--radius-md); ${
                p === currentRidesState.page
                  ? "background: #0f172a; color: #ffffff; border: 1px solid #0f172a;"
                  : "background: var(--bg-card); color: #0f172a; border: 1px solid var(--border-subtle); cursor: pointer;"
              }">${p}</button>
          `
            )
            .join("")}
          <button type="button" id="ride-page-next" class="btn btn-outline btn-sm" style="padding: 0.35rem 0.75rem; font-size: 0.78rem; font-weight: 600; color: #0f172a; border-radius: var(--radius-md); ${currentRidesState.page >= totalPages ? "opacity: 0.4; cursor: not-allowed;" : "cursor: pointer;"}" ${currentRidesState.page >= totalPages ? "disabled" : ""}>Next &raquo;</button>
        </div>
      `
          : ""
      }
    `;

    document.getElementById("ride-page-prev")?.addEventListener("click", () => {
      if (currentRidesState.page > 1) {
        currentRidesState.page--;
        renderPaginatedRidesRows();
      }
    });
    document.getElementById("ride-page-next")?.addEventListener("click", () => {
      if (currentRidesState.page < totalPages) {
        currentRidesState.page++;
        renderPaginatedRidesRows();
      }
    });
    document.querySelectorAll(".admin-ride-page-num-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const p = parseInt(e.currentTarget.getAttribute("data-page"), 10);
        if (p && p !== currentRidesState.page) {
          currentRidesState.page = p;
          renderPaginatedRidesRows();
        }
      });
    });
  }

  attachRideActionListeners();
}

function attachRideActionListeners() {
  document.querySelectorAll(".view-ride-detail-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const rideId = btn.getAttribute("data-ride-id");
      await showRideDetailModal(rideId);
    });
  });

  document.querySelectorAll(".cancel-ride-admin-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const rideId = btn.getAttribute("data-ride-id");
      const corridor = btn.getAttribute("data-ride-corridor");
      showAdminCancelModal(rideId, corridor);
    });
  });
}

async function showRideDetailModal(rideId) {
  const container = document.getElementById("ride-modal-container");
  if (!container) return;

  container.innerHTML = `
    <div class="admin-modal-overlay" id="ride-detail-backdrop" style="position: fixed; inset: 0; background: rgba(0, 0, 0, 0.55); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 9999; padding: 1rem;">
      <div class="admin-modal-container" style="max-width: 660px; width: 100%; max-height: 90vh; overflow-y: auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.2); padding: 1.5rem; box-sizing: border-box;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 1rem; border-bottom: 1px solid #f1f5f9; padding-bottom: 0.75rem;">
          <h3 style="margin:0; font-size: 1.15rem; font-weight: 800; color: #0f172a;">Commuter Ride Dossier &bull; #${rideId}</h3>
          <button id="close-ride-modal-btn" style="background:none; border:none; font-size:1.5rem; color: #475569; cursor:pointer; line-height: 1;">&times;</button>
        </div>
        <div id="ride-modal-body" style="color:#0f172a; padding: 0.5rem 0;">Loading dossier...</div>
      </div>
    </div>
  `;

  document.getElementById("close-ride-modal-btn")?.addEventListener("click", () => {
    container.innerHTML = "";
  });
  document.getElementById("ride-detail-backdrop")?.addEventListener("click", (e) => {
    if (e.target.id === "ride-detail-backdrop") container.innerHTML = "";
  });

  try {
    const resp = await fetchWithAuth(`/api/v1/admin/rides/${rideId}`);
    if (!resp.ok) throw new Error("Could not fetch ride details.");
    const d = await resp.json();

    const departure = new Date(d.departure_time).toLocaleString();

    document.getElementById("ride-modal-body").innerHTML = `
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 0.85rem; margin-bottom: 1rem;">
        <div class="card" style="padding: 0.9rem; border: 1px solid #e2e8f0; border-radius: 10px;">
          <div style="font-size:0.7rem; font-weight: 700; text-transform:uppercase; color:#64748b;">Offering Rider</div>
          <div style="font-weight:700; font-size:0.98rem; color:#0f172a; margin-top:0.25rem;">${d.rider.full_name}</div>
          <div style="font-size:0.82rem; color:#0f172a;">${d.rider.email}</div>
          <div style="font-size:0.82rem; color:#0f172a; font-weight: 600; margin-top:0.25rem;">Rating: &#9733; ${d.rider.rating_avg.toFixed(1)} (${d.rider.rating_count} reviews)</div>
        </div>
        <div class="card" style="padding: 0.9rem; border: 1px solid #e2e8f0; border-radius: 10px;">
          <div style="font-size:0.7rem; font-weight: 700; text-transform:uppercase; color:#64748b;">Motorcycle Details</div>
          ${
            d.motorcycle
              ? `
            <div style="font-weight:700; font-size:0.98rem; color:#0f172a; margin-top:0.25rem;">${d.motorcycle.brand} ${d.motorcycle.model}</div>
            <div style="font-size:0.82rem; color:#0f172a;">Plate: ${d.motorcycle.license_plate}</div>
            <div style="font-size:0.82rem; color:#0f172a;">Engine: ${d.motorcycle.cc || "Standard"} CC</div>
          `
              : `<div style="color:#475569; font-size:0.86rem; margin-top:0.25rem;">No vehicle profile linked</div>`
          }
        </div>
      </div>

      <div class="card" style="padding: 0.9rem; margin-bottom: 1rem; border: 1px solid #e2e8f0; border-radius: 10px;">
        <div style="font-size:0.7rem; font-weight: 700; text-transform:uppercase; color:#64748b; margin-bottom:0.5rem;">Commute Route &amp; Parameters</div>
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:0.45rem; font-size:0.85rem; color:#0f172a;">
          <div><strong>Origin:</strong> ${d.origin}</div>
          <div><strong>Destination:</strong> ${d.destination}</div>
          <div><strong>Corridor:</strong> ${d.corridor || "Ashulia Corridor"}</div>
          <div><strong>Departure:</strong> ${departure}</div>
          <div><strong>Fuel Contribution:</strong> BDT ${d.contribution_bdt.toFixed(2)}</div>
          <div><strong>Status:</strong> <span class="badge" style="background:#f1f5f9; color:#0f172a; border:1px solid #cbd5e1; font-weight:700;">${d.status.toUpperCase()}</span></div>
        </div>
      </div>

      <div class="card" style="padding: 0.9rem; border: 1px solid #e2e8f0; border-radius: 10px;">
        <div style="font-size:0.7rem; font-weight: 700; text-transform:uppercase; color:#64748b; margin-bottom:0.5rem;">Passenger Booking Requests (${d.requests.length})</div>
        ${
          d.requests.length === 0
            ? `<div style="font-size:0.84rem; color:#475569;">No passenger requests on this trip.</div>`
            : `
          <ul style="margin:0; padding-left:1.25rem; font-size:0.84rem; color:#0f172a;">
            ${d.requests
              .map(
                (rq) =>
                  `<li><strong>${rq.passenger_name}</strong> (${rq.passenger_email}) &bull; Pickup: ${rq.pickup_point || "Corridor"} &bull; <span style="font-weight:700; color:#0f172a;">${rq.status}</span></li>`
              )
              .join("")}
          </ul>
        `
        }
      </div>
    `;
  } catch (err) {
    document.getElementById("ride-modal-body").innerHTML = `<div style="color:#dc2626;">Error: ${err.message}</div>`;
  }
}

function showAdminCancelModal(rideId, corridor) {
  const container = document.getElementById("ride-modal-container");
  if (!container) return;

  container.innerHTML = `
    <div class="admin-modal-overlay" id="cancel-modal-backdrop" style="position: fixed; inset: 0; background: rgba(0, 0, 0, 0.55); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 9999; padding: 1rem;">
      <div class="admin-modal-container" style="max-width: 500px; width: 100%; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 1.5rem; box-sizing: border-box;">
        <h3 style="margin:0 0 0.5rem 0; color:#dc2626; font-size:1.2rem;">Administrative Ride Cancellation</h3>
        <p style="font-size:0.88rem; color:var(--text-muted); margin:0 0 1.25rem 0;">
          Cancelling ride <strong>#${rideId}</strong> (${corridor}) will immediately update trip status, cancel confirmed seats, and notify participants.
        </p>
        <div style="margin-bottom: 1.25rem;">
          <label style="font-size:0.82rem; font-weight:700; display:block; margin-bottom:0.35rem;">Reason for Cancellation</label>
          <input type="text" id="admin-cancel-reason-input" class="form-control" placeholder="e.g. Campus safety protocol, severe weather, driver request" style="width:100%; font-size:0.88rem;" />
        </div>
        <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
          <button id="cancel-modal-dismiss-btn" class="btn btn-outline btn-sm">Dismiss</button>
          <button id="cancel-modal-confirm-btn" class="btn btn-danger btn-sm">Confirm Cancellation</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById("cancel-modal-dismiss-btn")?.addEventListener("click", () => {
    container.innerHTML = "";
  });

  document.getElementById("cancel-modal-confirm-btn")?.addEventListener("click", async () => {
    const reasonInput = document.getElementById("admin-cancel-reason-input");
    const reason = reasonInput?.value?.trim() || "Administrative oversight cancellation";

    try {
      const resp = await fetchWithAuth(`/api/v1/admin/rides/${rideId}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      });
      if (!resp.ok) throw new Error("Cancellation failed.");
      showAdminToast(`Ride #${rideId} cancelled successfully.`, "success");
      container.innerHTML = "";
      loadAdminRides();
    } catch (err) {
      showAdminToast(err.message, "error");
    }
  });
}

/**
 * Loads Matching Overview and requests
 */
async function loadMatchingData(subpage = "overview") {
  if (subpage === "overview") {
    try {
      const resp = await fetchWithAuth("/api/v1/admin/matching/overview");
      if (resp.ok) {
        const data = await resp.json();
        const rEl = document.getElementById("kpi-matching-rides");
        const pEl = document.getElementById("kpi-matching-pending");
        const cEl = document.getElementById("kpi-matching-confirmed");
        const rtEl = document.getElementById("kpi-matching-rate");
        if (rEl) rEl.textContent = data.total_active_rides;
        if (pEl) pEl.textContent = data.total_pending_requests;
        if (cEl) cEl.textContent = data.total_confirmed_matches;
        if (rtEl) rtEl.textContent = `${data.match_success_rate}%`;

        const listEl = document.getElementById("matching-corridors-list");
        if (listEl && data.top_corridors) {
          listEl.innerHTML = data.top_corridors
            .map(
              (c) => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:0.75rem 1rem; background:#f8fafc; border-radius:6px; border:1px solid #e2e8f0;">
              <span style="font-weight:600; font-size:0.9rem;">${c.corridor}</span>
              <span class="badge badge-live">${c.active_rides} Active Rides</span>
            </div>
          `
            )
            .join("");
        }
      }
    } catch (e) {
      console.error("Failed to load matching overview:", e);
    }
  } else if (subpage === "active" || subpage === "pending" || subpage === "history") {
    const tbody = document.getElementById("admin-matching-requests-tbody");
    if (!tbody) return;

    try {
      const statusParam = subpage === "active" ? "confirmed" : subpage === "pending" ? "pending" : "all";
      const resp = await fetchWithAuth(`/api/v1/admin/matching/requests?status=${statusParam}`);
      if (resp.ok) {
        const data = await resp.json();
        if (data.requests.length === 0) {
          tbody.innerHTML = `
            <tr>
              <td colspan="7" style="padding:0;">
                ${renderEmptyState({
                  title: `No ${subpage} matching requests`,
                  message: "No peer ride requests found in this matching state.",
                })}
              </td>
            </tr>
          `;
          return;
        }

        tbody.innerHTML = data.requests
          .map((rq) => {
            const timeFormatted = new Date(rq.created_at).toLocaleString("en-US", {
              month: "short",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
            });
            const stBadge =
              rq.status === "confirmed"
                ? "badge-verified"
                : rq.status === "pending"
                ? "badge-pending"
                : "badge-suspended";

            return `
              <tr>
                <td style="font-weight:700;">#${rq.id}</td>
                <td>
                  <div style="font-weight:600;">${rq.passenger_name}</div>
                  <div style="font-size:0.75rem; color:var(--text-muted);">${rq.passenger_email}</div>
                </td>
                <td>
                  <div style="font-weight:600;">${rq.rider_name}</div>
                  <div style="font-size:0.75rem; color:var(--text-muted);">Ride #${rq.ride_id}</div>
                </td>
                <td>
                  <div style="font-size:0.85rem;">${rq.origin} &rarr; ${rq.destination}</div>
                </td>
                <td>
                  <span style="font-size:0.82rem; color:var(--text-muted);">${rq.pickup_point || "Corridor Standard"}</span>
                </td>
                <td>
                  <span class="badge ${stBadge}">${rq.status.toUpperCase()}</span>
                </td>
                <td style="font-size:0.82rem; color:var(--text-muted);">${timeFormatted}</td>
              </tr>
            `;
          })
          .join("");
      }
    } catch (e) {
      console.error("Failed to load matching requests:", e);
    }
  }
}

export function initAdminRidesEvents() {
  initAdminLayoutEvents();

  const hash = window.location.hash;
  const subpage = hash.split("/")[3] || "all";
  loadAdminRides(subpage);

  const backBtn = document.getElementById("rides-toolbar-back-btn");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.hash = "#/admin/dashboard";
      }
    });
  }

  const statusFilter = document.getElementById("ride-status-filter");
  if (statusFilter) {
    statusFilter.addEventListener("change", () => {
      loadAdminRides(statusFilter.value);
    });
  }

  const searchInput = document.getElementById("ride-search-input");
  if (searchInput) {
    let debounceTimer;
    searchInput.addEventListener("input", () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        loadAdminRides(statusFilter ? statusFilter.value : subpage);
      }, 350);
    });
  }

  const refreshBtn = document.getElementById("admin-rides-refresh-btn");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      loadAdminRides(statusFilter ? statusFilter.value : subpage);
      showAdminToast("Rides table refreshed from database.", "info");
    });
  }
}

export function initAdminMatchingEvents() {
  initAdminLayoutEvents();

  const hash = window.location.hash;
  const subpage = hash.split("/")[3] || "overview";
  loadMatchingData(subpage);
}
