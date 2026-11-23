import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { UniAdminService } from "../../services/uniAdminService.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getUser } from "../../utils/auth.js";

function getDocStreamUrl(url) {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) return url;
  const clean = url.startsWith("documents/") ? url.substring("documents/".length) : url;
  return `/api/v1/documents/${clean}`;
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
        <div style="font-size: 0.72rem; font-weight: 700; color: #b91c1c; text-transform: uppercase; letter-spacing: 0.04em;">Rejected Requests</div>
        <div id="metric-rejected-count" style="font-size: 1.6rem; font-weight: 800; color: #dc2626; margin-top: 0.25rem;">--</div>
        <div style="font-size: 0.72rem; color: #991b1b; margin-top: 0.15rem;">Declined with feedback</div>
      </div>
      <div class="card" style="padding: 1rem 1.25rem; border-radius: 0.75rem; border: 1px solid var(--border-color); background: var(--bg-surface);">
        <div style="font-size: 0.72rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.04em;">Total Applications</div>
        <div id="metric-total-count" style="font-size: 1.6rem; font-weight: 800; color: var(--text-primary); margin-top: 0.25rem;">--</div>
        <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 0.15rem;">All-time institutional records</div>
      </div>
    </div>

    <!-- Verification Filter Tabs & Search Bar -->
    <div class="card" style="padding: 1rem; border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); margin-bottom: 1.25rem;">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;">
        <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
          <button id="tab-pending" class="btn btn-sm btn-primary uni-tab-btn" data-status="pending" style="font-size: 0.78rem;">
            Pending Verification <span id="badge-tab-pending" style="margin-left: 0.35rem; font-weight: 700; opacity: 0.9;"></span>
          </button>
          <button id="tab-approved" class="btn btn-sm btn-outline uni-tab-btn" data-status="approved" style="font-size: 0.78rem;">
            Approved Riders <span id="badge-tab-approved" style="margin-left: 0.35rem; font-weight: 700; opacity: 0.9;"></span>
          </button>
          <button id="tab-rejected" class="btn btn-sm btn-outline uni-tab-btn" data-status="rejected" style="font-size: 0.78rem;">
            Rejected Requests <span id="badge-tab-rejected" style="margin-left: 0.35rem; font-weight: 700; opacity: 0.9;"></span>
          </button>
          <button id="tab-all" class="btn btn-sm btn-outline uni-tab-btn" data-status="all" style="font-size: 0.78rem;">
            Verification History (All)
          </button>
        </div>

        <div style="display: flex; gap: 0.5rem; align-items: center; flex: 1; max-width: 360px;">
          <div style="position: relative; width: 100%;">
            <input type="text" id="uni-verif-search" class="offer-input" placeholder="Search by name, student ID, license #..." style="padding-left: 2rem; font-size: 0.82rem; height: 36px; width: 100%;">
            <span style="position: absolute; left: 0.65rem; top: 50%; transform: translateY(-50%); color: var(--text-muted); display: flex;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Verification Table Card -->
    <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 0; overflow: hidden;">
      <div class="table-responsive">
        <table class="table admin-table" style="width: 100%; font-size: 0.82rem; margin: 0;">
          <thead>
            <tr>
              <th>Applicant Student</th>
              <th>BRTA License &amp; Expiry</th>
              <th>Motorcycle Specifications</th>
              <th>Applied Date</th>
              <th>Status</th>
              <th>Decision Audit</th>
              <th style="text-align: right;">Institutional Action</th>
            </tr>
          </thead>
          <tbody id="uni-verif-table-body">
            <tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 2rem;">Loading verification records...</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modals Container -->
    <div id="uni-verif-modal-container"></div>
  `;

  return renderUniAdminLayout("uni-verification", content, "Verification Center | University Admin");
}

export function initUniAdminVerificationEvents() {
  initUniAdminLayoutEvents();

  const tbody = document.getElementById("uni-verif-table-body");
  const refreshBtn = document.getElementById("uni-verif-refresh-btn");
  const searchInput = document.getElementById("uni-verif-search");
  const modalContainer = document.getElementById("uni-verif-modal-container");

  let currentTab = "pending";
  let cachedRiders = [];
  let currentSearch = "";

  async function fetchAndRenderQueue() {
    if (!tbody) return;
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 2.5rem;">Loading university verification queue...</td></tr>`;

    try {
      // Fetch all riders belonging strictly to this university
      const res = await UniAdminService.getRiders({ status: "all" });
      cachedRiders = Array.isArray(res) ? res : (res.items || []);

      updateMetrics();
      renderFilteredTable();
    } catch (err) {
      console.error("Verification queue fetch error:", err);
      if (tbody) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" style="text-align: center; color: #ef4444; padding: 2rem;">
              Failed to load verification applications: ${err.message}
            </td>
          </tr>
        `;
      }
    }
  }

  function updateMetrics() {
    const pending = cachedRiders.filter(r => r.rider_verification_status === "pending").length;
    const approved = cachedRiders.filter(r => r.rider_verification_status === "approved").length;
    const rejected = cachedRiders.filter(r => r.rider_verification_status === "rejected").length;
    const total = cachedRiders.length;

    const elP = document.getElementById("metric-pending-count");
    const elA = document.getElementById("metric-approved-count");
    const elR = document.getElementById("metric-rejected-count");
    const elT = document.getElementById("metric-total-count");

    if (elP) elP.textContent = pending;
    if (elA) elA.textContent = approved;
    if (elR) elR.textContent = rejected;
    if (elT) elT.textContent = total;

    const bP = document.getElementById("badge-tab-pending");
    const bA = document.getElementById("badge-tab-approved");
    const bR = document.getElementById("badge-tab-rejected");
    if (bP) bP.textContent = `(${pending})`;
    if (bA) bA.textContent = `(${approved})`;
    if (bR) bR.textContent = `(${rejected})`;
  }

  function renderFilteredTable() {
    if (!tbody) return;

    let list = cachedRiders;

    // Filter by tab status
    if (currentTab !== "all") {
      list = list.filter(r => r.rider_verification_status === currentTab);
    }

    // Filter by search query
    if (currentSearch.trim()) {
      const q = currentSearch.trim().toLowerCase();
      list = list.filter(r =>
        (r.full_name && r.full_name.toLowerCase().includes(q)) ||
        (r.email && r.email.toLowerCase().includes(q)) ||
        (r.student_id && r.student_id.toLowerCase().includes(q)) ||
        (r.driving_license_number && r.driving_license_number.toLowerCase().includes(q)) ||
        (r.license_plate && r.license_plate.toLowerCase().includes(q)) ||
        (r.phone && r.phone.toLowerCase().includes(q))
      );
    }

    if (list.length === 0) {
      const label = currentTab === "pending" ? "pending verification requests" : currentTab === "approved" ? "approved riders" : currentTab === "rejected" ? "rejected requests" : "verification records";
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 3rem 1rem;">
            <div style="font-weight: 700; font-size: 0.95rem; color: var(--text-primary);">No ${label} found</div>
            <div style="font-size: 0.8rem; margin-top: 0.25rem;">All matching verification records will appear here.</div>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = list.map(r => {
      const isPending = r.rider_verification_status === "pending";
      const isApproved = r.rider_verification_status === "approved";
      const isRejected = r.rider_verification_status === "rejected";

      let statusBadge = `
        <span style="display: inline-flex; align-items: center; gap: 0.35rem; font-size: 0.75rem; font-weight: 700; color: #475569;">
          <span style="width: 7px; height: 7px; border-radius: 9999px; background: #94a3b8;"></span>
          Unverified
        </span>
      `;

      if (isPending) {
        statusBadge = `
          <span style="display: inline-flex; align-items: center; gap: 0.35rem; font-size: 0.75rem; font-weight: 700; color: #d97706;">
            <span style="width: 7px; height: 7px; border-radius: 9999px; background: #f59e0b;"></span>
            Pending Review
          </span>
        `;
      } else if (isApproved) {
        statusBadge = `
          <span style="display: inline-flex; align-items: center; gap: 0.35rem; font-size: 0.75rem; font-weight: 700; color: #16a34a;">
            <span style="width: 7px; height: 7px; border-radius: 9999px; background: #22c55e;"></span>
            Verified Rider
          </span>
        `;
      } else if (isRejected) {
        statusBadge = `
          <span style="display: inline-flex; align-items: center; gap: 0.35rem; font-size: 0.75rem; font-weight: 700; color: #dc2626;">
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
          <div style="font-size: 0.7rem; color: var(--text-muted);">${r.reviewed_by_name ? `By ${r.reviewed_by_name}` : "By University Admin"}</div>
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
          <td>
            <div style="font-weight: 700; color: var(--text-primary);">${r.full_name || "Applicant"}</div>
            <div style="font-size: 0.74rem; color: var(--text-muted);">${r.email}</div>
            <div style="font-size: 0.72rem; color: var(--color-primary); font-family: monospace; margin-top: 0.1rem;">
              ID: ${r.student_id || "N/A"} ${r.department ? `&bull; ${r.department}` : ""}
            </div>
          </td>
          <td>
            <div style="font-family: monospace; font-weight: 700; color: var(--text-primary); font-size: 0.8rem;">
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
          <td style="text-align: right;">
            <div style="display: inline-flex; gap: 0.35rem; align-items: center;">
              <button class="btn btn-outline btn-sm btn-inspect-rider" data-id="${r.id}" style="font-size: 0.72rem; padding: 0.25rem 0.55rem;">
                Review Details
              </button>
              ${
                isPending
                  ? `
                    <button class="btn btn-primary btn-sm btn-action-approve" data-id="${r.id}" data-name="${r.full_name}" style="font-size: 0.72rem; padding: 0.25rem 0.55rem; background: #16a34a; border-color: #16a34a;">
                      Approve
                    </button>
                    <button class="btn btn-outline btn-sm btn-action-reject" data-id="${r.id}" data-name="${r.full_name}" style="font-size: 0.72rem; padding: 0.25rem 0.55rem; color: #dc2626; border-color: #fca5a5;">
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
    if (!confirm(`Are you sure you want to approve and verify ${name} as an authorized campus rider?`)) {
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
      <div class="admin-modal-overlay" style="z-index: 1250; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); display: flex; align-items: center; justify-content: center; padding: 1rem;">
        <div class="card" style="width: 100%; max-width: 480px; padding: 1.5rem; border-radius: 0.85rem; background: var(--bg-surface); box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
            <div>
              <h3 style="font-size: 1.15rem; font-weight: 800; color: #dc2626; margin: 0;">Reject Rider Application</h3>
              <p style="font-size: 0.8rem; color: var(--text-muted); margin: 0.25rem 0 0 0;">Student: <strong>${name}</strong></p>
            </div>
            <button id="btn-close-reject-modal" style="background: none; border: none; font-size: 1.4rem; color: var(--text-muted); cursor: pointer;">&times;</button>
          </div>

          <p style="font-size: 0.82rem; color: var(--text-secondary); line-height: 1.45; margin-bottom: 1rem;">
            Please select or specify the reason for rejection. This feedback will be recorded in the audit trail and displayed to the student.
          </p>

          <div style="display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 1rem;">
            <div style="font-size: 0.75rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Quick Preset Reasons</div>
            <div style="display: flex; flex-wrap: wrap; gap: 0.35rem;">
              <button type="button" class="btn btn-outline btn-sm reject-preset-chip" style="font-size: 0.72rem; padding: 0.2rem 0.5rem;">BRTA License Photo Unreadable</button>
              <button type="button" class="btn btn-outline btn-sm reject-preset-chip" style="font-size: 0.72rem; padding: 0.2rem 0.5rem;">Driving License Expired</button>
              <button type="button" class="btn btn-outline btn-sm reject-preset-chip" style="font-size: 0.72rem; padding: 0.2rem 0.5rem;">Student ID Credential Mismatch</button>
              <button type="button" class="btn btn-outline btn-sm reject-preset-chip" style="font-size: 0.72rem; padding: 0.2rem 0.5rem;">Motorcycle Blue Book Invalid</button>
            </div>
          </div>

          <div style="margin-bottom: 1.25rem;">
            <label style="font-size: 0.78rem; font-weight: 700; color: var(--text-primary); display: block; margin-bottom: 0.35rem;">Detailed Rejection Reason *</label>
            <textarea id="rejection-reason-input" class="offer-input" rows="3" placeholder="Enter explicit reason for rejection..." style="width: 100%; font-size: 0.82rem; resize: vertical;"></textarea>
            <div id="rejection-error-msg" style="color: #dc2626; font-size: 0.72rem; margin-top: 0.25rem; display: none;">Reason must be at least 3 characters.</div>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 0.5rem;">
            <button id="btn-cancel-reject" class="btn btn-outline btn-sm">Cancel</button>
            <button id="btn-confirm-reject" class="btn btn-primary btn-sm" style="background: #dc2626; border-color: #dc2626;">Confirm Rejection</button>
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

  // Detailed Applicant Document Modal
  function openApplicantDetailModal(r) {
    if (!modalContainer) return;

    const isPending = r.rider_verification_status === "pending";
    const isApproved = r.rider_verification_status === "approved";
    const isRejected = r.rider_verification_status === "rejected";

    const frontStream = getDocStreamUrl(r.license_front_url);
    const backStream = getDocStreamUrl(r.license_back_url);
    const idStream = getDocStreamUrl(r.student_id_card_url);
    const bikeDocStream = getDocStreamUrl(r.registration_document_url);

    const renderDocCard = (label, streamUrl) => {
      if (!streamUrl) {
        return `
          <div style="background: var(--bg-subtle, #f8fafc); border: 1px dashed var(--border-color); border-radius: 0.5rem; padding: 1.25rem; text-align: center;">
            <div style="font-size: 0.75rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">${label}</div>
            <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 0.5rem;">Document not provided</div>
          </div>
        `;
      }
      return `
        <div style="background: var(--bg-subtle, #f8fafc); border: 1px solid var(--border-color); border-radius: 0.5rem; padding: 0.75rem; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="font-size: 0.75rem; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; margin-bottom: 0.5rem;">${label}</div>
            <div style="height: 130px; background: #000; border-radius: 0.35rem; overflow: hidden; display: flex; align-items: center; justify-content: center; position: relative;">
              <img src="${streamUrl}" alt="${label}" style="width: 100%; height: 100%; object-fit: contain;" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';" />
              <div style="display: none; color: #fff; font-size: 0.75rem; padding: 0.5rem; text-align: center;">Document PDF/File</div>
            </div>
          </div>
          <div style="margin-top: 0.5rem; text-align: center;">
            <a href="${streamUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm" style="font-size: 0.72rem; padding: 0.2rem 0.5rem; width: 100%; display: block;">
              View Full Document &rarr;
            </a>
          </div>
        </div>
      `;
    };

    modalContainer.innerHTML = `
      <div class="admin-modal-overlay" style="z-index: 1200; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); display: flex; align-items: center; justify-content: center; padding: 1.5rem;">
        <div class="card" style="width: 100%; max-width: 820px; max-height: 90vh; overflow-y: auto; padding: 0; border-radius: 0.85rem; background: var(--bg-surface);">
          
          <!-- Modal Header -->
          <div style="padding: 1.25rem 1.75rem; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; background: var(--bg-surface); position: sticky; top: 0; z-index: 10;">
            <div>
              <div style="display: flex; align-items: center; gap: 0.5rem;">
                <h3 style="font-size: 1.2rem; font-weight: 800; margin: 0; color: var(--text-primary);">${r.full_name}</h3>
                <span style="font-size: 0.72rem; font-weight: 700; padding: 0.15rem 0.5rem; border-radius: 9999px; text-transform: uppercase; background: ${isApproved ? '#dcfce7' : isPending ? '#fef3c7' : '#fee2e2'}; color: ${isApproved ? '#15803d' : isPending ? '#b45309' : '#b91c1c'};">
                  ${r.rider_verification_status}
                </span>
              </div>
              <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 0.2rem;">
                ${r.email} &bull; Student ID: ${r.student_id || "N/A"} &bull; ${r.department || "Campus Student"}
              </div>
            </div>
            <button id="btn-close-inspect-modal" style="background: none; border: none; font-size: 1.5rem; color: var(--text-muted); cursor: pointer;">&times;</button>
          </div>

          <!-- Modal Body -->
          <div style="padding: 1.5rem; display: flex; flex-direction: column; gap: 1.25rem;">
            
            <!-- Audit Banner if decided -->
            ${
              isApproved
                ? `
                  <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 0.5rem; padding: 0.85rem 1rem;">
                    <div style="font-size: 0.8rem; font-weight: 700; color: #15803d;">Verified Campus Rider</div>
                    <div style="font-size: 0.75rem; color: #166534; margin-top: 0.15rem;">
                      Approved by <strong>${r.reviewed_by_name || "University Admin"}</strong> (${r.reviewed_by_email || ""}) on <strong>${r.decision_date || "N/A"}</strong>.
                    </div>
                  </div>
                `
                : isRejected
                ? `
                  <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 0.5rem; padding: 0.85rem 1rem;">
                    <div style="font-size: 0.8rem; font-weight: 700; color: #b91c1c;">Application Rejected</div>
                    <div style="font-size: 0.75rem; color: #991b1b; margin-top: 0.15rem;">
                      Reviewed by <strong>${r.reviewed_by_name || "University Admin"}</strong> on <strong>${r.decision_date || "N/A"}</strong>.
                    </div>
                    <div style="font-size: 0.75rem; color: #dc2626; margin-top: 0.35rem; font-weight: 600;">
                      Rejection Reason: ${r.rider_rejection_reason || "Document mismatch"}
                    </div>
                  </div>
                `
                : ""
            }

            <!-- Credentials Strip -->
            <div style="background: var(--bg-subtle, #f8fafc); border: 1px solid var(--border-color); border-radius: 0.65rem; padding: 1rem;">
              <div style="font-size: 0.75rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 0.65rem;">BRTA Driving License Credentials</div>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.75rem;">
                <div>
                  <div style="font-size: 0.7rem; color: var(--text-muted);">License Number</div>
                  <div style="font-size: 0.95rem; font-weight: 800; font-family: monospace; color: var(--text-primary);">${r.driving_license_number || "Not on file"}</div>
                </div>
                <div>
                  <div style="font-size: 0.7rem; color: var(--text-muted);">License Expiration</div>
                  <div style="font-size: 0.95rem; font-weight: 800; color: var(--text-primary);">${r.driving_license_expiry || "Not on file"}</div>
                </div>
                <div>
                  <div style="font-size: 0.7rem; color: var(--text-muted);">Submission Timestamp</div>
                  <div style="font-size: 0.85rem; font-weight: 600; color: var(--text-secondary);">${r.applied_at || "Recent"}</div>
                </div>
              </div>
            </div>

            <!-- Documents Review Section -->
            <div>
              <div style="font-size: 0.78rem; font-weight: 700; color: var(--text-primary); margin-bottom: 0.65rem; text-transform: uppercase;">Submitted Verification Documents</div>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.75rem;">
                ${renderDocCard("License Front", frontStream)}
                ${renderDocCard("License Back", backStream)}
                ${renderDocCard("Student ID Card", idStream)}
                ${renderDocCard("Motorcycle Blue Book", bikeDocStream)}
              </div>
            </div>

            <!-- Motorcycle Details -->
            <div style="background: var(--bg-subtle, #f8fafc); border: 1px solid var(--border-color); border-radius: 0.65rem; padding: 1rem;">
              <div style="font-size: 0.75rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 0.65rem;">Motorcycle &amp; Fleet Specifications</div>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 0.75rem;">
                <div>
                  <div style="font-size: 0.7rem; color: var(--text-muted);">Model</div>
                  <div style="font-size: 0.88rem; font-weight: 700; color: var(--text-primary);">${r.motorcycle_brand || ""} ${r.motorcycle_model || "Motorcycle"}</div>
                </div>
                <div>
                  <div style="font-size: 0.7rem; color: var(--text-muted);">License Plate</div>
                  <div style="font-size: 0.88rem; font-weight: 700; font-family: monospace; color: var(--text-primary);">${r.license_plate || "N/A"}</div>
                </div>
                <div>
                  <div style="font-size: 0.7rem; color: var(--text-muted);">Color</div>
                  <div style="font-size: 0.88rem; font-weight: 600; color: var(--text-secondary);">${r.motorcycle_color || "Not specified"}</div>
                </div>
              </div>
            </div>

          </div>

          <!-- Modal Footer Actions -->
          <div style="padding: 1rem 1.75rem; border-top: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; background: var(--bg-surface); position: sticky; bottom: 0;">
            <button id="btn-inspect-close-footer" class="btn btn-outline btn-sm">Close</button>
            <div style="display: flex; gap: 0.5rem;">
              ${
                isPending
                  ? `
                    <button id="btn-modal-reject" class="btn btn-outline btn-sm" style="color: #dc2626; border-color: #fca5a5;">
                      Reject Application
                    </button>
                    <button id="btn-modal-approve" class="btn btn-primary btn-sm" style="background: #16a34a; border-color: #16a34a; font-weight: 700;">
                      Approve &amp; Verify Rider
                    </button>
                  `
                  : ""
              }
            </div>
          </div>

        </div>
      </div>
    `;

    const closeInspect = () => { modalContainer.innerHTML = ""; };
    document.getElementById("btn-close-inspect-modal")?.addEventListener("click", closeInspect);
    document.getElementById("btn-inspect-close-footer")?.addEventListener("click", closeInspect);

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

  // Initial load
  fetchAndRenderQueue();
}
