import { getUser, fetchWithAuth, isAuthenticated } from "../../utils/auth.js";
import { t } from "../../utils/i18n.js";

// Helper to determine verification statuses for a user and their motorcycles
function getClearanceDetails(user, motorcycles) {
  const u = user || {};
  const bikes = Array.isArray(motorcycles) ? motorcycles : [];
  const primaryBike = bikes.find(b => b.is_active) || bikes[0] || null;

  // 1. Student Identity
  const isStudentVerified = Boolean(
    u.student_id_verified ||
    u.email ||
    u.student_id
  );

  // 2. Rider License (BRTA Driving License)
  const isRiderApproved = Boolean(
    u.rider_verification_status === "approved" ||
    (u.is_rider && u.rider_verification_status === "approved")
  );
  const isRiderRejected = u.rider_verification_status === "rejected";
  const hasLicenseData = Boolean(
    u.driving_license_number ||
    u.license_front_url ||
    u.license_back_url
  );

  let licenseStatus = "missing";
  let licenseDesc = "No BRTA driving license submitted. Required to offer campus rides.";
  if (isRiderApproved) {
    licenseStatus = "verified";
    licenseDesc = u.driving_license_number
      ? `BRTA Driving License (${u.driving_license_number}) verified by university administrators.`
      : "Valid government motorcycling license verified by university administrators.";
  } else if (isRiderRejected) {
    licenseStatus = "rejected";
    licenseDesc = u.rider_rejection_reason
      ? `License rejected: ${u.rider_rejection_reason}`
      : "License verification rejected by administrators. Please re-submit valid credentials.";
  } else if (hasLicenseData || u.rider_verification_status === "pending") {
    licenseStatus = "pending";
    licenseDesc = u.driving_license_number
      ? `License (${u.driving_license_number}) submitted — pending campus administration vetting.`
      : "Driving license submitted — pending campus administration vetting.";
  }

  // 3. Registered Vehicle
  let vehicleStatus = "missing";
  let vehicleDesc = "No motorcycle registered. A registered vehicle is required to offer rides.";
  if (primaryBike) {
    if (primaryBike.is_verified || isRiderApproved) {
      vehicleStatus = "verified";
      vehicleDesc = `${primaryBike.brand} ${primaryBike.model} (${primaryBike.license_plate}) verified for campus rides.`;
    } else {
      vehicleStatus = "pending";
      vehicleDesc = `${primaryBike.brand} ${primaryBike.model} (${primaryBike.license_plate}) registered — pending verification.`;
    }
  }

  // 4. Vehicle Registration & Bluebook
  let regStatus = "missing";
  let regDesc = "No vehicle registration certificate or bluebook records found.";
  if (primaryBike) {
    const hasRegDoc = Boolean(primaryBike.registration_number || primaryBike.registration_doc_url);
    if (primaryBike.is_verified || isRiderApproved) {
      regStatus = "verified";
      regDesc = primaryBike.registration_number
        ? `BRTA registration certificate (${primaryBike.registration_number}) and bluebook verified.`
        : "BRTA vehicle registration certificate and bluebook verified.";
    } else if (hasRegDoc) {
      regStatus = "pending";
      regDesc = primaryBike.registration_number
        ? `Registration (${primaryBike.registration_number}) submitted — pending administrator verification.`
        : "Vehicle registration document submitted — pending administrator verification.";
    } else {
      regStatus = "missing";
      regDesc = `Registration documents missing for ${primaryBike.brand} ${primaryBike.model}.`;
    }
  }

  const allVerified = isStudentVerified && licenseStatus === "verified" && vehicleStatus === "verified" && regStatus === "verified";
  const hasMissing = licenseStatus === "missing" || vehicleStatus === "missing" || regStatus === "missing";
  const hasRejected = licenseStatus === "rejected";

  return {
    isStudentVerified,
    licenseStatus,
    licenseDesc,
    vehicleStatus,
    vehicleDesc,
    regStatus,
    regDesc,
    primaryBike,
    allVerified,
    hasMissing,
    hasRejected,
  };
}

