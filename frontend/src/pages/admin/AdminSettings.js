import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { showAdminToast } from "../../utils/adminToast.js";

/**
 * Admin System Settings View (Phase 3 Expanded)
 * Provides comprehensive platform parameters, security policies, and institutional boundaries.
 */
export function renderAdminSettingsPage() {
  const content = `
    <!-- Top Action Bar -->
    <div class="admin-filter-bar">
      <div>
        <h3 style="font-size: 1.25rem; margin: 0;">Platform System Settings</h3>
        <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0.25rem 0 0 0;">
          Environment parameters, security constraints, and institutional ride-sharing policies.
        </p>
      </div>

      <div>
        <button id="save-settings-btn" class="btn btn-primary btn-sm">Save Configuration</button>
      </div>
    </div>

    <!-- Settings Sections Grid -->
    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
      <!-- 1. General & Architecture -->
      <div class="card" style="padding: 1.75rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; border-bottom: 1px solid var(--border-subtle); padding-bottom: 0.85rem;">
          <h4 style="font-size: 1.1rem; margin: 0; color: var(--secondary);">General Platform Metadata</h4>
          <span class="badge badge-primary">Phase 3</span>
        </div>

        <div class="admin-detail-grid">
          <div class="admin-detail-item">
            <span class="admin-detail-label">Application Name</span>
            <span class="admin-detail-val">Varsity Chaka (ভার্সিটি চাকা)</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Current Phase</span>
            <span class="admin-detail-val">Phase 3 &bull; Admin Dashboard &amp; Multi-Page Governance</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Initial University Tenant</span>
            <span class="admin-detail-val">Daffodil International University (DIU)</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Runtime Environment</span>
            <span class="admin-detail-val"><code>development</code> (Local Host)</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Database Engine</span>
            <span class="admin-detail-val">SQLite (Portable SQLAlchemy ORM Schema)</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Schema Migrations</span>
            <span class="admin-detail-val">Alembic (Target: <code>0003_add_username_column</code>)</span>
          </div>
        </div>
      </div>

      <!-- 2. Security & Authentication Constraints -->
      <div class="card" style="padding: 1.75rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; border-bottom: 1px solid var(--border-subtle); padding-bottom: 0.85rem;">
          <h4 style="font-size: 1.1rem; margin: 0; color: var(--secondary);">Authentication &amp; Access Controls</h4>
          <span class="badge badge-live">Enforced</span>
        </div>

        <div class="admin-detail-grid">
          <div class="admin-detail-item">
            <span class="admin-detail-label">Institutional Domain Restriction</span>
            <span class="admin-detail-val" style="color: #059669;">Active (Strict Matching <code>@diu.edu.bd</code>)</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Password Hashing Algorithm</span>
            <span class="admin-detail-val">BCrypt (Work factor: 12 with auto-salt)</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">JWT Token Expiration</span>
            <span class="admin-detail-val">60 Minutes (HS256 Cryptographic Signature)</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Role-Based Access Control</span>
            <span class="admin-detail-val">Multi-tier: Student, Admin, Super Admin</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Email Verification OTP Lifetime</span>
            <span class="admin-detail-val">15 Minutes (6-Digit Numeric Code)</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Session Protection</span>
            <span class="admin-detail-val">Bearer Token with Client Authorization Header</span>
          </div>
        </div>
      </div>

      <!-- 3. Campus Mobility & Safety Charter Limits -->
      <div class="card" style="padding: 1.75rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; border-bottom: 1px solid var(--border-subtle); padding-bottom: 0.85rem;">
          <h4 style="font-size: 1.1rem; margin: 0; color: var(--secondary);">Mobility &amp; Cost-Sharing Parameters</h4>
          <span class="badge badge-accent">Non-Commercial Charter</span>
        </div>

        <div class="admin-detail-grid">
          <div class="admin-detail-item">
            <span class="admin-detail-label">Maximum Rider Passenger Capacity</span>
            <span class="admin-detail-val"><strong>1 Seat Maximum</strong> (Strict Safety Mandate)</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Commercial Ride-Hailing Mode</span>
            <span class="admin-detail-val" style="color: #dc2626;">Disabled (Peer Cost-Sharing Only)</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Helmet Policy</span>
            <span class="admin-detail-val" style="color: #059669;">Mandatory for Rider &amp; Passenger Peer</span>
          </div>
          <div class="admin-detail-item">
            <span class="admin-detail-label">Active Campus Commute Routes</span>
            <span class="admin-detail-val">Ashulia DSC &bull; Dhanmondi Campus Commuters</span>
          </div>
        </div>
      </div>
    </div>
  `;

  return renderAdminLayout("settings", content, "Platform Configuration");
}

export function initAdminSettingsEvents() {
  initAdminLayoutEvents();

  const saveBtn = document.getElementById("save-settings-btn");
  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      showAdminToast("System configuration is locked to current development profile.", "info");
    });
  }
}

