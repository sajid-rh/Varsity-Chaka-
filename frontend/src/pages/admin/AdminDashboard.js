import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { resolveCoordinates } from "../../components/LiveRideMap.js";
import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { AdminService } from "../../services/adminService.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { checkBackendHealth } from "../../utils/api.js";
import { t } from "../../utils/i18n.js";

/**
 * Enterprise Admin Dashboard Overview (National Multi-University Mobility SaaS)
 * Ultra-Premium, High-Density Executive Command Center.
 * 100% Dynamic Database & Backend API Integration.
 * Zero Fake Data Policy — Every card, chart, table, route, alert, and event is computed dynamically.
 */
export function renderAdminDashboardPage() {
  const content = `
    <!-- Top System Alert Banner (Hidden by default, shown on network/API failure) -->
    <div id="admin-dashboard-error-banner" style="display: none; margin-bottom: 1rem; padding: 0.75rem 1rem; border-radius: var(--radius-md); background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.25); color: #ef4444; align-items: center; justify-content: space-between;">
      <div style="display: flex; align-items: center; gap: 0.65rem;">
        <svg id="admin-dashboard-error-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
        <span id="admin-dashboard-error-text" style="font-size: 0.8rem; font-weight: 500;">Unable to connect to live telemetry API.</span>
      </div>
      <button id="admin-dashboard-retry-btn" class="btn btn-outline btn-sm" style="font-size: 0.72rem; padding: 0.2rem 0.5rem; border-color: #ef4444; color: #ef4444; cursor: pointer;">Retry Connection</button>
    </div>

    <!-- Hidden tracking elements for API compatibility -->
    <div style="display: none;" aria-hidden="true">
      <span id="hero-unis-count">--</span>
      <a id="hero-tenants-btn" href="#/admin/universities"></a>
      <span id="hero-status-pill-right"></span>
      <span id="hero-right-dot"></span>
      <span id="hero-right-text"></span>
      <span id="stat-total-unis"></span>
      <span id="stat-compliance-rate"></span>
    </div>

    <style>
      @keyframes dashFadeUp {
        from { opacity: 0; transform: translateY(6px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .dash-kpi-card {
        background: var(--bg-card);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-md);
        padding: 1.15rem 1.25rem;
        transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        animation: dashFadeUp 0.28s ease both;
      }
      .dash-kpi-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 18px rgba(15, 23, 42, 0.06);
        border-color: rgba(56, 182, 255, 0.35);
      }
    </style>

    <!-- ====================================================================
         ZONE 2: 4 CORE KPI METRIC CARDS (ULTRA-CLEAN)
         ==================================================================== -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 1rem; margin-bottom: 1.25rem;">
      
      <!-- Card 1: Daily Campus Rides -->
      <div class="dash-kpi-card">
        <div style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #000000; margin-bottom: 0.45rem;">Daily Campus Rides</div>
        <div style="display: flex; align-items: baseline; gap: 0.5rem;">
          <span id="stat-total-rides" style="font-size: 1.75rem; font-weight: 800; color: #000000; font-variant-numeric: tabular-nums; white-space: nowrap;">--</span>
          <span style="font-size: 0.75rem; color: #000000; font-weight: 600;">Live</span>
        </div>
      </div>

      <!-- Card 2: Registered Commuters -->
      <div class="dash-kpi-card" style="animation-delay: 0.04s;">
        <div style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #000000; margin-bottom: 0.45rem;">Registered Commuters</div>
        <div style="display: flex; align-items: baseline; gap: 0.5rem;">
          <span id="stat-total-users" style="font-size: 1.75rem; font-weight: 800; color: #000000; font-variant-numeric: tabular-nums; white-space: nowrap;">--</span>
          <span id="stat-verified-badge" style="font-size: 0.75rem; color: #000000; font-weight: 600;"><span>--</span></span>
        </div>
      </div>

      <!-- Card 3: Pending Verifications -->
      <a href="#/admin/verification" class="dash-kpi-card" style="text-decoration: none; display: block; animation-delay: 0.08s;">
        <div style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #000000; margin-bottom: 0.45rem;">Pending Verifications</div>
        <div style="display: flex; align-items: baseline; gap: 0.5rem;">
          <span id="stat-pending-users" style="font-size: 1.75rem; font-weight: 800; color: #000000; font-variant-numeric: tabular-nums; white-space: nowrap;">--</span>
          <span style="font-size: 0.75rem; color: #000000; font-weight: 600; white-space: nowrap;">Action required</span>
        </div>
      </a>

      <!-- Card 4: Gross Fuel Shared -->
      <div class="dash-kpi-card" style="animation-delay: 0.12s;">
        <div style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #000000; margin-bottom: 0.45rem;">Gross Fuel Contribution</div>
        <div style="display: flex; align-items: baseline; gap: 0.5rem;">
          <span id="stat-gmv-volume" style="font-size: 1.75rem; font-weight: 800; color: #000000; font-variant-numeric: tabular-nums; white-space: nowrap;">--</span>
          <span style="font-size: 0.75rem; color: #000000; font-weight: 600;">Peer volume</span>
        </div>
      </div>

    </div>

    <!-- ====================================================================
         ZONE 3: ANALYTICS GRAPHS ROW 1 (GROWTH CHART + ACTIVITY HEATMAP)
         ==================================================================== -->
    <div style="display: grid; grid-template-columns: 1.65fr 1fr; gap: 1rem; margin-bottom: 1.15rem; align-items: stretch;">
      
      <!-- Left: Interactive Growth Chart & University Comparison -->
      <div class="admin-chart-card">
        <div class="admin-chart-header" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 0.85rem;">
          <div>
            <h3 style="font-size: 0.98rem; font-weight: 700; margin: 0; color: var(--text-main); letter-spacing: -0.01em;">
              ${t('admin_chart_title')}
            </h3>
          </div>
          <div class="admin-chart-tabs" id="analytics-time-tabs" style="display: inline-flex; background: var(--bg-subtle); padding: 2px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); gap: 2px;">
            <button class="admin-chart-tab" data-period="today" style="padding: 0.25rem 0.65rem; font-size: 0.72rem; font-weight: 600; border: none; background: transparent; cursor: pointer; border-radius: var(--radius-sm); color: var(--text-muted);">${t('admin_chart_tab_today')}</button>
            <button class="admin-chart-tab active" data-period="7d" style="padding: 0.25rem 0.65rem; font-size: 0.72rem; font-weight: 600; border: none; background: var(--bg-card); cursor: pointer; border-radius: var(--radius-sm); color: var(--text-main);">${t('admin_chart_tab_7d')}</button>
            <button class="admin-chart-tab" data-period="30d" style="padding: 0.25rem 0.65rem; font-size: 0.72rem; font-weight: 600; border: none; background: transparent; cursor: pointer; border-radius: var(--radius-sm); color: var(--text-muted);">${t('admin_chart_tab_30d')}</button>
            <button class="admin-chart-tab" data-period="90d" style="padding: 0.25rem 0.65rem; font-size: 0.72rem; font-weight: 600; border: none; background: transparent; cursor: pointer; border-radius: var(--radius-sm); color: var(--text-muted);">${t('admin_chart_tab_90d')}</button>
          </div>
        </div>

        <!-- Modern Grouped Bar Chart -->
        <div id="admin-analytics-chart-container" style="position: relative; width: 100%; height: 210px; display: flex; flex-direction: column; justify-content: flex-end; padding-top: 1.25rem;">
          <div style="text-align: center; color: var(--text-muted); font-size: 0.8rem; padding: 3rem 0;">Loading chart data...</div>
        </div>

        <!-- Legend -->
        <div style="display: flex; align-items: center; justify-content: space-between; padding-top: 0.75rem; margin-top: 0.5rem; border-top: 1px solid var(--border-subtle); flex-wrap: wrap; gap: 0.6rem;">
          <div style="display: flex; align-items: center; gap: 1rem; flex-wrap: wrap;">
            <div style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.75rem; font-weight: 600; color: var(--text-main);">
              <span style="width: 10px; height: 10px; background: #38b6ff; border-radius: 3px;"></span>
              <span>Total Commuters</span>
            </div>
            <div style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.75rem; font-weight: 600; color: var(--text-main);">
              <span style="width: 10px; height: 10px; background: #8b5cf6; border-radius: 3px;"></span>
              <span>Ride Requests</span>
            </div>
            <div style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.75rem; font-weight: 600; color: var(--text-main);">
              <span style="width: 10px; height: 10px; background: #10b981; border-radius: 3px;"></span>
              <span>Completed Trips</span>
            </div>
          </div>
          <div style="font-size: 0.72rem; color: var(--text-muted); font-weight: 600;">
            Live Database Stats
          </div>
        </div>

      </div>

      <!-- Right: Graph 2 — Campus Activity Heatmap -->
      <div style="background: var(--bg-card); border-radius: var(--radius-md); border: 1px solid var(--border-subtle); padding: 1.15rem 1.25rem; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.85rem;">
            <div style="font-weight: 700; font-size: 0.95rem; color: var(--text-main);">Campus Activity Heatmap</div>
            <span class="badge" style="background: rgba(56, 182, 255, 0.12); color: #38b6ff; font-size: 0.68rem; font-weight: 600;">7D Weekly Pattern</span>
          </div>

          <!-- Heatmap Grid (Days × Hours) -->
          <div style="display: flex; flex-direction: column; gap: 4px;" id="dashboard-heatmap-container">
            <!-- Rendered dynamically -->
          </div>
        </div>

        <!-- Heatmap Legend -->
        <div style="display: flex; align-items: center; justify-content: flex-end; gap: 0.45rem; margin-top: 0.75rem; font-size: 0.66rem; color: var(--text-light); font-weight: 600;">
          <span>Low</span>
          <span style="width: 9px; height: 9px; border-radius: 2px; background: rgba(56, 182, 255, 0.15);"></span>
          <span style="width: 9px; height: 9px; border-radius: 2px; background: rgba(56, 182, 255, 0.45);"></span>
          <span style="width: 9px; height: 9px; border-radius: 2px; background: rgba(56, 182, 255, 0.75);"></span>
          <span style="width: 9px; height: 9px; border-radius: 2px; background: #38b6ff;"></span>
          <span>Peak</span>
        </div>
      </div>

    </div>

    <!-- ====================================================================
         ZONE 4: LIVE CAMPUS NETWORK MAP + TRUST DONUT & VELOCITY GRAPH
         ==================================================================== -->
    <div style="display: grid; grid-template-columns: 1.65fr 1fr; gap: 1rem; margin-bottom: 1.25rem; align-items: stretch;">

      <!-- Left: 1 Interactive Campus Network Map -->
      <div style="background: var(--bg-card); border-radius: var(--radius-md); border: 1px solid var(--border-subtle); padding: 1.15rem 1.25rem; display: flex; flex-direction: column;">
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.65rem; margin-bottom: 0.85rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <h3 style="font-size: 0.98rem; font-weight: 700; margin: 0; color: var(--text-main); letter-spacing: -0.01em;">
              Campus Mobility Network Map
            </h3>
            <span class="badge" style="background: rgba(16, 185, 129, 0.12); color: #10b981; font-weight: 600; font-size: 0.68rem; padding: 0.12rem 0.45rem;">
              ● Live Corridors
            </span>
          </div>
          <a href="#/admin/rides" class="btn btn-outline btn-sm" style="font-weight: 600; font-size: 0.72rem; padding: 0.25rem 0.6rem; border-radius: var(--radius-md); text-decoration: none;">
            View Rides →
          </a>
        </div>

        <!-- Real Interactive Dhaka Campus Network Map (Leaflet + OpenStreetMap) -->
        <div style="position: relative; flex: 1; min-height: 310px; border-radius: var(--radius-md); overflow: hidden; border: 1px solid var(--border-subtle); background: #f8fafc;">
          <div id="admin-dashboard-leaflet-map" style="width: 100%; height: 100%; min-height: 310px; z-index: 1;"></div>
          <div style="position: absolute; bottom: 10px; left: 10px; z-index: 400; display: flex; gap: 0.65rem; background: rgba(255, 255, 255, 0.94); backdrop-filter: blur(8px); padding: 0.35rem 0.75rem; border-radius: 9999px; border: 1px solid #cbd5e1; box-shadow: 0 2px 8px rgba(15,23,42,0.08); font-size: 0.68rem; color: #0f172a; font-weight: 600; pointer-events: none;">
            <span><span style="color: #0284c7;">●</span> University Hub</span>
            <span><span style="color: #10b981;">●</span> Active Corridor</span>
            <span><span style="color: #f59e0b;">●</span> Transit Junction</span>
          </div>
        </div>

      </div>

      <!-- Right: Graph 3 (Trust Donut) + Graph 4 (Campus Ride Velocity) -->
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        
        <!-- Graph 3: Trust & Role Breakdown Donut -->
        <div style="background: var(--bg-card); border-radius: var(--radius-md); border: 1px solid var(--border-subtle); padding: 1.05rem 1.15rem;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.65rem;">
            <div style="font-weight: 700; font-size: 0.92rem; color: var(--text-main);">Trust & Role Breakdown</div>
            <span class="badge" style="background: rgba(56, 182, 255, 0.12); color: #38b6ff; font-size: 0.68rem; font-weight: 600;">Multi-Campus</span>
          </div>

          <div style="display: flex; align-items: center; gap: 1.15rem;">
            <div style="position: relative; width: 82px; height: 82px; flex-shrink: 0;">
              <svg width="82" height="82" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="38" fill="none" stroke="var(--bg-subtle)" stroke-width="10"></circle>
                <circle id="donut-circle-passengers" cx="50" cy="50" r="38" fill="none" stroke="#38b6ff" stroke-width="10"
                        stroke-dasharray="169.8 238.8" stroke-dashoffset="0"
                        transform="rotate(-90 50 50)"></circle>
                <circle id="donut-circle-riders" cx="50" cy="50" r="38" fill="none" stroke="#f59e0b" stroke-width="10"
                        stroke-dasharray="54.9 238.8" stroke-dashoffset="-169.8"
                        transform="rotate(-90 50 50)"></circle>
              </svg>
              <div style="position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;">
                <span id="donut-verified-pct" style="font-size: 1.02rem; font-weight: 700; color: var(--text-main); line-height: 1; font-variant-numeric: tabular-nums;">--</span>
                <span style="font-size: 0.62rem; font-weight: 600; color: #10b981;">Verified</span>
              </div>
            </div>

            <div style="flex: 1; display: flex; flex-direction: column; gap: 0.38rem; font-size: 0.75rem;">
              <div style="display: flex; align-items: center; justify-content: space-between;">
                <span style="color: var(--text-muted);"><span style="color: #38b6ff; font-size: 0.8rem;">●</span> Students</span>
                <strong id="role-count-students" style="color: var(--text-main); font-weight: 700; font-variant-numeric: tabular-nums;">--</strong>
              </div>
              <div style="display: flex; align-items: center; justify-content: space-between;">
                <span style="color: var(--text-muted);"><span style="color: #f59e0b; font-size: 0.8rem;">●</span> Campus Riders</span>
                <strong id="role-count-riders" style="color: var(--text-main); font-weight: 700; font-variant-numeric: tabular-nums;">--</strong>
              </div>
              <div style="display: flex; align-items: center; justify-content: space-between;">
                <span style="color: var(--text-muted);"><span style="color: #10b981; font-size: 0.8rem;">●</span> Verified</span>
                <strong id="role-count-verified" style="color: var(--text-main); font-weight: 700; font-variant-numeric: tabular-nums;">--</strong>
              </div>
            </div>
          </div>
        </div>

        <!-- Graph 4: Campus Ride Velocity Bar Chart -->
        <div style="background: var(--bg-card); border-radius: var(--radius-md); border: 1px solid var(--border-subtle); padding: 1.05rem 1.15rem; flex: 1;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.75rem;">
            <div style="font-weight: 700; font-size: 0.92rem; color: var(--text-main);">Campus Ride Velocity</div>
            <span class="badge" style="background: rgba(16, 185, 129, 0.12); color: #10b981; font-size: 0.68rem; font-weight: 600;">Top Hubs</span>
          </div>
          <div id="dashboard-uni-velocity-container" style="display: flex; flex-direction: column; gap: 0.55rem;">
            <!-- Rendered dynamically -->
          </div>
        </div>

      </div>

    </div>

    <!-- In-Page Modals Container -->
    <div id="admin-dashboard-modal-container"></div>
  `;

  return renderAdminLayout("dashboard", content, "Dashboard");
}

