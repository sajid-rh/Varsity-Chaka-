import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { fetchWithAuth } from "../../utils/auth.js";
import { showAdminToast } from "../../utils/adminToast.js";
import {
  renderPageHeader,
  renderFilterBar,
  renderStatusBadge,
  renderFutureNotice,
  renderEmptyState,
} from "../../components/AdminUI.js";

/**
 * Enterprise Rider & Passenger Management Views
 * Handles Area 5 (Rider Management) and Area 6 (Passenger Management)
 */
export function renderAdminRidersPage(subpage = "all") {
  const activeSidebarTab =
    subpage === "active"
      ? "riders-active"
      : subpage === "pending"
      ? "riders-pending"
      : subpage === "suspended"
      ? "riders-suspended"
      : subpage === "performance"
      ? "riders-performance"
      : "riders-all";

  const title =
    subpage === "active"
      ? "Active Campus Riders"
      : subpage === "pending"
      ? "Pending Rider Approvals"
      : subpage === "suspended"
      ? "Suspended Rider Accounts"
      : subpage === "performance"
      ? "Rider Safety & Performance"
      : "Rider Management";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Manage motorcycle-offering students, helmet adherence, and seat capacity limits.",
    breadcrumbs: [
      { label: "Riders", href: "#/admin/riders" },
      { label: title },
    ],
  });

  const filterBarHtml = renderFilterBar({
    tabs: [
      { id: "all", label: "All Riders", href: "#/admin/riders" },
      { id: "active", label: "Active", href: "#/admin/riders/active" },
      { id: "pending", label: "Pending", href: "#/admin/riders/pending" },
      { id: "suspended", label: "Suspended", href: "#/admin/riders/suspended" },
      { id: "performance", label: "Performance", href: "#/admin/riders/performance" },
    ],
    activeTab: subpage,
    searchId: "rider-search-input",
    searchPlaceholder: "Search rider by name, email, or student ID...",
  });

  const noticeHtml = renderFutureNotice(
    "Motorcycle BRTA & Driving License Verification Pipeline",
    "Phase 4",
    "Document upload interfaces for digital driving licenses and motorcycle registration cards will be integrated into the verification review queue in Phase 4."
  );

  const content = `
    ${headerHtml}
    ${noticeHtml}
    ${filterBarHtml}

    <div class="admin-table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Rider &amp; Identity</th>
            <th>Email</th>
            <th>University</th>
            <th>Seat Capacity</th>
            <th>Email Verified</th>
            <th>Account Status</th>
            <th style="text-align: right;">Action</th>
          </tr>
        </thead>
        <tbody id="admin-riders-tbody">
          <tr>
            <td colspan="7" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
              <span class="pulse-dot"></span>
              <div style="margin-top: 0.5rem;">Loading campus riders...</div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div id="rider-modal-container"></div>
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

export function renderAdminPassengersPage(subpage = "all") {
  const activeSidebarTab =
    subpage === "active"
      ? "passengers-active"
      : subpage === "new"
      ? "passengers-new"
      : subpage === "suspended"
      ? "passengers-suspended"
      : subpage === "activity"
      ? "passengers-activity"
      : "passengers-all";

  const title =
    subpage === "active"
      ? "Active Student Passengers"
      : subpage === "new"
      ? "New Passenger Registrations"
      : subpage === "suspended"
      ? "Suspended Passenger Accounts"
      : subpage === "activity"
      ? "Passenger Commute Activity"
      : "Passenger Management";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Manage student commuter accounts, fare-sharing authorizations, and campus activity.",
    breadcrumbs: [
      { label: "Passengers", href: "#/admin/passengers" },
      { label: title },
    ],
  });

  const filterBarHtml = renderFilterBar({
    tabs: [
      { id: "all", label: "All Passengers", href: "#/admin/passengers" },
      { id: "active", label: "Active", href: "#/admin/passengers/active" },
      { id: "new", label: "New Peers", href: "#/admin/passengers/new" },
      { id: "suspended", label: "Suspended", href: "#/admin/passengers/suspended" },
      { id: "activity", label: "Activity", href: "#/admin/passengers/activity" },
    ],
    activeTab: subpage,
    searchId: "passenger-search-input",
    searchPlaceholder: "Search passenger by name or student ID...",
  });

  const content = `
    ${headerHtml}
    ${filterBarHtml}

    <div class="admin-table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Passenger Peer</th>
            <th>Email</th>
            <th>University</th>
            <th>Commuter Capability</th>
            <th>Email Verified</th>
            <th>Status</th>
            <th style="text-align: right;">Action</th>
          </tr>
        </thead>
        <tbody id="admin-passengers-tbody">
          <tr>
            <td colspan="7" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
              <span class="pulse-dot"></span>
              <div style="margin-top: 0.5rem;">Loading student passengers...</div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div id="passenger-modal-container"></div>
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

