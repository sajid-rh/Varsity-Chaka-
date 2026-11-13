import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";

/**
 * Placeholder Views for Future Admin Modules (Phase 3 Foundation)
 */
export function renderAdminVerificationPage() {
  const content = `
    <div class="card" style="padding: 3rem; text-align: center; max-width: 650px; margin: 2rem auto;">
      <div style="width: 56px; height: 56px; border-radius: var(--radius-md); background: var(--accent-light); color: var(--accent); display: inline-flex; align-items: center; justify-content: center; margin-bottom: 1.25rem;">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
          <polyline points="9 12 11 14 15 10"></polyline>
        </svg>
      </div>
      <h3 style="font-size: 1.4rem; margin-bottom: 0.5rem;">Rider &amp; Vehicle Verification Queue</h3>
      <p style="font-size: 0.95rem; color: var(--text-muted); line-height: 1.6; margin-bottom: 1.5rem;">
        This module will manage driving license audits, BRTA registration verification, and student motorcycle approvals. 
        In accordance with our phased roadmap, rider application review belongs to subsequent phases.
      </p>
      <div style="display: inline-block;">
        <span class="badge badge-accent">Scheduled for Future Phase</span>
      </div>
    </div>
  `;
  return renderAdminLayout("verification", content, "Verification Center");
}

export function renderAdminSettingsPage() {
  const content = `
    <div class="card" style="padding: 3rem; text-align: center; max-width: 650px; margin: 2rem auto;">
      <div style="width: 56px; height: 56px; border-radius: var(--radius-md); background: var(--bg-subtle); color: var(--secondary); display: inline-flex; align-items: center; justify-content: center; margin-bottom: 1.25rem;">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="3"></circle>
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
        </svg>
      </div>
      <h3 style="font-size: 1.4rem; margin-bottom: 0.5rem;">Platform Configuration</h3>
      <p style="font-size: 0.95rem; color: var(--text-muted); line-height: 1.6; margin-bottom: 1.5rem;">
        System settings, campus security thresholds, and automated notification controls will be configured here.
      </p>
      <div style="display: inline-block;">
        <span class="badge" style="background-color: var(--bg-subtle); color: var(--text-muted);">Phase 3 Placeholder</span>
      </div>
    </div>
  `;
  return renderAdminLayout("settings", content, "System Settings");
}

export function initAdminPlaceholderEvents() {
  initAdminLayoutEvents();
}

