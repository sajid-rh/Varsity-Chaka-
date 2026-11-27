import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { UniAdminService } from "../../services/uniAdminService.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getUser, fetchWithAuth } from "../../utils/auth.js";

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
      <div id="uni-users-pagination-footer" style="padding: 0.75rem 1.25rem; border-top: 1px solid var(--border-color); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem;"></div>
    </div>

    <!-- View User Details Modal -->
    <div id="uni-view-user-modal" style="display: none; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.55); backdrop-filter: blur(4px); z-index: 1500; align-items: center; justify-content: center; padding: 1rem;">
      <div style="background: var(--bg-surface, #fff); border: 1px solid var(--border-color); border-radius: 12px; width: 100%; max-width: 460px; padding: 1.5rem; box-shadow: 0 20px 40px rgba(0,0,0,0.2);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; padding-bottom: 0.75rem; border-bottom: 1px solid var(--border-color);">
          <h4 style="margin: 0; font-size: 1.05rem; font-weight: 800; color: var(--text-primary);">User Profile Details</h4>
          <button type="button" id="uni-view-user-close" style="border: none; background: transparent; font-size: 1.2rem; cursor: pointer; color: var(--text-muted);">✕</button>
        </div>
        <div id="uni-view-user-body"></div>
      </div>
    </div>

    <!-- Edit User Modal -->
    <div id="uni-edit-user-modal" style="display: none; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.55); backdrop-filter: blur(4px); z-index: 1500; align-items: center; justify-content: center; padding: 1rem;">
      <div style="background: var(--bg-surface, #fff); border: 1px solid var(--border-color); border-radius: 12px; width: 100%; max-width: 440px; padding: 1.5rem; box-shadow: 0 20px 40px rgba(0,0,0,0.2);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
          <h4 style="margin: 0; font-size: 1.05rem; font-weight: 800; color: var(--text-primary);">Edit User Details</h4>
          <button type="button" id="uni-edit-user-close" style="border: none; background: transparent; font-size: 1.2rem; cursor: pointer; color: var(--text-muted);">✕</button>
        </div>
        <form id="uni-edit-user-form" autocomplete="off" style="display: flex; flex-direction: column; gap: 0.85rem;">
          <input type="hidden" id="edit-user-id" />
          <div>
            <label style="font-size: 0.75rem; font-weight: 700; display: block; margin-bottom: 0.25rem;">Full Name</label>
            <input type="text" id="edit-user-name" class="form-input" autocomplete="off" required style="width: 100%; font-size: 0.85rem;" />
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
            <div>
              <label style="font-size: 0.75rem; font-weight: 700; display: block; margin-bottom: 0.25rem;">Username</label>
              <input type="text" id="edit-user-username" name="edit_target_uname" class="form-input" autocomplete="off" readonly onfocus="this.removeAttribute('readonly');" style="width: 100%; font-size: 0.85rem;" />
            </div>
            <div>
              <label style="font-size: 0.75rem; font-weight: 700; display: block; margin-bottom: 0.25rem;">Reset Password</label>
              <div style="position: relative;">
                <input type="password" id="edit-user-password" name="edit_target_pw" class="form-input" autocomplete="new-password" readonly onfocus="this.removeAttribute('readonly');" placeholder="Leave blank to keep" style="width: 100%; font-size: 0.85rem; padding-right: 3rem;" />
                <button type="button" id="toggle-edit-user-pw" style="position: absolute; right: 6px; top: 50%; transform: translateY(-50%); border: none; background: transparent; font-size: 0.7rem; font-weight: 700; color: #0284c7; cursor: pointer;">Show</button>
              </div>
            </div>
          </div>
          <div>
            <label style="font-size: 0.75rem; font-weight: 700; display: block; margin-bottom: 0.25rem;">Institutional Email</label>
            <input type="email" id="edit-user-email" class="form-input" required style="width: 100%; font-size: 0.85rem;" />
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
            <div>
              <label style="font-size: 0.75rem; font-weight: 700; display: block; margin-bottom: 0.25rem;">Student ID</label>
              <input type="text" id="edit-user-studentid" class="form-input" style="width: 100%; font-size: 0.85rem;" />
            </div>
            <div>
              <label style="font-size: 0.75rem; font-weight: 700; display: block; margin-bottom: 0.25rem;">Phone</label>
              <input type="text" id="edit-user-phone" class="form-input" style="width: 100%; font-size: 0.85rem;" />
            </div>
          </div>
          <div style="display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 0.35rem;">
            <button type="button" id="uni-edit-user-cancel" class="btn btn-outline btn-sm">Cancel</button>
            <button type="submit" class="btn btn-primary btn-sm" style="font-weight: 700;">Save Changes</button>
          </div>
        </form>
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

  let allUsers = [];
  let currentPage = 1;
  const PAGE_SIZE = 10;

  const viewModal = document.getElementById("uni-view-user-modal");
  const closeViewModal = () => { if (viewModal) viewModal.style.display = "none"; };
  document.getElementById("uni-view-user-close")?.addEventListener("click", closeViewModal);

  const editModal = document.getElementById("uni-edit-user-modal");
  const closeEditModal = () => { if (editModal) editModal.style.display = "none"; };
  document.getElementById("uni-edit-user-close")?.addEventListener("click", closeEditModal);
  document.getElementById("uni-edit-user-cancel")?.addEventListener("click", closeEditModal);

  const toggleEditPw = document.getElementById("toggle-edit-user-pw");
  const editPwInput = document.getElementById("edit-user-password");
  if (toggleEditPw && editPwInput) {
    toggleEditPw.addEventListener("click", () => {
      const show = editPwInput.type === "password";
      editPwInput.type = show ? "text" : "password";
      toggleEditPw.textContent = show ? "Hide" : "Show";
    });
  }

  const editForm = document.getElementById("uni-edit-user-form");
  if (editForm) {
    editForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = document.getElementById("edit-user-id").value;
      const newPw = document.getElementById("edit-user-password")?.value || "";
      try {
        const resp = await fetchWithAuth(`/api/v1/uni-admin/users/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            full_name: document.getElementById("edit-user-name").value.trim(),
            username: document.getElementById("edit-user-username").value.trim(),
            email: document.getElementById("edit-user-email").value.trim(),
            student_id: document.getElementById("edit-user-studentid").value.trim(),
            phone_number: document.getElementById("edit-user-phone").value.trim(),
            new_password: newPw || undefined,
          }),
        });
        if (!resp.ok) {
          const err = await resp.json().catch(() => ({}));
          throw new Error(err.detail || "Failed to update user");
        }
        showAdminToast("User updated successfully!", "success");
        closeEditModal();
        loadUsers();
      } catch (err) {
        showAdminToast(err.message, "error");
      }
    });
  }

  function drawUsersPage() {
    const footer = document.getElementById("uni-users-pagination-footer");
    if (!tbody) return;

    if (allUsers.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">No users found matching current filters.</td></tr>`;
      if (footer) footer.innerHTML = `<span style="font-size: 0.8rem; color: var(--text-muted);">Showing <strong>0</strong> users</span>`;
      return;
    }

    const totalCount = allUsers.length;
    const totalPages = Math.ceil(totalCount / PAGE_SIZE) || 1;
    if (currentPage > totalPages) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;
    const startIdx = (currentPage - 1) * PAGE_SIZE;
    const endIdx = Math.min(startIdx + PAGE_SIZE, totalCount);
    const pageItems = allUsers.slice(startIdx, endIdx);

    const getInitials = (name) => {
      const parts = String(name || "U").trim().split(/\s+/).filter(Boolean);
      if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
      return String(name || "U").trim().slice(0, 2).toUpperCase();
    };

    tbody.innerHTML = pageItems.map(u => {
      const displayName = u.full_name || u.username || "User";
      const initials = getInitials(displayName);
      return `
        <tr>
          <td>
            <div style="display: flex; align-items: center; gap: 0.65rem;">
              <div style="width: 34px; height: 34px; border-radius: 50%; background: linear-gradient(135deg, #0284c7, #38b6ff); color: #ffffff; font-weight: 800; font-size: 0.76rem; display: flex; align-items: center; justify-content: center; flex-shrink: 0; overflow: hidden; border: 1px solid rgba(56, 182, 255, 0.3);">
                ${u.profile_photo
          ? `<img src="${u.profile_photo}" alt="${displayName}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.outerHTML='<span>${initials}</span>';" />`
          : `<span>${initials}</span>`
        }
              </div>
              <div style="font-weight: 700; color: var(--text-primary);">${displayName}</div>
            </div>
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
          <td style="text-align: right; white-space: nowrap;">
            <div style="display: inline-flex; align-items: center; gap: 0.35rem;">
              <button type="button" class="uni-view-user-btn" data-id="${u.id}" title="View User" style="width: 30px; height: 30px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-card, #fff); color: #0f172a; display: inline-flex; align-items: center; justify-content: center; cursor: pointer;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              </button>
              <button type="button" class="uni-edit-user-btn" data-id="${u.id}" title="Edit User" style="width: 30px; height: 30px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-card, #fff); color: #0284c7; display: inline-flex; align-items: center; justify-content: center; cursor: pointer;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
              </button>
              <button type="button" class="uni-toggle-status-btn" data-id="${u.id}" data-active="${u.is_active}" title="${u.is_active ? 'Deactivate / Suspend' : 'Activate User'}" style="width: 30px; height: 30px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-card, #fff); color: ${u.is_active ? '#d97706' : '#059669'}; display: inline-flex; align-items: center; justify-content: center; cursor: pointer;">
                ${u.is_active
          ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="10" y1="15" x2="10" y2="9"></line><line x1="14" y1="15" x2="14" y2="9"></line></svg>`
          : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`
        }
              </button>
              <button type="button" class="uni-delete-user-btn" data-id="${u.id}" data-name="${displayName.replace(/"/g, '&quot;')}" title="Remove User" style="width: 30px; height: 30px; border-radius: 6px; border: 1px solid rgba(239,68,68,0.28); background: rgba(239,68,68,0.06); color: #dc2626; display: inline-flex; align-items: center; justify-content: center; cursor: pointer;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join("");

    // Bind View
    tbody.querySelectorAll(".uni-view-user-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = parseInt(btn.getAttribute("data-id"), 10);
        const u = allUsers.find(x => x.id === id);
        const body = document.getElementById("uni-view-user-body");
        if (!u || !viewModal || !body) return;
        const displayName = u.full_name || u.username || "User";
        const initials = getInitials(displayName);
        body.innerHTML = `
          <div style="display: flex; align-items: center; gap: 0.9rem; margin-bottom: 1.15rem;">
            <div style="width: 54px; height: 54px; border-radius: 50%; background: linear-gradient(135deg, #0284c7, #38b6ff); color: #fff; font-weight: 800; font-size: 1.15rem; display: flex; align-items: center; justify-content: center; overflow: hidden; flex-shrink: 0;">
              ${u.profile_photo ? `<img src="${u.profile_photo}" alt="${displayName}" style="width: 100%; height: 100%; object-fit: cover;" />` : initials}
            </div>
            <div>
              <div style="font-size: 1.05rem; font-weight: 800; color: #0f172a;">${displayName}</div>
              <div style="font-size: 0.8rem; color: var(--text-muted);">${u.email}</div>
            </div>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; background: var(--bg-subtle, #f8fafc); padding: 0.9rem; border-radius: 8px; font-size: 0.82rem;">
            <div><span style="color: var(--text-muted); font-size: 0.72rem; display: block;">Role</span><strong style="text-transform: uppercase;">${u.role}</strong></div>
            <div><span style="color: var(--text-muted); font-size: 0.72rem; display: block;">Student ID</span><strong>${u.student_id || "N/A"}</strong></div>
            <div><span style="color: var(--text-muted); font-size: 0.72rem; display: block;">Phone</span><strong>${u.phone || u.phone_number || "Not provided"}</strong></div>
            <div><span style="color: var(--text-muted); font-size: 0.72rem; display: block;">Department</span><strong>${u.department || "N/A"}</strong></div>
            <div><span style="color: var(--text-muted); font-size: 0.72rem; display: block;">Status</span><strong style="color: ${u.is_active ? '#059669' : '#dc2626'};">${u.is_active ? 'Active' : 'Suspended'}</strong></div>
            <div><span style="color: var(--text-muted); font-size: 0.72rem; display: block;">Joined</span><strong>${u.created_at ? new Date(u.created_at).toLocaleDateString() : 'N/A'}</strong></div>
          </div>
        `;
        viewModal.style.display = "flex";
      });
    });

    // Bind Edit
    tbody.querySelectorAll(".uni-edit-user-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = parseInt(btn.getAttribute("data-id"), 10);
        const u = allUsers.find(x => x.id === id);
        if (!u || !editModal) return;
        document.getElementById("edit-user-id").value = u.id;
        document.getElementById("edit-user-name").value = u.full_name || "";
        document.getElementById("edit-user-username").value = u.username || "";
        document.getElementById("edit-user-password").value = "";
        document.getElementById("edit-user-email").value = u.email || "";
        document.getElementById("edit-user-studentid").value = u.student_id || "";
        document.getElementById("edit-user-phone").value = u.phone || u.phone_number || "";
        editModal.style.display = "flex";
        setTimeout(() => {
          const uInput = document.getElementById("edit-user-username");
          const pInput = document.getElementById("edit-user-password");
          if (uInput) uInput.value = u.username || "";
          if (pInput) pInput.value = "";
        }, 20);
      });
    });

    // Bind Toggle Status
    tbody.querySelectorAll(".uni-toggle-status-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        const currentActive = btn.getAttribute("data-active") === "true";
        try {
          await UniAdminService.updateUserStatus(id, !currentActive);
          showAdminToast(`User ${!currentActive ? 'activated' : 'deactivated'} successfully!`, "success");
          loadUsers();
        } catch (err) {
          showAdminToast(err.message || "Failed to update user status", "error");
        }
      });
    });

    // Bind Delete
    tbody.querySelectorAll(".uni-delete-user-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        const name = btn.getAttribute("data-name") || "this user";
        if (!confirm(`Are you sure you want to remove ${name}?`)) return;
        try {
          const resp = await fetchWithAuth(`/api/v1/uni-admin/users/${id}`, { method: "DELETE" });
          if (!resp.ok) {
            const err = await resp.json().catch(() => ({}));
            throw new Error(err.detail || "Failed to remove user");
          }
          showAdminToast("User removed successfully!", "info");
          loadUsers();
        } catch (err) {
          showAdminToast(err.message, "error");
        }
      });
    });

    if (footer) {
      footer.innerHTML = `
        <div style="font-size: 0.8rem; color: #0f172a; font-weight: 500;">
          Showing <strong>${startIdx + 1}</strong> to <strong>${endIdx}</strong> of <strong>${totalCount}</strong> users
        </div>
        ${totalPages > 1 ? `
          <div style="display: flex; align-items: center; gap: 0.35rem;">
            <button type="button" id="uni-users-prev" class="btn btn-outline btn-sm" style="padding: 0.3rem 0.65rem; font-size: 0.76rem; ${currentPage <= 1 ? 'opacity: 0.4; cursor: not-allowed;' : 'cursor: pointer;'}" ${currentPage <= 1 ? 'disabled' : ''}>&laquo; Prev</button>
            ${Array.from({ length: totalPages }, (_, i) => i + 1).map(p => `
              <button type="button" class="btn btn-sm uni-users-page-btn" data-page="${p}" style="min-width: 30px; height: 30px; padding: 0 0.45rem; font-size: 0.78rem; font-weight: ${p === currentPage ? '800' : '600'}; ${p === currentPage ? 'background: #0f172a; color: #fff; border: 1px solid #0f172a;' : 'background: var(--bg-card); color: #0f172a; border: 1px solid var(--border-color); cursor: pointer;'}">${p}</button>
            `).join("")}
            <button type="button" id="uni-users-next" class="btn btn-outline btn-sm" style="padding: 0.3rem 0.65rem; font-size: 0.76rem; ${currentPage >= totalPages ? 'opacity: 0.4; cursor: not-allowed;' : 'cursor: pointer;'}" ${currentPage >= totalPages ? 'disabled' : ''}>Next &raquo;</button>
          </div>
        ` : ""}
      `;
      document.getElementById("uni-users-prev")?.addEventListener("click", () => { if (currentPage > 1) { currentPage--; drawUsersPage(); } });
      document.getElementById("uni-users-next")?.addEventListener("click", () => { if (currentPage < totalPages) { currentPage++; drawUsersPage(); } });
      footer.querySelectorAll(".uni-users-page-btn").forEach(b => {
        b.addEventListener("click", () => {
          const p = parseInt(b.getAttribute("data-page"), 10);
          if (p && p !== currentPage) { currentPage = p; drawUsersPage(); }
        });
      });
    }
  }

  async function loadUsers() {
    if (!tbody) return;
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">Fetching university users...</td></tr>`;

    try {
      const params = { limit: 200 };
      if (searchInput && searchInput.value) params.search = searchInput.value.trim();
      if (roleFilter && roleFilter.value) params.role = roleFilter.value;
      if (statusFilter && statusFilter.value) params.status = statusFilter.value;

      const res = await UniAdminService.getUsers(params);
      allUsers = Array.isArray(res) ? res : (res?.items || []);
      currentPage = 1;
      drawUsersPage();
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
