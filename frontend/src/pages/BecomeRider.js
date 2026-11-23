import { getUser, setAuth, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";
import { cropImage } from "../utils/imageCropper.js";

/**
 * Phase 4: Rider Multi-Step Application Experience
 * Features:
 *  - Multi-step application wizard (Step 1: License & ID, Step 2: Motorcycle, Step 3: Review & Submit)
 *  - Reactive status states: Unverified / Pending / Approved / Rejected / Revoked
 *  - Real drag-and-drop & file picker with preview and validation
 *  - Multipart form upload directly to Task 01D-2 backend API
 *  - Tenant aware, i18n compliant (EN / BN), responsive design
 */

// Application form state stored in memory during active session
const applicationState = {
  step: 1,
  fields: {
    driving_license_number: "",
    driving_license_expiry: "",
    motorcycle_brand: "",
    motorcycle_model: "",
    license_plate: "",
    motorcycle_color: "",
    motorcycle_cc: "150",
    registration_number: "",
  },
  files: {
    license_front: null,
    license_back: null,
    student_id_card: null,
    registration_doc: null,
    motorcycle_photo: null,
  },
  previews: {
    license_front: null,
    license_back: null,
    student_id_card: null,
    registration_doc: null,
    motorcycle_photo: null,
  },
  pledges: {
    capacity: false,
    helmet: false,
    cost: false,
  },
  forceReapply: false,
};

export function renderBecomeRiderPage() {
  const user = getUser();
  if (!isAuthenticated()) {
    return `
      <section class="section text-center" style="padding: 5rem 1rem;">
        <div class="container" style="max-width: 500px;">
          <h2>${t("auth_required_title")}</h2>
          <p style="margin: 1rem 0 1.5rem;">${t("auth_required_desc")}</p>
          <a href="#/login" class="btn btn-primary">${t("nav_login")}</a>
        </div>
      </section>
    `;
  }

  const university = user?.university_name || "Daffodil International University (DIU)";
  const status = user?.rider_verification_status || (user?.is_rider ? "approved" : "unverified");
  const isApproved = Boolean(user?.is_rider && status === "approved");

  // Determine current screen mode
  if (isApproved) {
    return renderApprovedView(user, university);
  }
  if (status === "pending" && !applicationState.forceReapply) {
    return renderPendingView(user, university);
  }
  if (status === "rejected" && !applicationState.forceReapply) {
    return renderRejectedView(user, university);
  }
  if (status === "revoked" && !applicationState.forceReapply) {
    return renderRevokedView(user, university);
  }

  // Pre-fill previously stored values if available from user profile
  if (!applicationState.fields.driving_license_number && user?.driving_license_number) {
    applicationState.fields.driving_license_number = user.driving_license_number;
  }
  if (!applicationState.fields.driving_license_expiry && user?.driving_license_expiry) {
    applicationState.fields.driving_license_expiry = user.driving_license_expiry;
  }

  return renderWizardView(user, university);
}

// ============================================================================
// 1. APPROVED RIDER VIEW
// ============================================================================
function renderApprovedView(user, university) {
  return `
    <div class="become-rider-page" style="padding: 2rem 0 4rem;">
      <div class="container" style="max-width: 840px; margin: 0 auto; padding: 0 1rem; display: flex; flex-direction: column; gap: 1.5rem;">
        
        <!-- Header Hero -->
        <div class="card" style="padding: 2rem; border-radius: 1rem; border-left: 6px solid #10b981; background: var(--bg-card); box-shadow: 0 6px 20px rgba(0,0,0,0.05);">
          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 0.5rem;">
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0;">
              ${t("rider_already_rider_title")}
            </h1>
            <span style="display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 600; color: #16A34A;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>Active Vetted Peer
            </span>
          </div>
          <p style="color: var(--text-light); font-size: 0.92rem; margin: 0; line-height: 1.5;">
            ${t("rider_already_verified_text")}
          </p>
        </div>

        <!-- Verified Credentials Details Card -->
        <div class="card" style="padding: 2rem; border-radius: 1rem; background: var(--bg-card); box-shadow: 0 4px 16px rgba(0,0,0,0.04);">
          <h3 style="font-size: 1.15rem; font-weight: 700; margin: 0 0 1.25rem; color: var(--text-main); display: flex; align-items: center; gap: 0.5rem;">
            Verified Campus Credentials
          </h3>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.25rem; margin-bottom: 2rem;">
            <div style="background: var(--bg-subtle, #f8fafc); padding: 1rem; border-radius: 0.75rem; border: 1px solid var(--border-subtle);">
              <div style="font-size: 0.75rem; color: var(--text-light); text-transform: uppercase; font-weight: 700;">BRTA License #</div>
              <div style="font-size: 1rem; font-weight: 800; color: var(--text-main); margin-top: 0.25rem;">
                ${user.driving_license_number || "Verified on file"}
              </div>
            </div>

            <div style="background: var(--bg-subtle, #f8fafc); padding: 1rem; border-radius: 0.75rem; border: 1px solid var(--border-subtle);">
              <div style="font-size: 0.75rem; color: var(--text-light); text-transform: uppercase; font-weight: 700;">License Expiry</div>
              <div style="font-size: 1rem; font-weight: 800; color: var(--text-main); margin-top: 0.25rem;">
                ${user.driving_license_expiry || "Active"}
              </div>
            </div>

            <div style="background: var(--bg-subtle, #f8fafc); padding: 1rem; border-radius: 0.75rem; border: 1px solid var(--border-subtle);">
              <div style="font-size: 0.75rem; color: var(--text-light); text-transform: uppercase; font-weight: 700;">Student ID Vetting</div>
              <div style="font-size: 1rem; font-weight: 800; color: #10b981; margin-top: 0.25rem; display: flex; align-items: center; gap: 0.35rem;">
                Verified Institutional ID
              </div>
            </div>
          </div>

          <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
            <a href="#/offer-ride" class="btn btn-primary" style="padding: 0.75rem 1.75rem; font-weight: 700; border-radius: 0.65rem;">
              ${t("dash_btn_offer_ride")}
            </a>
            <a href="#/my-motorcycles" class="btn btn-outline" style="padding: 0.75rem 1.5rem; font-weight: 700; border-radius: 0.65rem;">
              ${t("nav_my_motorcycles")}
            </a>
            <a href="#/dashboard" class="btn btn-outline" style="padding: 0.75rem 1.5rem; font-weight: 700; border-radius: 0.65rem;">
              ${t("nav_dashboard")}
            </a>
          </div>
        </div>

      </div>
    </div>
  `;
}

// ============================================================================
// 2. PENDING REVIEW VIEW (WITH STATUS TRACKER)
// ============================================================================
function renderPendingView(user, university) {
  const appliedDate = user.rider_applied_at ? new Date(user.rider_applied_at).toLocaleDateString() : "Recently Submitted";

  return `
    <div class="become-rider-page" style="padding: 2rem 0 4rem;">
      <div class="container" style="max-width: 840px; margin: 0 auto; padding: 0 1rem; display: flex; flex-direction: column; gap: 1.5rem;">
        
        <!-- Pending Banner -->
        <div class="card" style="padding: 2rem; border-radius: 1rem; border-left: 6px solid #f59e0b; background: var(--bg-card); box-shadow: 0 6px 20px rgba(0,0,0,0.05);">
          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 0.5rem;">
            <h1 style="font-size: 1.65rem; font-weight: 800; color: var(--text-main); margin: 0;">
              ${t("rider_status_pending_title")}
            </h1>
            <button id="btn-refresh-status" class="btn btn-outline btn-sm" style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.78rem;">
              ${t("rider_btn_refresh_status")}
            </button>
          </div>
          <p style="color: var(--text-light); font-size: 0.92rem; margin: 0; line-height: 1.5;">
            ${t("rider_status_pending_desc")}
          </p>
        </div>

        <!-- 3-Step Review Progress Tracker -->
        <div class="card" style="padding: 2rem; border-radius: 1rem; background: var(--bg-card); box-shadow: 0 4px 16px rgba(0,0,0,0.04);">
          <h3 style="font-size: 1.1rem; font-weight: 700; margin: 0 0 1.5rem; color: var(--text-main);">
            Verification Lifecycle Tracker
          </h3>

          <div style="display: flex; align-items: center; justify-content: space-between; position: relative; margin: 1rem 0 2rem; gap: 0.5rem;">
            <!-- Connector line -->
            <div style="position: absolute; top: 1.25rem; left: 15%; right: 15%; height: 3px; background: #e2e8f0; z-index: 1;"></div>
            <div style="position: absolute; top: 1.25rem; left: 15%; width: 35%; height: 3px; background: #10b981; z-index: 2;"></div>

            <!-- Step 1 -->
            <div style="display: flex; flex-direction: column; align-items: center; text-align: center; position: relative; z-index: 3; flex: 1;">
              <div style="width: 2.5rem; height: 2.5rem; border-radius: 50%; background: #10b981; color: white; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1rem; box-shadow: 0 0 0 4px #d1fae5;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              </div>
              <div style="font-size: 0.85rem; font-weight: 700; color: var(--text-main); margin-top: 0.5rem;">
                ${t("rider_status_step_submitted")}
              </div>
              <div style="font-size: 0.75rem; color: var(--text-light);">${appliedDate}</div>
            </div>

            <!-- Step 2 -->
            <div style="display: flex; flex-direction: column; align-items: center; text-align: center; position: relative; z-index: 3; flex: 1;">
              <div style="width: 2.5rem; height: 2.5rem; border-radius: 50%; background: #f59e0b; color: white; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1rem; box-shadow: 0 0 0 4px #fef3c7; animation: pulse 2s infinite;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              </div>
              <div style="font-size: 0.85rem; font-weight: 700; color: #d97706; margin-top: 0.5rem;">
                ${t("rider_status_step_review")}
              </div>
              <div style="font-size: 0.75rem; color: var(--text-light);">Campus Admin Desk</div>
            </div>

            <!-- Step 3 -->
            <div style="display: flex; flex-direction: column; align-items: center; text-align: center; position: relative; z-index: 3; flex: 1;">
              <div style="width: 2.5rem; height: 2.5rem; border-radius: 50%; background: #e2e8f0; color: #94a3b8; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1rem;">
                3
              </div>
              <div style="font-size: 0.85rem; font-weight: 700; color: #94a3b8; margin-top: 0.5rem;">
                ${t("rider_status_step_decision")}
              </div>
              <div style="font-size: 0.75rem; color: var(--text-light);">Rider Enabled</div>
            </div>
          </div>

          <!-- Notice banner -->
          <div style="background: rgba(245, 158, 11, 0.08); border-left: 4px solid #f59e0b; padding: 1rem 1.25rem; border-radius: 0.5rem; font-size: 0.86rem; color: var(--text-main); line-height: 1.5;">
            ℹ️ <strong>${t("rider_status_eta_notice")}</strong> Once approved, you will receive an in-app notification and your rider dashboard will automatically unlock.
          </div>

          <div style="margin-top: 1.5rem; display: flex; gap: 1rem; flex-wrap: wrap;">
            <a href="#/dashboard" class="btn btn-outline" style="padding: 0.65rem 1.5rem; font-weight: 700; border-radius: 0.65rem;">
              ← Back to Passenger Dashboard
            </a>
          </div>
        </div>

      </div>
    </div>
  `;
}

// ============================================================================
// 3. REJECTED RIDER VIEW
// ============================================================================
function renderRejectedView(user, university) {
  const reason = user.rider_rejection_reason || "The uploaded documents were unclear or did not meet campus safety standards.";

  return `
    <div class="become-rider-page" style="padding: 2rem 0 4rem;">
      <div class="container" style="max-width: 840px; margin: 0 auto; padding: 0 1rem; display: flex; flex-direction: column; gap: 1.5rem;">
        
        <!-- Rejection Header -->
        <div class="card" style="padding: 2rem; border-radius: 1rem; border-left: 6px solid #ef4444; background: var(--bg-card); box-shadow: 0 6px 20px rgba(0,0,0,0.05);">
          <h1 style="font-size: 1.65rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.5rem;">
            ${t("rider_status_rejected_title")}
          </h1>
          <p style="color: var(--text-light); font-size: 0.92rem; margin: 0; line-height: 1.5;">
            ${t("rider_status_rejected_desc")}
          </p>
        </div>

        <!-- Rejection Detail Card -->
        <div class="card" style="padding: 2rem; border-radius: 1rem; background: var(--bg-card); box-shadow: 0 4px 16px rgba(0,0,0,0.04);">
          <div style="background: rgba(239, 68, 68, 0.08); border: 1.5px solid rgba(239, 68, 68, 0.25); border-radius: 0.75rem; padding: 1.25rem; margin-bottom: 1.75rem;">
            <div style="font-size: 0.82rem; font-weight: 800; text-transform: uppercase; color: #dc2626; margin-bottom: 0.35rem;">
              ${t("rider_status_rejection_reason_label")}
            </div>
            <div style="font-size: 0.95rem; font-weight: 600; color: var(--text-main); line-height: 1.5;">
              "${reason}"
            </div>
          </div>

          <p style="font-size: 0.88rem; color: var(--text-light); line-height: 1.6; margin-bottom: 1.75rem;">
            You may correct the noted discrepancies and resubmit your rider verification application. Please ensure all newly photographed documents are sharp, well-lit, and unexpired.
          </p>

          <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
            <button id="btn-reapply-rider" class="btn btn-primary" style="padding: 0.75rem 2rem; font-weight: 700; border-radius: 0.65rem; background: linear-gradient(135deg, #10b981 0%, #0f766e 100%);">
              ${t("rider_btn_reapply")}
            </button>
            <a href="#/dashboard" class="btn btn-outline" style="padding: 0.75rem 1.5rem; font-weight: 700; border-radius: 0.65rem;">
              ← ${t("nav_dashboard")}
            </a>
          </div>
        </div>

      </div>
    </div>
  `;
}

// ============================================================================
// 4. REVOKED RIDER VIEW
// ============================================================================
function renderRevokedView(user, university) {
  const reason = user.rider_rejection_reason || "Violation of campus rider safety charter or administrative policy.";

  return `
    <div class="become-rider-page" style="padding: 2rem 0 4rem;">
      <div class="container" style="max-width: 840px; margin: 0 auto; padding: 0 1rem; display: flex; flex-direction: column; gap: 1.5rem;">
        
        <div class="card" style="padding: 2rem; border-radius: 1rem; border-left: 6px solid #6b7280; background: var(--bg-card); box-shadow: 0 6px 20px rgba(0,0,0,0.05);">
          <span style="display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 600; color: #DC2626; margin-bottom: 0.75rem;">
            <span style="width: 6px; height: 6px; border-radius: 50%; background: #DC2626;"></span>
            ${t("rider_status_revoked_title")}
          </span>

          <h1 style="font-size: 1.65rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.5rem;">
            ${t("rider_status_revoked_title")}
          </h1>
          <p style="color: var(--text-light); font-size: 0.92rem; margin: 0; line-height: 1.5;">
            ${t("rider_status_revoked_desc")}
          </p>
        </div>

        <div class="card" style="padding: 2rem; border-radius: 1rem; background: var(--bg-card); box-shadow: 0 4px 16px rgba(0,0,0,0.04);">
          <div style="background: rgba(107, 114, 128, 0.1); border: 1px solid #d1d5db; border-radius: 0.75rem; padding: 1.25rem; margin-bottom: 1.5rem;">
            <div style="font-size: 0.8rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted); margin-bottom: 0.35rem;">
              Administrative Notice
            </div>
            <div style="font-size: 0.95rem; color: var(--text-main); font-weight: 600;">
              ${reason}
            </div>
          </div>

          <p style="font-size: 0.88rem; color: var(--text-light); margin-bottom: 1.5rem;">
            If you believe this revocation was made in error or if your license has since been renewed, please visit your campus transport liaison officer or contact university safety support.
          </p>

          <a href="#/dashboard" class="btn btn-outline" style="padding: 0.65rem 1.5rem; font-weight: 700; border-radius: 0.65rem;">
            ← Return to Dashboard
          </a>
        </div>

      </div>
    </div>
  `;
}

// ============================================================================
// 5. THE 3-STEP WIZARD VIEW
// ============================================================================
function renderWizardView(user, university) {
  const currentStep = applicationState.step;
  const f = applicationState.fields;

  return `
    <div class="become-rider-page" style="padding: 1.5rem 0 3.5rem;">
      <div class="container" style="max-width: 920px; margin: 0 auto; padding: 0 1rem; display: flex; flex-direction: column; gap: 1.5rem;">
        
        <!-- Hero Header Card -->
        <div class="card" style="padding: 1.75rem 2rem; border-radius: 1rem; border-left: 5px solid #10b981; background: var(--bg-card); box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);">
          <h1 style="font-size: 1.65rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.35rem; line-height: 1.25;">
            ${t("rider_application_title")}
          </h1>
          <p style="color: var(--text-light); font-size: 0.88rem; line-height: 1.5; margin: 0; max-width: 720px;">
            ${t("rider_application_desc")}
          </p>
        </div>

        <!-- Wizard Stepper Navigation -->
        <div class="card" style="padding: 1rem 1.5rem; border-radius: 0.85rem; background: var(--bg-card); box-shadow: 0 2px 8px rgba(0,0,0,0.03);">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; flex-wrap: wrap;">
            
            <!-- Step 1 Tab -->
            <div class="wizard-step-tab ${currentStep === 1 ? 'active' : (currentStep > 1 ? 'completed' : '')}" data-step="1" style="display: flex; align-items: center; gap: 0.6rem; cursor: pointer; flex: 1; min-width: 180px;">
              <div style="width: 2rem; height: 2rem; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.85rem; background: ${currentStep === 1 ? '#10b981' : (currentStep > 1 ? '#059669' : '#e2e8f0')}; color: ${currentStep >= 1 && currentStep !== 0 ? '#ffffff' : '#64748b'};">
                ${currentStep > 1 ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>' : '1'}
              </div>
              <div>
                <div style="font-size: 0.85rem; font-weight: 700; color: ${currentStep === 1 ? 'var(--text-main)' : 'var(--text-light)'};">
                  ${t("rider_step1_tab")}
                </div>
                <div style="font-size: 0.72rem; color: var(--text-muted);">License &amp; ID Scan</div>
              </div>
            </div>

            <!-- Arrow -->
            <div style="color: var(--border-subtle); font-size: 1.2rem; display: none;">→</div>

            <!-- Step 2 Tab -->
            <div class="wizard-step-tab ${currentStep === 2 ? 'active' : (currentStep > 2 ? 'completed' : '')}" data-step="2" style="display: flex; align-items: center; gap: 0.6rem; cursor: ${currentStep >= 2 ? 'pointer' : 'default'}; flex: 1; min-width: 180px;">
              <div style="width: 2rem; height: 2rem; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.85rem; background: ${currentStep === 2 ? '#10b981' : (currentStep > 2 ? '#059669' : '#e2e8f0')}; color: ${currentStep >= 2 ? '#ffffff' : '#64748b'};">
                ${currentStep > 2 ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>' : '2'}
              </div>
              <div>
                <div style="font-size: 0.85rem; font-weight: 700; color: ${currentStep === 2 ? 'var(--text-main)' : 'var(--text-light)'};">
                  ${t("rider_step2_tab")}
                </div>
                <div style="font-size: 0.72rem; color: var(--text-muted);">Motorcycle &amp; Plate</div>
              </div>
            </div>

            <!-- Arrow -->
            <div style="color: var(--border-subtle); font-size: 1.2rem; display: none;">→</div>

            <!-- Step 3 Tab -->
            <div class="wizard-step-tab ${currentStep === 3 ? 'active' : ''}" data-step="3" style="display: flex; align-items: center; gap: 0.6rem; cursor: ${currentStep === 3 ? 'pointer' : 'default'}; flex: 1; min-width: 180px;">
              <div style="width: 2rem; height: 2rem; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.85rem; background: ${currentStep === 3 ? '#10b981' : '#e2e8f0'}; color: ${currentStep === 3 ? '#ffffff' : '#64748b'};">
                3
              </div>
              <div>
                <div style="font-size: 0.85rem; font-weight: 700; color: ${currentStep === 3 ? 'var(--text-main)' : 'var(--text-light)'};">
                  ${t("rider_step3_tab")}
                </div>
                <div style="font-size: 0.72rem; color: var(--text-muted);">Pledges &amp; Submit</div>
              </div>
            </div>

          </div>
        </div>

        <!-- Alert Notification Box -->
        <div id="rider-app-alert" style="display: none; padding: 0.9rem 1.25rem; border-radius: 0.65rem; font-size: 0.88rem; font-weight: 600;"></div>

        <!-- Main Form Card Container -->
        <div class="card" style="padding: 2rem; border-radius: 1rem; background: var(--bg-card); box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);">
          <form id="rider-apply-form" novalidate>
            
            <!-- ========================================================
                 STEP 1: PERSONAL & DRIVING LICENSE INFORMATION
                 ======================================================== -->
            <div id="step-pane-1" style="${currentStep === 1 ? 'display: block;' : 'display: none;'}">
              <div style="margin-bottom: 1.5rem;">
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                  <span class="form-step-badge">${t("rider_badge_step1")}</span>
                  <h3 style="font-size: 1.2rem; font-weight: 800; color: var(--text-main); margin: 0;">
                    ${t("rider_step1_title")}
                  </h3>
                </div>
                <p style="font-size: 0.84rem; color: var(--text-light); margin: 0.2rem 0 0; line-height: 1.45;">
                  ${t("rider_step1_desc")}
                </p>
              </div>

              <!-- Applicant identity confirmation -->
              <div style="background: var(--bg-subtle, #f8fafc); border: 1px solid var(--border-subtle); border-radius: 0.75rem; padding: 1rem 1.25rem; margin-bottom: 1.5rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem;">
                <div>
                  <div style="font-size: 0.75rem; color: var(--text-light); font-weight: 700; text-transform: uppercase;">Applicant Account</div>
                  <div style="font-size: 0.95rem; font-weight: 800; color: var(--text-main);">${user.full_name || "Student"}</div>
                  <div style="font-size: 0.8rem; color: var(--text-muted);">${user.email} &bull; ID: ${user.student_id || "Registered"}</div>
                </div>
                <span class="meta-tag">
                  Tenant: ${university}
                </span>
              </div>

              <!-- License Number & Expiry Date Inputs -->
              <div class="offer-grid-two" style="margin-bottom: 1.75rem;">
                <div class="offer-field-group">
                  <label class="offer-label" for="rider-license-no">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"></rect><line x1="2" x2="22" y1="10" y2="10"></line></svg>
                    <span>${t("rider_lbl_license_no")}</span>
                    <span style="color: #ef4444;">*</span>
                  </label>
                  <input type="text" id="rider-license-no" class="offer-input" placeholder="e.g. DK01234567" value="${f.driving_license_number}" required autocomplete="off">
                  <span class="offer-helper">${t("rider_license_hint")}</span>
                </div>

                <div class="offer-field-group">
                  <label class="offer-label" for="rider-license-expiry">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                    <span>${t("rider_lbl_license_expiry")}</span>
                    <span style="color: #ef4444;">*</span>
                  </label>
                  <input type="date" id="rider-license-expiry" class="offer-input" value="${f.driving_license_expiry}" required>
                  <span class="offer-helper">${t("moto_field_expiry_hint") || "Must be valid for campus ride scheduling"}</span>
                </div>
              </div>

              <!-- Mandatory Document Uploads Header -->
              <div style="margin-bottom: 1rem;">
                <h4 style="font-size: 1rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
                  Mandatory Verification Documents
                </h4>
                <p style="font-size: 0.8rem; color: var(--text-light); margin: 0;">
                  Upload clean, high-resolution scans or photos of your government and campus credentials.
                </p>
              </div>

              <!-- File Upload Grid -->
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.25rem; margin-bottom: 2rem;">
                
                <!-- Upload 1: License Front -->
                ${renderFileUploadCard("license_front", t("rider_lbl_license_front"), true, `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"></rect><line x1="2" x2="22" y1="10" y2="10"></line></svg>`)}

                <!-- Upload 2: License Back -->
                ${renderFileUploadCard("license_back", t("rider_lbl_license_back"), true, `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"></path><path d="M16 21h5v-5"></path></svg>`)}

                <!-- Upload 3: Student ID Card -->
                ${renderFileUploadCard("student_id_card", t("rider_lbl_student_id"), true, `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>`)}

              </div>

              <!-- Step 1 Navigation Actions -->
              <div style="display: flex; justify-content: flex-end; border-top: 1px solid var(--border-subtle); padding-top: 1.5rem;">
                <button type="button" id="btn-next-step-1" class="btn btn-primary" style="padding: 0.75rem 2rem; font-weight: 700; border-radius: 0.65rem; background: linear-gradient(135deg, #10b981 0%, #0f766e 100%);">
                  ${t("rider_btn_next")}
                </button>
              </div>
            </div>

            <!-- ========================================================
                 STEP 2: MOTORCYCLE INFORMATION
                 ======================================================== -->
            <div id="step-pane-2" style="${currentStep === 2 ? 'display: block;' : 'display: none;'}">
              <div style="margin-bottom: 1.5rem;">
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                  <span class="form-step-badge">${t("rider_badge_step2")}</span>
                  <h3 style="font-size: 1.2rem; font-weight: 800; color: var(--text-main); margin: 0;">
                    ${t("rider_step2_title")}
                  </h3>
                </div>
                <p style="font-size: 0.84rem; color: var(--text-light); margin: 0.2rem 0 0; line-height: 1.45;">
                  ${t("rider_step2_desc")}
                </p>
              </div>

              <!-- Brand & Model -->
              <div class="offer-grid-two" style="margin-bottom: 1.25rem;">
                <div class="offer-field-group">
                  <label class="offer-label" for="rider-moto-brand">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>
                    <span>${t("rider_lbl_moto_brand")}</span>
                    <span style="color: #ef4444;">*</span>
                  </label>
                  <input type="text" id="rider-moto-brand" class="offer-input" placeholder="e.g. Yamaha, Honda, Suzuki" value="${f.motorcycle_brand}" required autocomplete="off">
                </div>

                <div class="offer-field-group">
                  <label class="offer-label" for="rider-moto-model">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"></circle><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="15" cy="5" r="1"></circle><path d="M12 17.5V14l-3-3 4-3 2 3h2"></path></svg>
                    <span>${t("rider_lbl_moto_model")}</span>
                    <span style="color: #ef4444;">*</span>
                  </label>
                  <input type="text" id="rider-moto-model" class="offer-input" placeholder="e.g. FZS V3, CB Hornet 160R" value="${f.motorcycle_model}" required autocomplete="off">
                </div>
              </div>

              <!-- Plate, Color, CC, Reg # -->
              <div class="grid-three-moto" style="margin-bottom: 1.5rem;">
                <div class="offer-field-group">
                  <label class="offer-label" for="rider-moto-plate">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="9" x2="20" y2="9"></line><line x1="4" y1="15" x2="20" y2="15"></line><line x1="10" y1="3" x2="8" y2="21"></line><line x1="16" y1="3" x2="14" y2="21"></line></svg>
                    <span>${t("rider_lbl_license_plate")}</span>
                    <span style="color: #ef4444;">*</span>
                  </label>
                  <input type="text" id="rider-moto-plate" class="offer-input" placeholder="e.g. Dhaka Metro-La 12-3456" value="${f.license_plate}" required autocomplete="off">
                </div>

                <div class="offer-field-group">
                  <label class="offer-label" for="rider-moto-color">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5"></circle><circle cx="17.5" cy="10.5" r=".5"></circle><circle cx="8.5" cy="7.5" r=".5"></circle><circle cx="6.5" cy="12.5" r=".5"></circle><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"></path></svg>
                    <span>${t("rider_lbl_moto_color")}</span>
                    <span style="color: #ef4444;">*</span>
                  </label>
                  <input type="text" id="rider-moto-color" class="offer-input" placeholder="e.g. Matte Black" value="${f.motorcycle_color}" required autocomplete="off">
                </div>

                <div class="offer-field-group">
                  <label class="offer-label" for="rider-moto-cc">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                    <span>${t("rider_lbl_moto_cc")}</span>
                  </label>
                  <input type="number" id="rider-moto-cc" class="offer-input" placeholder="150" min="50" max="500" value="${f.motorcycle_cc}">
                </div>
              </div>

              <div class="offer-field-group" style="margin-bottom: 1.75rem;">
                <label class="offer-label" for="rider-moto-reg">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
                  <span>${t("rider_lbl_reg_no")}</span>
                </label>
                <input type="text" id="rider-moto-reg" class="offer-input" placeholder="e.g. REG-DH-98214" value="${f.registration_number}" autocomplete="off">
                <span class="offer-helper">${t("rider_reg_no_hint")}</span>
              </div>

              <!-- Optional Vehicle Documents Upload -->
              <div style="margin-bottom: 1rem;">
                <h4 style="font-size: 1rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
                  Vehicle Registration &amp; Photos (Optional)
                </h4>
                <p style="font-size: 0.8rem; color: var(--text-light); margin: 0;">
                  Providing your BRTA registration document accelerates administrative verification approval.
                </p>
              </div>

              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.25rem; margin-bottom: 2rem;">
                ${renderFileUploadCard("registration_doc", t("rider_lbl_reg_doc"), false, `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"></path><path d="M6 6h10"></path><path d="M6 10h10"></path></svg>`)}
                ${renderFileUploadCard("motorcycle_photo", t("rider_lbl_moto_photo"), false, `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>`)}
              </div>

              <!-- Step 2 Navigation Actions -->
              <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-subtle); padding-top: 1.5rem;">
                <button type="button" id="btn-back-step-2" class="btn btn-outline" style="padding: 0.75rem 1.5rem; font-weight: 700; border-radius: 0.65rem;">
                  ${t("rider_btn_prev")}
                </button>
                <button type="button" id="btn-next-step-2" class="btn btn-primary" style="padding: 0.75rem 2rem; font-weight: 700; border-radius: 0.65rem; background: linear-gradient(135deg, #10b981 0%, #0f766e 100%);">
                  ${t("rider_btn_next")}
                </button>
              </div>
            </div>

            <!-- ========================================================
                 STEP 3: REVIEW & COMMITMENT CONFIRMATION
                 ======================================================== -->
            <div id="step-pane-3" style="${currentStep === 3 ? 'display: block;' : 'display: none;'}">
              <div style="margin-bottom: 1.5rem;">
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                  <span class="form-step-badge">${t("rider_badge_step3")}</span>
                  <h3 style="font-size: 1.2rem; font-weight: 800; color: var(--text-main); margin: 0;">
                    ${t("rider_step3_title")}
                  </h3>
                </div>
                <p style="font-size: 0.84rem; color: var(--text-light); margin: 0.2rem 0 0; line-height: 1.45;">
                  Carefully review your application information and accept the campus commuter safety charter before final submission.
                </p>
              </div>

              <!-- Summary Card 1: Details Preview -->
              <div style="background: var(--bg-subtle, #f8fafc); border: 1px solid var(--border-subtle); border-radius: 0.85rem; padding: 1.5rem; margin-bottom: 1.5rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; border-bottom: 1px solid var(--border-subtle); padding-bottom: 0.75rem;">
                  <h4 style="font-size: 1rem; font-weight: 800; margin: 0; color: var(--text-main);">
                    ${t("rider_review_summary")}
                  </h4>
                  <div style="display: flex; gap: 0.5rem;">
                    <button type="button" id="btn-edit-step1" class="btn btn-outline btn-sm" style="font-size: 0.75rem; padding: 0.25rem 0.65rem;">
                      Edit Step 1
                    </button>
                    <button type="button" id="btn-edit-step2" class="btn btn-outline btn-sm" style="font-size: 0.75rem; padding: 0.25rem 0.65rem;">
                      Edit Step 2
                    </button>
                  </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
                  <div>
                    <span style="font-size: 0.75rem; color: var(--text-light); text-transform: uppercase; font-weight: 700;">BRTA License #</span>
                    <div id="review-license-no" style="font-size: 0.95rem; font-weight: 700; color: var(--text-main);">-</div>
                  </div>
                  <div>
                    <span style="font-size: 0.75rem; color: var(--text-light); text-transform: uppercase; font-weight: 700;">License Expiry</span>
                    <div id="review-license-expiry" style="font-size: 0.95rem; font-weight: 700; color: var(--text-main);">-</div>
                  </div>
                  <div>
                    <span style="font-size: 0.75rem; color: var(--text-light); text-transform: uppercase; font-weight: 700;">Motorcycle</span>
                    <div id="review-moto-name" style="font-size: 0.95rem; font-weight: 700; color: var(--text-main);">-</div>
                  </div>
                  <div>
                    <span style="font-size: 0.75rem; color: var(--text-light); text-transform: uppercase; font-weight: 700;">License Plate</span>
                    <div id="review-moto-plate" style="font-size: 0.95rem; font-weight: 700; color: var(--text-main);">-</div>
                  </div>
                  <div>
                    <span style="font-size: 0.75rem; color: var(--text-light); text-transform: uppercase; font-weight: 700;">Color &amp; CC</span>
                    <div id="review-moto-details" style="font-size: 0.95rem; font-weight: 700; color: var(--text-main);">-</div>
                  </div>
                  <div>
                    <span style="font-size: 0.75rem; color: var(--text-light); text-transform: uppercase; font-weight: 700;">Registration #</span>
                    <div id="review-moto-reg" style="font-size: 0.95rem; font-weight: 700; color: var(--text-main);">-</div>
                  </div>
                </div>
              </div>

              <!-- Summary Card 2: Attached Documents -->
              <div style="background: var(--bg-subtle, #f8fafc); border: 1px solid var(--border-subtle); border-radius: 0.85rem; padding: 1.5rem; margin-bottom: 1.5rem;">
                <h4 style="font-size: 0.95rem; font-weight: 800; margin: 0 0 0.85rem; color: var(--text-main);">
                  ${t("rider_review_docs")}
                </h4>
                <div id="review-docs-list" style="display: flex; flex-direction: column; gap: 0.65rem;">
                  <!-- Dynamically populated -->
                </div>
              </div>

              <!-- Pledges Checkboxes -->
              <div style="display: flex; flex-direction: column; gap: 0.85rem; margin-bottom: 2rem;">
                <label class="form-commitment-card" for="rider-pledge-capacity" style="cursor: pointer;">
                  <input type="checkbox" id="rider-pledge-capacity" required>
                  <div style="min-width: 0; flex: 1;">
                    <div style="font-size: 0.88rem; font-weight: 700; color: var(--text-main);">
                      <strong>${t("rider_pledge_1_bold")}</strong>
                    </div>
                    <div style="font-size: 0.78rem; color: var(--text-light); margin-top: 0.2rem;">
                      ${t("rider_pledge_1_text")}
                    </div>
                  </div>
                </label>

                <label class="form-commitment-card" for="rider-pledge-helmet" style="cursor: pointer;">
                  <input type="checkbox" id="rider-pledge-helmet" required>
                  <div style="min-width: 0; flex: 1;">
                    <div style="font-size: 0.88rem; font-weight: 700; color: var(--text-main);">
                      <strong>${t("rider_pledge_2_bold")}</strong>
                    </div>
                    <div style="font-size: 0.78rem; color: var(--text-light); margin-top: 0.2rem;">
                      ${t("rider_pledge_2_text")}
                    </div>
                  </div>
                </label>

                <label class="form-commitment-card" for="rider-pledge-cost" style="cursor: pointer;">
                  <input type="checkbox" id="rider-pledge-cost" required>
                  <div style="min-width: 0; flex: 1;">
                    <div style="font-size: 0.88rem; font-weight: 700; color: var(--text-main);">
                      <strong>${t("rider_pledge_3_bold")}</strong>
                    </div>
                    <div style="font-size: 0.78rem; color: var(--text-light); margin-top: 0.2rem;">
                      ${t("rider_pledge_3_text")}
                    </div>
                  </div>
                </label>
              </div>

              <!-- Step 3 Navigation Actions -->
              <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-subtle); padding-top: 1.5rem;">
                <button type="button" id="btn-back-step-3" class="btn btn-outline" style="padding: 0.75rem 1.5rem; font-weight: 700; border-radius: 0.65rem;">
                  ${t("rider_btn_prev")}
                </button>
                <button type="submit" id="rider-submit-btn" class="btn btn-primary" style="padding: 0.75rem 2.5rem; font-weight: 800; border-radius: 0.65rem; background: linear-gradient(135deg, #10b981 0%, #0f766e 100%); box-shadow: 0 4px 14px rgba(16, 185, 129, 0.35);">
                  ${t("rider_btn_submit_application")}
                </button>
              </div>
            </div>

          </form>
        </div>

      </div>
    </div>
  `;
}

// Helper to render individual file dropzone cards
function renderFileUploadCard(id, label, isRequired, icon) {
  const currentFile = applicationState.files[id];
  const previewUrl = applicationState.previews[id];

  return `
    <div class="file-upload-wrapper" id="wrapper-${id}" style="display: flex; flex-direction: column; gap: 0.4rem;">
      <label style="font-size: 0.85rem; font-weight: 700; color: var(--text-main); display: flex; align-items: center; justify-content: space-between;">
        <span>${icon} ${label}</span>
        ${isRequired ? '<span style="color: #ef4444; font-size: 0.8rem;">* Required</span>' : '<span style="color: var(--text-muted); font-size: 0.75rem;">Optional</span>'}
      </label>

      <div class="auth-upload-card drop-zone" id="dropzone-${id}" data-target="${id}" style="min-height: 140px; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative; overflow: hidden; padding: 1rem; border: 2px dashed ${currentFile ? '#10b981' : '#cbd5e1'}; background: ${currentFile ? 'rgba(16, 185, 129, 0.04)' : 'rgba(248, 250, 252, 0.8)'};">
        <input type="file" id="input-${id}" name="${id}" accept=".jpg,.jpeg,.png,.pdf" style="display: none;">
        
        <div id="content-empty-${id}" style="${currentFile ? 'display: none;' : 'display: flex; flex-direction: column; align-items: center;'}">
          <div class="auth-upload-icon" style="font-size: 1.25rem;">
            ${icon}
          </div>
          <div style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.2rem;">
            ${t("rider_file_drop_hint") || "Click to browse or drag & drop"}
          </div>
          <div style="font-size: 0.72rem; color: var(--text-muted);">
            JPG, PNG, PDF (Max 10MB)
          </div>
        </div>

        <div id="content-selected-${id}" style="${currentFile ? 'display: flex; flex-direction: column; align-items: center; gap: 0.5rem; width: 100%;' : 'display: none;'}">
          ${previewUrl && previewUrl.startsWith("data:image") ? `
            <img src="${previewUrl}" alt="Preview" style="max-height: 65px; border-radius: 0.4rem; object-fit: contain; box-shadow: 0 2px 6px rgba(0,0,0,0.1);">
          ` : `
            <div style="display: flex; justify-content: center; color: #55B4F0;"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg></div>
          `}
          <div style="text-align: center; width: 100%;">
            <div id="filename-${id}" style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 220px; margin: 0 auto;">
              ${currentFile ? currentFile.name : ""}
            </div>
            <div id="filesize-${id}" style="font-size: 0.72rem; color: #10b981; font-weight: 600;">
              ${currentFile ? formatFileSize(currentFile.size) : ""} &bull; Ready
            </div>
          </div>
          <div style="display: flex; gap: 0.45rem; align-items: center; margin-top: 0.25rem;">
            ${previewUrl && previewUrl.startsWith("data:image") ? `
              <button type="button" class="btn btn-outline btn-sm btn-crop-file" data-target="${id}" style="font-size: 0.72rem; padding: 0.2rem 0.65rem; border-color: #38b6ff; color: #0284c7; background: var(--bg-card); font-weight: 700; border-radius: 6px;">
                Crop
              </button>
            ` : ""}
            <button type="button" class="btn btn-outline btn-sm btn-clear-file" data-target="${id}" style="font-size: 0.72rem; padding: 0.2rem 0.6rem; border-color: #cbd5e1; border-radius: 6px;">
              Remove
            </button>
          </div>
        </div>
      </div>
      
      <div id="error-${id}" style="display: none; font-size: 0.75rem; color: #ef4444; font-weight: 600;"></div>
    </div>
  `;
}

function formatFileSize(bytes) {
  if (!bytes) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

// ============================================================================
// 6. EVENT ATTACHMENT & REACTIVE LOGIC
// ============================================================================
export function initBecomeRiderEvents() {
  const user = getUser();
  if (!isAuthenticated()) return;

  // Refresh status button
  const refreshBtn = document.getElementById("btn-refresh-status");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", async () => {
      refreshBtn.disabled = true;
      refreshBtn.textContent = "Checking...";
      try {
        const res = await fetchWithAuth("/api/v1/users/profile");
        if (res.ok) {
          const freshUser = await res.json();
          setAuth(null, freshUser);
          window.location.reload();
        }
      } catch (e) {
        refreshBtn.disabled = false;
        refreshBtn.textContent = "Refresh Status";
      }
    });
  }

  // Reapply button in rejected view
  const reapplyBtn = document.getElementById("btn-reapply-rider");
  if (reapplyBtn) {
    reapplyBtn.addEventListener("click", () => {
      applicationState.forceReapply = true;
      applicationState.step = 1;
      const app = document.querySelector("#app");
      if (app) {
        app.innerHTML = renderBecomeRiderPage();
        initBecomeRiderEvents();
      }
    });
  }

  const form = document.getElementById("rider-apply-form");
  if (!form) return;

  const alertBox = document.getElementById("rider-app-alert");
  const showAlert = (msg, isError = false) => {
    if (!alertBox) return;
    alertBox.style.display = "block";
    alertBox.style.background = isError ? "rgba(239, 68, 68, 0.12)" : "rgba(16, 185, 129, 0.12)";
    alertBox.style.color = isError ? "#dc2626" : "#10b981";
    alertBox.style.border = `1.5px solid ${isError ? "rgba(239, 68, 68, 0.3)" : "rgba(16, 185, 129, 0.3)"}`;
    alertBox.textContent = msg;
    window.scrollTo({ top: 120, behavior: "smooth" });
  };

  // Wire file upload inputs and dropzones
  setupFileUploadHandlers();

  // Step navigation buttons
  const btnNext1 = document.getElementById("btn-next-step-1");
  if (btnNext1) {
    btnNext1.addEventListener("click", () => {
      if (validateStep1()) {
        saveStep1Fields();
        applicationState.step = 2;
        switchStep(2);
      }
    });
  }

  const btnBack2 = document.getElementById("btn-back-step-2");
  if (btnBack2) {
    btnBack2.addEventListener("click", () => {
      saveStep2Fields();
      applicationState.step = 1;
      switchStep(1);
    });
  }

  const btnNext2 = document.getElementById("btn-next-step-2");
  if (btnNext2) {
    btnNext2.addEventListener("click", () => {
      if (validateStep2()) {
        saveStep2Fields();
        applicationState.step = 3;
        populateStep3Review();
        switchStep(3);
      }
    });
  }

  const btnBack3 = document.getElementById("btn-back-step-3");
  if (btnBack3) {
    btnBack3.addEventListener("click", () => {
      applicationState.step = 2;
      switchStep(2);
    });
  }

  const btnEdit1 = document.getElementById("btn-edit-step1");
  if (btnEdit1) {
    btnEdit1.addEventListener("click", () => {
      applicationState.step = 1;
      switchStep(1);
    });
  }

  const btnEdit2 = document.getElementById("btn-edit-step2");
  if (btnEdit2) {
    btnEdit2.addEventListener("click", () => {
      applicationState.step = 2;
      switchStep(2);
    });
  }

  // Stepper tab clicks
  document.querySelectorAll(".wizard-step-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetStep = parseInt(tab.getAttribute("data-step"), 10);
      if (targetStep === 1) {
        if (applicationState.step === 2) saveStep2Fields();
        applicationState.step = 1;
        switchStep(1);
      } else if (targetStep === 2) {
        if (validateStep1()) {
          saveStep1Fields();
          applicationState.step = 2;
          switchStep(2);
        }
      } else if (targetStep === 3) {
        if (validateStep1() && validateStep2()) {
          saveStep1Fields();
          saveStep2Fields();
          applicationState.step = 3;
          populateStep3Review();
          switchStep(3);
        }
      }
    });
  });

  // Final Form Submission
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!validateStep1() || !validateStep2()) {
      showAlert("Please fill in all required fields and upload all mandatory documents.", true);
      return;
    }

    // Validate pledges
    const pledge1 = document.getElementById("rider-pledge-capacity")?.checked;
    const pledge2 = document.getElementById("rider-pledge-helmet")?.checked;
    const pledge3 = document.getElementById("rider-pledge-cost")?.checked;

    if (!pledge1 || !pledge2 || !pledge3) {
      showAlert("You must agree to all 3 Campus Safety Charter commitments before submitting.", true);
      return;
    }

    const submitBtn = document.getElementById("rider-submit-btn");
    const originalText = submitBtn ? submitBtn.textContent : t("rider_btn_submit_application");
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = t("rider_submitting_progress");
    }

    // Build genuine multipart/form-data payload
    const formData = new FormData();
    formData.append("driving_license_number", applicationState.fields.driving_license_number);
    formData.append("driving_license_expiry", applicationState.fields.driving_license_expiry);
    formData.append("motorcycle_brand", applicationState.fields.motorcycle_brand);
    formData.append("motorcycle_model", applicationState.fields.motorcycle_model);
    formData.append("license_plate", applicationState.fields.license_plate);
    formData.append("motorcycle_color", applicationState.fields.motorcycle_color);

    if (applicationState.fields.motorcycle_cc) {
      formData.append("motorcycle_cc", applicationState.fields.motorcycle_cc);
    }
    if (applicationState.fields.registration_number) {
      formData.append("registration_number", applicationState.fields.registration_number);
    }

    // Append genuine files
    if (applicationState.files.license_front) {
      formData.append("license_front", applicationState.files.license_front);
    }
    if (applicationState.files.license_back) {
      formData.append("license_back", applicationState.files.license_back);
    }
    if (applicationState.files.student_id_card) {
      formData.append("student_id_card", applicationState.files.student_id_card);
    }
    if (applicationState.files.registration_doc) {
      formData.append("registration_doc", applicationState.files.registration_doc);
    }
    if (applicationState.files.motorcycle_photo) {
      formData.append("motorcycle_photo", applicationState.files.motorcycle_photo);
    }

    try {
      const res = await fetchWithAuth("/api/v1/users/apply-rider", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        // Save fresh user profile in auth storage
        setAuth(null, data);
        applicationState.forceReapply = false;
        showAlert(t("rider_application_success"));

        // Smoothly transition into the pending review state
        setTimeout(() => {
          const app = document.querySelector("#app");
          if (app) {
            app.innerHTML = renderBecomeRiderPage();
            initBecomeRiderEvents();
          }
          window.scrollTo({ top: 80, behavior: "smooth" });
        }, 1200);

      } else {
        const errorDetail = data.detail || t("rider_application_failed");
        showAlert(errorDetail, true);
      }
    } catch (err) {
      showAlert(t("rider_application_failed") + ": " + (err.message || "Network error"), true);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    }
  });
}

// ============================================================================
// HELPER FUNCTIONS: VALIDATION, PREVIEW, STEP SWITCHING
// ============================================================================
function switchStep(stepNum) {
  const pane1 = document.getElementById("step-pane-1");
  const pane2 = document.getElementById("step-pane-2");
  const pane3 = document.getElementById("step-pane-3");

  if (pane1) pane1.style.display = stepNum === 1 ? "block" : "none";
  if (pane2) pane2.style.display = stepNum === 2 ? "block" : "none";
  if (pane3) pane3.style.display = stepNum === 3 ? "block" : "none";

  // Update tabs styling
  document.querySelectorAll(".wizard-step-tab").forEach((tab) => {
    const s = parseInt(tab.getAttribute("data-step"), 10);
    const circle = tab.querySelector("div:first-child");
    if (s === stepNum) {
      if (circle) {
        circle.style.background = "#10b981";
        circle.style.color = "#ffffff";
        circle.textContent = s.toString();
      }
    } else if (s < stepNum) {
      if (circle) {
        circle.style.background = "#059669";
        circle.style.color = "#ffffff";
        circle.textContent = "✓";
      }
    } else {
      if (circle) {
        circle.style.background = "#e2e8f0";
        circle.style.color = "#64748b";
        circle.textContent = s.toString();
      }
    }
  });

  window.scrollTo({ top: 120, behavior: "smooth" });
}

function saveStep1Fields() {
  const dl = document.getElementById("rider-license-no")?.value.trim() || "";
  const exp = document.getElementById("rider-license-expiry")?.value || "";
  applicationState.fields.driving_license_number = dl;
  applicationState.fields.driving_license_expiry = exp;
}

function saveStep2Fields() {
  applicationState.fields.motorcycle_brand = document.getElementById("rider-moto-brand")?.value.trim() || "";
  applicationState.fields.motorcycle_model = document.getElementById("rider-moto-model")?.value.trim() || "";
  applicationState.fields.license_plate = document.getElementById("rider-moto-plate")?.value.trim() || "";
  applicationState.fields.motorcycle_color = document.getElementById("rider-moto-color")?.value.trim() || "";
  applicationState.fields.motorcycle_cc = document.getElementById("rider-moto-cc")?.value || "150";
  applicationState.fields.registration_number = document.getElementById("rider-moto-reg")?.value.trim() || "";
}

function validateStep1() {
  let isValid = true;
  const dlInput = document.getElementById("rider-license-no");
  const expInput = document.getElementById("rider-license-expiry");

  if (!dlInput || dlInput.value.trim().length < 4) {
    dlInput?.focus();
    showFieldError("rider-license-no", "Driving license number must be at least 4 characters.");
    isValid = false;
  } else {
    clearFieldError("rider-license-no");
  }

  if (!expInput || !expInput.value) {
    if (isValid) expInput?.focus();
    showFieldError("rider-license-expiry", "Driving license expiry date is required.");
    isValid = false;
  } else {
    const selected = new Date(expInput.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selected < today) {
      if (isValid) expInput?.focus();
      showFieldError("rider-license-expiry", "License has expired. An active, unexpired license is required.");
      isValid = false;
    } else {
      clearFieldError("rider-license-expiry");
    }
  }

  // Validate mandatory files
  const mandatory = ["license_front", "license_back", "student_id_card"];
  mandatory.forEach((id) => {
    if (!applicationState.files[id]) {
      showFileError(id, "This document is required.");
      isValid = false;
    } else {
      clearFileError(id);
    }
  });

  return isValid;
}

function validateStep2() {
  let isValid = true;
  const brand = document.getElementById("rider-moto-brand");
  const model = document.getElementById("rider-moto-model");
  const plate = document.getElementById("rider-moto-plate");
  const color = document.getElementById("rider-moto-color");

  if (!brand || brand.value.trim().length < 2) {
    brand?.focus();
    showFieldError("rider-moto-brand", "Motorcycle brand is required.");
    isValid = false;
  } else {
    clearFieldError("rider-moto-brand");
  }

  if (!model || model.value.trim().length < 2) {
    if (isValid) model?.focus();
    showFieldError("rider-moto-model", "Model name is required.");
    isValid = false;
  } else {
    clearFieldError("rider-moto-model");
  }

  if (!plate || plate.value.trim().length < 3) {
    if (isValid) plate?.focus();
    showFieldError("rider-moto-plate", "License plate number is required.");
    isValid = false;
  } else {
    clearFieldError("rider-moto-plate");
  }

  if (!color || color.value.trim().length < 2) {
    if (isValid) color?.focus();
    showFieldError("rider-moto-color", "Vehicle color is required.");
    isValid = false;
  } else {
    clearFieldError("rider-moto-color");
  }

  return isValid;
}

function showFieldError(inputId, message) {
  const input = document.getElementById(inputId);
  if (input) {
    input.style.borderColor = "#ef4444";
  }
}

function clearFieldError(inputId) {
  const input = document.getElementById(inputId);
  if (input) {
    input.style.borderColor = "";
  }
}

function showFileError(targetId, message) {
  const errEl = document.getElementById(`error-${targetId}`);
  const dropzone = document.getElementById(`dropzone-${targetId}`);
  if (errEl) {
    errEl.textContent = message;
    errEl.style.display = "block";
  }
  if (dropzone) {
    dropzone.style.borderColor = "#ef4444";
  }
}

function clearFileError(targetId) {
  const errEl = document.getElementById(`error-${targetId}`);
  const dropzone = document.getElementById(`dropzone-${targetId}`);
  if (errEl) {
    errEl.style.display = "none";
  }
  if (dropzone) {
    dropzone.style.borderColor = applicationState.files[targetId] ? "#10b981" : "#cbd5e1";
  }
}

function setupFileUploadHandlers() {
  const targets = ["license_front", "license_back", "student_id_card", "registration_doc", "motorcycle_photo"];
  const maxBytes = 10 * 1024 * 1024; // 10MB
  const allowedExts = [".jpg", ".jpeg", ".png", ".pdf"];

  targets.forEach((id) => {
    const dropzone = document.getElementById(`dropzone-${id}`);
    const input = document.getElementById(`input-${id}`);
    if (!dropzone || !input) return;

    // Click to open file dialog
    dropzone.addEventListener("click", (e) => {
      if (e.target.closest(".btn-clear-file") || e.target.closest(".btn-crop-file")) return;
      input.click();
    });

    // File input change
    input.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) handleSelectedFile(id, file);
    });

    // Drag and Drop
    dropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzone.style.borderColor = "#10b981";
      dropzone.style.backgroundColor = "#f0fdf4";
    });

    dropzone.addEventListener("dragleave", (e) => {
      e.preventDefault();
      dropzone.style.borderColor = applicationState.files[id] ? "#10b981" : "#cbd5e1";
      dropzone.style.backgroundColor = applicationState.files[id] ? "rgba(16, 185, 129, 0.04)" : "rgba(248, 250, 252, 0.8)";
    });

    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.style.backgroundColor = applicationState.files[id] ? "rgba(16, 185, 129, 0.04)" : "rgba(248, 250, 252, 0.8)";
      const file = e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) handleSelectedFile(id, file);
    });
  });

  // Remove file handlers
  document.querySelectorAll(".btn-clear-file").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = btn.getAttribute("data-target");
      removeFile(id);
    });
  });

  // Re-crop file handlers
  document.querySelectorAll(".btn-crop-file").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      e.stopPropagation();
      const id = btn.getAttribute("data-target");
      const currentFile = applicationState.files[id];
      if (!currentFile) return;

      const docTitles = {
        license_front: "Crop Driving License (Front)",
        license_back: "Crop Driving License (Back)",
        student_id_card: "Crop Student ID Card",
        registration_doc: "Crop Vehicle Registration Document",
        motorcycle_photo: "Crop Motorcycle Photo",
      };
      const isVehiclePhoto = id === "motorcycle_photo";

      const cropResult = await cropImage(currentFile, {
        mode: "document",
        title: docTitles[id] || "Crop Document",
        subtitle: "Straighten, rotate, and frame your document clearly.",
        defaultPreset: isVehiclePhoto ? "4:3" : "id-card",
      });

      if (cropResult) {
        const croppedFile = new File([cropResult.blob], currentFile.name.replace(/\.[^/.]+$/, "") + ".jpg", {
          type: "image/jpeg",
          lastModified: Date.now(),
        });
        applicationState.files[id] = croppedFile;
        applicationState.previews[id] = cropResult.dataUrl;
        updateFileDropzoneUI(id, croppedFile, cropResult.dataUrl);
      }
    });
  });
}

async function handleSelectedFile(id, file) {
  const maxBytes = 10 * 1024 * 1024;
  const ext = "." + file.name.split(".").pop().toLowerCase();
  const allowedExts = [".jpg", ".jpeg", ".png", ".pdf"];

  if (!allowedExts.includes(ext)) {
    showFileError(id, "Unsupported file format. Please upload JPG, PNG, or PDF.");
    return;
  }

  if (file.size > maxBytes) {
    showFileError(id, `File is too large (${formatFileSize(file.size)}). Maximum size is 10MB.`);
    return;
  }

  clearFileError(id);

  // If file is an image, launch modern crop tool
  if (file.type.startsWith("image/") || [".jpg", ".jpeg", ".png"].includes(ext)) {
    const docTitles = {
      license_front: "Crop Driving License (Front)",
      license_back: "Crop Driving License (Back)",
      student_id_card: "Crop Student ID Card",
      registration_doc: "Crop Vehicle Registration Document",
      motorcycle_photo: "Crop Motorcycle Photo",
    };
    const isVehiclePhoto = id === "motorcycle_photo";

    const cropResult = await cropImage(file, {
      mode: "document",
      title: docTitles[id] || "Crop Document",
      subtitle: "Straighten, rotate, and frame your document clearly.",
      defaultPreset: isVehiclePhoto ? "4:3" : "id-card",
    });

    if (cropResult) {
      const croppedFile = new File([cropResult.blob], file.name.replace(/\.[^/.]+$/, "") + ".jpg", {
        type: "image/jpeg",
        lastModified: Date.now(),
      });
      applicationState.files[id] = croppedFile;
      applicationState.previews[id] = cropResult.dataUrl;
      updateFileDropzoneUI(id, croppedFile, cropResult.dataUrl);
      return;
    }
  }

  // If cancelled crop or PDF, store as-is
  applicationState.files[id] = file;

  // Generate thumbnail or preview
  if (file.type.startsWith("image/")) {
    const reader = new FileReader();
    reader.onload = (e) => {
      applicationState.previews[id] = e.target.result;
      updateFileDropzoneUI(id, file, e.target.result);
    };
    reader.readAsDataURL(file);
  } else {
    applicationState.previews[id] = null;
    updateFileDropzoneUI(id, file, null);
  }
}

function updateFileDropzoneUI(id, file, previewDataUrl) {
  const dropzone = document.getElementById(`dropzone-${id}`);
  const emptyView = document.getElementById(`content-empty-${id}`);
  const selectedView = document.getElementById(`content-selected-${id}`);
  const filenameEl = document.getElementById(`filename-${id}`);
  const filesizeEl = document.getElementById(`filesize-${id}`);

  if (dropzone) {
    dropzone.style.borderColor = "#10b981";
    dropzone.style.backgroundColor = "rgba(16, 185, 129, 0.04)";
  }
  if (emptyView) emptyView.style.display = "none";
  if (selectedView) {
    selectedView.style.display = "flex";
    if (previewDataUrl) {
      let img = selectedView.querySelector("img");
      if (!img) {
        img = document.createElement("img");
        img.alt = "Preview";
        img.style.maxHeight = "65px";
        img.style.borderRadius = "0.4rem";
        img.style.objectFit = "contain";
        img.style.boxShadow = "0 2px 6px rgba(0,0,0,0.1)";
        selectedView.insertBefore(img, selectedView.firstChild);
      }
      img.src = previewDataUrl;
    }

    // Ensure crop button is visible for images
    let cropBtn = selectedView.querySelector(".btn-crop-file");
    if (!cropBtn && previewDataUrl) {
      const actionsWrap = selectedView.querySelector("div:last-child");
      if (actionsWrap) {
        cropBtn = document.createElement("button");
        cropBtn.type = "button";
        cropBtn.className = "btn btn-outline btn-sm btn-crop-file";
        cropBtn.setAttribute("data-target", id);
        cropBtn.style.fontSize = "0.72rem";
        cropBtn.style.padding = "0.2rem 0.65rem";
        cropBtn.style.borderColor = "#38b6ff";
        cropBtn.style.color = "#0284c7";
        cropBtn.style.background = "#ffffff";
        cropBtn.style.fontWeight = "700";
        cropBtn.style.borderRadius = "6px";
        cropBtn.innerHTML = "Crop";
        actionsWrap.insertBefore(cropBtn, actionsWrap.firstChild);
      }
    }
    if (cropBtn) {
      cropBtn.onclick = async (e) => {
        e.stopPropagation();
        const currentFile = applicationState.files[id];
        if (!currentFile) return;

        const docTitles = {
          license_front: "Crop Driving License (Front)",
          license_back: "Crop Driving License (Back)",
          student_id_card: "Crop Student ID Card",
          registration_doc: "Crop Vehicle Registration Document",
          motorcycle_photo: "Crop Motorcycle Photo",
        };
        const isVehiclePhoto = id === "motorcycle_photo";

        const cropResult = await cropImage(currentFile, {
          mode: "document",
          title: docTitles[id] || "Crop Document",
          subtitle: "Straighten, rotate, and frame your document clearly.",
          defaultPreset: isVehiclePhoto ? "4:3" : "id-card",
        });

        if (cropResult) {
          const croppedFile = new File([cropResult.blob], currentFile.name.replace(/\.[^/.]+$/, "") + ".jpg", {
            type: "image/jpeg",
            lastModified: Date.now(),
          });
          applicationState.files[id] = croppedFile;
          applicationState.previews[id] = cropResult.dataUrl;
          updateFileDropzoneUI(id, croppedFile, cropResult.dataUrl);
        }
      };
    }
  }
  if (filenameEl) filenameEl.textContent = file.name;
  if (filesizeEl) filesizeEl.textContent = `${formatFileSize(file.size)} • Ready`;
}

function removeFile(id) {
  applicationState.files[id] = null;
  applicationState.previews[id] = null;

  const dropzone = document.getElementById(`dropzone-${id}`);
  const emptyView = document.getElementById(`content-empty-${id}`);
  const selectedView = document.getElementById(`content-selected-${id}`);
  const input = document.getElementById(`input-${id}`);

  if (input) input.value = "";
  if (dropzone) {
    dropzone.style.borderColor = "#cbd5e1";
    dropzone.style.backgroundColor = "rgba(248, 250, 252, 0.8)";
  }
  if (emptyView) emptyView.style.display = "flex";
  if (selectedView) {
    selectedView.style.display = "none";
    const img = selectedView.querySelector("img");
    if (img) img.remove();
  }
}

function populateStep3Review() {
  const f = applicationState.fields;

  // Text values
  const revDl = document.getElementById("review-license-no");
  const revExp = document.getElementById("review-license-expiry");
  const revMoto = document.getElementById("review-moto-name");
  const revPlate = document.getElementById("review-moto-plate");
  const revDet = document.getElementById("review-moto-details");
  const revReg = document.getElementById("review-moto-reg");

  if (revDl) revDl.textContent = f.driving_license_number || "-";
  if (revExp) revExp.textContent = f.driving_license_expiry || "-";
  if (revMoto) revMoto.textContent = `${f.motorcycle_brand} ${f.motorcycle_model}`.trim() || "-";
  if (revPlate) revPlate.textContent = f.license_plate || "-";
  if (revDet) revDet.textContent = `${f.motorcycle_color} • ${f.motorcycle_cc || 150} CC`;
  if (revReg) revReg.textContent = f.registration_number || "Not provided";

  // Documents summary list
  const docsList = document.getElementById("review-docs-list");
  if (!docsList) return;

  const docDefs = [
    { key: "license_front", label: "Driving License (Front Side)", req: true },
    { key: "license_back", label: "Driving License (Back Side)", req: true },
    { key: "student_id_card", label: "Institutional Student ID Card", req: true },
    { key: "registration_doc", label: "BRTA Registration Document", req: false },
    { key: "motorcycle_photo", label: "Motorcycle Photo", req: false },
  ];

  docsList.innerHTML = docDefs.map((d) => {
    const file = applicationState.files[d.key];
    if (file) {
      return `
        <div style="display: flex; align-items: center; justify-content: space-between; background: var(--bg-card); border: 1px solid var(--border-subtle); padding: 0.65rem 1rem; border-radius: 0.5rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem; min-width: 0;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
            <div style="min-width: 0;">
              <div style="font-size: 0.82rem; font-weight: 700; color: var(--text-main);">${d.label}</div>
              <div style="font-size: 0.72rem; color: var(--text-muted); text-overflow: ellipsis; overflow: hidden; white-space: nowrap; max-width: 300px;">
                ${file.name} (${formatFileSize(file.size)})
              </div>
            </div>
          </div>
          <span style="display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 600; color: #16A34A;">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>Attached
          </span>
        </div>
      `;
    } else {
      return `
        <div style="display: flex; align-items: center; justify-content: space-between; background: var(--bg-card); border: 1px dashed var(--border-subtle); padding: 0.65rem 1rem; border-radius: 0.5rem; opacity: 0.6;">
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle></svg>
            <div style="font-size: 0.82rem; font-weight: 600; color: var(--text-muted);">${d.label}</div>
          </div>
          <span style="font-size: 0.72rem; color: var(--text-muted);">
            ${d.req ? "Missing" : "Omitted (Optional)"}
          </span>
        </div>
      `;
    }
  }).join("");
}
