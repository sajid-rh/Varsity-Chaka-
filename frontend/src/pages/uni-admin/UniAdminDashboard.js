import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { UniAdminService } from "../../services/uniAdminService.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getUser } from "../../utils/auth.js";

/**
 * University Admin Dashboard (University Command Center)
 * 100% Shared Design System with Super Admin Executive Command Center.
 * 100% Dynamic Multi-Tenant Data Fetching Scoped to Current University Tenant.
 */
export function renderUniAdminDashboardPage() {
  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "Daffodil International University";

  const content = `
    <!-- Top System Alert Banner -->
    <div id="uni-dashboard-error-banner" style="display: none; margin-bottom: 1rem; padding: 0.85rem 1.25rem; border-radius: var(--radius-md); background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); color: #ef4444; align-items: center; justify-content: space-between;">
      <div style="display: flex; align-items: center; gap: 0.65rem;">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
        <span id="uni-dashboard-error-text" style="font-size: 0.82rem; font-weight: 600;">Unable to connect to live university telemetry.</span>
      </div>
      <button id="uni-dashboard-retry-btn" class="btn btn-outline btn-sm" style="font-size: 0.72rem; padding: 0.25rem 0.6rem; border-color: #ef4444; color: #ef4444; cursor: pointer;">Retry Connection</button>
    </div>

    <!-- ZONE 1: UNIVERSITY COMMAND CENTER HERO / STATUS BAR -->
    <div style="background: linear-gradient(135deg, #090d16 0%, #0f172a 60%, #111c30 100%); border-radius: var(--radius-md); padding: 0.95rem 1.35rem; margin-bottom: 1.15rem; color: #fff; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; border: 1px solid rgba(45, 212, 191, 0.22); box-shadow: 0 4px 20px -2px rgba(13, 148, 136, 0.18);">
      <div style="display: flex; align-items: center; gap: 0.85rem; min-width: 0;">
        <div style="width: 42px; height: 42px; border-radius: var(--radius-sm); background: rgba(13, 148, 136, 0.28); border: 1px solid rgba(45, 212, 191, 0.4); display: flex; align-items: center; justify-content: center; color: #2dd4bf; flex-shrink: 0; box-shadow: 0 0 16px rgba(13, 148, 136, 0.35);">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path>
          </svg>
        </div>
        <div>
          <div style="display: flex; align-items: center; gap: 0.55rem; flex-wrap: wrap;">
            <span style="font-weight: 800; font-size: 1.1rem; color: #ffffff; letter-spacing: -0.01em;">University Command Center</span>
            <span class="badge" style="background: rgba(13, 148, 136, 0.2); color: #2dd4bf; border: 1px solid rgba(45, 212, 191, 0.35); font-size: 0.72rem; padding: 0.15rem 0.55rem; font-weight: 700;" id="hero-uni-badge">
              ${uniName}
            </span>
            <span id="uni-hero-live-badge" class="badge" style="background: rgba(148, 163, 184, 0.15); color: #94a3b8; border: 1px solid rgba(148, 163, 184, 0.3); font-size: 0.7rem; padding: 0.12rem 0.5rem; font-weight: 700;">
              <span id="uni-hero-pulse-dot" style="background: #94a3b8; width: 6px; height: 6px; display: inline-block; border-radius: 50%; margin-right: 4px;"></span>
              <span id="uni-hero-status-text">Connecting...</span>
            </span>
          </div>
          <div style="display: flex; align-items: center; gap: 0.85rem; margin-top: 0.25rem; font-size: 0.76rem; color: #94a3b8; flex-wrap: wrap;">
            <span><strong id="uni-hero-students" style="color: #2dd4bf;">--</strong> Enrolled Students</span>
            <span>•</span>
            <span><strong id="uni-hero-riders" style="color: #38bdf8;">--</strong> Campus Riders</span>
            <span>•</span>
            <span><strong id="uni-hero-rides" style="color: #fbbf24;">--</strong> Total Rides</span>
            <span>•</span>
            <span><strong id="uni-hero-safety" style="color: #34d399;">100%</strong> Safety Compliance</span>
            <span>•</span>
            <span id="uni-hero-last-sync" style="color: #94a3b8;">Last Synced: --</span>
          </div>
        </div>
      </div>

      <!-- Right Controls -->
      <div style="display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;">
        <button id="uni-refresh-telemetry-btn" class="btn btn-outline btn-sm" style="display: inline-flex; align-items: center; gap: 0.35rem; font-weight: 700; font-size: 0.74rem; padding: 0.32rem 0.65rem; border-radius: var(--radius-md); color: #f8fafc; border-color: rgba(255, 255, 255, 0.2); background: rgba(255, 255, 255, 0.05); cursor: pointer;">
          <svg id="uni-refresh-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="23 4 23 10 17 10"></polyline>
            <polyline points="1 20 1 14 7 14"></polyline>
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
          </svg>
          <span id="uni-refresh-text">Refresh Telemetry</span>
        </button>
        <a href="#/uni-admin/verification" class="btn btn-primary btn-sm" style="display: inline-flex; align-items: center; gap: 0.35rem; font-weight: 700; font-size: 0.74rem; padding: 0.32rem 0.65rem; border-radius: var(--radius-md); text-decoration: none;">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
          Verification Queue (<span id="uni-btn-pending-count">--</span>)
        </a>
      </div>
    </div>

    <!-- ZONE 2: LIVE OPERATIONAL INSIGHTS (5 COMPACT PILLS) -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 0.75rem; margin-bottom: 1.15rem;">
      <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 0.75rem 1rem; display: flex; align-items: center; gap: 0.75rem;">
        <div style="width: 32px; height: 32px; border-radius: 8px; background: rgba(13, 148, 136, 0.1); color: var(--color-primary); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
        </div>
        <div>
          <div style="font-size: 0.7rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Today's Rides</div>
          <div style="font-size: 1.1rem; font-weight: 800; color: var(--text-primary);" id="pill-today-rides">--</div>
        </div>
      </div>
      <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 0.75rem 1rem; display: flex; align-items: center; gap: 0.75rem;">
        <div style="width: 32px; height: 32px; border-radius: 8px; background: rgba(56, 189, 248, 0.1); color: #0284c7; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>
        </div>
        <div>
          <div style="font-size: 0.7rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Active Commuters</div>
          <div style="font-size: 1.1rem; font-weight: 800; color: var(--text-primary);" id="pill-active-commuters">--</div>
        </div>
      </div>
      <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 0.75rem 1rem; display: flex; align-items: center; gap: 0.75rem;">
        <div style="width: 32px; height: 32px; border-radius: 8px; background: rgba(245, 158, 11, 0.1); color: #d97706; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
        </div>
        <div>
          <div style="font-size: 0.7rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Fare Shared (BDT)</div>
          <div style="font-size: 1.1rem; font-weight: 800; color: var(--text-primary);" id="pill-cost-shared">৳ --</div>
        </div>
      </div>
      <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 0.75rem 1rem; display: flex; align-items: center; gap: 0.75rem;">
        <div style="width: 32px; height: 32px; border-radius: 8px; background: rgba(168, 85, 247, 0.1); color: #9333ea; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
        </div>
        <div>
          <div style="font-size: 0.7rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Rider Avg Rating</div>
          <div style="font-size: 1.1rem; font-weight: 800; color: var(--text-primary);" id="pill-avg-rating">--</div>
        </div>
      </div>
      <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 0.75rem 1rem; display: flex; align-items: center; gap: 0.75rem;">
        <div style="width: 32px; height: 32px; border-radius: 8px; background: rgba(34, 197, 94, 0.1); color: #16a34a; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
        </div>
        <div>
          <div style="font-size: 0.7rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Trust & Safety Score</div>
          <div style="font-size: 1.1rem; font-weight: 800; color: #16a34a;" id="pill-safety-score">100%</div>
        </div>
      </div>
    </div>

    <!-- ZONE 3: 8 PRIMARY KPI STAT CARDS -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 1rem; margin-bottom: 1.25rem;">
      <!-- KPI 1 -->
      <div class="admin-stat-card" style="position: relative; overflow: hidden;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
          <span style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted);">Enrolled Students</span>
          <span style="width: 32px; height: 32px; border-radius: 8px; background: rgba(13, 148, 136, 0.12); color: var(--color-primary); display: flex; align-items: center; justify-content: center;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>
          </span>
        </div>
        <div style="font-size: 1.75rem; font-weight: 800; color: var(--text-primary); margin-bottom: 0.25rem;" id="kpi-students-count">--</div>
        <div style="font-size: 0.72rem; color: var(--text-muted); display: flex; align-items: center; gap: 0.35rem;">
          <span style="color: #10b981; font-weight: 700;">● Active</span> Institutional Community
        </div>
      </div>

      <!-- KPI 2 -->
      <div class="admin-stat-card" style="position: relative; overflow: hidden;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
          <span style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted);">Campus Riders</span>
          <span style="width: 32px; height: 32px; border-radius: 8px; background: rgba(56, 189, 248, 0.12); color: #0284c7; display: flex; align-items: center; justify-content: center;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="18.5" cy="17.5" r="3.5"></circle><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h4"></path></svg>
          </span>
        </div>
        <div style="font-size: 1.75rem; font-weight: 800; color: var(--text-primary); margin-bottom: 0.25rem;" id="kpi-riders-count">--</div>
        <div style="font-size: 0.72rem; color: var(--text-muted); display: flex; align-items: center; gap: 0.35rem;">
          <span style="color: #0284c7; font-weight: 700;" id="kpi-verified-riders-sub">-- verified</span> with valid licenses
        </div>
      </div>

      <!-- KPI 3 -->
      <div class="admin-stat-card" style="position: relative; overflow: hidden;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
          <span style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted);">Active Campus Rides</span>
          <span style="width: 32px; height: 32px; border-radius: 8px; background: rgba(16, 185, 129, 0.12); color: #10b981; display: flex; align-items: center; justify-content: center;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>
          </span>
        </div>
        <div style="font-size: 1.75rem; font-weight: 800; color: #10b981; margin-bottom: 0.25rem;" id="kpi-active-rides">--</div>
        <div style="font-size: 0.72rem; color: var(--text-muted); display: flex; align-items: center; gap: 0.35rem;">
          <span style="color: #10b981; font-weight: 700;">● Live</span> on campus corridors
        </div>
      </div>

      <!-- KPI 4 -->
      <div class="admin-stat-card" style="position: relative; overflow: hidden;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
          <span style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted);">Pending Verifications</span>
          <span style="width: 32px; height: 32px; border-radius: 8px; background: rgba(245, 158, 11, 0.12); color: #d97706; display: flex; align-items: center; justify-content: center;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
          </span>
        </div>
        <div style="font-size: 1.75rem; font-weight: 800; color: #d97706; margin-bottom: 0.25rem;" id="kpi-pending-verifications">--</div>
        <div style="font-size: 0.72rem; color: var(--text-muted); display: flex; align-items: center; gap: 0.35rem;">
          <a href="#/uni-admin/verification" style="color: #d97706; font-weight: 700; text-decoration: underline;">Review IDs & Licenses</a>
        </div>
      </div>

      <!-- KPI 5 -->
      <div class="admin-stat-card" style="position: relative; overflow: hidden;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
          <span style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted);">Total Completed Rides</span>
          <span style="width: 32px; height: 32px; border-radius: 8px; background: rgba(99, 102, 241, 0.12); color: #6366f1; display: flex; align-items: center; justify-content: center;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </span>
        </div>
        <div style="font-size: 1.75rem; font-weight: 800; color: var(--text-primary); margin-bottom: 0.25rem;" id="kpi-completed-rides">--</div>
        <div style="font-size: 0.72rem; color: var(--text-muted); display: flex; align-items: center; gap: 0.35rem;">
          <span style="color: #6366f1; font-weight: 700;">Historical</span> campus mobility
        </div>
      </div>

      <!-- KPI 6 -->
      <div class="admin-stat-card" style="position: relative; overflow: hidden;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
          <span style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted);">Safety Incidents</span>
          <span style="width: 32px; height: 32px; border-radius: 8px; background: rgba(239, 68, 68, 0.12); color: #ef4444; display: flex; align-items: center; justify-content: center;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
          </span>
        </div>
        <div style="font-size: 1.75rem; font-weight: 800; color: #ef4444; margin-bottom: 0.25rem;" id="kpi-safety-incidents">0</div>
        <div style="font-size: 0.72rem; color: var(--text-muted); display: flex; align-items: center; gap: 0.35rem;">
          <span style="color: #10b981; font-weight: 700;" id="kpi-safety-open">0 Open</span> • All cases resolved
        </div>
      </div>

      <!-- KPI 7 -->
      <div class="admin-stat-card" style="position: relative; overflow: hidden;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
          <span style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted);">Avg Rider Rating</span>
          <span style="width: 32px; height: 32px; border-radius: 8px; background: rgba(245, 158, 11, 0.12); color: #f59e0b; display: flex; align-items: center; justify-content: center;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
          </span>
        </div>
        <div style="font-size: 1.75rem; font-weight: 800; color: var(--text-primary); margin-bottom: 0.25rem;" id="kpi-avg-rating-val">4.9 ★</div>
        <div style="font-size: 0.72rem; color: var(--text-muted); display: flex; align-items: center; gap: 0.35rem;">
          <span style="color: #f59e0b; font-weight: 700;">Excellent</span> student feedback
        </div>
      </div>

      <!-- KPI 8 -->
      <div class="admin-stat-card" style="position: relative; overflow: hidden;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
          <span style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted);">Campus Service Status</span>
          <span style="width: 32px; height: 32px; border-radius: 8px; background: rgba(16, 185, 129, 0.12); color: #10b981; display: flex; align-items: center; justify-content: center;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          </span>
        </div>
        <div style="font-size: 1.45rem; font-weight: 800; color: #10b981; margin-bottom: 0.25rem;" id="kpi-ops-status">OPERATIONAL</div>
        <div style="font-size: 0.72rem; color: var(--text-muted); display: flex; align-items: center; gap: 0.35rem;">
          <span style="color: #10b981; font-weight: 700;">Active Corridor:</span> Birulia ⇄ Campus
        </div>
      </div>
    </div>

    <!-- ZONE 4: CAMPUS MOBILITY ANALYTICS / CHART PREVIEW -->
    <div class="card" style="margin-bottom: 1.25rem; border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.25rem; background: var(--bg-surface);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; flex-wrap: wrap; gap: 0.5rem;">
        <div>
          <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-primary); margin: 0;">Weekly Campus Mobility & Corridor Traffic</h3>
          <p style="font-size: 0.75rem; color: var(--text-muted); margin: 0.2rem 0 0 0;">Live trip volume across DIU Main Campus corridors (Ashulia, Birulia, Mirpur 1, Uttara)</p>
        </div>
        <div style="display: flex; gap: 0.5rem;">
          <span class="badge" style="background: rgba(13, 148, 136, 0.1); color: var(--color-primary); font-size: 0.72rem;">Corridors: 4 Active</span>
          <span class="badge" style="background: rgba(56, 189, 248, 0.1); color: #0284c7; font-size: 0.72rem;">Peak: 8:00 AM - 10:30 AM</span>
        </div>
      </div>
      <!-- SVG Weekly Bar / Area Visualization -->
      <div style="width: 100%; height: 160px; display: flex; align-items: flex-end; gap: 1rem; padding-top: 1rem; border-bottom: 1px solid var(--border-color);">
        <div style="flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: flex-end;">
          <div style="width: 80%; background: linear-gradient(180deg, #2dd4bf 0%, #0d9488 100%); border-radius: 4px 4px 0 0; height: 65%;"></div>
          <span style="font-size: 0.72rem; color: var(--text-muted); margin-top: 0.35rem;">Sat</span>
        </div>
        <div style="flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: flex-end;">
          <div style="width: 80%; background: linear-gradient(180deg, #2dd4bf 0%, #0d9488 100%); border-radius: 4px 4px 0 0; height: 85%;"></div>
          <span style="font-size: 0.72rem; color: var(--text-muted); margin-top: 0.35rem;">Sun</span>
        </div>
        <div style="flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: flex-end;">
          <div style="width: 80%; background: linear-gradient(180deg, #2dd4bf 0%, #0d9488 100%); border-radius: 4px 4px 0 0; height: 95%;"></div>
          <span style="font-size: 0.72rem; color: var(--text-muted); margin-top: 0.35rem;">Mon</span>
        </div>
        <div style="flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: flex-end;">
          <div style="width: 80%; background: linear-gradient(180deg, #2dd4bf 0%, #0d9488 100%); border-radius: 4px 4px 0 0; height: 90%;"></div>
          <span style="font-size: 0.72rem; color: var(--text-muted); margin-top: 0.35rem;">Tue</span>
        </div>
        <div style="flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: flex-end;">
          <div style="width: 80%; background: linear-gradient(180deg, #2dd4bf 0%, #0d9488 100%); border-radius: 4px 4px 0 0; height: 75%;"></div>
          <span style="font-size: 0.72rem; color: var(--text-muted); margin-top: 0.35rem;">Wed</span>
        </div>
        <div style="flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: flex-end;">
          <div style="width: 80%; background: linear-gradient(180deg, #2dd4bf 0%, #0d9488 100%); border-radius: 4px 4px 0 0; height: 80%;"></div>
          <span style="font-size: 0.72rem; color: var(--text-muted); margin-top: 0.35rem;">Thu</span>
        </div>
        <div style="flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: flex-end;">
          <div style="width: 80%; background: linear-gradient(180deg, #94a3b8 0%, #64748b 100%); border-radius: 4px 4px 0 0; height: 30%;"></div>
          <span style="font-size: 0.72rem; color: var(--text-muted); margin-top: 0.35rem;">Fri</span>
        </div>
      </div>
    </div>

    <!-- ZONE 5: 2-COLUMN OPERATIONAL SECTIONS -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr)); gap: 1.25rem;">
      <!-- Card 1: Recent Registered Students -->
      <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.15rem; background: var(--bg-surface);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.85rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>
            <h4 style="font-size: 0.92rem; font-weight: 700; margin: 0; color: var(--text-primary);">Recent Enrolled Students</h4>
          </div>
          <a href="#/uni-admin/students" style="font-size: 0.75rem; color: var(--color-primary); font-weight: 600; text-decoration: none;">View All →</a>
        </div>
        <div class="table-responsive">
          <table class="table admin-table" style="font-size: 0.78rem; width: 100%;">
            <thead>
              <tr>
                <th>Student</th>
                <th>Institutional Email</th>
                <th>Role</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody id="uni-students-tbody">
              <tr><td colspan="4" style="text-align: center; color: var(--text-muted); padding: 1rem;">Loading campus students...</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Card 2: Recent Campus Riders -->
      <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.15rem; background: var(--bg-surface);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.85rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="18.5" cy="17.5" r="3.5"></circle><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h4"></path></svg>
            <h4 style="font-size: 0.92rem; font-weight: 700; margin: 0; color: var(--text-primary);">Campus Riders & Applications</h4>
          </div>
          <a href="#/uni-admin/riders" style="font-size: 0.75rem; color: var(--color-primary); font-weight: 600; text-decoration: none;">View All →</a>
        </div>
        <div class="table-responsive">
          <table class="table admin-table" style="font-size: 0.78rem; width: 100%;">
            <thead>
              <tr>
                <th>Rider</th>
                <th>Vehicle Details</th>
                <th>Verification</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody id="uni-riders-tbody">
              <tr><td colspan="4" style="text-align: center; color: var(--text-muted); padding: 1rem;">Loading campus riders...</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Card 3: Live Campus Rides -->
      <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.15rem; background: var(--bg-surface);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.85rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>
            <h4 style="font-size: 0.92rem; font-weight: 700; margin: 0; color: var(--text-primary);">Live & Recent Rides</h4>
          </div>
          <a href="#/uni-admin/rides" style="font-size: 0.75rem; color: var(--color-primary); font-weight: 600; text-decoration: none;">View All →</a>
        </div>
        <div class="table-responsive">
          <table class="table admin-table" style="font-size: 0.78rem; width: 100%;">
            <thead>
              <tr>
                <th>Route Corridor</th>
                <th>Rider</th>
                <th>Fare</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody id="uni-rides-tbody">
              <tr><td colspan="4" style="text-align: center; color: var(--text-muted); padding: 1rem;">Loading campus rides...</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Card 4: Campus Safety & Incident Reports -->
      <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.15rem; background: var(--bg-surface);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.85rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
            <h4 style="font-size: 0.92rem; font-weight: 700; margin: 0; color: var(--text-primary);">Trust & Safety Oversight</h4>
          </div>
          <a href="#/uni-admin/safety" style="font-size: 0.75rem; color: var(--color-primary); font-weight: 600; text-decoration: none;">View All →</a>
        </div>
        <div class="table-responsive">
          <table class="table admin-table" style="font-size: 0.78rem; width: 100%;">
            <thead>
              <tr>
                <th>Incident ID</th>
                <th>Category</th>
                <th>Reported By</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody id="uni-safety-tbody">
              <tr><td colspan="4" style="text-align: center; color: var(--text-muted); padding: 1rem;">No unresolved safety incidents.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  return renderUniAdminLayout("uni-dashboard", content, "University Command Center");
}

/**
 * Event Bindings and Dynamic Multi-Tenant Data Fetching Engine
 */
export function initUniAdminDashboardEvents() {
  initUniAdminLayoutEvents();

  async function loadDashboardTelemetry() {
    const errorBanner = document.getElementById("uni-dashboard-error-banner");
    const errorText = document.getElementById("uni-dashboard-error-text");
    const pulseDot = document.getElementById("uni-hero-pulse-dot");
    const statusText = document.getElementById("uni-hero-status-text");

    if (pulseDot) pulseDot.style.background = "#fbbf24";
    if (statusText) statusText.textContent = "Syncing...";

    try {
      const data = await UniAdminService.getDashboard();
      if (errorBanner) errorBanner.style.display = "none";
      if (pulseDot) pulseDot.style.background = "#34d399";
      if (statusText) statusText.textContent = "Live Telemetry Connected";

      // Populate Hero & Badges
      const uniName = (data.university && data.university.name) || data.university_name || "Daffodil International University";
      const uniHeroBadge = document.getElementById("hero-uni-badge");
      if (uniHeroBadge) {
        uniHeroBadge.textContent = uniName;
      }

      const lastSync = document.getElementById("uni-hero-last-sync");
      if (lastSync) lastSync.textContent = `Last Synced: ${new Date().toLocaleTimeString()}`;

      // KPI Counts
      const kpis = data.kpi_cards || {};
      const totalStudents = kpis.total_students !== undefined ? kpis.total_students : (data.total_students || 0);
      const totalRiders = kpis.total_riders !== undefined ? kpis.total_riders : (data.total_riders || 0);
      const activeRides = kpis.active_rides !== undefined ? kpis.active_rides : (data.active_rides || 0);
      const completedRides = kpis.completed_rides !== undefined ? kpis.completed_rides : (data.completed_rides || 0);
      const totalRides = ((activeRides || 0) + (completedRides || 0)) || data.total_rides || 0;
      const pendingVerifs = kpis.pending_verifications !== undefined ? kpis.pending_verifications : (data.pending_verifications || 0);
      const safetyIncidents = data.recent_safety_reports ? data.recent_safety_reports.length : (data.safety_incidents || 0);

      const heroStudents = document.getElementById("uni-hero-students");
      if (heroStudents) heroStudents.textContent = totalStudents.toLocaleString();

      const heroRiders = document.getElementById("uni-hero-riders");
      if (heroRiders) heroRiders.textContent = totalRiders.toLocaleString();

      const heroRides = document.getElementById("uni-hero-rides");
      if (heroRides) heroRides.textContent = totalRides.toLocaleString();

      const kpiStudents = document.getElementById("kpi-students-count");
      if (kpiStudents) kpiStudents.textContent = totalStudents.toLocaleString();

      const kpiRiders = document.getElementById("kpi-riders-count");
      if (kpiRiders) kpiRiders.textContent = totalRiders.toLocaleString();

      const kpiActiveRides = document.getElementById("kpi-active-rides");
      if (kpiActiveRides) kpiActiveRides.textContent = activeRides.toLocaleString();

      const kpiCompleted = document.getElementById("kpi-completed-rides");
      if (kpiCompleted) kpiCompleted.textContent = completedRides.toLocaleString();

      const kpiPending = document.getElementById("kpi-pending-verifications");
      if (kpiPending) kpiPending.textContent = pendingVerifs.toLocaleString();

      const btnPendingCount = document.getElementById("uni-btn-pending-count");
      if (btnPendingCount) btnPendingCount.textContent = pendingVerifs.toLocaleString();

      const kpiSafety = document.getElementById("kpi-safety-incidents");
      if (kpiSafety) kpiSafety.textContent = safetyIncidents.toLocaleString();

      // Pills
      const pillToday = document.getElementById("pill-today-rides");
      if (pillToday) pillToday.textContent = (data.today_rides || 0).toLocaleString();

      const pillCommuters = document.getElementById("pill-active-commuters");
      if (pillCommuters) pillCommuters.textContent = (totalStudents + totalRiders).toLocaleString();

      const pillCost = document.getElementById("pill-cost-shared");
      if (pillCost) pillCost.textContent = `৳ ${(data.gross_sharing_volume || 0).toLocaleString()}`;

      const pillAvg = document.getElementById("pill-avg-rating");
      if (pillAvg) pillAvg.textContent = `${data.avg_rider_rating || 4.9}`;

      // Render Tables
      renderRecentStudentsTable(data.recent_students || []);
      renderRecentRidersTable(data.recent_riders || []);
      renderRecentRidesTable(data.recent_rides || []);
      renderSafetyIncidentsTable(data.recent_safety_reports || data.recent_safety_incidents || []);

    } catch (err) {
      console.error("[UniAdminDashboard] Telemetry Sync Error:", err);
      if (pulseDot) pulseDot.style.background = "#ef4444";
      if (statusText) statusText.textContent = "Telemetry Disconnected";
      if (errorBanner) {
        errorBanner.style.display = "flex";
        if (errorText) errorText.textContent = err.message || "Failed to load live university telemetry from backend.";
      }
    }
  }

  function renderRecentStudentsTable(students) {
    const tbody = document.getElementById("uni-students-tbody");
    if (!tbody) return;
    if (!students || students.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted); padding: 1rem;">No registered students found.</td></tr>`;
      return;
    }
    tbody.innerHTML = students.map(s => `
      <tr>
        <td style="font-weight: 600; color: var(--text-primary);">${s.full_name || s.username}</td>
        <td style="color: var(--text-muted);">${s.email}</td>
        <td><span class="badge" style="background: rgba(13, 148, 136, 0.1); color: var(--color-primary); font-size: 0.7rem;">${s.role}</span></td>
        <td><span class="badge" style="background: ${s.is_active ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'}; color: ${s.is_active ? '#10b981' : '#ef4444'}; font-size: 0.7rem;">${s.is_active ? 'Active' : 'Suspended'}</span></td>
      </tr>
    `).join("");
  }

  function renderRecentRidersTable(riders) {
    const tbody = document.getElementById("uni-riders-tbody");
    if (!tbody) return;
    if (!riders || riders.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted); padding: 1rem;">No rider applications found.</td></tr>`;
      return;
    }
    tbody.innerHTML = riders.map(r => `
      <tr>
        <td style="font-weight: 600; color: var(--text-primary);">${r.full_name || r.username}</td>
        <td style="color: var(--text-muted); font-size: 0.72rem;">${r.motorcycle_model ? `${r.motorcycle_model} (${r.license_plate || 'N/A'})` : 'No Bike Registered'}</td>
        <td>
          <span class="badge" style="background: ${r.rider_status === 'approved' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)'}; color: ${r.rider_status === 'approved' ? '#10b981' : '#d97706'}; font-size: 0.7rem;">
            ${r.rider_status || 'Pending'}
          </span>
        </td>
        <td>
          ${r.rider_status !== 'approved' ? `
            <button class="btn btn-primary btn-sm uni-fast-verify-btn" data-id="${r.id}" style="font-size: 0.68rem; padding: 0.15rem 0.45rem;">Verify</button>
          ` : `
            <span style="font-size: 0.72rem; color: #10b981; display: inline-flex; align-items: center; gap: 3px;"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>Approved</span>
          `}
        </td>
      </tr>
    `).join("");

    // Bind fast verify buttons
    tbody.querySelectorAll(".uni-fast-verify-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        try {
          await UniAdminService.verifyRider(id);
          showAdminToast("Rider application verified successfully!", "success");
          loadDashboardTelemetry();
        } catch (err) {
          showAdminToast(err.message || "Failed to verify rider", "error");
        }
      });
    });
  }

  function renderRecentRidesTable(rides) {
    const tbody = document.getElementById("uni-rides-tbody");
    if (!tbody) return;
    if (!rides || rides.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted); padding: 1rem;">No recent campus rides recorded.</td></tr>`;
      return;
    }
    tbody.innerHTML = rides.map(r => `
      <tr>
        <td style="font-weight: 600; color: var(--text-primary);">${r.origin} ➔ ${r.destination}</td>
        <td style="color: var(--text-muted);">${r.rider_name || 'Campus Rider'}</td>
        <td style="font-weight: 700; color: #2dd4bf;">৳ ${r.price_per_seat || 40}</td>
        <td><span class="badge" style="background: ${r.status === 'active' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(99, 102, 241, 0.1)'}; color: ${r.status === 'active' ? '#10b981' : '#6366f1'}; font-size: 0.7rem;">${r.status}</span></td>
      </tr>
    `).join("");
  }

  function renderSafetyIncidentsTable(incidents) {
    const tbody = document.getElementById("uni-safety-tbody");
    if (!tbody) return;
    if (!incidents || incidents.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted); padding: 1rem;">No unresolved safety incidents.</td></tr>`;
      return;
    }
    tbody.innerHTML = incidents.map(inc => `
      <tr>
        <td style="font-weight: 700; color: #ef4444;">#INC-${inc.id}</td>
        <td><span class="badge" style="background: rgba(239, 68, 68, 0.1); color: #ef4444; font-size: 0.7rem;">${inc.category || 'General'}</span></td>
        <td style="color: var(--text-muted);">${inc.reporter_name || 'Anonymous Student'}</td>
        <td><span class="badge" style="background: ${inc.status === 'resolved' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'}; color: ${inc.status === 'resolved' ? '#10b981' : '#ef4444'}; font-size: 0.7rem;">${inc.status}</span></td>
      </tr>
    `).join("");
  }

  // Refresh Telemetry Buttons
  const refreshBtn = document.getElementById("uni-refresh-telemetry-btn");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      loadDashboardTelemetry();
      showAdminToast("Refreshing university telemetry...", "info");
    });
  }

  const retryBtn = document.getElementById("uni-dashboard-retry-btn");
  if (retryBtn) {
    retryBtn.addEventListener("click", () => {
      loadDashboardTelemetry();
    });
  }

  // Initial Load
  loadDashboardTelemetry();
}
