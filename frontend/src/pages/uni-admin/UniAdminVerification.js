import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { UniAdminService } from "../../services/uniAdminService.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getUser } from "../../utils/auth.js";

/**
 * University Admin - Verification Center Page
 */
export function renderUniAdminVerificationPage() {
  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "Daffodil International University";

  const content = `
    <!-- Top Action Toolbar -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.75rem;">
      <div>
        <h2 style="font-size: 1.25rem; font-weight: 800; color: var(--text-primary); margin: 0;">Institutional Verification Center</h2>
        <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0.2rem 0 0 0;">Student identity, BRTA driving licenses & motorcycle safety queues for <strong>${uniName}</strong></p>
      </div>
      <div style="display: flex; gap: 0.5rem;">
        <button id="uni-verif-refresh-btn" class="btn btn-outline btn-sm" style="display: inline-flex; align-items: center; gap: 0.35rem;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
          Refresh Queue
        </button>
      </div>
    </div>

    <!-- Verification Queue Tabs -->
    <div style="display: flex; gap: 0.5rem; margin-bottom: 1.25rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem;">
      <button id="tab-riders" class="btn btn-primary btn-sm" style="font-size: 0.78rem;">Rider Driving Licenses</button>
      <button id="tab-students" class="btn btn-outline btn-sm" style="font-size: 0.78rem;">Student IDs</button>
    </div>

    <!-- Verification Table Card -->
    <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 0;">
      <div class="table-responsive">
        <table class="table admin-table" style="width: 100%; font-size: 0.82rem; margin: 0;">
          <thead>
            <tr>
              <th>Applicant</th>
              <th>Document Details</th>
              <th>Submission Date</th>
              <th>Status</th>
              <th style="text-align: right;">Action</th>
            </tr>
          </thead>
          <tbody id="uni-verif-table-body">
            <tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">Loading verification items...</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `;

  return renderUniAdminLayout("uni-verification", content, "Verification Center | University Admin");
}