function renderStatusBadge(status) {
  if (status === "verified") {
    return `<span style="display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 600; background: rgba(16, 185, 129, 0.1); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.2);">
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Verified
    </span>`;
  }
  if (status === "pending") {
    return `<span style="display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 600; background: rgba(245, 158, 11, 0.1); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.2);">
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg> Pending Review
    </span>`;
  }
  if (status === "rejected") {
    return `<span style="display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 600; background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.2);">
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg> Rejected
    </span>`;
  }
  // Missing
  return `<span style="display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 600; background: rgba(148, 163, 184, 0.12); color: var(--text-muted); border: 1px solid var(--border-subtle);">
    Missing
  </span>`;
}

function renderClearanceRowIcon(status) {
  if (status === "verified") {
    return `
      <div style="width: 26px; height: 26px; border-radius: 50%; background: rgba(16, 185, 129, 0.12); color: #10b981; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 1px;">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
      </div>
    `;
  }
  if (status === "pending") {
    return `
      <div style="width: 26px; height: 26px; border-radius: 50%; background: rgba(245, 158, 11, 0.12); color: #f59e0b; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 1px;">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
      </div>
    `;
  }
  if (status === "rejected") {
    return `
      <div style="width: 26px; height: 26px; border-radius: 50%; background: rgba(239, 68, 68, 0.12); color: #ef4444; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 1px;">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </div>
    `;
  }
  // Missing
  return `
    <div style="width: 26px; height: 26px; border-radius: 50%; background: var(--bg-subtle, rgba(148, 163, 184, 0.1)); color: var(--text-muted); border: 1px dashed var(--border-subtle); display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 1px;">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
    </div>
  `;
}

function renderRiderClearanceCardContent(user, motorcycles) {
  const details = getClearanceDetails(user, motorcycles);

  // Row helper
  const renderRow = (iconStatus, title, desc, actionHtml, isLast = false) => `
    <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; padding: 1.1rem 0; ${isLast ? '' : 'border-bottom: 1px solid var(--border-subtle);'}">
      <div style="display: flex; align-items: flex-start; gap: 0.85rem; min-width: 0; flex: 1;">
        ${renderClearanceRowIcon(iconStatus)}
        <div style="min-width: 0;">
          <div style="font-size: 0.92rem; font-weight: 600; color: var(--text-main); font-family: Inter, sans-serif;">
            ${title}
          </div>
          <p style="font-size: 0.82rem; color: var(--text-muted); margin: 0.2rem 0 0; line-height: 1.45; font-family: Inter, sans-serif;">
            ${desc}
          </p>
        </div>
      </div>
      <div style="flex-shrink: 0; text-align: right; padding-top: 2px;">
        ${actionHtml}
      </div>
    </div>
  `;

  // Item 1: Institutional Student Identity
  const identityStatus = details.isStudentVerified ? "verified" : "pending";
  const identityAction = details.isStudentVerified
    ? `<span style="font-size: 0.82rem; font-weight: 600; color: #10b981;">Verified</span>`
    : `<span style="font-size: 0.82rem; font-weight: 600; color: #f59e0b;">Pending</span>`;

  // Item 2: BRTA Driving License
  let licenseAction = "";
  if (details.licenseStatus === "verified") {
    licenseAction = `<span style="font-size: 0.82rem; font-weight: 600; color: #10b981;">Verified</span>`;
  } else if (details.licenseStatus === "pending") {
    licenseAction = `<span style="font-size: 0.82rem; font-weight: 600; color: #f59e0b;">In Review</span>`;
  } else if (details.licenseStatus === "rejected") {
    licenseAction = `<a href="#/become-a-rider" style="font-size: 0.82rem; font-weight: 600; color: #ef4444; text-decoration: none;">Re-submit →</a>`;
  } else {
    licenseAction = `<a href="#/become-a-rider" style="font-size: 0.82rem; font-weight: 600; color: var(--color-primary, #f97316); text-decoration: none;">Submit License →</a>`;
  }

  // Item 3: Campus Motorcycle
  let vehicleAction = "";
  if (details.vehicleStatus === "verified") {
    vehicleAction = `<span style="font-size: 0.82rem; font-weight: 600; color: #10b981;">Verified</span>`;
  } else if (details.vehicleStatus === "pending") {
    vehicleAction = `<span style="font-size: 0.82rem; font-weight: 600; color: #f59e0b;">In Review</span>`;
  } else {
    vehicleAction = `<a href="#/my-motorcycles" style="font-size: 0.82rem; font-weight: 600; color: var(--color-primary, #f97316); text-decoration: none;">+ Add Motorcycle →</a>`;
  }

  // Item 4: Vehicle Registration & Bluebook
  let regAction = "";
  if (details.regStatus === "verified") {
    regAction = `<span style="font-size: 0.82rem; font-weight: 600; color: #10b981;">Verified</span>`;
  } else if (details.regStatus === "pending") {
    regAction = `<span style="font-size: 0.82rem; font-weight: 600; color: #f59e0b;">In Review</span>`;
  } else {
    regAction = `<a href="#/my-motorcycles" style="font-size: 0.82rem; font-weight: 600; color: var(--color-primary, #f97316); text-decoration: none;">${details.primaryBike ? 'Upload Bluebook →' : '+ Add Details →'}</a>`;
  }

  // Item 5: Safety Charter & Helmet Agreement
  const safetyAction = `<span style="font-size: 0.82rem; font-weight: 600; color: #10b981;">Accepted</span>`;

  return `
    <div style="margin-bottom: 0.75rem; padding-bottom: 1.15rem; border-bottom: 1px solid var(--border-subtle);">
      <h3 style="font-size: 1.15rem; font-weight: 700; color: var(--text-main); margin: 0 0 0.25rem; font-family: Inter, sans-serif;">
        Rider Clearance Progress
      </h3>
      <p style="font-size: 0.82rem; color: var(--text-muted); margin: 0; font-family: Inter, sans-serif;">
        Campus rider credentials and vehicle clearance required to offer rides.
      </p>
    </div>

    <div style="display: flex; flex-direction: column;">
      ${renderRow(
        identityStatus,
        "Institutional Student Identity",
        `Active ${user.university_name || 'DIU'} academic email (${user.email || '@diu.edu.bd'}) and Student ID confirmed.`,
        identityAction
      )}

      ${renderRow(
        details.licenseStatus,
        "BRTA Driving License",
        details.licenseDesc,
        licenseAction
      )}

      ${renderRow(
        details.vehicleStatus,
        "Campus Motorcycle",
        details.vehicleDesc,
        vehicleAction
      )}

      ${renderRow(
        details.regStatus,
        "Vehicle Registration & Bluebook",
        details.regDesc,
        regAction
      )}

      ${renderRow(
        "verified",
        "Safety Charter & Helmet Agreement",
        "Committed to mandatory extra helmet provision, safe campus speeds, and 1:1 capacity enforcement.",
        safetyAction,
        true
      )}
    </div>
  `;
}

