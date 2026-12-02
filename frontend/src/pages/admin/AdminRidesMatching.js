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

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Real-time commuter motorcycle ride schedules, campus corridors, and passenger fare-sharing records.",
    breadcrumbs: [
      { label: "Rides", href: "#/admin/rides" },
      { label: title },
    ],
    actionBtnHtml: `
      <button id="admin-rides-refresh-btn" class="btn btn-outline btn-sm" style="display:inline-flex; align-items:center; gap:0.4rem;">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
        <span>Refresh Rides</span>
      </button>
    `,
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
    searchPlaceholder: "Search rider, corridor, origin, destination...",
  });

  const content = `
    ${headerHtml}
    ${filterBarHtml}

    <div class="admin-table-container">
      <table class="admin-table" id="admin-rides-table">
        <thead>
          <tr>
            <th>Trip ID &amp; Corridor</th>
            <th>Rider (Offering Peer)</th>
            <th>Institution</th>
            <th>Route (Origin &rarr; Campus)</th>
            <th>Departure</th>
            <th>Seats / Contribution</th>
            <th>Trip Status</th>
            <th style="text-align: right;">Oversight Actions</th>
          </tr>
        </thead>
        <tbody id="admin-rides-tbody">
          <tr>
            <td colspan="8" style="text-align:center; padding: 2.5rem; color: var(--text-muted);">
              Loading live commuter rides from database...
            </td>
          </tr>
        </tbody>
      </table>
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
            <span class="admin-detail-val">0% (Pure Fuel Fare Sharing Benchmark)</span>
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
    const params = new URLSearchParams({
      status: subpage,
      skip: "0",
      limit: "50",
    });
    if (searchVal) params.append("search", searchVal);

    const resp = await fetchWithAuth(`/api/v1/admin/rides?${params.toString()}`);
    if (!resp.ok) {
      throw new Error(`Failed to load rides (HTTP ${resp.status})`);
    }

    const data = await resp.json();
    currentRidesState.rides = data.rides || [];
    currentRidesState.total = data.total || 0;

    if (currentRidesState.rides.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" style="padding: 0;">
            ${renderEmptyState({
              title: `No ${subpage === "all" ? "active" : subpage} rides found`,
              message: "No commuter trips matched your filter criteria in the live database.",
            })}
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = currentRidesState.rides
      .map((r) => {
        const departureFormatted = new Date(r.departure_time).toLocaleString("en-US", {
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        });

        const statusClass =
          r.status === "completed"
            ? "badge-verified"
            : r.status === "active"
            ? "badge-live"
            : r.status === "cancelled"
            ? "badge-suspended"
            : "badge-pending";

        return `
          <tr>
            <td>
              <div style="font-weight: 700; color: var(--secondary);">#${r.id}</div>
              <div style="font-size: 0.8rem; color: var(--text-muted);">${r.corridor}</div>
            </td>
            <td>
              <div style="font-weight: 600;">${r.rider_name}</div>
              <div style="font-size: 0.78rem; color: var(--text-muted);">${r.rider_email}</div>
              ${r.motorcycle_info ? `<div style="font-size: 0.75rem; color: var(--primary);">${r.motorcycle_info}</div>` : ""}
            </td>
            <td>
              <span class="badge" style="background:#f1f5f9; color:#475569; font-size:0.75rem;">${r.university_name}</span>
            </td>
            <td>
              <div style="font-size: 0.85rem; font-weight: 500;">${r.origin}</div>
              <div style="font-size: 0.8rem; color: var(--text-muted);">&darr; ${r.destination}</div>
            </td>
            <td>
              <div style="font-size: 0.85rem;">${departureFormatted}</div>
            </td>
            <td>
              <div style="font-weight: 600; color: #059669;">BDT ${r.contribution_bdt.toFixed(2)}</div>
              <div style="font-size: 0.75rem; color: var(--text-muted);">${r.available_seats} seat &bull; ${r.helmet_provided ? "Helmet &#10003;" : "No helmet"}</div>
            </td>
            <td>
              <span class="badge ${statusClass}">${r.status.toUpperCase()}</span>
            </td>
            <td style="text-align: right;">
              <div style="display: inline-flex; gap: 0.35rem; justify-content: flex-end;">
                <button
                  class="btn btn-sm btn-outline view-ride-detail-btn"
                  data-ride-id="${r.id}"
                  title="View Complete Ride Dossier"
                >
                  View Dossier
                </button>
                ${
                  r.status !== "cancelled" && r.status !== "completed"
                    ? `
                  <button
                    class="btn btn-sm btn-danger cancel-ride-admin-btn"
                    data-ride-id="${r.id}"
                    data-ride-corridor="${r.corridor}"
                    title="Administrative Cancellation"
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

    attachRideActionListeners();
  } catch (err) {
    console.error("Load rides error:", err);
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align:center; padding: 2.5rem; color: #dc2626;">
          Failed to load live rides: ${err.message}. Please check connection.
        </td>
      </tr>
    `;
  }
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
    <div class="admin-modal-backdrop" id="ride-detail-backdrop">
      <div class="admin-modal-card" style="max-width: 680px; padding: 2rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 1.25rem;">
          <h3 style="margin:0; font-size: 1.25rem;">Commuter Ride Dossier &bull; #${rideId}</h3>
          <button id="close-ride-modal-btn" style="background:none; border:none; font-size:1.5rem; cursor:pointer;">&times;</button>
        </div>
        <div id="ride-modal-body" style="color:var(--text-muted); padding: 1rem 0;">Loading dossier...</div>
      </div>
    </div>
  `;

  document.getElementById("close-ride-modal-btn")?.addEventListener("click", () => {
    container.innerHTML = "";
  });

  try {
    const resp = await fetchWithAuth(`/api/v1/admin/rides/${rideId}`);
    if (!resp.ok) throw new Error("Could not fetch ride details.");
    const d = await resp.json();

    const departure = new Date(d.departure_time).toLocaleString();

    document.getElementById("ride-modal-body").innerHTML = `
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.25rem;">
        <div class="card" style="padding: 1rem;">
          <div style="font-size:0.75rem; text-transform:uppercase; color:var(--text-muted);">Offering Rider</div>
          <div style="font-weight:700; font-size:1rem; margin-top:0.25rem;">${d.rider.full_name}</div>
          <div style="font-size:0.85rem; color:var(--text-muted);">${d.rider.email}</div>
          <div style="font-size:0.85rem; color:var(--primary); margin-top:0.25rem;">Rating: &#9733; ${d.rider.rating_avg.toFixed(1)} (${d.rider.rating_count} reviews)</div>
        </div>
        <div class="card" style="padding: 1rem;">
          <div style="font-size:0.75rem; text-transform:uppercase; color:var(--text-muted);">Motorcycle Details</div>
          ${
            d.motorcycle
              ? `
            <div style="font-weight:700; font-size:1rem; margin-top:0.25rem;">${d.motorcycle.brand} ${d.motorcycle.model}</div>
            <div style="font-size:0.85rem; color:var(--text-muted);">Plate: ${d.motorcycle.license_plate}</div>
            <div style="font-size:0.85rem; color:var(--text-muted);">Engine: ${d.motorcycle.cc || "Standard"} CC</div>
          `
              : `<div style="color:var(--text-muted); font-size:0.9rem; margin-top:0.25rem;">No vehicle profile linked</div>`
          }
        </div>
      </div>

      <div class="card" style="padding: 1rem; margin-bottom: 1.25rem;">
        <div style="font-size:0.75rem; text-transform:uppercase; color:var(--text-muted); margin-bottom:0.5rem;">Commute Route &amp; Parameters</div>
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:0.5rem; font-size:0.88rem;">
          <div><strong>Origin:</strong> ${d.origin}</div>
          <div><strong>Destination:</strong> ${d.destination}</div>
          <div><strong>Corridor:</strong> ${d.corridor || "Ashulia Corridor"}</div>
          <div><strong>Departure:</strong> ${departure}</div>
          <div><strong>Fuel Contribution:</strong> BDT ${d.contribution_bdt.toFixed(2)}</div>
          <div><strong>Status:</strong> <span class="badge badge-live">${d.status.toUpperCase()}</span></div>
        </div>
      </div>

      <div class="card" style="padding: 1rem;">
        <div style="font-size:0.75rem; text-transform:uppercase; color:var(--text-muted); margin-bottom:0.5rem;">Passenger Booking Requests (${d.requests.length})</div>
        ${
          d.requests.length === 0
            ? `<div style="font-size:0.85rem; color:var(--text-muted);">No passenger requests on this trip.</div>`
            : `
          <ul style="margin:0; padding-left:1.25rem; font-size:0.85rem;">
            ${d.requests
              .map(
                (rq) =>
                  `<li><strong>${rq.passenger_name}</strong> (${rq.passenger_email}) &bull; Pickup: ${rq.pickup_point || "Corridor"} &bull; <span style="color:#059669;">${rq.status}</span></li>`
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
    <div class="admin-modal-backdrop" id="cancel-modal-backdrop">
      <div class="admin-modal-card" style="max-width: 520px; padding: 2rem;">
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

  const searchInput = document.getElementById("ride-search-input");
  if (searchInput) {
    let debounceTimer;
    searchInput.addEventListener("input", () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        loadAdminRides(subpage);
      }, 350);
    });
  }

  const refreshBtn = document.getElementById("admin-rides-refresh-btn");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      loadAdminRides(subpage);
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