// ============================================================================
// TELEMETRY CONNECTION & AUTO-RECOVERY STATE MACHINE
// ============================================================================
let isTelemetryLoading = false;
let autoRetryCount = 0;
const MAX_AUTO_RETRIES = 5;
let autoRetryTimer = null;
let telemetryPollingTimer = null;
let lastKnownValidStats = null;
let lastKnownValidAnalytics = null;
let lastKnownValidActivity = null;
let lastKnownValidCorridors = null;
let lastKnownValidAlerts = null;
let lastKnownValidUniversities = null;
let lastKnownValidUsers = null;

function formatTelemetryError(err) {
  if (!err) return "Failed to synchronize platform telemetry from backend API.";
  if (
    err.status === 503 ||
    err.code === "CONNECTION_REFUSED" ||
    (err.message && (err.message.includes("Failed to connect") || err.message.includes("timed out") || err.message.includes("503")))
  ) {
    return "FastAPI backend server is unreachable (HTTP 503 / Connection Refused). Please ensure uvicorn is running on port 8000.";
  }
  if (err.status === 401) {
    return "Administrative session token expired (HTTP 401). Please re-authenticate.";
  }
  if (err.status === 403) {
    return "Administrative privilege required (HTTP 403). Super Admin access only.";
  }
  if (err.status && err.status >= 500) {
    return `Server error loading dashboard metrics (HTTP ${err.status}): ${err.message}`;
  }
  return err.message || "Unable to retrieve dashboard statistics from backend.";
}

