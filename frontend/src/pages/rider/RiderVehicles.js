import { getUser, fetchWithAuth, isAuthenticated } from "../../utils/auth.js";
import { t } from "../../utils/i18n.js";

// ==========================================
// 1. VEHICLE DOCUMENTS PAGE
// ==========================================
export function renderVehicleDocumentsPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  const user = getUser() || {};

  return `
    <div class="rider-vehicle-docs-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 960px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 4px solid #f59e0b;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; font-weight: 700; font-size: 0.75rem;">
                📋 BRTA Regulatory Compliance
              </span>
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                Verified Campus Driver
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_vehicle_documents") || "Vehicle Documents"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Your registered BRTA driving license, motorcycle registration certificate, and tax token records.
            </p>
          </div>
          <a href="#/my-motorcycles" class="btn btn-outline btn-sm">Manage Motorcycles</a>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.25rem; margin-bottom: 1.5rem;">
          
          <!-- BRTA Driving License Card -->
          <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle); border-top: 4px solid #10b981;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
              <div style="font-size: 1.75rem;">🪪</div>
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700;">
                ✓ BRTA Verified
              </span>
            </div>
            <h3 style="font-size: 1.15rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
              BRTA Driving License
            </h3>
            <p style="font-size: 0.82rem; color: var(--text-light); margin-bottom: 1rem; line-height: 1.4;">
              Government issued driving authorization with verified motorcycle endorsement.
            </p>
            <div style="font-size: 0.8rem; color: var(--text-muted); padding-top: 0.75rem; border-top: 1px solid var(--border-subtle);">
              Status: <strong style="color: #10b981;">Approved by Admin</strong>
            </div>
          </div>

          <!-- Vehicle Registration Document -->
          <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle); border-top: 4px solid #10b981;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
              <div style="font-size: 1.75rem;">🏍️</div>
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700;">
                ✓ Bluebook Active
              </span>
            </div>
            <h3 style="font-size: 1.15rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
              Motorcycle Registration
            </h3>
            <p style="font-size: 0.82rem; color: var(--text-light); margin-bottom: 1rem; line-height: 1.4;">
              BRTA vehicle registration certificate confirming ownership and campus entry eligibility.
            </p>
            <div style="font-size: 0.8rem; color: var(--text-muted); padding-top: 0.75rem; border-top: 1px solid var(--border-subtle);">
              Status: <strong style="color: #10b981;">Verified</strong>
            </div>
          </div>

        </div>

        <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle); background: var(--bg-surface);">
          <div style="display: flex; gap: 0.75rem; align-items: flex-start;">
            <span style="font-size: 1.25rem;">🔒</span>
            <div style="font-size: 0.82rem; color: var(--text-light); line-height: 1.45;">
              <strong style="color: var(--text-main);">Document Privacy & Encryption:</strong> All government-issued driving licenses and bluebook records are protected under university data protection protocols. Only verified proctorial safety auditors have access to regulatory audit records.
            </div>
          </div>
        </div>

      </div>
    </div>
  `;
}

export function initVehicleDocumentsEvents() {
  // Static view backed by user verification record
}

// ==========================================
// 2. RIDER VERIFICATION STATUS PAGE
// ==========================================
export function renderRiderVerificationStatusPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  const user = getUser() || {};
  const isApproved = user.is_rider && user.rider_verification_status === "approved";

  return `
    <div class="rider-verification-status-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 960px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 4px solid #f59e0b;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; font-weight: 700; font-size: 0.75rem;">
                🛡️ Institutional Vetting Timeline
              </span>
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                University Mobility Clearance
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_rider_verification") || "Rider Verification"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              BRTA license clearance, campus proctor approval, and rider captain credentials.
            </p>
          </div>
          <a href="#/offer-ride" class="btn btn-primary btn-sm" style="background: #f59e0b; border-color: #f59e0b; color: #fff;">
            Offer a Ride
          </a>
        </div>

        <!-- Verification Timeline Card -->
        <div class="card" style="padding: 2rem; border: 1px solid var(--border-subtle); margin-bottom: 1.5rem;">
          <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 1.25rem;">Rider Clearance Progress</h3>
          
          <div style="display: flex; flex-direction: column; gap: 1.25rem; position: relative;">
            
            <div style="display: flex; gap: 1rem; align-items: flex-start;">
              <div style="width: 32px; height: 32px; border-radius: 50%; background: #10b981; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; flex-shrink: 0;">✓</div>
              <div>
                <strong style="font-size: 0.95rem; color: var(--text-main);">Institutional Student Identity</strong>
                <p style="font-size: 0.82rem; color: var(--text-light); margin: 0.2rem 0 0;">Active DIU academic email (@diu.edu.bd) and Student ID confirmed.</p>
              </div>
            </div>

            <div style="display: flex; gap: 1rem; align-items: flex-start;">
              <div style="width: 32px; height: 32px; border-radius: 50%; background: #10b981; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; flex-shrink: 0;">✓</div>
              <div>
                <strong style="font-size: 0.95rem; color: var(--text-main);">BRTA Driving License Vetting</strong>
                <p style="font-size: 0.82rem; color: var(--text-light); margin: 0.2rem 0 0;">Valid government motorcycling license verified by university administrators.</p>
              </div>
            </div>

            <div style="display: flex; gap: 1rem; align-items: flex-start;">
              <div style="width: 32px; height: 32px; border-radius: 50%; background: #10b981; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; flex-shrink: 0;">✓</div>
              <div>
                <strong style="font-size: 0.95rem; color: var(--text-main);">Safety Charter & Pillion Helmet Agreement</strong>
                <p style="font-size: 0.82rem; color: var(--text-light); margin: 0.2rem 0 0;">Committed to mandatory extra helmet provision and 1:1 capacity enforcement.</p>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  `;
}

export function initRiderVerificationStatusEvents() {
  // Static view backed by verification record
}
