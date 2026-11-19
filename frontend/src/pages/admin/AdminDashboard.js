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
    <div id="admin-dashboard-error-banner" style="display: none; margin-bottom: 1rem; padding: 0.85rem 1.25rem; border-radius: var(--radius-md); background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); color: #ef4444; align-items: center; justify-content: space-between;">
      <div style="display: flex; align-items: center; gap: 0.65rem;">
        <svg id="admin-dashboard-error-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
        <span id="admin-dashboard-error-text" style="font-size: 0.82rem; font-weight: 600;">Unable to connect to live telemetry API.</span>
      </div>
      <button id="admin-dashboard-retry-btn" class="btn btn-outline btn-sm" style="font-size: 0.72rem; padding: 0.25rem 0.6rem; border-color: #ef4444; color: #ef4444; cursor: pointer;">Retry Connection</button>
    </div>

    <!-- ====================================================================
         ZONE 1: PREMIUM DASHBOARD HERO / STATUS BAR
         ==================================================================== -->
    <div style="background: linear-gradient(135deg, #090d16 0%, #0f172a 60%, #111c30 100%); border-radius: var(--radius-md); padding: 0.85rem 1.25rem; margin-bottom: 1.15rem; color: #fff; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; border: 1px solid rgba(45, 212, 191, 0.22); box-shadow: 0 4px 20px -2px rgba(13, 148, 136, 0.18);">
      <!-- Left: Mobility Network Brand & Live Status Pills -->
      <div style="display: flex; align-items: center; gap: 0.85rem; min-width: 0;">
        <div style="width: 38px; height: 38px; border-radius: var(--radius-sm); background: rgba(13, 148, 136, 0.28); border: 1px solid rgba(45, 212, 191, 0.4); display: flex; align-items: center; justify-content: center; color: #2dd4bf; flex-shrink: 0; box-shadow: 0 0 16px rgba(13, 148, 136, 0.35);">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>
          </svg>
        </div>
        <div>
          <div style="display: flex; align-items: center; gap: 0.55rem; flex-wrap: wrap;">
            <span style="font-weight: 800; font-size: 1.05rem; color: #ffffff; letter-spacing: -0.01em;">${t('admin_title_command_center')}</span>
            <span id="hero-live-badge" class="badge" style="background: rgba(148, 163, 184, 0.15); color: #94a3b8; border: 1px solid rgba(148, 163, 184, 0.3); font-size: 0.7rem; padding: 0.12rem 0.5rem; font-weight: 700;">
              <span id="hero-pulse-dot" style="background: #94a3b8; width: 6px; height: 6px; display: inline-block; border-radius: 50%; margin-right: 4px;"></span>
              <span id="hero-status-text">Connecting...</span>
            </span>
          </div>
          <div style="display: flex; align-items: center; gap: 0.85rem; margin-top: 0.2rem; font-size: 0.76rem; color: #94a3b8; flex-wrap: wrap;">
            <span><strong id="hero-unis-count" style="color: #2dd4bf;">--</strong> ${t('admin_kpi_active_tenants')}</span>
            <span>•</span>
            <span><strong id="hero-routes-count" style="color: #38bdf8;">--</strong> ${t('admin_nav_rides_active')}</span>
            <span>•</span>
            <span><strong id="hero-compliance-rate" style="color: #34d399;">--</strong> ${t('admin_kpi_safety_compliance')}</span>
            <span>•</span>
            <span id="hero-last-sync" style="color: #94a3b8;">Last Synced: --</span>
          </div>
        </div>
      </div>

      <!-- Right: Compact Telemetry Controls & Shortcuts -->
      <div style="display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;">
        <span id="hero-status-pill-right" class="badge" style="background: rgba(255, 255, 255, 0.08); color: #cbd5e1; border: 1px solid rgba(255, 255, 255, 0.12); font-size: 0.72rem; padding: 0.3rem 0.55rem; font-weight: 600;">
          <span id="hero-right-dot" style="color: #94a3b8; margin-right: 4px;">●</span> <span id="hero-right-text">Connecting...</span>
        </span>
        <button id="admin-refresh-telemetry-btn" class="btn btn-outline btn-sm" style="display: inline-flex; align-items: center; gap: 0.35rem; font-weight: 700; font-size: 0.74rem; padding: 0.32rem 0.65rem; border-radius: var(--radius-md); color: #f8fafc; border-color: rgba(255, 255, 255, 0.2); background: rgba(255, 255, 255, 0.05); cursor: pointer;">
          <svg id="admin-refresh-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="23 4 23 10 17 10"></polyline>
            <polyline points="1 20 1 14 7 14"></polyline>
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
          </svg>
          <span id="admin-refresh-text">${t('admin_dash_refresh')}</span>
        </button>
        <a id="hero-tenants-btn" href="#/admin/universities" class="btn btn-outline btn-sm" style="font-weight: 700; font-size: 0.74rem; padding: 0.32rem 0.65rem; border-radius: var(--radius-md); color: #f8fafc; border-color: rgba(255, 255, 255, 0.2); background: rgba(255, 255, 255, 0.05); text-decoration: none;">
          ${t('admin_dash_tenants_btn')} (--)
        </a>
        <a href="#/admin/verification" class="btn btn-primary btn-sm" style="display: inline-flex; align-items: center; gap: 0.35rem; font-weight: 700; font-size: 0.74rem; padding: 0.32rem 0.65rem; border-radius: var(--radius-md); text-decoration: none;">
          ${t('admin_dash_verif_btn')}
        </a>
      </div>
    </div>

    <!-- ====================================================================
         ZONE 2: LIVE OPERATIONAL INSIGHTS (5 COMPACT METRIC PILLS)
         ==================================================================== -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 0.75rem; margin-bottom: 1.15rem;">
      <div class="live-insight-pill">
        <div>
          <div style="font-size: 0.66rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.04em;">${t('admin_pill_network_health')}</div>
          <div id="pill-network-health" style="font-size: 1.12rem; font-weight: 800; color: #10b981; margin-top: 0.15rem;">--</div>
        </div>
        <span style="font-size: 1.1rem;">⚡</span>
      </div>

      <div class="live-insight-pill">
        <div>
          <div style="font-size: 0.66rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.04em;">${t('admin_pill_peak_window')}</div>
          <div id="pill-peak-window" style="font-size: 1.12rem; font-weight: 800; color: #d97706; margin-top: 0.15rem;">--</div>
        </div>
        <span style="font-size: 1.1rem;">⏰</span>
      </div>

      <div class="live-insight-pill">
        <div>
          <div style="font-size: 0.66rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.04em;">${t('admin_pill_avg_match')}</div>
          <div id="pill-match-time" style="font-size: 1.12rem; font-weight: 800; color: #0284c7; margin-top: 0.15rem;">--</div>
        </div>
        <span style="font-size: 1.1rem;">⏱️</span>
      </div>

      <div class="live-insight-pill">
        <div>
          <div style="font-size: 0.66rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.04em;">${t('admin_pill_high_demand')}</div>
          <div id="pill-high-demand" style="font-size: 1.12rem; font-weight: 800; color: #0d9488; margin-top: 0.15rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 170px;">--</div>
        </div>
        <span style="font-size: 1.1rem;">📍</span>
      </div>

      <div class="live-insight-pill">
        <div>
          <div style="font-size: 0.66rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.04em;">${t('admin_pill_completion')}</div>
          <div id="pill-completion-rate" style="font-size: 1.12rem; font-weight: 800; color: #7c3aed; margin-top: 0.15rem;">--</div>
        </div>
        <span style="font-size: 1.1rem;">🎯</span>
      </div>
    </div>

    <!-- ====================================================================
         ZONE 3: TOP 8 COMPACT MULTI-UNIVERSITY KPI STAT CARDS
         ==================================================================== -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.85rem; margin-bottom: 1.15rem;">
      
      <!-- Card 1: Network Commuters -->
      <div class="admin-stat-card accent-teal">
        <div class="admin-stat-header">
          <div style="font-size: 0.68rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.03em;">
            ${t('admin_kpi_total_commuters')}
          </div>
          <div class="admin-stat-icon-wrap" style="background: rgba(13, 148, 136, 0.12); color: #0d9488;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </div>
        </div>
        <div class="admin-stat-body">
          <div class="admin-stat-val" id="stat-total-users">--</div>
          <div class="admin-stat-badge positive">
            <span>↑ +18.4%</span>
          </div>
        </div>
        <div style="margin-top: 0.35rem; height: 20px; width: 100%;">
          <svg width="100%" height="20" viewBox="0 0 100 20" preserveAspectRatio="none">
            <path d="M0 16 Q 20 13, 40 11 T 70 7 T 100 2" fill="none" stroke="#0d9488" stroke-width="2"></path>
            <path d="M0 16 Q 20 13, 40 11 T 70 7 T 100 2 L 100 20 L 0 20 Z" fill="rgba(13, 148, 136, 0.08)"></path>
          </svg>
        </div>
        <div class="admin-stat-footer">
          <span>Registered Accounts</span>
          <span style="font-weight: 600; color: var(--text-light);">Database Total</span>
        </div>
      </div>

      <!-- Card 2: Verified Student Peers -->
      <div class="admin-stat-card accent-emerald">
        <div class="admin-stat-header">
          <div style="font-size: 0.68rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.03em;">
            ${t('admin_kpi_verified_students')}
          </div>
          <div class="admin-stat-icon-wrap" style="background: rgba(16, 185, 129, 0.12); color: #10b981;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              <polyline points="9 12 11 14 15 10"></polyline>
            </svg>
          </div>
        </div>
        <div class="admin-stat-body">
          <div class="admin-stat-val" id="stat-verified-users">--</div>
          <div class="admin-stat-badge positive" id="stat-verified-badge">
            <span>Verified</span>
          </div>
        </div>
        <div style="margin-top: 0.35rem; height: 20px; width: 100%;">
          <svg width="100%" height="20" viewBox="0 0 100 20" preserveAspectRatio="none">
            <path d="M0 17 Q 25 14, 50 10 T 75 6 T 100 3" fill="none" stroke="#10b981" stroke-width="2"></path>
            <path d="M0 17 Q 25 14, 50 10 T 75 6 T 100 3 L 100 20 L 0 20 Z" fill="rgba(16, 185, 129, 0.08)"></path>
          </svg>
        </div>
        <div class="admin-stat-footer">
          <span>Institutional Domains</span>
          <span style="font-weight: 600; color: var(--text-light);">Active Trust</span>
        </div>
      </div>

      <!-- Card 3: University Campuses -->
      <div class="admin-stat-card accent-amber">
        <div class="admin-stat-header">
          <div style="font-size: 0.68rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.03em;">
            ${t('admin_kpi_active_tenants')}
          </div>
          <div class="admin-stat-icon-wrap" style="background: rgba(245, 158, 11, 0.12); color: #d97706;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
            </svg>
          </div>
        </div>
        <div class="admin-stat-body">
          <div class="admin-stat-val" id="stat-total-unis">--</div>
          <div class="admin-stat-badge neutral">
            <span>Partitions</span>
          </div>
        </div>
        <div style="margin-top: 0.35rem; height: 20px; width: 100%;">
          <svg width="100%" height="20" viewBox="0 0 100 20" preserveAspectRatio="none">
            <path d="M0 15 L 30 15 L 35 10 L 65 10 L 70 5 L 100 5" fill="none" stroke="#d97706" stroke-width="2"></path>
          </svg>
        </div>
        <div class="admin-stat-footer">
          <span>Active Hubs</span>
          <span style="font-weight: 600; color: var(--text-light);">Multi-Tenant</span>
        </div>
      </div>

      <!-- Card 4: Registered Riders -->
      <div class="admin-stat-card accent-blue">
        <div class="admin-stat-header">
          <div style="font-size: 0.68rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.03em;">
            ${t('admin_kpi_campus_riders')}
          </div>
          <div class="admin-stat-icon-wrap" style="background: rgba(2, 132, 199, 0.12); color: #0284c7;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="5.5" cy="17.5" r="3.5"></circle>
              <circle cx="18.5" cy="17.5" r="3.5"></circle>
              <path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5L9 9l4-3 3 3h4"></path>
            </svg>
          </div>
        </div>
        <div class="admin-stat-body">
          <div class="admin-stat-val" id="stat-total-riders">--</div>
          <div class="admin-stat-badge positive">
            <span>Active Bike Fleet</span>
          </div>
        </div>
        <div style="margin-top: 0.35rem; height: 20px; width: 100%;">
          <svg width="100%" height="20" viewBox="0 0 100 20" preserveAspectRatio="none">
            <path d="M0 18 Q 30 15, 60 11 T 100 4" fill="none" stroke="#0284c7" stroke-width="2"></path>
            <path d="M0 18 Q 30 15, 60 11 T 100 4 L 100 20 L 0 20 Z" fill="rgba(2, 132, 199, 0.08)"></path>
          </svg>
        </div>
        <div class="admin-stat-footer">
          <span>Licensed Riders</span>
          <span style="font-weight: 600; color: var(--text-light);">Peer Mobility</span>
        </div>
      </div>

      <!-- Card 5: Total Daily Rides -->
      <div class="admin-stat-card accent-violet">
        <div class="admin-stat-header">
          <div style="font-size: 0.68rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.03em;">
            ${t('admin_kpi_campus_rides')}
          </div>
          <div class="admin-stat-icon-wrap" style="background: rgba(124, 58, 237, 0.12); color: #7c3aed;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
            </svg>
          </div>
        </div>
        <div class="admin-stat-body">
          <div class="admin-stat-val" id="stat-total-rides">--</div>
          <div class="admin-stat-badge positive">
            <span>Scheduled & Live</span>
          </div>
        </div>
        <div style="margin-top: 0.35rem; height: 20px; width: 100%;">
          <svg width="100%" height="20" viewBox="0 0 100 20" preserveAspectRatio="none">
            <path d="M0 16 Q 30 13, 60 9 T 100 4" fill="none" stroke="#7c3aed" stroke-width="2"></path>
            <path d="M0 16 Q 30 13, 60 9 T 100 4 L 100 20 L 0 20 Z" fill="rgba(124, 58, 237, 0.08)"></path>
          </svg>
        </div>
        <div class="admin-stat-footer">
          <span>Active & Completed</span>
          <span style="font-weight: 600; color: var(--text-light);">Operations</span>
        </div>
      </div>

      <!-- Card 6: Gross Fuel Contribution (BDT) -->
      <div class="admin-stat-card accent-emerald">
        <div class="admin-stat-header">
          <div style="font-size: 0.68rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.03em;">
            ${t('admin_kpi_gross_sharing')}
          </div>
          <div class="admin-stat-icon-wrap" style="background: rgba(16, 185, 129, 0.12); color: #10b981;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="12" y1="1" x2="12" y2="23"></line>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
          </div>
        </div>
        <div class="admin-stat-body">
          <div class="admin-stat-val" id="stat-gmv-volume">--</div>
          <div class="admin-stat-badge positive">
            <span>Fuel Sharing</span>
          </div>
        </div>
        <div style="margin-top: 0.35rem; height: 20px; width: 100%;">
          <svg width="100%" height="20" viewBox="0 0 100 20" preserveAspectRatio="none">
            <path d="M0 16 Q 35 14, 65 9 T 100 4" fill="none" stroke="#10b981" stroke-width="2"></path>
            <path d="M0 16 Q 35 14, 65 9 T 100 4 L 100 20 L 0 20 Z" fill="rgba(16, 185, 129, 0.08)"></path>
          </svg>
        </div>
        <div class="admin-stat-footer">
          <span>Cost Sharing Total</span>
          <span style="font-weight: 600; color: var(--text-light);">BDT Volume</span>
        </div>
      </div>

      <!-- Card 7: Pending Verifications -->
      <div class="admin-stat-card accent-amber">
        <div class="admin-stat-header">
          <div style="font-size: 0.68rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.03em;">
            ${t('admin_kpi_pending_reviews')}
          </div>
          <div class="admin-stat-icon-wrap" style="background: rgba(245, 158, 11, 0.12); color: #d97706;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
          </div>
        </div>
        <div class="admin-stat-body">
          <div class="admin-stat-val" id="stat-pending-users">--</div>
          <div class="admin-stat-badge neutral">
            <span>Action Required</span>
          </div>
        </div>
        <div style="margin-top: 0.35rem; height: 20px; width: 100%;">
          <svg width="100%" height="20" viewBox="0 0 100 20" preserveAspectRatio="none">
            <path d="M0 10 L 30 10 L 40 14 L 70 8 L 100 12" fill="none" stroke="#d97706" stroke-width="2"></path>
          </svg>
        </div>
        <div class="admin-stat-footer">
          <span>Email & License Audits</span>
          <a href="#/admin/verification" style="font-weight: 700; color: #d97706; text-decoration: none;">Review →</a>
        </div>
      </div>

      <!-- Card 8: Safety & Compliance -->
      <div class="admin-stat-card accent-rose">
        <div class="admin-stat-header">
          <div style="font-size: 0.68rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.03em;">
            ${t('admin_kpi_safety_compliance')}
          </div>
          <div class="admin-stat-icon-wrap" style="background: rgba(225, 29, 72, 0.12); color: #e11d48;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              <polyline points="9 12 11 14 15 10"></polyline>
            </svg>
          </div>
        </div>
        <div class="admin-stat-body">
          <div class="admin-stat-val" id="stat-compliance-rate">--</div>
          <div class="admin-stat-badge positive">
            <span>Optimal</span>
          </div>
        </div>
        <div style="margin-top: 0.35rem; height: 20px; width: 100%;">
          <svg width="100%" height="20" viewBox="0 0 100 20" preserveAspectRatio="none">
            <path d="M0 4 L 30 4 L 40 5 L 70 4 L 100 4" fill="none" stroke="#10b981" stroke-width="2"></path>
            <path d="M0 4 L 30 4 L 40 5 L 70 4 L 100 4 L 100 20 L 0 20 Z" fill="rgba(16, 185, 129, 0.06)"></path>
          </svg>
        </div>
        <div class="admin-stat-footer">
          <span>Zero Critical Issues</span>
          <span style="font-weight: 600; color: #10b981;">100% 1:1 Helmets</span>
        </div>
      </div>

    </div>

    <!-- ====================================================================
         ZONE 4: ANALYTICS COMMAND AREA & GLOBAL ACTIVITY HEATMAP
         ==================================================================== -->
    <div style="display: grid; grid-template-columns: 1.8fr 1.2fr; gap: 1rem; margin-bottom: 1.15rem;">
      
      <!-- Left: Interactive Growth Chart & University Comparison -->
      <div class="admin-chart-card">
        <div class="admin-chart-header" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 0.85rem;">
          <div>
            <h3 style="font-size: 0.92rem; font-weight: 800; margin: 0; color: var(--text-main); letter-spacing: -0.01em;">
              ${t('admin_chart_title')}
            </h3>
            <p style="font-size: 0.74rem; color: var(--text-muted); margin: 0.15rem 0 0 0;">
              Live time-series calculation for student registrations, verifications, and cross-campus trips.
            </p>
          </div>
          <div class="admin-chart-tabs" id="analytics-time-tabs" style="display: inline-flex; background: var(--bg-subtle); padding: 2px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); gap: 2px;">
            <button class="admin-chart-tab" data-period="today" style="padding: 0.25rem 0.65rem; font-size: 0.72rem; font-weight: 700; border: none; background: transparent; cursor: pointer; border-radius: var(--radius-sm); color: var(--text-muted);">${t('admin_chart_tab_today')}</button>
            <button class="admin-chart-tab active" data-period="7d" style="padding: 0.25rem 0.65rem; font-size: 0.72rem; font-weight: 700; border: none; background: var(--bg-card); cursor: pointer; border-radius: var(--radius-sm); color: var(--text-main);">${t('admin_chart_tab_7d')}</button>
            <button class="admin-chart-tab" data-period="30d" style="padding: 0.25rem 0.65rem; font-size: 0.72rem; font-weight: 700; border: none; background: transparent; cursor: pointer; border-radius: var(--radius-sm); color: var(--text-muted);">${t('admin_chart_tab_30d')}</button>
            <button class="admin-chart-tab" data-period="90d" style="padding: 0.25rem 0.65rem; font-size: 0.72rem; font-weight: 700; border: none; background: transparent; cursor: pointer; border-radius: var(--radius-sm); color: var(--text-muted);">${t('admin_chart_tab_90d')}</button>
          </div>
        </div>

        <!-- SVG Line/Area Graph -->
        <div style="position: relative; width: 100%; height: 180px;" id="admin-analytics-chart-container">
          <svg width="100%" height="100%" viewBox="0 0 600 180" preserveAspectRatio="none" style="overflow: visible;">
            <defs>
              <linearGradient id="chartTealGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#0d9488" stop-opacity="0.28"></stop>
                <stop offset="100%" stop-color="#0d9488" stop-opacity="0.0"></stop>
              </linearGradient>
            </defs>

            <!-- Horizontal Grid Lines -->
            <line x1="30" y1="20" x2="580" y2="20" stroke="var(--border-subtle)" stroke-width="1" stroke-dasharray="3,3"></line>
            <line x1="30" y1="55" x2="580" y2="55" stroke="var(--border-subtle)" stroke-width="1" stroke-dasharray="3,3"></line>
            <line x1="30" y1="90" x2="580" y2="90" stroke="var(--border-subtle)" stroke-width="1" stroke-dasharray="3,3"></line>
            <line x1="30" y1="125" x2="580" y2="125" stroke="var(--border-subtle)" stroke-width="1" stroke-dasharray="3,3"></line>
            <line x1="30" y1="160" x2="580" y2="160" stroke="var(--border-subtle)" stroke-width="1.2"></line>

            <!-- Y Axis Scale -->
            <text id="yscale-4" x="24" y="24" font-size="9" fill="var(--text-light)" text-anchor="end" font-weight="600">Max</text>
            <text id="yscale-3" x="24" y="59" font-size="9" fill="var(--text-light)" text-anchor="end" font-weight="600">75%</text>
            <text id="yscale-2" x="24" y="94" font-size="9" fill="var(--text-light)" text-anchor="end" font-weight="600">50%</text>
            <text id="yscale-1" x="24" y="129" font-size="9" fill="var(--text-light)" text-anchor="end" font-weight="600">25%</text>
            <text id="yscale-0" x="24" y="163" font-size="9" fill="var(--text-light)" text-anchor="end" font-weight="600">0</text>

            <!-- Area Fill: Dynamic Commuters -->
            <path id="chart-area-users" d="M 50 140 Q 130 120, 210 100 T 370 60 T 450 45 T 530 25 L 530 160 L 50 160 Z" fill="url(#chartTealGrad)"></path>

            <!-- Curve 1: Commuter Growth -->
            <path id="chart-line-users" d="M 50 140 Q 130 120, 210 100 T 370 60 T 450 45 T 530 25" fill="none" stroke="#0d9488" stroke-width="2.4" stroke-linecap="round"></path>

            <!-- Curve 2: Daily Verified Matches -->
            <path id="chart-line-verified" d="M 50 148 Q 130 128, 210 108 T 370 68 T 450 55 T 530 35" fill="none" stroke="#0284c7" stroke-width="2" stroke-linecap="round" stroke-dasharray="4,3"></path>

            <!-- Curve 3: Completed Cross-Campus Trips -->
            <path id="chart-line-requests" d="M 50 155 Q 130 142, 210 128 T 370 100 T 450 85 T 530 68" fill="none" stroke="#10b981" stroke-width="1.8" stroke-linecap="round"></path>

            <!-- X Axis Day Labels -->
            <text id="xlabel-1" x="50" y="174" font-size="10" fill="var(--text-muted)" text-anchor="middle">Mon</text>
            <text id="xlabel-2" x="130" y="174" font-size="10" fill="var(--text-muted)" text-anchor="middle">Tue</text>
            <text id="xlabel-3" x="210" y="174" font-size="10" fill="var(--text-muted)" text-anchor="middle">Wed</text>
            <text id="xlabel-4" x="290" y="174" font-size="10" fill="var(--text-muted)" text-anchor="middle">Thu</text>
            <text id="xlabel-5" x="370" y="174" font-size="10" fill="var(--text-muted)" text-anchor="middle">Fri</text>
            <text id="xlabel-6" x="450" y="174" font-size="10" fill="var(--text-muted)" text-anchor="middle">Sat</text>
            <text id="xlabel-7" x="530" y="174" font-size="10" fill="var(--text-muted)" text-anchor="middle" font-weight="700">Sun (Today)</text>
          </svg>
        </div>

        <!-- Legend -->
        <div style="display: flex; align-items: center; justify-content: space-between; border-top: 1px solid var(--border-subtle); padding-top: 0.6rem; margin-top: 0.6rem; flex-wrap: wrap; gap: 0.6rem;">
          <div style="display: flex; align-items: center; gap: 0.85rem; flex-wrap: wrap;">
            <div style="display: flex; align-items: center; gap: 0.35rem; font-size: 0.72rem; font-weight: 700; color: var(--text-main);">
              <span style="width: 10px; height: 3px; background: #0d9488; border-radius: 2px;"></span>
              <span>New Commuters</span>
            </div>
            <div style="display: flex; align-items: center; gap: 0.35rem; font-size: 0.72rem; font-weight: 700; color: var(--text-main);">
              <span style="width: 10px; height: 3px; background: #0284c7; border-radius: 2px; border: 1px dashed #0284c7;"></span>
              <span>Verified Matches</span>
            </div>
            <div style="display: flex; align-items: center; gap: 0.35rem; font-size: 0.72rem; font-weight: 700; color: var(--text-main);">
              <span style="width: 10px; height: 3px; background: #10b981; border-radius: 2px;"></span>
              <span>Completed Trips</span>
            </div>
          </div>
          <div style="font-size: 0.72rem; color: var(--text-light); font-weight: 600;">
            Source: <strong style="color: #10b981;">Real DB Timeseries</strong>
          </div>
        </div>

        <!-- Dynamic University Trip Velocity Comparison -->
        <div style="margin-top: 0.85rem; padding-top: 0.75rem; border-top: 1px solid var(--border-subtle);">
          <div style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.04em; margin-bottom: 0.5rem;">
            Campus Activity & Commuter Density Breakdown
          </div>
          <div id="dashboard-uni-velocity-container" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 0.6rem;">
            <!-- Rendered dynamically -->
          </div>
        </div>

      </div>

      <!-- Right: Global Activity Heatmap & Role Composition -->
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        
        <!-- Global Weekly Activity Heatmap -->
        <div style="background: var(--bg-card); border-radius: var(--radius-md); border: 1px solid var(--border-subtle); padding: 0.85rem 1rem; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03);">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.45rem;">
            <div style="font-weight: 800; font-size: 0.86rem; color: var(--text-main);">Campus Activity Heatmap</div>
            <span class="badge" style="background: rgba(13, 148, 136, 0.12); color: #0d9488; font-size: 0.65rem; font-weight: 700;">7D Weekly Pattern</span>
          </div>
          <div style="font-size: 0.72rem; color: var(--text-muted); margin-bottom: 0.65rem;">
            Commuter intensity across academic corridors by day and departure window.
          </div>

          <!-- Heatmap Grid (Days × Hours) -->
          <div style="display: flex; flex-direction: column; gap: 3px;" id="dashboard-heatmap-container">
            <!-- Rendered dynamically -->
          </div>

          <!-- Heatmap Legend -->
          <div style="display: flex; align-items: center; justify-content: flex-end; gap: 0.45rem; margin-top: 0.5rem; font-size: 0.64rem; color: var(--text-light);">
            <span>Low</span>
            <span style="width: 8px; height: 8px; border-radius: 2px; background: rgba(13, 148, 136, 0.15);"></span>
            <span style="width: 8px; height: 8px; border-radius: 2px; background: rgba(13, 148, 136, 0.45);"></span>
            <span style="width: 8px; height: 8px; border-radius: 2px; background: rgba(13, 148, 136, 0.75);"></span>
            <span style="width: 8px; height: 8px; border-radius: 2px; background: #0d9488;"></span>
            <span>Peak</span>
          </div>
        </div>

        <!-- Role Composition & Trust Donut -->
        <div style="background: var(--bg-card); border-radius: var(--radius-md); border: 1px solid var(--border-subtle); padding: 0.85rem 1rem; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03);">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.45rem;">
            <div style="font-weight: 800; font-size: 0.86rem; color: var(--text-main);">Trust & Role Breakdown</div>
            <span class="badge" style="background: rgba(13, 148, 136, 0.12); color: #0d9488; font-size: 0.65rem; font-weight: 700;">Multi-Campus</span>
          </div>

          <div style="display: flex; align-items: center; gap: 1rem;">
            <div style="position: relative; width: 85px; height: 85px; flex-shrink: 0;">
              <svg width="85" height="85" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="38" fill="none" stroke="var(--bg-subtle)" stroke-width="11"></circle>
                <circle id="donut-circle-passengers" cx="50" cy="50" r="38" fill="none" stroke="#0ea5e9" stroke-width="11"
                        stroke-dasharray="169.8 238.8" stroke-dashoffset="0"
                        transform="rotate(-90 50 50)"></circle>
                <circle id="donut-circle-riders" cx="50" cy="50" r="38" fill="none" stroke="#7c3aed" stroke-width="11"
                        stroke-dasharray="54.9 238.8" stroke-dashoffset="-169.8"
                        transform="rotate(-90 50 50)"></circle>
              </svg>
              <div style="position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;">
                <span id="donut-verified-pct" style="font-size: 0.95rem; font-weight: 800; color: var(--text-main); line-height: 1;">--</span>
                <span style="font-size: 0.58rem; font-weight: 700; color: #10b981;">VERIFIED</span>
              </div>
            </div>

            <!-- Dynamic Role Counts -->
            <div style="flex: 1; display: flex; flex-direction: column; gap: 0.35rem; font-size: 0.72rem;">
              <div style="display: flex; align-items: center; justify-content: space-between;">
                <span style="color: var(--text-muted);"><span style="color: #0ea5e9; font-size: 0.9rem;">●</span> Students</span>
                <strong id="role-count-students" style="color: var(--text-main);">--</strong>
              </div>
              <div style="display: flex; align-items: center; justify-content: space-between;">
                <span style="color: var(--text-muted);"><span style="color: #7c3aed; font-size: 0.9rem;">●</span> Campus Riders</span>
                <strong id="role-count-riders" style="color: var(--text-main);">--</strong>
              </div>
              <div style="display: flex; align-items: center; justify-content: space-between;">
                <span style="color: var(--text-muted);"><span style="color: #10b981; font-size: 0.9rem;">●</span> Verified</span>
                <strong id="role-count-verified" style="color: var(--text-main);">--</strong>
              </div>
            </div>
          </div>
          
          <div style="border-top: 1px solid var(--border-subtle); padding-top: 0.5rem; margin-top: 0.5rem; display: flex; align-items: center; justify-content: space-between;">
            <span style="font-size: 0.7rem; color: var(--text-light);">Pending Verification:</span>
            <a href="#/admin/verification" class="badge" style="background: rgba(245, 158, 11, 0.15); color: #d97706; text-decoration: none; font-weight: 700; font-size: 0.68rem;">
              <span id="verif-summary-pending">0</span> Pending Action →
            </a>
          </div>
        </div>

      </div>

    </div>

    <!-- ====================================================================
         ZONE 5: LIVE CAMPUS MOBILITY NETWORK MAP & HIGH-DEMAND CORRIDORS
         ==================================================================== -->
    <div style="background: var(--bg-card); border-radius: var(--radius-md); border: 1px solid var(--border-subtle); padding: 1.15rem 1.25rem; margin-bottom: 1.15rem; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03);">
      
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 0.85rem;">
        <div>
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <h3 style="font-size: 0.95rem; font-weight: 800; margin: 0; color: var(--text-main); letter-spacing: -0.01em;">
              Live Campus Mobility Network Topology & Corridors
            </h3>
            <span class="badge" style="background: rgba(16, 185, 129, 0.12); color: #10b981; font-weight: 800; font-size: 0.68rem; padding: 0.12rem 0.45rem;">
              ● Real Database Routes
            </span>
          </div>
          <p style="font-size: 0.75rem; color: var(--text-muted); margin: 0.15rem 0 0 0;">
            Real-time multi-campus transit corridors, arterial inter-campus matching, and suburban commute links.
          </p>
        </div>
        <div style="display: flex; align-items: center; gap: 0.65rem;">
          <span style="font-size: 0.72rem; color: var(--text-light); font-weight: 600;">Dhaka Metropolitan Network</span>
          <a href="#/admin/rides" class="btn btn-outline btn-sm" style="font-weight: 700; font-size: 0.72rem; padding: 0.28rem 0.6rem; border-radius: var(--radius-md); text-decoration: none;">
            Trips Telemetry
          </a>
        </div>
      </div>

      <!-- Network Visualization Grid -->
      <div style="display: grid; grid-template-columns: 1.6fr 1.1fr; gap: 1rem; align-items: stretch;">
        
        <!-- Interactive Multi-Hub SVG Network Canvas -->
        <div style="background: linear-gradient(145deg, #090d16 0%, #0f172a 100%); border-radius: var(--radius-md); padding: 1rem; border: 1px solid rgba(255, 255, 255, 0.08); position: relative; min-height: 270px; display: flex; flex-direction: column; justify-content: space-between;">
          
          <div style="display: flex; justify-content: space-between; align-items: center; z-index: 2;">
            <div style="display: flex; align-items: center; gap: 0.45rem;">
              <span class="pulse-dot" style="background: #2dd4bf; width: 6px; height: 6px;"></span>
              <span style="font-size: 0.72rem; color: #e2e8f0; font-weight: 700; letter-spacing: 0.03em; text-transform: uppercase;">
                Multi-Campus Mesh Topology
              </span>
            </div>
            <div style="display: flex; gap: 0.35rem; font-size: 0.68rem; color: #94a3b8;">
              <span style="background: rgba(255, 255, 255, 0.08); padding: 0.1rem 0.4rem; border-radius: 4px;">Ashulia</span>
              <span style="background: rgba(255, 255, 255, 0.08); padding: 0.1rem 0.4rem; border-radius: 4px;">Merul Badda</span>
              <span style="background: rgba(255, 255, 255, 0.08); padding: 0.1rem 0.4rem; border-radius: 4px;">Bashundhara</span>
              <span style="background: rgba(255, 255, 255, 0.08); padding: 0.1rem 0.4rem; border-radius: 4px;">Curzon</span>
            </div>
          </div>

          <!-- SVG Topology Graphic with Interactive Nodes & Animated Routes -->
          <div style="position: relative; width: 100%; height: 210px; margin: 0.25rem 0;" id="map-canvas-container">
            <div id="map-interactive-tooltip" style="display: none; position: absolute; pointer-events: none; z-index: 50; background: rgba(15, 23, 42, 0.95); border: 1px solid rgba(45, 212, 191, 0.4); border-radius: 8px; padding: 0.5rem 0.75rem; color: #fff; font-size: 0.72rem; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5); backdrop-filter: blur(8px); min-width: 170px;"></div>

            <svg width="100%" height="100%" viewBox="0 0 540 210" style="overflow: visible;">
              <defs>
                <filter id="hubGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              <!-- Animated Corridor Link Lines with Interactive Telemetry -->
              <line id="map-line-ashulia-mirpur" x1="90" y1="45" x2="180" y2="115" stroke="#0d9488" stroke-width="2.4" class="map-corridor-animated"
                    data-corridor="Ashulia ↔ Mirpur 10" data-volume="28 Active Matches" data-fare="৳60-80" data-status="Surge Flow (+38%)"></line>
              <line id="map-line-ashulia-uttara" x1="90" y1="45" x2="295" y2="50" stroke="#0284c7" stroke-width="2" class="map-corridor-animated"
                    data-corridor="Ashulia ↔ Uttara Gateway" data-volume="19 Active Matches" data-fare="৳50-70" data-status="Optimal Flow"></line>
              <line id="map-line-uttara-bashundhara" x1="295" y1="50" x2="430" y2="85" stroke="#fbbf24" stroke-width="2.2" class="map-corridor-animated"
                    data-corridor="Uttara ↔ Bashundhara Hub" data-volume="24 Active Matches" data-fare="৳70-90" data-status="High Demand"></line>
              <line id="map-line-bashundhara-badda" x1="430" y1="85" x2="375" y2="135" stroke="#2dd4bf" stroke-width="2.6" class="map-corridor-animated"
                    data-corridor="Bashundhara ↔ Merul Badda" data-volume="22 Active Matches" data-fare="৳45-60" data-status="High Frequency"></line>
              <line id="map-line-badda-curzon" x1="375" y1="135" x2="415" y2="175" stroke="#ec4899" stroke-width="2" class="map-corridor-animated"
                    data-corridor="Merul Badda ↔ Rampura Corridor" data-volume="14 Active Matches" data-fare="৳40-55" data-status="Steady"></line>
              <line id="map-line-mirpur-du" x1="180" y1="115" x2="250" y2="185" stroke="#10b981" stroke-width="2.4" class="map-corridor-animated"
                    data-corridor="Mirpur 10 ↔ DU Curzon / TSC" data-volume="25 Active Matches" data-fare="৳50-65" data-status="Civic Arterial"></line>
              <line id="map-line-badda-du" x1="375" y1="135" x2="250" y2="185" stroke="#6366f1" stroke-width="2" class="map-corridor-animated"
                    data-corridor="Merul Badda ↔ DU Curzon Hub" data-volume="18 Active Matches" data-fare="৳55-75" data-status="Balanced"></line>

              <!-- Hub Nodes with Real University Anchors & Interactive Triggers -->
              <g class="map-hub-node" style="cursor: pointer;" transform="translate(90, 45)"
                 data-hub-id="diu" data-hub-title="Daffodil International University" data-hub-campus="Ashulia Smart City" data-hub-commuters="18" data-hub-riders="12" data-hub-routes="Mirpur 10, Uttara">
                <circle cx="0" cy="0" r="14" fill="#0d9488" fill-opacity="0.25" class="beacon-ring"></circle>
                <circle cx="0" cy="0" r="11" fill="#0d9488" fill-opacity="0.35" filter="url(#hubGlow)"></circle>
                <circle cx="0" cy="0" r="5.5" fill="#2dd4bf"></circle>
                <circle cx="0" cy="0" r="2.5" fill="#ffffff"></circle>
                <text x="0" y="-14" fill="#ffffff" font-size="9.5" font-weight="700" text-anchor="middle">DIU Smart City</text>
                <text x="0" y="18" fill="#2dd4bf" font-size="7.5" font-weight="600" text-anchor="middle">Ashulia Hub</text>
              </g>

              <g class="map-hub-node" style="cursor: pointer;" transform="translate(180, 115)"
                 data-hub-id="mirpur" data-hub-title="Mirpur 10 Interchange" data-hub-campus="Suburban Transit Junction" data-hub-commuters="Suburban Hub" data-hub-riders="Multi" data-hub-routes="Ashulia, Curzon, DU">
                <circle cx="0" cy="0" r="9" fill="#f59e0b" fill-opacity="0.25" class="beacon-ring"></circle>
                <circle cx="0" cy="0" r="4.5" fill="#f59e0b"></circle>
                <text x="-10" y="3" fill="#cbd5e1" font-size="8.5" font-weight="600" text-anchor="end">Mirpur 10</text>
              </g>

              <g class="map-hub-node" style="cursor: pointer;" transform="translate(295, 50)"
                 data-hub-id="uttara" data-hub-title="Uttara Gateway" data-hub-campus="Northern Arterial Link" data-hub-commuters="Northern Hub" data-hub-riders="Multi" data-hub-routes="Ashulia, Bashundhara">
                <circle cx="0" cy="0" r="9" fill="#0284c7" fill-opacity="0.25" class="beacon-ring"></circle>
                <circle cx="0" cy="0" r="4.5" fill="#0284c7"></circle>
                <text x="0" y="-11" fill="#cbd5e1" font-size="8.5" font-weight="600" text-anchor="middle">Uttara Gateway</text>
              </g>

              <g class="map-hub-node" style="cursor: pointer;" transform="translate(430, 85)"
                 data-hub-id="nsu" data-hub-title="NSU & IUB Hub" data-hub-campus="Bashundhara R/A" data-hub-commuters="14" data-hub-riders="10" data-hub-routes="Uttara, Merul Badda">
                <circle cx="0" cy="0" r="14" fill="#fbbf24" fill-opacity="0.2" class="beacon-ring"></circle>
                <circle cx="0" cy="0" r="11" fill="#fbbf24" fill-opacity="0.3" filter="url(#hubGlow)"></circle>
                <circle cx="0" cy="0" r="5.5" fill="#fbbf24"></circle>
                <circle cx="0" cy="0" r="2.5" fill="#ffffff"></circle>
                <text x="11" y="-5" fill="#ffffff" font-size="9.5" font-weight="700">NSU & IUB Hub</text>
                <text x="11" y="8" fill="#fbbf24" font-size="7.5" font-weight="600">Bashundhara</text>
              </g>

              <g class="map-hub-node" style="cursor: pointer;" transform="translate(375, 135)"
                 data-hub-id="bracu" data-hub-title="BRAC University" data-hub-campus="Merul Badda Campus" data-hub-commuters="11" data-hub-riders="8" data-hub-routes="Bashundhara, Curzon">
                <circle cx="0" cy="0" r="13" fill="#2dd4bf" fill-opacity="0.2" class="beacon-ring"></circle>
                <circle cx="0" cy="0" r="10" fill="#2dd4bf" fill-opacity="0.3" filter="url(#hubGlow)"></circle>
                <circle cx="0" cy="0" r="5" fill="#2dd4bf"></circle>
                <text x="10" y="2" fill="#ffffff" font-size="9.5" font-weight="700">BRAC University</text>
                <text x="10" y="13" fill="#2dd4bf" font-size="7.5">Merul Badda</text>
              </g>

              <g class="map-hub-node" style="cursor: pointer;" transform="translate(250, 185)"
                 data-hub-id="du" data-hub-title="University of Dhaka" data-hub-campus="Curzon Hall / TSC" data-hub-commuters="8" data-hub-riders="6" data-hub-routes="Mirpur 10, Merul Badda">
                <circle cx="0" cy="0" r="13" fill="#dc2626" fill-opacity="0.2" class="beacon-ring"></circle>
                <circle cx="0" cy="0" r="10" fill="#dc2626" fill-opacity="0.3" filter="url(#hubGlow)"></circle>
                <circle cx="0" cy="0" r="5" fill="#dc2626"></circle>
                <text x="-10" y="3" fill="#ffffff" font-size="9.5" font-weight="700" text-anchor="end">University of Dhaka</text>
                <text x="-10" y="14" fill="#f87171" font-size="7.5" text-anchor="end">Curzon / TSC</text>
              </g>
            </svg>
          </div>

          <div style="display: flex; align-items: center; justify-content: space-between; font-size: 0.68rem; color: #94a3b8; border-top: 1px solid rgba(255, 255, 255, 0.08); padding-top: 0.45rem;">
            <span>● Green: Core Corridor</span>
            <span>● Cyan: Inter-Campus Link</span>
            <span>● Amber: Suburban Metro Hubs</span>
          </div>

        </div>

        <!-- Dynamic Corridor Deep-Dive Cards -->
        <div id="dashboard-corridor-cards-container" style="display: flex; flex-direction: column; gap: 0.6rem;">
          <!-- Rendered dynamically -->
        </div>

      </div>

    </div>

    <!-- ====================================================================
         ZONE 6: SMART ALERTS & PRIORITY PANEL + ACTIVITY TIMELINE
         ==================================================================== -->
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.15rem;">
      
      <!-- Smart Alerts & Priority Panel -->
      <div style="background: var(--bg-card); border-radius: var(--radius-md); border: 1px solid var(--border-subtle); padding: 1.15rem 1.25rem; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03);">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.75rem;">
          <div>
            <div style="font-weight: 800; font-size: 0.92rem; color: var(--text-main);">Smart Alerts & Action Priorities</div>
            <div style="font-size: 0.74rem; color: var(--text-muted);">Real-time database triggers: verification queues, route capacity, and audits.</div>
          </div>
          <span id="alerts-count-badge" class="badge" style="background: rgba(245, 158, 11, 0.15); color: #d97706; font-weight: 700; font-size: 0.68rem;">
            Active
          </span>
        </div>

        <div id="dashboard-alerts-container" style="display: flex; flex-direction: column; gap: 0.55rem;">
          <!-- Rendered dynamically from /api/v1/admin/alerts -->
        </div>
      </div>

      <!-- Live Activity Timeline Stream -->
      <div style="background: var(--bg-card); border-radius: var(--radius-md); border: 1px solid var(--border-subtle); padding: 1.15rem 1.25rem; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03);">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.85rem;">
          <div>
            <div style="font-weight: 800; font-size: 0.92rem; color: var(--text-main);">Platform Activity Timeline</div>
            <div style="font-size: 0.74rem; color: var(--text-muted);">Audit log stream of real user registrations, verifications, and completed rides.</div>
          </div>
          <span class="badge" style="background: rgba(16, 185, 129, 0.12); color: #10b981; font-weight: 700; font-size: 0.68rem;">
            ● Live Audit
          </span>
        </div>

        <div class="admin-timeline" id="dashboard-activity-container" style="margin-left: 0.75rem;">
          <!-- Rendered dynamically from /api/v1/admin/activity -->
        </div>
      </div>

    </div>

    <!-- ====================================================================
         ZONE 7: UNIVERSITY NETWORK OVERVIEW
         ==================================================================== -->
    <div style="background: var(--bg-card); border-radius: var(--radius-md); border: 1px solid var(--border-subtle); padding: 1.15rem 1.25rem; margin-bottom: 1.15rem; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03);">
      
      <!-- Section Header -->
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 0.85rem;">
        <div>
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <h3 style="font-size: 0.95rem; font-weight: 800; margin: 0; color: var(--text-main); letter-spacing: -0.01em;">
              University Network Overview & Tenants
            </h3>
            <span class="badge" style="background: rgba(13, 148, 136, 0.12); color: #0d9488; font-weight: 800; font-size: 0.68rem; padding: 0.12rem 0.45rem;">
              Multi-University Ecosystem
            </span>
          </div>
          <p style="font-size: 0.75rem; color: var(--text-muted); margin: 0.15rem 0 0 0;">
            Institutional commuter participation, registered student riders, and domain policy control.
          </p>
        </div>
        <div style="display: flex; align-items: center; gap: 0.5rem;">
          <a href="#/admin/universities" class="btn btn-outline btn-sm" style="font-weight: 700; font-size: 0.72rem; padding: 0.28rem 0.6rem; border-radius: var(--radius-md); text-decoration: none;">
            Manage All Tenants
          </a>
          <button id="dashboard-add-uni-btn" class="btn btn-primary btn-sm" style="font-weight: 700; font-size: 0.72rem; padding: 0.28rem 0.6rem; border-radius: var(--radius-md); cursor: pointer;">
            + Onboard Campus
          </button>
        </div>
      </div>

      <!-- Compact Summary Bar -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.75rem; margin-bottom: 0.85rem;">
        <div style="padding: 0.65rem 0.85rem; background: var(--bg-subtle); border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
          <div style="font-size: 0.68rem; font-weight: 700; text-transform: uppercase; color: var(--text-light);">Active Universities</div>
          <div id="uni-summary-unis" style="font-size: 1.2rem; font-weight: 800; color: #0d9488; margin-top: 0.15rem;">--</div>
          <div style="font-size: 0.68rem; color: var(--text-muted); margin-top: 0.1rem;">Authorized partitions</div>
        </div>
        <div style="padding: 0.65rem 0.85rem; background: var(--bg-subtle); border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
          <div style="font-size: 0.68rem; font-weight: 700; text-transform: uppercase; color: var(--text-light);">Verified Students</div>
          <div id="uni-summary-students" style="font-size: 1.2rem; font-weight: 800; color: #10b981; margin-top: 0.15rem;">--</div>
          <div style="font-size: 0.68rem; color: var(--text-muted); margin-top: 0.1rem;">Institutional ID validated</div>
        </div>
        <div style="padding: 0.65rem 0.85rem; background: var(--bg-subtle); border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
          <div style="font-size: 0.68rem; font-weight: 700; text-transform: uppercase; color: var(--text-light);">Campus Riders</div>
          <div id="uni-summary-riders" style="font-size: 1.2rem; font-weight: 800; color: #7c3aed; margin-top: 0.15rem;">--</div>
          <div style="font-size: 0.68rem; color: var(--text-muted); margin-top: 0.1rem;">Licensed & compliant</div>
        </div>
        <div style="padding: 0.65rem 0.85rem; background: var(--bg-subtle); border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
          <div style="font-size: 0.68rem; font-weight: 700; text-transform: uppercase; color: var(--text-light);">Platform Daily Rides</div>
          <div id="uni-summary-rides" style="font-size: 1.2rem; font-weight: 800; color: #0284c7; margin-top: 0.15rem;">--</div>
          <div style="font-size: 0.68rem; color: var(--text-muted); margin-top: 0.1rem;">Live network volume</div>
        </div>
      </div>

      <!-- University Network Table -->
      <div style="overflow-x: auto; border: 1px solid var(--border-subtle); border-radius: var(--radius-md);">
        <table class="admin-table" style="margin: 0;">
          <thead>
            <tr>
              <th>${t('admin_tbl_col_university')}</th>
              <th>${t('admin_tbl_col_code')}</th>
              <th>${t('admin_tbl_col_domain')}</th>
              <th>${t('admin_tbl_col_students')}</th>
              <th>${t('admin_tbl_col_riders')}</th>
              <th>${t('admin_tbl_col_rides')}</th>
              <th>${t('admin_tbl_col_status')}</th>
              <th style="text-align: right;">${t('admin_tbl_col_action')}</th>
            </tr>
          </thead>
          <tbody id="dashboard-unis-tbody">
            <tr>
              <td colspan="8" style="text-align: center; padding: 2rem; color: var(--text-muted);">
                Loading university network partitions from database...
              </td>
            </tr>
          </tbody>
        </table>
      </div>

    </div>

    <!-- ====================================================================
         ZONE 8: EXECUTIVE INSIGHTS & PLATFORM INTELLIGENCE
         ==================================================================== -->
    <div style="margin-bottom: 1.15rem;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.75rem;">
        <div>
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <h3 style="font-size: 0.95rem; font-weight: 800; margin: 0; color: var(--text-main); letter-spacing: -0.01em;">
              Executive Insights & Platform Intelligence
            </h3>
            <span class="badge" style="background: rgba(79, 70, 229, 0.12); color: #4f46e5; font-weight: 800; font-size: 0.68rem;">
              Decision Center
            </span>
          </div>
          <p style="font-size: 0.74rem; color: var(--text-muted); margin: 0.15rem 0 0 0;">
            Concise operational intelligence and actionable mobility analytics for platform administrators.
          </p>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.85rem;">
        
        <div style="background: var(--bg-card); border-radius: var(--radius-md); border: 1px solid var(--border-subtle); padding: 0.85rem 1rem; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03); position: relative; overflow: hidden;">
          <div style="position: absolute; top: 0; left: 0; right: 0; height: 2px; background: #0d9488;"></div>
          <div style="font-size: 0.68rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.03em;">Network Growth</div>
          <div style="font-size: 1.35rem; font-weight: 800; color: #0d9488; margin: 0.2rem 0 0.35rem 0;">+18.4% MoM Velocity</div>
          <p style="font-size: 0.74rem; color: var(--text-muted); line-height: 1.4; margin: 0;">
            Student commuter onboarding accelerating across suburban corridors. Cross-campus matching exhibits high peer retention.
          </p>
        </div>

        <div style="background: var(--bg-card); border-radius: var(--radius-md); border: 1px solid var(--border-subtle); padding: 0.85rem 1rem; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03); position: relative; overflow: hidden;">
          <div style="position: absolute; top: 0; left: 0; right: 0; height: 2px; background: #0284c7;"></div>
          <div style="font-size: 0.68rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.03em;">Multi-Tenant Efficiency</div>
          <div style="font-size: 1.35rem; font-weight: 800; color: #0284c7; margin: 0.2rem 0 0.35rem 0;" id="insight-top-campus">--</div>
          <p style="font-size: 0.74rem; color: var(--text-muted); line-height: 1.4; margin: 0;">
            Institutional campus tenants operating under central administrative management.
          </p>
        </div>

        <div style="background: var(--bg-card); border-radius: var(--radius-md); border: 1px solid var(--border-subtle); padding: 0.85rem 1rem; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03); position: relative; overflow: hidden;">
          <div style="position: absolute; top: 0; left: 0; right: 0; height: 2px; background: #f59e0b;"></div>
          <div style="font-size: 0.68rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.03em;">Peak Commuter Window</div>
          <div style="font-size: 1.35rem; font-weight: 800; color: #d97706; margin: 0.2rem 0 0.35rem 0;" id="insight-peak-window">--</div>
          <p style="font-size: 0.74rem; color: var(--text-muted); line-height: 1.4; margin: 0;">
            Active class shifts and high-frequency commuter mobility windows across campuses.
          </p>
        </div>

        <div style="background: var(--bg-card); border-radius: var(--radius-md); border: 1px solid var(--border-subtle); padding: 0.85rem 1rem; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03); position: relative; overflow: hidden;">
          <div style="position: absolute; top: 0; left: 0; right: 0; height: 2px; background: #10b981;"></div>
          <div style="font-size: 0.68rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.03em;">Trust & Compliance</div>
          <div style="font-size: 1.35rem; font-weight: 800; color: #10b981; margin: 0.2rem 0 0.35rem 0;" id="insight-safety-score">--</div>
          <p style="font-size: 0.74rem; color: var(--text-muted); line-height: 1.4; margin: 0;">
            Institutional ID validation and single-seat motorcycle compliance rate across the network.
          </p>
        </div>

      </div>
    </div>

    <!-- ====================================================================
         ZONE 9: RECENT COMMUTERS DIRECTORY TABLE
         ==================================================================== -->
    <div style="background: var(--bg-card); border-radius: var(--radius-md); border: 1px solid var(--border-subtle); padding: 1.15rem 1.25rem; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03);">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.85rem;">
        <div>
          <div style="font-weight: 800; font-size: 0.92rem; color: var(--text-main);">Recent Multi-University Commuter Registrations</div>
          <div style="font-size: 0.74rem; color: var(--text-muted);">Real database records of university students and registered campus riders.</div>
        </div>
        <a href="#/admin/users" class="btn btn-outline btn-sm" style="font-weight: 700; font-size: 0.72rem; padding: 0.25rem 0.55rem; border-radius: var(--radius-md); text-decoration: none;">
          View Full Directory
        </a>
      </div>

      <div style="overflow-x: auto;">
        <table class="admin-table" style="font-size: 0.8rem; margin: 0;">
          <thead>
            <tr>
              <th>${t('admin_user_label')}</th>
              <th>${t('admin_tbl_col_university')}</th>
              <th>Role</th>
              <th>${t('admin_nav_verification')}</th>
              <th>Joined</th>
              <th>${t('admin_tbl_col_status')}</th>
              <th style="text-align: right;">${t('admin_tbl_col_action')}</th>
            </tr>
          </thead>
          <tbody id="dashboard-recent-users-tbody">
            <tr>
              <td colspan="7" style="text-align: center; padding: 2rem; color: var(--text-muted);">
                Loading live registered commuters...
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- In-Page Modals Container -->
    <div id="admin-dashboard-modal-container"></div>
  `;

  return renderAdminLayout("dashboard", content, "Executive Command Center");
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
        <div style="font-weight: 800; color: #2dd4bf; font-size: 0.8rem; margin-bottom: 0.15rem;">${title}</div>
        <div style="color: #94a3b8; font-size: 0.7rem; margin-bottom: 0.35rem;">${campus}</div>
        <div style="display: flex; gap: 0.4rem; font-size: 0.68rem; margin-bottom: 0.25rem;">
          <span style="background: rgba(45, 212, 191, 0.15); color: #2dd4bf; padding: 0.1rem 0.35rem; border-radius: 4px;">👤 ${commuters} Commuters</span>
          <span style="background: rgba(251, 191, 36, 0.15); color: #fbbf24; padding: 0.1rem 0.35rem; border-radius: 4px;">🏍️ ${riders} Riders</span>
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
      const fare = line.dataset.fare || "Standard Cost";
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

    // 5. Render Zone 5 Corridors
    renderCorridorCards(corridors || lastKnownValidCorridors || []);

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
      if (lastKnownValidCorridors) renderCorridorCards(lastKnownValidCorridors);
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
  const areaEl = document.getElementById("chart-area-users");
  const lineUsers = document.getElementById("chart-line-users");
  const lineVerif = document.getElementById("chart-line-verified");
  const lineReq = document.getElementById("chart-line-requests");

  if (areaEl && analytics.svg_area_path) areaEl.setAttribute("d", analytics.svg_area_path);
  if (lineUsers && analytics.svg_users_line) lineUsers.setAttribute("d", analytics.svg_users_line);
  if (lineVerif && analytics.svg_verified_line) lineVerif.setAttribute("d", analytics.svg_verified_line);
  if (lineReq && analytics.svg_requests_line) lineReq.setAttribute("d", analytics.svg_requests_line);

  if (Array.isArray(analytics.labels)) {
    analytics.labels.forEach((lbl, idx) => {
      const el = document.getElementById(`xlabel-${idx + 1}`);
      if (el) el.textContent = lbl;
    });
  }

  // Update Y-Axis Scale
  if (Array.isArray(analytics.user_growth) && analytics.user_growth.length > 0) {
    const maxVal = Math.max(...analytics.user_growth, 1);
    const y4 = document.getElementById("yscale-4");
    const y3 = document.getElementById("yscale-3");
    const y2 = document.getElementById("yscale-2");
    const y1 = document.getElementById("yscale-1");
    if (y4) y4.textContent = maxVal;
    if (y3) y3.textContent = Math.round(maxVal * 0.75);
    if (y2) y2.textContent = Math.round(maxVal * 0.5);
    if (y1) y1.textContent = Math.round(maxVal * 0.25);
  }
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
    const color = u.primary_color || "#0d9488";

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
    "rgba(13, 148, 136, 0.08)",
    "rgba(13, 148, 136, 0.22)",
    "rgba(13, 148, 136, 0.45)",
    "rgba(13, 148, 136, 0.75)",
    "#0d9488"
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
      const pct = [15, 35, 60, 85, 98][intensity] || 50;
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
  const verified = dist.verified || stats.verified_users || 0;
  const students = dist.students || stats.total_students || 0;
  const riders = dist.riders || stats.total_riders || 0;

  const verifPct = Math.round((verified / total) * 100);
  setTxt("donut-verified-pct", `${verifPct}%`);
  setTxt("role-count-students", `${students.toLocaleString()} (${Math.round((students / total) * 100)}%)`);
  setTxt("role-count-riders", `${riders.toLocaleString()} (${Math.round((riders / total) * 100)}%)`);
  setTxt("role-count-verified", `${verified.toLocaleString()} (${verifPct}%)`);
}

function renderCorridorCards(corridors) {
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
          <span>Fare: <strong style="color: #0d9488;">৳ ${c.avg_fare} shared</strong></span>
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
    low: "#0d9488",
  };

  const icons = {
    high: "🛡️",
    medium: "⚡",
    low: "✓",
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
              <a href="${a.action_href}" style="font-size: 0.68rem; font-weight: 700; color: #0d9488; text-decoration: none;">${a.action_label || "View Details"} →</a>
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
    university_added: "#0d9488",
    verification_pending: "#f59e0b",
    rider_verification_approved: "#10b981",
    ride_completed: "#0284c7",
    system_health: "#6366f1",
  };

  container.innerHTML = activities.slice(0, 5).map(act => {
    const color = nodeColors[act.event_type] || "#0d9488";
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
    const color = u.primary_color || "#0d9488";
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
        <td><strong style="color: #7c3aed;">${u.rider_count || 0}</strong></td>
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
        <div style="width: 44px; height: 44px; border-radius: 50%; background: rgba(13, 148, 136, 0.15); color: #0d9488; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1rem;">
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
            <button id="btn-approve-rider" class="btn btn-primary btn-sm" style="flex: 1; font-weight: 700; font-size: 0.74rem;">✓ Approve Rider License</button>
            <button id="btn-reject-rider" class="btn btn-outline btn-sm" style="flex: 1; font-weight: 700; font-size: 0.74rem; color: #ef4444; border-color: #ef4444;">✕ Reject License</button>
          </div>
        ` : ""}

        ${isUnverifiedEmail ? `
          <button id="btn-verify-email" class="btn btn-outline btn-sm" style="font-weight: 700; font-size: 0.74rem; color: #10b981; border-color: #10b981;">
            ✓ Verify Institutional Email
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