function updateTelemetryUIState(status, details = {}) {
  const badge = document.getElementById("hero-live-badge");
  const dot = document.getElementById("hero-pulse-dot");
  const text = document.getElementById("hero-status-text");
  const rightDot = document.getElementById("hero-right-dot");
  const rightText = document.getElementById("hero-right-text");
  const lastSyncEl = document.getElementById("hero-last-sync");
  const errorBanner = document.getElementById("admin-dashboard-error-banner");
  const errorText = document.getElementById("admin-dashboard-error-text");
  const retryBtn = document.getElementById("admin-dashboard-retry-btn");

  if (status === "connecting") {
    if (badge) {
      badge.style.background = "rgba(148, 163, 184, 0.15)";
      badge.style.borderColor = "rgba(148, 163, 184, 0.3)";
      badge.style.color = "#94a3b8";
    }
    if (dot) {
      dot.style.background = "#94a3b8";
      dot.className = "";
    }
    if (text) text.textContent = "Connecting...";
    if (rightDot) rightDot.style.color = "#94a3b8";
    if (rightText) rightText.textContent = "Connecting...";
    if (errorBanner) errorBanner.style.display = "none";
  } else if (status === "connected") {
    if (badge) {
      badge.style.background = "rgba(16, 185, 129, 0.22)";
      badge.style.borderColor = "rgba(52, 211, 153, 0.35)";
      badge.style.color = "#34d399";
    }
    if (dot) {
      dot.style.background = "#34d399";
      dot.className = "pulse-dot";
    }
    if (text) text.textContent = t('admin_dash_telemetry_live');
    if (rightDot) rightDot.style.color = "#10b981";
    if (rightText) rightText.textContent = t('admin_dash_telemetry_live');
    if (lastSyncEl) {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      lastSyncEl.textContent = `Last Synced: ${timeStr}`;
    }
    if (errorBanner) errorBanner.style.display = "none";
  } else if (status === "reconnecting") {
    if (badge) {
      badge.style.background = "rgba(245, 158, 11, 0.22)";
      badge.style.borderColor = "rgba(245, 158, 11, 0.4)";
      badge.style.color = "#fbbf24";
    }
    if (dot) {
      dot.style.background = "#fbbf24";
      dot.className = "pulse-dot";
    }
    const attemptStr = `Reconnecting (${details.attempt}/${MAX_AUTO_RETRIES})...`;
    if (text) text.textContent = attemptStr;
    if (rightDot) rightDot.style.color = "#f59e0b";
    if (rightText) rightText.textContent = attemptStr;

    if (errorBanner) {
      errorBanner.style.display = "flex";
      errorBanner.style.background = "rgba(245, 158, 11, 0.12)";
      errorBanner.style.borderColor = "rgba(245, 158, 11, 0.35)";
      errorBanner.style.color = "#d97706";
    }
    if (errorText) {
      errorText.textContent = details.formattedMessage || `Backend connection interrupted. Auto-reconnecting in ${details.seconds}s (attempt ${details.attempt}/${MAX_AUTO_RETRIES})...`;
    }
    if (retryBtn) {
      retryBtn.style.borderColor = "#f59e0b";
      retryBtn.style.color = "#f59e0b";
      retryBtn.textContent = "Retry Now";
    }
  } else if (status === "disconnected") {
    if (badge) {
      badge.style.background = "rgba(239, 68, 68, 0.22)";
      badge.style.borderColor = "rgba(239, 68, 68, 0.4)";
      badge.style.color = "#f87171";
    }
    if (dot) {
      dot.style.background = "#ef4444";
      dot.className = "";
    }
    if (text) text.textContent = "Telemetry Disconnected";
    if (rightDot) rightDot.style.color = "#ef4444";
    if (rightText) rightText.textContent = "Offline";

    if (errorBanner) {
      errorBanner.style.display = "flex";
      errorBanner.style.background = "rgba(239, 68, 68, 0.1)";
      errorBanner.style.borderColor = "rgba(239, 68, 68, 0.3)";
      errorBanner.style.color = "#ef4444";
    }
    if (errorText) {
      errorText.textContent = details.formattedMessage || details.message || "Failed to synchronize live platform telemetry from backend API. Please verify the backend service.";
    }
    if (retryBtn) {
      retryBtn.style.borderColor = "#ef4444";
      retryBtn.style.color = "#ef4444";
      retryBtn.textContent = "Retry Connection";
    }
  }
}

/**
 * Initializes and wires up all dynamic events, live data fetching, charts, tables, and actions.
 */
export async function initAdminDashboardEvents() {
  initAdminLayoutEvents();

  if (autoRetryTimer) {
    clearTimeout(autoRetryTimer);
    autoRetryTimer = null;
  }
  if (telemetryPollingTimer) {
    clearInterval(telemetryPollingTimer);
    telemetryPollingTimer = null;
  }
  autoRetryCount = 0;

  const onHashChange = () => {
    if (autoRetryTimer) {
      clearTimeout(autoRetryTimer);
      autoRetryTimer = null;
    }
    if (telemetryPollingTimer) {
      clearInterval(telemetryPollingTimer);
      telemetryPollingTimer = null;
    }
    window.removeEventListener("hashchange", onHashChange);
  };
  window.addEventListener("hashchange", onHashChange);

  // Set initial UI state to Connecting
  updateTelemetryUIState("connecting");

  const retryBtn = document.getElementById("admin-dashboard-retry-btn");
  const refreshBtn = document.getElementById("admin-refresh-telemetry-btn");
  const addUniBtn = document.getElementById("dashboard-add-uni-btn");

  if (retryBtn) {
    retryBtn.addEventListener("click", () => {
      autoRetryCount = 0;
      if (autoRetryTimer) {
        clearTimeout(autoRetryTimer);
        autoRetryTimer = null;
      }
      loadDashboardData(true);
    });
  }

  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => handleRefresh());
  }

  if (addUniBtn) {
    addUniBtn.addEventListener("click", () => openAddUniversityModal());
  }

  // Setup Analytics Range Tabs
  setupAnalyticsTabs();

  // Setup Interactive Campus Network Topology Map
  setupInteractiveMap();

  // Initial Load of all Real Data
  await loadDashboardData();

  // Controlled recurring background polling every 30 seconds
  telemetryPollingTimer = setInterval(() => {
    if (!isTelemetryLoading && autoRetryCount === 0) {
      loadDashboardData(false);
    }
  }, 30000);
}

/**
 * Interactive Campus Mobility Topology Map (Phase 6)
 * Adds dynamic tooltips, route inspection, and hub telemetric focus.
 */
