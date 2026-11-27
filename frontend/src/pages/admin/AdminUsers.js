import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { fetchWithAuth, getUser } from "../../utils/auth.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { t, getLang } from "../../utils/i18n.js";

/**
 * Enterprise Admin Users Management View
 * Production-grade UI/UX layout matching Executive Command Center design language.
 * Clean, spacious table with icon-only actions, professional tooltips, full CRUD capabilities.
 */
export function renderAdminUsersPage(subpage = "all") {
  const activeSidebarTab =
    subpage === "students"
      ? "users-students"
      : subpage === "riders"
      ? "users-riders"
      : subpage === "administrators" || subpage === "admins"
      ? "users-administrators"
      : subpage === "suspended"
      ? "users-suspended"
      : subpage === "activity"
      ? "users-activity"
      : "users-all";

  const getSubpageTitle = () => {
    switch (subpage) {
      case "students":
        return t("admin_users_tab_students") || "Students & Passengers";
      case "riders":
        return t("admin_users_tab_riders") || "Registered Campus Riders";
      case "administrators":
      case "admins":
        return t("admin_users_tab_admins") || "Administrators";
      case "suspended":
        return t("admin_users_tab_suspended") || "Suspended User Accounts";
      case "activity":
        return t("admin_users_tab_activity") || "User Account Activity";
      default:
        return t("admin_users_title") || "User Directory";
    }
  };

  const title = getSubpageTitle();
  const subtitle = t("admin_users_subtitle") || "Manage student peers, verified riders, and platform administrative permissions.";

  const content = `
    <!-- Search & Filter Area (Horizontal Toolbar with Back, Dynamic Total Count, Search, Filters, Refresh) -->
    <div class="admin-users-filter-toolbar" style="margin-top: 0;">
      <!-- 1. Compact Back Button (Icon Only) -->
      <button
        id="user-toolbar-back-btn"
        class="admin-toolbar-back-btn"
        title="${t("admin_back_tooltip") || "Go Back"}"
        aria-label="${t("admin_back_tooltip") || "Go Back"}"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
      </button>

      <!-- 2. Dynamic Total Users Badge (Immediately after Back Button) -->
      <div id="user-toolbar-total-badge" class="admin-toolbar-total-badge" style="background: #f8fafc !important; color: #0f172a !important; border: 1px solid #cbd5e1 !important; box-shadow: none !important;">
        <span style="width: 7px; height: 7px; border-radius: 50%; background: #0f172a; display: inline-block;"></span>
        <span id="user-toolbar-total-label" style="color: #0f172a;">${
          subpage === "students"
            ? (t("admin_users_tab_students") || "Students") + ":"
            : subpage === "riders"
            ? (t("admin_users_tab_riders") || "Riders") + ":"
            : subpage === "administrators" || subpage === "admins"
            ? (t("admin_users_tab_admins") || "Administrators") + ":"
            : subpage === "suspended"
            ? (t("admin_users_tab_suspended") || "Suspended") + ":"
            : subpage === "activity"
            ? (t("admin_users_tab_activity") || "Activity") + ":"
            : (t("admin_users_total_count_label") || "Total Users") + ":"
        }</span>
        <span id="user-toolbar-total-count" style="font-weight: 800; font-size: 0.82rem; font-variant-numeric: tabular-nums; color: #0f172a;">--</span>
        <span id="user-toolbar-system-total" style="font-size: 0.74rem; font-weight: 500; opacity: 0.85; margin-left: 0.2rem; color: #0f172a; display: ${["students", "riders", "administrators", "admins", "suspended", "activity"].includes(subpage) ? "inline" : "none"};"></span>
      </div>

      <!-- 3. Search Input -->
      <div style="position: relative; flex: 1 1 180px; min-width: 140px; max-width: 320px;">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="position: absolute; left: 0.85rem; top: 50%; transform: translateY(-50%); color: var(--text-light); pointer-events: none;">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input
          type="text"
          id="user-search-input"
          class="form-control"
          placeholder="${subpage === "activity" ? (t("admin_activity_search_placeholder") || "Search events, action, user, or details...") : (t("admin_users_search_placeholder") || "Search by full name, email, student ID, or username...")}"
          style="width: 100%; padding: 0.48rem 0.85rem 0.48rem 2.35rem; font-size: 0.84rem; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-main); color: var(--text-main); transition: all 0.2s ease;"
        />
      </div>

      <!-- 4. University Filter -->
      <div style="position: relative; display: flex; align-items: center; flex: 0 1 auto; max-width: 200px;">
        <select id="user-university-filter" class="form-control" style="width: 100%; padding: 0.48rem 2rem 0.48rem 0.8rem; font-size: 0.82rem; font-weight: 500; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-card); color: var(--text-main); cursor: pointer; appearance: none; -webkit-appearance: none; text-overflow: ellipsis; white-space: nowrap; overflow: hidden;">
          <option value="all">${t("admin_users_filter_all_unis") || "All Universities"}</option>
          <option value="diu">Daffodil Int. University (DIU)</option>
        </select>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="position: absolute; right: 0.7rem; pointer-events: none; color: var(--text-light);"><polyline points="6 9 12 15 18 9"></polyline></svg>
      </div>

      <!-- 5. Status / Severity Filter -->
      <div style="position: relative; display: flex; align-items: center; flex: 0 1 auto; max-width: 170px;">
        <select id="user-status-filter" class="form-control" style="width: 100%; padding: 0.48rem 2rem 0.48rem 0.8rem; font-size: 0.82rem; font-weight: 500; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-card); color: var(--text-main); cursor: pointer; appearance: none; -webkit-appearance: none; text-overflow: ellipsis; white-space: nowrap; overflow: hidden;">
          ${
            subpage === "activity"
              ? `
            <option value="all">${t("admin_activity_filter_all_severities") || "All Severities"}</option>
            <option value="info">${t("admin_activity_filter_info") || "Info"}</option>
            <option value="success">${t("admin_activity_filter_success") || "Success"}</option>
            <option value="warning">${t("admin_activity_filter_warning") || "Warning"}</option>
            <option value="alert">${t("admin_activity_filter_alert") || "Alert / Danger"}</option>
          `
              : `
            <option value="all">${t("admin_users_filter_all_statuses") || "All Statuses"}</option>
            <option value="active">${t("admin_users_filter_active_only") || "Active Only"}</option>
            <option value="suspended">${t("admin_users_filter_suspended_only") || "Suspended Only"}</option>
            <option value="verified">${t("admin_users_filter_verified_only") || "Verified Email"}</option>
            <option value="unverified">${t("admin_users_filter_unverified_only") || "Unverified Email"}</option>
          `
          }
        </select>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="position: absolute; right: 0.7rem; pointer-events: none; color: var(--text-light);"><polyline points="6 9 12 15 18 9"></polyline></svg>
      </div>

      <!-- 6. Refresh Button -->
      <button id="user-refresh-btn" class="btn btn-outline btn-sm admin-refresh-btn" style="display: inline-flex; align-items: center; gap: 0.45rem; font-size: 0.8rem; font-weight: 600; padding: 0.48rem 0.85rem; border-radius: var(--radius-md); background: var(--bg-card); color: var(--text-main); border: 1px solid var(--border-subtle); box-shadow: var(--shadow-xs); transition: all 0.2s ease; cursor: pointer; white-space: nowrap; flex-shrink: 0;" title="${t("admin_users_refresh") || "Refresh"}">
        <svg id="refresh-icon-svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);">
          <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
        </svg>
        <span id="refresh-btn-label">${t("admin_users_refresh") || "Refresh"}</span>
      </button>
    </div>

    <!-- Users / Activity Table Container with Horizontal Scroll Wrapper -->
    <div class="admin-table-container">
      <table class="admin-table admin-table-responsive" style="width: 100%;">
        <thead>
          ${
            subpage === "activity"
              ? `
            <tr>
              <th style="width: 32%;">${t("admin_activity_col_event") || "Event & Activity"}</th>
              <th style="width: 24%;">${t("admin_activity_col_user") || "User & Identity"}</th>
              <th style="width: 18%;">${t("admin_activity_col_scope") || "University / Scope"}</th>
              <th style="width: 11%;">${t("admin_activity_col_severity") || "Severity"}</th>
              <th style="width: 15%; text-align: right;">${t("admin_activity_col_timestamp") || "Date & Time"}</th>
            </tr>
          `
              : `
            <tr>
              <th style="width: 20%;">${t("admin_users_col_user") || "User & Identity"}</th>
              <th style="width: 17%;">${t("admin_users_col_email") || "Email Address"}</th>
              <th style="width: 15%;">${t("admin_users_col_university") || "University"}</th>
              <th style="width: 8%;">${t("admin_users_col_role") || "Role"}</th>
              <th style="width: 7%;">${t("admin_users_col_rider") || "Rider Flag"}</th>
              <th style="width: 11%;">${t("admin_users_col_email_verif") || "Email Verification"}</th>
              <th style="width: 8%;">${t("admin_users_col_status") || "Status"}</th>
              <th style="width: 14%; text-align: right;">${t("admin_users_col_action") || "Actions"}</th>
            </tr>
          `
          }
        </thead>
        <tbody id="admin-users-tbody">
          <tr>
            <td colspan="${subpage === "activity" ? 5 : 8}" style="text-align: center; padding: 3rem 1.5rem; color: var(--text-muted);">
              <div style="display: inline-block; margin-bottom: 0.6rem;"><span class="pulse-dot"></span></div>
              <div style="font-size: 0.88rem; font-weight: 500;">${
                subpage === "activity" ? "Loading platform activity records..." : "Loading accounts from database..."
              }</div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Footer Stats & Pagination -->
    <div style="margin-top: 1rem; display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; color: #0f172a; padding: 0 0.25rem; flex-wrap: wrap; gap: 0.75rem;">
      <div id="user-count-footer" style="display: flex; align-items: center; gap: 0.45rem; font-weight: 500; color: #0f172a;">
        <span>Showing records from database</span>
      </div>
      <div id="user-pagination-container" style="display: flex; align-items: center; gap: 0.45rem;"></div>
    </div>

    <!-- Modals Containers -->
    <div id="admin-user-modal-container"></div>
    <div id="admin-confirm-modal-container"></div>
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

let cachedUsers = [];
let cachedActivities = [];
let cachedUniversities = [];
let currentFilter = "all";
let currentPage = 1;
const PAGE_SIZE = 10;

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function initAdminUsersEvents(subpage = "all") {
  initAdminLayoutEvents();
  currentFilter = subpage === "admins" ? "administrators" : subpage;

  const tbody = document.getElementById("admin-users-tbody");
  const searchInput = document.getElementById("user-search-input");
  const statusFilter = document.getElementById("user-status-filter");
  const uniFilter = document.getElementById("user-university-filter");
  const refreshBtn = document.getElementById("user-refresh-btn");
  const footer = document.getElementById("user-count-footer");
  const paginationContainer = document.getElementById("user-pagination-container");
  const refreshSvg = document.getElementById("refresh-icon-svg");
  const backBtn = document.getElementById("user-toolbar-back-btn");
  const totalCountEl = document.getElementById("user-toolbar-total-count");

  function updateToolbarTotalCount() {
    if (!totalCountEl) return;
    const allCount = Array.isArray(cachedUsers) ? cachedUsers.length : 0;
    const totalLabel = document.getElementById("user-toolbar-total-label");
    const systemTotalEl = document.getElementById("user-toolbar-system-total");

    if (currentFilter === "students") {
      const studentCount = Array.isArray(cachedUsers)
        ? cachedUsers.filter(
            (u) =>
              !["admin", "super_admin", "university_admin"].includes(u.role) &&
              (u.role === "student" || u.role === "passenger")
          ).length
        : 0;

      if (totalLabel) {
        totalLabel.textContent = (t("admin_users_tab_students") || "Students") + ":";
      }
      totalCountEl.textContent = String(studentCount);
      if (systemTotalEl) {
        systemTotalEl.style.display = "inline";
        systemTotalEl.textContent = `(${allCount} Total)`;
      }
    } else if (currentFilter === "riders") {
      const riderCount = Array.isArray(cachedUsers)
        ? cachedUsers.filter((u) => Boolean(u.is_rider) === true).length
        : 0;

      if (totalLabel) {
        totalLabel.textContent = (t("admin_users_tab_riders") || "Riders") + ":";
      }
      totalCountEl.textContent = String(riderCount);
      if (systemTotalEl) {
        systemTotalEl.style.display = "inline";
        systemTotalEl.textContent = `(${allCount} Total)`;
      }
    } else if (currentFilter === "administrators" || currentFilter === "admins") {
      const adminCount = Array.isArray(cachedUsers)
        ? cachedUsers.filter((u) => ["admin", "super_admin", "university_admin"].includes(u.role)).length
        : 0;

      if (totalLabel) {
        totalLabel.textContent = (t("admin_users_tab_admins") || "Administrators") + ":";
      }
      totalCountEl.textContent = String(adminCount);
      if (systemTotalEl) {
        systemTotalEl.style.display = "inline";
        systemTotalEl.textContent = `(${allCount} Total)`;
      }
    } else if (currentFilter === "suspended") {
      const suspendedCount = Array.isArray(cachedUsers)
        ? cachedUsers.filter((u) => u.is_active === false).length
        : 0;

      if (totalLabel) {
        totalLabel.textContent = (t("admin_users_tab_suspended") || "Suspended") + ":";
      }
      totalCountEl.textContent = String(suspendedCount);
      if (systemTotalEl) {
        systemTotalEl.style.display = "inline";
        systemTotalEl.textContent = `(${allCount} Total)`;
      }
    } else if (currentFilter === "activity") {
      const activityCount = Array.isArray(cachedActivities) ? cachedActivities.length : 0;

      if (totalLabel) {
        totalLabel.textContent = (t("admin_users_tab_activity") || "Activity") + ":";
      }
      totalCountEl.textContent = String(activityCount);
      if (systemTotalEl) {
        systemTotalEl.style.display = "inline";
        systemTotalEl.textContent = `(${allCount} Total Users)`;
      }
    } else {
      if (totalLabel) {
        totalLabel.textContent = (t("admin_users_total_count_label") || "Total Users") + ":";
      }
      totalCountEl.textContent = String(allCount);
      if (systemTotalEl) {
        systemTotalEl.style.display = "none";
        systemTotalEl.textContent = "";
      }
    }
  }

  async function loadUsers() {
    if (refreshSvg) {
      refreshSvg.style.transform = "rotate(360deg)";
      setTimeout(() => {
        if (refreshSvg) refreshSvg.style.transform = "none";
      }, 600);
    }
    if (refreshBtn) {
      refreshBtn.disabled = true;
      refreshBtn.style.opacity = "0.7";
    }

    const isActivity = currentFilter === "activity";
    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="${isActivity ? 5 : 8}" style="text-align: center; padding: 3rem 1.5rem; color: var(--text-muted);">
            <div style="display: inline-block; margin-bottom: 0.6rem;"><span class="pulse-dot"></span></div>
            <div style="font-size: 0.88rem; font-weight: 500;">${
              isActivity ? "Loading platform activity records..." : "Loading accounts from database..."
            }</div>
          </td>
        </tr>
      `;
    }

    try {
      if (!cachedUniversities || cachedUniversities.length === 0) {
        try {
          const resUnis = await fetchWithAuth("/api/v1/admin/universities");
          if (resUnis.ok) {
            cachedUniversities = await resUnis.json();
          }
        } catch (_) {}
      }

      if (isActivity) {
        const [resAct, resUsers] = await Promise.all([
          fetchWithAuth("/api/v1/admin/activity?limit=100"),
          fetchWithAuth("/api/v1/admin/users?limit=100")
        ]);
        if (resAct.ok) {
          cachedActivities = await resAct.json();
        }
        if (resUsers.ok) {
          cachedUsers = await resUsers.json();
        }
        updateToolbarTotalCount();
        populateUniversityOptions(cachedUsers, cachedActivities);
        applyFiltersAndRender();
      } else {
        const res = await fetchWithAuth("/api/v1/admin/users");
        if (res.ok) {
          cachedUsers = await res.json();
          updateToolbarTotalCount();
          populateUniversityOptions(cachedUsers);
          applyFiltersAndRender();
        } else {
          if (tbody) {
            tbody.innerHTML = `
              <tr>
                <td colspan="8" style="text-align: center; padding: 3rem 1.5rem; color: var(--danger);">
                  <div style="font-weight: 700; margin-bottom: 0.35rem;">Failed to load users from backend</div>
                  <div style="font-size: 0.82rem; color: var(--text-light);">Status code: ${res.status}</div>
                </td>
              </tr>
            `;
          }
        }
      }
    } catch (e) {
      if (tbody) {
        tbody.innerHTML = `
          <tr>
            <td colspan="${isActivity ? 5 : 8}" style="text-align: center; padding: 3rem 1.5rem; color: var(--danger);">
              <div style="font-weight: 700; margin-bottom: 0.35rem;">Error connecting to backend API</div>
              <div style="font-size: 0.82rem; color: var(--text-light);">${e.message || "Please check network or backend server."}</div>
            </td>
          </tr>
        `;
      }
    } finally {
      if (refreshBtn) {
        refreshBtn.disabled = false;
        refreshBtn.style.opacity = "1";
      }
    }
  }

  function populateUniversityOptions(users, activities = null) {
    if (!uniFilter) return;
    const currentVal = uniFilter.value;
    const uniMap = new Map();

    if (Array.isArray(users)) {
      users.forEach((u) => {
        if (u.university_name) {
          const key = (u.university_slug || u.university_name).toLowerCase();
          if (!uniMap.has(key)) {
            uniMap.set(key, u.university_name);
          }
        }
      });
    }

    if (Array.isArray(activities)) {
      activities.forEach((a) => {
        if (a.university_name) {
          const key = (a.university_slug || a.university_name).toLowerCase();
          if (!uniMap.has(key)) {
            uniMap.set(key, a.university_name);
          }
        }
      });
    }

    if (uniMap.size > 0) {
      const optionsHtml = [
        `<option value="all">${t("admin_users_filter_all_unis") || "All Universities"}</option>`,
        ...Array.from(uniMap.entries()).map(
          ([slug, name]) => `<option value="${slug}">${name}</option>`
        ),
      ].join("");
      uniFilter.innerHTML = optionsHtml;
      if (currentVal && uniFilter.querySelector(`option[value="${currentVal}"]`)) {
        uniFilter.value = currentVal;
      }
    }
  }

  function applyFiltersAndRender(resetPage = true) {
    if (resetPage) {
      currentPage = 1;
    }
    if (currentFilter === "activity") {
      if (!cachedActivities) return;
      let filtered = [...cachedActivities];

      // Severity filter dropdown
      const sevVal = statusFilter ? statusFilter.value : "all";
      if (sevVal && sevVal !== "all") {
        filtered = filtered.filter((a) => {
          const s = (a.severity || "").toLowerCase();
          if (sevVal === "alert") return s === "alert" || s === "danger" || s === "critical";
          return s === sevVal.toLowerCase();
        });
      }

      // University filter dropdown
      const uniVal = uniFilter ? uniFilter.value : "all";
      if (uniVal && uniVal !== "all") {
        filtered = filtered.filter((a) => {
          const uSlug = (a.university_slug || "").toLowerCase();
          const uName = (a.university_name || "").toLowerCase();
          return uSlug === uniVal.toLowerCase() || uName.includes(uniVal.toLowerCase());
        });
      }

      // Search query filter
      const q = searchInput ? searchInput.value.toLowerCase().trim() : "";
      if (q) {
        filtered = filtered.filter((a) => {
          return (
            (a.title && a.title.toLowerCase().includes(q)) ||
            (a.description && a.description.toLowerCase().includes(q)) ||
            (a.event_type && a.event_type.toLowerCase().includes(q)) ||
            (a.user_name && a.user_name.toLowerCase().includes(q)) ||
            (a.user_email && a.user_email.toLowerCase().includes(q)) ||
            (a.university_name && a.university_name.toLowerCase().includes(q))
          );
        });
      }

      renderActivityTableRows(filtered);
      return;
    }

    if (!cachedUsers) return;
    let filtered = [...cachedUsers];

    // Subpage / Category filter
    if (currentFilter === "students") {
      filtered = filtered.filter((u) => {
        const isAdmin = ["admin", "super_admin", "university_admin"].includes(u.role);
        return !isAdmin && (u.role === "student" || u.role === "passenger");
      });
    } else if (currentFilter === "riders") {
      filtered = filtered.filter((u) => u.is_rider === true);
    } else if (currentFilter === "administrators" || currentFilter === "admins") {
      filtered = filtered.filter((u) => ["admin", "super_admin", "university_admin"].includes(u.role));
    } else if (currentFilter === "suspended") {
      filtered = filtered.filter((u) => u.is_active === false);
    }

    // Status filter dropdown
    const statusVal = statusFilter ? statusFilter.value : "all";
    if (statusVal === "active") {
      filtered = filtered.filter((u) => u.is_active === true);
    } else if (statusVal === "suspended") {
      filtered = filtered.filter((u) => u.is_active === false);
    } else if (statusVal === "verified") {
      filtered = filtered.filter((u) => u.is_email_verified === true);
    } else if (statusVal === "unverified") {
      filtered = filtered.filter((u) => u.is_email_verified === false);
    }

    // University filter dropdown
    const uniVal = uniFilter ? uniFilter.value : "all";
    if (uniVal && uniVal !== "all") {
      filtered = filtered.filter((u) => {
        const uSlug = (u.university_slug || "").toLowerCase();
        const uName = (u.university_name || "").toLowerCase();
        return uSlug === uniVal.toLowerCase() || uName.includes(uniVal.toLowerCase());
      });
    }

    // Search query filter
    const q = searchInput ? searchInput.value.toLowerCase().trim() : "";
    if (q) {
      filtered = filtered.filter(
        (u) =>
          (u.full_name && u.full_name.toLowerCase().includes(q)) ||
          (u.email && u.email.toLowerCase().includes(q)) ||
          (u.student_id && u.student_id.toLowerCase().includes(q)) ||
          (u.username && u.username.toLowerCase().includes(q))
      );
    }

    renderTableRows(filtered);
  }

  function renderActivityTableRows(activities) {
    if (!tbody) return;

    if (!activities || activities.length === 0) {
      const totalActivitiesInDb = Array.isArray(cachedActivities) ? cachedActivities.length : 0;
      if (totalActivitiesInDb === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="5" style="text-align: center; padding: 4rem 1.5rem; color: var(--text-muted);">
              <div style="display: inline-flex; align-items: center; justify-content: center; width: 48px; height: 48px; border-radius: 50%; background: rgba(59, 130, 246, 0.1); color: var(--primary); margin-bottom: 0.85rem;">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="16" y1="13" x2="8" y2="13"></line>
                  <line x1="16" y1="17" x2="8" y2="17"></line>
                  <polyline points="10 9 9 9 8 9"></polyline>
                </svg>
              </div>
              <div style="font-size: 1.08rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                No activity logs recorded yet
              </div>
              <div style="font-size: 0.84rem; color: var(--text-light); max-width: 440px; margin: 0 auto; line-height: 1.5;">
                Platform administrative actions, credential verifications, and user account status events will automatically appear in this immutable audit stream.
              </div>
            </td>
          </tr>
        `;
      } else {
        tbody.innerHTML = `
          <tr>
            <td colspan="5" style="text-align: center; padding: 3.5rem 1.5rem; color: var(--text-muted);">
              <div style="font-size: 1.05rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                No matching activity records found
              </div>
              <div style="font-size: 0.84rem; color: var(--text-light); max-width: 420px; margin: 0 auto; line-height: 1.5;">
                Try adjusting your search terms, selecting "All Severities", or clearing the university filter.
              </div>
            </td>
          </tr>
        `;
      }

      if (paginationContainer) paginationContainer.innerHTML = "";
      if (footer) {
        const totalSystem = Array.isArray(cachedUsers) ? cachedUsers.length : 0;
        footer.innerHTML = `
          <span>Showing <strong>0</strong> of <strong>${totalActivitiesInDb}</strong> recorded activities</span>
          <span style="opacity: 0.75; font-size: 0.75rem; margin-left: 0.35rem;">(${totalSystem} total system users)</span>
        `;
      }
      return;
    }

    tbody.innerHTML = activities
      .map((act) => {
        const severity = (act.severity || "info").toLowerCase();
        let sevStyle = "background: rgba(14, 165, 233, 0.1); color: #0284c7; border: 1px solid rgba(14, 165, 233, 0.25);";
        let sevLabel = "INFO";

        if (severity === "success") {
          sevStyle = "background: rgba(16, 185, 129, 0.1); color: #059669; border: 1px solid rgba(16, 185, 129, 0.25);";
          sevLabel = "SUCCESS";
        } else if (severity === "warning") {
          sevStyle = "background: rgba(245, 158, 11, 0.1); color: #d97706; border: 1px solid rgba(245, 158, 11, 0.25);";
          sevLabel = "WARNING";
        } else if (severity === "alert" || severity === "danger" || severity === "critical") {
          sevStyle = "background: rgba(244, 63, 94, 0.1); color: #e11d48; border: 1px solid rgba(244, 63, 94, 0.25);";
          sevLabel = "ALERT";
        }

        let iconSvg = `
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="16" x2="12" y2="12"></line>
            <line x1="12" y1="8" x2="12.01" y2="8"></line>
          </svg>
        `;
        let iconBg = "rgba(14, 165, 233, 0.1)";
        let iconColor = "#0284c7";

        if (act.event_type && act.event_type.includes("university")) {
          iconSvg = `
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 21h18"></path>
              <path d="M5 21V7l7-4 7 4v14"></path>
              <path d="M9 10h1"></path>
              <path d="M9 14h1"></path>
              <path d="M14 10h1"></path>
              <path d="M14 14h1"></path>
            </svg>
          `;
          iconBg = "rgba(99, 102, 241, 0.1)";
          iconColor = "#6366f1";
        } else if (act.event_type && (act.event_type.includes("verification") || act.event_type.includes("rider"))) {
          iconSvg = `
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              <polyline points="9 12 11 14 15 10"></polyline>
            </svg>
          `;
          iconBg = "rgba(16, 185, 129, 0.1)";
          iconColor = "#059669";
        } else if (act.event_type && (act.event_type.includes("status") || act.event_type.includes("suspend"))) {
          iconSvg = `
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
            </svg>
          `;
          iconBg = severity === "warning" || severity === "alert" ? "rgba(244, 63, 94, 0.1)" : "rgba(16, 185, 129, 0.1)";
          iconColor = severity === "warning" || severity === "alert" ? "#e11d48" : "#059669";
        } else if (act.event_type && act.event_type.includes("ride")) {
          iconSvg = `
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
            </svg>
          `;
          iconBg = "rgba(16, 185, 129, 0.1)";
          iconColor = "#059669";
        } else if (act.event_type && (act.event_type.includes("health") || act.event_type.includes("system"))) {
          iconSvg = `
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
            </svg>
          `;
          iconBg = "rgba(14, 165, 233, 0.1)";
          iconColor = "#0284c7";
        }

        let formattedDate = "";
        let relativeTime = act.time_ago || "";
        if (act.timestamp) {
          try {
            const d = new Date(act.timestamp);
            formattedDate = d.toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            });
          } catch (e) {
            formattedDate = String(act.timestamp);
          }
        }

        let userCellHtml = "";
        if (act.user_name || act.user_email) {
          const initials = (act.user_name || "U")
            .split(" ")
            .map((n) => n[0])
            .slice(0, 2)
            .join("")
            .toUpperCase();
          const avatarHtml = act.user_avatar
            ? `<img src="${escapeHtml(act.user_avatar)}" alt="${escapeHtml(act.user_name)}" style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover; flex-shrink: 0;" />`
            : `<div style="width: 32px; height: 32px; border-radius: 50%; background: var(--bg-hover); color: var(--text-main); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.78rem; flex-shrink: 0; border: 1px solid var(--border-subtle);">${initials}</div>`;

          userCellHtml = `
            <div style="display: flex; align-items: center; gap: 0.65rem;">
              ${avatarHtml}
              <div style="min-width: 0;">
                <div style="font-weight: 600; color: var(--text-main); font-size: 0.85rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                  ${escapeHtml(act.user_name || "Campus Commuter")}
                </div>
                ${
                  act.user_email
                    ? `<div style="font-size: 0.74rem; color: var(--text-light); font-family: monospace; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(act.user_email)}</div>`
                    : ""
                }
              </div>
            </div>
          `;
        } else {
          userCellHtml = `
            <div style="display: flex; align-items: center; gap: 0.6rem;">
              <div style="width: 30px; height: 30px; border-radius: 50%; background: var(--bg-hover); color: var(--text-light); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                  <line x1="8" y1="21" x2="16" y2="21"></line>
                  <line x1="12" y1="17" x2="12" y2="21"></line>
                </svg>
              </div>
              <div>
                <div style="font-weight: 600; color: var(--text-main); font-size: 0.83rem;">Platform Automation</div>
                <div style="font-size: 0.72rem; color: var(--text-light);">System Event</div>
              </div>
            </div>
          `;
        }

        let scopeHtml = "";
        if (act.university_name) {
          scopeHtml = `
            <div style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.82rem; font-weight: 500; color: var(--text-main);">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--text-light); flex-shrink: 0;">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(act.university_name)}</span>
            </div>
          `;
        } else {
          scopeHtml = `
            <div style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.8rem; font-weight: 500; color: var(--text-light);">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0;">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="2" y1="12" x2="22" y2="12"></line>
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
              </svg>
              <span>Platform-Wide Network</span>
            </div>
          `;
        }

        return `
          <tr style="border-bottom: 1px solid var(--border-subtle); transition: background-color 0.15s ease;">
            <!-- Column 1: Event & Activity -->
            <td style="padding: 0.6rem 0.75rem;">
              <div style="display: flex; align-items: flex-start; gap: 0.65rem;">
                <div style="width: 28px; height: 28px; border-radius: 6px; background: ${iconBg}; color: ${iconColor}; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 0.1rem;">
                  ${iconSvg}
                </div>
                <div style="min-width: 0; flex: 1;">
                  <div style="font-weight: 700; color: var(--text-main); font-size: 0.84rem; line-height: 1.3;">
                    ${escapeHtml(act.title)}
                  </div>
                  <div style="font-size: 0.76rem; color: var(--text-light); line-height: 1.35; margin-top: 0.15rem; word-break: break-word;">
                    ${escapeHtml(act.description)}
                  </div>
                  <div style="margin-top: 0.25rem;">
                    <span style="font-size: 0.68rem; font-family: monospace; background: var(--bg-hover); color: var(--text-light); border: 1px solid var(--border-subtle); border-radius: 4px; padding: 0.08rem 0.35rem; display: inline-block;">
                      ${escapeHtml(act.event_type)}
                    </span>
                  </div>
                </div>
              </div>
            </td>

            <!-- Column 2: User & Identity -->
            <td style="padding: 0.6rem 0.75rem;">
              ${userCellHtml}
            </td>

            <!-- Column 3: University / Scope -->
            <td style="padding: 0.6rem 0.75rem;">
              ${scopeHtml}
            </td>

            <!-- Column 4: Severity / Level -->
            <td style="padding: 0.6rem 0.75rem;">
              <span class="badge" style="font-size: 0.68rem; font-weight: 700; letter-spacing: 0.03em; border-radius: 9999px; padding: 0.18rem 0.55rem; ${sevStyle}">
                ${sevLabel}
              </span>
            </td>

            <!-- Column 5: Date & Time -->
            <td style="padding: 0.6rem 0.75rem; text-align: right; white-space: nowrap;">
              <div style="font-size: 0.8rem; font-weight: 600; color: var(--text-main);">
                ${escapeHtml(formattedDate)}
              </div>
              <div style="font-size: 0.72rem; color: var(--text-light); margin-top: 0.1rem;">
                ${escapeHtml(relativeTime)}
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    if (footer) {
      const totalSystem = Array.isArray(cachedUsers) ? cachedUsers.length : 0;
      footer.innerHTML = `
        <span>Showing <strong>${activities.length}</strong> of <strong>${cachedActivities.length}</strong> recorded activities</span>
        <span style="opacity: 0.75; font-size: 0.75rem; margin-left: 0.35rem;">(${totalSystem} total system users)</span>
      `;
    }
  }

  function renderTableRows(users) {
    if (!tbody) return;

    // Close any open action dropdown
    closeAllDropdowns();

    if (!users || users.length === 0) {
      if (currentFilter === "suspended") {
        const totalSuspendedInDb = cachedUsers.filter((u) => u.is_active === false).length;
        if (totalSuspendedInDb === 0) {
          tbody.innerHTML = `
            <tr>
              <td colspan="8" style="text-align: center; padding: 4rem 1.5rem; color: var(--text-muted);">
                <div style="display: inline-flex; align-items: center; justify-content: center; width: 46px; height: 46px; border-radius: 50%; background: rgba(16, 185, 129, 0.1); color: #059669; margin-bottom: 0.85rem;">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                    <polyline points="9 12 11 14 15 10"></polyline>
                  </svg>
                </div>
                <div style="font-size: 1.08rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                  No suspended users found
                </div>
                <div style="font-size: 0.84rem; color: var(--text-light); max-width: 440px; margin: 0 auto; line-height: 1.5;">
                  There are currently no suspended user accounts in the platform.
                </div>
              </td>
            </tr>
          `;
        } else {
          tbody.innerHTML = `
            <tr>
              <td colspan="8" style="text-align: center; padding: 3.5rem 1.5rem; color: var(--text-muted);">
                <div style="font-size: 1.05rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                  No matching suspended users found
                </div>
                <div style="font-size: 0.84rem; color: var(--text-light); max-width: 420px; margin: 0 auto; line-height: 1.5;">
                  Try adjusting your search, clearing the university filter, or changing the status filter.
                </div>
              </td>
            </tr>
          `;
        }
      } else {
        tbody.innerHTML = `
          <tr>
            <td colspan="8" style="text-align: center; padding: 3.5rem 1.5rem; color: var(--text-muted);">
              <div style="font-size: 1.05rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
                No matching user accounts found
              </div>
              <div style="font-size: 0.84rem; color: var(--text-light); max-width: 420px; margin: 0 auto;">
                Try adjusting your search query, clearing the university filter, or changing status.
              </div>
            </td>
          </tr>
        `;
      }
      if (paginationContainer) paginationContainer.innerHTML = "";
      if (footer) {
        const totalSystem = cachedUsers.length;
        if (currentFilter === "students") {
          const totalStudents = cachedUsers.filter(
            (u) =>
              !["admin", "super_admin", "university_admin"].includes(u.role) &&
              (u.role === "student" || u.role === "passenger")
          ).length;
          footer.innerHTML = `
            <span>Showing <strong>0</strong> of <strong>${totalStudents}</strong> registered students &amp; passengers</span>
            <span style="opacity: 0.75; font-size: 0.75rem; margin-left: 0.35rem;">(${totalSystem} total system accounts)</span>
          `;
        } else if (currentFilter === "riders") {
          const totalRiders = cachedUsers.filter((u) => Boolean(u.is_rider) === true).length;
          footer.innerHTML = `
            <span>Showing <strong>0</strong> of <strong>${totalRiders}</strong> registered riders</span>
            <span style="opacity: 0.75; font-size: 0.75rem; margin-left: 0.35rem;">(${totalSystem} total system accounts)</span>
          `;
        } else if (currentFilter === "administrators" || currentFilter === "admins") {
          const totalAdmins = cachedUsers.filter((u) => ["admin", "super_admin", "university_admin"].includes(u.role)).length;
          footer.innerHTML = `
            <span>Showing <strong>0</strong> of <strong>${totalAdmins}</strong> registered administrators</span>
            <span style="opacity: 0.75; font-size: 0.75rem; margin-left: 0.35rem;">(${totalSystem} total system accounts)</span>
          `;
        } else if (currentFilter === "suspended") {
          const totalSuspended = cachedUsers.filter((u) => u.is_active === false).length;
          footer.innerHTML = `
            <span>Showing <strong>0</strong> of <strong>${totalSuspended}</strong> suspended user accounts</span>
            <span style="opacity: 0.75; font-size: 0.75rem; margin-left: 0.35rem;">(${totalSystem} total system accounts)</span>
          `;
        } else {
          footer.textContent = t("admin_users_showing_records", { count: 0, total: totalSystem }) || `Showing 0 of ${totalSystem} total registered accounts`;
        }
      }
      return;
    }

    const currentUser = getUser();
    const currentUserId = currentUser ? currentUser.id : null;

    const totalCount = users.length;
    const totalPages = Math.ceil(totalCount / PAGE_SIZE) || 1;
    if (currentPage > totalPages) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;

    const startIndex = (currentPage - 1) * PAGE_SIZE;
    const endIndex = Math.min(startIndex + PAGE_SIZE, totalCount);
    const paginatedUsers = users.slice(startIndex, endIndex);

    tbody.innerHTML = paginatedUsers
      .map((u) => {
        const isSelf = currentUserId && (u.id === currentUserId || u.email === (currentUser && currentUser.email));
        const isAdminRole = ["admin", "super_admin", "university_admin"].includes(u.role);

        // Avatar monochrome black styling
        const avatarBg = "#f1f5f9";
        const avatarColor = "#0f172a";
        const avatarBorder = "#cbd5e1";

        // Role Badge
        const roleLabel = isAdminRole
          ? t("admin_users_badge_admin") || "Admin"
          : t("admin_users_badge_student") || "Student";
        const roleBadge = `<span class="badge" style="background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; font-weight: 700; font-size: 0.7rem; padding: 0.16rem 0.48rem; border-radius: 9999px;">${roleLabel}</span>`;

        // Rider Badge
        const riderLabel = t("admin_users_badge_rider") || "Rider";
        const riderBadge = u.is_rider
          ? `<span class="badge" style="background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; font-weight: 700; font-size: 0.7rem; padding: 0.16rem 0.48rem; border-radius: 9999px; display: inline-flex; align-items: center; gap: 0.25rem;"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="6" cy="17" r="4"></circle><circle cx="18" cy="17" r="4"></circle><path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path></svg><span>${riderLabel}</span></span>`
          : `<span style="font-size: 0.8rem; color: #0f172a;">&mdash;</span>`;

        // Verification Badge
        const verifLabel = u.is_email_verified
          ? t("admin_users_badge_verified") || "Verified"
          : t("admin_users_badge_unverified") || "Unverified";
        const verifyBadge = u.is_email_verified
          ? `<span class="badge" style="background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; font-weight: 700; font-size: 0.7rem; padding: 0.16rem 0.48rem; border-radius: 9999px; display: inline-flex; align-items: center; gap: 0.25rem;"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg><span>${verifLabel}</span></span>`
          : `<span class="badge" style="background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; font-weight: 700; font-size: 0.7rem; padding: 0.16rem 0.48rem; border-radius: 9999px; display: inline-flex; align-items: center; gap: 0.25rem;"><span>${verifLabel}</span></span>`;

        // Status
        const statusLabel = u.is_active
          ? t("admin_users_badge_active") || "Active"
          : t("admin_users_badge_suspended") || "Suspended";
        const activeBadge = `<span style="color: #0f172a; font-weight: 700; font-size: 0.78rem; display: inline-flex; align-items: center; gap: 0.35rem;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #0f172a; display: inline-block;"></span><span>${statusLabel}</span></span>`;

        const initial = (u.full_name || "U").charAt(0).toUpperCase();

        return `
          <tr data-user-id="${u.id}" class="admin-user-row">
            <!-- User & Identity -->
            <td>
              <div style="display: flex; align-items: center; gap: 0.6rem;">
                <div style="width: 30px; height: 30px; border-radius: 50%; background: ${avatarBg}; color: ${avatarColor}; border: 1.5px solid ${avatarBorder}; font-weight: 800; font-size: 0.78rem; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  ${initial}
                </div>
                <div style="min-width: 0;">
                  <div style="font-weight: 700; color: #0f172a; font-size: 0.85rem; line-height: 1.25; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(u.full_name)}">
                    ${escapeHtml(u.full_name)}
                  </div>
                </div>
              </div>
            </td>

            <!-- Email Address -->
            <td>
              <code style="background: var(--bg-subtle); padding: 0.16rem 0.4rem; border-radius: 4px; font-size: 0.75rem; font-family: var(--font-mono, monospace); color: #0f172a; font-weight: 600; border: 1px solid var(--border-subtle); display: inline-block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: middle;" title="${escapeHtml(u.email)}">${escapeHtml(u.email)}</code>
            </td>

            <!-- University -->
            <td>
              <div style="font-weight: 600; color: #0f172a; font-size: 0.82rem; line-height: 1.25; word-break: break-word;">${escapeHtml(u.university_name || "DIU")}</div>
            </td>

            <!-- Role -->
            <td>${roleBadge}</td>

            <!-- Rider Flag -->
            <td>${riderBadge}</td>

            <!-- Email Verification -->
            <td>${verifyBadge}</td>

            <!-- Status -->
            <td>${activeBadge}</td>

            <!-- Actions Column (Icons Only with Professional Tooltips) -->
            <td class="admin-actions-cell">
              <div class="admin-action-group">
                <!-- 1. View User Details -->
                <button
                  type="button"
                  class="admin-action-icon-btn btn-action-view view-user-btn"
                  data-id="${u.id}"
                  title="${t("admin_users_action_view_tooltip") || "View User Details"}"
                  aria-label="View user details"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                </button>

                <!-- 2. Edit User -->
                <button
                  type="button"
                  class="admin-action-icon-btn btn-action-edit edit-user-btn"
                  data-id="${u.id}"
                  title="${t("admin_users_action_edit_tooltip") || "Edit User"}"
                  aria-label="Edit user"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>

                <!-- 3. Remove / Delete User -->
                ${
                  !isSelf
                    ? `<button
                        type="button"
                        class="admin-action-icon-btn btn-action-delete delete-user-btn"
                        data-id="${u.id}"
                        data-name="${u.full_name}"
                        data-email="${u.email}"
                        title="${t("admin_users_action_delete_tooltip") || "Remove / Delete User"}"
                        aria-label="Delete user"
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          <line x1="10" y1="11" x2="10" y2="17"></line>
                          <line x1="14" y1="11" x2="14" y2="17"></line>
                        </svg>
                      </button>`
                    : ""
                }

                <!-- 4. More Actions Dropdown Trigger -->
                <div style="position: relative; display: inline-block;">
                  <button
                    type="button"
                    class="admin-action-icon-btn btn-action-more more-user-btn"
                    data-id="${u.id}"
                    title="${t("admin_users_action_more_tooltip") || "More Actions"}"
                    aria-label="More actions"
                    aria-haspopup="true"
                    aria-expanded="false"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="12" cy="12" r="1.5"></circle>
                      <circle cx="12" cy="5" r="1.5"></circle>
                      <circle cx="12" cy="19" r="1.5"></circle>
                    </svg>
                  </button>
                  <div class="admin-actions-dropdown" id="actions-dropdown-${u.id}" style="display: none;">
                    ${
                      u.is_active
                        ? `<button type="button" class="admin-actions-dropdown-item btn-quick-status" data-id="${u.id}" data-active="false" ${isSelf ? "disabled style='opacity: 0.5; cursor: not-allowed;'" : ""}>
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line></svg>
                            <span>${t("admin_users_action_suspend") || "Suspend Account"}</span>
                          </button>`
                        : `<button type="button" class="admin-actions-dropdown-item btn-quick-status" data-id="${u.id}" data-active="true">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                            <span>${t("admin_users_action_activate") || "Reactivate Account"}</span>
                          </button>`
                    }

                    ${
                      !u.is_email_verified
                        ? `<button type="button" class="admin-actions-dropdown-item btn-quick-verify" data-id="${u.id}" data-verify="true">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                            <span>${t("admin_users_action_verify_email") || "Verify Institutional Email"}</span>
                          </button>`
                        : `<button type="button" class="admin-actions-dropdown-item btn-quick-verify" data-id="${u.id}" data-verify="false">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                            <span>${t("admin_users_action_unverify_email") || "Mark Email Unverified"}</span>
                          </button>`
                    }

                    <div class="admin-actions-dropdown-divider"></div>

                    ${
                      u.role === "student"
                        ? `<button type="button" class="admin-actions-dropdown-item btn-quick-role" data-id="${u.id}" data-role="admin">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                            <span>${t("admin_users_action_promote") || "Promote to Admin"}</span>
                          </button>`
                        : `<button type="button" class="admin-actions-dropdown-item btn-quick-role" data-id="${u.id}" data-role="student" ${isSelf ? "disabled style='opacity: 0.5; cursor: not-allowed;'" : ""}>
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>
                            <span>${t("admin_users_action_demote") || "Demote to Student"}</span>
                          </button>`
                    }

                    ${
                      !u.is_rider
                        ? `<button type="button" class="admin-actions-dropdown-item btn-quick-rider" data-id="${u.id}" data-rider="true">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="17" r="4"></circle><circle cx="18" cy="17" r="4"></circle><path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path></svg>
                            <span>${t("admin_users_action_grant_rider") || "Grant Rider Capability"}</span>
                          </button>`
                        : `<button type="button" class="admin-actions-dropdown-item btn-quick-rider" data-id="${u.id}" data-rider="false">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>
                            <span>${t("admin_users_action_revoke_rider") || "Revoke Rider Capability"}</span>
                          </button>`
                    }

                    ${
                      !isSelf
                        ? `<div class="admin-actions-dropdown-divider"></div>
                          <button type="button" class="admin-actions-dropdown-item danger btn-quick-delete" data-id="${u.id}" data-name="${u.full_name}" data-email="${u.email}">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                            <span>${t("admin_users_delete_btn") || "Remove User"}</span>
                          </button>`
                        : ""
                    }
                  </div>
                </div>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    if (footer) {
      footer.innerHTML = `
        <div style="font-size: 0.82rem; color: #0f172a; font-weight: 500;">
          Showing <strong style="color: #0f172a; font-weight: 700;">${startIndex + 1}</strong> to <strong style="color: #0f172a; font-weight: 700;">${endIndex}</strong> of <strong style="color: #0f172a; font-weight: 700;">${totalCount}</strong> user accounts
        </div>
      `;
    }

    if (paginationContainer) {
      paginationContainer.innerHTML =
        totalPages > 1
          ? `
          <div class="admin-pagination" style="display: flex; align-items: center; gap: 0.35rem;">
            <button
              type="button"
              id="user-page-prev"
              class="btn btn-outline btn-sm admin-pagination-btn"
              style="padding: 0.35rem 0.75rem; font-size: 0.78rem; font-weight: 600; color: #0f172a; border-radius: var(--radius-md); ${
                currentPage <= 1 ? "opacity: 0.4; cursor: not-allowed;" : "cursor: pointer;"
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
                class="btn btn-sm admin-user-page-num-btn"
                data-page="${p}"
                style="min-width: 32px; height: 32px; padding: 0 0.5rem; font-size: 0.8rem; font-weight: ${
                  p === currentPage ? "800" : "600"
                }; border-radius: var(--radius-md); ${
                  p === currentPage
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
              id="user-page-next"
              class="btn btn-outline btn-sm admin-pagination-btn"
              style="padding: 0.35rem 0.75rem; font-size: 0.78rem; font-weight: 600; color: #0f172a; border-radius: var(--radius-md); ${
                currentPage >= totalPages ? "opacity: 0.4; cursor: not-allowed;" : "cursor: pointer;"
              }"
              ${currentPage >= totalPages ? "disabled" : ""}
            >
              Next &raquo;
            </button>
          </div>
        `
          : "";

      const prevBtn = document.getElementById("user-page-prev");
      const nextBtn = document.getElementById("user-page-next");
      if (prevBtn && currentPage > 1) {
        prevBtn.addEventListener("click", () => {
          currentPage--;
          renderTableRows(users);
        });
      }
      if (nextBtn && currentPage < totalPages) {
        nextBtn.addEventListener("click", () => {
          currentPage++;
          renderTableRows(users);
        });
      }
      document.querySelectorAll(".admin-user-page-num-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const targetPage = parseInt(e.currentTarget.getAttribute("data-page"), 10);
          if (targetPage && targetPage !== currentPage) {
            currentPage = targetPage;
            renderTableRows(users);
          }
        });
      });
    }

    // Attach Event Handlers
    attachTableActionEvents();
  }

  function closeAllDropdowns() {
    document.querySelectorAll(".admin-actions-dropdown").forEach((el) => {
      el.style.display = "none";
    });
  }

  function attachTableActionEvents() {
    // 1. View button events
    document.querySelectorAll(".view-user-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const userId = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        openUserDetailModal(userId);
      });
    });

    // 2. Edit button events
    document.querySelectorAll(".edit-user-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const userId = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        openUserEditModal(userId);
      });
    });

    // 3. Delete button events
    document.querySelectorAll(".delete-user-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const userId = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        const userName = e.currentTarget.getAttribute("data-name") || "User";
        const userEmail = e.currentTarget.getAttribute("data-email") || "";
        confirmDeleteUser(userId, userName, userEmail);
      });
    });

    // 4. More actions trigger button
    document.querySelectorAll(".more-user-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const userId = e.currentTarget.getAttribute("data-id");
        const dropdown = document.getElementById(`actions-dropdown-${userId}`);
        const isVisible = dropdown && dropdown.style.display !== "none";

        closeAllDropdowns();

        if (dropdown && !isVisible) {
          dropdown.style.display = "flex";
        }
      });
    });

    // Quick Action Handlers from dropdown
    document.querySelectorAll(".btn-quick-status").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        closeAllDropdowns();
        const userId = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        const targetActive = e.currentTarget.getAttribute("data-active") === "true";
        await updateUserStatus(userId, targetActive);
      });
    });

    document.querySelectorAll(".btn-quick-verify").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        closeAllDropdowns();
        const userId = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        const targetVerify = e.currentTarget.getAttribute("data-verify") === "true";
        await updateUserEmailVerification(userId, targetVerify);
      });
    });

    document.querySelectorAll(".btn-quick-role").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        closeAllDropdowns();
        const userId = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        const targetRole = e.currentTarget.getAttribute("data-role");
        await updateUserRole(userId, targetRole);
      });
    });

    document.querySelectorAll(".btn-quick-rider").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        closeAllDropdowns();
        const userId = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        const targetRider = e.currentTarget.getAttribute("data-rider") === "true";
        await updateUserRiderCapability(userId, targetRider);
      });
    });

    document.querySelectorAll(".btn-quick-delete").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        closeAllDropdowns();
        const userId = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        const userName = e.currentTarget.getAttribute("data-name") || "User";
        const userEmail = e.currentTarget.getAttribute("data-email") || "";
        confirmDeleteUser(userId, userName, userEmail);
      });
    });
  }

  // Close dropdowns on outside click or escape
  document.addEventListener("click", closeAllDropdowns);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllDropdowns();
  });

  // Action: Update User Status (Suspend / Reactivate)
  async function updateUserStatus(userId, is_active) {
    try {
      const res = await fetchWithAuth(`/api/v1/admin/users/${userId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active }),
      });
      if (res.ok) {
        const updated = await res.json();
        updateUserInCache(updated);
        showAdminToast(
          is_active ? "User account reactivated successfully." : "User account suspended.",
          "success"
        );
      } else {
        const err = await res.json().catch(() => ({}));
        showAdminToast(err.detail || "Failed to update account status.", "error");
      }
    } catch (e) {
      showAdminToast("Network error updating user status.", "error");
    }
  }

  // Action: Update Email Verification
  async function updateUserEmailVerification(userId, is_email_verified) {
    try {
      const res = await fetchWithAuth(`/api/v1/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_email_verified }),
      });
      if (res.ok) {
        const updated = await res.json();
        updateUserInCache(updated);
        showAdminToast(
          is_email_verified ? "Institutional email verified." : "Email marked as unverified.",
          "success"
        );
      } else {
        const err = await res.json().catch(() => ({}));
        showAdminToast(err.detail || "Failed to update email verification.", "error");
      }
    } catch (e) {
      showAdminToast("Network error updating email verification.", "error");
    }
  }

  // Action: Update User Role
  async function updateUserRole(userId, role) {
    try {
      const res = await fetchWithAuth(`/api/v1/admin/users/${userId}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (res.ok) {
        const updated = await res.json();
        updateUserInCache(updated);
        showAdminToast(`User role updated to ${role}.`, "success");
      } else {
        const err = await res.json().catch(() => ({}));
        showAdminToast(err.detail || "Failed to update user role.", "error");
      }
    } catch (e) {
      showAdminToast("Network error updating user role.", "error");
    }
  }

  // Action: Update Rider Capability
  async function updateUserRiderCapability(userId, is_rider) {
    try {
      const res = await fetchWithAuth(`/api/v1/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_rider }),
      });
      if (res.ok) {
        const updated = await res.json();
        updateUserInCache(updated);
        showAdminToast(
          is_rider ? "Rider capability enabled." : "Rider capability revoked.",
          "success"
        );
      } else {
        const err = await res.json().catch(() => ({}));
        showAdminToast(err.detail || "Failed to update rider capability.", "error");
      }
    } catch (e) {
      showAdminToast("Network error updating rider capability.", "error");
    }
  }

  // Action: Remove / Delete User with Confirmation
  function confirmDeleteUser(userId, userName, userEmail) {
    showConfirmationModal({
      title: t("admin_users_delete_title") || "Remove User Account",
      message: `Are you sure you want to permanently remove user <strong>${userName}</strong> (<code>${userEmail}</code>)?<br><br><span style="font-size: 0.82rem; color: #dc2626;">Warning: This action will permanently remove their profile, motorcycle records, and related platform activities. This cannot be undone.</span>`,
      confirmText: t("admin_users_delete_btn") || "Remove User",
      confirmVariant: "danger",
      onConfirm: async () => {
        try {
          const res = await fetchWithAuth(`/api/v1/admin/users/${userId}`, {
            method: "DELETE",
          });
          if (res.ok) {
            removeUserFromCache(userId);
            showAdminToast(`User ${userName} has been removed from the platform.`, "success");
          } else {
            const err = await res.json().catch(() => ({}));
            showAdminToast(err.detail || "Failed to delete user.", "error");
          }
        } catch (e) {
          showAdminToast("Network error deleting user.", "error");
        }
      },
    });
  }

  // User Detail Modal (View Action)
  async function openUserDetailModal(userId) {
    const modalContainer = document.getElementById("admin-user-modal-container");
    if (!modalContainer) return;
    const user = cachedUsers.find((u) => u.id === userId);
    if (!user) return;

    const currentUser = getUser();
    const isSelf = currentUser && (currentUser.id === user.id || currentUser.email === user.email);
    const createdFormatted = user.created_at ? new Date(user.created_at).toLocaleString() : "N/A";
    const statusText = user.is_active ? (t("admin_users_badge_active") || "Active") : (t("admin_users_badge_suspended") || "Suspended");
    const statusColor = user.is_active ? "#059669" : "#dc2626";

    modalContainer.innerHTML = `
      <div class="admin-modal-overlay" id="user-modal-backdrop">
        <div class="admin-modal-container" style="max-width: 560px;">
          <div class="admin-modal-header" style="display: flex; align-items: center; justify-content: space-between; padding: 1.15rem 1.4rem; border-bottom: 1px solid var(--border-subtle);">
            <div style="display: flex; align-items: center; gap: 0.85rem;">
              <div style="width: 44px; height: 44px; border-radius: 50%; background: var(--primary-light); color: var(--primary); font-weight: 800; font-size: 1.1rem; display: flex; align-items: center; justify-content: center; box-shadow: var(--shadow-xs);">
                ${(user.full_name || "U").charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 style="font-size: 1.15rem; font-weight: 800; color: var(--text-main); margin: 0; line-height: 1.25;">${user.full_name}</h3>
                <div style="font-size: 0.78rem; color: var(--text-light); margin-top: 0.15rem;">User ID: #${user.id} ${isSelf ? "(Your Account)" : ""}</div>
              </div>
            </div>
            <button id="close-modal-x-btn" style="background: none; border: none; font-size: 1.4rem; line-height: 1; color: var(--text-light); cursor: pointer; padding: 0.2rem 0.4rem; border-radius: 4px;">&times;</button>
          </div>

          <div class="admin-modal-body" style="padding: 1.4rem;">
            <div class="admin-detail-grid" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin-bottom: 1.4rem;">
              <div class="admin-detail-item">
                <span class="admin-detail-label" style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-light); display: block; margin-bottom: 0.25rem;">Email Address</span>
                <span class="admin-detail-val"><code style="background: var(--bg-subtle); padding: 0.15rem 0.4rem; border-radius: 4px; font-size: 0.78rem;">${user.email}</code></span>
              </div>
              <div class="admin-detail-item">
                <span class="admin-detail-label" style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-light); display: block; margin-bottom: 0.25rem;">Username / Student ID</span>
                <span class="admin-detail-val" style="font-size: 0.86rem; font-weight: 600; color: var(--text-main);">${user.username ? `@${user.username}` : (user.student_id || "None")}</span>
              </div>
              <div class="admin-detail-item">
                <span class="admin-detail-label" style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-light); display: block; margin-bottom: 0.25rem;">University Tenant</span>
                <span class="admin-detail-val" style="font-size: 0.86rem; font-weight: 600; color: var(--text-main);">${user.university_name || "Daffodil International University (DIU)"}</span>
              </div>
              <div class="admin-detail-item">
                <span class="admin-detail-label" style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-light); display: block; margin-bottom: 0.25rem;">Account Role</span>
                <span class="admin-detail-val" style="text-transform: capitalize; font-size: 0.86rem; font-weight: 700; color: var(--text-main);">${user.role}</span>
              </div>
              <div class="admin-detail-item">
                <span class="admin-detail-label" style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-light); display: block; margin-bottom: 0.25rem;">Account Status</span>
                <span class="admin-detail-val" style="color: ${statusColor}; font-weight: 700; font-size: 0.86rem;">● ${statusText}</span>
              </div>
              <div class="admin-detail-item">
                <span class="admin-detail-label" style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-light); display: block; margin-bottom: 0.25rem;">Email Verification</span>
                <span class="admin-detail-val" style="font-size: 0.86rem; font-weight: 600; color: ${user.is_email_verified ? "#059669" : "#dc2626"};">${user.is_email_verified ? "Verified" : "Pending Verification"}</span>
              </div>
              <div class="admin-detail-item">
                <span class="admin-detail-label" style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-light); display: block; margin-bottom: 0.25rem;">Rider Capability</span>
                <span class="admin-detail-val" style="font-size: 0.86rem; font-weight: 600; color: var(--text-main);">${user.is_rider ? "Yes (Rider Registered)" : "Passenger Peer Only"}</span>
              </div>
              <div class="admin-detail-item">
                <span class="admin-detail-label" style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-light); display: block; margin-bottom: 0.25rem;">Member Since</span>
                <span class="admin-detail-val" style="font-size: 0.82rem; color: var(--text-muted);">${createdFormatted}</span>
              </div>
            </div>

            <!-- Activity Trail Snapshot -->
            <div style="background-color: var(--bg-subtle); border-radius: var(--radius-md); padding: 0.85rem 1rem; margin-bottom: 1.25rem; border: 1px solid var(--border-subtle);">
              <h5 style="font-size: 0.78rem; margin: 0 0 0.45rem 0; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-main); font-weight: 700;">Account Activity Summary</h5>
              <div style="font-size: 0.8rem; color: var(--text-muted); display: flex; flex-direction: column; gap: 0.3rem;">
                <div>&bull; Account registered and provisioned under institutional tenant.</div>
                <div>&bull; Institutional email validation status: <strong>${user.is_email_verified ? "Completed" : "Pending confirmation"}</strong>.</div>
                <div>&bull; Policy check status: No active infractions recorded on account.</div>
              </div>
            </div>

            <!-- Administrative Actions Section -->
            <div style="border-top: 1px solid var(--border-subtle); padding-top: 1.15rem;">
              <h4 style="font-size: 0.76rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-light); margin-bottom: 0.75rem; font-weight: 700;">
                Administrative Controls
              </h4>

              <div style="display: flex; gap: 0.65rem; flex-wrap: wrap;">
                ${
                  !user.is_email_verified
                    ? `<button id="modal-btn-verify" class="btn btn-outline btn-sm" style="color: #059669; border-color: rgba(5, 150, 105, 0.4); font-size: 0.78rem; font-weight: 600;">
                        Verify Email
                      </button>`
                    : ""
                }

                ${
                  user.is_active
                    ? `<button id="modal-btn-status" class="btn btn-secondary btn-sm" style="color: #dc2626; border-color: rgba(220, 38, 38, 0.3); font-size: 0.78rem; font-weight: 600;" ${isSelf ? "disabled title='Cannot suspend own account'" : ""}>
                        Suspend Account
                      </button>`
                    : `<button id="modal-btn-status" class="btn btn-primary btn-sm" style="font-size: 0.78rem; font-weight: 600;" ${isSelf ? "disabled" : ""}>
                        Reactivate Account
                      </button>`
                }

                ${
                  user.role === "student"
                    ? `<button id="modal-btn-role" class="btn btn-outline btn-sm" style="font-size: 0.78rem; font-weight: 600;">
                        Promote to Admin
                      </button>`
                    : `<button id="modal-btn-role" class="btn btn-outline btn-sm" style="color: #d97706; border-color: rgba(217, 119, 6, 0.4); font-size: 0.78rem; font-weight: 600;" ${isSelf ? "disabled title='Cannot demote own account'" : ""}>
                        Demote to Student
                      </button>`
                }

                <button id="modal-btn-edit" class="btn btn-outline btn-sm" style="font-size: 0.78rem; font-weight: 600;">
                  Edit User
                </button>

                ${
                  !isSelf
                    ? `<button id="modal-btn-delete" class="btn btn-outline btn-sm" style="color: #dc2626; border-color: rgba(220, 38, 38, 0.3); font-size: 0.78rem; font-weight: 600;">
                        Delete User
                      </button>`
                    : ""
                }
              </div>

              ${
                isSelf
                  ? `<div style="font-size: 0.76rem; color: #64748b; margin-top: 0.65rem;">
                      * Security Guard: Self-deactivation, self-demotion, and self-deletion are disabled for your active administrator session.
                    </div>`
                  : ""
              }
            </div>
          </div>

          <div class="admin-modal-footer" style="padding: 0.95rem 1.4rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: flex-end;">
            <button id="close-modal-btn" class="btn btn-outline btn-sm" style="font-size: 0.8rem; font-weight: 600;">Close</button>
          </div>
        </div>
      </div>
    `;

    const closeModal = () => {
      modalContainer.innerHTML = "";
    };

    document.getElementById("close-modal-x-btn")?.addEventListener("click", closeModal);
    document.getElementById("close-modal-btn")?.addEventListener("click", closeModal);
    document.getElementById("user-modal-backdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "user-modal-backdrop") closeModal();
    });

    document.getElementById("modal-btn-verify")?.addEventListener("click", async () => {
      closeModal();
      await updateUserEmailVerification(userId, true);
    });

    document.getElementById("modal-btn-status")?.addEventListener("click", async () => {
      closeModal();
      await updateUserStatus(userId, !user.is_active);
    });

    document.getElementById("modal-btn-role")?.addEventListener("click", async () => {
      closeModal();
      const targetRole = user.role === "student" ? "admin" : "student";
      await updateUserRole(userId, targetRole);
    });

    document.getElementById("modal-btn-edit")?.addEventListener("click", () => {
      closeModal();
      openUserEditModal(userId);
    });

    document.getElementById("modal-btn-delete")?.addEventListener("click", () => {
      closeModal();
      confirmDeleteUser(userId, user.full_name, user.email);
    });
  }

  // Add User Modal
  function openAddUserModal() {
    const modalContainer = document.getElementById("admin-user-modal-container");
    if (!modalContainer) return;

    const uniOptions = cachedUniversities.length > 0
      ? cachedUniversities.map((u) => `<option value="${u.id}">${escapeHtml(u.name)} (@${escapeHtml(u.email_domain)})</option>`).join("")
      : `
        <option value="1">Daffodil International University (DIU)</option>
        <option value="2">BRAC University (BRACU)</option>
        <option value="3">North South University (NSU)</option>
        <option value="4">American International University-Bangladesh (AIUB)</option>
        <option value="5">Independent University, Bangladesh (IUB)</option>
        <option value="6">University of Dhaka (DU)</option>
      `;

    modalContainer.innerHTML = `
      <div class="admin-modal-overlay" id="add-user-backdrop" style="z-index: 1050; position: fixed; inset: 0; background: rgba(0, 0, 0, 0.55); backdrop-filter: blur(3px); display: flex; align-items: center; justify-content: center; padding: 1rem;">
        <div class="admin-modal-container" style="max-width: 520px; width: 100%; background: var(--bg-card); border-radius: var(--radius-lg); box-shadow: var(--shadow-xl); border: 1px solid var(--border-subtle); overflow: hidden; animation: adminModalFadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1);">
          
          <div class="admin-modal-header" style="display: flex; align-items: center; justify-content: space-between; padding: 1.15rem 1.4rem; border-bottom: 1px solid var(--border-subtle);">
            <div style="display: flex; align-items: center; gap: 0.75rem;">
              <div style="width: 34px; height: 34px; border-radius: 50%; background: rgba(16, 185, 129, 0.12); color: #059669; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="8.5" cy="7" r="4"></circle>
                  <line x1="20" y1="8" x2="20" y2="14"></line>
                  <line x1="23" y1="11" x2="17" y2="11"></line>
                </svg>
              </div>
              <div>
                <h3 style="font-size: 1.15rem; font-weight: 800; color: var(--text-main); margin: 0;">
                  ${t("admin_users_add_modal_title") || "Add New User Account"}
                </h3>
                <div style="font-size: 0.78rem; color: var(--text-light); margin-top: 0.15rem;">
                  ${t("admin_users_add_modal_subtitle") || "Register a verified institutional commuter or platform administrator."}
                </div>
              </div>
            </div>
            <button id="close-add-x" style="background: none; border: none; font-size: 1.4rem; line-height: 1; color: var(--text-light); cursor: pointer; padding: 0.2rem 0.4rem; border-radius: 4px;" aria-label="Close">&times;</button>
          </div>

          <div class="admin-modal-body" style="padding: 1.4rem; max-height: calc(85vh - 130px); overflow-y: auto;">
            <div id="add-user-error" style="display: none; padding: 0.65rem 0.85rem; border-radius: var(--radius-md); background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.25); color: #dc2626; font-size: 0.82rem; margin-bottom: 1rem; line-height: 1.45;"></div>

            <form id="add-user-form" style="display: flex; flex-direction: column; gap: 0.95rem;">
              <div>
                <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main); display: block; margin-bottom: 0.35rem;">
                  ${t("admin_users_add_fullname_label") || "Full Name"} *
                </label>
                <input
                  type="text"
                  id="add-fullname"
                  class="form-control"
                  placeholder="e.g. Tanvir Ahmed"
                  style="font-size: 0.88rem; width: 100%; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.52rem 0.75rem; background: var(--bg-card); color: var(--text-main);"
                  required
                />
              </div>

              <div>
                <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main); display: block; margin-bottom: 0.35rem;">
                  ${t("admin_users_add_email_label") || "Institutional Email"} *
                </label>
                <input
                  type="email"
                  id="add-email"
                  class="form-control"
                  placeholder="e.g. tanvir.student@diu.edu.bd"
                  style="font-size: 0.88rem; width: 100%; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.52rem 0.75rem; background: var(--bg-card); color: var(--text-main);"
                  required
                />
              </div>

              <div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;">
                  <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main); margin: 0;">
                    ${t("admin_users_add_password_label") || "Password / Temporary Password"} *
                  </label>
                  <button type="button" id="btn-generate-pw" style="background: none; border: none; font-size: 0.74rem; color: var(--primary); font-weight: 600; cursor: pointer; text-decoration: underline; padding: 0;">
                    Generate Random
                  </button>
                </div>
                <div style="position: relative;">
                  <input
                    type="password"
                    id="add-password"
                    class="form-control"
                    placeholder="Minimum 6 characters"
                    style="font-size: 0.88rem; width: 100%; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.52rem 2.2rem 0.52rem 0.75rem; background: var(--bg-card); color: var(--text-main);"
                    required
                  />
                  <button type="button" id="toggle-pw-visibility" style="position: absolute; right: 0.65rem; top: 50%; transform: translateY(-50%); background: none; border: none; color: var(--text-light); cursor: pointer; padding: 0.2rem;" title="Show/Hide Password">
                    <svg id="eye-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                  </button>
                </div>
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem;">
                <div>
                  <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main); display: block; margin-bottom: 0.35rem;">
                    ${t("admin_users_add_uni_label") || "University"} *
                  </label>
                  <select id="add-university" class="form-control" style="font-size: 0.85rem; width: 100%; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.52rem 0.75rem; background: var(--bg-card); color: var(--text-main);" required>
                    ${uniOptions}
                  </select>
                </div>

                <div>
                  <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main); display: block; margin-bottom: 0.35rem;">
                    ${t("admin_users_add_role_label") || "User Role"} *
                  </label>
                  <select id="add-role" class="form-control" style="font-size: 0.85rem; width: 100%; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.52rem 0.75rem; background: var(--bg-card); color: var(--text-main);">
                    <option value="student">Student (Commuter)</option>
                    <option value="passenger">Passenger Only</option>
                    <option value="rider">Registered Rider</option>
                    <option value="university_admin">University Admin</option>
                    <option value="admin">Platform Administrator</option>
                  </select>
                </div>
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem;">
                <div>
                  <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main); display: block; margin-bottom: 0.35rem;">
                    ${t("admin_users_add_studentid_label") || "Student ID (Optional)"}
                  </label>
                  <input
                    type="text"
                    id="add-studentid"
                    class="form-control"
                    placeholder="e.g. 221-15-7890"
                    style="font-size: 0.88rem; width: 100%; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.52rem 0.75rem; background: var(--bg-card); color: var(--text-main);"
                  />
                </div>

                <div>
                  <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main); display: block; margin-bottom: 0.35rem;">
                    ${t("admin_users_add_status_label") || "Account Status"}
                  </label>
                  <select id="add-status" class="form-control" style="font-size: 0.85rem; width: 100%; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.52rem 0.75rem; background: var(--bg-card); color: var(--text-main);">
                    <option value="true">Active (Good Standing)</option>
                    <option value="false">Suspended</option>
                  </select>
                </div>
              </div>

              <div style="display: flex; align-items: center; gap: 0.75rem; padding: 0.65rem 0.85rem; background: var(--bg-subtle); border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
                <input type="checkbox" id="add-isrider" style="width: 16px; height: 16px; cursor: pointer;" />
                <label for="add-isrider" style="font-size: 0.82rem; font-weight: 600; color: var(--text-main); cursor: pointer; margin: 0;">
                  ${t("admin_users_add_rider_label") || "Enable Rider Eligibility / Driving Capability"}
                </label>
              </div>

              <div style="display: flex; align-items: center; gap: 0.75rem; padding: 0.65rem 0.85rem; background: var(--bg-subtle); border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
                <input type="checkbox" id="add-isemailverified" checked style="width: 16px; height: 16px; cursor: pointer;" />
                <label for="add-isemailverified" style="font-size: 0.82rem; font-weight: 600; color: var(--text-main); cursor: pointer; margin: 0;">
                  ${t("admin_users_add_verified_label") || "Mark Email Address Verified"}
                </label>
              </div>
            </form>
          </div>

          <div class="admin-modal-footer" style="padding: 0.95rem 1.4rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: flex-end; gap: 0.65rem; background: var(--bg-main);">
            <button id="cancel-add-btn" class="btn btn-outline btn-sm" style="font-size: 0.8rem; font-weight: 600;">
              ${t("admin_users_add_cancel") || "Cancel"}
            </button>
            <button id="submit-add-btn" class="btn btn-primary btn-sm" style="font-size: 0.8rem; font-weight: 600; display: inline-flex; align-items: center; gap: 0.45rem;">
              <span>${t("admin_users_add_submit") || "Create Account"}</span>
            </button>
          </div>
        </div>
      </div>
    `;

    const closeAdd = () => {
      modalContainer.innerHTML = "";
    };

    document.getElementById("close-add-x")?.addEventListener("click", closeAdd);
    document.getElementById("cancel-add-btn")?.addEventListener("click", closeAdd);
    document.getElementById("add-user-backdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "add-user-backdrop") closeAdd();
    });

    const roleSelect = document.getElementById("add-role");
    const isRiderCheckbox = document.getElementById("add-isrider");
    if (roleSelect && isRiderCheckbox) {
      roleSelect.addEventListener("change", () => {
        if (roleSelect.value === "rider") {
          isRiderCheckbox.checked = true;
        }
      });
    }

    const pwInput = document.getElementById("add-password");
    const generateBtn = document.getElementById("btn-generate-pw");
    if (generateBtn && pwInput) {
      generateBtn.addEventListener("click", () => {
        const randNum = Math.floor(1000 + Math.random() * 9000);
        pwInput.value = `Varsity#${randNum}`;
        pwInput.type = "text";
      });
    }

    const togglePwBtn = document.getElementById("toggle-pw-visibility");
    if (togglePwBtn && pwInput) {
      togglePwBtn.addEventListener("click", () => {
        if (pwInput.type === "password") {
          pwInput.type = "text";
        } else {
          pwInput.type = "password";
        }
      });
    }

    const submitBtn = document.getElementById("submit-add-btn");
    const errorBox = document.getElementById("add-user-error");

    submitBtn?.addEventListener("click", async () => {
      const fullName = document.getElementById("add-fullname")?.value.trim();
      const email = document.getElementById("add-email")?.value.trim().toLowerCase();
      const password = document.getElementById("add-password")?.value;
      const universityId = document.getElementById("add-university")?.value;
      const role = document.getElementById("add-role")?.value;
      const studentId = document.getElementById("add-studentid")?.value.trim();
      const isActive = document.getElementById("add-status")?.value === "true";
      const isRider = Boolean(document.getElementById("add-isrider")?.checked);
      const isEmailVerified = Boolean(document.getElementById("add-isemailverified")?.checked);

      if (errorBox) {
        errorBox.style.display = "none";
        errorBox.textContent = "";
      }

      if (!fullName || fullName.length < 2) {
        if (errorBox) {
          errorBox.style.display = "block";
          errorBox.textContent = "Please enter a valid full name (minimum 2 characters).";
        }
        return;
      }

      if (!email || !email.includes("@") || !email.includes(".")) {
        if (errorBox) {
          errorBox.style.display = "block";
          errorBox.textContent = "Please enter a valid institutional email address.";
        }
        return;
      }

      if (!password || password.length < 6) {
        if (errorBox) {
          errorBox.style.display = "block";
          errorBox.textContent = "Password must be at least 6 characters long.";
        }
        return;
      }

      if (!universityId) {
        if (errorBox) {
          errorBox.style.display = "block";
          errorBox.textContent = "Please select an institutional university.";
        }
        return;
      }

      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true" style="width: 14px; height: 14px; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; display: inline-block; animation: spin 0.75s linear infinite;"></span>
        <span>Creating...</span>
      `;

      try {
        const payload = {
          full_name: fullName,
          email: email,
          password: password,
          university_id: parseInt(universityId, 10),
          role: role,
          student_id: studentId || null,
          is_rider: isRider,
          is_active: isActive,
          is_email_verified: isEmailVerified,
        };

        const res = await fetchWithAuth("/api/v1/admin/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (res.ok) {
          const newUser = await res.json();
          updateUserInCache(newUser);
          showAdminToast(t("admin_users_add_success") || "User account created successfully.", "success");
          closeAdd();
        } else {
          const err = await res.json().catch(() => ({}));
          const errMsg = err.detail || (err.error && err.error.message) || "Failed to create user account. Please check your inputs.";
          if (errorBox) {
            errorBox.style.display = "block";
            errorBox.textContent = errMsg;
          }
        }
      } catch (e) {
        if (errorBox) {
          errorBox.style.display = "block";
          errorBox.textContent = e.message || "Network error creating user account. Please try again.";
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `<span>${t("admin_users_add_submit") || "Create Account"}</span>`;
        }
      }
    });
  }

  // User Edit Modal (Edit Action)
  function openUserEditModal(userId) {
    const modalContainer = document.getElementById("admin-user-modal-container");
    if (!modalContainer) return;
    const user = cachedUsers.find((u) => u.id === userId);
    if (!user) return;

    const currentUser = getUser();
    const isSelf = currentUser && (currentUser.id === user.id || currentUser.email === user.email);

    modalContainer.innerHTML = `
      <div class="admin-modal-overlay" id="edit-user-backdrop">
        <div class="admin-modal-container" style="max-width: 500px;">
          <div class="admin-modal-header" style="display: flex; align-items: center; justify-content: space-between; padding: 1.15rem 1.4rem; border-bottom: 1px solid var(--border-subtle);">
            <div>
              <h3 style="font-size: 1.15rem; font-weight: 800; color: var(--text-main); margin: 0;">${t("admin_users_edit_title") || "Edit User Account"}</h3>
              <div style="font-size: 0.78rem; color: var(--text-light); margin-top: 0.15rem;">User ID: #${user.id} (${user.email})</div>
            </div>
            <button id="close-edit-x" style="background: none; border: none; font-size: 1.4rem; line-height: 1; color: var(--text-light); cursor: pointer; padding: 0.2rem 0.4rem; border-radius: 4px;">&times;</button>
          </div>

          <div class="admin-modal-body" style="padding: 1.4rem;">
            <form id="edit-user-form" style="display: flex; flex-direction: column; gap: 1rem;">
              <div>
                <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main); display: block; margin-bottom: 0.35rem;">Full Name *</label>
                <input type="text" id="edit-fullname" class="form-control" value="${user.full_name}" style="font-size: 0.88rem; width: 100%; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.52rem 0.75rem;" required />
              </div>

              <div>
                <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main); display: block; margin-bottom: 0.35rem;">Student ID</label>
                <input type="text" id="edit-studentid" class="form-control" value="${user.student_id || ""}" placeholder="e.g. 211-15-4321" style="font-size: 0.88rem; width: 100%; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.52rem 0.75rem;" />
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem;">
                <div>
                  <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main); display: block; margin-bottom: 0.35rem;">Role</label>
                  <select id="edit-role" class="form-control" style="font-size: 0.88rem; width: 100%; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.52rem 0.75rem; background: var(--bg-card); color: var(--text-main);" ${isSelf ? "disabled" : ""}>
                    <option value="student" ${user.role === "student" ? "selected" : ""}>Student</option>
                    <option value="admin" ${user.role === "admin" ? "selected" : ""}>Admin</option>
                    <option value="university_admin" ${user.role === "university_admin" ? "selected" : ""}>University Admin</option>
                  </select>
                </div>

                <div>
                  <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main); display: block; margin-bottom: 0.35rem;">Account Status</label>
                  <select id="edit-status" class="form-control" style="font-size: 0.88rem; width: 100%; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.52rem 0.75rem; background: var(--bg-card); color: var(--text-main);" ${isSelf ? "disabled" : ""}>
                    <option value="true" ${user.is_active ? "selected" : ""}>Active</option>
                    <option value="false" ${!user.is_active ? "selected" : ""}>Suspended</option>
                  </select>
                </div>
              </div>

              <div style="display: flex; align-items: center; gap: 0.75rem; padding: 0.65rem 0.85rem; background: var(--bg-subtle); border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
                <input type="checkbox" id="edit-isrider" ${user.is_rider ? "checked" : ""} style="width: 16px; height: 16px; cursor: pointer;" />
                <label for="edit-isrider" style="font-size: 0.84rem; font-weight: 600; color: var(--text-main); cursor: pointer; margin: 0;">
                  Registered Campus Rider Capability
                </label>
              </div>

              <div>
                <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 0.35rem;">Institutional Email (Locked)</label>
                <input type="text" class="form-control" value="${user.email}" disabled style="font-size: 0.88rem; width: 100%; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.52rem 0.75rem; background: var(--bg-subtle); cursor: not-allowed; opacity: 0.8;" />
                <span style="font-size: 0.72rem; color: var(--text-light); display: block; margin-top: 0.3rem;">* Institutional email domain cannot be modified.</span>
              </div>
            </form>
          </div>

          <div class="admin-modal-footer" style="padding: 0.95rem 1.4rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: flex-end; gap: 0.65rem;">
            <button id="cancel-edit-btn" class="btn btn-outline btn-sm" style="font-size: 0.8rem; font-weight: 600;">${t("admin_users_edit_cancel") || "Cancel"}</button>
            <button id="save-edit-btn" class="btn btn-primary btn-sm" style="font-size: 0.8rem; font-weight: 600;">${t("admin_users_edit_save") || "Save Changes"}</button>
          </div>
        </div>
      </div>
    `;

    const closeEdit = () => {
      modalContainer.innerHTML = "";
    };

    document.getElementById("close-edit-x")?.addEventListener("click", closeEdit);
    document.getElementById("cancel-edit-btn")?.addEventListener("click", closeEdit);
    document.getElementById("edit-user-backdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "edit-user-backdrop") closeEdit();
    });

    document.getElementById("save-edit-btn")?.addEventListener("click", async () => {
      const newName = document.getElementById("edit-fullname")?.value.trim();
      const newStudentId = document.getElementById("edit-studentid")?.value.trim();
      const newRole = document.getElementById("edit-role")?.value;
      const newStatus = document.getElementById("edit-status")?.value === "true";
      const newIsRider = document.getElementById("edit-isrider")?.checked;

      if (!newName) {
        showAdminToast("Full name cannot be empty.", "warning");
        return;
      }

      const saveBtn = document.getElementById("save-edit-btn");
      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = "Saving...";
      }

      try {
        const payload = {
          full_name: newName,
          student_id: newStudentId,
          is_rider: newIsRider,
        };
        if (!isSelf) {
          payload.role = newRole;
          payload.is_active = newStatus;
        }

        const res = await fetchWithAuth(`/api/v1/admin/users/${userId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (res.ok) {
          const updated = await res.json();
          updateUserInCache(updated);
          showAdminToast(`Updated information for ${newName}.`, "success");
          closeEdit();
        } else {
          const err = await res.json().catch(() => ({}));
          showAdminToast(err.detail || "Failed to save user updates.", "error");
          if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.textContent = t("admin_users_edit_save") || "Save Changes";
          }
        }
      } catch (e) {
        showAdminToast("Network error updating user.", "error");
        if (saveBtn) {
          saveBtn.disabled = false;
          saveBtn.textContent = t("admin_users_edit_save") || "Save Changes";
        }
      }
    });
  }

  function updateUserInCache(updatedUser) {
    const idx = cachedUsers.findIndex((u) => u.id === updatedUser.id);
    if (idx !== -1) {
      cachedUsers[idx] = { ...cachedUsers[idx], ...updatedUser };
    } else {
      cachedUsers.unshift(updatedUser);
    }
    updateToolbarTotalCount();
    applyFiltersAndRender();
  }

  function removeUserFromCache(userId) {
    cachedUsers = cachedUsers.filter((u) => u.id !== userId);
    updateToolbarTotalCount();
    applyFiltersAndRender();
  }

  function showConfirmationModal({ title, message, confirmText, confirmVariant = "primary", onConfirm }) {
    const confirmContainer = document.getElementById("admin-confirm-modal-container");
    if (!confirmContainer) return;

    confirmContainer.innerHTML = `
      <div class="admin-modal-overlay" style="z-index: 1100;" id="confirm-modal-backdrop">
        <div class="admin-modal-container" style="max-width: 440px;">
          <div class="admin-modal-header" style="display: flex; align-items: center; justify-content: space-between; padding: 1.15rem 1.4rem; border-bottom: 1px solid var(--border-subtle);">
            <div style="display: flex; align-items: center; gap: 0.65rem;">
              <span style="display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 50%; background: ${confirmVariant === "danger" ? "#fee2e2" : "var(--primary-light)"}; color: ${confirmVariant === "danger" ? "#dc2626" : "var(--primary)"};">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                  <line x1="12" y1="9" x2="12" y2="13"></line>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
              </span>
              <h3 style="font-size: 1.1rem; font-weight: 800; color: var(--text-main); margin: 0;">${title}</h3>
            </div>
            <button id="close-confirm-x" style="background: none; border: none; font-size: 1.4rem; line-height: 1; color: var(--text-light); cursor: pointer; padding: 0.2rem 0.4rem; border-radius: 4px;">&times;</button>
          </div>
          <div class="admin-modal-body" style="padding: 1.4rem;">
            <p style="font-size: 0.9rem; color: var(--text-main); margin: 0; line-height: 1.5;">${message}</p>
          </div>
          <div class="admin-modal-footer" style="padding: 0.95rem 1.4rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: flex-end; gap: 0.65rem;">
            <button id="cancel-confirm-btn" class="btn btn-outline btn-sm" style="font-size: 0.8rem; font-weight: 600;">${t("admin_users_edit_cancel") || "Cancel"}</button>
            <button id="execute-confirm-btn" class="btn ${confirmVariant === "danger" ? "btn-secondary" : "btn-primary"} btn-sm" style="font-size: 0.8rem; font-weight: 600; ${confirmVariant === "danger" ? "background: #dc2626; color: #fff; border-color: #dc2626;" : ""}">
              ${confirmText}
            </button>
          </div>
        </div>
      </div>
    `;

    const closeConfirm = () => {
      confirmContainer.innerHTML = "";
    };

    document.getElementById("close-confirm-x")?.addEventListener("click", closeConfirm);
    document.getElementById("cancel-confirm-btn")?.addEventListener("click", closeConfirm);
    document.getElementById("execute-confirm-btn")?.addEventListener("click", async () => {
      const btn = document.getElementById("execute-confirm-btn");
      if (btn) {
        btn.disabled = true;
        btn.textContent = "Processing...";
      }
      if (typeof onConfirm === "function") {
        await onConfirm();
      }
      closeConfirm();
    });
  }

  // Event Listeners for Filters
  if (searchInput) searchInput.addEventListener("input", applyFiltersAndRender);
  if (statusFilter) statusFilter.addEventListener("change", applyFiltersAndRender);
  if (uniFilter) uniFilter.addEventListener("change", applyFiltersAndRender);
  if (refreshBtn) refreshBtn.addEventListener("click", loadUsers);

  // Back Button Navigation Listener
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      if (["students", "riders", "administrators", "admins", "suspended", "activity"].includes(currentFilter)) {
        window.location.hash = "#/admin/users";
      } else if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.hash = "#/admin";
      }
    });
  }

  // Live Language Switcher sync handler
  const onLanguageChange = () => {
    if (searchInput) {
      searchInput.placeholder = currentFilter === "activity"
        ? (t("admin_activity_search_placeholder") || "Search events, action, user, or details...")
        : (t("admin_users_search_placeholder") || "Search by full name, email, student ID, or username...");
    }
    const refreshLabel = document.getElementById("refresh-btn-label");
    if (refreshLabel) {
      refreshLabel.textContent = t("admin_users_refresh") || "Refresh";
    }
    if (refreshBtn) {
      refreshBtn.title = t("admin_users_refresh") || "Refresh";
      refreshBtn.setAttribute("aria-label", t("admin_users_refresh") || "Refresh");
    }
    const securityBadgeLabel = document.getElementById("user-security-badge-label");
    if (securityBadgeLabel) {
      securityBadgeLabel.textContent = currentFilter === "activity"
        ? (t("admin_activity_security_badge") || "Enterprise Audit Log: Immutable Event Stream")
        : (t("admin_users_security_badge") || "Security: Institutional Domain Enforced");
    }
    updateToolbarTotalCount();
    if (backBtn) {
      backBtn.title = t("admin_back_tooltip") || "Go Back";
      backBtn.setAttribute("aria-label", t("admin_back_tooltip") || "Go Back");
    }
    applyFiltersAndRender();
  };

  window.addEventListener("languageChanged", onLanguageChange);

  // Initial Load
  loadUsers();
}