// ==========================================
// 1. VEHICLE DOCUMENTS PAGE
// ==========================================
export function renderVehicleDocumentsPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  const user = getUser() || {};
  return renderVehicleDocumentsHtml(user, []);
}

function renderVehicleDocumentsHtml(user, motorcycles) {
  const details = getClearanceDetails(user, motorcycles);

  return `
    <div class="rider-vehicle-docs-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 960px;" id="vehicle-docs-container">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 18px 24px;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; font-family: Inter, sans-serif; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_vehicle_documents") || "Vehicle Documents"}
            </h1>
            <p style="color: var(--text-light); font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif; margin: 0;">
              Your registered BRTA driving license, motorcycle registration certificate, and tax token records.
            </p>
          </div>
          <a href="#/my-motorcycles" class="btn btn-outline btn-sm">Manage Motorcycles</a>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.25rem; margin-bottom: 1.5rem;">
          
          <!-- BRTA Driving License Card -->
          <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle); border-radius: 12px; background: var(--bg-card);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
              <div style="width: 36px; height: 36px; border-radius: 9px; background: rgba(249, 115, 22, 0.12); color: #f97316; display: inline-flex; align-items: center; justify-content: center;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg></div>
              ${renderStatusBadge(details.licenseStatus)}
            </div>
            <h3 style="font-size: 1.15rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
              BRTA Driving License
            </h3>
            <p style="font-size: 0.82rem; color: var(--text-light); margin-bottom: 1rem; line-height: 1.4;">
              ${details.licenseDesc}
            </p>
            <div style="font-size: 0.8rem; color: var(--text-muted); padding-top: 0.75rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center;">
              <span>Status: <strong style="color: ${details.licenseStatus === 'verified' ? '#10b981' : (details.licenseStatus === 'pending' ? '#f59e0b' : '#ef4444')};">${details.licenseStatus === 'verified' ? 'Approved by Admin' : (details.licenseStatus === 'pending' ? 'Pending Review' : 'Missing')}</strong></span>
              ${details.licenseStatus === 'missing' ? `<a href="#/become-a-rider" style="color: #f97316; font-weight: 600; text-decoration: none; font-size: 0.8rem;">Submit →</a>` : ''}
            </div>
          </div>

          <!-- Vehicle Registration Document -->
          <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle); border-radius: 12px; background: var(--bg-card);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
              <div style="width: 36px; height: 36px; border-radius: 9px; background: rgba(249, 115, 22, 0.12); color: #f97316; display: inline-flex; align-items: center; justify-content: center;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="17" r="4"></circle><circle cx="18" cy="17" r="4"></circle><path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path></svg></div>
              ${renderStatusBadge(details.regStatus)}
            </div>
            <h3 style="font-size: 1.15rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
              Motorcycle Registration
            </h3>
            <p style="font-size: 0.82rem; color: var(--text-light); margin-bottom: 1rem; line-height: 1.4;">
              ${details.regDesc}
            </p>
            <div style="font-size: 0.8rem; color: var(--text-muted); padding-top: 0.75rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center;">
              <span>Status: <strong style="color: ${details.regStatus === 'verified' ? '#10b981' : (details.regStatus === 'pending' ? '#f59e0b' : '#ef4444')};">${details.regStatus === 'verified' ? 'Verified' : (details.regStatus === 'pending' ? 'Pending Review' : 'Missing')}</strong></span>
              ${details.regStatus === 'missing' ? `<a href="#/my-motorcycles" style="color: #f97316; font-weight: 600; text-decoration: none; font-size: 0.8rem;">Add Vehicle →</a>` : ''}
            </div>
          </div>

        </div>

      </div>
    </div>
  `;
}

