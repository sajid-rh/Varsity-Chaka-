import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { UniAdminService } from "../../services/uniAdminService.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getUser, getToken } from "../../utils/auth.js";
import { modernConfirm } from "../../utils/modalDialog.js";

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

export function renderUniAdminVerificationPage() {
  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "Institution";

  const content = `
    <!-- Top Action Toolbar -->
    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
      <div>
        <div style="display: flex; align-items: center; gap: 0.6rem;">
          <h2 style="font-size: 1.35rem; font-weight: 800; color: var(--text-primary); margin: 0;">Institutional Rider Verification Center</h2>
          <span style="font-size: 0.75rem; font-weight: 700; background: rgba(56, 189, 248, 0.12); color: #0284c7; padding: 0.2rem 0.55rem; border-radius: 9999px; border: 1px solid rgba(56, 189, 248, 0.25);">
            Exclusive Institutional Authority
          </span>
        </div>
        <p style="font-size: 0.82rem; color: var(--text-muted); margin: 0.35rem 0 0 0;">
          Direct vetting authority for <strong>${uniName}</strong> riders. Review BRTA licenses, university credentials, and vehicle fitness.
        </p>
      </div>
      <div style="display: flex; gap: 0.5rem; align-items: center;">
        <button id="uni-verif-refresh-btn" class="btn btn-outline btn-sm" style="display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.8rem;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
          Refresh Queue
        </button>
      </div>
    </div>

    <!-- Live Operational Verification Stats -->
    <div id="uni-verif-metrics-strip" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
      <div class="card" style="padding: 1rem 1.25rem; border-radius: 0.75rem; border: 1px solid #fde68a; background: #fffbeb;">
        <div style="font-size: 0.72rem; font-weight: 700; color: #b45309; text-transform: uppercase; letter-spacing: 0.04em;">Pending Review</div>
        <div id="metric-pending-count" style="font-size: 1.6rem; font-weight: 800; color: #d97706; margin-top: 0.25rem;">--</div>
        <div style="font-size: 0.72rem; color: #92400e; margin-top: 0.15rem;">Awaiting campus decision</div>
      </div>
      <div class="card" style="padding: 1rem 1.25rem; border-radius: 0.75rem; border: 1px solid #bbf7d0; background: #f0fdf4;">
        <div style="font-size: 0.72rem; font-weight: 700; color: #15803d; text-transform: uppercase; letter-spacing: 0.04em;">Approved Riders</div>
        <div id="metric-approved-count" style="font-size: 1.6rem; font-weight: 800; color: #16a34a; margin-top: 0.25rem;">--</div>
        <div style="font-size: 0.72rem; color: #166534; margin-top: 0.15rem;">Authorized to offer rides</div>
      </div>
      <div class="card" style="padding: 1rem 1.25rem; border-radius: 0.75rem; border: 1px solid #fecaca; background: #fef2f2;">
        <div style="font-size: 0.72rem; font-weight: 700; color: #b91c1c; text-transform: uppercase; letter-spacing: 0.04em;">Rejected Applications</div>
        <div id="metric-rejected-count" style="font-size: 1.6rem; font-weight: 800; color: #dc2626; margin-top: 0.25rem;">--</div>
        <div style="font-size: 0.72rem; color: #991b1b; margin-top: 0.15rem;">Incomplete or invalid documents</div>
      </div>
      <div class="card" style="padding: 1rem 1.25rem; border-radius: 0.75rem; border: 1px solid #bae6fd; background: #f0f9ff;">
        <div style="font-size: 0.72rem; font-weight: 700; color: #0369a1; text-transform: uppercase; letter-spacing: 0.04em;">Total Institutional Applicants</div>
        <div id="metric-total-count" style="font-size: 1.6rem; font-weight: 800; color: #0284c7; margin-top: 0.25rem;">--</div>
        <div style="font-size: 0.72rem; color: #075985; margin-top: 0.15rem;">Across ${uniName}</div>
      </div>
    </div>

    <!-- Filter and Search Bar -->
    <div class="card" style="margin-bottom: 1.25rem; padding: 1rem 1.25rem; border-radius: 0.75rem;">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;">
        <!-- Tabs -->
        <div style="display: flex; gap: 0.35rem; flex-wrap: wrap;">
          <button class="btn btn-sm btn-primary uni-tab-btn" data-status="pending" style="font-size: 0.78rem;">
            Pending Review (<span id="tab-badge-pending">0</span>)
          </button>
          <button class="btn btn-sm btn-outline uni-tab-btn" data-status="approved" style="font-size: 0.78rem;">
            Approved (<span id="tab-badge-approved">0</span>)
          </button>
          <button class="btn btn-sm btn-outline uni-tab-btn" data-status="rejected" style="font-size: 0.78rem;">
            Rejected (<span id="tab-badge-rejected">0</span>)
          </button>
          <button class="btn btn-sm btn-outline uni-tab-btn" data-status="all" style="font-size: 0.78rem;">
            All Applicants (<span id="tab-badge-all">0</span>)
          </button>
        </div>
        <!-- Search -->
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <input 
            type="text" 
            id="uni-verif-search" 
            placeholder="Search by student name, ID, license..." 
            class="form-control" 
            style="font-size: 0.8rem; padding: 0.4rem 0.75rem; width: 260px;" 
          />
        </div>
      </div>
    </div>

    <!-- Verification Queue Table -->
    <div class="card" style="padding: 0; border-radius: 0.75rem; overflow: hidden;">
      <div class="table-responsive">
        <table class="table admin-table" style="width: 100%; font-size: 0.82rem; margin: 0;">
          <thead>
            <tr>
              <th style="padding: 0.75rem 1rem;">Student Applicant</th>
              <th>BRTA License</th>
              <th>Vehicle Profile</th>
              <th>Applied Date</th>
              <th>Status</th>
              <th>Review Summary</th>
              <th style="text-align: right; padding-right: 1.25rem;">Action</th>
            </tr>
          </thead>
          <tbody id="uni-verif-table-body">
            <tr>
              <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 2.5rem;">
                Loading university verification queue...
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Dynamic Modal Insertion Point -->
    <div id="uni-verification-modal-container"></div>
    <div id="uni-document-lightbox-container"></div>
  `;

  return renderUniAdminLayout("riders-pending", content, "Rider Verification | University Admin");
}