let cachedRiders = [];
let cachedPassengers = [];

export async function initAdminRidersEvents(subpage = "all") {
  initAdminLayoutEvents();
  const tbody = document.getElementById("admin-riders-tbody");
  const searchInput = document.getElementById("rider-search-input");

  try {
    const res = await fetchWithAuth("/api/v1/admin/users");
    if (res.ok) {
      const allUsers = await res.json();
      let riders = allUsers.filter((u) => u.is_rider === true);

      if (subpage === "active") riders = riders.filter((u) => u.is_active && u.is_email_verified);
      if (subpage === "pending") riders = riders.filter((u) => !u.is_email_verified);
      if (subpage === "suspended") riders = riders.filter((u) => !u.is_active);

      cachedRiders = riders;
      renderRows(cachedRiders);
    }
  } catch (e) {
    if (tbody) tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2rem; color:var(--danger);">Failed to load riders.</td></tr>`;
  }

  function renderRows(items) {
    if (!tbody) return;
    if (!items || items.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2.5rem; color:var(--text-muted);">No matching riders found.</td></tr>`;
      return;
    }

    tbody.innerHTML = items
      .map(
        (u) => `
      <tr>
        <td>
          <div style="font-weight: 700; color: var(--text-main); font-size: 0.92rem;">${u.full_name}</div>
          <div style="font-size: 0.78rem; color: var(--text-light);">${u.student_id ? `ID: ${u.student_id}` : "@" + (u.username || "rider")}</div>
        </td>
        <td><code>${u.email}</code></td>
        <td>${u.university_name || "DIU"}</td>
        <td><span style="font-weight: 700; color: var(--primary);">1 Seat (Restricted)</span></td>
        <td>${u.is_email_verified ? `<span class="badge badge-live">Verified</span>` : `<span class="badge" style="background:#fee2e2; color:#b91c1c;">Pending</span>`}</td>
        <td>${u.is_active ? `<span style="color:#059669; font-weight:600;">Active</span>` : `<span style="color:#dc2626; font-weight:600;">Suspended</span>`}</td>
        <td style="text-align: right;">
          <button class="btn btn-outline btn-sm rider-detail-btn" data-id="${u.id}" style="font-size:0.76rem; padding:0.3rem 0.6rem;">Details</button>
        </td>
      </tr>
    `
      )
      .join("");

    document.querySelectorAll(".rider-detail-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        const rider = cachedRiders.find((r) => r.id === id);
        if (rider) openRiderModal(rider);
      });
    });
  }

  function openRiderModal(rider) {
    const modalContainer = document.getElementById("rider-modal-container");
    if (!modalContainer) return;

    modalContainer.innerHTML = `
      <div class="admin-modal-overlay" id="rider-modal-backdrop">
        <div class="admin-modal-container" style="max-width: 540px;">
          <div class="admin-modal-header">
            <h3 style="font-size: 1.15rem; margin: 0;">${rider.full_name} &bull; Rider Profile</h3>
            <button id="close-rider-x" style="background:none; border:none; font-size:1.35rem; color:#94a3b8; cursor:pointer;">&times;</button>
          </div>
          <div class="admin-modal-body">
            <div class="admin-detail-grid" style="margin-bottom: 1.25rem;">
              <div class="admin-detail-item">
                <span class="admin-detail-label">Institutional Email</span>
                <span class="admin-detail-val"><code>${rider.email}</code></span>
              </div>
              <div class="admin-detail-item">
                <span class="admin-detail-label">Student ID</span>
                <span class="admin-detail-val">${rider.student_id || "N/A"}</span>
              </div>
              <div class="admin-detail-item">
                <span class="admin-detail-label">Vehicle Type</span>
                <span class="admin-detail-val">Motorcycle (Single Passenger)</span>
              </div>
              <div class="admin-detail-item">
                <span class="admin-detail-label">Helmet Policy</span>
                <span class="admin-detail-val" style="color:#059669;">2 Helmets Mandated</span>
              </div>
            </div>
            <div style="background-color: var(--bg-subtle); border-radius: var(--radius-md); padding: 0.85rem 1rem; font-size: 0.82rem; color: var(--text-muted);">
              <strong>Phase 4 License Queue:</strong> Driving license and vehicle inspection documents will appear here once submitted by rider in Phase 4.
            </div>
          </div>
          <div class="admin-modal-footer">
            <button id="close-rider-btn" class="btn btn-outline btn-sm">Close</button>
          </div>
        </div>
      </div>
    `;

    const close = () => {
      modalContainer.innerHTML = "";
    };
    document.getElementById("close-rider-x")?.addEventListener("click", close);
    document.getElementById("close-rider-btn")?.addEventListener("click", close);
    document.getElementById("rider-modal-backdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "rider-modal-backdrop") close();
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const q = searchInput.value.toLowerCase().trim();
      const filtered = cachedRiders.filter(
        (r) =>
          r.full_name.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          (r.student_id && r.student_id.toLowerCase().includes(q))
      );
      renderRows(filtered);
    });
  }
}

