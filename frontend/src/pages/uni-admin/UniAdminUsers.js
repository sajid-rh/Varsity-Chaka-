import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { UniAdminService } from "../../services/uniAdminService.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getUser } from "../../utils/auth.js";

/**
 * University Admin - User Directory Page
 * Lists all student and rider accounts scoped to the authenticated university tenant.
 */
export function renderUniAdminUsersPage() {
  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "Daffodil International University";

  const content = `
    <!-- Top Action Toolbar -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.75rem;">
      <div>
        <h2 style="font-size: 1.25rem; font-weight: 800; color: var(--text-primary); margin: 0;">University User Directory</h2>
        <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0.2rem 0 0 0;">Manage enrolled students and registered commuters for <strong>${uniName}</strong></p>
      </div>
      <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
        <button id="uni-users-refresh-btn" class="btn btn-outline btn-sm" style="display: inline-flex; align-items: center; gap: 0.35rem;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
          Refresh
        </button>
        <button id="uni-users-add-btn" class="btn btn-primary btn-sm" style="display: inline-flex; align-items: center; gap: 0.35rem;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          Add Student User
        </button>
      </div>
    </div>

    <!-- Filters & Search Toolbar -->
    <div class="card" style="margin-bottom: 1.25rem; padding: 0.85rem 1.15rem; border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface);">
      <div style="display: flex; gap: 0.85rem; flex-wrap: wrap; align-items: center;">
        <div style="flex: 1; min-width: 220px; position: relative;">
          <input type="text" id="uni-users-search" class="form-input" placeholder="Search by name, student ID, email..." style="width: 100%; font-size: 0.82rem; padding: 0.4rem 0.75rem;" />
        </div>
        <div style="min-width: 140px;">
          <select id="uni-users-role-filter" class="form-select" style="width: 100%; font-size: 0.82rem; padding: 0.4rem 0.75rem;">
            <option value="">All Roles</option>
            <option value="student">Student</option>
            <option value="rider">Rider</option>
            <option value="passenger">Passenger</option>
          </select>
        </div>
        <div style="min-width: 140px;">
          <select id="uni-users-status-filter" class="form-select" style="width: 100%; font-size: 0.82rem; padding: 0.4rem 0.75rem;">
            <option value="">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Suspended</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Users Table Card -->
    <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 0;">
      <div class="table-responsive">
        <table class="table admin-table" style="width: 100%; font-size: 0.82rem; margin: 0;">
          <thead>
            <tr>
              <th>User Info</th>
              <th>Institutional Email</th>
              <th>Role</th>
              <th>Student ID</th>
              <th>Status</th>
              <th>Created Date</th>
              <th style="text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody id="uni-users-tbody">
            <tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">Loading university users...</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add User Modal -->
    <div id="uni-add-user-modal" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 9999; align-items: center; justify-content: center;">
      <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); width: 95%; max-width: 500px; padding: 1.5rem; box-shadow: 0 10px 25px rgba(0,0,0,0.2);">
        <h3 style="font-size: 1.1rem; font-weight: 700; margin-top: 0; color: var(--text-primary); margin-bottom: 1rem;">Add Enrolled Student User</h3>
        <form id="uni-add-user-form">
          <div style="margin-bottom: 0.85rem;">
            <label style="font-size: 0.75rem; font-weight: 600; display: block; margin-bottom: 0.25rem;">Full Name *</label>
            <input type="text" id="add-user-name" class="form-input" required placeholder="e.g. Tanvir Ahmed" style="width: 100%; font-size: 0.82rem;" />
          </div>
          <div style="margin-bottom: 0.85rem;">
            <label style="font-size: 0.75rem; font-weight: 600; display: block; margin-bottom: 0.25rem;">Institutional Email *</label>
            <input type="email" id="add-user-email" class="form-input" required placeholder="student@diu.edu.bd" style="width: 100%; font-size: 0.82rem;" />
          </div>
          <div style="margin-bottom: 0.85rem;">
            <label style="font-size: 0.75rem; font-weight: 600; display: block; margin-bottom: 0.25rem;">Student ID Number *</label>
            <input type="text" id="add-user-studentid" class="form-input" required placeholder="e.g. 211-15-4321" style="width: 100%; font-size: 0.82rem;" />
          </div>
          <div style="margin-bottom: 0.85rem;">
            <label style="font-size: 0.75rem; font-weight: 600; display: block; margin-bottom: 0.25rem;">Phone Number *</label>
            <input type="text" id="add-user-phone" class="form-input" required placeholder="01700000000" style="width: 100%; font-size: 0.82rem;" />
          </div>
          <div style="margin-bottom: 1.25rem;">
            <label style="font-size: 0.75rem; font-weight: 600; display: block; margin-bottom: 0.25rem;">Default Password *</label>
            <input type="password" id="add-user-password" class="form-input" required placeholder="Minimum 6 characters" style="width: 100%; font-size: 0.82rem;" />
          </div>
          <div style="display: flex; justify-content: flex-end; gap: 0.5rem;">
            <button type="button" id="uni-add-user-cancel" class="btn btn-outline btn-sm">Cancel</button>
            <button type="submit" class="btn btn-primary btn-sm">Create Account</button>
          </div>
        </form>
      </div>
    </div>
  `;

  return renderUniAdminLayout("uni-users", content, "User Directory | University Admin");
}

