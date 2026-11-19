import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { UniAdminService } from "../../services/uniAdminService.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getUser } from "../../utils/auth.js";

/**
 * University Admin - Student Management Page
 */
export function renderUniAdminStudentsPage() {
  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "Daffodil International University";

  const content = `
    <!-- Top Action Toolbar -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.75rem;">
      <div>
        <h2 style="font-size: 1.25rem; font-weight: 800; color: var(--text-primary); margin: 0;">Student Management</h2>
        <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0.2rem 0 0 0;">Institutional student roster & enrollment verification for <strong>${uniName}</strong></p>
      </div>
      <div style="display: flex; gap: 0.5rem;">
        <button id="uni-students-refresh-btn" class="btn btn-outline btn-sm" style="display: inline-flex; align-items: center; gap: 0.35rem;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
          Refresh
        </button>
      </div>
    </div>

    <!-- Quick Metrics Bar -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.85rem; margin-bottom: 1.25rem;">
      <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 0.85rem 1rem;">
        <div style="font-size: 0.72rem; color: var(--text-muted); font-weight: 600;">TOTAL ENROLLED</div>
        <div style="font-size: 1.4rem; font-weight: 800; color: var(--text-primary);" id="student-kpi-total">--</div>
      </div>
      <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 0.85rem 1rem;">
        <div style="font-size: 0.72rem; color: var(--text-muted); font-weight: 600;">VERIFIED STUDENTS</div>
        <div style="font-size: 1.4rem; font-weight: 800; color: #10b981;" id="student-kpi-verified">--</div>
      </div>
      <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 0.85rem 1rem;">
        <div style="font-size: 0.72rem; color: var(--text-muted); font-weight: 600;">PENDING VERIFICATION</div>
        <div style="font-size: 1.4rem; font-weight: 800; color: #f59e0b;" id="student-kpi-pending">--</div>
      </div>
    </div>

    <!-- Search & Filter -->
    <div class="card" style="margin-bottom: 1.25rem; padding: 0.85rem 1.15rem; border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface);">
      <div style="display: flex; gap: 0.85rem; flex-wrap: wrap;">
        <input type="text" id="uni-students-search" class="form-input" placeholder="Search student by name, student ID, or institutional email..." style="flex: 1; min-width: 240px; font-size: 0.82rem; padding: 0.4rem 0.75rem;" />
        <select id="uni-students-filter-status" class="form-select" style="min-width: 140px; font-size: 0.82rem; padding: 0.4rem 0.75rem;">
          <option value="">All Students</option>
          <option value="active">Active Status</option>
          <option value="inactive">Suspended</option>
        </select>
      </div>
    </div>

    <!-- Student Table -->
    <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 0;">
      <div class="table-responsive">
        <table class="table admin-table" style="width: 100%; font-size: 0.82rem; margin: 0;">
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Student ID</th>
              <th>Campus Email</th>
              <th>Account Status</th>
              <th>Registered At</th>
              <th style="text-align: right;">Action</th>
            </tr>
          </thead>
          <tbody id="uni-students-table-body">
            <tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">Loading students...</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `;

  return renderUniAdminLayout("uni-students", content, "Student Management | University Admin");
}

export function initUniAdminStudentsEvents() {
  initUniAdminLayoutEvents();

  const tbody = document.getElementById("uni-students-table-body");
  const searchInput = document.getElementById("uni-students-search");
  const filterStatus = document.getElementById("uni-students-filter-status");
  const refreshBtn = document.getElementById("uni-students-refresh-btn");

  async function loadStudents() {
    if (!tbody) return;
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">Loading student roster...</td></tr>`;

    try {
      const params = { role: "student" };
      if (searchInput && searchInput.value) params.search = searchInput.value.trim();
      if (filterStatus && filterStatus.value) params.status = filterStatus.value;

      const res = await UniAdminService.getUsers(params);
      const items = res.items || [];

      // Update KPIs
      const kpiTotal = document.getElementById("student-kpi-total");
      const kpiVerified = document.getElementById("student-kpi-verified");
      const kpiPending = document.getElementById("student-kpi-pending");
      if (kpiTotal) kpiTotal.textContent = res.total || items.length;
      if (kpiVerified) kpiVerified.textContent = items.filter(s => s.is_active).length;
      if (kpiPending) kpiPending.textContent = items.filter(s => !s.is_active).length;

      if (items.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">No students found.</td></tr>`;
        return;
      }

      tbody.innerHTML = items.map(s => `
        <tr>
          <td>
            <div style="font-weight: 700; color: var(--text-primary);">${s.full_name || s.username}</div>
            <div style="font-size: 0.72rem; color: var(--text-muted);">${s.phone_number || 'No contact'}</div>
          </td>
          <td style="font-weight: 600; color: var(--text-secondary);">${s.student_id || 'Pending ID'}</td>
          <td style="color: var(--text-secondary);">${s.email}</td>
          <td>
            <span class="badge" style="background: ${s.is_active ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'}; color: ${s.is_active ? '#10b981' : '#ef4444'}; font-size: 0.72rem;">
              ${s.is_active ? 'Active' : 'Suspended'}
            </span>
          </td>
          <td style="font-size: 0.75rem; color: var(--text-muted);">${s.created_at ? new Date(s.created_at).toLocaleDateString() : 'N/A'}</td>
          <td style="text-align: right;">
            <button class="btn btn-outline btn-sm uni-student-toggle-btn" data-id="${s.id}" data-active="${s.is_active}" style="font-size: 0.68rem; padding: 0.15rem 0.45rem;">
              ${s.is_active ? 'Suspend' : 'Activate'}
            </button>
          </td>
        </tr>
      `).join("");

      tbody.querySelectorAll(".uni-student-toggle-btn").forEach(btn => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-id");
          const active = btn.getAttribute("data-active") === "true";
          try {
            await UniAdminService.updateUserStatus(id, !active);
            showAdminToast(`Student ${!active ? 'activated' : 'suspended'}!`, "success");
            loadStudents();
          } catch (err) {
            showAdminToast(err.message, "error");
          }
        });
      });

    } catch (err) {
      console.error(err);
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: #ef4444; padding: 1.5rem;">Failed to load students: ${err.message}</td></tr>`;
    }
  }

  if (searchInput) searchInput.addEventListener("input", debounce(loadStudents, 300));
  if (filterStatus) filterStatus.addEventListener("change", loadStudents);
  if (refreshBtn) refreshBtn.addEventListener("click", () => {
    loadStudents();
    showAdminToast("Refreshing student roster...", "info");
  });

  loadStudents();
}

function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