function setupInteractiveMap() {
  const mapWrap = document.getElementById("map-canvas-container");
  const tooltip = document.getElementById("map-interactive-tooltip");
  if (!mapWrap || !tooltip) return;

  const hubs = mapWrap.querySelectorAll(".map-hub-node");
  const lines = mapWrap.querySelectorAll(".map-corridor-animated");

  hubs.forEach((hub) => {
    hub.addEventListener("mouseenter", () => {
      const title = hub.dataset.hubTitle || "Campus Hub";
      const campus = hub.dataset.hubCampus || "Main Campus";
      const commuters = hub.dataset.hubCommuters || "0";
      const riders = hub.dataset.hubRiders || "0";
      const routes = hub.dataset.hubRoutes || "Corridors Active";

      tooltip.innerHTML = `
        <div style="font-weight: 800; color: #38b6ff; font-size: 0.8rem; margin-bottom: 0.15rem;">${title}</div>
        <div style="color: #94a3b8; font-size: 0.7rem; margin-bottom: 0.35rem;">${campus}</div>
        <div style="display: flex; gap: 0.4rem; font-size: 0.68rem; margin-bottom: 0.25rem;">
          <span style="background: rgba(56, 182, 255, 0.15); color: #38b6ff; padding: 0.1rem 0.35rem; border-radius: 4px;">${commuters} Commuters</span>
          <span style="background: rgba(251, 191, 36, 0.15); color: #fbbf24; padding: 0.1rem 0.35rem; border-radius: 4px;">${riders} Riders</span>
        </div>
        <div style="color: #cbd5e1; font-size: 0.68rem; border-top: 1px solid rgba(255, 255, 255, 0.1); padding-top: 0.25rem;">Routes: ${routes}</div>
      `;
      tooltip.style.display = "block";
    });

    hub.addEventListener("mousemove", (e) => {
      const rect = mapWrap.getBoundingClientRect();
      const x = e.clientX - rect.left + 15;
      const y = e.clientY - rect.top - 10;
      tooltip.style.left = `${Math.min(x, rect.width - 180)}px`;
      tooltip.style.top = `${Math.max(10, y)}px`;
    });

    hub.addEventListener("mouseleave", () => {
      tooltip.style.display = "none";
    });

    hub.addEventListener("click", () => {
      const title = hub.dataset.hubTitle;
      showAdminToast(`Telemetry focus: ${title}`, "info");
      const uniRows = document.querySelectorAll("#dashboard-universities-tbody tr");
      uniRows.forEach(row => {
        if (row.innerText.toLowerCase().includes(title.toLowerCase().split(" ")[0])) {
          row.style.background = "rgba(13, 148, 136, 0.12)";
          setTimeout(() => { row.style.background = ""; }, 2500);
          row.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      });
    });
  });

  lines.forEach((line) => {
    line.style.cursor = "pointer";
    line.dataset.origWidth = line.getAttribute("stroke-width");

    line.addEventListener("mouseenter", () => {
      const corridor = line.dataset.corridor || "Corridor Route";
      const vol = line.dataset.volume || "Active Telemetry";
      const fare = line.dataset.fare || "Standard Fare";
      const status = line.dataset.status || "Operational";

      tooltip.innerHTML = `
        <div style="font-weight: 800; color: #38bdf8; font-size: 0.8rem; margin-bottom: 0.15rem;">${corridor}</div>
        <div style="display: flex; gap: 0.4rem; font-size: 0.68rem; margin-bottom: 0.25rem;">
          <span style="background: rgba(56, 189, 248, 0.15); color: #38bdf8; padding: 0.1rem 0.35rem; border-radius: 4px;">${vol}</span>
          <span style="background: rgba(16, 185, 129, 0.15); color: #10b981; padding: 0.1rem 0.35rem; border-radius: 4px;">${fare}</span>
        </div>
        <div style="color: #94a3b8; font-size: 0.68rem;">Status: <strong style="color: #fbbf24;">${status}</strong></div>
      `;
      tooltip.style.display = "block";
      line.setAttribute("stroke-width", "4");
    });

    line.addEventListener("mousemove", (e) => {
      const rect = mapWrap.getBoundingClientRect();
      const x = e.clientX - rect.left + 15;
      const y = e.clientY - rect.top - 10;
      tooltip.style.left = `${Math.min(x, rect.width - 180)}px`;
      tooltip.style.top = `${Math.max(10, y)}px`;
    });

    line.addEventListener("mouseleave", () => {
      tooltip.style.display = "none";
      line.setAttribute("stroke-width", line.dataset.origWidth || "2.4");
    });
  });
}

/**
 * Global data loader fetching and synchronizing all dashboard widgets with zero fake data.
 * Features automated backoff retry, snapshot retention across drops, and manual retry.
 */
async function loadDashboardData(isManual = false) {
  if (isTelemetryLoading) return;
  isTelemetryLoading = true;

  if (isManual) {
    if (autoRetryTimer) {
      clearTimeout(autoRetryTimer);
      autoRetryTimer = null;
    }
    autoRetryCount = 0;
  }

  try {
    // If reconnecting from an outage, probe backend health first to avoid 7 parallel 503 errors
    if (autoRetryCount > 0) {
      const health = await checkBackendHealth();
      if (!health.isOnline) {
        const probeErr = new Error("FastAPI backend server is unreachable (HTTP 503 / Connection Refused). Please ensure uvicorn is running on port 8000.");
        probeErr.status = 503;
        probeErr.code = "CONNECTION_REFUSED";
        throw probeErr;
      }
    }

    // Parallel fetching of all dashboard endpoints
    let statsError = null;
    const [stats, analytics, activity, corridors, alerts, universities, users] = await Promise.all([
      AdminService.getDashboardStats().catch(err => { statsError = err; console.error("Stats err:", err); return null; }),
      AdminService.getAnalytics("7d").catch(err => { console.error("Analytics err:", err); return null; }),
      AdminService.getActivityLogs(10).catch(err => { console.error("Activity err:", err); return null; }),
      AdminService.getCorridors().catch(err => { console.error("Corridors err:", err); return null; }),
      AdminService.getAlerts().catch(err => { console.error("Alerts err:", err); return null; }),
      AdminService.getUniversities().catch(err => { console.error("Unis err:", err); return null; }),
      AdminService.getRecentUsers(6).catch(err => { console.error("Users err:", err); return null; }),
    ]);

    if (!stats) {
      throw statsError || new Error("Unable to retrieve dashboard statistics from backend.");
    }

    // Success! Update cached snapshots
    lastKnownValidStats = stats;
    if (analytics) lastKnownValidAnalytics = analytics;
    if (activity) lastKnownValidActivity = activity;
    if (corridors) lastKnownValidCorridors = corridors;
    if (alerts) lastKnownValidAlerts = alerts;
    if (universities) lastKnownValidUniversities = universities;
    if (users) lastKnownValidUsers = users;

    // Reset auto-retry counter & timers
    autoRetryCount = 0;
    if (autoRetryTimer) {
      clearTimeout(autoRetryTimer);
      autoRetryTimer = null;
    }

    // Update UI status to Connected
    updateTelemetryUIState("connected");

    // 1. Render Zone 1 Hero Bar
    renderHeroBar(stats);

    // 2. Render Zone 2 Live Operational Insights
    renderLiveInsights(stats);

    // 3. Render Zone 3 KPI Cards
    renderKpiCards(stats);

    // 4. Render Zone 4 Analytics (Chart, Velocity, Heatmap, Donut)
    if (analytics || lastKnownValidAnalytics) {
      const a = analytics || lastKnownValidAnalytics;
      renderAnalyticsChart(a);
      renderUniversityVelocity(a.university_comparison || []);
      renderActivityHeatmap(a.heatmap_matrix || []);
      renderTrustDonut(a.user_distribution || {}, stats);
    }

    // 5. Render Zone 5 Corridors & Dynamic Map
    renderCorridorCards(corridors || lastKnownValidCorridors || [], universities || lastKnownValidUniversities || []);

    // 6. Render Zone 6 Alerts & Activity Timeline
    renderAlerts(alerts || lastKnownValidAlerts || []);
    renderActivityTimeline(activity || lastKnownValidActivity || []);

    // 7. Render Zone 7 University Network Table
    renderUniversityNetwork(universities || lastKnownValidUniversities || [], stats);

    // 8. Render Zone 8 Executive Insights
    renderExecutiveInsights(stats);

    // 9. Render Zone 9 Recent Users Table
    renderRecentUsers(users || lastKnownValidUsers || []);

  } catch (err) {
    console.error("Telemetry Sync Error:", err);
    const formattedError = formatTelemetryError(err);

    // If we have previously loaded valid stats, retain them on the screen!
    if (lastKnownValidStats) {
      renderHeroBar(lastKnownValidStats);
      renderLiveInsights(lastKnownValidStats);
      renderKpiCards(lastKnownValidStats);
      if (lastKnownValidAnalytics) {
        renderAnalyticsChart(lastKnownValidAnalytics);
        renderUniversityVelocity(lastKnownValidAnalytics.university_comparison || []);
        renderActivityHeatmap(lastKnownValidAnalytics.heatmap_matrix || []);
        renderTrustDonut(lastKnownValidAnalytics.user_distribution || {}, lastKnownValidStats);
      }
      if (lastKnownValidCorridors || lastKnownValidUniversities) {
        renderCorridorCards(lastKnownValidCorridors || [], lastKnownValidUniversities || []);
      }
      if (lastKnownValidAlerts) renderAlerts(lastKnownValidAlerts);
      if (lastKnownValidActivity) renderActivityTimeline(lastKnownValidActivity);
      if (lastKnownValidUniversities) renderUniversityNetwork(lastKnownValidUniversities, lastKnownValidStats);
      renderExecutiveInsights(lastKnownValidStats);
      if (lastKnownValidUsers) renderRecentUsers(lastKnownValidUsers);
    }

    // Schedule auto-recovery with exponential backoff if retries left
    if (autoRetryCount < MAX_AUTO_RETRIES) {
      autoRetryCount++;
      const delayMs = Math.round(Math.min(1500 * Math.pow(1.8, autoRetryCount - 1), 15000));
      const seconds = Math.round(delayMs / 1000);

      updateTelemetryUIState("reconnecting", {
        attempt: autoRetryCount,
        seconds,
        message: err.message,
        formattedMessage: `${formattedError} Reconnecting in ${seconds}s (attempt ${autoRetryCount}/${MAX_AUTO_RETRIES})...`,
        status: err.status,
      });

      if (autoRetryTimer) clearTimeout(autoRetryTimer);
      autoRetryTimer = setTimeout(() => {
        autoRetryTimer = null;
        loadDashboardData();
      }, delayMs);
    } else {
      // Retries exhausted
      updateTelemetryUIState("disconnected", {
        message: err.message,
        formattedMessage: `${formattedError} Click Retry Connection below to re-establish synchronization.`,
        status: err.status,
      });
    }
  } finally {
    isTelemetryLoading = false;
  }
}

/**
 * Handles the Refresh Telemetry button with spinning animation.
 */
async function handleRefresh() {
  const refreshBtn = document.getElementById("admin-refresh-telemetry-btn");
  const refreshIcon = document.getElementById("admin-refresh-icon");
  const refreshText = document.getElementById("admin-refresh-text");

  if (!refreshBtn) return;
  refreshBtn.disabled = true;
  if (refreshIcon) refreshIcon.style.animation = "spin 0.8s linear infinite";
  if (refreshText) refreshText.textContent = "Refreshing...";

  try {
    await loadDashboardData(true);
    const errBanner = document.getElementById("admin-dashboard-error-banner");
    if (!errBanner || errBanner.style.display === "none") {
      showAdminToast("Live platform telemetry synchronized with database", "success");
    } else {
      showAdminToast("Telemetry synchronization failed", "error");
    }
  } catch (e) {
    showAdminToast("Telemetry synchronization failed", "error");
  } finally {
    setTimeout(() => {
      refreshBtn.disabled = false;
      if (refreshIcon) refreshIcon.style.animation = "";
      if (refreshText) refreshText.textContent = "Refresh";
    }, 400);
  }
}

function renderHeroBar(stats) {
  const elUnis = document.getElementById("hero-unis-count");
  const elRoutes = document.getElementById("hero-routes-count");
  const elCompliance = document.getElementById("hero-compliance-rate");
  const elTenantsBtn = document.getElementById("hero-tenants-btn");

  const uniCount = stats.active_tenants ?? stats.total_universities ?? "--";
  const routesCount = stats.total_rides ?? stats.total_corridors ?? "--";
  const compliance = stats.safety_compliance_rate !== undefined ? `${stats.safety_compliance_rate}%` : "--";

  if (elUnis) elUnis.textContent = uniCount;
  if (elRoutes) elRoutes.textContent = routesCount;
  if (elCompliance) elCompliance.textContent = compliance;
  if (elTenantsBtn) elTenantsBtn.textContent = `Tenants (${uniCount})`;
}

function renderLiveInsights(stats) {
  const op = stats.operational_insights || {};
  const elHealth = document.getElementById("pill-network-health");
  const elPeak = document.getElementById("pill-peak-window");
  const elMatch = document.getElementById("pill-match-time");
  const elCorridor = document.getElementById("pill-high-demand");
  const elComp = document.getElementById("pill-completion-rate");

  if (elHealth) elHealth.textContent = op.network_health_pct !== undefined ? `${op.network_health_pct}% Operational` : "N/A";
  if (elPeak) elPeak.textContent = op.peak_window || "N/A";
  if (elMatch) elMatch.textContent = op.avg_match_time_min !== undefined ? `${op.avg_match_time_min} Minutes` : "N/A";
  if (elCorridor) elCorridor.textContent = op.high_demand_corridor || "N/A";
  if (elComp) elComp.textContent = op.completion_rate_pct !== undefined ? `${op.completion_rate_pct}% Success` : "N/A";
}

function renderKpiCards(stats) {
  const setTxt = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setTxt("stat-total-users", stats.total_users !== undefined ? (stats.total_users || 0).toLocaleString() : "--");
  setTxt("stat-verified-users", stats.verified_users !== undefined ? (stats.verified_users || 0).toLocaleString() : "--");
  setTxt("stat-total-unis", stats.total_universities !== undefined ? `${stats.total_universities} Campuses` : "--");
  setTxt("stat-total-riders", stats.total_riders !== undefined ? `${(stats.total_riders || 0).toLocaleString()} Bikers` : "--");
  setTxt("stat-total-rides", stats.total_rides !== undefined ? `${(stats.total_rides || 0).toLocaleString()} Trips` : "--");
  setTxt("stat-gmv-volume", stats.total_gmv_bdt !== undefined ? `৳ ${(stats.total_gmv_bdt || 0).toLocaleString()}` : "--");
  setTxt("stat-pending-users", stats.pending_verifications !== undefined ? `${stats.pending_verifications} Profiles` : "--");
  setTxt("stat-compliance-rate", stats.safety_compliance_rate !== undefined ? `${stats.safety_compliance_rate}%` : "--");
  setTxt("verif-summary-pending", stats.pending_verifications !== undefined ? stats.pending_verifications : "--");

  // Summary bar above table
  setTxt("uni-summary-unis", stats.total_universities !== undefined ? stats.total_universities : "--");
  setTxt("uni-summary-students", stats.total_students !== undefined ? stats.total_students : "--");
  setTxt("uni-summary-riders", stats.total_riders !== undefined ? stats.total_riders : "--");
  setTxt("uni-summary-rides", stats.total_rides !== undefined ? stats.total_rides : "--");

  // Verified Badge
  const elVerifBadge = document.getElementById("stat-verified-badge");
  if (elVerifBadge) {
    if (stats.total_users > 0 && stats.verified_users !== undefined) {
      const pct = Math.round((stats.verified_users / stats.total_users) * 100);
      elVerifBadge.innerHTML = `<span>${pct}% Rate</span>`;
    } else {
      elVerifBadge.innerHTML = `<span>--</span>`;
    }
  }
}

function setupAnalyticsTabs() {
  const tabs = document.querySelectorAll("#analytics-time-tabs .admin-chart-tab");
  tabs.forEach((tab) => {
    tab.addEventListener("click", async () => {
      tabs.forEach((t) => {
        t.classList.remove("active");
        t.style.background = "transparent";
        t.style.color = "var(--text-muted)";
      });
      tab.classList.add("active");
      tab.style.background = "var(--bg-card)";
      tab.style.color = "var(--text-main)";

      const period = tab.dataset.period || "7d";
      try {
        const analytics = await AdminService.getAnalytics(period);
        renderAnalyticsChart(analytics);
        renderActivityHeatmap(analytics.heatmap_matrix || []);
      } catch (err) {
        showAdminToast("Failed to fetch range analytics", "error");
      }
    });
  });
}

function renderAnalyticsChart(analytics) {
  const container = document.getElementById("admin-analytics-chart-container");
  if (!container || !analytics) return;

  const labels = Array.isArray(analytics.labels) ? analytics.labels : [];
  const usersArr = Array.isArray(analytics.user_growth) ? analytics.user_growth : [];
  const reqArr = Array.isArray(analytics.ride_requests) ? analytics.ride_requests : [];
  const compArr = Array.isArray(analytics.completed_rides) ? analytics.completed_rides : [];

  const maxVal = Math.max(...usersArr, ...reqArr, ...compArr, 1);

  container.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(${Math.max(labels.length, 1)}, 1fr); gap: 0.65rem; align-items: end; height: 175px; padding: 0 0.25rem; border-bottom: 1px solid var(--border-subtle);">
      ${labels
        .map((lbl, idx) => {
          const u = usersArr[idx] || 0;
          const r = reqArr[idx] || 0;
          const c = compArr[idx] || 0;
          const uH = Math.max(u > 0 ? 10 : 3, Math.round((u / maxVal) * 140));
          const rH = Math.max(r > 0 ? 10 : 3, Math.round((r / maxVal) * 140));
          const cH = Math.max(c > 0 ? 10 : 3, Math.round((c / maxVal) * 140));
          return `
            <div style="display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%;">
              <div style="display: flex; align-items: flex-end; gap: 3px; height: 148px; width: 100%; justify-content: center;">
                <div title="${lbl} • Commuters: ${u}" style="display: flex; flex-direction: column; align-items: center; width: 14px;">
                  <span style="font-size: 0.6rem; font-weight: 700; color: var(--text-muted); margin-bottom: 2px;">${u}</span>
                  <div style="width: 100%; height: ${uH}px; background: linear-gradient(180deg, #38b6ff, #0284c7); border-radius: 4px 4px 0 0; transition: height 0.4s ease;"></div>
                </div>
                <div title="${lbl} • Requests: ${r}" style="display: flex; flex-direction: column; align-items: center; width: 14px;">
                  <span style="font-size: 0.6rem; font-weight: 700; color: var(--text-muted); margin-bottom: 2px;">${r}</span>
                  <div style="width: 100%; height: ${rH}px; background: linear-gradient(180deg, #a78bfa, #7c3aed); border-radius: 4px 4px 0 0; transition: height 0.4s ease;"></div>
                </div>
                <div title="${lbl} • Completed: ${c}" style="display: flex; flex-direction: column; align-items: center; width: 14px;">
                  <span style="font-size: 0.6rem; font-weight: 700; color: var(--text-muted); margin-bottom: 2px;">${c}</span>
                  <div style="width: 100%; height: ${cH}px; background: linear-gradient(180deg, #34d399, #059669); border-radius: 4px 4px 0 0; transition: height 0.4s ease;"></div>
                </div>
              </div>
            </div>
          `;
        })
        .join("")}
    </div>
    <div style="display: grid; grid-template-columns: repeat(${Math.max(labels.length, 1)}, 1fr); gap: 0.65rem; padding: 0.45rem 0.25rem 0; text-align: center;">
      ${labels
        .map(
          (lbl, idx) =>
            `<span style="font-size: 0.7rem; font-weight: ${idx === labels.length - 1 ? "700" : "600"}; color: ${idx === labels.length - 1 ? "var(--text-main)" : "var(--text-muted)"};">${lbl}</span>`
        )
        .join("")}
    </div>
  `;
}

function renderUniversityVelocity(unis) {
  const container = document.getElementById("dashboard-uni-velocity-container");
  if (!container) return;

  if (!unis || unis.length === 0) {
    container.innerHTML = `<div style="color: var(--text-muted); font-size: 0.72rem;">No campus velocity data available.</div>`;
    return;
  }

  const maxRides = Math.max(...unis.map(u => u.rides_count || u.users_count || 1), 1);

  container.innerHTML = unis.slice(0, 6).map(u => {
    const val = u.rides_count || u.users_count || 0;
    const pct = Math.min(100, Math.max(12, Math.round((val / maxRides) * 100)));
    const color = u.primary_color || "#38b6ff";

    return `
      <div>
        <div style="display: flex; justify-content: space-between; font-size: 0.7rem; font-weight: 700;">
          <span style="color: ${color}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 90px;" title="${u.name}">${u.name.split(" ")[0]}</span>
          <span>${val} rides</span>
        </div>
        <div style="height: 4px; background: var(--bg-subtle); border-radius: 2px; margin-top: 3px; overflow: hidden;">
          <div style="width: ${pct}%; height: 100%; background: ${color}; border-radius: 2px; transition: width 0.6s ease-out;"></div>
        </div>
      </div>
    `;
  }).join("");
}

function renderActivityHeatmap(matrix) {
  const container = document.getElementById("dashboard-heatmap-container");
  if (!container || !Array.isArray(matrix) || matrix.length < 7) return;

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const hourLabels = ["08 AM", "10 AM", "01 PM", "04 PM", "07 PM"];

  // Colors based on intensity: 0 to 4
  const colors = [
    "rgba(56, 182, 255, 0.08)",
    "rgba(56, 182, 255, 0.22)",
    "rgba(56, 182, 255, 0.45)",
    "rgba(56, 182, 255, 0.75)",
    "#38b6ff"
  ];

  let html = `
    <div style="display: grid; grid-template-columns: 28px repeat(7, 1fr); gap: 3px; font-size: 0.62rem; color: var(--text-light); text-align: center; font-weight: 700;">
      <span></span>
      ${days.map(d => `<span>${d}</span>`).join("")}
    </div>
  `;

  hourLabels.forEach((hourStr, rowIdx) => {
    html += `
      <div style="display: grid; grid-template-columns: 28px repeat(7, 1fr); gap: 3px; align-items: center;">
        <span style="font-size: 0.6rem; color: var(--text-muted); font-weight: 600;">${hourStr}</span>
        ${days.map((dayName, colIdx) => {
      const intensity = matrix[colIdx]?.[rowIdx] !== undefined ? matrix[colIdx][rowIdx] : 2;
      const bg = colors[intensity] || colors[2];
      const pct = [0, 25, 50, 75, 100][intensity] ?? 0;
      return `
            <div class="heatmap-cell" style="background: ${bg};" title="${dayName} ${hourStr} • ${pct}% Commute Demand"></div>
          `;
    }).join("")}
      </div>
    `;
  });

  container.innerHTML = html;
}

function renderTrustDonut(dist, stats) {
  const setTxt = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  const total = stats.total_users || 1;
  const verified = dist.verified ?? stats.verified_users ?? 0;
  const students = dist.students ?? stats.total_students ?? 0;
  const riders = dist.riders ?? stats.total_riders ?? 0;

  const verifPct = Math.round((verified / total) * 100);
  setTxt("donut-verified-pct", `${verifPct}%`);
  setTxt("role-count-students", `${students.toLocaleString()} (${Math.round((students / total) * 100)}%)`);
  setTxt("role-count-riders", `${riders.toLocaleString()} (${Math.round((riders / total) * 100)}%)`);
  setTxt("role-count-verified", `${verified.toLocaleString()} (${verifPct}%)`);

  const circumference = 2 * Math.PI * 38;
  const studentLen = Math.max(0, Math.min(circumference, (students / total) * circumference));
  const riderLen = Math.max(0, Math.min(circumference - studentLen, (riders / total) * circumference));
  const cPass = document.getElementById("donut-circle-passengers");
  const cRiders = document.getElementById("donut-circle-riders");
  if (cPass) {
    cPass.setAttribute("stroke-dasharray", `${studentLen.toFixed(1)} ${circumference.toFixed(1)}`);
    cPass.setAttribute("stroke-dashoffset", "0");
  }
  if (cRiders) {
    cRiders.setAttribute("stroke-dasharray", `${riderLen.toFixed(1)} ${circumference.toFixed(1)}`);
    cRiders.setAttribute("stroke-dashoffset", `-${studentLen.toFixed(1)}`);
  }
}

let dashboardLeafletMap = null;

function renderCorridorCards(corridors, universities = []) {
  const mapEl = document.getElementById("admin-dashboard-leaflet-map");
  if (mapEl) {
    if (dashboardLeafletMap) {
      dashboardLeafletMap.remove();
      dashboardLeafletMap = null;
    }
    dashboardLeafletMap = L.map(mapEl, {
      center: [23.8103, 90.375],
      zoom: 12,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(dashboardLeafletMap);

    const allBoundsPts = [];
    const seenPins = new Set();

    const addHubMarker = (short, title, coords, color, subtitle) => {
      const key = `${coords[0].toFixed(3)},${coords[1].toFixed(3)}`;
      if (seenPins.has(key)) return;
      seenPins.add(key);
      allBoundsPts.push(coords);
      const icon = L.divIcon({
        className: "",
        html: `<div style="display:flex;align-items:center;gap:4px;white-space:nowrap;">
          <div style="width:13px;height:13px;border-radius:50%;background:${color};border:2.5px solid #ffffff;box-shadow:0 2px 6px rgba(15,23,42,0.35);flex-shrink:0;"></div>
          <span style="background:rgba(255,255,255,0.95);color:#0f172a;font-size:10px;font-weight:700;padding:1px 6px;border-radius:9999px;border:1px solid #cbd5e1;box-shadow:0 1px 4px rgba(0,0,0,0.12);">${short}</span>
        </div>`,
        iconSize: [110, 20],
        iconAnchor: [7, 10],
      });
      L.marker(coords, { icon })
        .bindPopup(`<strong style="color:#0f172a;">${title}</strong><br><span style="color:#0284c7;font-size:11px;font-weight:600;">${subtitle}</span>`)
        .addTo(dashboardLeafletMap);
    };

    // 1. Dynamic Active Corridors from PostgreSQL
    (corridors || []).forEach((c) => {
      const parts = String(c.name || "").split(/\s*(?:-|–|↔|to)\s*/i).filter(Boolean);
      if (parts.length >= 2) {
        const p1 = resolveCoordinates(parts[0]);
        const p2 = resolveCoordinates(parts[parts.length - 1]);
        if (p1[0] !== p2[0] || p1[1] !== p2[1]) {
          L.polyline([p1, p2], { color: "#10b981", weight: 3.5, opacity: 0.9, dashArray: "6, 6" })
            .bindPopup(`<strong style="color:#0f172a;">${c.name}</strong><br><span style="color:#475569;font-size:12px;">${c.active_rides} Active • ${c.completed_rides} Completed • ৳${c.avg_fare} avg</span>`)
            .addTo(dashboardLeafletMap);
          addHubMarker(parts[0], parts[0], p1, "#f59e0b", "Corridor Endpoint");
          addHubMarker(parts[parts.length - 1], parts[parts.length - 1], p2, "#f59e0b", "Corridor Endpoint");
        }
      }
    });

    // 2. Dynamic University Hubs from PostgreSQL
    (universities || []).forEach((u) => {
      if (!u.is_active) return;
      const lookup = `${u.slug || ""} ${u.name || ""}`;
      const coords = resolveCoordinates(lookup);
      // Only plot universities that resolve to a specific campus coordinate (not generic fallback)
      if (coords[0] !== 23.7771 || coords[1] !== 90.3994) {
        const short = (u.slug || u.name || "UNI").toUpperCase();
        addHubMarker(
          short,
          u.name,
          coords,
          "#0284c7",
          `${u.total_students || 0} Students • ${u.active_riders || 0} Riders • ${u.total_rides || 0} Rides`
        );
      }
    });

    if (allBoundsPts.length > 0) {
      dashboardLeafletMap.fitBounds(L.latLngBounds(allBoundsPts), { padding: [36, 48] });
    }
    setTimeout(() => dashboardLeafletMap && dashboardLeafletMap.invalidateSize(), 150);
  }

  const container = document.getElementById("dashboard-corridor-cards-container");
  if (!container) return;

  if (!corridors || corridors.length === 0) {
    container.innerHTML = `
      <div style="background: var(--bg-subtle); border-radius: var(--radius-md); padding: 1rem; text-align: center; color: var(--text-muted); font-size: 0.75rem;">
        No active campus corridors configured yet.
      </div>
    `;
    return;
  }

  container.innerHTML = corridors.slice(0, 3).map((c, idx) => {
    const badgeColor = idx === 0 ? "#10b981" : idx === 1 ? "#0284c7" : "#d97706";
    const badgeBg = idx === 0 ? "rgba(16, 185, 129, 0.15)" : idx === 1 ? "rgba(2, 132, 199, 0.15)" : "rgba(245, 158, 11, 0.15)";

    return `
      <div style="background: var(--bg-subtle); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.75rem 0.85rem;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.25rem;">
          <div style="font-weight: 700; color: var(--text-main); font-size: 0.8rem;">${c.name}</div>
          <span class="badge" style="background: ${badgeBg}; color: ${badgeColor}; font-weight: 700; font-size: 0.65rem; padding: 0.1rem 0.35rem;">
            ${c.peak_demand} Demand
          </span>
        </div>
        <div style="font-size: 0.72rem; color: var(--text-muted);">${c.university_name} academic transit corridor.</div>
        <div style="display: flex; justify-content: space-between; font-size: 0.7rem; color: var(--text-light); margin-top: 0.45rem; border-top: 1px solid var(--border-subtle); padding-top: 0.35rem;">
          <span>Active: <strong style="color: var(--text-main);">${c.active_rides} Rides</strong></span>
          <span>Completed: <strong style="color: var(--text-main);">${c.completed_rides} Trips</strong></span>
          <span>Fare: <strong style="color: #38b6ff;">৳ ${c.avg_fare} shared</strong></span>
        </div>
      </div>
    `;
  }).join("");
}

function renderAlerts(alerts) {
  const container = document.getElementById("dashboard-alerts-container");
  const countBadge = document.getElementById("alerts-count-badge");
  if (!container) return;

  if (!alerts || alerts.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 1.5rem; color: var(--text-muted); font-size: 0.75rem;">
        All systems optimal. No critical alerts pending.
      </div>
    `;
    if (countBadge) countBadge.textContent = "0 Actionable";
    return;
  }

  if (countBadge) countBadge.textContent = `${alerts.length} Actionable`;

  const borderColors = {
    high: "#ef4444",
    medium: "#f59e0b",
    low: "#0284c7",
  };

  const icons = {
    high: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,
    medium: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`,
    low: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
  };

  container.innerHTML = alerts.map(a => {
    const borderColor = borderColors[a.priority] || "#0284c7";
    const icon = icons[a.priority] || "ℹ️";

    return `
      <div class="admin-alert-item" style="border-left: 3px solid ${borderColor};">
        <span style="font-size: 1rem; line-height: 1;">${icon}</span>
        <div style="flex: 1;">
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <strong style="font-size: 0.78rem; color: var(--text-main);">${a.title}</strong>
            <span style="font-size: 0.65rem; color: var(--text-light);">${a.timestamp}</span>
          </div>
          <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 0.1rem;">${a.description}</div>
          ${a.action_href ? `
            <div style="margin-top: 0.25rem;">
              <a href="${a.action_href}" style="font-size: 0.68rem; font-weight: 700; color: #38b6ff; text-decoration: none;">${a.action_label || "View Details"} →</a>
            </div>
          ` : ""}
        </div>
      </div>
    `;
  }).join("");
}

function renderActivityTimeline(activities) {
  const container = document.getElementById("dashboard-activity-container");
  if (!container) return;

  if (!activities || activities.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 1.5rem; color: var(--text-muted); font-size: 0.75rem;">
        No recent audit events logged.
      </div>
    `;
    return;
  }

  const nodeColors = {
    university_added: "#38b6ff",
    verification_pending: "#f59e0b",
    rider_verification_approved: "#10b981",
    ride_completed: "#0284c7",
    system_health: "#0284c7",
  };

  container.innerHTML = activities.slice(0, 5).map(act => {
    const color = nodeColors[act.event_type] || "#38b6ff";
    return `
      <div class="admin-timeline-item">
        <div class="admin-timeline-node" style="border-color: ${color};">
          <span style="display: block; width: 6px; height: 6px; border-radius: 50%; background: ${color};"></span>
        </div>
        <div>
          <div style="font-weight: 700; color: var(--text-main); font-size: 0.78rem;">${act.title}</div>
          <div style="color: var(--text-muted); font-size: 0.72rem;">${act.description}</div>
          <div style="color: var(--text-light); font-size: 0.68rem; margin-top: 0.1rem;">
            ${act.time_ago} • ${act.university_name || "Platform Central"}
          </div>
        </div>
      </div>
    `;
  }).join("");
}