export async function initVehicleDocumentsEvents() {
  const container = document.getElementById("vehicle-docs-container");
  if (!container) return;

  try {
    const [meRes, motoRes] = await Promise.all([
      fetchWithAuth("/api/v1/auth/me").catch(() => null),
      fetchWithAuth("/api/v1/motorcycles").catch(() => null)
    ]);

    let freshUser = getUser() || {};
    if (meRes && meRes.ok) {
      const data = await meRes.json();
      if (data && data.id) {
        freshUser = data;
        localStorage.setItem("varsity_chaka_user", JSON.stringify(freshUser));
      }
    }

    let motorcycles = [];
    if (motoRes && motoRes.ok) {
      const motoData = await motoRes.json();
      if (Array.isArray(motoData)) {
        motorcycles = motoData;
      }
    }

    const wrapper = document.querySelector(".rider-vehicle-docs-page");
    if (wrapper) {
      wrapper.outerHTML = renderVehicleDocumentsHtml(freshUser, motorcycles);
    }
  } catch (err) {
    console.error("Error refreshing vehicle documents:", err);
  }
}

// ==========================================
// 2. RIDER VERIFICATION STATUS PAGE
// ==========================================
export function renderRiderVerificationStatusPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  const user = getUser() || {};

  return `
    <div class="rider-verification-status-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 860px;">
        <!-- Verification Timeline Card -->
        <div class="card" id="rider-verification-progress-card" style="padding: 1.5rem 1.75rem; border: 1px solid var(--border-subtle); border-radius: 12px; background: var(--bg-card); box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); margin-bottom: 1.5rem;">
          ${renderRiderClearanceCardContent(user, [])}
        </div>
      </div>
    </div>
  `;
}

export async function initRiderVerificationStatusEvents() {
  const container = document.getElementById("rider-verification-progress-card");
  if (!container) return;

  try {
    const [meRes, motoRes] = await Promise.all([
      fetchWithAuth("/api/v1/auth/me").catch(() => null),
      fetchWithAuth("/api/v1/motorcycles").catch(() => null)
    ]);

    let freshUser = getUser() || {};
    if (meRes && meRes.ok) {
      const data = await meRes.json();
      if (data && data.id) {
        freshUser = data;
        localStorage.setItem("varsity_chaka_user", JSON.stringify(freshUser));
      }
    }

    let motorcycles = [];
    if (motoRes && motoRes.ok) {
      const motoData = await motoRes.json();
      if (Array.isArray(motoData)) {
        motorcycles = motoData;
      }
    }

    container.innerHTML = renderRiderClearanceCardContent(freshUser, motorcycles);
  } catch (err) {
    console.error("Error refreshing rider verification status:", err);
  }
}
