import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { UniAdminService } from "../../services/uniAdminService.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getUser } from "../../utils/auth.js";

/**
 * University Admin - Rider Management Page
 */
export function renderUniAdminRidersPage() {
  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "Daffodil International University";

  const content = `
    <!-- Top Action Toolbar -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.75rem;">
      <div>
        <h2 style="font-size: 1.25rem; font-weight: 800; color: var(--text-primary); margin: 0;">Campus Rider Management</h2>
        <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0.2rem 0 0 0;">Motorcycle riders, driving licenses & safety verification for <strong>${uniName}</strong></p>
      </div>
      <div style="display: flex; gap: 0.5rem;">
        <button id="uni-riders-refresh-btn" class="btn btn-outline btn-sm" style="display: inline-flex; align-items: center; gap: 0.35rem;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
          Refresh Roster
        </button>
      </div>
    </div>

    <!-- Search & Filter Bar -->
    <div class="card" style="margin-bottom: 1.25rem; padding: 0.85rem 1.15rem; border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface);">
      <div style="display: flex; gap: 0.85rem; flex-wrap: wrap;">
        <input type="text" id="uni-riders-search" class="form-input" placeholder="Search rider by name, license number, or phone..." style="flex: 1; min-width: 240px; font-size: 0.82rem; padding: 0.4rem 0.75rem;" />
        <select id="uni-riders-filter-status" class="form-select" style="min-width: 150px; font-size: 0.82rem; padding: 0.4rem 0.75rem;">
          <option value="">All Verification Status</option>
          <option value="approved">Approved & Verified</option>
          <option value="pending">Pending Review</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
    </div>

    <!-- Riders Table -->
    <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 0;">
      <div class="table-responsive">
        <table class="table admin-table" style="width: 100%; font-size: 0.82rem; margin: 0;">
          <thead>
            <tr>
              <th>Rider Profile</th>
              <th>Vehicle Specification</th>
              <th>BRTA License No</th>
              <th>Verification Status</th>
              <th>Trips Completed</th>
              <th style="text-align: right;">Institutional Action</th>
            </tr>
          </thead>
          <tbody id="uni-riders-table-body">
            <tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">Loading campus riders...</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Reject Reason Modal -->
    <div id="uni-reject-rider-modal" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 9999; align-items: center; justify-content: center;">
      <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); width: 95%; max-width: 450px; padding: 1.5rem;">
        <h3 style="font-size: 1.05rem; font-weight: 700; margin-top: 0; color: #ef4444; margin-bottom: 0.5rem;">Reject Rider Verification</h3>
        <p style="font-size: 0.78rem; color: var(--text-muted); margin-bottom: 1rem;">State the institutional reason for rejecting this rider application.</p>
        <textarea id="uni-reject-reason-input" class="form-input" rows="3" placeholder="e.g. Expired driving license, mismatched student ID, etc." style="width: 100%; font-size: 0.82rem; margin-bottom: 1rem;"></textarea>
        <div style="display: flex; justify-content: flex-end; gap: 0.5rem;">
          <button id="uni-reject-cancel-btn" class="btn btn-outline btn-sm">Cancel</button>
          <button id="uni-reject-confirm-btn" class="btn btn-sm" style="background: #ef4444; color: white;">Confirm Rejection</button>
        </div>
      </div>
    </div>
  `;

  return renderUniAdminLayout("uni-riders", content, "Rider Management | University Admin");
}

