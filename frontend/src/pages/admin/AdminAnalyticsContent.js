import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { fetchWithAuth } from "../../utils/auth.js";
import { showAdminToast } from "../../utils/adminToast.js";
import {
  renderPageHeader,
  renderFilterBar,
  renderEmptyState,
} from "../../components/AdminUI.js";

/**
 * Enterprise Reports & Analytics View
 */
export function renderAdminAnalyticsPage(subpage = "overview") {
  const activeSidebarTab =
    subpage === "users"
      ? "ana-users"
      : subpage === "rides"
      ? "ana-rides"
      : subpage === "universities"
      ? "ana-unis"
      : "ana-overview";

  const title =
    subpage === "users"
      ? "Student User Demographics Report"
      : subpage === "rides"
      ? "Corridor Transit & Mobility Reports"
      : subpage === "universities"
      ? "University Institutional Adoption"
      : "Mobility Analytics & Reports";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Real-time commuter transit velocity, institutional adoption metrics, and corridor analytics.",
    breadcrumbs: [
      { label: "Reports", href: "#/admin/analytics" },
      { label: title },
    ],
    actionBtnHtml: `
      <div style="display:flex; gap:0.5rem; align-items:center;">
        <select id="export-type-select" class="form-control" style="font-size:0.85rem; padding:0.35rem 0.6rem;">
          <option value="rides">Rides Ledger CSV</option>
          <option value="users">Users Directory CSV</option>
          <option value="universities">Universities Adoption CSV</option>
          <option value="finance">Fuel Cost-Sharing CSV</option>
        </select>
        <button id="export-report-btn" class="btn btn-outline btn-sm" style="display:flex; align-items:center; gap:0.4rem;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          <span>Download CSV</span>
        </button>
      </div>
    `,
  });

  const filterBarHtml = renderFilterBar({
    tabs: [
      { id: "overview", label: "Mobility Overview", href: "#/admin/analytics" },
      { id: "users", label: "Student Demographics", href: "#/admin/analytics/users" },
      { id: "rides", label: "Corridor Rides", href: "#/admin/analytics/rides" },
      { id: "universities", label: "Institutional Adoption", href: "#/admin/analytics/universities" },
    ],
    activeTab: subpage,
    filterSelects: [
      {
        id: "analytics-date-range",
        options: [
          { value: "30d", label: "Last 30 Days" },
          { value: "7d", label: "Last 7 Days" },
          { value: "90d", label: "Last 90 Days" },
          { value: "all", label: "All Time" },
        ],
      },
    ],
  });

  let bodyContent = "";

  if (subpage === "universities") {
    bodyContent = `
      <div class="card" style="padding: 1.5rem;">
        <h4 style="font-size: 1rem; margin: 0 0 1rem 0;">Institutional Campus Adoption Table</h4>
        <div class="admin-table-container">
          <table class="admin-table">
            <thead>
              <tr>
                <th>University ID &amp; Name</th>
                <th>Institutional Domain</th>
                <th>Students Enrolled</th>
                <th>Campus Riders</th>
                <th>Trips Offered</th>
                <th>Trips Completed</th>
                <th>Completion Rate</th>
              </tr>
            </thead>
            <tbody id="analytics-unis-tbody">
              <tr><td colspan="7" style="text-align:center; padding:2rem; color:var(--text-muted);">Loading university statistics...</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else {
    bodyContent = `
      <!-- Real KPI Cards -->
      <div id="analytics-kpi-container" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
        <div class="card" style="padding: 1.25rem;">
          <div style="font-size: 0.8rem; color: var(--text-muted);">Total Registered Users</div>
          <div id="ana-kpi-users" style="font-size: 1.8rem; font-weight: 800; color: var(--secondary);">--</div>
          <div style="font-size:0.75rem; color:#059669; font-weight:600; margin-top:0.25rem;">Verified Database Accounts</div>
        </div>
        <div class="card" style="padding: 1.25rem;">
          <div style="font-size: 0.8rem; color: var(--text-muted);">Trips Completed</div>
          <div id="ana-kpi-completed" style="font-size: 1.8rem; font-weight: 800; color: #059669;">--</div>
          <div style="font-size:0.75rem; color:var(--text-muted); margin-top:0.25rem;">Safe Campus Arrivals</div>
        </div>
        <div class="card" style="padding: 1.25rem;">
          <div style="font-size: 0.8rem; color: var(--text-muted);">Trip Completion Rate</div>
          <div id="ana-kpi-rate" style="font-size: 1.8rem; font-weight: 800; color: var(--primary);">--</div>
          <div style="font-size:0.75rem; color:var(--text-muted); margin-top:0.25rem;">High corridor reliability</div>
        </div>
        <div class="card" style="padding: 1.25rem;">
          <div style="font-size: 0.8rem; color: var(--text-muted);">Total Fuel Cost Shared</div>
          <div id="ana-kpi-fuel" style="font-size: 1.8rem; font-weight: 800; color: #2563eb;">--</div>
          <div style="font-size:0.75rem; color:var(--text-muted); margin-top:0.25rem;">Peer Student Savings</div>
        </div>
      </div>

      <!-- Growth Chart & Corridors Grid -->
      <div style="display:grid; grid-template-columns: 1fr 340px; gap: 1.5rem; margin-bottom: 1.5rem;">
        <div class="card" style="padding: 1.5rem;">
          <h4 style="font-size: 1rem; margin: 0 0 1rem 0;">Adoption Trajectory &amp; Cohort Growth</h4>
          <div id="ana-growth-bars" style="display:flex; align-items:flex-end; gap:1.25rem; height:180px; padding-top:1rem; border-bottom:1px solid #e2e8f0;">
            <div style="color:var(--text-muted); font-size:0.85rem;">Loading growth metrics...</div>
          </div>
        </div>

        <div class="card" style="padding: 1.5rem;">
          <h4 style="font-size: 1rem; margin: 0 0 1rem 0;">Top Commuter Corridors</h4>
          <div id="ana-corridors-list" style="display:flex; flex-direction:column; gap:0.75rem;">
            <div style="color:var(--text-muted); font-size:0.85rem;">Loading corridor data...</div>
          </div>
        </div>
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

export function renderAdminContentPage() {
  return renderAdminAnalyticsPage("overview");
}

/**
 * Loads dynamic analytics data
 */
async function loadAnalytics(range = "30d", subpage = "overview") {
  if (subpage === "universities") {
    const tbody = document.getElementById("analytics-unis-tbody");
    if (!tbody) return;

    try {
      const resp = await fetchWithAuth("/api/v1/admin/analytics/universities");
      if (!resp.ok) throw new Error("Failed to load university metrics.");
      const unis = await resp.json();

      if (unis.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2rem; color:var(--text-muted);">No university activity yet.</td></tr>`;
        return;
      }

      tbody.innerHTML = unis
        .map(
          (u) => `
        <tr>
          <td>
            <div style="font-weight:700;">#${u.id} ${u.name}</div>
          </td>
          <td>
            <span class="badge" style="background:#f1f5f9; color:#475569; font-size:0.8rem;">@${u.domain}</span>
          </td>
          <td style="font-weight:600;">${u.students_count}</td>
          <td>${u.riders_count}</td>
          <td>${u.rides_offered}</td>
          <td>${u.rides_completed}</td>
          <td>
            <span class="badge ${u.completion_rate > 80 ? "badge-verified" : "badge-live"}">
              ${u.completion_rate.toFixed(1)}%
            </span>
          </td>
        </tr>
      `
        )
        .join("");
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="7" style="color:#dc2626; text-align:center; padding:2rem;">Error: ${err.message}</td></tr>`;
    }
  } else {
    try {
      const resp = await fetchWithAuth(`/api/v1/admin/analytics/overview?range=${range}`);
      if (!resp.ok) throw new Error("Failed to load analytics.");
      const d = await resp.json();

      const uEl = document.getElementById("ana-kpi-users");
      const cEl = document.getElementById("ana-kpi-completed");
      const rEl = document.getElementById("ana-kpi-rate");
      const fEl = document.getElementById("ana-kpi-fuel");

      if (uEl) uEl.textContent = d.total_users;
      if (cEl) cEl.textContent = d.rides_completed;
      if (rEl) rEl.textContent = `${d.completion_rate.toFixed(1)}%`;
      if (fEl) fEl.textContent = `BDT ${d.total_fuel_saved_bdt.toFixed(2)}`;

      // Render Growth Bars
      const barsContainer = document.getElementById("ana-growth-bars");
      if (barsContainer && d.user_growth) {
        const maxCount = Math.max(...d.user_growth.map((g) => g.count), 1);
        barsContainer.innerHTML = d.user_growth
          .map((g) => {
            const heightPct = Math.round((g.count / maxCount) * 100);
            return `
              <div style="display:flex; flex-direction:column; align-items:center; flex:1; height:100%; justify-content:flex-end;">
                <div style="font-size:0.75rem; font-weight:700; color:var(--secondary); margin-bottom:0.25rem;">${g.count}</div>
                <div style="width:100%; max-width:40px; height:${heightPct}%; background:var(--primary); border-radius:4px 4px 0 0; min-height:8px;"></div>
                <div style="font-size:0.75rem; color:var(--text-muted); margin-top:0.4rem;">${g.period}</div>
              </div>
            `;
          })
          .join("");
      }

      // Render Corridors List
      const corrList = document.getElementById("ana-corridors-list");
      if (corrList && d.top_corridors) {
        corrList.innerHTML = d.top_corridors
          .map(
            (c) => `
          <div style="display:flex; justify-content:space-between; align-items:center; padding:0.6rem 0.8rem; background:#f8fafc; border-radius:6px; border:1px solid #e2e8f0;">
            <span style="font-weight:600; font-size:0.85rem;">${c.corridor}</span>
            <span class="badge badge-live">${c.trips} Trips</span>
          </div>
        `
          )
          .join("");
      }
    } catch (err) {
      console.error("Analytics overview error:", err);
    }
  }
}

/**
 * Triggers genuine CSV file download from backend
 */
async function downloadReportCSV() {
  const exportType = document.getElementById("export-type-select")?.value || "rides";
  const range = document.getElementById("analytics-date-range")?.value || "all";

  showAdminToast(`Preparing ${exportType.toUpperCase()} CSV export...`, "info");

  try {
    const url = `/api/v1/admin/analytics/export?report_type=${exportType}&range=${range}`;
    const resp = await fetchWithAuth(url);

    if (!resp.ok) {
      throw new Error(`Export failed with HTTP ${resp.status}`);
    }

    const blob = await resp.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = downloadUrl;
    a.download = `varsity_chaka_${exportType}_report.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(downloadUrl);

    showAdminToast("CSV report downloaded successfully.", "success");
  } catch (err) {
    showAdminToast(`CSV Export Error: ${err.message}`, "error");
  }
}

export function initAdminAnalyticsEvents() {
  initAdminLayoutEvents();

  const hash = window.location.hash;
  const subpage = hash.split("/")[3] || "overview";

  const dateSelect = document.getElementById("analytics-date-range");
  const currentRange = dateSelect?.value || "30d";

  loadAnalytics(currentRange, subpage);

  if (dateSelect) {
    dateSelect.addEventListener("change", (e) => {
      loadAnalytics(e.target.value, subpage);
    });
  }

  const exportBtn = document.getElementById("export-report-btn");
  if (exportBtn) {
    exportBtn.addEventListener("click", () => {
      downloadReportCSV();
    });
  }
}

export function initAdminContentEvents() {
  initAdminLayoutEvents();
}
