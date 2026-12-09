import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { UniAdminService } from "../../services/uniAdminService.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getUser, getToken } from "../../utils/auth.js";

/**
 * Constructs an authenticated streaming URL for private verification documents.
 * Appends the admin's JWT token so <img>, <object>, and <iframe> elements can securely
 * stream documents without triggering 401 Unauthorized errors or exposing documents publicly.
 */
function getDocStreamUrl(url) {
  if (!url) return null;
  if (url.startsWith("data:")) return url;

  const token = getToken();
  const tokenParam = token ? `token=${encodeURIComponent(token)}` : "";

  if (url.startsWith("http://") || url.startsWith("https://")) {
    if (url.includes("/api/v1/documents/") && tokenParam) {
      const sep = url.includes("?") ? "&" : "?";
      return `${url}${sep}${tokenParam}`;
    }
    return url;
  }

  let clean = url.trim();
  if (clean.startsWith("documents/")) {
    clean = clean.substring("documents/".length);
  } else if (clean.startsWith("/documents/")) {
    clean = clean.substring("/documents/".length);
  } else if (clean.startsWith("/api/v1/documents/")) {
    clean = clean.substring("/api/v1/documents/".length);
  }

  const queryPrefix = tokenParam ? `?${tokenParam}` : "";
  return `/api/v1/documents/${clean}${queryPrefix}`;
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str).replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

export function renderUniAdminVerificationPage() {
  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "Institution";

  const content = `
    <style>
      .uni-verif-kpi {
        background: var(--bg-card);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-md);
        padding: 1.1rem 1.25rem;
        transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
      }
      .uni-verif-kpi:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 18px rgba(15, 23, 42, 0.06);
        border-color: rgba(56, 182, 255, 0.35);
      }
    </style>

    <div id="uni-verif-list-view">
    <!-- Zone 2: Clean Verification Stats -->
    <div id="uni-verif-metrics-strip" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 1.25rem;">
      <div class="uni-verif-kpi">
        <div style="font-size: 0.74rem; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.05em;">Pending Review</div>
        <div id="metric-pending-count" style="font-size: 1.7rem; font-weight: 800; color: #000000; margin-top: 0.3rem;">--</div>
      </div>
      <div class="uni-verif-kpi">
        <div style="font-size: 0.74rem; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.05em;">Approved Riders</div>
        <div id="metric-approved-count" style="font-size: 1.7rem; font-weight: 800; color: #000000; margin-top: 0.3rem;">--</div>
      </div>
      <div class="uni-verif-kpi">
        <div style="font-size: 0.74rem; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.05em;">Rejected Applications</div>
        <div id="metric-rejected-count" style="font-size: 1.7rem; font-weight: 800; color: #000000; margin-top: 0.3rem;">--</div>
      </div>
      <div class="uni-verif-kpi">
        <div style="font-size: 0.74rem; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.05em;">Total Applicants</div>
        <div id="metric-total-count" style="font-size: 1.7rem; font-weight: 800; color: #000000; margin-top: 0.3rem;">--</div>
      </div>
    </div>

    <!-- Zone 3: Filter and Search Bar -->
    <div class="card" style="margin-bottom: 1.25rem; padding: 0.85rem 1.25rem; border-radius: 10px; border: 1px solid var(--border-subtle); background: var(--bg-card);">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;">
        <!-- Filter Tabs -->
        <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
          <button class="btn btn-sm btn-primary uni-tab-btn" data-status="all" style="font-size: 0.8rem; padding: 0.4rem 0.85rem;">
            All Applicants (<span id="tab-badge-all">0</span>)
          </button>
          <button class="btn btn-sm btn-outline uni-tab-btn" data-status="approved" style="font-size: 0.8rem; padding: 0.4rem 0.85rem;">
            Approved (<span id="tab-badge-approved">0</span>)
          </button>
          <button class="btn btn-sm btn-outline uni-tab-btn" data-status="pending" style="font-size: 0.8rem; padding: 0.4rem 0.85rem;">
            Pending Review (<span id="tab-badge-pending">0</span>)
          </button>
          <button class="btn btn-sm btn-outline uni-tab-btn" data-status="rejected" style="font-size: 0.8rem; padding: 0.4rem 0.85rem;">
            Rejected (<span id="tab-badge-rejected">0</span>)
          </button>
        </div>
        <!-- Search Input -->
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <input 
            type="text" 
            id="uni-verif-search" 
            placeholder="Search student, ID, plate, license..." 
            class="form-control" 
            style="font-size: 0.82rem; padding: 0.45rem 0.85rem; width: 280px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main);" 
          />
        </div>
      </div>
    </div>

    <!-- Zone 4: Full-Width Clean Queue Table + Inspection Card Below -->
    <div class="uni-verif-split-layout" style="display: flex; flex-direction: column; gap: 1.25rem;">
      
      <!-- Full-Width Verification Queue Table -->
      <div class="card" style="padding: 0; border-radius: 10px; overflow: hidden; border: 1px solid var(--border-subtle); background: var(--bg-card); width: 100%;">
        <div class="table-responsive" style="overflow-x: auto;">
          <table class="table admin-table" style="width: 100%; margin: 0;">
            <thead>
              <tr>
                <th>Applicant</th>
                <th>BRTA License</th>
                <th>Vehicle Profile</th>
                <th>Status</th>
                <th style="text-align: right; padding-right: 1.25rem;">Action</th>
              </tr>
            </thead>
            <tbody id="uni-verif-table-body">
              <tr>
                <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 2.5rem;">
                  Loading university verification queue...
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
    </div>

    <!-- Dedicated Full-Page Inspection View (Shown when clicking Inspect) -->
    <div id="uni-verif-inspection-panel" style="display: none;">
    </div>

    <!-- Dynamic Modal Insertion Points -->
    <div id="uni-verification-modal-container"></div>
    <div id="uni-document-lightbox-container"></div>

    <style>
      @media (max-width: 1080px) {
        .uni-verif-split-layout {
          grid-template-columns: 1fr !important;
        }
        #uni-verif-inspection-panel {
          position: static !important;
        }
      }
      .uni-verif-row-active td {
        background-color: rgba(56, 182, 255, 0.08) !important;
      }
      .uni-doc-thumb-zoom {
        transition: transform 0.15s ease, box-shadow 0.15s ease;
      }
      .uni-doc-thumb-zoom:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
      }
    </style>
  `;

  return renderUniAdminLayout("riders-pending", content, "Rider Verification | University Admin");
}