export function initUniAdminVerificationEvents() {
  initUniAdminLayoutEvents();

  const tbody = document.getElementById("uni-verif-table-body");
  const refreshBtn = document.getElementById("uni-verif-refresh-btn");
  const tabRiders = document.getElementById("tab-riders");
  const tabStudents = document.getElementById("tab-students");

  let activeTab = "riders";

  async function loadQueue() {
    if (!tbody) return;
    tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">Loading pending verifications...</td></tr>`;

    try {
      if (activeTab === "riders") {
        const res = await UniAdminService.getRiders({ status: "pending" });
        const items = res.items || [];
        if (items.length === 0) {
          tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: #10b981; font-weight: 600; padding: 1.5rem;">✓ All rider applications verified! Queue is clean.</td></tr>`;
          return;
        }

        tbody.innerHTML = items.map(r => `
          <tr>
            <td>
              <div style="font-weight: 700; color: var(--text-primary);">${r.full_name || r.username}</div>
              <div style="font-size: 0.72rem; color: var(--text-muted);">${r.email}</div>
            </td>
            <td>
              <div style="font-weight: 600; color: var(--text-secondary);">${r.motorcycle_model || 'Motorcycle'} (${r.license_plate || 'Plate Pending'})</div>
              <div style="font-size: 0.72rem; font-family: monospace; color: var(--color-primary);">BRTA: ${r.license_number || 'N/A'}</div>
            </td>
            <td style="font-size: 0.75rem; color: var(--text-muted);">${r.created_at ? new Date(r.created_at).toLocaleDateString() : 'Recent'}</td>
            <td>
              <span class="badge" style="background: rgba(245, 158, 11, 0.1); color: #d97706; font-size: 0.7rem;">Pending Review</span>
            </td>
            <td style="text-align: right;">
              <div style="display: inline-flex; gap: 0.35rem;">
                <button class="btn btn-primary btn-sm uni-verif-approve" data-id="${r.id}" style="font-size: 0.68rem; padding: 0.15rem 0.45rem;">Approve</button>
                <button class="btn btn-outline btn-sm uni-verif-reject" data-id="${r.id}" style="font-size: 0.68rem; padding: 0.15rem 0.45rem; border-color: #ef4444; color: #ef4444;">Reject</button>
              </div>
            </td>
          </tr>
        `).join("");

        tbody.querySelectorAll(".uni-verif-approve").forEach(b => {
          b.addEventListener("click", async () => {
            const id = b.getAttribute("data-id");
            try {
              await UniAdminService.verifyRider(id);
              showAdminToast("Rider approved and verified!", "success");
              loadQueue();
            } catch (err) {
              showAdminToast(err.message, "error");
            }
          });
        });

        tbody.querySelectorAll(".uni-verif-reject").forEach(b => {
          b.addEventListener("click", async () => {
            const id = b.getAttribute("data-id");
            try {
              await UniAdminService.rejectRider(id, "Document mismatch");
              showAdminToast("Rider application rejected.", "info");
              loadQueue();
            } catch (err) {
              showAdminToast(err.message, "error");
            }
          });
        });

      } else {
        const res = await UniAdminService.getUsers({ role: "student", status: "inactive" });
        const items = res.items || [];
        if (items.length === 0) {
          tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: #10b981; font-weight: 600; padding: 1.5rem;">✓ No pending student ID approvals.</td></tr>`;
          return;
        }

        tbody.innerHTML = items.map(s => `
          <tr>
            <td>
              <div style="font-weight: 700; color: var(--text-primary);">${s.full_name || s.username}</div>
              <div style="font-size: 0.72rem; color: var(--text-muted);">${s.email}</div>
            </td>
            <td>
              <div style="font-weight: 600; color: var(--text-secondary);">Student ID: ${s.student_id || 'Not set'}</div>
              <div style="font-size: 0.72rem; color: var(--text-muted);">Phone: ${s.phone_number || 'N/A'}</div>
            </td>
            <td style="font-size: 0.75rem; color: var(--text-muted);">${s.created_at ? new Date(s.created_at).toLocaleDateString() : 'Recent'}</td>
            <td><span class="badge" style="background: rgba(245, 158, 11, 0.1); color: #d97706; font-size: 0.7rem;">Needs Verification</span></td>
            <td style="text-align: right;">
              <button class="btn btn-primary btn-sm uni-verif-student-approve" data-id="${s.id}" style="font-size: 0.68rem; padding: 0.15rem 0.45rem;">Verify Student</button>
            </td>
          </tr>
        `).join("");

        tbody.querySelectorAll(".uni-verif-student-approve").forEach(b => {
          b.addEventListener("click", async () => {
            const id = b.getAttribute("data-id");
            try {
              await UniAdminService.updateUserStatus(id, true);
              showAdminToast("Student ID verified and activated!", "success");
              loadQueue();
            } catch (err) {
              showAdminToast(err.message, "error");
            }
          });
        });
      }
    } catch (err) {
      console.error(err);
      tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: #ef4444; padding: 1.5rem;">Failed to load queue: ${err.message}</td></tr>`;
    }
  }

  if (tabRiders) {
    tabRiders.addEventListener("click", () => {
      activeTab = "riders";
      tabRiders.className = "btn btn-primary btn-sm";
      if (tabStudents) tabStudents.className = "btn btn-outline btn-sm";
      loadQueue();
    });
  }

  if (tabStudents) {
    tabStudents.addEventListener("click", () => {
      activeTab = "students";
      tabStudents.className = "btn btn-primary btn-sm";
      if (tabRiders) tabRiders.className = "btn btn-outline btn-sm";
      loadQueue();
    });
  }

  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      loadQueue();
      showAdminToast("Refreshing queue...", "info");
    });
  }

  loadQueue();
}