export function initUniAdminRidersEvents() {
  initUniAdminLayoutEvents();

  const tbody = document.getElementById("uni-riders-table-body");
  const searchInput = document.getElementById("uni-riders-search");
  const filterStatus = document.getElementById("uni-riders-filter-status");
  const refreshBtn = document.getElementById("uni-riders-refresh-btn");
  const rejectModal = document.getElementById("uni-reject-rider-modal");
  const rejectReasonInput = document.getElementById("uni-reject-reason-input");
  const rejectConfirmBtn = document.getElementById("uni-reject-confirm-btn");
  const rejectCancelBtn = document.getElementById("uni-reject-cancel-btn");

  let activeRejectUserId = null;

  async function loadRiders() {
    if (!tbody) return;
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">Loading campus riders...</td></tr>`;

    try {
      const params = {};
      if (searchInput && searchInput.value) params.search = searchInput.value.trim();
      if (filterStatus && filterStatus.value) params.status = filterStatus.value;

      const res = await UniAdminService.getRiders(params);
      const riders = res.items || [];

      if (riders.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">No riders found for current filter.</td></tr>`;
        return;
      }

      tbody.innerHTML = riders.map(r => `
        <tr>
          <td>
            <div style="font-weight: 700; color: var(--text-primary);">${r.full_name || r.username}</div>
            <div style="font-size: 0.72rem; color: var(--text-muted);">${r.email} • ${r.phone_number || 'No phone'}</div>
          </td>
          <td>
            <div style="font-weight: 600; color: var(--text-secondary);">${r.motorcycle_model || 'No registered bike'}</div>
            <div style="font-size: 0.72rem; color: var(--text-muted);">${r.license_plate || 'No plate'}</div>
          </td>
          <td style="font-family: monospace; font-size: 0.78rem; color: var(--text-secondary);">${r.license_number || 'N/A'}</td>
          <td>
            <span class="badge" style="background: ${r.rider_status === 'approved' ? 'rgba(16, 185, 129, 0.1)' : r.rider_status === 'rejected' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)'}; color: ${r.rider_status === 'approved' ? '#10b981' : r.rider_status === 'rejected' ? '#ef4444' : '#d97706'}; font-size: 0.72rem;">
              ${r.rider_status || 'Pending'}
            </span>
          </td>
          <td style="font-weight: 700; color: var(--color-primary);">${r.total_rides || 0}</td>
          <td style="text-align: right;">
            <div style="display: inline-flex; gap: 0.35rem;">
              ${r.rider_status !== 'approved' ? `
                <button class="btn btn-primary btn-sm uni-rider-verify-btn" data-id="${r.id}" style="font-size: 0.68rem; padding: 0.15rem 0.45rem;">Approve</button>
                <button class="btn btn-outline btn-sm uni-rider-reject-btn" data-id="${r.id}" style="font-size: 0.68rem; padding: 0.15rem 0.45rem; border-color: #ef4444; color: #ef4444;">Reject</button>
              ` : `
                <button class="btn btn-outline btn-sm uni-rider-reject-btn" data-id="${r.id}" style="font-size: 0.68rem; padding: 0.15rem 0.45rem; border-color: #ef4444; color: #ef4444;">Suspend Rider</button>
              `}
            </div>
          </td>
        </tr>
      `).join("");

      tbody.querySelectorAll(".uni-rider-verify-btn").forEach(btn => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-id");
          try {
            await UniAdminService.verifyRider(id);
            showAdminToast("Rider verified and authorized to offer rides!", "success");
            loadRiders();
          } catch (err) {
            showAdminToast(err.message, "error");
          }
        });
      });

      tbody.querySelectorAll(".uni-rider-reject-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          activeRejectUserId = btn.getAttribute("data-id");
          if (rejectReasonInput) rejectReasonInput.value = "";
          if (rejectModal) rejectModal.style.display = "flex";
        });
      });

    } catch (err) {
      console.error(err);
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: #ef4444; padding: 1.5rem;">Failed to load riders: ${err.message}</td></tr>`;
    }
  }

  if (rejectCancelBtn && rejectModal) {
    rejectCancelBtn.addEventListener("click", () => {
      rejectModal.style.display = "none";
      activeRejectUserId = null;
    });
  }

  if (rejectConfirmBtn && rejectModal) {
    rejectConfirmBtn.addEventListener("click", async () => {
      if (!activeRejectUserId) return;
      const reason = rejectReasonInput ? rejectReasonInput.value.trim() : "Documentation issue";
      try {
        await UniAdminService.rejectRider(activeRejectUserId, reason);
        showAdminToast("Rider rejected/suspended.", "info");
        rejectModal.style.display = "none";
        activeRejectUserId = null;
        loadRiders();
      } catch (err) {
        showAdminToast(err.message, "error");
      }
    });
  }

  if (searchInput) searchInput.addEventListener("input", debounce(loadRiders, 300));
  if (filterStatus) filterStatus.addEventListener("change", loadRiders);
  if (refreshBtn) refreshBtn.addEventListener("click", () => {
    loadRiders();
    showAdminToast("Refreshing campus riders...", "info");
  });

  loadRiders();
}

function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