export function initUniAdminUsersEvents() {
  initUniAdminLayoutEvents();

  const tbody = document.getElementById("uni-users-tbody");
  const searchInput = document.getElementById("uni-users-search");
  const roleFilter = document.getElementById("uni-users-role-filter");
  const statusFilter = document.getElementById("uni-users-status-filter");
  const refreshBtn = document.getElementById("uni-users-refresh-btn");
  const addBtn = document.getElementById("uni-users-add-btn");
  const addModal = document.getElementById("uni-add-user-modal");
  const cancelAdd = document.getElementById("uni-add-user-cancel");
  const addForm = document.getElementById("uni-add-user-form");

  async function loadUsers() {
    if (!tbody) return;
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">Fetching university users...</td></tr>`;

    try {
      const params = {};
      if (searchInput && searchInput.value) params.search = searchInput.value.trim();
      if (roleFilter && roleFilter.value) params.role = roleFilter.value;
      if (statusFilter && statusFilter.value) params.status = statusFilter.value;

      const res = await UniAdminService.getUsers(params);
      const users = res.items || [];

      if (users.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">No users found matching current filters.</td></tr>`;
        return;
      }

      tbody.innerHTML = users.map(u => `
        <tr>
          <td>
            <div style="font-weight: 700; color: var(--text-primary);">${u.full_name || u.username}</div>
            <div style="font-size: 0.72rem; color: var(--text-muted);">${u.phone_number || 'No phone'}</div>
          </td>
          <td style="color: var(--text-secondary);">${u.email}</td>
          <td>
            <span class="badge" style="background: rgba(13, 148, 136, 0.1); color: var(--color-primary); font-size: 0.72rem; text-transform: uppercase;">
              ${u.role}
            </span>
          </td>
          <td style="font-weight: 600; color: var(--text-secondary);">${u.student_id || 'N/A'}</td>
          <td>
            <span class="badge" style="background: ${u.is_active ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'}; color: ${u.is_active ? '#10b981' : '#ef4444'}; font-size: 0.72rem;">
              ${u.is_active ? 'Active' : 'Suspended'}
            </span>
          </td>
          <td style="font-size: 0.75rem; color: var(--text-muted);">${u.created_at ? new Date(u.created_at).toLocaleDateString() : 'N/A'}</td>
          <td style="text-align: right;">
            <button class="btn btn-outline btn-sm uni-toggle-status-btn" data-id="${u.id}" data-active="${u.is_active}" style="font-size: 0.68rem; padding: 0.15rem 0.45rem;">
              ${u.is_active ? 'Suspend' : 'Activate'}
            </button>
          </td>
        </tr>
      `).join("");

      // Bind toggle status
      tbody.querySelectorAll(".uni-toggle-status-btn").forEach(btn => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-id");
          const currentActive = btn.getAttribute("data-active") === "true";
          try {
            await UniAdminService.updateUserStatus(id, !currentActive);
            showAdminToast(`User ${!currentActive ? 'activated' : 'suspended'} successfully!`, "success");
            loadUsers();
          } catch (err) {
            showAdminToast(err.message || "Failed to update user status", "error");
          }
        });
      });

    } catch (err) {
      console.error("[UniAdminUsers] Error loading users:", err);
      tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: #ef4444; padding: 1.5rem;">Failed to load university users: ${err.message}</td></tr>`;
    }
  }

  if (searchInput) searchInput.addEventListener("input", debounce(loadUsers, 300));
  if (roleFilter) roleFilter.addEventListener("change", loadUsers);
  if (statusFilter) statusFilter.addEventListener("change", loadUsers);
  if (refreshBtn) refreshBtn.addEventListener("click", () => {
    loadUsers();
    showAdminToast("Refreshing user list...", "info");
  });

  if (addBtn && addModal) {
    addBtn.addEventListener("click", () => {
      addModal.style.display = "flex";
    });
  }
  if (cancelAdd && addModal) {
    cancelAdd.addEventListener("click", () => {
      addModal.style.display = "none";
    });
  }
  if (addForm) {
    addForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const payload = {
          full_name: document.getElementById("add-user-name").value.trim(),
          email: document.getElementById("add-user-email").value.trim(),
          student_id: document.getElementById("add-user-studentid").value.trim(),
          phone_number: document.getElementById("add-user-phone").value.trim(),
          password: document.getElementById("add-user-password").value,
          role: "student"
        };
        await UniAdminService.createUser(payload);
        showAdminToast("Student account created successfully!", "success");
        if (addModal) addModal.style.display = "none";
        addForm.reset();
        loadUsers();
      } catch (err) {
        showAdminToast(err.message || "Failed to create student account", "error");
      }
    });
  }

  loadUsers();
}

function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