export function initUniAdminVerificationEvents() {
  initUniAdminLayoutEvents();

  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "University";

  const tbody = document.getElementById("uni-verif-table-body");
  const inspectionPanel = document.getElementById("uni-verif-inspection-panel");
  const modalContainer = document.getElementById("uni-verification-modal-container");
  const lightboxContainer = document.getElementById("uni-document-lightbox-container");
  const searchInput = document.getElementById("uni-verif-search");
  const refreshBtn = document.getElementById("uni-verif-refresh-btn");

  let cachedRiders = [];
  let currentTab = "all";
  let currentSearch = "";
  let selectedRiderId = null;

  async function fetchAndRenderQueue() {
    if (!tbody) return;
    tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 2.5rem;">
          <div class="spinner" style="margin: 0 auto 0.5rem auto; width: 22px; height: 22px;"></div>
          Fetching institutional verification records...
        </td>
      </tr>
    `;

    try {
      const riders = await UniAdminService.getRiders({ limit: 100 });
      cachedRiders = Array.isArray(riders) ? riders : [];
      updateMetrics(cachedRiders);
      renderFilteredTable();
    } catch (err) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; color: #ef4444; padding: 2rem;">
            Failed to load verification records: ${err.message}
          </td>
        </tr>
      `;
    }
  }

  function updateMetrics(riders) {
    const pending = riders.filter(r => r.rider_verification_status === "pending").length;
    const approved = riders.filter(r => r.rider_verification_status === "approved").length;
    const rejected = riders.filter(r => r.rider_verification_status === "rejected").length;
    const total = riders.length;

    const elPending = document.getElementById("metric-pending-count");
    const elApproved = document.getElementById("metric-approved-count");
    const elRejected = document.getElementById("metric-rejected-count");
    const elTotal = document.getElementById("metric-total-count");

    if (elPending) elPending.textContent = pending;
    if (elApproved) elApproved.textContent = approved;
    if (elRejected) elRejected.textContent = rejected;
    if (elTotal) elTotal.textContent = total;

    const bPending = document.getElementById("tab-badge-pending");
    const bApproved = document.getElementById("tab-badge-approved");
    const bRejected = document.getElementById("tab-badge-rejected");
    const bAll = document.getElementById("tab-badge-all");

    if (bPending) bPending.textContent = pending;
    if (bApproved) bApproved.textContent = approved;
    if (bRejected) bRejected.textContent = rejected;
    if (bAll) bAll.textContent = total;
  }

  function renderFilteredTable() {
    if (!tbody) return;

    let filtered = cachedRiders.slice();

    if (currentTab !== "all") {
      filtered = filtered.filter(r => (r.rider_verification_status || "pending").toLowerCase() === currentTab.toLowerCase());
    }

    if (currentSearch.trim()) {
      const q = currentSearch.toLowerCase();
      filtered = filtered.filter(r =>
        (r.full_name && r.full_name.toLowerCase().includes(q)) ||
        (r.email && r.email.toLowerCase().includes(q)) ||
        (r.student_id && r.student_id.toLowerCase().includes(q)) ||
        (r.driving_license_number && r.driving_license_number.toLowerCase().includes(q)) ||
        (r.license_plate && r.license_plate.toLowerCase().includes(q))
      );
    }

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 2.5rem;">
            No verification records found in this view.
          </td>
        </tr>
      `;
      renderInspectionPanel(null);
      return;
    }

    if (selectedRiderId && !filtered.some(r => r.id === selectedRiderId)) {
      selectedRiderId = null;
    }

    tbody.innerHTML = filtered.map(r => {
      const isPending = r.rider_verification_status === "pending";
      const isApproved = r.rider_verification_status === "approved";
      const isRejected = r.rider_verification_status === "rejected";
      const isSelected = r.id === selectedRiderId;

      let statusBadge = `
        <span style="background: rgba(100, 116, 139, 0.1); color: #64748b; border: 1px solid rgba(100, 116, 139, 0.25); padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600;">
          ${escapeHtml(r.rider_verification_status || 'Unverified')}
        </span>
      `;
      if (isPending) {
        statusBadge = `
          <span style="background: rgba(217, 119, 6, 0.1); color: #d97706; border: 1px solid rgba(217, 119, 6, 0.25); padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600;">
            Pending
          </span>
        `;
      } else if (isApproved) {
        statusBadge = `
          <span style="background: rgba(16, 185, 129, 0.1); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.25); padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600;">
            Verified
          </span>
        `;
      } else if (isRejected) {
        statusBadge = `
          <span style="background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.25); padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600;">
            Rejected
          </span>
        `;
      }

      const isExpired = r.driving_license_expiry && new Date(r.driving_license_expiry) < new Date();
      const isPassengerOnly = r.account_type === "passenger";
      const roleLabel = r.account_type === "dual" ? "Rider & Passenger" : isPassengerOnly ? "Passenger" : "Rider";
      const roleChipStyle = isPassengerOnly
        ? "background: rgba(56, 182, 255, 0.12); color: #0284c7; border: 1px solid rgba(56, 182, 255, 0.3);"
        : "background: rgba(249, 115, 22, 0.12); color: #ea580c; border: 1px solid rgba(249, 115, 22, 0.3);";
      const dualTrack = isPending
        ? `<div style="font-size: 0.68rem; color: var(--text-muted); margin-top: 4px; white-space: nowrap;">Uni: ${r.uni_admin_approved ? "✓" : "Pending"} &bull; Super: ${r.super_admin_approved ? "✓" : "Pending"}</div>`
        : "";

      return `
        <tr class="uni-verif-row ${isSelected ? 'uni-verif-row-active' : ''}" data-id="${r.id}" style="cursor: pointer;">
          <td style="padding: 0.85rem 1rem;">
            <div style="display: flex; align-items: center; gap: 0.45rem; flex-wrap: wrap;">
              <span style="font-weight: 700; color: #0f172a; font-size: 0.88rem;">${escapeHtml(r.full_name || "Applicant")}</span>
              <span style="font-size: 0.65rem; font-weight: 700; padding: 1px 6px; border-radius: 999px; ${roleChipStyle}">${roleLabel}</span>
            </div>
            <div style="font-size: 0.76rem; color: var(--text-muted); white-space: nowrap;">${escapeHtml(r.email)}</div>
            <div style="font-size: 0.72rem; color: var(--primary); font-family: monospace; margin-top: 0.1rem; white-space: nowrap;">
              ID: ${escapeHtml(r.student_id || "N/A")} ${r.department ? `&bull; ${escapeHtml(r.department)}` : ""}
            </div>
          </td>
          <td style="white-space: nowrap;">
            ${isPassengerOnly ? `<div style="font-size: 0.78rem; color: var(--text-muted);">Passenger Only</div><div style="font-size: 0.72rem; color: var(--text-light);">Student ID / NID</div>` : `
              <div style="font-family: monospace; font-weight: 700; color: #0f172a; font-size: 0.82rem;">
                ${escapeHtml(r.driving_license_number || "Not on file")}
              </div>
              <div style="font-size: 0.72rem; color: ${isExpired ? '#ef4444' : 'var(--text-muted)'}; font-weight: ${isExpired ? '700' : 'normal'};">
                ${r.driving_license_expiry ? `Exp: ${escapeHtml(r.driving_license_expiry)}` : "No expiry date"}
                ${isExpired ? " (Expired)" : ""}
              </div>
            `}
          </td>
          <td>
            ${isPassengerOnly ? `<div style="font-size: 0.78rem; color: var(--text-muted);">No Vehicle</div>` : `
              <div style="font-weight: 600; color: #0f172a;">
                ${escapeHtml(r.motorcycle_brand || "")} ${escapeHtml(r.motorcycle_model || "Motorcycle")}
              </div>
              <div style="font-size: 0.72rem; font-family: monospace; color: var(--text-muted);">
                Plate: ${escapeHtml(r.license_plate || "N/A")} ${r.motorcycle_color ? `(${escapeHtml(r.motorcycle_color)})` : ""}
              </div>
            `}
          </td>
          <td style="white-space: nowrap;">
            ${statusBadge}
            ${dualTrack}
          </td>
          <td style="text-align: right; padding-right: 1.25rem; white-space: nowrap;">
            <button class="btn btn-outline btn-sm btn-select-rider" data-id="${r.id}" style="font-size: 0.75rem; padding: 0.35rem 0.75rem; font-weight: 600; white-space: nowrap;">
              Inspect &rarr;
            </button>
          </td>
        </tr>
      `;
    }).join("");

    const activeRider = cachedRiders.find(r => r.id === selectedRiderId);
    renderInspectionPanel(activeRider);
    wireTableActionEvents();
  }

  function renderInspectionPanel(r) {
    if (!inspectionPanel) return;
    const listView = document.getElementById("uni-verif-list-view");

    if (!r) {
      inspectionPanel.style.display = "none";
      inspectionPanel.innerHTML = "";
      if (listView) listView.style.display = "block";
      return;
    }

    if (listView) listView.style.display = "none";

    const isPending = r.rider_verification_status === "pending";
    const isApproved = r.rider_verification_status === "approved";
    const isRejected = r.rider_verification_status === "rejected";
    const isPassengerOnly = r.account_type === "passenger";

    const frontStream = getDocStreamUrl(r.license_front_url);
    const backStream = getDocStreamUrl(r.license_back_url);
    const idStream = getDocStreamUrl(r.student_id_card_url);
    const nidStream = getDocStreamUrl(r.nid_card_url);
    const bikeDocStream = getDocStreamUrl(r.registration_document_url);
    const bikePhotoStream = getDocStreamUrl(r.motorcycle_photo_url);

    let statusPill = `
      <span style="background: rgba(100, 116, 139, 0.1); color: #64748b; border: 1px solid rgba(100, 116, 139, 0.25); padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 600;">
        ${escapeHtml(r.rider_verification_status || 'Unverified')}
      </span>
    `;
    if (isPending) {
      statusPill = `
        <span style="background: rgba(217, 119, 6, 0.1); color: #d97706; border: 1px solid rgba(217, 119, 6, 0.25); padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 600;">
          Pending Review
        </span>
      `;
    } else if (isApproved) {
      statusPill = `
        <span style="background: rgba(16, 185, 129, 0.1); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.25); padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 600;">
          Verified Rider
        </span>
      `;
    } else if (isRejected) {
      statusPill = `
        <span style="background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.25); padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 600;">
          Rejected
        </span>
      `;
    }

    const renderThumb = (label, streamUrl, rawUrl) => {
      if (!streamUrl || !rawUrl) {
        return `
          <div style="background: var(--bg-subtle); border: 1px dashed var(--border-subtle); border-radius: 8px; padding: 0.5rem; text-align: center; height: 105px; display: flex; flex-direction: column; align-items: center; justify-content: center;">
            <span style="font-size: 0.68rem; font-weight: 700; color: var(--text-light); text-transform: uppercase;">${label}</span>
            <span style="font-size: 0.72rem; color: var(--text-muted); margin-top: 0.25rem;">Not Uploaded</span>
          </div>
        `;
      }
      const isPdf = rawUrl.toLowerCase().includes(".pdf") || streamUrl.toLowerCase().includes(".pdf");
      return `
        <div class="uni-doc-thumb-zoom" data-doc-url="${streamUrl}" data-doc-title="${label} - ${escapeHtml(r.full_name)}" data-is-pdf="${isPdf}" style="background: var(--bg-subtle); border: 1px solid var(--border-subtle); border-radius: 8px; overflow: hidden; height: 105px; position: relative; cursor: pointer; display: flex; flex-direction: column;" title="Click to zoom">
          <div style="font-size: 0.68rem; font-weight: 700; color: var(--text-main); text-transform: uppercase; padding: 0.25rem 0.5rem; background: var(--bg-card); border-bottom: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center;">
            <span>${label}</span>
            <span style="color: var(--primary); font-size: 0.62rem;">${isPdf ? 'PDF' : 'ZOOM 🔍'}</span>
          </div>
          <div style="flex: 1; display: flex; align-items: center; justify-content: center; overflow: hidden; background: #0000000a;">
            ${isPdf 
              ? `<div style="font-weight: 800; font-size: 0.75rem; color: #ef4444;">PDF DOCUMENT</div>`
              : `<img src="${streamUrl}" alt="${label}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.parentElement.innerHTML='<span style=\\'font-size: 0.7rem; color: #ef4444;\\'>Failed</span>';" />`
            }
          </div>
        </div>
      `;
    };

    inspectionPanel.style.display = "block";
    inspectionPanel.innerHTML = `
      <div style="margin-bottom: 1rem;">
        <button type="button" id="uni-verif-back-to-queue" class="btn btn-outline btn-sm" style="display: inline-flex; align-items: center; gap: 0.4rem; font-weight: 700; font-size: 0.8rem; color: #0f172a;">
          &larr; Back to Verification Queue
        </button>
      </div>
      <div class="card" style="padding: 1.5rem; border-radius: 10px; border: 1px solid var(--border-subtle); background: var(--bg-card); box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);">
        
        <!-- Header -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; margin-bottom: 0.85rem; padding-bottom: 0.85rem; border-bottom: 1px solid var(--border-subtle);">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
              <h3 style="font-size: 1.05rem; font-weight: 800; color: var(--text-main); margin: 0;">${escapeHtml(r.full_name)}</h3>
              ${statusPill}
            </div>
            <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 0.2rem;">
              ${escapeHtml(r.email)} &bull; <strong style="color: var(--primary);">${escapeHtml(r.student_id || "N/A")}</strong>
            </div>
          </div>
          <button id="btn-open-full-dossier" class="btn btn-outline btn-sm" style="font-size: 0.72rem; padding: 0.25rem 0.5rem; white-space: nowrap;">
            Full Info Card
          </button>
        </div>

        <!-- Dual-Admin Progress + Vehicle Snapshot -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; margin-bottom: 0.85rem;">
          <div style="background: var(--bg-subtle); border: 1px solid ${r.uni_admin_approved ? 'rgba(16, 185, 129, 0.35)' : 'var(--border-subtle)'}; border-radius: 8px; padding: 0.55rem 0.75rem;">
            <span style="font-size: 0.65rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); display: block;">1. University Admin</span>
            <strong style="font-size: 0.78rem; color: ${r.uni_admin_approved ? '#10b981' : '#d97706'};">${r.uni_admin_approved ? '✓ Approved' : 'Pending Approval'}</strong>
          </div>
          <div style="background: var(--bg-subtle); border: 1px solid ${r.super_admin_approved ? 'rgba(16, 185, 129, 0.35)' : 'var(--border-subtle)'}; border-radius: 8px; padding: 0.55rem 0.75rem;">
            <span style="font-size: 0.65rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); display: block;">2. Super Admin</span>
            <strong style="font-size: 0.78rem; color: ${r.super_admin_approved ? '#10b981' : '#d97706'};">${r.super_admin_approved ? '✓ Approved' : 'Pending Approval'}</strong>
          </div>
        </div>

        ${isPassengerOnly ? `
          <div style="background: var(--bg-subtle); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 0.75rem 0.85rem; margin-bottom: 1rem; font-size: 0.8rem;">
            <span style="font-size: 0.68rem; color: var(--text-light); text-transform: uppercase; font-weight: 700; display: block;">Account Type</span>
            <strong style="color: var(--text-main);">Passenger Account</strong>
            <div style="font-size: 0.72rem; color: var(--text-muted);">Requires Student ID &amp; NID inspection and both Uni Admin + Super Admin approvals.</div>
          </div>
        ` : `
          <div style="background: var(--bg-subtle); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 0.75rem 0.85rem; margin-bottom: 1rem; font-size: 0.8rem;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem;">
              <div>
                <span style="font-size: 0.68rem; color: var(--text-light); text-transform: uppercase; font-weight: 700; display: block;">Vehicle</span>
                <strong style="color: var(--text-main);">${escapeHtml(r.motorcycle_brand || "")} ${escapeHtml(r.motorcycle_model || "Motorcycle")}</strong>
                <div style="font-size: 0.72rem; color: var(--text-muted);">${escapeHtml(r.motorcycle_color || "Color N/A")} ${r.motorcycle_cc ? `• ${r.motorcycle_cc} CC` : ""}</div>
              </div>
              <div>
                <span style="font-size: 0.68rem; color: var(--text-light); text-transform: uppercase; font-weight: 700; display: block;">License Plate &amp; Reg #</span>
                <strong style="font-family: monospace; color: var(--primary);">${escapeHtml(r.license_plate || "N/A")}</strong>
                <div style="font-size: 0.72rem; color: var(--text-muted);">License: ${escapeHtml(r.driving_license_number || "N/A")} ${r.registration_number ? `• Reg: ${escapeHtml(r.registration_number)}` : ""}</div>
              </div>
            </div>
          </div>
        `}

        <!-- Document Inspection Grid -->
        <div style="margin-bottom: 1.15rem;">
          <div style="font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-light); margin-bottom: 0.5rem; display: flex; justify-content: space-between;">
            <span>Credentials &amp; Inspection</span>
            <span style="font-size: 0.7rem; color: var(--primary); font-weight: 600;">Zoomable</span>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.65rem;">
            ${renderThumb("Student ID", idStream, r.student_id_card_url)}
            ${renderThumb("NID Card", nidStream, r.nid_card_url)}
            ${isPassengerOnly ? "" : renderThumb("License Front", frontStream, r.license_front_url)}
            ${isPassengerOnly ? "" : renderThumb("License Back", backStream, r.license_back_url)}
            ${isPassengerOnly ? "" : renderThumb("Blue Book", bikeDocStream, r.registration_document_url)}
            ${isPassengerOnly ? "" : renderThumb("Bike Photo", bikePhotoStream, r.motorcycle_photo_url)}
          </div>
        </div>

        <!-- Quick One-Click Actions -->
        <div style="border-top: 1px solid var(--border-subtle); padding-top: 1rem; display: flex; flex-direction: column; gap: 0.5rem;">
          ${isPending ? `
            ${!r.uni_admin_approved ? `
              <button id="btn-quick-approve" class="btn btn-primary" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); width: 100%; font-size: 0.85rem; padding: 0.55rem; justify-content: center; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.25);">
                ${isPassengerOnly ? "Approve Passenger (Uni Admin)" : "Approve Rider (Uni Admin)"}
              </button>
            ` : `
              <div style="text-align: center; font-size: 0.8rem; font-weight: 700; color: #10b981; background: rgba(16, 185, 129, 0.1); border-radius: 8px; padding: 0.55rem;">
                ✓ University Admin Approved — Awaiting Super Admin Final Approval
              </div>
            `}
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem;">
              <button id="btn-quick-reject" class="btn btn-outline" style="color: #ef4444; border-color: rgba(239, 68, 68, 0.35); font-size: 0.8rem; padding: 0.45rem; justify-content: center;">
                Reject with Reason
              </button>
              <button id="btn-quick-reupload" class="btn btn-outline" style="color: #d97706; border-color: rgba(217, 119, 6, 0.35); font-size: 0.8rem; padding: 0.45rem; justify-content: center;">
                Request Re-upload
              </button>
            </div>
          ` : `
            <div style="text-align: center; font-size: 0.8rem; color: var(--text-light); padding: 0.4rem;">
              Status: <strong style="color: var(--text-main);">${escapeHtml(r.rider_verification_status || 'Completed')}</strong>
            </div>
          `}
        </div>

      </div>
    `;

    // Wire actions inside inspection panel
    inspectionPanel.querySelectorAll(".uni-doc-thumb-zoom").forEach(el => {
      el.addEventListener("click", () => {
        const url = el.getAttribute("data-doc-url");
        const title = el.getAttribute("data-doc-title");
        const isPdf = el.getAttribute("data-is-pdf") === "true";
        if (url) openDocumentLightbox(url, title, isPdf);
      });
    });

    document.getElementById("uni-verif-back-to-queue")?.addEventListener("click", () => {
      selectedRiderId = null;
      renderInspectionPanel(null);
    });

    document.getElementById("btn-open-full-dossier")?.addEventListener("click", () => {
      openApplicantDetailModal(r);
    });

    document.getElementById("btn-quick-approve")?.addEventListener("click", () => {
      confirmAndApproveRider(r.id, r.full_name);
    });

    document.getElementById("btn-quick-reject")?.addEventListener("click", () => {
      openRejectionModal(r.id, r.full_name, "rejection");
    });

    document.getElementById("btn-quick-reupload")?.addEventListener("click", () => {
      openRejectionModal(r.id, r.full_name, "reupload");
    });
  }

  function wireTableActionEvents() {
    tbody.querySelectorAll(".uni-verif-row").forEach(row => {
      row.addEventListener("click", (e) => {
        const id = parseInt(row.getAttribute("data-id"), 10);
        selectedRiderId = id;
        tbody.querySelectorAll(".uni-verif-row").forEach(r => r.classList.remove("uni-verif-row-active"));
        row.classList.add("uni-verif-row-active");
        const rider = cachedRiders.find(r => r.id === id);
        renderInspectionPanel(rider);
      });
    });

    tbody.querySelectorAll(".btn-select-rider").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = parseInt(btn.getAttribute("data-id"), 10);
        selectedRiderId = id;
        tbody.querySelectorAll(".uni-verif-row").forEach(r => r.classList.remove("uni-verif-row-active"));
        btn.closest("tr")?.classList.add("uni-verif-row-active");
        const rider = cachedRiders.find(r => r.id === id);
        renderInspectionPanel(rider);
      });
    });
  }

  // Quick Approval Handler
  async function confirmAndApproveRider(userId, name) {
    if (!confirm(`Record University Admin approval for ${name}? Both University Admin and Super Admin approvals are required to activate the account.`)) {
      return;
    }
    try {
      showAdminToast(`Processing approval for ${name}...`, "info");
      const res = await UniAdminService.verifyRider(userId);
      showAdminToast(res.message || `Approval recorded for ${name}.`, "success");
      await fetchAndRenderQueue();
    } catch (err) {
      showAdminToast(err.message, "error");
    }
  }

  // Rejection / Re-upload Modal
  function openRejectionModal(userId, name, mode = "rejection") {
    if (!modalContainer) return;

    const isReupload = mode === "reupload";
    const modalTitle = isReupload ? "Request Document Re-upload" : "Reject Rider Application";
    const headerColor = isReupload ? "#d97706" : "#ef4444";
    const btnColor = isReupload ? "#d97706" : "#ef4444";
    const confirmBtnText = isReupload ? "Send Re-upload Request" : "Confirm Rejection";

    const presets = isReupload ? [
      "Re-upload required: Driving license photo is blurry or illegible",
      "Re-upload required: Motorcycle blue book is expired or unreadable",
      "Re-upload required: Student ID card photo is missing or invalid",
      "Re-upload required: Name does not match student institutional record"
    ] : [
      "Expired Driving License",
      "Unreadable ID Photo",
      "Motorcycle Blue Book Invalid",
      "Name Mismatch"
    ];

    modalContainer.innerHTML = `
      <div class="admin-modal-overlay" style="z-index: 1250; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.65); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 1rem;">
        <div class="card" style="width: 100%; max-width: 480px; padding: 1.5rem; border-radius: 12px; background: var(--bg-card); box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2); border: 1px solid var(--border-subtle);">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
            <div>
              <h3 style="font-size: 1.1rem; font-weight: 800; margin: 0; color: ${headerColor};">${modalTitle}</h3>
              <p style="font-size: 0.8rem; color: var(--text-light); margin: 0.2rem 0 0 0;">Applicant: <strong>${escapeHtml(name)}</strong></p>
            </div>
            <button id="btn-close-reject-modal" style="background: none; border: none; font-size: 1.4rem; color: var(--text-light); cursor: pointer; line-height: 1;">&times;</button>
          </div>

          <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 0.6rem; line-height: 1.4;">
            ${isReupload ? 'Specify which document requires re-upload and why:' : 'Specify the institutional rejection reason. This feedback will be displayed to the student:'}
          </p>

          <div style="display: flex; gap: 0.35rem; flex-wrap: wrap; margin-bottom: 0.75rem;">
            ${presets.map(p => `
              <button type="button" class="btn btn-outline btn-sm reject-preset-chip" style="font-size: 0.72rem; padding: 0.2rem 0.5rem;">${escapeHtml(p)}</button>
            `).join("")}
          </div>

          <textarea 
            id="rejection-reason-input" 
            class="form-control" 
            rows="3" 
            placeholder="Type reason (required)..." 
            style="width: 100%; box-sizing: border-box; font-size: 0.82rem; padding: 0.6rem; border-radius: 6px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); margin-bottom: 0.5rem;"
          ></textarea>

          <div id="rejection-error-msg" style="display: none; color: #ef4444; font-size: 0.75rem; margin-bottom: 0.75rem;">
            Please enter a valid reason (minimum 3 characters).
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1rem;">
            <button id="btn-cancel-reject" class="btn btn-outline btn-sm">Cancel</button>
            <button id="btn-confirm-reject" class="btn btn-primary btn-sm" style="background: ${btnColor}; border: none; font-weight: 700;">${confirmBtnText}</button>
          </div>
        </div>
      </div>
    `;

    const close = () => { modalContainer.innerHTML = ""; };
    document.getElementById("btn-close-reject-modal")?.addEventListener("click", close);
    document.getElementById("btn-cancel-reject")?.addEventListener("click", close);

    const txt = document.getElementById("rejection-reason-input");
    const errMsg = document.getElementById("rejection-error-msg");

    modalContainer.querySelectorAll(".reject-preset-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        if (txt) {
          txt.value = chip.textContent;
          if (errMsg) errMsg.style.display = "none";
        }
      });
    });

    document.getElementById("btn-confirm-reject")?.addEventListener("click", async () => {
      const reasonVal = (txt?.value || "").trim();
      if (!reasonVal || reasonVal.length < 3) {
        if (errMsg) errMsg.style.display = "block";
        return;
      }
      try {
        close();
        showAdminToast(`${isReupload ? 'Requesting re-upload from' : 'Rejecting application for'} ${name}...`, "info");
        const res = await UniAdminService.rejectRider(userId, reasonVal);
        showAdminToast(res.message || `${isReupload ? 'Re-upload request sent.' : 'Rider application rejected.'}`, "info");
        await fetchAndRenderQueue();
      } catch (err) {
        showAdminToast(err.message, "error");
      }
    });
  }

  // =========================================================================
  // DOCUMENT LIGHTBOX (HIGH-RESOLUTION INSPECTION & FULL ZOOM VIEW)
  // =========================================================================
  function openDocumentLightbox(streamUrl, docTitle = "Document Inspection", isPdf = false) {
    if (!lightboxContainer) return;

    let zoomLevel = 1;

    lightboxContainer.innerHTML = `
      <div id="lightbox-backdrop" style="position: fixed; inset: 0; background: rgba(15, 23, 42, 0.88); backdrop-filter: blur(6px); z-index: 2000; display: flex; flex-direction: column;">
        <!-- Header Controls -->
        <div style="height: 64px; background: rgba(15, 23, 42, 0.95); border-bottom: 1px solid rgba(255, 255, 255, 0.12); display: flex; align-items: center; justify-content: space-between; padding: 0 1.5rem; color: #ffffff; flex-shrink: 0;">
          <div style="display: flex; align-items: center; gap: 0.6rem; min-width: 0;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
            <span style="font-weight: 700; font-size: 0.92rem; color: #f8fafc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
              ${escapeHtml(docTitle)}
            </span>
          </div>

          <div style="display: flex; align-items: center; gap: 0.75rem;">
            ${
              !isPdf
                ? `
                  <div style="display: flex; align-items: center; gap: 0.25rem; background: rgba(255, 255, 255, 0.1); border-radius: 6px; padding: 2px;">
                    <button id="lb-zoom-out" style="background: none; border: none; color: #fff; width: 28px; height: 28px; cursor: pointer; border-radius: 4px; font-weight: bold; font-size: 1rem;">-</button>
                    <span id="lb-zoom-val" style="font-size: 0.75rem; color: #94a3b8; width: 38px; text-align: center;">100%</span>
                    <button id="lb-zoom-in" style="background: none; border: none; color: #fff; width: 28px; height: 28px; cursor: pointer; border-radius: 4px; font-weight: bold; font-size: 1rem;">+</button>
                    <button id="lb-zoom-reset" style="background: none; border: none; color: var(--primary); font-size: 0.72rem; padding: 0 0.4rem; cursor: pointer;">Reset</button>
                  </div>
                `
                : ""
            }
            <a href="${streamUrl}" target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; gap: 0.35rem; color: var(--primary); text-decoration: none; font-size: 0.78rem; font-weight: 600; padding: 0.35rem 0.65rem; border: 1px solid rgba(56, 182, 255, 0.4); border-radius: 6px;">
              Open in Tab ↗
            </a>
            <button id="btn-close-lightbox" style="width: 32px; height: 32px; border-radius: 6px; background: rgba(255, 255, 255, 0.15); border: none; color: #ffffff; font-size: 1.3rem; display: flex; align-items: center; justify-content: center; cursor: pointer; line-height: 1;">
              &times;
            </button>
          </div>
        </div>

        <!-- Document Viewer Content Area -->
        <div id="lb-viewport" style="flex: 1; overflow: auto; display: flex; align-items: center; justify-content: center; padding: 1.5rem; position: relative;">
          ${
            isPdf
              ? `
                <iframe 
                  src="${streamUrl}" 
                  title="${escapeHtml(docTitle)}" 
                  style="width: 88vw; max-width: 1100px; height: 82vh; border: none; border-radius: 8px; background: #ffffff; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);"
                ></iframe>
              `
              : `
                <img 
                  id="lightbox-target-img" 
                  src="${streamUrl}" 
                  alt="${escapeHtml(docTitle)}" 
                  style="max-height: 80vh; max-width: 88vw; object-fit: contain; border-radius: 6px; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5); transition: transform 0.15s ease;"
                />
              `
          }
        </div>
      </div>
    `;

    const closeLb = () => {
      lightboxContainer.innerHTML = "";
    };

    document.getElementById("btn-close-lightbox")?.addEventListener("click", closeLb);
    document.getElementById("lightbox-backdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "lightbox-backdrop" || e.target.id === "lb-viewport") {
        closeLb();
      }
    });

    if (!isPdf) {
      const img = document.getElementById("lightbox-target-img");
      const zoomVal = document.getElementById("lb-zoom-val");

      const updateZoom = (z) => {
        zoomLevel = Math.max(0.5, Math.min(3.0, z));
        if (img) img.style.transform = `scale(${zoomLevel})`;
        if (zoomVal) zoomVal.textContent = `${Math.round(zoomLevel * 100)}%`;
      };

      document.getElementById("lb-zoom-in")?.addEventListener("click", () => updateZoom(zoomLevel + 0.25));
      document.getElementById("lb-zoom-out")?.addEventListener("click", () => updateZoom(zoomLevel - 0.25));
      document.getElementById("lb-zoom-reset")?.addEventListener("click", () => updateZoom(1.0));
    }
  }

  // =========================================================================
  // DETAILED APPLICANT DOCUMENT MODAL (SECTIONS A, B, C, D)
  // =========================================================================
  function openApplicantDetailModal(r) {
    if (!modalContainer) return;

    // Prevent background page scrolling
    document.body.style.overflow = "hidden";

    const isPending = r.rider_verification_status === "pending";
    const isApproved = r.rider_verification_status === "approved";
    const isRejected = r.rider_verification_status === "rejected";
    const isPassengerOnly = r.account_type === "passenger";

    const frontStream = getDocStreamUrl(r.license_front_url);
    const backStream = getDocStreamUrl(r.license_back_url);
    const idStream = getDocStreamUrl(r.student_id_card_url);
    const nidStream = getDocStreamUrl(r.nid_card_url);
    const bikeDocStream = getDocStreamUrl(r.registration_document_url);
    const bikePhotoStream = getDocStreamUrl(r.motorcycle_photo_url);

    // Document Card Component
    const renderDocCard = (label, streamUrl, rawUrl) => {
      if (!streamUrl || !rawUrl) {
        return `
          <div style="background: var(--bg-subtle); border: 1.5px dashed var(--border-subtle); border-radius: 10px; padding: 1.15rem 0.85rem; display: flex; flex-direction: column; justify-content: space-between; min-height: 250px; box-sizing: border-box;">
            <div>
              <div style="font-size: 0.74rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 0.65rem;">
                ${label}
              </div>
              <div style="height: 155px; background: var(--bg-card); border-radius: 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.35rem; color: var(--text-light); padding: 0.75rem; text-align: center;">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line></svg>
                <span style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted);">Not Submitted</span>
                <span style="font-size: 0.72rem;">Document not provided</span>
              </div>
            </div>
            <div style="margin-top: 0.65rem;">
              <button type="button" class="btn btn-outline btn-sm" disabled style="width: 100%; font-size: 0.75rem; opacity: 0.5; padding: 0.35rem;">
                Document Unavailable
              </button>
            </div>
          </div>
        `;
      }

      const isPdf = rawUrl.toLowerCase().includes(".pdf") || streamUrl.toLowerCase().includes(".pdf");

      return `
        <div class="uni-doc-card" style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 0.85rem; display: flex; flex-direction: column; justify-content: space-between; min-height: 250px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); box-sizing: border-box;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.65rem;">
              <span style="font-size: 0.74rem; font-weight: 700; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.04em;">
                ${label}
              </span>
              <span style="font-size: 0.68rem; font-weight: 700; padding: 0.1rem 0.4rem; border-radius: 4px; background: ${isPdf ? 'rgba(239, 68, 68, 0.12)' : 'rgba(56, 182, 255, 0.12)'}; color: ${isPdf ? '#ef4444' : 'var(--primary)'};">
                ${isPdf ? 'PDF' : 'IMAGE'}
              </span>
            </div>

            <!-- Preview Container -->
            <div 
              class="doc-preview-trigger" 
              data-doc-url="${streamUrl}" 
              data-doc-title="${label} - ${escapeHtml(r.full_name)}" 
              data-is-pdf="${isPdf}"
              style="height: 155px; background: var(--bg-subtle); border: 1px solid var(--border-subtle); border-radius: 8px; overflow: hidden; display: flex; align-items: center; justify-content: center; position: relative; cursor: pointer;"
              title="Click to inspect full document"
            >
              ${
                isPdf
                  ? `
                    <object 
                      data="${streamUrl}#toolbar=0&navpanes=0&scrollbar=0&view=Fit" 
                      type="application/pdf" 
                      style="width: 100%; height: 100%; border: none; pointer-events: none;"
                    >
                      <div style="height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.35rem; padding: 0.5rem; text-align: center;">
                        <div style="width: 36px; height: 36px; border-radius: 6px; background: rgba(239, 68, 68, 0.12); color: #ef4444; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; font-weight: 800; border: 1px solid rgba(239, 68, 68, 0.25);">PDF</div>
                        <span style="font-size: 0.76rem; font-weight: 700; color: var(--text-main);">PDF Document</span>
                        <span style="font-size: 0.68rem; color: var(--primary); font-weight: 600;">Click to inspect</span>
                      </div>
                    </object>
                  `
                  : `
                    <img 
                      src="${streamUrl}" 
                      alt="${label}" 
                      loading="lazy" 
                      style="width: 100%; height: 100%; object-fit: contain; background: var(--bg-subtle); display: block;" 
                      onerror="this.onerror=null; this.parentElement.innerHTML='<div style=\\'padding: 1rem; text-align: center; color: #ef4444; font-size: 0.75rem;\\'>⚠️ Preview Unavailable</div>';" 
                    />
                    <div style="position: absolute; bottom: 6px; right: 6px; background: rgba(15, 23, 42, 0.75); color: #ffffff; padding: 2px 7px; border-radius: 4px; font-size: 0.68rem; display: flex; align-items: center; gap: 3px; pointer-events: none;">
                      🔍 Expand
                    </div>
                  `
              }
            </div>
          </div>

          <div style="margin-top: 0.65rem;">
            <button 
              type="button" 
              class="btn btn-outline btn-sm btn-open-doc-lightbox" 
              data-doc-url="${streamUrl}" 
              data-doc-title="${label} - ${escapeHtml(r.full_name)}" 
              data-is-pdf="${isPdf}"
              style="width: 100%; font-size: 0.74rem; padding: 0.35rem 0.6rem; font-weight: 600; display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem; color: var(--primary);"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              View Full Document &rarr;
            </button>
          </div>
        </div>
      `;
    };

    // Header Badge Colors
    let statusPillStyle = "background: rgba(100, 116, 139, 0.1); color: #64748b; border: 1px solid rgba(100, 116, 139, 0.25);";
    let statusPillText = r.rider_verification_status || "Unverified";
    if (isApproved) {
      statusPillStyle = "background: rgba(16, 185, 129, 0.1); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.25);";
      statusPillText = "Approved";
    } else if (isPending) {
      statusPillStyle = "background: rgba(217, 119, 6, 0.1); color: #d97706; border: 1px solid rgba(217, 119, 6, 0.25);";
      statusPillText = "Pending Review";
    } else if (isRejected) {
      statusPillStyle = "background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.25);";
      statusPillText = "Rejected";
    }

    // Section B: Verification Decision Content
    const actualAdminName = r.reviewed_by_name || (r.university_name ? `${r.university_name} Administrator` : "University Administrator");
    const adminEmailBadge = (r.reviewed_by_email && r.reviewed_by_email.trim()) ? ` &bull; ${escapeHtml(r.reviewed_by_email.trim())}` : "";
    const decisionTimestamp = r.decision_date || "N/A";

    let decisionPanelHtml = "";
    if (isApproved) {
      decisionPanelHtml = `
        <div style="background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.25); border-radius: 10px; padding: 1.15rem 1.35rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem; color: #10b981; font-weight: 800; font-size: 0.96rem; margin-bottom: 0.35rem;">
            <span style="display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: #10b981; color: #ffffff; font-size: 0.75rem;">✓</span>
            Verified Campus Rider
          </div>
          <div style="font-size: 0.85rem; color: var(--text-main); line-height: 1.5;">
            Approved and authorized by <strong>${escapeHtml(actualAdminName)}</strong>${adminEmailBadge} on <strong>${decisionTimestamp}</strong>.
          </div>
        </div>
      `;
    } else if (isRejected) {
      decisionPanelHtml = `
        <div style="background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.25); border-radius: 10px; padding: 1.15rem 1.35rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem; color: #ef4444; font-weight: 800; font-size: 0.96rem; margin-bottom: 0.35rem;">
            <span style="display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: #ef4444; color: #ffffff; font-size: 0.75rem;">✕</span>
            Application Rejected
          </div>
          <div style="font-size: 0.85rem; color: var(--text-main); line-height: 1.5;">
            Reviewed and rejected by <strong>${escapeHtml(actualAdminName)}</strong>${adminEmailBadge} on <strong>${decisionTimestamp}</strong>.
          </div>
          <div style="margin-top: 0.5rem; padding: 0.55rem 0.85rem; background: rgba(239, 68, 68, 0.12); border-radius: 6px; font-size: 0.82rem; color: #ef4444;">
            <strong>Rejection Reason:</strong> ${escapeHtml(r.rider_rejection_reason || "Document mismatch or incomplete verification credentials.")}
          </div>
        </div>
      `;
    } else {
      const pendingDetail = r.uni_admin_approved
        ? "University Admin has approved this application. Final activation awaits Super Admin approval."
        : r.super_admin_approved
          ? "Super Admin has approved this application. Your University Admin approval will finalize verification."
          : `Application submitted on <strong>${escapeHtml(r.applied_at || "Recent")}</strong>. Approval from both <strong>${escapeHtml(uniName)}</strong> University Admin and Super Admin is required.`;
      decisionPanelHtml = `
        <div style="background: rgba(217, 119, 6, 0.08); border: 1px solid rgba(217, 119, 6, 0.25); border-radius: 10px; padding: 1.15rem 1.35rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem; color: #d97706; font-weight: 800; font-size: 0.96rem; margin-bottom: 0.35rem;">
            <span style="display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: #d97706; color: #ffffff; font-size: 0.75rem;">⏳</span>
            Pending Dual-Admin Verification (Uni Admin: ${r.uni_admin_approved ? "✓" : "Pending"} &bull; Super Admin: ${r.super_admin_approved ? "✓" : "Pending"})
          </div>
          <div style="font-size: 0.85rem; color: var(--text-muted); line-height: 1.5;">
            ${pendingDetail}
          </div>
        </div>
      `;
    }

    modalContainer.innerHTML = `
      <div id="inspect-modal-overlay" class="admin-modal-overlay" style="z-index: 1200; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.65); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 1.5rem;">
        <div class="card" style="width: 100%; max-width: 900px; max-height: 88vh; display: flex; flex-direction: column; padding: 0; border-radius: 14px; background: var(--bg-card); border: 1px solid var(--border-subtle); box-shadow: 0 25px 50px -12px rgba(15, 23, 42, 0.25); overflow: hidden;">
          
          <!-- SECTION A: RIDER INFORMATION HEADER -->
          <div style="flex-shrink: 0; padding: 1.5rem 2rem 1.25rem 2rem; border-bottom: 1px solid var(--border-subtle); background: var(--bg-card); display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem;">
            <div style="flex: 1; min-width: 0;">
              <div style="display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 0.4rem;">
                <h3 style="font-size: 1.35rem; font-weight: 800; margin: 0; color: var(--text-main); line-height: 1.3; word-break: break-word;">
                  ${escapeHtml(r.full_name)}
                </h3>
                <span style="font-size: 0.74rem; font-weight: 700; padding: 0.2rem 0.65rem; border-radius: 6px; text-transform: uppercase; letter-spacing: 0.03em; ${statusPillStyle}">
                  ${statusPillText}
                </span>
              </div>

              <div style="display: flex; align-items: center; gap: 0.65rem; flex-wrap: wrap; font-size: 0.84rem; color: var(--text-light); line-height: 1.5;">
                <span style="display: inline-flex; align-items: center; gap: 0.3rem; color: var(--text-main); font-weight: 500;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                  <span style="word-break: break-all;">${escapeHtml(r.email)}</span>
                </span>
                <span style="color: var(--border-subtle);">&bull;</span>
                <span>Student ID: <strong style="color: var(--text-main);">${escapeHtml(r.student_id || "N/A")}</strong></span>
                <span style="color: var(--border-subtle);">&bull;</span>
                <span>Institution: <strong style="color: var(--primary);">${escapeHtml(r.university_name || uniName || "University")}</strong></span>
                ${r.department ? `<span style="color: var(--border-subtle);">&bull;</span><span>Dept: <strong>${escapeHtml(r.department)}</strong></span>` : ""}
              </div>
            </div>

            <button 
              id="btn-close-inspect-modal" 
              aria-label="Close modal" 
              style="flex-shrink: 0; width: 36px; height: 36px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-subtle); color: var(--text-muted); font-size: 1.35rem; display: flex; align-items: center; justify-content: center; cursor: pointer; line-height: 1;"
            >
              &times;
            </button>
          </div>

          <!-- SCROLLABLE MODAL BODY -->
          <div style="flex: 1 1 auto; overflow-y: auto; padding: 1.75rem 2rem; display: flex; flex-direction: column; gap: 1.5rem; background: var(--bg-card);">
            
            <!-- SECTION B: VERIFICATION DECISION PANEL -->
            ${decisionPanelHtml}

            <!-- SECTION C: SUBMITTED VERIFICATION DOCUMENTS -->
            <div>
              <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 0.85rem;">
                <h4 style="font-size: 0.9rem; font-weight: 800; color: var(--text-main); margin: 0; text-transform: uppercase; letter-spacing: 0.04em; display: flex; align-items: center; gap: 0.4rem;">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
                  Submitted Verification Documents (4)
                </h4>
                <span style="font-size: 0.74rem; color: var(--text-light);">Click any preview to inspect high resolution</span>
              </div>

              <!-- Consistent Document Cards -->
              <div class="uni-documents-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 1rem;">
                ${renderDocCard("Student ID Card", idStream, r.student_id_card_url)}
                ${renderDocCard("National ID (NID)", nidStream, r.nid_card_url)}
                ${isPassengerOnly ? "" : renderDocCard("License Front", frontStream, r.license_front_url)}
                ${isPassengerOnly ? "" : renderDocCard("License Back", backStream, r.license_back_url)}
                ${isPassengerOnly ? "" : renderDocCard("Motorcycle Blue Book", bikeDocStream, r.registration_document_url)}
                ${isPassengerOnly ? "" : renderDocCard("Bike with Number Plate", bikePhotoStream, r.motorcycle_photo_url)}
              </div>
            </div>

            <!-- SECTION D: MOTORCYCLE & FLEET SPECIFICATIONS -->
            ${isPassengerOnly ? "" : `
            <div style="background: var(--bg-subtle); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 1.25rem 1.5rem;">
              <h4 style="font-size: 0.85rem; font-weight: 800; color: var(--text-main); margin: 0 0 1rem 0; text-transform: uppercase; letter-spacing: 0.04em; display: flex; align-items: center; gap: 0.45rem;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"></circle><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="15" cy="5" r="1"></circle><path d="M12 17.5V14l-3-3 4-3 2 3h2"></path></svg>
                Motorcycle &amp; Fleet Specifications
              </h4>

              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1.25rem;">
                <div>
                  <div style="font-size: 0.72rem; color: var(--text-light); font-weight: 600; text-transform: uppercase; margin-bottom: 0.2rem;">Model &amp; Brand</div>
                  <div style="font-size: 0.95rem; font-weight: 800; color: var(--text-main);">
                    ${escapeHtml(r.motorcycle_brand || "")} ${escapeHtml(r.motorcycle_model || "Motorcycle")}
                  </div>
                </div>

                <div>
                  <div style="font-size: 0.72rem; color: var(--text-light); font-weight: 600; text-transform: uppercase; margin-bottom: 0.2rem;">License Plate Number</div>
                  <div style="font-size: 0.95rem; font-weight: 800; font-family: monospace; color: var(--primary);">
                    ${escapeHtml(r.license_plate || "Not registered")}
                  </div>
                </div>

                <div>
                  <div style="font-size: 0.72rem; color: var(--text-light); font-weight: 600; text-transform: uppercase; margin-bottom: 0.2rem;">Color &amp; Engine CC</div>
                  <div style="font-size: 0.92rem; font-weight: 600; color: var(--text-muted);">
                    ${escapeHtml(r.motorcycle_color || "Not specified")}${r.motorcycle_cc ? ` • ${r.motorcycle_cc} CC` : ""}
                  </div>
                </div>

                <div>
                  <div style="font-size: 0.72rem; color: var(--text-light); font-weight: 600; text-transform: uppercase; margin-bottom: 0.2rem;">BRTA Driving License</div>
                  <div style="font-size: 0.92rem; font-weight: 800; font-family: monospace; color: var(--text-main);">
                    ${escapeHtml(r.driving_license_number || "Not on file")}
                  </div>
                </div>

                <div>
                  <div style="font-size: 0.72rem; color: var(--text-light); font-weight: 600; text-transform: uppercase; margin-bottom: 0.2rem;">Registration #</div>
                  <div style="font-size: 0.92rem; font-weight: 600; color: var(--text-muted);">
                    ${escapeHtml(r.registration_number || "Not on file")}
                  </div>
                </div>

                <div>
                  <div style="font-size: 0.72rem; color: var(--text-light); font-weight: 600; text-transform: uppercase; margin-bottom: 0.2rem;">Submission Timestamp</div>
                  <div style="font-size: 0.88rem; font-weight: 600; color: var(--text-muted);">
                    ${escapeHtml(r.applied_at || "Recent")}
                  </div>
                </div>
              </div>
            </div>
            `}

          </div>

          <!-- MODAL FOOTER ACTIONS -->
          <div style="flex-shrink: 0; padding: 1.15rem 2rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; background: var(--bg-card);">
            <button id="btn-inspect-close-footer" class="btn btn-outline btn-sm">
              Close
            </button>

            <div style="display: flex; gap: 0.6rem; flex-wrap: wrap;">
              ${
                isPending
                  ? `
                    <button id="btn-modal-reupload" class="btn btn-outline btn-sm" style="color: #d97706; border-color: rgba(217, 119, 6, 0.35); font-weight: 700;">
                      Request Re-upload
                    </button>
                    <button id="btn-modal-reject" class="btn btn-outline btn-sm" style="color: #ef4444; border-color: rgba(239, 68, 68, 0.35); font-weight: 700;">
                      Reject Application
                    </button>
                    ${!r.uni_admin_approved ? `
                      <button id="btn-modal-approve" class="btn btn-primary btn-sm" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); font-weight: 700;">
                        ${isPassengerOnly ? "Approve Passenger (Uni Admin)" : "Approve &amp; Verify Rider (Uni Admin)"}
                      </button>
                    ` : `
                      <span style="font-size: 0.78rem; font-weight: 700; color: #10b981; padding: 0.4rem 0.75rem; background: rgba(16, 185, 129, 0.1); border-radius: 6px;">
                        ✓ Uni Admin Approved (Awaiting Super Admin)
                      </span>
                    `}
                  `
                  : ""
              }
            </div>
          </div>

        </div>
      </div>

      <style>
        @media (max-width: 860px) {
          .uni-documents-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
        @media (max-width: 520px) {
          .uni-documents-grid {
            grid-template-columns: 1fr !important;
          }
        }
      </style>
    `;

    const closeInspect = () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeydown);
      modalContainer.innerHTML = "";
    };

    const handleKeydown = (e) => {
      if (e.key === "Escape") {
        closeInspect();
      }
    };
    window.addEventListener("keydown", handleKeydown);

    // Close on X and footer button
    document.getElementById("btn-close-inspect-modal")?.addEventListener("click", closeInspect);
    document.getElementById("btn-inspect-close-footer")?.addEventListener("click", closeInspect);

    // Close on backdrop click (outside the modal card)
    document.getElementById("inspect-modal-overlay")?.addEventListener("click", (e) => {
      if (e.target.id === "inspect-modal-overlay") {
        closeInspect();
      }
    });

    // Wire Document Lightbox Triggers (buttons & thumbnails)
    modalContainer.querySelectorAll(".btn-open-doc-lightbox, .doc-preview-trigger").forEach(el => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        const url = el.getAttribute("data-doc-url");
        const title = el.getAttribute("data-doc-title");
        const isPdf = el.getAttribute("data-is-pdf") === "true";
        if (url) {
          openDocumentLightbox(url, title, isPdf);
        }
      });
    });

    // Actions
    document.getElementById("btn-modal-approve")?.addEventListener("click", () => {
      closeInspect();
      confirmAndApproveRider(r.id, r.full_name);
    });

    document.getElementById("btn-modal-reject")?.addEventListener("click", () => {
      closeInspect();
      openRejectionModal(r.id, r.full_name, "rejection");
    });

    document.getElementById("btn-modal-reupload")?.addEventListener("click", () => {
      closeInspect();
      openRejectionModal(r.id, r.full_name, "reupload");
    });
  }

  // Filter Tabs Event Wiring
  document.querySelectorAll(".uni-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".uni-tab-btn").forEach(b => {
        b.className = "btn btn-sm btn-outline uni-tab-btn";
      });
      btn.className = "btn btn-sm btn-primary uni-tab-btn";
      currentTab = btn.getAttribute("data-status");
      renderFilteredTable();
    });
  });

  // Search input wiring with debounce
  if (searchInput) {
    let timer;
    searchInput.addEventListener("input", (e) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        currentSearch = e.target.value;
        renderFilteredTable();
      }, 250);
    });
  }

  // Refresh queue button
  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      fetchAndRenderQueue();
      showAdminToast("Refreshing university verification queue...", "info");
    });
  }

  // Initial load
  fetchAndRenderQueue();
}
