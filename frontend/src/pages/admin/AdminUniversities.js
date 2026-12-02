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
      <div id="uni-toolbar-total-badge" class="admin-toolbar-total-badge">
        <span style="width: 7px; height: 7px; border-radius: 50%; background: #10b981; display: inline-block; box-shadow: 0 0 6px rgba(16, 185, 129, 0.5);"></span>
        <span id="uni-toolbar-total-label">${getBadgeLabel()}</span>
        <span id="uni-toolbar-total-count" style="font-weight: 800; font-size: 0.82rem; font-variant-numeric: tabular-nums;">--</span>
        <span id="uni-toolbar-system-total" style="font-size: 0.74rem; font-weight: 500; opacity: 0.85; margin-left: 0.2rem; display: ${subpage !== "all" ? "inline" : "none"};"></span>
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
        color: var(--text-muted) !important;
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
        gap: 0.2rem !important;
        justify-content: flex-end !important;
        flex-wrap: nowrap !important;
      }
      .admin-unis-compact-table .admin-action-icon-btn {
        width: 25px !important;
        height: 25px !important;
        padding: 0 !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        border-radius: var(--radius-sm) !important;
        flex-shrink: 0 !important;
        border: 1px solid var(--border-subtle) !important;
        background: var(--bg-card) !important;
        color: var(--text-muted) !important;
        cursor: pointer !important;
        transition: all 0.15s ease !important;
      }
      .admin-unis-compact-table .admin-action-icon-btn:hover {
        background: var(--bg-subtle) !important;
        color: var(--text-main) !important;
        transform: translateY(-1px) !important;
      }
      .admin-unis-compact-table .admin-action-icon-btn.btn-action-view:hover {
        color: var(--primary) !important;
        border-color: rgba(13, 148, 136, 0.35) !important;
        background: rgba(13, 148, 136, 0.08) !important;
      }
      .admin-unis-compact-table .admin-action-icon-btn.btn-action-edit:hover {
        color: #0284c7 !important;
        border-color: rgba(2, 132, 199, 0.35) !important;
        background: rgba(2, 132, 199, 0.08) !important;
      }
      .admin-unis-compact-table .admin-action-icon-btn.btn-action-delete:hover {
        color: #ef4444 !important;
        border-color: rgba(239, 68, 68, 0.35) !important;
        background: rgba(239, 68, 68, 0.08) !important;
      }
      .admin-unis-compact-table .admin-action-icon-btn svg {
        width: 12px !important;
        height: 12px !important;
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
          width: 23px !important;
          height: 23px !important;
        }
        .admin-unis-compact-table .admin-action-icon-btn svg {
          width: 11px !important;
          height: 11px !important;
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
          ${
            subpage === "domains"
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
              <th style="width: 28%;" title="${t("admin_unis_col_name") || "University & Identity"}">${t("admin_unis_col_name") || "University & Identity"}</th>
              <th style="width: 8%;" title="${t("admin_unis_col_slug") || "Slug"}">${t("admin_unis_col_slug") || "Slug"}</th>
              <th style="width: 17%;" title="${t("admin_unis_col_domain") || "Institutional Domain"}">${t("admin_unis_col_domain") || "Institutional Domain"}</th>
              <th style="width: 11%;" title="${t("admin_unis_col_students") || "Registered Students"}">${t("admin_unis_col_students") || "Registered Students"}</th>
              <th style="width: 11%;" title="${t("admin_unis_col_fleet") || "Campus Fleet"}">${t("admin_unis_col_fleet") || "Campus Fleet"}</th>
              <th style="width: 10%;" title="${t("admin_unis_col_status") || "Tenant Status"}">${t("admin_unis_col_status") || "Tenant Status"}</th>
              <th style="width: 15%; text-align: right;" title="${t("admin_unis_col_actions") || "Actions"}">${t("admin_unis_col_actions") || "Actions"}</th>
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
      <div class="admin-table-footer" id="admin-unis-footer" style="padding: 0.75rem 1rem; font-size: 0.82rem; color: var(--text-muted); border-top: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: space-between;">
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

  // Search input handler
  if (searchInput) {
    searchInput.addEventListener("input", applyFilters);
  }

  // Filters handler
  if (domainFilter) domainFilter.addEventListener("change", applyFilters);
  if (statusFilter) statusFilter.addEventListener("change", applyFilters);

  // Load from API
  await loadUniversities();

  async function loadUniversities() {
    try {
      const res = await fetchWithAuth("/api/v1/admin/universities");
      if (res.ok) {
        cachedUniversities = await res.json();
        populateDomainFilter(cachedUniversities);
        applyFilters();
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

  function applyFilters() {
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

  function renderUniversitiesRows(unis) {
    if (!tbody) return;
    if (!unis || unis.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 3.5rem 1.5rem; color: var(--text-muted);">
            <div style="font-size: 1.05rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
              No matching university tenants found
            </div>
            <div style="font-size: 0.84rem; color: var(--text-light); max-width: 420px; margin: 0 auto;">
              Try clearing search queries or switching the domain and status filters.
            </div>
          </td>
        </tr>
      `;
      if (footer) {
        footer.innerHTML = `<span>${t("admin_unis_showing_records", { count: 0, total: cachedUniversities.length }) || `Showing <strong>0</strong> of <strong>${cachedUniversities.length}</strong> university tenants`}</span>`;
      }
      return;
    }

    tbody.innerHTML = unis
      .map((u) => {
        const initials = u.slug.toUpperCase();
        const brandColor = u.primary_color || "#16a34a";
        const isArchived = Boolean(u.is_archived);
        const statusHtml = isArchived
          ? `<span style="color: #d97706; font-weight: 700; font-size: 0.74rem; display: inline-flex; align-items: center; gap: 0.3rem;"><span style="width: 5px; height: 5px; border-radius: 50%; background: #d97706; display: inline-block;"></span><span>Archived</span></span>`
          : u.is_active
          ? `<span style="color: #059669; font-weight: 700; font-size: 0.74rem; display: inline-flex; align-items: center; gap: 0.3rem;"><span style="width: 5px; height: 5px; border-radius: 50%; background: #059669; display: inline-block;"></span><span>Active</span></span>`
          : `<span style="color: #dc2626; font-weight: 700; font-size: 0.74rem; display: inline-flex; align-items: center; gap: 0.3rem;"><span style="width: 5px; height: 5px; border-radius: 50%; background: #dc2626; display: inline-block;"></span><span>Disabled</span></span>`;

        return `
          <tr data-uni-id="${u.id}" class="admin-user-row" style="${isArchived ? "opacity: 0.88; background: rgba(245, 158, 11, 0.02);" : ""}">
            <!-- 1. University & Identity -->
            <td class="uni-cell-identity">
              <div style="display: flex; align-items: center; gap: 0.45rem; min-width: 0;">
                <div style="width: 26px; height: 26px; border-radius: 50%; background: ${brandColor}18; color: ${brandColor}; border: 1.5px solid ${brandColor}40; font-weight: 800; font-size: 0.72rem; display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: var(--shadow-xs);">
                  ${initials.slice(0, 3)}
                </div>
                <div style="min-width: 0; flex: 1;">
                  <div style="font-weight: 700; color: var(--text-main); font-size: 0.82rem; line-height: 1.2; display: flex; align-items: center; gap: 0.3rem;" title="${escapeHtml(u.name)}">
                    <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(u.name)}</span>
                    ${
                      isArchived
                        ? `<span class="badge" style="background: rgba(217, 119, 6, 0.12); color: #d97706; border: 1px solid rgba(217, 119, 6, 0.28); font-size: 0.58rem; padding: 0.04rem 0.28rem; border-radius: 4px; font-weight: 700; flex-shrink: 0;">ARCHIVED</span>`
                        : ""
                    }
                  </div>
                  <div style="font-size: 0.68rem; color: var(--text-light); margin-top: 0.05rem; font-family: var(--font-mono, monospace); display: flex; align-items: center; gap: 0.35rem; flex-wrap: nowrap; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                    <span>Tenant #${u.id}</span>
                    ${
                      u.initial_admin_name || u.initial_admin_email
                        ? `
                      <span>•</span>
                      <span style="color: var(--text-muted); font-weight: 600;">Admin:</span>
                      <span style="font-weight: 600; color: var(--text-main); max-width: 110px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escapeHtml(u.initial_admin_email || '')}">${escapeHtml(u.initial_admin_name || u.initial_admin_email)}</span>
                      <span class="badge" style="font-size: 0.6rem; padding: 0.04rem 0.25rem; border-radius: 3px; ${
                        u.initial_admin_status === "active"
                          ? "background: #d1fae5; color: #065f46;"
                          : u.initial_admin_status === "expired"
                          ? "background: #fee2e2; color: #b91c1c;"
                          : "background: #fef3c7; color: #92400e;"
                      }">${
                        u.initial_admin_status === "active"
                          ? "Active"
                          : u.initial_admin_status === "expired"
                          ? "Expired"
                          : "Pending"
                      }</span>
                    `
                        : ""
                    }
                  </div>
                </div>
              </div>
            </td>

            <!-- 2. Slug Identifier -->
            <td data-label="Slug">
              <code style="background: var(--bg-subtle); padding: 0.12rem 0.32rem; border-radius: 4px; font-size: 0.72rem; font-family: var(--font-mono, monospace); color: var(--text-muted); border: 1px solid var(--border-subtle); display: inline-block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: middle;" title="${escapeHtml(u.slug)}">${escapeHtml(u.slug)}</code>
            </td>

            <!-- 3. Institutional Domain -->
            <td data-label="Domain">
              <code style="background: var(--bg-subtle); padding: 0.12rem 0.35rem; border-radius: 4px; font-size: 0.72rem; font-family: var(--font-mono, monospace); color: var(--primary); border: 1px solid var(--border-subtle); display: inline-block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: middle;" title="@${escapeHtml(u.email_domain)}">@${escapeHtml(u.email_domain)}</code>
            </td>

            <!-- 4. Registered Students -->
            <td data-label="Students">
              <span style="font-weight: 700; color: var(--text-main); font-size: 0.8rem;">${(u.user_count || 0).toLocaleString()}</span>
              <span style="font-size: 0.68rem; color: var(--text-light); margin-left: 0.12rem;">peers</span>
            </td>

            <!-- 5. Campus Fleet -->
            <td data-label="Campus Fleet">
              <span class="badge" style="background: rgba(56, 182, 255, 0.12); color: #38b6ff; border: 1px solid rgba(56, 182, 255, 0.25); font-weight: 700; font-size: 0.68rem; padding: 0.12rem 0.42rem; border-radius: 9999px; display: inline-flex; align-items: center; gap: 0.22rem;">
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="6" cy="17" r="4"></circle><circle cx="18" cy="17" r="4"></circle><path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path></svg>
                <span>${u.rider_count || 0} riders</span>
              </span>
            </td>

            <!-- 6. Tenant Status -->
            <td data-label="Tenant Status">${statusHtml}</td>

            <!-- 7. Actions Column -->
            <td class="admin-actions-cell" data-label="Actions">
              <div class="admin-action-group">
                <!-- 1. View Details -->
                <button
                  type="button"
                  class="admin-action-icon-btn btn-action-view view-uni-btn"
                  data-id="${u.id}"
                  title="View University Details"
                  aria-label="View university details"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                </button>

                ${
                  !isArchived
                    ? `
                  <!-- 2. Edit Profile -->
                  <button
                    type="button"
                    class="admin-action-icon-btn btn-action-edit edit-uni-btn"
                    data-id="${u.id}"
                    title="Edit University Profile"
                    aria-label="Edit university profile"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                  </button>

                  <!-- 3. Resend Admin Invitation (if unactivated) -->
                  ${
                    u.initial_admin_status === "pending" || u.initial_admin_status === "expired"
                      ? `
                    <button
                      type="button"
                      class="admin-action-icon-btn resend-inv-btn"
                      data-id="${u.id}"
                      data-name="${escapeHtml(u.name)}"
                      data-email="${escapeHtml(u.initial_admin_email || '')}"
                      title="Resend Admin Activation Invitation"
                      aria-label="Resend admin activation invitation"
                      style="color: #d97706;"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="22" y1="2" x2="11" y2="13"></line>
                        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                      </svg>
                    </button>
                  `
                      : ""
                  }

                  <!-- 4. Toggle Status -->
                  <button
                    type="button"
                    class="admin-action-icon-btn toggle-uni-status-btn"
                    data-id="${u.id}"
                    data-active="${u.is_active}"
                    title="${u.is_active ? "Disable Tenant Partition" : "Activate Tenant Partition"}"
                    aria-label="Toggle tenant status"
                    style="color: ${u.is_active ? "#059669" : "#dc2626"};"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M18.36 6.64a9 9 0 1 1-12.73 0"></path>
                      <line x1="12" y1="2" x2="12" y2="12"></line>
                    </svg>
                  </button>

                  <!-- 4. Archive University (Archive Drawer Icon) -->
                  <button
                    type="button"
                    class="admin-action-icon-btn archive-uni-btn"
                    data-id="${u.id}"
                    data-name="${escapeHtml(u.name)}"
                    data-active="${u.is_active}"
                    title="${t("admin_unis_action_archive") || "Archive University Tenant"}"
                    aria-label="Archive university tenant"
                    style="color: #d97706;"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="21 8 21 21 3 21 3 8"></polyline>
                      <rect x="1" y="3" width="22" height="5"></rect>
                      <line x1="10" y1="12" x2="14" y2="12"></line>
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
                    title="${t("admin_unis_action_restore") || "Restore University Tenant"}"
                    aria-label="Restore university tenant"
                    style="color: #0284c7;"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="1 4 1 10 7 10"></polyline>
                      <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
                    </svg>
                  </button>
                `
                }

                <!-- 5. Permanent Delete (Dedicated Red Trash Icon - Always Visible on every row) -->
                <button
                  type="button"
                  class="admin-action-icon-btn btn-action-delete permanent-delete-uni-btn"
                  data-id="${u.id}"
                  data-name="${escapeHtml(u.name)}"
                  data-active="${u.is_active}"
                  title="${t("admin_unis_action_permanent_delete") || "Permanently Delete University Tenant"}"
                  aria-label="Permanently delete university"
                  style="color: #ef4444;"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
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
      footer.innerHTML = `<span>${t("admin_unis_showing_records", { count: unis.length, total: cachedUniversities.length }) || `Showing <strong>${unis.length}</strong> of <strong>${cachedUniversities.length}</strong> university tenants`}</span>`;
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
              ${
                u.is_active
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
                ${
                  isArchived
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
                ${
                  isArchived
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

    // 4. Archive University Button (Archive drawer icon)
    document.querySelectorAll(".archive-uni-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        openArchiveUniModal(id);
      });
    });

    // 5. Permanent Delete University Button (Red trash icon)
    document.querySelectorAll(".permanent-delete-uni-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        openPermanentDeleteModal(id);
      });
    });

    // Legacy fallback for remove-uni-btn
    document.querySelectorAll(".remove-uni-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        openArchiveUniModal(id);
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
          } catch (_) {}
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

      modalContainer.innerHTML = `
        <div class="admin-modal-overlay" id="uni-modal-backdrop">
          <div class="admin-modal-container" style="max-width: 600px; padding: 1.75rem;">
            <div class="admin-modal-header" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.25rem; border-bottom: 1px solid var(--border-subtle); padding-bottom: 0.85rem;">
              <div style="display: flex; align-items: center; gap: 0.65rem;">
                <div style="width: 34px; height: 34px; border-radius: 50%; background: ${uni.primary_color || "#16a34a"}18; color: ${uni.primary_color || "#16a34a"}; border: 1.5px solid ${uni.primary_color || "#16a34a"}40; font-weight: 800; font-size: 0.85rem; display: flex; align-items: center; justify-content: center;">
                  ${uni.slug.toUpperCase().slice(0, 3)}
                </div>
                <div>
                  <h3 style="font-size: 1.12rem; font-weight: 800; color: var(--text-main); margin: 0;">${escapeHtml(uni.name)}</h3>
                  <span style="font-size: 0.74rem; color: var(--text-light); font-family: monospace;">Partition #${uni.id} &bull; Slug: <code>${escapeHtml(uni.slug)}</code></span>
                </div>
              </div>
              <button id="close-uni-x" style="background:none; border:none; font-size:1.4rem; color:var(--text-light); cursor:pointer;">&times;</button>
            </div>

            <div class="admin-modal-body" style="display: flex; flex-direction: column; gap: 1.25rem;">
              <div class="grid grid-2" style="gap: 1rem; background: var(--bg-main); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
                <div>
                  <div style="font-size: 0.72rem; font-weight: 700; color: var(--text-light); text-transform: uppercase;">Allowed Domain</div>
                  <div style="font-size: 0.88rem; font-weight: 700; color: var(--primary); font-family: monospace; margin-top: 0.2rem;">@${escapeHtml(uni.email_domain)}</div>
                </div>
                <div>
                  <div style="font-size: 0.72rem; font-weight: 700; color: var(--text-light); text-transform: uppercase;">Tenant Status</div>
                  <div style="margin-top: 0.2rem;">
                    ${
                      uni.is_archived
                        ? `<span class="badge" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: rgba(217, 119, 6, 0.15); color: #d97706; border: 1px solid rgba(217, 119, 6, 0.3);">Archived Partition</span>`
                        : uni.is_active
                        ? `<span class="badge badge-live" style="font-size: 0.72rem; padding: 0.2rem 0.55rem;">Active Partition</span>`
                        : `<span class="badge" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: #fee2e2; color: #b91c1c;">Disabled</span>`
                    }
                  </div>
                </div>
                <div>
                  <div style="font-size: 0.72rem; font-weight: 700; color: var(--text-light); text-transform: uppercase;">Brand Accent</div>
                  <div style="display: flex; align-items: center; gap: 0.45rem; margin-top: 0.2rem;">
                    <span style="width: 14px; height: 14px; border-radius: 50%; background: ${uni.primary_color || "#16a34a"}; display: inline-block;"></span>
                    <code style="font-size: 0.78rem;">${uni.primary_color || "#16a34a"}</code>
                  </div>
                </div>
                <div>
                  <div style="font-size: 0.72rem; font-weight: 700; color: var(--text-light); text-transform: uppercase;">Active Corridors</div>
                  <div style="font-size: 0.88rem; font-weight: 700; color: var(--text-main); margin-top: 0.2rem;">${uni.active_corridors || 0} routes</div>
                </div>
              </div>

              ${
                uni.is_archived
                  ? `
                <div style="background: rgba(217, 119, 6, 0.08); border: 1px solid rgba(217, 119, 6, 0.28); border-radius: var(--radius-md); padding: 0.8rem 1rem; font-size: 0.78rem; color: #92400e;">
                  <div style="font-weight: 700; margin-bottom: 0.2rem; display: flex; align-items: center; gap: 0.35rem;">
                    <span>Archived University Partition</span>
                  </div>
                  <div>Archived by Super Admin${uni.archived_at ? ` on ${new Date(uni.archived_at).toLocaleString()}` : ""}.${uni.archival_reason ? ` Reason: <em>${escapeHtml(uni.archival_reason)}</em>` : ""} Historical commuter records and logs are preserved.</div>
                </div>
              `
                  : ""
              }

              <!-- Metrics Summary Cards -->
              <div class="grid grid-3" style="gap: 0.75rem;">
                <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.85rem; text-align: center;">
                  <div style="font-size: 0.72rem; color: var(--text-light); font-weight: 600;">Total Users</div>
                  <div style="font-size: 1.25rem; font-weight: 800; color: var(--primary); margin-top: 0.2rem;">${uni.total_users || 0}</div>
                </div>
                <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.85rem; text-align: center;">
                  <div style="font-size: 0.72rem; color: var(--text-light); font-weight: 600;">Campus Riders</div>
                  <div style="font-size: 1.25rem; font-weight: 800; color: #38b6ff; margin-top: 0.2rem;">${uni.total_riders || 0}</div>
                </div>
                <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.85rem; text-align: center;">
                  <div style="font-size: 0.72rem; color: var(--text-light); font-weight: 600;">Verified Peers</div>
                  <div style="font-size: 1.25rem; font-weight: 800; color: #059669; margin-top: 0.2rem;">${uni.total_verified || 0}</div>
                </div>
              </div>

              <!-- Initial University Administrator Card -->
              <div style="background: var(--bg-main); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 1rem;">
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.6rem;">
                  <div style="font-size: 0.75rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.04em; display: flex; align-items: center; gap: 0.35rem;">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7.5" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></svg>
                    <span>Initial University Administrator</span>
                  </div>
                  ${
                    uni.initial_admin_status
                      ? `
                    <span class="badge" style="font-size: 0.68rem; padding: 0.12rem 0.5rem; border-radius: 9999px; ${
                      uni.initial_admin_status === "active"
                        ? "background: #d1fae5; color: #065f46;"
                        : uni.initial_admin_status === "expired"
                        ? "background: #fee2e2; color: #b91c1c;"
                        : "background: #fef3c7; color: #92400e;"
                    }">
                      ${
                        uni.initial_admin_status === "active"
                          ? "Active Administrator"
                          : uni.initial_admin_status === "expired"
                          ? "Invitation Expired"
                          : "Invitation Pending"
                      }
                    </span>
                  `
                      : '<span style="font-size: 0.72rem; color: var(--text-muted);">None provisioned</span>'
                  }
                </div>
                ${
                  uni.initial_admin_email
                    ? `
                  <div style="display: flex; flex-direction: column; gap: 0.35rem; font-size: 0.82rem;">
                    <div><strong>Name:</strong> ${escapeHtml(uni.initial_admin_name || "N/A")}</div>
                    <div><strong>Email:</strong> <code style="color: var(--primary); font-family: monospace;">${escapeHtml(uni.initial_admin_email)}</code></div>
                    ${uni.initial_admin_phone ? `<div><strong>Phone:</strong> ${escapeHtml(uni.initial_admin_phone)}</div>` : ""}
                    ${
                      uni.initial_admin_status !== "active"
                        ? `
                      <div style="margin-top: 0.6rem; display: flex; align-items: center; justify-content: space-between; padding-top: 0.6rem; border-top: 1px solid var(--border-subtle);">
                        <span style="font-size: 0.74rem; color: var(--text-muted);">Account waiting for activation token setup.</span>
                        <button type="button" class="btn btn-outline btn-sm resend-modal-inv-btn" data-id="${uni.id}" style="font-size: 0.76rem; padding: 0.28rem 0.75rem; font-weight: 600; color: #d97706; border-color: #d97706;">
                          Resend Activation Link
                        </button>
                      </div>
                    `
                        : ""
                    }
                  </div>
                `
                    : `<div style="font-size: 0.78rem; color: var(--text-muted);">No initial administrator account recorded for this tenant.</div>`
                }
              </div>
            </div>

            <div class="admin-modal-footer" style="display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1.5rem; border-top: 1px solid var(--border-subtle); padding-top: 1rem;">
              <button id="close-uni-btn" class="btn btn-outline btn-sm" style="font-weight: 600; padding: 0.45rem 1rem;">Close</button>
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

      modalContainer.querySelector(".resend-modal-inv-btn")?.addEventListener("click", async () => {
        close();
        await handleResendInvitation(uni.id);
      });
    } catch (e) {
      showAdminToast("Failed to load university details", "error");
    }
  }

  async function openEditUniModal(uniId) {
    const modalContainer = document.getElementById("admin-uni-modal-container");
    if (!modalContainer) return;

    try {
      const res = await fetchWithAuth(`/api/v1/admin/universities/${uniId}`);
      if (!res.ok) return;
      const uni = await res.json();

      modalContainer.innerHTML = `
        <div class="admin-modal-overlay" id="edit-uni-backdrop">
          <div class="admin-modal-container" style="max-width: 600px; padding: 1.75rem;">
            <div class="admin-modal-header" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.25rem; border-bottom: 1px solid var(--border-subtle); padding-bottom: 0.85rem;">
              <div>
                <h3 style="font-size: 1.12rem; font-weight: 800; color: var(--text-main); margin: 0;">Edit University Parameters</h3>
                <span style="font-size: 0.74rem; color: var(--text-light); font-family: monospace;">Partition #${uni.id}</span>
              </div>
              <button id="close-edit-x" style="background:none; border:none; font-size:1.4rem; color:var(--text-light); cursor:pointer;">&times;</button>
            </div>

            <form id="edit-uni-form" style="display: flex; flex-direction: column; gap: 1.15rem;">
              <div>
                <label style="display: block; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">University Name</label>
                <input type="text" id="edit-uni-name" class="form-control" value="${escapeHtml(uni.name)}" style="width: 100%; padding: 0.5rem 0.8rem; font-size: 0.86rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main);" required />
              </div>

              <div class="grid grid-2" style="gap: 1rem;">
                <div>
                  <label style="display: block; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">Slug</label>
                  <input type="text" id="edit-uni-slug" class="form-control" value="${escapeHtml(uni.slug)}" style="width: 100%; padding: 0.5rem 0.8rem; font-size: 0.86rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main); font-family: monospace;" required />
                </div>
                <div>
                  <label style="display: block; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">Email Domain</label>
                  <input type="text" id="edit-uni-domain" class="form-control" value="${escapeHtml(uni.email_domain)}" style="width: 100%; padding: 0.5rem 0.8rem; font-size: 0.86rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main); font-family: monospace;" required />
                </div>
              </div>

              <div class="grid grid-2" style="gap: 1rem;">
                <div>
                  <label style="display: block; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">Brand Color</label>
                  <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <input type="color" id="edit-uni-color-picker" value="${uni.primary_color || "#16a34a"}" style="width: 36px; height: 36px; padding: 2px; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); cursor: pointer;" />
                    <input type="text" id="edit-uni-color" class="form-control" value="${uni.primary_color || "#16a34a"}" style="flex: 1; padding: 0.5rem 0.8rem; font-size: 0.86rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main); font-family: monospace;" />
                  </div>
                </div>
                <div>
                  <label style="display: block; font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">Status</label>
                  <select id="edit-uni-status" class="form-control" style="width: 100%; padding: 0.5rem 0.8rem; font-size: 0.86rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main);">
                    <option value="true" ${uni.is_active ? "selected" : ""}>Active Operational</option>
                    <option value="false" ${!uni.is_active ? "selected" : ""}>Disabled / Standby</option>
                  </select>
                </div>
              </div>

              <div style="display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1rem; border-top: 1px solid var(--border-subtle); padding-top: 1rem;">
                <button type="button" id="close-edit-btn" class="btn btn-outline btn-sm">Cancel</button>
                <button type="submit" id="save-edit-btn" class="btn btn-primary btn-sm">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      `;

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

          try {
            const updateRes = await fetchWithAuth(`/api/v1/admin/universities/${uniId}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                name: updatedName,
                slug: updatedSlug,
                email_domain: updatedDomain,
                primary_color: updatedColor,
                is_active: updatedStatus,
              }),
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
   * MODAL 1: ARCHIVE UNIVERSITY TENANT (Soft Archival with Recovery)
   * =========================================================================
   */
  async function openArchiveUniModal(uniId) {
    const modalContainer = document.getElementById("admin-uni-modal-container");
    if (!modalContainer) return;

    // Show initial loading skeleton modal
    modalContainer.innerHTML = `
      <div class="admin-modal-overlay" id="archive-uni-backdrop">
        <div class="admin-modal-container" style="max-width: 580px; width: 95%; padding: 2rem; border-radius: var(--radius-lg); background: var(--bg-card); border: 1px solid var(--border-subtle); box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.25);">
          <div style="text-align: center; padding: 2.5rem 1rem;">
            <div style="display: inline-block; margin-bottom: 0.8rem;"><span class="pulse-dot"></span></div>
            <div style="font-size: 0.92rem; color: var(--text-main); font-weight: 700;">Auditing university dependencies for archival...</div>
            <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 0.35rem;">Verifying active rides, bookings, and student isolation partitions</div>
          </div>
        </div>
      </div>
    `;

    try {
      const res = await fetchWithAuth(`/api/v1/admin/universities/${uniId}/dependencies`);
      if (!res.ok) {
        showAdminToast("Failed to fetch university dependency telemetry", "error");
        modalContainer.innerHTML = "";
        return;
      }
      const dep = await res.json();
      const canArchive = dep.can_archive;
      const isBlocked = !canArchive;

      modalContainer.innerHTML = `
        <div class="admin-modal-overlay" id="archive-uni-backdrop">
          <div class="admin-modal-container" style="max-width: 620px; width: 95%; max-height: 90vh; display: flex; flex-direction: column; padding: 0; border-radius: var(--radius-lg); background: var(--bg-card); border: 1px solid var(--border-subtle); box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.25); overflow: hidden;">
            <!-- Modal Header (Sticky) -->
            <div class="admin-modal-header" style="padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--border-subtle); display: flex; align-items: flex-start; justify-content: space-between; flex-shrink: 0; background: var(--bg-card);">
              <div style="display: flex; align-items: center; gap: 0.75rem;">
                <div style="width: 38px; height: 38px; border-radius: 8px; background: rgba(217, 119, 6, 0.12); color: #d97706; border: 1.5px solid rgba(217, 119, 6, 0.3); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="21 8 21 21 3 21 3 8"></polyline>
                    <rect x="1" y="3" width="22" height="5"></rect>
                    <line x1="10" y1="12" x2="14" y2="12"></line>
                  </svg>
                </div>
                <div>
                  <div style="display: flex; align-items: center; gap: 0.45rem;">
                    <h3 style="font-size: 1.15rem; font-weight: 800; color: var(--text-main); margin: 0; line-height: 1.2;">
                      ${t("admin_uni_remove_modal_title") || "Archive University Tenant"}
                    </h3>
                    <span class="badge" style="background: rgba(217, 119, 6, 0.12); color: #d97706; font-size: 0.65rem; padding: 0.1rem 0.4rem; font-weight: 700; border-radius: 4px;">ARCHIVAL (REVERSIBLE)</span>
                  </div>
                  <div style="font-size: 0.74rem; color: var(--text-light); margin-top: 0.2rem; font-family: var(--font-mono, monospace);">
                    Tenant ID #${dep.university_id} &bull; Slug: <code>${escapeHtml(dep.slug)}</code> &bull; Domain: <code>@${escapeHtml(dep.email_domain || dep.slug + '.edu')}</code>
                  </div>
                </div>
              </div>
              <button id="close-archive-x" style="background:none; border:none; font-size:1.4rem; color:var(--text-light); cursor:pointer; line-height: 1;" aria-label="Close modal">&times;</button>
            </div>

            <!-- Modal Body (Scrollable) -->
            <div class="admin-modal-body" style="padding: 1.25rem 1.5rem; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 1.15rem;">
              <!-- University Identity & Status Overview -->
              <div style="background: var(--bg-main); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.9rem 1.1rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem;">
                <div>
                  <div style="font-size: 0.68rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.05em;">University Full Name</div>
                  <div style="font-size: 0.98rem; font-weight: 800; color: var(--text-main); margin-top: 0.15rem;" id="target-uni-name">${escapeHtml(dep.name)}</div>
                </div>
                <div style="text-align: right;">
                  <div style="font-size: 0.68rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.05em;">Current Status</div>
                  <div style="margin-top: 0.25rem;">
                    ${
                      dep.is_active
                        ? `<span class="badge" style="background: rgba(16, 185, 129, 0.12); color: #059669; border: 1px solid rgba(16, 185, 129, 0.3); font-weight: 700; font-size: 0.72rem; padding: 0.18rem 0.55rem; border-radius: 9999px;">Operational (Active)</span>`
                        : `<span class="badge" style="background: rgba(239, 68, 68, 0.12); color: #dc2626; border: 1px solid rgba(239, 68, 68, 0.3); font-weight: 700; font-size: 0.72rem; padding: 0.18rem 0.55rem; border-radius: 9999px;">Disabled / Standby</span>`
                    }
                  </div>
                </div>
              </div>

              <!-- Dependency Metrics Grid (Students, Riders, Active Rides/Bookings, Admins) -->
              <div>
                <div style="font-size: 0.74rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 0.5rem; display: flex; align-items: center; justify-content: space-between;">
                  <span>Dependency Telemetry Audit</span>
                  <span style="font-size: 0.7rem; color: var(--text-light); text-transform: none; font-weight: 500;">Zero data-loss safeguard</span>
                </div>
                <div class="grid grid-4" style="gap: 0.65rem;">
                  <!-- Students -->
                  <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.75rem; text-align: center;">
                    <div style="font-size: 0.68rem; color: var(--text-light); font-weight: 600;">Registered Students</div>
                    <div style="font-size: 1.15rem; font-weight: 800; color: var(--text-main); margin-top: 0.2rem;">${formatCount(dep.students_count ?? dep.registered_students_count)}</div>
                  </div>
                  <!-- Riders -->
                  <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.75rem; text-align: center;">
                    <div style="font-size: 0.68rem; color: var(--text-light); font-weight: 600;">Campus Riders</div>
                    <div style="font-size: 1.15rem; font-weight: 800; color: #38b6ff; margin-top: 0.2rem;">${formatCount(dep.riders_count ?? dep.registered_riders_count)}</div>
                  </div>
                  <!-- Active Rides & Bookings -->
                  <div style="background: var(--bg-card); border: 1px solid ${dep.active_rides_count > 0 || dep.active_bookings_count > 0 ? "rgba(239, 68, 68, 0.4)" : "var(--border-subtle)"}; border-radius: var(--radius-md); padding: 0.75rem; text-align: center;">
                    <div style="font-size: 0.68rem; color: ${dep.active_rides_count > 0 || dep.active_bookings_count > 0 ? "#dc2626" : "var(--text-light)"}; font-weight: 600;">Active Rides/Trips</div>
                    <div style="font-size: 1.15rem; font-weight: 800; color: ${dep.active_rides_count > 0 || dep.active_bookings_count > 0 ? "#dc2626" : "var(--primary)"}; margin-top: 0.2rem;">
                      ${formatCount(dep.active_rides_count + dep.active_bookings_count)}
                    </div>
                  </div>
                  <!-- Admins -->
                  <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.75rem; text-align: center;">
                    <div style="font-size: 0.68rem; color: var(--text-light); font-weight: 600;">Tenant Admins</div>
                    <div style="font-size: 1.15rem; font-weight: 800; color: var(--text-main); margin-top: 0.2rem;">${formatCount(dep.administrators_count ?? dep.university_admins_count)}</div>
                  </div>
                </div>
              </div>

              <!-- Blocking Conditions Alert OR Safe Archival Notice -->
              ${
                isBlocked
                  ? `
                <div style="background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.28); border-radius: var(--radius-md); padding: 0.85rem 1rem;">
                  <div style="display: flex; align-items: flex-start; gap: 0.6rem;">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2.5" style="flex-shrink: 0; margin-top: 0.1rem;">
                      <circle cx="12" cy="12" r="10"></circle>
                      <line x1="12" y1="8" x2="12" y2="12"></line>
                      <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    <div style="flex: 1;">
                      <div style="font-size: 0.85rem; font-weight: 700; color: #b91c1c; margin-bottom: 0.35rem;">
                        Archival Blocked by Operational Safeguards
                      </div>
                      <ul style="margin: 0; padding-left: 1.15rem; font-size: 0.78rem; color: #991b1b; display: flex; flex-direction: column; gap: 0.25rem;">
                        ${dep.blocking_reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}
                      </ul>
                      ${
                        dep.is_active && dep.active_rides_count === 0 && dep.active_bookings_count === 0
                          ? `
                        <div style="margin-top: 0.65rem; padding-top: 0.65rem; border-top: 1px solid rgba(239, 68, 68, 0.2); display: flex; align-items: center; justify-content: space-between;">
                          <span style="font-size: 0.74rem; color: #7f1d1d; font-weight: 500;">Deactivate this university to allow archival:</span>
                          <button type="button" id="quick-deactivate-archive-btn" class="btn btn-sm" style="background: #dc2626; color: #fff; font-size: 0.75rem; font-weight: 600; padding: 0.28rem 0.65rem; border-radius: var(--radius-sm); border: none; cursor: pointer;">
                            Disable Tenant Now
                          </button>
                        </div>
                      `
                          : ""
                      }
                    </div>
                  </div>
                </div>
              `
                  : `
                <div style="background: rgba(217, 119, 6, 0.08); border: 1px solid rgba(217, 119, 6, 0.25); border-radius: var(--radius-md); padding: 0.85rem 1rem;">
                  <div style="display: flex; align-items: flex-start; gap: 0.6rem;">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2.5" style="flex-shrink: 0; margin-top: 0.1rem;">
                      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                      <line x1="12" y1="9" x2="12" y2="13"></line>
                      <line x1="12" y1="17" x2="12.01" y2="17"></line>
                    </svg>
                    <div style="font-size: 0.78rem; color: #92400e; line-height: 1.45;">
                      <strong>Soft Archival Protection:</strong> Historical student registrations, campus rides, bookings, and audit logs are safely retained in the database. Active logins, ride matching, and new registrations under <code>@${escapeHtml(dep.email_domain || dep.slug)}</code> will be frozen. You can restore this university anytime.
                    </div>
                  </div>
                </div>
              `
              }

              <!-- Archival Reason & Exact Name Confirmation (Enabled only if canArchive) -->
              ${
                canArchive
                  ? `
                <div style="display: flex; flex-direction: column; gap: 0.85rem; padding-top: 0.5rem; border-top: 1px solid var(--border-subtle);">
                  <div>
                    <label style="display: block; font-size: 0.8rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                      Archival Reason <span style="font-weight: 500; color: var(--text-light);">(optional)</span>
                    </label>
                    <input
                      type="text"
                      id="archive-reason-input"
                      class="form-control"
                      placeholder="e.g., Campus operations ceased / Tenant consolidation"
                      style="width: 100%; padding: 0.5rem 0.8rem; font-size: 0.84rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main);"
                    />
                  </div>

                  <div>
                    <label style="display: block; font-size: 0.8rem; font-weight: 700; color: #d97706; margin-bottom: 0.35rem;">
                      Confirm University Name to Authorize Archival *
                    </label>
                    <div style="font-size: 0.76rem; color: var(--text-muted); margin-bottom: 0.4rem;">
                      Please type <strong style="color: var(--text-main); user-select: all;" id="expected-confirm-name">${escapeHtml(dep.name)}</strong> to confirm.
                    </div>
                    <input
                      type="text"
                      id="confirm-archive-name-input"
                      class="form-control"
                      placeholder="${escapeHtml(dep.name)}"
                      autocomplete="off"
                      style="width: 100%; padding: 0.52rem 0.8rem; font-size: 0.86rem; border: 1.5px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main); font-weight: 600;"
                    />
                  </div>
                </div>
              `
                  : ""
              }
            </div>

            <!-- Modal Footer (Sticky Bottom) -->
            <div class="admin-modal-footer" style="padding: 1rem 1.5rem; border-top: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: flex-end; gap: 0.75rem; flex-shrink: 0; background: var(--bg-card); position: sticky; bottom: 0; z-index: 10;">
              <button type="button" id="cancel-archive-btn" class="btn btn-outline btn-sm" style="font-weight: 600; padding: 0.48rem 1rem;">
                Cancel
              </button>
              <button
                type="button"
                id="submit-archive-btn"
                class="btn btn-sm"
                style="font-weight: 700; padding: 0.48rem 1.15rem; background: #d97706; color: #fff; border: 1px solid #b45309; border-radius: var(--radius-md); display: inline-flex; align-items: center; gap: 0.45rem; opacity: 0.5; cursor: not-allowed;"
                disabled
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="21 8 21 21 3 21 3 8"></polyline>
                  <rect x="1" y="3" width="22" height="5"></rect>
                  <line x1="10" y1="12" x2="14" y2="12"></line>
                </svg>
                <span id="submit-archive-btn-label">Confirm & Archive University</span>
              </button>
            </div>
          </div>
        </div>
      `;

      // Event Listeners for Archive Modal
      const close = () => {
        modalContainer.innerHTML = "";
      };
      document.getElementById("close-archive-x")?.addEventListener("click", close);
      document.getElementById("cancel-archive-btn")?.addEventListener("click", close);
      document.getElementById("archive-uni-backdrop")?.addEventListener("click", (e) => {
        if (e.target.id === "archive-uni-backdrop") close();
      });

      // Quick Deactivate Handler (if blocked solely by is_active)
      const quickDeactivateBtn = document.getElementById("quick-deactivate-archive-btn");
      if (quickDeactivateBtn) {
        quickDeactivateBtn.addEventListener("click", async () => {
          quickDeactivateBtn.disabled = true;
          quickDeactivateBtn.textContent = "Disabling...";
          await toggleUniversityStatus(uniId, false);
          await openArchiveUniModal(uniId);
        });
      }

      // Exact name matching validation
      const confirmInput = document.getElementById("confirm-archive-name-input");
      const submitBtn = document.getElementById("submit-archive-btn");
      const reasonInput = document.getElementById("archive-reason-input");

      if (confirmInput && submitBtn) {
        confirmInput.addEventListener("input", () => {
          const match = confirmInput.value.trim() === dep.name.trim();
          if (match && canArchive) {
            submitBtn.disabled = false;
            submitBtn.style.opacity = "1";
            submitBtn.style.cursor = "pointer";
            confirmInput.style.borderColor = "#10b981";
          } else {
            submitBtn.disabled = true;
            submitBtn.style.opacity = "0.5";
            submitBtn.style.cursor = "not-allowed";
            confirmInput.style.borderColor = "var(--border-subtle)";
          }
        });

        submitBtn.addEventListener("click", async () => {
          if (submitBtn.disabled) return;
          submitBtn.disabled = true;
          const labelSpan = document.getElementById("submit-archive-btn-label");
          if (labelSpan) labelSpan.textContent = "Archiving...";

          try {
            const archiveRes = await fetchWithAuth(`/api/v1/admin/universities/${uniId}/archive`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                confirmation_name: confirmInput.value.trim(),
                confirm_name: confirmInput.value.trim(),
                reason: reasonInput?.value.trim() || undefined,
              }),
            });

            if (archiveRes.ok) {
              close();
              showAdminToast(`University '${dep.name}' has been safely archived.`, "success");
              await loadUniversities();
            } else {
              const err = await archiveRes.json().catch(() => ({}));
              showAdminToast(err.detail || "Failed to archive university", "error");
              submitBtn.disabled = false;
              if (labelSpan) labelSpan.textContent = "Confirm & Archive University";
            }
          } catch (e) {
            showAdminToast("Network error archiving university", "error");
            submitBtn.disabled = false;
            if (labelSpan) labelSpan.textContent = "Confirm & Archive University";
          }
        });
      }
    } catch (e) {
      showAdminToast("Failed to inspect university dependencies", "error");
      modalContainer.innerHTML = "";
    }
  }

  // Alias for backward compatibility
  const openRemoveUniModal = openArchiveUniModal;

  /**
   * =========================================================================
   * MODAL 2: PERMANENTLY DELETE UNIVERSITY TENANT (Irreversible Purge)
   * =========================================================================
   */
  async function openPermanentDeleteModal(uniId) {
    const modalContainer = document.getElementById("admin-uni-modal-container");
    if (!modalContainer) return;

    // Show initial loading skeleton modal
    modalContainer.innerHTML = `
      <div class="admin-modal-overlay" id="perm-delete-backdrop">
        <div class="admin-modal-container" style="max-width: 580px; width: 95%; padding: 2rem; border-radius: var(--radius-lg); background: var(--bg-card); border: 1px solid var(--border-subtle); box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.25);">
          <div style="text-align: center; padding: 2.5rem 1rem;">
            <div style="display: inline-block; margin-bottom: 0.8rem;"><span class="pulse-dot"></span></div>
            <div style="font-size: 0.92rem; color: var(--text-main); font-weight: 700;">Running complete dependency audit for permanent deletion...</div>
            <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 0.35rem;">Validating active trips, user partitions, and foreign key retention policies</div>
          </div>
        </div>
      </div>
    `;

    try {
      const res = await fetchWithAuth(`/api/v1/admin/universities/${uniId}/dependencies`);
      if (!res.ok) {
        showAdminToast("Failed to fetch university dependency telemetry", "error");
        modalContainer.innerHTML = "";
        return;
      }
      const dep = await res.json();

      // Deletion Prerequisites
      const isTenantDisabled = !dep.is_active;
      const hasActiveRides = (dep.active_rides_count > 0 || dep.active_bookings_count > 0);
      const canPermanentlyDelete = isTenantDisabled && !hasActiveRides;

      modalContainer.innerHTML = `
        <div class="admin-modal-overlay" id="perm-delete-backdrop">
          <div class="admin-modal-container" style="max-width: 640px; width: 95%; max-height: 90vh; display: flex; flex-direction: column; padding: 0; border-radius: var(--radius-lg); background: var(--bg-card); border: 1px solid var(--border-subtle); box-shadow: 0 25px 35px -5px rgba(220, 38, 38, 0.2); overflow: hidden;">
            <!-- Modal Header (Sticky) -->
            <div class="admin-modal-header" style="padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--border-subtle); display: flex; align-items: flex-start; justify-content: space-between; flex-shrink: 0; background: var(--bg-card);">
              <div style="display: flex; align-items: center; gap: 0.75rem;">
                <div style="width: 40px; height: 40px; border-radius: 8px; background: rgba(239, 68, 68, 0.12); color: #dc2626; border: 1.5px solid rgba(239, 68, 68, 0.3); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    <line x1="10" y1="11" x2="10" y2="17"></line>
                    <line x1="14" y1="11" x2="14" y2="17"></line>
                  </svg>
                </div>
                <div>
                  <div style="display: flex; align-items: center; gap: 0.45rem;">
                    <h3 style="font-size: 1.15rem; font-weight: 800; color: #dc2626; margin: 0; line-height: 1.2;">
                      ${t("admin_uni_delete_modal_title") || "Permanently Delete University Tenant"}
                    </h3>
                    <span class="badge" style="background: rgba(239, 68, 68, 0.15); color: #dc2626; font-size: 0.65rem; padding: 0.1rem 0.45rem; font-weight: 800; border-radius: 4px; border: 1px solid rgba(239, 68, 68, 0.3);">IRREVERSIBLE</span>
                  </div>
                  <div style="font-size: 0.74rem; color: var(--text-light); margin-top: 0.2rem; font-family: var(--font-mono, monospace);">
                    Tenant ID #${dep.university_id} &bull; Slug: <code>${escapeHtml(dep.slug)}</code> &bull; Domain: <code>@${escapeHtml(dep.email_domain || dep.slug + '.edu')}</code>
                  </div>
                </div>
              </div>
              <button id="close-perm-delete-x" style="background:none; border:none; font-size:1.4rem; color:var(--text-light); cursor:pointer; line-height: 1;" aria-label="Close modal">&times;</button>
            </div>

            <!-- Modal Body (Scrollable) -->
            <div class="admin-modal-body" style="padding: 1.25rem 1.5rem; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 1.15rem;">
              <!-- Danger Warning Banner -->
              <div style="background: rgba(239, 68, 68, 0.08); border: 1.5px solid rgba(239, 68, 68, 0.3); border-radius: var(--radius-md); padding: 0.85rem 1rem;">
                <div style="display: flex; align-items: flex-start; gap: 0.65rem;">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                  <div style="font-size: 0.78rem; color: #991b1b; line-height: 1.45;">
                    <strong style="color: #b91c1c;">CRITICAL WARNING:</strong> Permanent deletion is completely <strong>irreversible</strong> and cannot be undone. This operation purges the university tenant, associated user accounts, rider vehicles, and operational records from the database. Financial audit trails are safely unlinked and retained for legal compliance.
                    <div style="margin-top: 0.35rem; color: #7f1d1d; font-weight: 600;">If you only wish to halt university operations or retain recovery capabilities, use <em>Archive University</em> instead.</div>
                  </div>
                </div>
              </div>

              <!-- University Identity Card -->
              <div style="background: var(--bg-main); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.9rem 1.1rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem;">
                <div>
                  <div style="font-size: 0.68rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.05em;">University Tenant</div>
                  <div style="font-size: 1rem; font-weight: 800; color: var(--text-main); margin-top: 0.15rem;" id="target-delete-uni-name">${escapeHtml(dep.name)}</div>
                  <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 0.1rem;">Domain Whitelist: <code>@${escapeHtml(dep.email_domain || dep.slug + '.edu')}</code></div>
                </div>
                <div style="text-align: right;">
                  <div style="font-size: 0.68rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.05em;">Status</div>
                  <div style="margin-top: 0.25rem;">
                    ${
                      dep.is_active
                        ? `<span class="badge" style="background: rgba(16, 185, 129, 0.12); color: #059669; border: 1px solid rgba(16, 185, 129, 0.3); font-weight: 700; font-size: 0.72rem; padding: 0.18rem 0.55rem; border-radius: 9999px;">Operational (Active)</span>`
                        : dep.is_archived
                        ? `<span class="badge" style="background: rgba(217, 119, 6, 0.12); color: #d97706; border: 1px solid rgba(217, 119, 6, 0.3); font-weight: 700; font-size: 0.72rem; padding: 0.18rem 0.55rem; border-radius: 9999px;">Archived Partition</span>`
                        : `<span class="badge" style="background: rgba(239, 68, 68, 0.12); color: #dc2626; border: 1px solid rgba(239, 68, 68, 0.3); font-weight: 700; font-size: 0.72rem; padding: 0.18rem 0.55rem; border-radius: 9999px;">Disabled / Standby</span>`
                    }
                  </div>
                </div>
              </div>

              <!-- Dependency Telemetry Audit Grid -->
              <div>
                <div style="font-size: 0.74rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 0.5rem; display: flex; align-items: center; justify-content: space-between;">
                  <span>Associated Database Records</span>
                  <span style="font-size: 0.7rem; color: var(--text-light); text-transform: none; font-weight: 500;">Comprehensive audit check</span>
                </div>
                <div class="grid grid-4" style="gap: 0.65rem;">
                  <!-- Students -->
                  <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.75rem; text-align: center;">
                    <div style="font-size: 0.68rem; color: var(--text-light); font-weight: 600;">Registered Students</div>
                    <div style="font-size: 1.15rem; font-weight: 800; color: var(--text-main); margin-top: 0.2rem;">${formatCount(dep.students_count ?? dep.registered_students_count)}</div>
                  </div>
                  <!-- Riders -->
                  <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.75rem; text-align: center;">
                    <div style="font-size: 0.68rem; color: var(--text-light); font-weight: 600;">Campus Riders</div>
                    <div style="font-size: 1.15rem; font-weight: 800; color: #38b6ff; margin-top: 0.2rem;">${formatCount(dep.riders_count ?? dep.registered_riders_count)}</div>
                  </div>
                  <!-- Active Rides & Bookings -->
                  <div style="background: var(--bg-card); border: 1.5px solid ${hasActiveRides ? "#dc2626" : "var(--border-subtle)"}; border-radius: var(--radius-md); padding: 0.75rem; text-align: center;">
                    <div style="font-size: 0.68rem; color: ${hasActiveRides ? "#dc2626" : "var(--text-light)"}; font-weight: 600;">Active Rides/Trips</div>
                    <div style="font-size: 1.15rem; font-weight: 800; color: ${hasActiveRides ? "#dc2626" : "var(--primary)"}; margin-top: 0.2rem;">
                      ${formatCount(dep.active_rides_count + dep.active_bookings_count)}
                    </div>
                  </div>
                  <!-- Admins -->
                  <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.75rem; text-align: center;">
                    <div style="font-size: 0.68rem; color: var(--text-light); font-weight: 600;">Tenant Admins</div>
                    <div style="font-size: 1.15rem; font-weight: 800; color: var(--text-main); margin-top: 0.2rem;">${formatCount(dep.administrators_count ?? dep.university_admins_count)}</div>
                  </div>
                </div>
              </div>

              <!-- Associated Records Details List -->
              <div style="background: var(--bg-subtle); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.85rem 1rem; font-size: 0.76rem; color: var(--text-muted); display: flex; flex-direction: column; gap: 0.35rem;">
                <div style="font-weight: 700; color: var(--text-main); font-size: 0.8rem; margin-bottom: 0.15rem;">Explicit Controlled Deletion Policy:</div>
                <div style="display: flex; align-items: center; gap: 0.4rem;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> <span><strong>Activity Logs & Audit Trail:</strong> Preserved permanently for regulatory audit (tenant FK unlinked to NULL).</span>
                </div>
                <div style="display: flex; align-items: center; gap: 0.4rem;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg> <span><strong>User & Vehicle Records:</strong> Student accounts, riders, motorcycle profiles, and campus credentials will be removed.</span>
                </div>
                <div style="display: flex; align-items: center; gap: 0.4rem;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg> <span><strong>Campus Operations:</strong> Completed rides (${formatCount(dep.total_rides_count)} trips), requests, and administrator invitations will be purged.</span>
                </div>
              </div>

              <!-- Blocking Conditions Alert -->
              ${
                !canPermanentlyDelete
                  ? `
                <div style="background: rgba(239, 68, 68, 0.08); border: 1.5px solid rgba(239, 68, 68, 0.3); border-radius: var(--radius-md); padding: 0.85rem 1rem;">
                  <div style="display: flex; align-items: flex-start; gap: 0.6rem;">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2.5" style="flex-shrink: 0; margin-top: 0.1rem;">
                      <circle cx="12" cy="12" r="10"></circle>
                      <line x1="12" y1="8" x2="12" y2="12"></line>
                      <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    <div style="flex: 1;">
                      <div style="font-size: 0.85rem; font-weight: 700; color: #b91c1c; margin-bottom: 0.35rem;">
                        Permanent Deletion Blocked by Operational Invariants
                      </div>
                      <ul style="margin: 0; padding-left: 1.15rem; font-size: 0.78rem; color: #991b1b; display: flex; flex-direction: column; gap: 0.3rem;">
                        ${
                          !isTenantDisabled
                            ? `<li>Tenant is currently <strong>Active</strong>. The university tenant must be disabled before permanent deletion can proceed.</li>`
                            : ""
                        }
                        ${
                          hasActiveRides
                            ? `<li>There are <strong>${dep.active_rides_count + dep.active_bookings_count} active ride(s) or booking(s)</strong> in progress or scheduled. All trips must be completed or cancelled before deletion.</li>`
                            : ""
                        }
                      </ul>
                      ${
                        !isTenantDisabled && !hasActiveRides
                          ? `
                        <div style="margin-top: 0.75rem; padding-top: 0.65rem; border-top: 1px solid rgba(239, 68, 68, 0.2); display: flex; align-items: center; justify-content: space-between;">
                          <span style="font-size: 0.74rem; color: #7f1d1d; font-weight: 500;">Deactivate this tenant now to unlock permanent deletion:</span>
                          <button type="button" id="quick-deactivate-delete-btn" class="btn btn-sm" style="background: #dc2626; color: #fff; font-size: 0.75rem; font-weight: 700; padding: 0.32rem 0.75rem; border-radius: var(--radius-sm); border: none; cursor: pointer;">
                            Disable Tenant Now
                          </button>
                        </div>
                      `
                          : ""
                      }
                    </div>
                  </div>
                </div>
              `
                  : `
                <!-- Confirmation Inputs (When All Operational Safeguards Pass) -->
                <div style="display: flex; flex-direction: column; gap: 0.95rem; padding-top: 0.5rem; border-top: 1px solid var(--border-subtle);">
                  <!-- Optional Deletion Reason -->
                  <div>
                    <label style="display: block; font-size: 0.8rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                      Deletion Audit Reason <span style="font-weight: 500; color: var(--text-light);">(optional)</span>
                    </label>
                    <input
                      type="text"
                      id="perm-delete-reason-input"
                      class="form-control"
                      placeholder="e.g., Institutional partnership dissolved / Test data cleanup"
                      style="width: 100%; padding: 0.5rem 0.8rem; font-size: 0.84rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main);"
                    />
                  </div>

                  <!-- 1. Exact Name Confirmation -->
                  <div>
                    <label style="display: block; font-size: 0.8rem; font-weight: 700; color: #dc2626; margin-bottom: 0.35rem;">
                      1. Confirm University Name *
                    </label>
                    <div style="font-size: 0.76rem; color: var(--text-muted); margin-bottom: 0.4rem;">
                      Please type <strong style="color: var(--text-main); user-select: all;" id="expected-perm-delete-name">${escapeHtml(dep.name)}</strong> to verify tenant target:
                    </div>
                    <input
                      type="text"
                      id="confirm-delete-name-input"
                      class="form-control"
                      placeholder="${escapeHtml(dep.name)}"
                      autocomplete="off"
                      style="width: 100%; padding: 0.52rem 0.8rem; font-size: 0.86rem; border: 1.5px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main); font-weight: 600;"
                    />
                  </div>

                  <!-- 2. Security Phrase Confirmation -->
                  <div>
                    <label style="display: block; font-size: 0.8rem; font-weight: 700; color: #dc2626; margin-bottom: 0.35rem;">
                      2. Confirm Irreversible Deletion Phrase *
                    </label>
                    <div style="font-size: 0.76rem; color: var(--text-muted); margin-bottom: 0.4rem;">
                      Type <strong style="color: #dc2626; user-select: all;">DELETE PERMANENTLY</strong> to unlock deletion authorization:
                    </div>
                    <input
                      type="text"
                      id="confirm-delete-phrase-input"
                      class="form-control"
                      placeholder="DELETE PERMANENTLY"
                      autocomplete="off"
                      style="width: 100%; padding: 0.52rem 0.8rem; font-size: 0.86rem; border: 1.5px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main); font-weight: 700; font-family: monospace;"
                    />
                  </div>

                  <!-- 3. Final Explicit Checkbox Confirmation -->
                  <div style="background: rgba(239, 68, 68, 0.05); border: 1px solid rgba(239, 68, 68, 0.2); border-radius: var(--radius-md); padding: 0.75rem 0.85rem;">
                    <label style="display: flex; align-items: flex-start; gap: 0.65rem; cursor: pointer; user-select: none;">
                      <input type="checkbox" id="confirm-delete-ack-checkbox" style="margin-top: 0.2rem; cursor: pointer; width: 16px; height: 16px; accent-color: #dc2626;" />
                      <span style="font-size: 0.76rem; color: #991b1b; font-weight: 600; line-height: 1.4;">
                        I explicitly confirm that I understand this deletion is permanent and irreversible. The university tenant and all non-audit database records will be permanently purged.
                      </span>
                    </label>
                  </div>
                </div>
              `
              }
            </div>

            <!-- Modal Footer (Sticky Bottom) -->
            <div class="admin-modal-footer" style="padding: 1rem 1.5rem; border-top: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: flex-end; gap: 0.75rem; flex-shrink: 0; background: var(--bg-card); position: sticky; bottom: 0; z-index: 10;">
              <button type="button" id="cancel-perm-delete-btn" class="btn btn-outline btn-sm" style="font-weight: 600; padding: 0.48rem 1rem;">
                Cancel
              </button>
              <button
                type="button"
                id="submit-perm-delete-btn"
                class="btn btn-sm"
                style="font-weight: 700; padding: 0.48rem 1.15rem; background: #dc2626; color: #fff; border: 1px solid #b91c1c; border-radius: var(--radius-md); display: inline-flex; align-items: center; gap: 0.45rem; opacity: 0.5; cursor: not-allowed;"
                disabled
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
                <span id="submit-perm-delete-btn-label">Permanently Delete University</span>
              </button>
            </div>
          </div>
        </div>
      `;

      // Event Listeners for Permanent Delete Modal
      const close = () => {
        modalContainer.innerHTML = "";
      };
      document.getElementById("close-perm-delete-x")?.addEventListener("click", close);
      document.getElementById("cancel-perm-delete-btn")?.addEventListener("click", close);
      document.getElementById("perm-delete-backdrop")?.addEventListener("click", (e) => {
        if (e.target.id === "perm-delete-backdrop") close();
      });

      // Quick Deactivate Handler (if blocked solely by is_active)
      const quickDeactivateBtn = document.getElementById("quick-deactivate-delete-btn");
      if (quickDeactivateBtn) {
        quickDeactivateBtn.addEventListener("click", async () => {
          quickDeactivateBtn.disabled = true;
          quickDeactivateBtn.textContent = "Disabling...";
          await toggleUniversityStatus(uniId, false);
          await openPermanentDeleteModal(uniId);
        });
      }

      // Three-part confirmation validation: Name + Phrase + Checkbox
      const nameInput = document.getElementById("confirm-delete-name-input");
      const phraseInput = document.getElementById("confirm-delete-phrase-input");
      const ackCheckbox = document.getElementById("confirm-delete-ack-checkbox");
      const submitBtn = document.getElementById("submit-perm-delete-btn");
      const reasonInput = document.getElementById("perm-delete-reason-input");

      function validateDeleteInputs() {
        if (!submitBtn) return;
        const nameMatch = nameInput && nameInput.value.trim() === dep.name.trim();
        const phraseMatch = phraseInput && phraseInput.value.trim().toUpperCase() === "DELETE PERMANENTLY";
        const ackChecked = ackCheckbox && ackCheckbox.checked;

        if (nameInput) {
          nameInput.style.borderColor = nameMatch ? "#10b981" : "var(--border-subtle)";
        }
        if (phraseInput) {
          phraseInput.style.borderColor = phraseMatch ? "#10b981" : "var(--border-subtle)";
        }

        if (nameMatch && phraseMatch && ackChecked && canPermanentlyDelete) {
          submitBtn.disabled = false;
          submitBtn.style.opacity = "1";
          submitBtn.style.cursor = "pointer";
        } else {
          submitBtn.disabled = true;
          submitBtn.style.opacity = "0.5";
          submitBtn.style.cursor = "not-allowed";
        }
      }

      if (nameInput) nameInput.addEventListener("input", validateDeleteInputs);
      if (phraseInput) phraseInput.addEventListener("input", validateDeleteInputs);
      if (ackCheckbox) ackCheckbox.addEventListener("change", validateDeleteInputs);

      if (submitBtn) {
        submitBtn.addEventListener("click", async () => {
          if (submitBtn.disabled) return;
          submitBtn.disabled = true;
          const labelSpan = document.getElementById("submit-perm-delete-btn-label");
          if (labelSpan) labelSpan.textContent = "Deleting permanently...";

          try {
            const deleteRes = await fetchWithAuth(`/api/v1/admin/universities/${uniId}/permanent`, {
              method: "DELETE",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                confirmation_name: nameInput.value.trim(),
                confirmation_text: phraseInput.value.trim().toUpperCase(),
                reason: reasonInput?.value.trim() || undefined,
              }),
            });

            if (deleteRes.ok) {
              close();
              showAdminToast(`University '${dep.name}' has been permanently deleted from database.`, "success");
              await loadUniversities();
            } else {
              const err = await deleteRes.json().catch(() => ({}));
              showAdminToast(err?.detail || err?.error?.message || "Failed to permanently delete university", "error");
              submitBtn.disabled = false;
              if (labelSpan) labelSpan.textContent = "Permanently Delete University";
            }
          } catch (e) {
            showAdminToast("Network error executing permanent deletion", "error");
            submitBtn.disabled = false;
            if (labelSpan) labelSpan.textContent = "Permanently Delete University";
          }
        });
      }
    } catch (e) {
      showAdminToast("Failed to inspect university dependencies", "error");
      modalContainer.innerHTML = "";
    }
  }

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
                ${
                  uni.archival_reason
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
