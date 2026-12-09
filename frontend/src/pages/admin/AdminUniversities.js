import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { fetchWithAuth } from "../../utils/auth.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { t } from "../../utils/i18n.js";
import { modernPrompt } from "../../utils/modalDialog.js";

/**
 * Enterprise University Management View (Phase 3 Enterprise Architecture)
 * Standardized to match User Management (All Users) visual design, toolbar, table styling, and responsive behavior.
 * Supports All Universities, Domains, Campuses, and Tenant Status.
 */
export function renderAdminUniversitiesPage(subpage = "all") {
  const activeSidebarTab =
    subpage === "domains"
      ? "unis-domains"
      : subpage === "campuses"
        ? "unis-campuses"
        : subpage === "status"
          ? "unis-status"
          : "unis-all";

  const getSubpageTitle = () => {
    switch (subpage) {
      case "domains":
        return t("admin_nav_unis_domains") || "Authorized Domains";
      case "campuses":
        return t("admin_nav_unis_campuses") || "Campus Locations";
      case "status":
        return t("admin_nav_unis_status") || "University Status";
      default:
        return t("admin_unis_title") || "University Directory";
    }
  };

  const title = getSubpageTitle();

  const getBadgeLabel = () => {
    switch (subpage) {
      case "domains":
        return (t("admin_unis_badge_domains") || "Domains") + ":";
      case "campuses":
        return (t("admin_unis_badge_campuses") || "Campuses") + ":";
      case "status":
        return (t("admin_unis_badge_tenants") || "Partitions") + ":";
      default:
        return (t("admin_unis_total_count_label") || "Total Universities") + ":";
    }
  };

  const getSearchPlaceholder = () => {
    switch (subpage) {
      case "domains":
        return t("admin_unis_search_domains") || "Search domains, suffix rules, or universities...";
      case "campuses":
        return t("admin_unis_search_campuses") || "Search campus hubs, cities, or corridors...";
      case "status":
        return t("admin_unis_search_status") || "Search tenant status, partitions, or isolation...";
      default:
        return t("admin_unis_search_placeholder") || "Search by university name, slug, or domain...";
    }
  };

  const content = `
    <!-- Search & Filter Area (Horizontal Toolbar with Back, Dynamic Count, Search, Filters, Refresh) -->
    <div class="admin-users-filter-toolbar admin-uni-filter-toolbar" style="margin-top: 0;">
      <!-- 1. Compact Back Button (Icon Only) -->
      <button
        id="uni-toolbar-back-btn"
        class="admin-toolbar-back-btn"
        title="${t("admin_back_tooltip") || "Go Back"}"
        aria-label="${t("admin_back_tooltip") || "Go Back"}"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
      </button>

      <!-- 2. Dynamic Total Universities Badge -->
      <div id="uni-toolbar-total-badge" class="admin-toolbar-total-badge" style="background: #f8fafc !important; color: #0f172a !important; border: 1px solid #cbd5e1 !important; box-shadow: none !important;">
        <span style="width: 7px; height: 7px; border-radius: 50%; background: #0f172a; display: inline-block;"></span>
        <span id="uni-toolbar-total-label" style="color: #0f172a;">${getBadgeLabel()}</span>
        <span id="uni-toolbar-total-count" style="font-weight: 800; font-size: 0.82rem; font-variant-numeric: tabular-nums; color: #0f172a;">--</span>
        <span id="uni-toolbar-system-total" style="font-size: 0.74rem; font-weight: 500; opacity: 0.85; margin-left: 0.2rem; color: #0f172a; display: ${subpage !== "all" ? "inline" : "none"};"></span>
      </div>

      <!-- 3. Search Input -->
      <div style="position: relative; flex: 1 1 180px; min-width: 140px; max-width: 320px;">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="position: absolute; left: 0.85rem; top: 50%; transform: translateY(-50%); color: var(--text-light); pointer-events: none;">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input
          type="text"
          id="uni-search-input"
          class="form-control"
          placeholder="${getSearchPlaceholder()}"
          style="width: 100%; padding: 0.48rem 0.85rem 0.48rem 2.35rem; font-size: 0.84rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main); transition: all 0.2s ease;"
        />
      </div>

      <!-- 4. Domain / University Filter -->
      <div style="position: relative; display: flex; align-items: center; flex: 0 1 auto; max-width: 200px;">
        <select id="uni-domain-filter" class="form-control" style="width: 100%; padding: 0.48rem 2rem 0.48rem 0.8rem; font-size: 0.82rem; font-weight: 500; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-card); color: var(--text-main); cursor: pointer; appearance: none; -webkit-appearance: none; text-overflow: ellipsis; white-space: nowrap; overflow: hidden;">
          <option value="all">${t("admin_unis_filter_all_domains") || "All Domains"}</option>
        </select>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="position: absolute; right: 0.7rem; pointer-events: none; color: var(--text-light);"><polyline points="6 9 12 15 18 9"></polyline></svg>
      </div>

      <!-- 5. Tenant Status Filter -->
      <div style="position: relative; display: flex; align-items: center; flex: 0 1 auto; max-width: 170px;">
        <select id="uni-status-filter" class="form-control" style="width: 100%; padding: 0.48rem 2rem 0.48rem 0.8rem; font-size: 0.82rem; font-weight: 500; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-card); color: var(--text-main); cursor: pointer; appearance: none; -webkit-appearance: none; text-overflow: ellipsis; white-space: nowrap; overflow: hidden;">
          <option value="all">${t("admin_unis_filter_all_status") || "All Statuses"}</option>
          <option value="active">${t("admin_unis_filter_active_only") || "Active Only"}</option>
          <option value="disabled">${t("admin_unis_filter_disabled_only") || "Disabled Only"}</option>
          <option value="archived">${t("admin_unis_filter_archived_only") || "Archived Universities"}</option>
        </select>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="position: absolute; right: 0.7rem; pointer-events: none; color: var(--text-light);"><polyline points="6 9 12 15 18 9"></polyline></svg>
      </div>

      <!-- 6. Refresh Button -->
      <button id="uni-refresh-btn" class="btn btn-outline btn-sm admin-refresh-btn" style="display: inline-flex; align-items: center; gap: 0.45rem; font-size: 0.8rem; font-weight: 600; padding: 0.48rem 0.85rem; border-radius: var(--radius-md); background: var(--bg-card); color: var(--text-main); border: 1px solid var(--border-subtle); box-shadow: var(--shadow-xs); transition: all 0.2s ease; cursor: pointer; white-space: nowrap; flex-shrink: 0;" title="${t("admin_unis_refresh") || "Refresh"}">
        <svg id="uni-refresh-icon-svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);">
          <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
        </svg>
        <span id="uni-refresh-btn-label">${t("admin_unis_refresh") || "Refresh"}</span>
      </button>

      <!-- 7. Primary Action: Add University Tenant Button -->
      <a
        href="#/admin/universities/add"
        id="uni-toolbar-add-btn"
        class="btn btn-primary btn-sm admin-primary-action-btn"
        style="display: inline-flex; align-items: center; gap: 0.45rem; font-size: 0.82rem; font-weight: 700; padding: 0.48rem 1rem; border-radius: var(--radius-md); background: #0f172a; color: #ffffff; border: none; box-shadow: none; text-decoration: none; transition: all 0.2s ease; cursor: pointer; white-space: nowrap; flex-shrink: 0;"
        title="Add University"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        <span>Add University</span>
      </a>
    </div>

    <!-- Universities Table Container with Compact Layout & Zero Horizontal Scrollbar -->
    <style>
      /* University Directory Compact Table & Responsive Card Styles */
      .admin-unis-table-container {
        width: 100% !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
        background: var(--bg-card);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-sm);
        overflow-x: hidden !important; /* Strictly eliminate horizontal scrollbar on desktop */
      }
      .admin-unis-compact-table {
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        table-layout: fixed !important;
        border-collapse: separate !important;
        border-spacing: 0 !important;
        box-sizing: border-box !important;
      }
      .admin-unis-compact-table th,
      .admin-unis-compact-table td {
        box-sizing: border-box !important;
        vertical-align: middle !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        padding: 0.42rem 0.5rem !important;
      }
      .admin-unis-compact-table th {
        background-color: var(--bg-subtle) !important;
        color: var(--text-main) !important;
        font-size: 0.7rem !important;
        font-weight: 700 !important;
        text-transform: uppercase !important;
        letter-spacing: 0.04em !important;
        line-height: 1.25 !important;
        padding: 0.55rem 0.5rem !important;
        border-bottom: 1px solid var(--border-subtle) !important;
        white-space: nowrap !important;
      }
      .admin-unis-compact-table td {
        font-size: 0.8rem !important;
        border-bottom: 1px solid var(--border-subtle) !important;
        color: #0f172a !important;
      }
      .admin-unis-compact-table tr:hover td {
        background-color: rgba(13, 148, 136, 0.035) !important;
      }
      [data-theme="dark"] .admin-unis-compact-table tr:hover td {
        background-color: rgba(255, 255, 255, 0.035) !important;
      }

      /* Compact Action Group & Buttons */
      .admin-unis-compact-table .admin-action-group {
        display: inline-flex !important;
        align-items: center !important;
        gap: 0.35rem !important;
        justify-content: flex-end !important;
        flex-wrap: nowrap !important;
      }
      .admin-unis-compact-table .admin-action-icon-btn {
        width: 28px !important;
        height: 28px !important;
        padding: 0 !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        border-radius: var(--radius-sm) !important;
        flex-shrink: 0 !important;
        border: 1px solid var(--border-subtle) !important;
        background: var(--bg-card) !important;
        color: #0f172a !important;
        cursor: pointer !important;
        transition: all 0.15s ease !important;
      }
      .admin-unis-compact-table .admin-action-icon-btn:hover {
        background: #f1f5f9 !important;
        color: #0f172a !important;
        border-color: #94a3b8 !important;
        transform: translateY(-1px) !important;
      }
      .admin-unis-compact-table .admin-action-icon-btn.btn-action-dashboard:hover,
      .admin-unis-compact-table .admin-action-icon-btn.btn-action-view:hover,
      .admin-unis-compact-table .admin-action-icon-btn.btn-action-edit:hover,
      .admin-unis-compact-table .admin-action-icon-btn.btn-action-delete:hover {
        color: #0f172a !important;
        border-color: #94a3b8 !important;
        background: #f1f5f9 !important;
      }
      .admin-unis-compact-table .admin-action-icon-btn svg {
        width: 13px !important;
        height: 13px !important;
      }

      /* Tablet Optimization (769px to 1024px) */
      @media (min-width: 769px) and (max-width: 1024px) {
        .admin-unis-compact-table th,
        .admin-unis-compact-table td {
          padding: 0.35rem 0.38rem !important;
          font-size: 0.75rem !important;
        }
        .admin-unis-compact-table th {
          font-size: 0.65rem !important;
          padding: 0.45rem 0.38rem !important;
        }
        .admin-unis-compact-table .admin-action-icon-btn {
          width: 25px !important;
          height: 25px !important;
        }
        .admin-unis-compact-table .admin-action-icon-btn svg {
          width: 12px !important;
          height: 12px !important;
        }
      }

      /* Mobile Stacked Card View (≤ 768px) */
      @media (max-width: 768px) {
        .admin-unis-table-container {
          overflow-x: visible !important;
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
        }
        .admin-unis-compact-table {
          display: block !important;
          width: 100% !important;
          border: none !important;
        }
        .admin-unis-compact-table thead {
          display: none !important;
        }
        .admin-unis-compact-table tbody {
          display: flex !important;
          flex-direction: column !important;
          gap: 0.75rem !important;
          width: 100% !important;
        }
        .admin-unis-compact-table tr.admin-user-row {
          display: grid !important;
          grid-template-columns: 1fr 1fr !important;
          gap: 0.45rem 0.75rem !important;
          background: var(--bg-card) !important;
          border: 1px solid var(--border-subtle) !important;
          border-radius: var(--radius-md) !important;
          padding: 0.85rem !important;
          box-shadow: var(--shadow-xs) !important;
          box-sizing: border-box !important;
          width: 100% !important;
        }
        .admin-unis-compact-table td {
          display: block !important;
          padding: 0 !important;
          border: none !important;
          box-sizing: border-box !important;
          width: 100% !important;
          max-width: 100% !important;
        }
        /* Top of card: University Identity spans full width */
        .admin-unis-compact-table td.uni-cell-identity {
          grid-column: 1 / -1 !important;
          border-bottom: 1px solid var(--border-subtle) !important;
          padding-bottom: 0.55rem !important;
          margin-bottom: 0.15rem !important;
        }
        /* Bottom of card: Actions span full width */
        .admin-unis-compact-table td.admin-actions-cell {
          grid-column: 1 / -1 !important;
          border-top: 1px solid var(--border-subtle) !important;
          padding-top: 0.6rem !important;
          margin-top: 0.2rem !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
        }
        .admin-unis-compact-table td[data-label]::before {
          content: attr(data-label);
          font-size: 0.62rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.03em;
          color: var(--text-muted);
          display: block;
          margin-bottom: 0.12rem;
        }
        .admin-unis-compact-table .admin-action-group {
          width: 100% !important;
          justify-content: flex-end !important;
          gap: 0.45rem !important;
        }
        .admin-unis-compact-table .admin-action-icon-btn {
          width: 32px !important;
          height: 32px !important;
        }
        .admin-unis-compact-table .admin-action-icon-btn svg {
          width: 14px !important;
          height: 14px !important;
        }
      }
    </style>
    <div class="admin-table-container admin-unis-table-container">
      <table class="admin-table admin-unis-compact-table" style="width: 100%;">
        <thead>
          ${subpage === "domains"
      ? `
            <tr>
              <th style="width: 25%;" title="${t("admin_unis_col_domain_pattern") || "Institutional Domain"}">${t("admin_unis_col_domain_pattern") || "Institutional Domain"}</th>
              <th style="width: 27%;" title="${t("admin_unis_col_assigned_uni") || "Assigned University"}">${t("admin_unis_col_assigned_uni") || "Assigned University"}</th>
              <th style="width: 18%;" title="${t("admin_unis_col_validation_rule") || "Validation Rule"}">${t("admin_unis_col_validation_rule") || "Validation Rule"}</th>
              <th style="width: 14%;" title="${t("admin_unis_col_disposable_guard") || "Disposable Guard"}">${t("admin_unis_col_disposable_guard") || "Disposable Guard"}</th>
              <th style="width: 8%;" title="${t("admin_unis_col_status") || "Status"}">${t("admin_unis_col_status") || "Status"}</th>
              <th style="width: 8%; text-align: right;" title="${t("admin_unis_col_actions") || "Actions"}">${t("admin_unis_col_actions") || "Actions"}</th>
            </tr>
          `
      : subpage === "campuses"
        ? `
            <tr>
              <th style="width: 28%;" title="${t("admin_unis_col_campus_hub") || "Campus Hub & Partition"}">${t("admin_unis_col_campus_hub") || "Campus Hub & Partition"}</th>
              <th style="width: 18%;" title="${t("admin_unis_col_geofence") || "Geofence Radius"}">${t("admin_unis_col_geofence") || "Geofence Radius"}</th>
              <th style="width: 28%;" title="${t("admin_unis_col_corridors") || "Primary Corridors"}">${t("admin_unis_col_corridors") || "Primary Corridors"}</th>
              <th style="width: 12%;" title="${t("admin_unis_col_commuters") || "Commuters"}">${t("admin_unis_col_commuters") || "Commuters"}</th>
              <th style="width: 14%; text-align: right;" title="${t("admin_unis_col_status") || "Status"}">${t("admin_unis_col_status") || "Status"}</th>
            </tr>
          `
        : subpage === "status"
          ? `
            <tr>
              <th style="width: 30%;" title="${t("admin_unis_col_tenant_partition") || "Tenant Name & Partition"}">${t("admin_unis_col_tenant_partition") || "Tenant Name & Partition"}</th>
              <th style="width: 18%;" title="${t("admin_unis_col_isolation_level") || "Database Isolation"}">${t("admin_unis_col_isolation_level") || "Database Isolation"}</th>
              <th style="width: 15%;" title="${t("admin_unis_col_peer_count") || "Registered Peers"}">${t("admin_unis_col_peer_count") || "Registered Peers"}</th>
              <th style="width: 15%;" title="${t("admin_unis_col_health") || "Partition Health"}">${t("admin_unis_col_health") || "Partition Health"}</th>
              <th style="width: 22%; text-align: right;" title="${t("admin_unis_col_toggle_status") || "Tenant Status"}">${t("admin_unis_col_toggle_status") || "Tenant Status"}</th>
            </tr>
          `
          : `
            <tr>
              <th style="width: 25%;" title="${t("admin_unis_col_name") || "University & Identity"}">${t("admin_unis_col_name") || "University & Identity"}</th>
              <th style="width: 8%;" title="${t("admin_unis_col_slug") || "Slug"}">${t("admin_unis_col_slug") || "Slug"}</th>
              <th style="width: 17%;" title="${t("admin_unis_col_domain") || "Institutional Domain"}">${t("admin_unis_col_domain") || "Institutional Domain"}</th>
              <th style="width: 11%;" title="${t("admin_unis_col_students") || "Registered Students"}">${t("admin_unis_col_students") || "Registered Students"}</th>
              <th style="width: 11%;" title="${t("admin_unis_col_fleet") || "Campus Fleet"}">${t("admin_unis_col_fleet") || "Campus Fleet"}</th>
              <th style="width: 10%;" title="${t("admin_unis_col_status") || "Tenant Status"}">${t("admin_unis_col_status") || "Tenant Status"}</th>
              <th style="width: 18%; text-align: right;" title="${t("admin_unis_col_actions") || "Actions"}">${t("admin_unis_col_actions") || "Actions"}</th>
            </tr>
          `
    }
        </thead>
        <tbody id="admin-unis-tbody">
          <tr>
            <td colspan="7" style="text-align: center; padding: 3rem 1.5rem; color: var(--text-muted);">
              <div style="display: inline-block; margin-bottom: 0.6rem;"><span class="pulse-dot"></span></div>
              <div style="font-size: 0.88rem; font-weight: 500;">Loading university tenants from database...</div>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="admin-table-footer" id="admin-unis-footer" style="padding: 0.75rem 1.25rem; font-size: 0.82rem; color: var(--text-muted); border-top: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem;">
        <span>Loading records...</span>
      </div>
    </div>

    <!-- Modal Container -->
    <div id="admin-uni-modal-container"></div>
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

let cachedUniversities = [];

export async function initAdminUniversitiesEvents(subpage = "all") {
  initAdminLayoutEvents();

  const tbody = document.getElementById("admin-unis-tbody");
  const footer = document.getElementById("admin-unis-footer");
  const searchInput = document.getElementById("uni-search-input");
  const domainFilter = document.getElementById("uni-domain-filter");
  const statusFilter = document.getElementById("uni-status-filter");
  const refreshBtn = document.getElementById("uni-refresh-btn");
  const refreshIconSvg = document.getElementById("uni-refresh-icon-svg");
  const backBtn = document.getElementById("uni-toolbar-back-btn");
  const countBadge = document.getElementById("uni-toolbar-total-count");
  const systemTotalBadge = document.getElementById("uni-toolbar-system-total");

  // Back button handler
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.hash = "#/admin/dashboard";
      }
    });
  }

  // Refresh button handler
  if (refreshBtn) {
    refreshBtn.addEventListener("click", async () => {
      refreshBtn.disabled = true;
      if (refreshIconSvg) {
        refreshIconSvg.style.transform = "rotate(360deg)";
      }
      try {
        await loadUniversities();
        showAdminToast("University records synchronized with database", "success");
      } catch (e) {
        showAdminToast("Failed to refresh university records", "error");
      } finally {
        setTimeout(() => {
          if (refreshIconSvg) refreshIconSvg.style.transform = "none";
          refreshBtn.disabled = false;
        }, 600);
      }
    });
  }

  // Pagination state (10 items per page)
  const PAGE_SIZE = 10;
  let currentPage = 1;
  let currentFilteredList = [];

  // Search input handler
  if (searchInput) {
    searchInput.addEventListener("input", () => applyFilters(true));
  }

  // Filters handler
  if (domainFilter) domainFilter.addEventListener("change", () => applyFilters(true));
  if (statusFilter) statusFilter.addEventListener("change", () => applyFilters(true));

  // Load from API
  await loadUniversities();

  async function loadUniversities() {
    try {
      const res = await fetchWithAuth("/api/v1/admin/universities");
      if (res.ok) {
        cachedUniversities = await res.json();
        populateDomainFilter(cachedUniversities);
        applyFilters(false);
      } else {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; padding: 2.5rem; color: #ef4444;">Failed to load universities from database.</td></tr>`;
      }
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; padding: 2.5rem; color: #ef4444;">Error connecting to backend service.</td></tr>`;
    }
  }

  function populateDomainFilter(unis) {
    if (!domainFilter) return;
    const currentVal = domainFilter.value;
    domainFilter.innerHTML = `<option value="all">${t("admin_unis_filter_all_domains") || "All Domains"}</option>`;
    unis.forEach((u) => {
      const opt = document.createElement("option");
      opt.value = u.email_domain;
      opt.textContent = `@${u.email_domain} (${u.slug.toUpperCase()})`;
      domainFilter.appendChild(opt);
    });
    if (currentVal) domainFilter.value = currentVal;
  }

  function applyFilters(resetPage = true) {
    if (resetPage) currentPage = 1;

    const q = searchInput ? searchInput.value.toLowerCase().trim() : "";
    const selectedDomain = domainFilter ? domainFilter.value : "all";
    const selectedStatus = statusFilter ? statusFilter.value : "all";

    let filtered = cachedUniversities.filter((u) => {
      // Search
      const matchesSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.slug.toLowerCase().includes(q) ||
        u.email_domain.toLowerCase().includes(q);

      // Domain
      const matchesDomain = selectedDomain === "all" || u.email_domain === selectedDomain;

      // Status: "all" displays active and disabled, hiding archived tenants by default
      let matchesStatus = false;
      if (selectedStatus === "all") {
        matchesStatus = !u.is_archived;
      } else if (selectedStatus === "active") {
        matchesStatus = u.is_active === true && !u.is_archived;
      } else if (selectedStatus === "disabled") {
        matchesStatus = u.is_active === false && !u.is_archived;
      } else if (selectedStatus === "archived") {
        matchesStatus = Boolean(u.is_archived) === true;
      }

      return matchesSearch && matchesDomain && matchesStatus;
    });

    currentFilteredList = filtered;

    if (countBadge) countBadge.textContent = filtered.length;
    if (systemTotalBadge) {
      systemTotalBadge.textContent = `(${cachedUniversities.length} total)`;
    }

    if (subpage === "domains") {
      renderDomainsRows(filtered);
    } else if (subpage === "campuses") {
      renderCampusesRows(filtered);
    } else if (subpage === "status") {
      renderStatusRows(filtered);
    } else {
      renderUniversitiesRows(filtered);
    }
  }

  function renderUniversitiesRows(allFiltered) {
    if (!tbody) return;
    if (!allFiltered || allFiltered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 3.5rem 1.5rem; color: var(--text-muted);">
            <div style="font-size: 1.05rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
              No matching university tenants found
            </div>
            <div style="font-size: 0.84rem; color: var(--text-light); max-width: 420px; margin: 0 auto 1.25rem auto;">
              Try clearing search queries or switching the domain and status filters.
            </div>
            <a
              href="#/admin/universities/add"
              class="btn btn-primary btn-sm"
              style="display: inline-flex; align-items: center; gap: 0.45rem; font-weight: 700; padding: 0.5rem 1.15rem; border-radius: var(--radius-md); background: #0f172a; color: #fff; text-decoration: none; box-shadow: none;"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              <span>Add University</span>
            </a>
          </td>
        </tr>
      `;
      if (footer) {
        footer.innerHTML = `<span>Showing <strong>0</strong> of <strong>${cachedUniversities.length}</strong> university tenants</span>`;
      }
      return;
    }

    const totalCount = allFiltered.length;
    const totalPages = Math.ceil(totalCount / PAGE_SIZE) || 1;
    if (currentPage > totalPages) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;

    const startIndex = (currentPage - 1) * PAGE_SIZE;
    const endIndex = Math.min(startIndex + PAGE_SIZE, totalCount);
    const paginatedUnis = allFiltered.slice(startIndex, endIndex);

    tbody.innerHTML = paginatedUnis
      .map((u) => {
        const initials = u.slug.toUpperCase();
        const isArchived = Boolean(u.is_archived);
        const statusHtml = isArchived
          ? `<span style="color: #0f172a; font-weight: 700; font-size: 0.74rem; display: inline-flex; align-items: center; gap: 0.3rem;"><span style="width: 5px; height: 5px; border-radius: 50%; background: #0f172a; display: inline-block;"></span><span>Archived</span></span>`
          : u.is_active
            ? `<span style="color: #0f172a; font-weight: 700; font-size: 0.74rem; display: inline-flex; align-items: center; gap: 0.3rem;"><span style="width: 5px; height: 5px; border-radius: 50%; background: #0f172a; display: inline-block;"></span><span>Active</span></span>`
            : `<span style="color: #0f172a; font-weight: 700; font-size: 0.74rem; display: inline-flex; align-items: center; gap: 0.3rem;"><span style="width: 5px; height: 5px; border-radius: 50%; background: #0f172a; display: inline-block;"></span><span>Disabled</span></span>`;

        return `
          <tr data-uni-id="${u.id}" class="admin-user-row" style="${isArchived ? "opacity: 0.88; background: rgba(15, 23, 42, 0.02);" : ""}">
            <!-- 1. University & Identity -->
            <td class="uni-cell-identity">
              <div style="display: flex; align-items: center; gap: 0.45rem; min-width: 0;">
                <div style="width: 26px; height: 26px; border-radius: 50%; background: #f1f5f9; color: #0f172a; border: 1.5px solid #cbd5e1; font-weight: 800; font-size: 0.72rem; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  ${initials.slice(0, 3)}
                </div>
                <div style="min-width: 0; flex: 1;">
                  <div style="font-weight: 700; color: #0f172a; font-size: 0.82rem; line-height: 1.2; display: flex; align-items: center; gap: 0.3rem;" title="${escapeHtml(u.name)}">
                    <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(u.name)}</span>
                    ${isArchived
            ? `<span class="badge" style="background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; font-size: 0.58rem; padding: 0.04rem 0.28rem; border-radius: 4px; font-weight: 700; flex-shrink: 0;">ARCHIVED</span>`
            : ""
          }
                  </div>
                </div>
              </div>
            </td>

            <!-- 2. Slug Identifier -->
            <td data-label="Slug">
              <code style="background: var(--bg-subtle); padding: 0.12rem 0.32rem; border-radius: 4px; font-size: 0.72rem; font-family: var(--font-mono, monospace); color: #0f172a; font-weight: 600; border: 1px solid var(--border-subtle); display: inline-block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: middle;" title="${escapeHtml(u.slug)}">${escapeHtml(u.slug)}</code>
            </td>

            <!-- 3. Institutional Domain -->
            <td data-label="Domain">
              <code style="background: var(--bg-subtle); padding: 0.12rem 0.35rem; border-radius: 4px; font-size: 0.72rem; font-family: var(--font-mono, monospace); color: #0f172a; font-weight: 600; border: 1px solid var(--border-subtle); display: inline-block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: middle;" title="@${escapeHtml(u.email_domain)}">@${escapeHtml(u.email_domain)}</code>
            </td>

            <!-- 4. Registered Students -->
            <td data-label="Students">
              <span style="font-weight: 700; color: #0f172a; font-size: 0.8rem;">${(u.user_count || 0).toLocaleString()}</span>
              <span style="font-size: 0.68rem; color: #0f172a; margin-left: 0.12rem;">peers</span>
            </td>

            <!-- 5. Campus Fleet -->
            <td data-label="Campus Fleet">
              <span class="badge" style="background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; font-weight: 700; font-size: 0.68rem; padding: 0.12rem 0.42rem; border-radius: 9999px; display: inline-flex; align-items: center; gap: 0.22rem;">
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="6" cy="17" r="4"></circle><circle cx="18" cy="17" r="4"></circle><path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path></svg>
                <span>${u.rider_count || 0} riders</span>
              </span>
            </td>

            <!-- 6. Tenant Status -->
            <td data-label="Tenant Status">${statusHtml}</td>

            <!-- 7. Actions Column -->
            <td class="admin-actions-cell" data-label="Actions">
              <div class="admin-action-group">
                <!-- 1. Open Campus Dashboard -->
                <a
                  href="#/uni-admin/dashboard"
                  class="admin-action-icon-btn btn-action-dashboard"
                  title="Campus Dashboard"
                  aria-label="Campus Dashboard"
                  style="text-decoration: none; display: inline-flex; align-items: center; justify-content: center; color: #0f172a;"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="3" width="7" height="7"></rect>
                    <rect x="14" y="3" width="7" height="7"></rect>
                    <rect x="14" y="14" width="7" height="7"></rect>
                    <rect x="3" y="14" width="7" height="7"></rect>
                  </svg>
                </a>

                <!-- 2. View Details -->
                <button
                  type="button"
                  class="admin-action-icon-btn btn-action-view view-uni-btn"
                  data-id="${u.id}"
                  title="View Details"
                  aria-label="View university details"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                </button>

                ${!isArchived
            ? `
                  <!-- 3. Edit Profile -->
                  <button
                    type="button"
                    class="admin-action-icon-btn btn-action-edit edit-uni-btn"
                    data-id="${u.id}"
                    title="Edit University"
                    aria-label="Edit university profile"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                  </button>

                  <!-- 4. Toggle Status -->
                  <button
                    type="button"
                    class="admin-action-icon-btn toggle-uni-status-btn"
                    data-id="${u.id}"
                    data-active="${u.is_active}"
                    title="${u.is_active ? "Disable Tenant Partition" : "Activate Tenant Partition"}"
                    aria-label="Toggle tenant status"
                    style="color: #0f172a;"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M18.36 6.64a9 9 0 1 1-12.73 0"></path>
                      <line x1="12" y1="2" x2="12" y2="12"></line>
                    </svg>
                  </button>
                `
            : `
                  <!-- Restore University (Undo/Restore Icon) -->
                  <button
                    type="button"
                    class="admin-action-icon-btn restore-uni-btn"
                    data-id="${u.id}"
                    data-name="${escapeHtml(u.name)}"
                    title="Restore University Tenant"
                    aria-label="Restore university tenant"
                    style="color: #0f172a;"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="1 4 1 10 7 10"></polyline>
                      <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
                    </svg>
                  </button>
                `
          }

                <!-- 5. Remove University (Trash Can Icon) -->
                <button
                  type="button"
                  class="admin-action-icon-btn btn-action-delete permanent-delete-uni-btn remove-uni-btn"
                  data-id="${u.id}"
                  data-name="${escapeHtml(u.name)}"
                  data-active="${u.is_active}"
                  title="Remove University"
                  aria-label="Remove university"
                  style="color: #0f172a;"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    <line x1="10" y1="11" x2="10" y2="17"></line>
                    <line x1="14" y1="11" x2="14" y2="17"></line>
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    if (footer) {
      footer.innerHTML = `
        <div style="font-size: 0.82rem; color: #0f172a; font-weight: 500;">
          Showing <strong style="color: #0f172a; font-weight: 700;">${startIndex + 1}</strong> to <strong style="color: #0f172a; font-weight: 700;">${endIndex}</strong> of <strong style="color: #0f172a; font-weight: 700;">${totalCount}</strong> university tenants
        </div>
        ${totalPages > 1
          ? `
          <div class="admin-pagination" style="display: flex; align-items: center; gap: 0.35rem;">
            <button
              type="button"
              id="uni-page-prev"
              class="btn btn-outline btn-sm admin-pagination-btn"
              style="padding: 0.35rem 0.75rem; font-size: 0.78rem; font-weight: 600; color: #0f172a; border-radius: var(--radius-md); ${currentPage <= 1 ? "opacity: 0.4; cursor: not-allowed;" : "cursor: pointer;"
          }"
              ${currentPage <= 1 ? "disabled" : ""}
            >
              &laquo; Prev
            </button>
            ${Array.from({ length: totalPages }, (_, i) => i + 1)
            .map(
              (p) => `
              <button
                type="button"
                class="btn btn-sm admin-page-num-btn"
                data-page="${p}"
                style="min-width: 32px; height: 32px; padding: 0 0.5rem; font-size: 0.8rem; font-weight: ${p === currentPage ? "800" : "600"
                }; border-radius: var(--radius-md); ${p === currentPage
                  ? "background: #0f172a; color: #ffffff; border: 1px solid #0f172a; box-shadow: none;"
                  : "background: var(--bg-card); color: #0f172a; border: 1px solid var(--border-subtle); cursor: pointer;"
                }"
              >
                ${p}
              </button>
            `
            )
            .join("")}
            <button
              type="button"
              id="uni-page-next"
              class="btn btn-outline btn-sm admin-pagination-btn"
              style="padding: 0.35rem 0.75rem; font-size: 0.78rem; font-weight: 600; color: #0f172a; border-radius: var(--radius-md); ${currentPage >= totalPages ? "opacity: 0.4; cursor: not-allowed;" : "cursor: pointer;"
          }"
              ${currentPage >= totalPages ? "disabled" : ""}
            >
              Next &raquo;
            </button>
          </div>
        `
          : ""
        }
      `;

      // Pagination events
      const prevBtn = document.getElementById("uni-page-prev");
      const nextBtn = document.getElementById("uni-page-next");
      if (prevBtn && currentPage > 1) {
        prevBtn.addEventListener("click", () => {
          currentPage--;
          renderUniversitiesRows(allFiltered);
        });
      }
      if (nextBtn && currentPage < totalPages) {
        nextBtn.addEventListener("click", () => {
          currentPage++;
          renderUniversitiesRows(allFiltered);
        });
      }
      document.querySelectorAll(".admin-page-num-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const targetPage = parseInt(e.currentTarget.getAttribute("data-page"), 10);
          if (targetPage && targetPage !== currentPage) {
            currentPage = targetPage;
            renderUniversitiesRows(allFiltered);
          }
        });
      });
    }

    attachActionEvents();
  }

  function renderDomainsRows(unis) {
    if (!tbody) return;
    if (!unis || unis.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 3rem 1.5rem; color: var(--text-muted);">No domains matching search criteria.</td></tr>`;
      return;
    }

    tbody.innerHTML = unis
      .map((u) => {
        return `
          <tr data-uni-id="${u.id}" class="admin-user-row">
            <td data-label="Domain">
              <code style="background: var(--bg-subtle); padding: 0.14rem 0.38rem; border-radius: 4px; font-size: 0.74rem; font-family: var(--font-mono, monospace); color: var(--primary); font-weight: 700; border: 1px solid var(--border-subtle); display: inline-block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: middle;">@${escapeHtml(u.email_domain)}</code>
            </td>
            <td class="uni-cell-identity" data-label="Assigned University">
              <div style="font-weight: 700; color: var(--text-main); font-size: 0.82rem; line-height: 1.25; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escapeHtml(u.name)}">${escapeHtml(u.name)}</div>
              <div style="font-size: 0.68rem; color: var(--text-light); margin-top: 0.05rem;">Tenant #${u.id} (${escapeHtml(u.slug)})</div>
            </td>
            <td data-label="Validation Rule">
              <span style="font-size: 0.74rem; color: var(--text-muted);">Exact suffix match + OTP code</span>
            </td>
            <td data-label="Disposable Guard">
              <span class="badge" style="background: rgba(16, 185, 129, 0.1); color: #059669; border: 1px solid rgba(16, 185, 129, 0.25); font-weight: 700; font-size: 0.68rem; padding: 0.12rem 0.42rem; border-radius: 9999px;">
                Blocked
              </span>
            </td>
            <td data-label="Status">
              ${u.is_active
            ? `<span class="badge badge-live" style="font-size: 0.68rem; padding: 0.12rem 0.4rem;">Enforced</span>`
            : `<span class="badge" style="font-size: 0.68rem; padding: 0.12rem 0.4rem;">Disabled</span>`
          }
            </td>
            <td class="admin-actions-cell" data-label="Actions">
              <div class="admin-action-group">
                <button type="button" class="admin-action-icon-btn btn-action-view view-uni-btn" data-id="${u.id}" title="View Domain Policy" aria-label="View domain policy">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    if (footer) {
      footer.innerHTML = `<span>Showing <strong>${unis.length}</strong> of <strong>${cachedUniversities.length}</strong> authorized institutional domains</span>`;
    }

    attachActionEvents();
  }

  function renderCampusesRows(unis) {
    if (!tbody) return;
    if (!unis || unis.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 3rem 1.5rem; color: var(--text-muted);">No campus corridors matching criteria.</td></tr>`;
      return;
    }

    const campusesData = [
      { slug: "diu", hub: "DIU Ashulia (DSC) Campus", geofence: "15.0 km radius", corridors: "Mirpur 10, Gabtoli, Ashulia Highway, Uttara", commuters: "High Volume" },
      { slug: "diu", hub: "DIU Dhanmondi Campus", geofence: "10.0 km radius", corridors: "Sobhanbag, Dhanmondi 27, Panthapath, Farmgate", commuters: "Urban Core" },
      { slug: "bracu", hub: "BRACU Merul Badda Campus", geofence: "12.0 km radius", corridors: "Rampura, Hatirjheel, Gulshan-1, Badda Highway", commuters: "Dense Corridor" },
      { slug: "nsu", hub: "NSU Bashundhara Campus", geofence: "14.0 km radius", corridors: "Kuril Flyover, 300 Feet Expressway, Airport Road", commuters: "Expressway" },
      { slug: "aiub", hub: "AIUB Kuratoli Campus", geofence: "12.0 km radius", corridors: "Khilkhet, Kuratoli Road, Uttara Sector 1-4", commuters: "High Volume" },
      { slug: "iub", hub: "IUB Bashundhara Campus", geofence: "14.0 km radius", corridors: "Progoti Sarani, Notun Bazar, Bashundhara Gate", commuters: "Urban Hub" },
      { slug: "du", hub: "DU Curzon Hall / Nilkhet Hub", geofence: "10.0 km radius", corridors: "Shahbagh, Nilkhet, Azimpur, Katabon", commuters: "Historical Hub" },
    ];

    tbody.innerHTML = campusesData
      .map((c) => {
        const parentUni = unis.find((u) => u.slug === c.slug) || { name: c.hub, is_active: true };
        return `
          <tr class="admin-user-row">
            <td class="uni-cell-identity" data-label="Campus Hub">
              <div style="font-weight: 700; color: var(--text-main); font-size: 0.82rem; line-height: 1.25; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${c.hub}">${c.hub}</div>
              <div style="font-size: 0.68rem; color: var(--text-light); margin-top: 0.05rem;">${parentUni.name}</div>
            </td>
            <td data-label="Geofence">
              <span class="badge" style="background: rgba(14, 165, 233, 0.1); color: #0284c7; border: 1px solid rgba(14, 165, 233, 0.25); font-weight: 700; font-size: 0.68rem; padding: 0.12rem 0.42rem; border-radius: 9999px;">
                ${c.geofence}
              </span>
            </td>
            <td data-label="Corridors">
              <span style="font-size: 0.76rem; color: var(--text-muted); word-break: break-word;">${c.corridors}</span>
            </td>
            <td data-label="Commuters">
              <span style="font-weight: 600; font-size: 0.76rem; color: var(--text-main);">${c.commuters}</span>
            </td>
            <td class="admin-actions-cell" data-label="Status" style="text-align: right;">
              <span class="badge badge-live" style="font-size: 0.68rem; padding: 0.12rem 0.4rem;">Operational</span>
            </td>
          </tr>
        `;
      })
      .join("");

    if (footer) {
      footer.innerHTML = `<span>Showing <strong>${campusesData.length}</strong> active campus geofence hubs</span>`;
    }
  }

  function renderStatusRows(unis) {
    if (!tbody) return;
    if (!unis || unis.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 3rem 1.5rem; color: var(--text-muted);">No tenant partitions found.</td></tr>`;
      return;
    }

    tbody.innerHTML = unis
      .map((u) => {
        const isArchived = Boolean(u.is_archived);
        const statusHtml = isArchived
          ? `<span style="color: #d97706; font-weight: 700; font-size: 0.74rem; display: inline-flex; align-items: center; gap: 0.3rem;"><span style="width: 5px; height: 5px; border-radius: 50%; background: #d97706; display: inline-block;"></span><span>Archived Partition</span></span>`
          : u.is_active
            ? `<span style="color: #059669; font-weight: 700; font-size: 0.74rem; display: inline-flex; align-items: center; gap: 0.3rem;"><span style="width: 5px; height: 5px; border-radius: 50%; background: #059669; display: inline-block;"></span><span>Operational</span></span>`
            : `<span style="color: #dc2626; font-weight: 700; font-size: 0.74rem; display: inline-flex; align-items: center; gap: 0.3rem;"><span style="width: 5px; height: 5px; border-radius: 50%; background: #dc2626; display: inline-block;"></span><span>Standby / Disabled</span></span>`;

        return `
          <tr data-uni-id="${u.id}" class="admin-user-row" style="${isArchived ? "opacity: 0.88; background: rgba(245, 158, 11, 0.02);" : ""}">
            <td class="uni-cell-identity" data-label="Tenant Name">
              <div class="uni-name-cell" style="display: flex; align-items: center; gap: 0.35rem;">
                <span style="font-weight: 700; color: var(--text-main); font-size: 0.82rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escapeHtml(u.name)}">${escapeHtml(u.name)}</span>
                ${isArchived
            ? `<span class="badge" style="background: rgba(217, 119, 6, 0.12); color: #d97706; border: 1px solid rgba(217, 119, 6, 0.28); font-size: 0.58rem; padding: 0.04rem 0.28rem; border-radius: 4px; font-weight: 700;">ARCHIVED</span>`
            : ""
          }
              </div>
              <div style="font-size: 0.68rem; color: var(--text-light); font-family: monospace; margin-top: 0.05rem;">Partition: <code>${escapeHtml(u.slug)}</code></div>
            </td>
            <td data-label="Isolation">
              <span style="font-size: 0.74rem; font-family: monospace; color: var(--text-muted); background: var(--bg-subtle); padding: 0.12rem 0.32rem; border-radius: 4px; border: 1px solid var(--border-subtle); display: inline-block;">FK(universities.id == ${u.id})</span>
            </td>
            <td data-label="Commuters">
              <span style="font-weight: 700; color: var(--text-main); font-size: 0.8rem;">${(u.user_count || 0).toLocaleString()}</span>
              <span style="font-size: 0.68rem; color: var(--text-light);">commuters</span>
            </td>
            <td data-label="Health">
              <span class="badge ${isArchived ? "" : "badge-live"}" style="font-size: 0.68rem; padding: 0.12rem 0.4rem; ${isArchived ? "background: #fef3c7; color: #92400e;" : ""}">
                ${isArchived ? "Archived" : "99.8% Healthy"}
              </span>
            </td>
            <td class="admin-actions-cell" data-label="Tenant Status" style="text-align: right;">
              <div class="status-action-group" style="display: inline-flex; align-items: center; gap: 0.35rem; justify-content: flex-end;">
                ${statusHtml}
                ${isArchived
            ? `
                  <button
                    type="button"
                    class="btn btn-outline btn-sm restore-uni-btn"
                    data-id="${u.id}"
                    data-name="${escapeHtml(u.name)}"
                    style="font-size: 0.7rem; padding: 0.18rem 0.5rem; font-weight: 600; cursor: pointer; white-space: nowrap; color: #0284c7; border-color: #0284c7;"
                  >
                    Restore
                  </button>
                `
            : `
                  <button
                    type="button"
                    class="btn btn-outline btn-sm toggle-uni-status-btn"
                    data-id="${u.id}"
                    data-active="${u.is_active}"
                    style="font-size: 0.7rem; padding: 0.18rem 0.5rem; font-weight: 600; cursor: pointer; white-space: nowrap;"
                  >
                    ${u.is_active ? "Disable" : "Activate"}
                  </button>
                `
          }
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    if (footer) {
      footer.innerHTML = `<span>Showing <strong>${unis.length}</strong> institutional tenant partitions</span>`;
    }

    attachActionEvents();
  }

  function attachActionEvents() {
    // View Details Button
    document.querySelectorAll(".view-uni-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        openUniModal(id);
      });
    });

    // Edit University Button
    document.querySelectorAll(".edit-uni-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        openEditUniModal(id);
      });
    });

    // Toggle Status Button
    document.querySelectorAll(".toggle-uni-status-btn").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        const id = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        const currentActive = e.currentTarget.getAttribute("data-active") === "true";
        await toggleUniversityStatus(id, !currentActive);
      });
    });

    // Resend Admin Invitation Button
    document.querySelectorAll(".resend-inv-btn").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        const id = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        await handleResendInvitation(id);
      });
    });

    // 4. Archive University Button
    document.querySelectorAll(".archive-uni-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        openPermanentDeleteModal(id);
      });
    });

    // 5. Permanent Delete University Button (Red trash icon)
    document.querySelectorAll(".permanent-delete-uni-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        openPermanentDeleteModal(id);
      });
    });

    // Remove University Button (Trash icon)
    document.querySelectorAll(".remove-uni-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        openPermanentDeleteModal(id);
      });
    });

    // 6. Restore University Button
    document.querySelectorAll(".restore-uni-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        openRestoreUniModal(id);
      });
    });
  }

  async function handleResendInvitation(uniId) {
    try {
      showAdminToast("Generating fresh admin invitation token...", "info");
      const res = await fetchWithAuth(`/api/v1/admin/universities/${uniId}/invitations/resend`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      if (res.ok) {
        const data = await res.json();
        if (navigator.clipboard && data.activation_url) {
          try {
            await navigator.clipboard.writeText(data.activation_url);
          } catch (_) { }
        }
        showAdminToast(
          `Fresh invitation generated for ${data.invitation.email}! Link copied to clipboard (Expires in 48h).`,
          "success"
        );
        // Prompt for convenience so the admin can also manually copy if clipboard permission was denied
        await modernPrompt(
          "Fresh University Admin Activation Link (copied to clipboard, valid 48h):",
          data.activation_url,
          "Activation Link"
        );
        await loadUniversities();
      } else {
        const err = await res.json().catch(() => ({}));
        showAdminToast(err.detail || "Failed to resend admin invitation", "error");
      }
    } catch (e) {
      showAdminToast("Network error resending invitation", "error");
    }
  }

  async function toggleUniversityStatus(uniId, targetActive) {
    try {
      const res = await fetchWithAuth(`/api/v1/admin/universities/${uniId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: targetActive }),
      });

      if (res.ok) {
        const updated = await res.json();
        // Update local cache
        const idx = cachedUniversities.findIndex((u) => u.id === uniId);
        if (idx !== -1) {
          cachedUniversities[idx].is_active = targetActive;
        }
        applyFilters();
        showAdminToast(
          `Tenant '${updated.name}' is now ${targetActive ? "Active" : "Disabled"}.`,
          targetActive ? "success" : "warning"
        );
      } else {
        const err = await res.json().catch(() => ({}));
        showAdminToast(err.detail || "Failed to update tenant status", "error");
      }
    } catch (e) {
      showAdminToast("Network error updating status", "error");
    }
  }

  async function openUniModal(uniId) {
    const modalContainer = document.getElementById("admin-uni-modal-container");
    if (!modalContainer) return;

    try {
      const res = await fetchWithAuth(`/api/v1/admin/universities/${uniId}`);
      if (!res.ok) return;
      const uni = await res.json();

      const brandColor = uni.primary_color || "#0284c7";
      const adminUsername = uni.initial_admin_username || `${uni.slug}admin`;
      const adminPassword = uni.initial_admin_password || `${uni.slug}12345`;
      const adminEmail = uni.initial_admin_email || `admin@${uni.email_domain}`;
      const adminName = uni.initial_admin_name || `${uni.name} Administrator`;
      const createdObj = uni.created_at ? new Date(uni.created_at) : new Date();
      const createdDateStr = createdObj.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
      const createdTimeStr = createdObj.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });

      modalContainer.innerHTML = `
        <div class="admin-modal-overlay" id="uni-modal-backdrop" style="position: fixed; inset: 0; background: rgba(0, 0, 0, 0.55); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 9999; padding: 1rem;">
          <div class="admin-modal-container" style="max-width: 580px; width: 100%; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.18); padding: 1.4rem; box-sizing: border-box; display: flex; flex-direction: column; gap: 0.9rem;">
            
            <!-- 1. Header -->
            <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #f1f5f9; padding-bottom: 0.75rem;">
              <div style="display: flex; align-items: center; gap: 0.75rem; min-width: 0;">
                <div style="width: 42px; height: 42px; border-radius: 10px; background: #0f172a; color: #ffffff; font-weight: 800; font-size: 0.9rem; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  ${uni.slug.toUpperCase().slice(0, 3)}
                </div>
                <div style="min-width: 0;">
                  <h3 style="font-size: 1.15rem; font-weight: 800; color: #0f172a; margin: 0; line-height: 1.25; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escapeHtml(uni.name)}">
                    ${escapeHtml(uni.name)}
                  </h3>
                  <div style="display: flex; align-items: center; gap: 0.45rem; margin-top: 0.2rem; font-size: 0.75rem; color: #64748b; flex-wrap: wrap;">
                    <span style="font-family: monospace; font-weight: 700; color: #0284c7;">@${escapeHtml(uni.email_domain)}</span>
                    <span>&bull;</span>
                    <span style="font-family: monospace;">Tenant #${uni.id}</span>
                    <span>&bull;</span>
                    <span style="color: #059669; font-weight: 700; display: inline-flex; align-items: center; gap: 0.25rem;"><span style="width: 5px; height: 5px; border-radius: 50%; background: #059669; display: inline-block;"></span>Active</span>
                  </div>
                </div>
              </div>
              <button id="close-uni-x" style="background: none; border: none; font-size: 1.4rem; color: #94a3b8; cursor: pointer; line-height: 1; padding: 0.2rem 0.4rem; border-radius: 4px;" title="Close dialog">&times;</button>
            </div>

            <!-- 2. University Administrator Access (Clean Light SaaS Card - No Black BG) -->
            <div style="background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 1rem 1.15rem; display: flex; flex-direction: column; gap: 0.65rem;">
              <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #e2e8f0; padding-bottom: 0.5rem;">
                <div style="display: flex; align-items: center; gap: 0.45rem;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                  <span style="font-size: 0.82rem; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.04em;">University Admin Login Credentials</span>
                </div>
                <div style="display: flex; align-items: center; gap: 0.45rem;">
                  <button type="button" id="view-modal-reset-creds-btn" style="background: #0f172a; color: #ffffff; border: none; font-size: 0.66rem; font-weight: 700; padding: 0.16rem 0.55rem; border-radius: 6px; cursor: pointer;">
                    Change / Reset
                  </button>
                  <span style="background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0; font-size: 0.66rem; font-weight: 700; padding: 0.12rem 0.5rem; border-radius: 9999px;">
                    Active Login
                  </span>
                </div>
              </div>

              <!-- Username & Password Row (Light Styled Cards) -->
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.65rem;">
                <!-- Username Box -->
                <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 0.55rem 0.75rem;">
                  <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.2rem;">
                    <span style="font-size: 0.66rem; font-weight: 700; color: #64748b; text-transform: uppercase;">Username</span>
                    <button type="button" class="copy-cred-btn" data-copy="${escapeHtml(adminUsername)}" style="background: #f1f5f9; border: 1px solid #cbd5e1; color: #0f172a; cursor: pointer; font-size: 0.66rem; font-weight: 700; padding: 0.12rem 0.45rem; border-radius: 4px; display: inline-flex; align-items: center; gap: 0.2rem;">
                      Copy
                    </button>
                  </div>
                  <div style="font-family: monospace; font-size: 0.94rem; font-weight: 800; color: #0f172a; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                    ${escapeHtml(adminUsername)}
                  </div>
                </div>

                <!-- Password Box -->
                <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 0.55rem 0.75rem;">
                  <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.2rem;">
                    <span style="font-size: 0.66rem; font-weight: 700; color: #64748b; text-transform: uppercase;">Password</span>
                    <div style="display: flex; align-items: center; gap: 0.3rem;">
                      <button type="button" id="toggle-pw-visibility-btn" style="background: #f1f5f9; border: 1px solid #cbd5e1; color: #475569; cursor: pointer; font-size: 0.66rem; font-weight: 700; padding: 0.12rem 0.45rem; border-radius: 4px;">
                        <span id="pw-eye-label">Show</span>
                      </button>
                      <button type="button" class="copy-cred-btn" data-copy="${escapeHtml(adminPassword)}" style="background: #f1f5f9; border: 1px solid #cbd5e1; color: #0f172a; cursor: pointer; font-size: 0.66rem; font-weight: 700; padding: 0.12rem 0.45rem; border-radius: 4px; display: inline-flex; align-items: center; gap: 0.2rem;">
                        Copy
                      </button>
                    </div>
                  </div>
                  <div id="pw-display-container" style="font-family: monospace; font-size: 0.94rem; font-weight: 800; color: #0f172a; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                    &bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;
                  </div>
                </div>
              </div>

              <!-- Admin Email & Focal Person Row -->
              <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 0.45rem 0.75rem; display: flex; align-items: center; justify-content: space-between; font-size: 0.76rem;">
                <div style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #475569;">
                  <span style="font-weight: 700; color: #64748b; text-transform: uppercase; font-size: 0.66rem; margin-right: 0.35rem;">Admin Email:</span>
                  <code style="font-family: monospace; color: #0f172a; font-weight: 700;">${escapeHtml(adminEmail)}</code>
                  <span style="margin: 0 0.4rem; color: #cbd5e1;">|</span>
                  <span style="font-weight: 600; color: #0f172a;">${escapeHtml(adminName)}</span>
                </div>
                <button type="button" class="copy-cred-btn" data-copy="${escapeHtml(adminEmail)}" style="background: #f1f5f9; border: 1px solid #cbd5e1; color: #0f172a; cursor: pointer; font-size: 0.66rem; font-weight: 700; padding: 0.12rem 0.45rem; border-radius: 4px; flex-shrink: 0; margin-left: 0.5rem;">
                  Copy Email
                </button>
              </div>
            </div>

            <!-- 3. University Creation Date & Time -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.65rem;">
              <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 0.6rem 0.8rem; display: flex; align-items: center; gap: 0.65rem;">
                <div style="width: 34px; height: 34px; border-radius: 6px; background: #f1f5f9; color: #0f172a; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                  </svg>
                </div>
                <div>
                  <div style="font-size: 0.66rem; font-weight: 700; color: #64748b; text-transform: uppercase;">Created Date</div>
                  <div style="font-size: 0.9rem; font-weight: 800; color: #0f172a; margin-top: 0.1rem;">
                    ${createdDateStr}
                  </div>
                </div>
              </div>

              <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 0.6rem 0.8rem; display: flex; align-items: center; gap: 0.65rem;">
                <div style="width: 34px; height: 34px; border-radius: 6px; background: #f1f5f9; color: #0f172a; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                  </svg>
                </div>
                <div>
                  <div style="font-size: 0.66rem; font-weight: 700; color: #64748b; text-transform: uppercase;">Created Time</div>
                  <div style="font-size: 0.9rem; font-weight: 800; color: #0f172a; margin-top: 0.1rem;">
                    ${createdTimeStr}
                  </div>
                </div>
              </div>
            </div>

            <!-- 4. Mobility & Fleet Statistics -->
            <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.55rem;">
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 0.5rem; text-align: center;">
                <div style="font-size: 0.64rem; font-weight: 700; color: #64748b; text-transform: uppercase;">Students</div>
                <div style="font-size: 1.15rem; font-weight: 800; color: #0f172a; margin-top: 0.05rem;">${(uni.total_users || 0).toLocaleString()}</div>
              </div>
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 0.5rem; text-align: center;">
                <div style="font-size: 0.64rem; font-weight: 700; color: #64748b; text-transform: uppercase;">Campus Fleet</div>
                <div style="font-size: 1.15rem; font-weight: 800; color: #0284c7; margin-top: 0.05rem;">${(uni.total_riders || 0).toLocaleString()}</div>
              </div>
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 0.5rem; text-align: center;">
                <div style="font-size: 0.64rem; font-weight: 700; color: #64748b; text-transform: uppercase;">Verified</div>
                <div style="font-size: 1.15rem; font-weight: 800; color: #059669; margin-top: 0.05rem;">${(uni.total_verified || 0).toLocaleString()}</div>
              </div>
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 0.5rem; text-align: center;">
                <div style="font-size: 0.64rem; font-weight: 700; color: #64748b; text-transform: uppercase;">Transit Routes</div>
                <div style="font-size: 1.15rem; font-weight: 800; color: #0f172a; margin-top: 0.05rem;">${uni.active_corridors || 0}</div>
              </div>
            </div>

            <!-- 5. Footer Actions -->
            <div style="display: flex; align-items: center; justify-content: space-between; border-top: 1px solid #f1f5f9; padding-top: 0.75rem; margin-top: 0.1rem;">
              <a
                href="#/uni-admin/dashboard"
                class="btn btn-outline btn-sm"
                style="font-size: 0.78rem; font-weight: 700; color: #0f172a; border-color: #cbd5e1; text-decoration: none; padding: 0.42rem 0.85rem; border-radius: 6px; display: inline-flex; align-items: center; gap: 0.35rem;"
              >
                <span>Campus Dashboard &rarr;</span>
              </a>

              <div style="display: flex; gap: 0.45rem;">
                <button
                  type="button"
                  id="view-modal-edit-btn"
                  class="btn btn-outline btn-sm"
                  style="font-size: 0.78rem; font-weight: 600; padding: 0.42rem 0.85rem; border-radius: 6px; cursor: pointer; color: #475569; border-color: #cbd5e1;"
                >
                  Edit University
                </button>
                <button
                  type="button"
                  id="close-uni-btn"
                  class="btn btn-sm"
                  style="font-size: 0.78rem; font-weight: 700; padding: 0.42rem 1.25rem; border-radius: 6px; cursor: pointer; background: #0f172a; color: #ffffff; border: 1px solid #0f172a;"
                >
                  Close
                </button>
              </div>
            </div>

          </div>
        </div>
      `;

      const close = () => {
        modalContainer.innerHTML = "";
      };
      document.getElementById("close-uni-x")?.addEventListener("click", close);
      document.getElementById("close-uni-btn")?.addEventListener("click", close);
      document.getElementById("uni-modal-backdrop")?.addEventListener("click", (e) => {
        if (e.target.id === "uni-modal-backdrop") close();
      });

      // Edit button handler
      document.getElementById("view-modal-edit-btn")?.addEventListener("click", () => {
        close();
        openEditUniModal(uni.id);
      });
      document.getElementById("view-modal-reset-creds-btn")?.addEventListener("click", () => {
        close();
        openEditUniModal(uni.id, true);
      });

      // Copy Credential Buttons
      modalContainer.querySelectorAll(".copy-cred-btn").forEach((btn) => {
        btn.addEventListener("click", async (e) => {
          const textToCopy = e.currentTarget.getAttribute("data-copy");
          if (!textToCopy) return;
          try {
            if (navigator.clipboard) {
              await navigator.clipboard.writeText(textToCopy);
            } else {
              const el = document.createElement("textarea");
              el.value = textToCopy;
              document.body.appendChild(el);
              el.select();
              document.execCommand("copy");
              document.body.removeChild(el);
            }
            showAdminToast("Copied to clipboard!", "success");
          } catch (_) {
            showAdminToast("Copy failed", "error");
          }
        });
      });

      // Toggle Password Visibility Button
      let isPwVisible = false;
      const togglePwBtn = document.getElementById("toggle-pw-visibility-btn");
      const pwDisplayContainer = document.getElementById("pw-display-container");
      const pwEyeLabel = document.getElementById("pw-eye-label");

      if (togglePwBtn && pwDisplayContainer) {
        togglePwBtn.addEventListener("click", () => {
          isPwVisible = !isPwVisible;
          if (isPwVisible) {
            pwDisplayContainer.textContent = adminPassword;
            pwDisplayContainer.style.letterSpacing = "normal";
            if (pwEyeLabel) pwEyeLabel.textContent = "Hide";
          } else {
            pwDisplayContainer.textContent = "••••••••";
            pwDisplayContainer.style.letterSpacing = "0.1em";
            if (pwEyeLabel) pwEyeLabel.textContent = "Show";
          }
        });
      }

    } catch (e) {
      showAdminToast("Failed to load university details", "error");
    }
  }

  async function openEditUniModal(uniId, focusCreds = false) {
    const modalContainer = document.getElementById("admin-uni-modal-container");
    if (!modalContainer) return;

    try {
      const res = await fetchWithAuth(`/api/v1/admin/universities/${uniId}`);
      if (!res.ok) return;
      const uni = await res.json();
      const currentAdminUsername = uni.initial_admin_username || `${uni.slug}admin`;

      modalContainer.innerHTML = `
        <div class="admin-modal-overlay" id="edit-uni-backdrop" style="padding: 1rem; overflow-y: auto;">
          <div class="admin-modal-container" style="max-width: 580px; width: 100%; max-height: 92vh; overflow-y: auto; padding: 1.25rem 1.4rem; box-sizing: border-box;">
            <div class="admin-modal-header" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.85rem; border-bottom: 1px solid var(--border-subtle); padding-bottom: 0.65rem;">
              <div>
                <h3 style="font-size: 1.06rem; font-weight: 800; color: #0f172a; margin: 0;">Edit University & Admin Credentials</h3>
                <span style="font-size: 0.72rem; color: #475569; font-family: monospace;">Partition #${uni.id}</span>
              </div>
              <button id="close-edit-x" style="background:none; border:none; font-size:1.4rem; color:#475569; cursor:pointer; line-height: 1;">&times;</button>
            </div>

            <form id="edit-uni-form" style="display: flex; flex-direction: column; gap: 0.72rem;">
              <div>
                <label style="display: block; font-size: 0.78rem; font-weight: 700; color: #0f172a; margin-bottom: 0.25rem;">University Name</label>
                <input type="text" id="edit-uni-name" class="form-control" value="${escapeHtml(uni.name)}" style="width: 100%; padding: 0.42rem 0.75rem; font-size: 0.84rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: #0f172a;" required />
              </div>

              <div class="grid grid-2" style="gap: 0.75rem;">
                <div>
                  <label style="display: block; font-size: 0.78rem; font-weight: 700; color: #0f172a; margin-bottom: 0.25rem;">Slug</label>
                  <input type="text" id="edit-uni-slug" class="form-control" value="${escapeHtml(uni.slug)}" style="width: 100%; padding: 0.42rem 0.75rem; font-size: 0.84rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: #0f172a; font-family: monospace;" required />
                </div>
                <div>
                  <label style="display: block; font-size: 0.78rem; font-weight: 700; color: #0f172a; margin-bottom: 0.25rem;">Email Domain</label>
                  <input type="text" id="edit-uni-domain" class="form-control" value="${escapeHtml(uni.email_domain)}" style="width: 100%; padding: 0.42rem 0.75rem; font-size: 0.84rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: #0f172a; font-family: monospace;" required />
                </div>
              </div>

              <div class="grid grid-2" style="gap: 0.75rem;">
                <div>
                  <label style="display: block; font-size: 0.78rem; font-weight: 700; color: #0f172a; margin-bottom: 0.25rem;">Brand Color</label>
                  <div style="display: flex; align-items: center; gap: 0.45rem;">
                    <input type="color" id="edit-uni-color-picker" value="${uni.primary_color || "#16a34a"}" style="width: 34px; height: 34px; padding: 2px; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); cursor: pointer;" />
                    <input type="text" id="edit-uni-color" class="form-control" value="${uni.primary_color || "#16a34a"}" style="flex: 1; padding: 0.42rem 0.75rem; font-size: 0.84rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: #0f172a; font-family: monospace;" />
                  </div>
                </div>
                <div>
                  <label style="display: block; font-size: 0.78rem; font-weight: 700; color: #0f172a; margin-bottom: 0.25rem;">Status</label>
                  <select id="edit-uni-status" class="form-control" style="width: 100%; padding: 0.42rem 0.75rem; font-size: 0.84rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: #0f172a;">
                    <option value="true" ${uni.is_active ? "selected" : ""}>Active Operational</option>
                    <option value="false" ${!uni.is_active ? "selected" : ""}>Disabled / Standby</option>
                  </select>
                </div>
              </div>

              <!-- University Admin Credentials (Reset / Change Anytime) -->
              <div style="background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 0.75rem 0.9rem;">
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.5rem;">
                  <div style="font-size: 0.76rem; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.03em;">University Admin Login (Reset / Update)</div>
                  <span style="font-size: 0.66rem; font-weight: 600; color: #475569;">Super Admin Override</span>
                </div>
                <div class="grid grid-2" style="gap: 0.75rem;">
                  <div>
                    <label style="display: block; font-size: 0.74rem; font-weight: 700; color: #0f172a; margin-bottom: 0.22rem;">Admin Username</label>
                    <input type="text" id="edit-uni-admin-username" class="form-control" value="${escapeHtml(currentAdminUsername)}" placeholder="e.g. diuadmin" style="width: 100%; padding: 0.4rem 0.7rem; font-size: 0.82rem; border: 1px solid #cbd5e1; border-radius: 6px; background: #ffffff; color: #0f172a; font-family: monospace;" />
                  </div>
                  <div>
                    <label style="display: block; font-size: 0.74rem; font-weight: 700; color: #0f172a; margin-bottom: 0.22rem;">New Admin Password</label>
                    <div style="position: relative; display: flex; align-items: center;">
                      <input type="password" id="edit-uni-admin-password" class="form-control" value="" placeholder="Leave blank to keep current" style="width: 100%; padding: 0.4rem 3.1rem 0.4rem 0.7rem; font-size: 0.82rem; border: 1px solid #cbd5e1; border-radius: 6px; background: #ffffff; color: #0f172a;" />
                      <button type="button" id="toggle-edit-admin-pw" style="position: absolute; right: 0.35rem; background: #f1f5f9; border: 1px solid #cbd5e1; color: #0f172a; font-size: 0.64rem; font-weight: 700; padding: 0.14rem 0.4rem; border-radius: 4px; cursor: pointer;">Show</button>
                    </div>
                  </div>
                </div>
                <div style="font-size: 0.68rem; color: #475569; margin-top: 0.35rem;">
                  Enter a new username or password (min 6 characters) to reset login. Leave password blank to keep existing.
                </div>
              </div>

              <div style="display: flex; justify-content: flex-end; gap: 0.65rem; margin-top: 0.2rem; border-top: 1px solid var(--border-subtle); padding-top: 0.75rem;">
                <button type="button" id="close-edit-btn" class="btn btn-outline btn-sm" style="color: #0f172a;">Cancel</button>
                <button type="submit" id="save-edit-btn" class="btn btn-primary btn-sm" style="background: #0f172a; color: #ffffff; border: none;">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      `;

      const toggleEditPwBtn = document.getElementById("toggle-edit-admin-pw");
      const editPwInput = document.getElementById("edit-uni-admin-password");
      if (toggleEditPwBtn && editPwInput) {
        toggleEditPwBtn.addEventListener("click", () => {
          const isPw = editPwInput.type === "password";
          editPwInput.type = isPw ? "text" : "password";
          toggleEditPwBtn.textContent = isPw ? "Hide" : "Show";
        });
      }

      if (focusCreds && editPwInput) {
        setTimeout(() => editPwInput.focus(), 50);
      }

      const colorPicker = document.getElementById("edit-uni-color-picker");
      const colorInput = document.getElementById("edit-uni-color");
      if (colorPicker && colorInput) {
        colorPicker.addEventListener("input", (e) => {
          colorInput.value = e.target.value;
        });
        colorInput.addEventListener("input", (e) => {
          if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
            colorPicker.value = e.target.value;
          }
        });
      }

      const close = () => {
        modalContainer.innerHTML = "";
      };
      document.getElementById("close-edit-x")?.addEventListener("click", close);
      document.getElementById("close-edit-btn")?.addEventListener("click", close);
      document.getElementById("edit-uni-backdrop")?.addEventListener("click", (e) => {
        if (e.target.id === "edit-uni-backdrop") close();
      });

      const editForm = document.getElementById("edit-uni-form");
      if (editForm) {
        editForm.addEventListener("submit", async (e) => {
          e.preventDefault();
          const saveBtn = document.getElementById("save-edit-btn");
          if (saveBtn) saveBtn.disabled = true;

          const updatedName = document.getElementById("edit-uni-name")?.value.trim();
          const updatedSlug = document.getElementById("edit-uni-slug")?.value.trim().toLowerCase();
          const updatedDomain = document.getElementById("edit-uni-domain")?.value.trim().toLowerCase().replace(/^@+/, "");
          const updatedColor = document.getElementById("edit-uni-color")?.value.trim();
          const updatedStatus = document.getElementById("edit-uni-status")?.value === "true";
          const updatedAdminUsername = document.getElementById("edit-uni-admin-username")?.value.trim().toLowerCase();
          const updatedAdminPassword = document.getElementById("edit-uni-admin-password")?.value || "";

          if (updatedAdminPassword && updatedAdminPassword.length < 6) {
            showAdminToast("New admin password must be at least 6 characters.", "error");
            if (saveBtn) saveBtn.disabled = false;
            return;
          }

          try {
            const payload = {
              name: updatedName,
              slug: updatedSlug,
              email_domain: updatedDomain,
              primary_color: updatedColor,
              is_active: updatedStatus,
            };
            if (updatedAdminUsername) {
              payload.admin_username = updatedAdminUsername;
            }
            if (updatedAdminPassword) {
              payload.admin_password = updatedAdminPassword;
            }

            const updateRes = await fetchWithAuth(`/api/v1/admin/universities/${uniId}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });

            if (updateRes.ok) {
              const saved = await updateRes.json();
              const idx = cachedUniversities.findIndex((u) => u.id === uniId);
              if (idx !== -1) {
                cachedUniversities[idx] = { ...cachedUniversities[idx], ...saved };
              }
              applyFilters();
              close();
              showAdminToast(`University '${saved.name}' updated successfully!`, "success");
            } else {
              const err = await updateRes.json().catch(() => ({}));
              showAdminToast(err.detail || "Failed to update university", "error");
            }
          } catch (err) {
            showAdminToast("Network error saving university", "error");
          } finally {
            if (saveBtn) saveBtn.disabled = false;
          }
        });
      }
    } catch (e) {
      showAdminToast("Failed to load university for editing", "error");
    }
  }

  function formatCount(val) {
    if (val === undefined || val === null) return "N/A";
    if (typeof val === "number") return val.toLocaleString();
    return val;
  }

  /**
   * =========================================================================
   * REMOVE / DELETE UNIVERSITY (Single-Step Alert with OK / Cancel)
   * =========================================================================
   */
  async function openPermanentDeleteModal(uniId) {
    const modalContainer = document.getElementById("admin-uni-modal-container");
    if (!modalContainer) return;

    let uni = cachedUniversities.find((u) => u.id === uniId);
    if (!uni) {
      try {
        const res = await fetchWithAuth(`/api/v1/admin/universities/${uniId}`);
        if (res.ok) uni = await res.json();
      } catch (_) { }
    }

    if (!uni) {
      showAdminToast("University not found", "error");
      return;
    }

    modalContainer.innerHTML = `
      <div class="admin-modal-overlay" id="perm-delete-backdrop" style="position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 9999;">
        <div class="admin-modal-container" style="max-width: 440px; width: 92%; padding: 1.75rem; border-radius: var(--radius-lg, 12px); background: var(--bg-card, #ffffff); border: 1px solid var(--border-subtle, #e2e8f0); box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); text-align: center; animation: adminModalFadeIn 0.2s ease-out;">
          <div style="width: 52px; height: 52px; border-radius: 50%; background: rgba(239, 68, 68, 0.12); color: #dc2626; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.1rem auto;">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
          </div>
          <h3 style="font-size: 1.22rem; font-weight: 800; color: var(--text-main, #0f172a); margin: 0 0 0.5rem 0;">Remove University?</h3>
          <p style="font-size: 0.92rem; color: var(--text-muted, #64748b); margin: 0 0 1.5rem 0; line-height: 1.5;">
            Are you sure you want to permanently remove <strong style="color: var(--text-main, #0f172a); font-weight: 800;">${escapeHtml(uni.name)}</strong>?
          </p>
          <div style="display: flex; gap: 0.75rem; justify-content: center;">
            <button type="button" id="cancel-perm-delete-btn" class="btn btn-outline btn-sm" style="min-width: 100px; padding: 0.55rem 1.25rem; font-weight: 600; font-size: 0.86rem; border-radius: var(--radius-md, 8px); cursor: pointer;">
              Cancel
            </button>
            <button
              type="button"
              id="submit-perm-delete-btn"
              class="btn btn-sm"
              style="min-width: 100px; padding: 0.55rem 1.4rem; background: #dc2626; color: #ffffff; border: none; font-weight: 700; font-size: 0.86rem; border-radius: var(--radius-md, 8px); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 0.45rem;"
            >
              <span id="submit-perm-delete-btn-label">OK</span>
            </button>
          </div>
        </div>
      </div>
    `;

    const close = () => {
      modalContainer.innerHTML = "";
    };

    document.getElementById("cancel-perm-delete-btn")?.addEventListener("click", close);
    document.getElementById("perm-delete-backdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "perm-delete-backdrop") close();
    });

    const submitBtn = document.getElementById("submit-perm-delete-btn");
    const labelSpan = document.getElementById("submit-perm-delete-btn-label");

    if (submitBtn) {
      submitBtn.addEventListener("click", async () => {
        submitBtn.disabled = true;
        if (labelSpan) labelSpan.textContent = "Removing...";

        try {
          // 1. Auto-deactivate tenant if active so backend allows permanent deletion
          if (uni.is_active) {
            await fetchWithAuth(`/api/v1/admin/universities/${uniId}/status`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ is_active: false }),
            });
          }

          // 2. Try permanent deletion
          const deleteRes = await fetchWithAuth(`/api/v1/admin/universities/${uniId}/permanent`, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              confirmation_name: uni.name.trim(),
              confirmation_text: "DELETE PERMANENTLY",
              reason: "Admin 1-click removal",
            }),
          });

          if (deleteRes.ok) {
            close();
            showAdminToast(`University '${uni.name}' removed permanently!`, "success");
            await loadUniversities();
            return;
          }

          // 3. Fallback to archive if active database foreign keys exist
          const archiveRes = await fetchWithAuth(`/api/v1/admin/universities/${uniId}/archive`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              confirmation_name: uni.name.trim(),
              reason: "Admin 1-click removal",
            }),
          });

          if (archiveRes.ok) {
            close();
            showAdminToast(`University '${uni.name}' has been safely removed and archived.`, "success");
            await loadUniversities();
          } else {
            const err = await deleteRes.json().catch(() => ({}));
            showAdminToast(err?.detail || "Could not remove university.", "error");
            submitBtn.disabled = false;
            if (labelSpan) labelSpan.textContent = "OK";
          }
        } catch (e) {
          showAdminToast("Network error removing university", "error");
          submitBtn.disabled = false;
          if (labelSpan) labelSpan.textContent = "OK";
        }
      });
    }
  }

  const openArchiveUniModal = openPermanentDeleteModal;
  const openRemoveUniModal = openPermanentDeleteModal;

  async function openRestoreUniModal(uniId) {
    const modalContainer = document.getElementById("admin-uni-modal-container");
    if (!modalContainer) return;

    try {
      const res = await fetchWithAuth(`/api/v1/admin/universities/${uniId}`);
      if (!res.ok) {
        showAdminToast("Failed to fetch university details", "error");
        return;
      }
      const uni = await res.json();

      modalContainer.innerHTML = `
        <div class="admin-modal-overlay" id="restore-uni-backdrop">
          <div class="admin-modal-container" style="max-width: 520px; padding: 1.75rem; border-radius: var(--radius-lg); background: var(--bg-card); border: 1px solid var(--border-subtle); box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.25);">
            <div class="admin-modal-header" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.25rem; border-bottom: 1px solid var(--border-subtle); padding-bottom: 0.85rem;">
              <div style="display: flex; align-items: center; gap: 0.75rem;">
                <div style="width: 36px; height: 36px; border-radius: 8px; background: rgba(2, 132, 199, 0.1); color: #0284c7; border: 1.5px solid rgba(2, 132, 199, 0.25); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="1 4 1 10 7 10"></polyline>
                    <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
                  </svg>
                </div>
                <div>
                  <h3 style="font-size: 1.15rem; font-weight: 800; color: var(--text-main); margin: 0; line-height: 1.2;">
                    Restore University Partition
                  </h3>
                  <div style="font-size: 0.74rem; color: var(--text-light); margin-top: 0.2rem; font-family: var(--font-mono, monospace);">
                    Tenant ID #${uni.id} &bull; <code>${escapeHtml(uni.slug)}</code>
                  </div>
                </div>
              </div>
              <button id="close-restore-x" style="background:none; border:none; font-size:1.4rem; color:var(--text-light); cursor:pointer; line-height: 1;" aria-label="Close modal">&times;</button>
            </div>

            <div class="admin-modal-body" style="display: flex; flex-direction: column; gap: 1.15rem;">
              <div style="background: var(--bg-main); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.9rem 1rem;">
                <div style="font-weight: 800; font-size: 0.95rem; color: var(--text-main);">${escapeHtml(uni.name)}</div>
                <div style="font-size: 0.76rem; color: var(--text-light); margin-top: 0.25rem;">
                  Domain: <code style="color: var(--primary);">@${escapeHtml(uni.email_domain)}</code>
                </div>
                ${uni.archival_reason
          ? `<div style="font-size: 0.76rem; color: var(--text-muted); margin-top: 0.4rem; padding-top: 0.4rem; border-top: 1px dashed var(--border-subtle);"><strong>Archival Reason:</strong> ${escapeHtml(uni.archival_reason)}</div>`
          : ""
        }
              </div>

              <div style="background: rgba(2, 132, 199, 0.08); border: 1px solid rgba(2, 132, 199, 0.25); border-radius: var(--radius-md); padding: 0.85rem 1rem; font-size: 0.78rem; color: #0369a1; line-height: 1.45;">
                Restoring this university will remove its archived status and place the partition in <strong>Standby mode (Disabled)</strong>. An administrator can then safely verify campus parameters and reactivate operations whenever ready.
              </div>

              <div>
                <label style="display: block; font-size: 0.8rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                  Restoration Reason / Note <span style="font-weight: 500; color: var(--text-light);">(optional)</span>
                </label>
                <input
                  type="text"
                  id="restore-reason-input"
                  class="form-control"
                  placeholder="e.g., Campus contract renewed"
                  style="width: 100%; padding: 0.5rem 0.8rem; font-size: 0.84rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main);"
                />
              </div>
            </div>

            <div class="admin-modal-footer" style="display: flex; align-items: center; justify-content: flex-end; gap: 0.75rem; margin-top: 1.5rem; border-top: 1px solid var(--border-subtle); padding-top: 1rem;">
              <button type="button" id="cancel-restore-btn" class="btn btn-outline btn-sm" style="font-weight: 600; padding: 0.48rem 1rem;">
                Cancel
              </button>
              <button
                type="button"
                id="submit-restore-btn"
                class="btn btn-primary btn-sm"
                style="font-weight: 700; padding: 0.48rem 1.15rem; background: #0284c7; color: #fff; border: 1px solid #0369a1; border-radius: var(--radius-md); display: inline-flex; align-items: center; gap: 0.45rem; cursor: pointer;"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="1 4 1 10 7 10"></polyline>
                  <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
                </svg>
                <span id="submit-restore-btn-label">Restore University</span>
              </button>
            </div>
          </div>
        </div>
      `;

      const close = () => {
        modalContainer.innerHTML = "";
      };
      document.getElementById("close-restore-x")?.addEventListener("click", close);
      document.getElementById("cancel-restore-btn")?.addEventListener("click", close);
      document.getElementById("restore-uni-backdrop")?.addEventListener("click", (e) => {
        if (e.target.id === "restore-uni-backdrop") close();
      });

      const submitRestoreBtn = document.getElementById("submit-restore-btn");
      const restoreReasonInput = document.getElementById("restore-reason-input");

      if (submitRestoreBtn) {
        submitRestoreBtn.addEventListener("click", async () => {
          submitRestoreBtn.disabled = true;
          const labelSpan = document.getElementById("submit-restore-btn-label");
          if (labelSpan) labelSpan.textContent = "Restoring...";

          try {
            const restoreRes = await fetchWithAuth(`/api/v1/admin/universities/${uniId}/restore`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                reason: restoreReasonInput?.value.trim() || undefined,
              }),
            });

            if (restoreRes.ok) {
              close();
              showAdminToast(`University '${uni.name}' has been successfully restored in standby state.`, "success");
              await loadUniversities();
            } else {
              const err = await restoreRes.json().catch(() => ({}));
              showAdminToast(err.detail || "Failed to restore university", "error");
              submitRestoreBtn.disabled = false;
              if (labelSpan) labelSpan.textContent = "Restore University";
            }
          } catch (e) {
            showAdminToast("Network error restoring university", "error");
            submitRestoreBtn.disabled = false;
            if (labelSpan) labelSpan.textContent = "Restore University";
          }
        });
      }
    } catch (e) {
      showAdminToast("Failed to load university for restore", "error");
    }
  }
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
