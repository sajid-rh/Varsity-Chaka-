import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { UniAdminService } from "../../services/uniAdminService.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getUser } from "../../utils/auth.js";

/**
 * University Admin - Passenger Management Page
 */
export function renderUniAdminPassengersPage() {
  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "Daffodil International University";

  const content = `
    <!-- Top Action Toolbar -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.75rem;">
      <div>
        <h2 style="font-size: 1.25rem; font-weight: 800; color: var(--text-primary); margin: 0;">Passenger Management</h2>
        <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0.2rem 0 0 0;">Student commuters, booking activity & feedback for <strong>${uniName}</strong></p>
      </div>
      <div style="display: flex; gap: 0.5rem;">
        <button id="uni-pass-refresh-btn" class="btn btn-outline btn-sm" style="display: inline-flex; align-items: center; gap: 0.35rem;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
          Refresh Roster
        </button>
      </div>
    </div>

    <!-- Search & Filter -->
    <div class="card" style="margin-bottom: 1.25rem; padding: 0.85rem 1.15rem; border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface);">
      <div style="display: flex; gap: 0.85rem; flex-wrap: wrap;">
        <input type="text" id="uni-pass-search" class="form-input" placeholder="Search passenger by name, email, or student ID..." style="flex: 1; min-width: 240px; font-size: 0.82rem; padding: 0.4rem 0.75rem;" />
      </div>
    </div>

    <!-- Passengers Table -->
    <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 0;">
      <div class="table-responsive">
        <table class="table admin-table" style="width: 100%; font-size: 0.82rem; margin: 0;">
          <thead>
            <tr>
              <th>Passenger Student</th>
              <th>Student ID</th>
              <th>Institutional Contact</th>
              <th>Account Status</th>
              <th>Enrolled Date</th>
              <th style="text-align: right;">Action</th>
            </tr>
          </thead>
          <tbody id="uni-pass-table-body">
            <tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">Loading passengers...</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `;

  return renderUniAdminLayout("uni-passengers", content, "Passenger Management | University Admin");
}

export function initUniAdminPassengersEvents() {
  initUniAdminLayoutEvents();

  const tbody = document.getElementById("uni-pass-table-body");
  const searchInput = document.getElementById("uni-pass-search");
  const refreshBtn = document.getElementById("uni-pass-refresh-btn");

  async function loadPassengers() {
    if (!tbody) return;
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">Loading student passengers...</td></tr>`;

    try {
      const params = { role: "student" };
      if (searchInput && searchInput.value) params.search = searchInput.value.trim();

      const res = await UniAdminService.getUsers(params);
      const items = res.items || [];

      if (items.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">No passengers found.</td></tr>`;
        return;
      }

      tbody.innerHTML = items.map(s => `
        <tr>
          <td>
            <div style="font-weight: 700; color: var(--text-primary);">${s.full_name || s.username}</div>
          </td>
          <td style="font-weight: 600; color: var(--text-secondary);">${s.student_id || 'ID Verified'}</td>
          <td>
            <div style="color: var(--text-secondary);">${s.email}</div>
            <div style="font-size: 0.72rem; color: var(--text-muted);">${s.phone_number || 'No phone'}</div>
          </td>
          <td>
            <span class="badge" style="background: ${s.is_active ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'}; color: ${s.is_active ? '#10b981' : '#ef4444'}; font-size: 0.72rem;">
              ${s.is_active ? 'Active' : 'Suspended'}
            </span>
          </td>
          <td style="font-size: 0.75rem; color: var(--text-muted);">${s.created_at ? new Date(s.created_at).toLocaleDateString() : 'N/A'}</td>
          <td style="text-align: right;">
            <button class="btn btn-outline btn-sm uni-pass-toggle-btn" data-id="${s.id}" data-active="${s.is_active}" style="font-size: 0.68rem; padding: 0.15rem 0.45rem;">
              ${s.is_active ? 'Suspend' : 'Activate'}
            </button>
          </td>
        </tr>
      `).join("");

      tbody.querySelectorAll(".uni-pass-toggle-btn").forEach(btn => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-id");
          const active = btn.getAttribute("data-active") === "true";
          try {
            await UniAdminService.updateUserStatus(id, !active);
            showAdminToast(`Passenger ${!active ? 'activated' : 'suspended'}!`, "success");
            loadPassengers();
          } catch (err) {
            showAdminToast(err.message, "error");
          }
        });
      });

    } catch (err) {
      console.error(err);
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: #ef4444; padding: 1.5rem;">Failed to load passengers: ${err.message}</td></tr>`;
    }
  }

  if (searchInput) searchInput.addEventListener("input", debounce(loadPassengers, 300));
  if (refreshBtn) refreshBtn.addEventListener("click", () => {
    loadPassengers();
    showAdminToast("Refreshing passenger roster...", "info");
  });

  loadPassengers();
}

function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