function renderUniversityNetwork(universities, stats) {
  const setTxt = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setTxt("uni-summary-unis", `${stats.active_tenants || universities.length} Campuses Live`);
  setTxt("uni-summary-students", `${(stats.verified_users || 0).toLocaleString()} Commuters`);
  setTxt("uni-summary-riders", `${(stats.total_riders || 0).toLocaleString()} Bikers`);
  setTxt("uni-summary-rides", `${(stats.daily_rides || stats.total_rides || 0).toLocaleString()} / Day`);

  const tbody = document.getElementById("dashboard-unis-tbody");
  if (!tbody) return;

  if (!universities || universities.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align: center; padding: 2rem; color: var(--text-muted);">
          No university tenants configured. Click "+ Onboard Campus" to create one.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = universities.map(u => {
    const initials = (u.slug || u.name).slice(0, 4).toUpperCase();
    const color = u.primary_color || "#38b6ff";
    const statusBadge = u.is_active
      ? `<span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.68rem;">Live</span>`
      : `<span class="badge" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; font-weight: 700; font-size: 0.68rem;">Inactive</span>`;

    return `
      <tr>
        <td>
          <div style="display: flex; align-items: center; gap: 0.55rem;">
            <div style="width: 28px; height: 28px; border-radius: var(--radius-sm); background: ${color}20; color: ${color}; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.72rem;">
              ${initials}
            </div>
            <div>
              <div style="font-weight: 700; color: var(--text-main); font-size: 0.82rem;">${u.name}</div>
              <div style="font-size: 0.7rem; color: var(--text-muted);">${u.slug.toUpperCase()} Partition</div>
            </div>
          </div>
        </td>
        <td><code style="font-size: 0.72rem; background: var(--bg-subtle); padding: 0.1rem 0.35rem; border-radius: 4px;">${u.slug}</code></td>
        <td><code style="font-size: 0.72rem; background: var(--bg-subtle); padding: 0.1rem 0.35rem; border-radius: 4px;">@${u.email_domain}</code></td>
        <td><strong style="color: var(--text-main);">${u.user_count || 0}</strong></td>
        <td><strong style="color: #f59e0b;">${u.rider_count || 0}</strong></td>
        <td><strong style="color: #10b981;">${u.rides_count || 0}</strong></td>
        <td>${statusBadge}</td>
        <td style="text-align: right;">
          <a href="#/admin/universities" class="btn btn-outline btn-sm" style="font-size: 0.7rem; padding: 0.2rem 0.5rem; text-decoration: none;">Manage</a>
        </td>
      </tr>
    `;
  }).join("");
}

function renderExecutiveInsights(stats) {
  const topCampus = document.getElementById("insight-top-campus");
  const peakWin = document.getElementById("insight-peak-window");
  const safety = document.getElementById("insight-safety-score");

  const campuses = stats.active_tenants ?? stats.total_universities;
  if (topCampus) topCampus.textContent = campuses !== undefined ? `${campuses} Campuses Live` : "--";
  if (peakWin) peakWin.textContent = stats.operational_insights?.peak_window || "N/A";
  if (safety) safety.textContent = stats.safety_compliance_rate !== undefined ? `${stats.safety_compliance_rate}% Optimal` : "--";
}

function renderRecentUsers(users) {
  const tbody = document.getElementById("dashboard-recent-users-tbody");
  if (!tbody) return;

  if (!users || users.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; padding: 2rem; color: var(--text-muted);">
          No registered commuters found.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = users.slice(0, 6).map(u => {
    const initials = (u.full_name || u.username || "U").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
    const isRider = u.is_rider || u.role === "rider";
    const roleBadge = isRider
      ? `<span class="badge badge-accent" style="font-size: 0.68rem;">Rider</span>`
      : `<span class="badge badge-secondary" style="font-size: 0.68rem;">Passenger</span>`;

    const isPending = !u.is_email_verified || u.rider_verification_status === "pending";
    const verifBadge = isPending
      ? `<span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #d97706; font-size: 0.68rem;">Pending Review</span>`
      : `<span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-size: 0.68rem;">Verified</span>`;

    const statusBadge = u.is_active !== false
      ? `<span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-size: 0.68rem;">Active</span>`
      : `<span class="badge" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; font-size: 0.68rem;">Suspended</span>`;

    const joinDate = u.created_at ? new Date(u.created_at).toLocaleDateString() : "Recent";
    const uniName = u.university_name || "Campus Member";

    return `
      <tr>
        <td>
          <div style="display: flex; align-items: center; gap: 0.6rem;">
            <div style="width: 28px; height: 28px; border-radius: 50%; background: var(--bg-subtle); color: var(--text-main); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.74rem;">
              ${initials}
            </div>
            <div>
              <div style="font-weight: 700; color: var(--text-main); font-size: 0.82rem;">${u.full_name || u.username}</div>
              <div style="font-size: 0.7rem; color: var(--text-muted);">${u.email}</div>
            </div>
          </div>
        </td>
        <td style="font-size: 0.78rem;">${uniName}</td>
        <td>${roleBadge}</td>
        <td>${verifBadge}</td>
        <td style="font-size: 0.76rem; color: var(--text-muted);">${joinDate}</td>
        <td>${statusBadge}</td>
        <td style="text-align: right;">
          <button class="btn btn-outline btn-sm btn-inspect-user" data-user-id="${u.id}" style="font-size: 0.7rem; padding: 0.2rem 0.5rem; cursor: pointer;">
            Inspect
          </button>
        </td>
      </tr>
    `;
  }).join("");

  // Attach click listeners to inspect buttons
  tbody.querySelectorAll(".btn-inspect-user").forEach(btn => {
    btn.addEventListener("click", () => {
      const userId = btn.dataset.userId;
      if (userId) openInspectUserModal(userId);
    });
  });
}

/**
 * Modal: Real User Inspection & Administrative Operations
 */
async function openInspectUserModal(userId) {
  const container = document.getElementById("admin-dashboard-modal-container");
  if (!container) return;

  container.innerHTML = `
    <div class="admin-modal-overlay">
      <div class="admin-modal-container" style="max-width: 480px;">
        <div class="admin-modal-header">
          <h3 style="margin: 0; font-size: 1rem; font-weight: 800;">Commuter Profile Inspection</h3>
          <button id="modal-close-btn" style="background: none; border: none; font-size: 1.25rem; cursor: pointer; color: var(--text-muted);">&times;</button>
        </div>
        <div class="admin-modal-body" style="padding: 1.25rem;">
          <div style="text-align: center; padding: 1.5rem; color: var(--text-muted);">
            Loading commuter details...
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById("modal-close-btn")?.addEventListener("click", () => {
    container.innerHTML = "";
  });

  try {
    const user = await AdminService.getUserDetail(userId);
    const body = container.querySelector(".admin-modal-body");
    if (!body) return;

    const initials = (user.full_name || user.username || "U").slice(0, 2).toUpperCase();
    const isPendingRider = user.rider_verification_status === "pending";
    const isUnverifiedEmail = !user.is_email_verified;

    body.innerHTML = `
      <div style="display: flex; align-items: center; gap: 0.85rem; margin-bottom: 1rem; padding-bottom: 0.85rem; border-bottom: 1px solid var(--border-subtle);">
        <div style="width: 44px; height: 44px; border-radius: 50%; background: rgba(56, 182, 255, 0.15); color: #38b6ff; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1rem;">
          ${initials}
        </div>
        <div>
          <div style="font-weight: 800; font-size: 0.95rem; color: var(--text-main);">${user.full_name}</div>
          <div style="font-size: 0.74rem; color: var(--text-muted);">${user.email}</div>
          <div style="font-size: 0.72rem; color: var(--text-light); margin-top: 0.15rem;">ID: ${user.student_id || "N/A"} • ${user.university_name || "University Member"}</div>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem; font-size: 0.75rem; margin-bottom: 1.15rem;">
        <div style="background: var(--bg-subtle); padding: 0.5rem 0.65rem; border-radius: var(--radius-sm);">
          <span style="color: var(--text-light);">Role:</span> <strong style="color: var(--text-main); text-transform: capitalize;">${user.role}</strong>
        </div>
        <div style="background: var(--bg-subtle); padding: 0.5rem 0.65rem; border-radius: var(--radius-sm);">
          <span style="color: var(--text-light);">Rider Status:</span> <strong style="color: ${user.is_rider ? '#10b981' : '#f59e0b'};">${user.rider_verification_status}</strong>
        </div>
        <div style="background: var(--bg-subtle); padding: 0.5rem 0.65rem; border-radius: var(--radius-sm);">
          <span style="color: var(--text-light);">Email Verified:</span> <strong style="color: ${user.is_email_verified ? '#10b981' : '#ef4444'};">${user.is_email_verified ? 'Yes' : 'Pending'}</strong>
        </div>
        <div style="background: var(--bg-subtle); padding: 0.5rem 0.65rem; border-radius: var(--radius-sm);">
          <span style="color: var(--text-light);">Account:</span> <strong style="color: ${user.is_active ? '#10b981' : '#ef4444'};">${user.is_active ? 'Active' : 'Suspended'}</strong>
        </div>
      </div>

      ${user.driving_license_number ? `
        <div style="background: rgba(2, 132, 199, 0.08); border: 1px solid rgba(2, 132, 199, 0.2); padding: 0.65rem 0.85rem; border-radius: var(--radius-sm); font-size: 0.74rem; margin-bottom: 1rem;">
          <div style="font-weight: 700; color: #0284c7; margin-bottom: 0.2rem;">Driving License Credentials:</div>
          <div>Number: <strong>${user.driving_license_number}</strong> • Expiry: <strong>${user.driving_license_expiry || 'N/A'}</strong></div>
        </div>
      ` : ""}

      <div style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); margin-bottom: 0.5rem;">
        Administrative Operations
      </div>

      <div style="display: flex; flex-direction: column; gap: 0.45rem;">
        ${isPendingRider ? `
          <div style="display: flex; gap: 0.45rem;">
            <button id="btn-approve-rider" class="btn btn-primary btn-sm" style="flex: 1; font-weight: 700; font-size: 0.74rem;">Approve Rider License</button>
            <button id="btn-reject-rider" class="btn btn-outline btn-sm" style="flex: 1; font-weight: 700; font-size: 0.74rem; color: #ef4444; border-color: #ef4444;">Reject License</button>
          </div>
        ` : ""}

        ${isUnverifiedEmail ? `
          <button id="btn-verify-email" class="btn btn-outline btn-sm" style="font-weight: 700; font-size: 0.74rem; color: #10b981; border-color: #10b981;">
            Verify Institutional Email
          </button>
        ` : ""}

        <button id="btn-toggle-status" class="btn btn-outline btn-sm" style="font-weight: 700; font-size: 0.74rem; color: ${user.is_active ? '#ef4444' : '#10b981'}; border-color: ${user.is_active ? '#ef4444' : '#10b981'};">
          ${user.is_active ? 'Suspend Account' : 'Reactivate Account'}
        </button>
      </div>
    `;

    // Bind action buttons
    document.getElementById("btn-approve-rider")?.addEventListener("click", async () => {
      try {
        await AdminService.reviewRiderVerification(userId, "approved", "Approved from dashboard inspect");
        showAdminToast(`Rider privileges approved for ${user.full_name}`, "success");
        container.innerHTML = "";
        await loadDashboardData();
      } catch (err) {
        showAdminToast(err.message, "error");
      }
    });

    document.getElementById("btn-reject-rider")?.addEventListener("click", async () => {
      try {
        await AdminService.reviewRiderVerification(userId, "rejected", "Document audit failed");
        showAdminToast(`Rider application rejected for ${user.full_name}`, "warning");
        container.innerHTML = "";
        await loadDashboardData();
      } catch (err) {
        showAdminToast(err.message, "error");
      }
    });

    document.getElementById("btn-verify-email")?.addEventListener("click", async () => {
      try {
        await AdminService.verifyUserEmail(userId);
        showAdminToast(`Email verified for ${user.email}`, "success");
        container.innerHTML = "";
        await loadDashboardData();
      } catch (err) {
        showAdminToast(err.message, "error");
      }
    });

    document.getElementById("btn-toggle-status")?.addEventListener("click", async () => {
      try {
        await AdminService.toggleUserStatus(userId, !user.is_active);
        showAdminToast(`Account ${user.is_active ? 'suspended' : 'reactivated'} successfully`, "info");
        container.innerHTML = "";
        await loadDashboardData();
      } catch (err) {
        showAdminToast(err.message, "error");
      }
    });

  } catch (err) {
    showAdminToast("Failed to load user details", "error");
    container.innerHTML = "";
  }
}

/**
 * Modal: Real University Tenant Onboarding (+ Onboard Campus)
 */
function openAddUniversityModal() {
  const container = document.getElementById("admin-dashboard-modal-container");
  if (!container) return;

  container.innerHTML = `
    <div class="admin-modal-overlay">
      <div class="admin-modal-container" style="max-width: 440px;">
        <div class="admin-modal-header">
          <h3 style="margin: 0; font-size: 1rem; font-weight: 800;">Onboard University Campus</h3>
          <button id="uni-modal-close" style="background: none; border: none; font-size: 1.25rem; cursor: pointer; color: var(--text-muted);">&times;</button>
        </div>
        <form id="add-uni-form" style="padding: 1.25rem; display: flex; flex-direction: column; gap: 0.85rem;">
          <div>
            <label style="display: block; font-size: 0.75rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.25rem;">University Name *</label>
            <input type="text" id="uni-form-name" placeholder="e.g. Shahjalal University of Science and Technology" required
                   style="width: 100%; padding: 0.5rem 0.65rem; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 0.8rem;" />
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.65rem;">
            <div>
              <label style="display: block; font-size: 0.75rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.25rem;">Slug Identifier *</label>
              <input type="text" id="uni-form-slug" placeholder="e.g. sust" required
                     style="width: 100%; padding: 0.5rem 0.65rem; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 0.8rem;" />
            </div>
            <div>
              <label style="display: block; font-size: 0.75rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.25rem;">Email Domain *</label>
              <input type="text" id="uni-form-domain" placeholder="e.g. sust.edu" required
                     style="width: 100%; padding: 0.5rem 0.65rem; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 0.8rem;" />
            </div>
          </div>

          <div>
            <label style="display: block; font-size: 0.75rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.25rem;">Brand Primary Color</label>
            <div style="display: flex; gap: 0.5rem; align-items: center;">
              <input type="color" id="uni-form-color" value="#059669" style="width: 38px; height: 32px; border: none; cursor: pointer; border-radius: 4px;" />
              <span style="font-size: 0.75rem; color: var(--text-muted);">Institutional portal accent</span>
            </div>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 0.5rem;">
            <button type="button" id="uni-modal-cancel" class="btn btn-outline btn-sm" style="font-size: 0.75rem; padding: 0.35rem 0.75rem;">Cancel</button>
            <button type="submit" id="uni-form-submit" class="btn btn-primary btn-sm" style="font-size: 0.75rem; padding: 0.35rem 0.85rem; font-weight: 700;">+ Onboard Tenant</button>
          </div>
        </form>
      </div>
    </div>
  `;

  const close = () => { container.innerHTML = ""; };
  document.getElementById("uni-modal-close")?.addEventListener("click", close);
  document.getElementById("uni-modal-cancel")?.addEventListener("click", close);

  const form = document.getElementById("add-uni-form");
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("uni-form-name")?.value.trim();
    const slug = document.getElementById("uni-form-slug")?.value.trim().toLowerCase();
    const email_domain = document.getElementById("uni-form-domain")?.value.trim().toLowerCase();
    const primary_color = document.getElementById("uni-form-color")?.value || "#059669";
    const submitBtn = document.getElementById("uni-form-submit");

    if (!name || !slug || !email_domain) return;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Creating...";
    }

    try {
      await AdminService.createUniversity({
        name,
        slug,
        email_domain,
        primary_color,
        is_active: true,
      });
      showAdminToast(`University tenant '${name}' onboarded successfully!`, "success");
      close();
      await loadDashboardData();
    } catch (err) {
      showAdminToast(err.message, "error");
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "+ Onboard Tenant";
      }
    }
  });
}