export async function initAdminPassengersEvents(subpage = "all") {
  initAdminLayoutEvents();
  const tbody = document.getElementById("admin-passengers-tbody");
  const searchInput = document.getElementById("passenger-search-input");

  try {
    const res = await fetchWithAuth("/api/v1/admin/users");
    if (res.ok) {
      const allUsers = await res.json();
      let passengers = allUsers.filter((u) => u.role === "student");

      if (subpage === "active") passengers = passengers.filter((u) => u.is_active && u.is_email_verified);
      if (subpage === "suspended") passengers = passengers.filter((u) => !u.is_active);

      cachedPassengers = passengers;
      renderRows(cachedPassengers);
    }
  } catch (e) {
    if (tbody) tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2rem; color:var(--danger);">Failed to load passengers.</td></tr>`;
  }

  function renderRows(items) {
    if (!tbody) return;
    if (!items || items.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2.5rem; color:var(--text-muted);">No matching passengers found.</td></tr>`;
      return;
    }

    tbody.innerHTML = items
      .map(
        (u) => `
      <tr>
        <td>
          <div style="font-weight: 700; color: var(--text-main); font-size: 0.92rem;">${u.full_name}</div>
          <div style="font-size: 0.78rem; color: var(--text-light);">${u.student_id ? `ID: ${u.student_id}` : "@" + (u.username || "student")}</div>
        </td>
        <td><code>${u.email}</code></td>
        <td>${u.university_name || "DIU"}</td>
        <td><span class="badge badge-primary" style="font-size:0.72rem;">Peer Commuter</span></td>
        <td>${u.is_email_verified ? `<span class="badge badge-live">Verified</span>` : `<span class="badge" style="background:#fee2e2; color:#b91c1c;">Pending</span>`}</td>
        <td>${u.is_active ? `<span style="color:#059669; font-weight:600;">Active</span>` : `<span style="color:#dc2626; font-weight:600;">Suspended</span>`}</td>
        <td style="text-align: right;">
          <a href="#/admin/users" class="btn btn-outline btn-sm" style="font-size:0.76rem; padding:0.3rem 0.6rem;">Manage</a>
        </td>
      </tr>
    `
      )
      .join("");
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const q = searchInput.value.toLowerCase().trim();
      const filtered = cachedPassengers.filter(
        (p) =>
          p.full_name.toLowerCase().includes(q) ||
          p.email.toLowerCase().includes(q) ||
          (p.student_id && p.student_id.toLowerCase().includes(q))
      );
      renderRows(filtered);
    });
  }
}