export function initUniAdminVerificationEvents() {
  initUniAdminLayoutEvents();

  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "University";

  const tbody = document.getElementById("uni-verif-table-body");
  const modalContainer = document.getElementById("uni-verification-modal-container");
  const lightboxContainer = document.getElementById("uni-document-lightbox-container");
  const searchInput = document.getElementById("uni-verif-search");
  const refreshBtn = document.getElementById("uni-verif-refresh-btn");

  let cachedRiders = [];
  let currentTab = "pending";
  let currentSearch = "";

  async function fetchAndRenderQueue() {
    if (!tbody) return;
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 2.5rem;">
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
          <td colspan="7" style="text-align: center; color: #dc2626; padding: 2rem;">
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
          <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 2.5rem;">
            No verification records found in this view.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtered.map(r => {
      const isPending = r.rider_verification_status === "pending";
      const isApproved = r.rider_verification_status === "approved";
      const isRejected = r.rider_verification_status === "rejected";

      let statusBadge = `
        <span style="display: inline-flex; align-items: center; gap: 0.35rem; font-size: 0.75rem; font-weight: 700; color: #64748b;">
          ${r.rider_verification_status || 'Unverified'}
        </span>
      `;
      if (isPending) {
        statusBadge = `
          <span style="display: inline-flex; align-items: center; gap: 0.35rem; font-size: 0.75rem; font-weight: 700; color: #d97706; background: #fef3c7; padding: 0.2rem 0.55rem; border-radius: 9999px;">
            <span style="width: 7px; height: 7px; border-radius: 9999px; background: #f59e0b;"></span>
            Pending Review
          </span>
        `;
      } else if (isApproved) {
        statusBadge = `
          <span style="display: inline-flex; align-items: center; gap: 0.35rem; font-size: 0.75rem; font-weight: 700; color: #15803d; background: #dcfce7; padding: 0.2rem 0.55rem; border-radius: 9999px;">
            <span style="width: 7px; height: 7px; border-radius: 9999px; background: #22c55e;"></span>
            Verified Rider
          </span>
        `;
      } else if (isRejected) {
        statusBadge = `
          <span style="display: inline-flex; align-items: center; gap: 0.35rem; font-size: 0.75rem; font-weight: 700; color: #b91c1c; background: #fee2e2; padding: 0.2rem 0.55rem; border-radius: 9999px;">
            <span style="width: 7px; height: 7px; border-radius: 9999px; background: #ef4444;"></span>
            Rejected
          </span>
        `;
      }

      const appliedDate = r.applied_at ? r.applied_at : "Recent";
      const isExpired = r.driving_license_expiry && new Date(r.driving_license_expiry) < new Date();

      let auditInfo = `<span style="font-size: 0.75rem; color: var(--text-muted);">Awaiting decision</span>`;
      if (isApproved) {
        auditInfo = `
          <div style="font-size: 0.75rem; font-weight: 600; color: #16a34a;">Approved on ${r.decision_date || "N/A"}</div>
          <div style="font-size: 0.7rem; color: var(--text-muted);">${r.reviewed_by_name ? `By ${r.reviewed_by_name}` : `By ${uniName} Admin`}</div>
        `;
      } else if (isRejected) {
        auditInfo = `
          <div style="font-size: 0.75rem; font-weight: 600; color: #dc2626;">Rejected on ${r.decision_date || "N/A"}</div>
          <div style="font-size: 0.7rem; color: #b91c1c; max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${r.rider_rejection_reason || ''}">
            Reason: ${r.rider_rejection_reason || "Document mismatch"}
          </div>
        `;
      }

      return `
        <tr>
          <td style="padding: 0.75rem 1rem;">
            <div style="font-weight: 700; color: var(--text-primary); font-size: 0.88rem;">${r.full_name || "Applicant"}</div>
            <div style="font-size: 0.75rem; color: var(--text-muted); word-break: break-all;">${r.email}</div>
            <div style="font-size: 0.72rem; color: #0284c7; font-family: monospace; margin-top: 0.1rem;">
              ID: ${r.student_id || "N/A"} ${r.department ? `&bull; ${r.department}` : ""}
            </div>
          </td>
          <td>
            <div style="font-family: monospace; font-weight: 700; color: var(--text-primary); font-size: 0.82rem;">
              ${r.driving_license_number || "Not on file"}
            </div>
            <div style="font-size: 0.72rem; color: ${isExpired ? '#dc2626' : 'var(--text-muted)'}; font-weight: ${isExpired ? '700' : 'normal'};">
              ${r.driving_license_expiry ? `Exp: ${r.driving_license_expiry}` : "No expiry date"}
              ${isExpired ? " (Expired)" : ""}
            </div>
          </td>
          <td>
            <div style="font-weight: 600; color: var(--text-secondary);">
              ${r.motorcycle_brand || ""} ${r.motorcycle_model || "Motorcycle"}
            </div>
            <div style="font-size: 0.72rem; font-family: monospace; color: var(--text-muted);">
              Plate: ${r.license_plate || "N/A"} ${r.motorcycle_color ? `(${r.motorcycle_color})` : ""}
            </div>
          </td>
          <td>
            <div style="font-size: 0.75rem; color: var(--text-muted);">${appliedDate}</div>
          </td>
          <td>
            ${statusBadge}
          </td>
          <td>
            ${auditInfo}
          </td>
          <td style="text-align: right; padding-right: 1.25rem;">
            <div style="display: inline-flex; gap: 0.35rem; align-items: center;">
              <button class="btn btn-outline btn-sm btn-inspect-rider" data-id="${r.id}" style="font-size: 0.72rem; padding: 0.25rem 0.55rem; font-weight: 600;">
                Review Details
              </button>
              ${
                isPending
                  ? `
                    <button class="btn btn-primary btn-sm btn-action-approve" data-id="${r.id}" data-name="${escapeHtml(r.full_name)}" style="font-size: 0.72rem; padding: 0.25rem 0.55rem; background: #16a34a; border-color: #16a34a;">
                      Approve
                    </button>
                    <button class="btn btn-outline btn-sm btn-action-reject" data-id="${r.id}" data-name="${escapeHtml(r.full_name)}" style="font-size: 0.72rem; padding: 0.25rem 0.55rem; color: #dc2626; border-color: #fca5a5;">
                      Reject
                    </button>
                  `
                  : ""
              }
            </div>
          </td>
        </tr>
      `;
    }).join("");

    wireTableActionEvents();
  }

  function wireTableActionEvents() {
    tbody.querySelectorAll(".btn-inspect-rider").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = parseInt(btn.getAttribute("data-id"), 10);
        const rider = cachedRiders.find(r => r.id === id);
        if (rider) openApplicantDetailModal(rider);
      });
    });

    tbody.querySelectorAll(".btn-action-approve").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = parseInt(btn.getAttribute("data-id"), 10);
        const name = btn.getAttribute("data-name");
        confirmAndApproveRider(id, name);
      });
    });

    tbody.querySelectorAll(".btn-action-reject").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = parseInt(btn.getAttribute("data-id"), 10);
        const name = btn.getAttribute("data-name");
        openRejectionModal(id, name);
      });
    });
  }

  // Quick Approval Handler
  async function confirmAndApproveRider(userId, name) {
    if (!await modernConfirm(`Are you sure you want to approve and verify ${name} as an authorized campus rider?`, "Approve Rider")) {
      return;
    }
    try {
      showAdminToast(`Processing approval for ${name}...`, "info");
      const res = await UniAdminService.verifyRider(userId);
      showAdminToast(res.message || `Rider ${name} verified successfully!`, "success");
      await fetchAndRenderQueue();
    } catch (err) {
      showAdminToast(err.message, "error");
    }
  }

  // Rejection Modal
  function openRejectionModal(userId, name) {
    if (!modalContainer) return;

    modalContainer.innerHTML = `
      <div class="admin-modal-overlay" style="z-index: 1250; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.65); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 1rem;">
        <div class="card" style="width: 100%; max-width: 480px; padding: 1.5rem; border-radius: 12px; background: #ffffff; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2); border: 1px solid #e2e8f0;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
            <div>
              <h3 style="font-size: 1.1rem; font-weight: 800; margin: 0; color: #b91c1c;">Reject Rider Application</h3>
              <p style="font-size: 0.8rem; color: #64748b; margin: 0.2rem 0 0 0;">Applicant: <strong>${escapeHtml(name)}</strong></p>
            </div>
            <button id="btn-close-reject-modal" style="background: none; border: none; font-size: 1.4rem; color: #94a3b8; cursor: pointer; line-height: 1;">&times;</button>
          </div>

          <p style="font-size: 0.82rem; color: #475569; margin-bottom: 0.6rem; line-height: 1.4;">
            Specify the institutional rejection reason. This feedback will be displayed to the student:
          </p>

          <div style="display: flex; gap: 0.35rem; flex-wrap: wrap; margin-bottom: 0.75rem;">
            <button type="button" class="btn btn-outline btn-sm reject-preset-chip" style="font-size: 0.72rem; padding: 0.2rem 0.5rem;">Expired Driving License</button>
            <button type="button" class="btn btn-outline btn-sm reject-preset-chip" style="font-size: 0.72rem; padding: 0.2rem 0.5rem;">Unreadable ID Photo</button>
            <button type="button" class="btn btn-outline btn-sm reject-preset-chip" style="font-size: 0.72rem; padding: 0.2rem 0.5rem;">Motorcycle Blue Book Invalid</button>
            <button type="button" class="btn btn-outline btn-sm reject-preset-chip" style="font-size: 0.72rem; padding: 0.2rem 0.5rem;">Name Mismatch</button>
          </div>

          <textarea 
            id="rejection-reason-input" 
            class="form-control" 
            rows="3" 
            placeholder="Type reason for rejection (required)..." 
            style="width: 100%; box-sizing: border-box; font-size: 0.82rem; padding: 0.6rem; border-radius: 6px; border: 1px solid #cbd5e1; margin-bottom: 0.5rem;"
          ></textarea>

          <div id="rejection-error-msg" style="display: none; color: #dc2626; font-size: 0.75rem; margin-bottom: 0.75rem;">
            Please enter a valid rejection reason (minimum 3 characters).
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1rem;">
            <button id="btn-cancel-reject" class="btn btn-outline btn-sm">Cancel</button>
            <button id="btn-confirm-reject" class="btn btn-primary btn-sm" style="background: #dc2626; border-color: #dc2626; font-weight: 700;">Confirm Rejection</button>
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
        showAdminToast(`Rejecting application for ${name}...`, "info");
        const res = await UniAdminService.rejectRider(userId, reasonVal);
        showAdminToast(res.message || "Rider application rejected.", "info");
        await fetchAndRenderQueue();
      } catch (err) {
        showAdminToast(err.message, "error");
      }
    });
  }

  // =========================================================================
  // DOCUMENT LIGHTBOX (HIGH-RESOLUTION INSPECTION & FULL VIEW)
  // =========================================================================
  function openDocumentLightbox(streamUrl, docTitle = "Document Inspection", isPdf = false) {
    if (!lightboxContainer) return;

    let zoomLevel = 1;

    lightboxContainer.innerHTML = `
      <div id="lightbox-backdrop" style="position: fixed; inset: 0; background: rgba(15, 23, 42, 0.88); backdrop-filter: blur(6px); z-index: 2000; display: flex; flex-direction: column;">
        <!-- Header Controls -->
        <div style="height: 58px; background: rgba(15, 23, 42, 0.95); border-bottom: 1px solid rgba(255, 255, 255, 0.12); display: flex; align-items: center; justify-content: space-between; padding: 0 1.5rem; color: #ffffff; flex-shrink: 0;">
          <div style="display: flex; align-items: center; gap: 0.6rem; min-width: 0;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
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
                    <button id="lb-zoom-reset" style="background: none; border: none; color: #38bdf8; font-size: 0.72rem; padding: 0 0.4rem; cursor: pointer;">Reset</button>
                  </div>
                `
                : ""
            }
            <a href="${streamUrl}" target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; gap: 0.35rem; color: #38bdf8; text-decoration: none; font-size: 0.78rem; font-weight: 600; padding: 0.35rem 0.65rem; border: 1px solid rgba(56, 189, 248, 0.4); border-radius: 6px;">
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

    const frontStream = getDocStreamUrl(r.license_front_url);
    const backStream = getDocStreamUrl(r.license_back_url);
    const idStream = getDocStreamUrl(r.student_id_card_url);
    const bikeDocStream = getDocStreamUrl(r.registration_document_url);

    // Document Card Component
    const renderDocCard = (label, streamUrl, rawUrl) => {
      if (!streamUrl || !rawUrl) {
        return `
          <div style="background: #f8fafc; border: 1.5px dashed #cbd5e1; border-radius: 10px; padding: 1.15rem 0.85rem; display: flex; flex-direction: column; justify-content: space-between; min-height: 250px; box-sizing: border-box;">
            <div>
              <div style="font-size: 0.74rem; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 0.65rem;">
                ${label}
              </div>
              <div style="height: 155px; background: #f1f5f9; border-radius: 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.35rem; color: #94a3b8; padding: 0.75rem; text-align: center;">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line></svg>
                <span style="font-size: 0.8rem; font-weight: 600; color: #64748b;">Not Submitted</span>
                <span style="font-size: 0.72rem;">Document not provided</span>
              </div>
            </div>
            <div style="margin-top: 0.65rem;">
              <button type="button" class="btn btn-outline btn-sm" disabled style="width: 100%; font-size: 0.75rem; opacity: 0.5; padding: 0.35rem; border-color: #cbd5e1; color: #94a3b8;">
                Document Unavailable
              </button>
            </div>
          </div>
        `;
      }

      const isPdf = rawUrl.toLowerCase().includes(".pdf") || streamUrl.toLowerCase().includes(".pdf");

      return `
        <div class="uni-doc-card" style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 0.85rem; display: flex; flex-direction: column; justify-content: space-between; min-height: 250px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); box-sizing: border-box; transition: transform 0.15s, box-shadow 0.15s;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.65rem;">
              <span style="font-size: 0.74rem; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.04em;">
                ${label}
              </span>
              <span style="font-size: 0.68rem; font-weight: 700; padding: 0.1rem 0.4rem; border-radius: 4px; background: ${isPdf ? '#fee2e2' : '#e0f2fe'}; color: ${isPdf ? '#dc2626' : '#0284c7'};">
                ${isPdf ? 'PDF' : 'IMAGE'}
              </span>
            </div>

            <!-- Preview Container -->
            <div 
              class="doc-preview-trigger" 
              data-doc-url="${streamUrl}" 
              data-doc-title="${label} - ${escapeHtml(r.full_name)}" 
              data-is-pdf="${isPdf}"
              style="height: 155px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; display: flex; align-items: center; justify-content: center; position: relative; cursor: pointer;"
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
                        <div style="width: 36px; height: 36px; border-radius: 6px; background: #fee2e2; color: #dc2626; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; font-weight: 800; border: 1px solid #fca5a5;">PDF</div>
                        <span style="font-size: 0.76rem; font-weight: 700; color: #1e293b;">PDF Document</span>
                        <span style="font-size: 0.68rem; color: #0284c7; font-weight: 600;">Click to inspect</span>
                      </div>
                    </object>
                  `
                  : `
                    <img 
                      src="${streamUrl}" 
                      alt="${label}" 
                      loading="lazy" 
                      style="width: 100%; height: 100%; object-fit: contain; background: #f8fafc; display: block;" 
                      onerror="this.onerror=null; this.parentElement.innerHTML='<div style=\\'padding: 1rem; text-align: center; color: #dc2626; font-size: 0.75rem;\\'>⚠️ Preview Unavailable</div>';" 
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
              style="width: 100%; font-size: 0.74rem; padding: 0.35rem 0.6rem; font-weight: 600; display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem; color: #0284c7; border-color: #bae6fd; background: #f0f9ff;"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              View Full Document &rarr;
            </button>
          </div>
        </div>
      `;
    };

    // Header Badge Colors
    let statusPillStyle = "background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1;";
    let statusPillText = r.rider_verification_status || "Unverified";
    if (isApproved) {
      statusPillStyle = "background: #dcfce7; color: #15803d; border: 1px solid #86efac;";
      statusPillText = "Approved";
    } else if (isPending) {
      statusPillStyle = "background: #fef3c7; color: #b45309; border: 1px solid #fde68a;";
      statusPillText = "Pending Review";
    } else if (isRejected) {
      statusPillStyle = "background: #fee2e2; color: #b91c1c; border: 1px solid #fca5a5;";
      statusPillText = "Rejected";
    }

    // Section B: Verification Decision Content
    const actualAdminName = r.reviewed_by_name || (r.university_name ? `${r.university_name} Administrator` : "University Administrator");
    const adminEmailBadge = (r.reviewed_by_email && r.reviewed_by_email.trim()) ? ` &bull; ${escapeHtml(r.reviewed_by_email.trim())}` : "";
    const decisionTimestamp = r.decision_date || "N/A";

    let decisionPanelHtml = "";
    if (isApproved) {
      decisionPanelHtml = `
        <div style="background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 10px; padding: 1.15rem 1.35rem; box-shadow: 0 1px 3px rgba(22, 163, 74, 0.08);">
          <div style="display: flex; align-items: center; gap: 0.5rem; color: #15803d; font-weight: 800; font-size: 0.96rem; margin-bottom: 0.35rem;">
            <span style="display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: #22c55e; color: #ffffff; font-size: 0.75rem;">✓</span>
            Verified Campus Rider
          </div>
          <div style="font-size: 0.85rem; color: #166534; line-height: 1.5;">
            Approved and authorized by <strong>${escapeHtml(actualAdminName)}</strong>${adminEmailBadge} on <strong>${decisionTimestamp}</strong>.
          </div>
        </div>
      `;
    } else if (isRejected) {
      decisionPanelHtml = `
        <div style="background: #fef2f2; border: 1.5px solid #fca5a5; border-radius: 10px; padding: 1.15rem 1.35rem; box-shadow: 0 1px 3px rgba(220, 38, 38, 0.08);">
          <div style="display: flex; align-items: center; gap: 0.5rem; color: #b91c1c; font-weight: 800; font-size: 0.96rem; margin-bottom: 0.35rem;">
            <span style="display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: #ef4444; color: #ffffff; font-size: 0.75rem;">✕</span>
            Application Rejected
          </div>
          <div style="font-size: 0.85rem; color: #991b1b; line-height: 1.5;">
            Reviewed and rejected by <strong>${escapeHtml(actualAdminName)}</strong>${adminEmailBadge} on <strong>${decisionTimestamp}</strong>.
          </div>
          <div style="margin-top: 0.5rem; padding: 0.55rem 0.85rem; background: rgba(254, 226, 226, 0.6); border-radius: 6px; font-size: 0.82rem; color: #b91c1c;">
            <strong>Rejection Reason:</strong> ${escapeHtml(r.rider_rejection_reason || "Document mismatch or incomplete verification credentials.")}
          </div>
        </div>
      `;
    } else {
      decisionPanelHtml = `
        <div style="background: #fffbeb; border: 1.5px solid #fde68a; border-radius: 10px; padding: 1.15rem 1.35rem; box-shadow: 0 1px 3px rgba(217, 119, 6, 0.08);">
          <div style="display: flex; align-items: center; gap: 0.5rem; color: #b45309; font-weight: 800; font-size: 0.96rem; margin-bottom: 0.35rem;">
            <span style="display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: #f59e0b; color: #ffffff; font-size: 0.75rem;">⏳</span>
            Pending Institutional Verification
          </div>
          <div style="font-size: 0.85rem; color: #92400e; line-height: 1.5;">
            Application submitted on <strong>${r.applied_at || "Recent"}</strong>. Awaiting official review by <strong>${escapeHtml(uniName)}</strong> campus administration.
          </div>
        </div>
      `;
    }

    modalContainer.innerHTML = `
      <div id="inspect-modal-overlay" class="admin-modal-overlay" style="z-index: 1200; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.65); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 1.5rem;">
        <div class="card" style="width: 100%; max-width: 900px; max-height: 88vh; display: flex; flex-direction: column; padding: 0; border-radius: 14px; background: #ffffff; border: 1px solid #e2e8f0; box-shadow: 0 25px 50px -12px rgba(15, 23, 42, 0.25); overflow: hidden;">
          
          <!-- ======================================================== -->
          <!-- SECTION A: RIDER INFORMATION HEADER                     -->
          <!-- ======================================================== -->
          <div style="flex-shrink: 0; padding: 1.5rem 2rem 1.25rem 2rem; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem;">
            <div style="flex: 1; min-width: 0;">
              <!-- Title & Status Pill -->
              <div style="display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 0.4rem;">
                <h3 style="font-size: 1.35rem; font-weight: 800; margin: 0; color: #0f172a; line-height: 1.3; word-break: break-word;">
                  ${escapeHtml(r.full_name)}
                </h3>
                <span style="font-size: 0.74rem; font-weight: 700; padding: 0.2rem 0.65rem; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.03em; ${statusPillStyle}">
                  ${statusPillText}
                </span>
              </div>

              <!-- Metadata Line -->
              <div style="display: flex; align-items: center; gap: 0.65rem; flex-wrap: wrap; font-size: 0.84rem; color: #64748b; line-height: 1.5;">
                <span style="display: inline-flex; align-items: center; gap: 0.3rem; color: #334155; font-weight: 500;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                  <span style="word-break: break-all;">${escapeHtml(r.email)}</span>
                </span>
                <span style="color: #cbd5e1;">&bull;</span>
                <span>Student ID: <strong style="color: #0f172a;">${escapeHtml(r.student_id || "N/A")}</strong></span>
                <span style="color: #cbd5e1;">&bull;</span>
                <span>Institution: <strong style="color: #0284c7;">${escapeHtml(r.university_name || uniName || "University")}</strong></span>
                ${r.department ? `<span style="color: #cbd5e1;">&bull;</span><span>Dept: <strong>${escapeHtml(r.department)}</strong></span>` : ""}
              </div>
            </div>

            <!-- Close Button (X) -->
            <button 
              id="btn-close-inspect-modal" 
              aria-label="Close modal" 
              style="flex-shrink: 0; width: 36px; height: 36px; border-radius: 8px; border: 1px solid #e2e8f0; background: #f8fafc; color: #64748b; font-size: 1.35rem; display: flex; align-items: center; justify-content: center; cursor: pointer; line-height: 1; transition: all 0.15s ease;"
            >
              &times;
            </button>
          </div>

          <!-- ======================================================== -->
          <!-- SCROLLABLE MODAL BODY                                    -->
          <!-- ======================================================== -->
          <div style="flex: 1 1 auto; overflow-y: auto; padding: 1.75rem 2rem; display: flex; flex-direction: column; gap: 1.5rem; background: #ffffff;">
            
            <!-- SECTION B: VERIFICATION DECISION PANEL -->
            ${decisionPanelHtml}

            <!-- SECTION C: SUBMITTED VERIFICATION DOCUMENTS -->
            <div>
              <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 0.85rem;">
                <h4 style="font-size: 0.9rem; font-weight: 800; color: #0f172a; margin: 0; text-transform: uppercase; letter-spacing: 0.04em; display: flex; align-items: center; gap: 0.4rem;">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
                  Submitted Verification Documents (4)
                </h4>
                <span style="font-size: 0.74rem; color: #64748b;">Click any preview to inspect high resolution</span>
              </div>

              <!-- 4 Consistent Document Cards -->
              <div class="uni-documents-grid" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem;">
                ${renderDocCard("License Front", frontStream, r.license_front_url)}
                ${renderDocCard("License Back", backStream, r.license_back_url)}
                ${renderDocCard("Student ID Card", idStream, r.student_id_card_url)}
                ${renderDocCard("Motorcycle Blue Book", bikeDocStream, r.registration_document_url)}
              </div>
            </div>

            <!-- SECTION D: MOTORCYCLE & FLEET SPECIFICATIONS -->
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 1.25rem 1.5rem;">
              <h4 style="font-size: 0.85rem; font-weight: 800; color: #0f172a; margin: 0 0 1rem 0; text-transform: uppercase; letter-spacing: 0.04em; display: flex; align-items: center; gap: 0.45rem;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"></circle><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="15" cy="5" r="1"></circle><path d="M12 17.5V14l-3-3 4-3 2 3h2"></path></svg>
                Motorcycle &amp; Fleet Specifications
              </h4>

              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1.25rem;">
                <div>
                  <div style="font-size: 0.72rem; color: #64748b; font-weight: 600; text-transform: uppercase; margin-bottom: 0.2rem;">Model &amp; Brand</div>
                  <div style="font-size: 0.95rem; font-weight: 800; color: #0f172a;">
                    ${escapeHtml(r.motorcycle_brand || "")} ${escapeHtml(r.motorcycle_model || "Motorcycle")}
                  </div>
                </div>

                <div>
                  <div style="font-size: 0.72rem; color: #64748b; font-weight: 600; text-transform: uppercase; margin-bottom: 0.2rem;">License Plate Number</div>
                  <div style="font-size: 0.95rem; font-weight: 800; font-family: monospace; color: #0284c7;">
                    ${escapeHtml(r.license_plate || "Not registered")}
                  </div>
                </div>

                <div>
                  <div style="font-size: 0.72rem; color: #64748b; font-weight: 600; text-transform: uppercase; margin-bottom: 0.2rem;">Color</div>
                  <div style="font-size: 0.92rem; font-weight: 600; color: #334155;">
                    ${escapeHtml(r.motorcycle_color || "Not specified")}
                  </div>
                </div>

                <div>
                  <div style="font-size: 0.72rem; color: #64748b; font-weight: 600; text-transform: uppercase; margin-bottom: 0.2rem;">BRTA Driving License</div>
                  <div style="font-size: 0.92rem; font-weight: 800; font-family: monospace; color: #0f172a;">
                    ${escapeHtml(r.driving_license_number || "Not on file")}
                  </div>
                </div>

                <div>
                  <div style="font-size: 0.72rem; color: #64748b; font-weight: 600; text-transform: uppercase; margin-bottom: 0.2rem;">License Expiry</div>
                  <div style="font-size: 0.92rem; font-weight: 600; color: #334155;">
                    ${escapeHtml(r.driving_license_expiry || "Not on file")}
                  </div>
                </div>

                <div>
                  <div style="font-size: 0.72rem; color: #64748b; font-weight: 600; text-transform: uppercase; margin-bottom: 0.2rem;">Submission Timestamp</div>
                  <div style="font-size: 0.88rem; font-weight: 600; color: #475569;">
                    ${escapeHtml(r.applied_at || "Recent")}
                  </div>
                </div>
              </div>
            </div>

          </div>

          <!-- ======================================================== -->
          <!-- MODAL FOOTER ACTIONS                                     -->
          <!-- ======================================================== -->
          <div style="flex-shrink: 0; padding: 1.15rem 2rem; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; background: #ffffff;">
            <button id="btn-inspect-close-footer" class="btn btn-outline btn-sm" style="font-weight: 600; padding: 0.45rem 1rem;">
              Close
            </button>

            <div style="display: flex; gap: 0.6rem;">
              ${
                isPending
                  ? `
                    <button id="btn-modal-reject" class="btn btn-outline btn-sm" style="color: #dc2626; border-color: #fca5a5; font-weight: 700; padding: 0.45rem 1rem;">
                      Reject Application
                    </button>
                    <button id="btn-modal-approve" class="btn btn-primary btn-sm" style="background: #16a34a; border-color: #16a34a; font-weight: 700; padding: 0.45rem 1.25rem;">
                      Approve &amp; Verify Rider
                    </button>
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
      openRejectionModal(r.id, r.full_name);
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

  // Initial load
  fetchAndRenderQueue();
}
