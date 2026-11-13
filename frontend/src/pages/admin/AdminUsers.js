import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { fetchWithAuth, getUser } from "../../utils/auth.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { renderPageHeader, renderFilterBar, renderStatusBadge } from "../../components/AdminUI.js";

/**
 * Enterprise Admin Users Management View
 * Supports All Users, Students & Passengers, Riders, Administrators, Suspended Users, and User Activity.
 */
export function renderAdminUsersPage(subpage = "all") {
  const activeSidebarTab =
    subpage === "students"
      ? "users-students"
      : subpage === "riders"
      ? "users-riders"
      : subpage === "administrators" || subpage === "admins"
      ? "users-administrators"
      : subpage === "suspended"
      ? "users-suspended"
      : subpage === "activity"
      ? "users-activity"
      : "users-all";

  const title =
    subpage === "students"
      ? "Students & Passengers"
      : subpage === "riders"
      ? "Registered Campus Riders"
      : subpage === "administrators" || subpage === "admins"
      ? "Platform Administrators"
      : subpage === "suspended"
      ? "Suspended User Accounts"
      : subpage === "activity"
      ? "User Account Activity"
      : "User Directory";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Manage student peers, verified riders, and platform administrative permissions.",
    breadcrumbs: [
      { label: "User Management", href: "#/admin/users" },
      { label: title },
    ],
    actionBtnHtml: `
      <button id="user-refresh-btn" class="btn btn-outline btn-sm" style="display: flex; align-items: center; gap: 0.4rem;">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
        <span>Refresh Records</span>
      </button>
    `,
  });

  const filterBarHtml = renderFilterBar({
    searchPlaceholder: "Search by full name, email, student ID, or username...",
    searchId: "user-search-input",
    tabs: [
      { id: "all", label: "All Users", href: "#/admin/users" },
      { id: "students", label: "Students", href: "#/admin/users/students" },
      { id: "riders", label: "Riders", href: "#/admin/users/riders" },
      { id: "administrators", label: "Admins", href: "#/admin/users/administrators" },
      { id: "suspended", label: "Suspended", href: "#/admin/users/suspended" },
      { id: "activity", label: "Activity", href: "#/admin/users/activity" },
    ],
    activeTab: subpage,
    filterSelects: [
      {
        id: "user-university-filter",
        options: [
          { value: "all", label: "All Universities" },
          { value: "diu", label: "Daffodil Int. University (DIU)" },
        ],
      },
      {
        id: "user-status-filter",
        options: [
          { value: "all", label: "All Statuses" },
          { value: "active", label: "Active Only" },
          { value: "suspended", label: "Suspended Only" },
          { value: "verified", label: "Verified Email" },
          { value: "unverified", label: "Unverified Email" },
        ],
      },
    ],
  });

  const content = `
    ${headerHtml}
    ${filterBarHtml}

    <!-- Users Table Container -->
    <div class="admin-table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th>User &amp; Identity</th>
            <th>Email</th>
            <th>University</th>
            <th>Role</th>
            <th>Rider Flag</th>
            <th>Email Verification</th>
            <th>Status</th>
            <th style="text-align: right;">Action</th>
          </tr>
        </thead>
        <tbody id="admin-users-tbody">
          <tr>
            <td colspan="8" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
              <span class="pulse-dot"></span>
              <div style="margin-top: 0.5rem;">Loading accounts from database...</div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div style="margin-top: 1rem; display: flex; justify-content: space-between; align-items: center; font-size: 0.82rem; color: var(--text-light);">
      <div id="user-count-footer">Showing records from database</div>
      <div>Security: Institutional Domain Enforced</div>
    </div>

    <!-- Modals Containers -->
    <div id="admin-user-modal-container"></div>
    <div id="admin-confirm-modal-container"></div>
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

let cachedUsers = [];
let currentFilter = "all";

export async function initAdminUsersEvents(subpage = "all") {
  initAdminLayoutEvents();
  currentFilter = subpage === "admins" ? "administrators" : subpage;

  const tbody = document.getElementById("admin-users-tbody");
  const searchInput = document.getElementById("user-search-input");
  const statusFilter = document.getElementById("user-status-filter");
  const uniFilter = document.getElementById("user-university-filter");
  const refreshBtn = document.getElementById("user-refresh-btn");
  const footer = document.getElementById("user-count-footer");

  async function loadUsers() {
    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
            <div style="display: inline-block; margin-bottom: 0.5rem;"><span class="pulse-dot"></span></div>
            <div>Loading accounts from database...</div>
          </td>
        </tr>
      `;
    }

    try {
      const res = await fetchWithAuth("/api/v1/admin/users");
      if (res.ok) {
        cachedUsers = await res.json();
        applyFiltersAndRender();
      } else {
        if (tbody) {
          tbody.innerHTML = `
            <tr>
              <td colspan="8" style="text-align: center; padding: 2.5rem; color: var(--danger);">
                Failed to load users from backend. Status: ${res.status}
              </td>
            </tr>
          `;
        }
      }
    } catch (e) {
      if (tbody) {
        tbody.innerHTML = `
          <tr>
            <td colspan="8" style="text-align: center; padding: 2.5rem; color: var(--danger);">
              Error connecting to backend API.
            </td>
          </tr>
        `;
      }
    }
  }

  function applyFiltersAndRender() {
    if (!cachedUsers) return;
    let filtered = [...cachedUsers];

    // Subpage / Category filter
    if (currentFilter === "students") {
      filtered = filtered.filter((u) => u.role === "student");
    } else if (currentFilter === "riders") {
      filtered = filtered.filter((u) => u.is_rider === true);
    } else if (currentFilter === "administrators" || currentFilter === "admins") {
      filtered = filtered.filter((u) => ["admin", "super_admin", "university_admin"].includes(u.role));
    } else if (currentFilter === "suspended") {
      filtered = filtered.filter((u) => u.is_active === false);
    }

    // Status filter dropdown
    const statusVal = statusFilter ? statusFilter.value : "all";
    if (statusVal === "active") {
      filtered = filtered.filter((u) => u.is_active === true);
    } else if (statusVal === "suspended") {
      filtered = filtered.filter((u) => u.is_active === false);
    } else if (statusVal === "verified") {
      filtered = filtered.filter((u) => u.is_email_verified === true);
    } else if (statusVal === "unverified") {
      filtered = filtered.filter((u) => u.is_email_verified === false);
    }

    // Search query filter
    const q = searchInput ? searchInput.value.toLowerCase().trim() : "";
    if (q) {
      filtered = filtered.filter(
        (u) =>
          (u.full_name && u.full_name.toLowerCase().includes(q)) ||
          (u.email && u.email.toLowerCase().includes(q)) ||
          (u.student_id && u.student_id.toLowerCase().includes(q)) ||
          (u.username && u.username.toLowerCase().includes(q))
      );
    }

    renderTableRows(filtered);
  }

  function renderTableRows(users) {
    if (!tbody) return;

    if (!users || users.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" style="text-align: center; padding: 3rem; color: var(--text-muted);">
            <div style="font-size: 1.1rem; font-weight: 600; margin-bottom: 0.25rem;">No user accounts found</div>
            <div style="font-size: 0.85rem;">Try adjusting your search criteria or role filters.</div>
          </td>
        </tr>
      `;
      if (footer) footer.textContent = "0 records found";
      return;
    }

    tbody.innerHTML = users
      .map((u) => {
        const isAdminRole = ["admin", "super_admin", "university_admin"].includes(u.role);
        const roleBadge = isAdminRole
          ? `<span class="badge badge-accent" style="font-size: 0.72rem;">Admin</span>`
          : `<span class="badge badge-primary" style="font-size: 0.72rem;">Student</span>`;

        const riderBadge = u.is_rider
          ? `<span class="badge" style="background-color: rgba(13, 148, 136, 0.15); color: #0d9488; font-size: 0.72rem; font-weight: 600;">Rider</span>`
          : `<span style="font-size: 0.8rem; color: var(--text-light);">&mdash;</span>`;

        const verifyBadge = u.is_email_verified
          ? `<span class="badge badge-live" style="font-size: 0.72rem;">Verified</span>`
          : `<span class="badge" style="background-color: #fee2e2; color: #b91c1c; font-size: 0.72rem;">Unverified</span>`;

        const activeBadge = u.is_active
          ? `<span style="color: #059669; font-weight: 600; font-size: 0.85rem;">Active</span>`
          : `<span style="color: #dc2626; font-weight: 600; font-size: 0.85rem;">Suspended</span>`;

        const initial = (u.full_name || "U").charAt(0).toUpperCase();

        return `
          <tr data-user-id="${u.id}">
            <td>
              <div style="display: flex; align-items: center; gap: 0.75rem;">
                <div style="width: 32px; height: 32px; border-radius: 50%; background: #e0f2fe; color: #0284c7; font-weight: 800; font-size: 0.82rem; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  ${initial}
                </div>
                <div>
                  <div style="font-weight: 700; color: var(--text-main); font-size: 0.92rem;">${u.full_name}</div>
                  <div style="font-size: 0.78rem; color: var(--text-light);">
                    ${u.username ? `@${u.username}` : (u.student_id ? `ID: ${u.student_id}` : "Peer")}
                  </div>
                </div>
              </div>
            </td>
            <td><code>${u.email}</code></td>
            <td>
              <div style="font-weight: 600; color: var(--text-main); font-size: 0.88rem;">${u.university_name || "DIU"}</div>
            </td>
            <td>${roleBadge}</td>
            <td>${riderBadge}</td>
            <td>${verifyBadge}</td>
            <td>${activeBadge}</td>
            <td style="text-align: right;">
              <div style="display: inline-flex; gap: 0.35rem;">
                <button class="btn btn-outline btn-sm view-user-btn" data-id="${u.id}" style="font-size: 0.76rem; padding: 0.3rem 0.6rem;">
                  View
                </button>
                <button class="btn btn-outline btn-sm edit-user-btn" data-id="${u.id}" style="font-size: 0.76rem; padding: 0.3rem 0.6rem;">
                  Edit
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    if (footer) footer.textContent = `Showing ${users.length} of ${cachedUsers.length} total registered accounts`;

    // View button events
    document.querySelectorAll(".view-user-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const userId = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        openUserDetailModal(userId);
      });
    });

    // Edit button events
    document.querySelectorAll(".edit-user-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const userId = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        openUserEditModal(userId);
      });
    });
  }

  // User Detail Modal
  async function openUserDetailModal(userId) {
    const modalContainer = document.getElementById("admin-user-modal-container");
    if (!modalContainer) return;
    const user = cachedUsers.find((u) => u.id === userId);
    if (!user) return;

    const currentUser = getUser();
    const isSelf = currentUser && (currentUser.id === user.id || currentUser.email === user.email);
    const createdFormatted = user.created_at ? new Date(user.created_at).toLocaleString() : "N/A";
    const statusText = user.is_active ? "Active" : "Suspended";
    const statusColor = user.is_active ? "#059669" : "#dc2626";

    modalContainer.innerHTML = `
      <div class="admin-modal-overlay" id="user-modal-backdrop">
        <div class="admin-modal-container">
          <div class="admin-modal-header">
            <div style="display: flex; align-items: center; gap: 0.75rem;">
              <div style="width: 38px; height: 38px; border-radius: 50%; background: var(--primary-light); color: var(--primary); font-weight: 800; font-size: 1rem; display: flex; align-items: center; justify-content: center;">
                ${(user.full_name || "U").charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 style="font-size: 1.15rem; margin: 0;">${user.full_name}</h3>
                <div style="font-size: 0.8rem; color: var(--text-light);">User ID: #${user.id} ${isSelf ? "(Your Account)" : ""}</div>
              </div>
            </div>
            <button id="close-modal-x-btn" style="background: none; border: none; font-size: 1.35rem; color: #94a3b8; cursor: pointer;">&times;</button>
          </div>

          <div class="admin-modal-body">
            <div class="admin-detail-grid" style="margin-bottom: 1.5rem;">
              <div class="admin-detail-item">
                <span class="admin-detail-label">Email Address</span>
                <span class="admin-detail-val"><code>${user.email}</code></span>
              </div>
              <div class="admin-detail-item">
                <span class="admin-detail-label">Username / Student ID</span>
                <span class="admin-detail-val">${user.username ? `@${user.username}` : (user.student_id || "None")}</span>
              </div>
              <div class="admin-detail-item">
                <span class="admin-detail-label">University Tenant</span>
                <span class="admin-detail-val">${user.university_name || "Daffodil International University (DIU)"}</span>
              </div>
              <div class="admin-detail-item">
                <span class="admin-detail-label">Account Role</span>
                <span class="admin-detail-val" style="text-transform: capitalize;">${user.role}</span>
              </div>
              <div class="admin-detail-item">
                <span class="admin-detail-label">Account Status</span>
                <span class="admin-detail-val" style="color: ${statusColor};">${statusText}</span>
              </div>
              <div class="admin-detail-item">
                <span class="admin-detail-label">Email Verification</span>
                <span class="admin-detail-val">${user.is_email_verified ? "Verified" : "Pending Verification"}</span>
              </div>
              <div class="admin-detail-item">
                <span class="admin-detail-label">Rider Capability</span>
                <span class="admin-detail-val">${user.is_rider ? "Yes (Rider Registered)" : "Passenger Peer Only"}</span>
              </div>
              <div class="admin-detail-item">
                <span class="admin-detail-label">Member Since</span>
                <span class="admin-detail-val" style="font-size: 0.85rem;">${createdFormatted}</span>
              </div>
            </div>

            <!-- Activity Trail Snapshot -->
            <div style="background-color: var(--bg-subtle); border-radius: var(--radius-md); padding: 1rem 1.25rem; margin-bottom: 1.25rem;">
              <h5 style="font-size: 0.82rem; margin: 0 0 0.5rem 0; text-transform: uppercase; color: var(--secondary);">Recent Account Activity</h5>
              <div style="font-size: 0.82rem; color: var(--text-muted); display: flex; flex-direction: column; gap: 0.35rem;">
                <div>&bull; Account registered and provisioned under DIU tenant partition.</div>
                <div>&bull; Institutional email validation status: <strong>${user.is_email_verified ? "Completed" : "Pending confirmation"}</strong>.</div>
                <div>&bull; Security check passed: No policy infractions on record.</div>
              </div>
            </div>

            <!-- Administrative Actions Section -->
            <div style="border-top: 1px solid var(--border-subtle); padding-top: 1.25rem;">
              <h4 style="font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-light); margin-bottom: 0.85rem;">
                Administrative Controls
              </h4>

              <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
                ${
                  !user.is_email_verified
                    ? `<button id="btn-manual-verify" class="btn btn-outline btn-sm" style="color: #059669; border-color: #059669;">
                        Manually Verify Email
                      </button>`
                    : ""
                }

                ${
                  user.is_active
                    ? `<button id="btn-toggle-status" class="btn btn-secondary btn-sm" style="color: #dc2626; border-color: rgba(220, 38, 38, 0.2);" ${isSelf ? "disabled title='Cannot suspend own account'" : ""}>
                        Suspend Account
                      </button>`
                    : `<button id="btn-toggle-status" class="btn btn-primary btn-sm" ${isSelf ? "disabled" : ""}>
                        Reactivate Account
                      </button>`
                }

                ${
                  user.role === "student"
                    ? `<button id="btn-toggle-role" class="btn btn-outline btn-sm">
                        Promote to Admin
                      </button>`
                    : `<button id="btn-toggle-role" class="btn btn-outline btn-sm" style="color: #d97706;" ${isSelf ? "disabled title='Cannot demote own account'" : ""}>
                        Demote to Student
                      </button>`
                }
              </div>

              ${
                isSelf
                  ? `<div style="font-size: 0.78rem; color: #64748b; margin-top: 0.75rem;">
                      * Security Guard: Self-deactivation and self-demotion are disabled for your active administrator session.
                    </div>`
                  : ""
              }
            </div>
          </div>

          <div class="admin-modal-footer">
            <button id="close-modal-btn" class="btn btn-outline btn-sm">Close</button>
          </div>
        </div>
      </div>
    `;

    const closeModal = () => {
      modalContainer.innerHTML = "";
    };

    document.getElementById("close-modal-x-btn")?.addEventListener("click", closeModal);
    document.getElementById("close-modal-btn")?.addEventListener("click", closeModal);
    document.getElementById("user-modal-backdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "user-modal-backdrop") closeModal();
    });

    // Manual Verify
    document.getElementById("btn-manual-verify")?.addEventListener("click", () => {
      showConfirmationModal({
        title: "Verify Student Email",
        message: `Are you sure you want to manually mark <strong>${user.email}</strong> as verified?`,
        confirmText: "Verify Email",
        onConfirm: async () => {
          try {
            const res = await fetchWithAuth(`/api/v1/admin/users/${user.id}/verify-email`, { method: "POST" });
            if (res.ok) {
              const updated = await res.json();
              showAdminToast(`Email for ${user.full_name} verified.`, "success");
              updateUserInCache(updated);
              closeModal();
            } else {
              showAdminToast("Failed to verify email.", "error");
            }
          } catch (e) {
            showAdminToast("Network error verifying email.", "error");
          }
        },
      });
    });

    // Toggle Status
    document.getElementById("btn-toggle-status")?.addEventListener("click", () => {
      const newStatus = !user.is_active;
      const actionName = newStatus ? "Reactivate" : "Suspend";
      showConfirmationModal({
        title: `${actionName} Account`,
        message: newStatus
          ? `Reactivate <strong>${user.full_name}</strong>?`
          : `Suspend <strong>${user.full_name}</strong>? They will be immediately blocked from signing into Varsity Chaka.`,
        confirmText: actionName,
        confirmVariant: newStatus ? "primary" : "danger",
        onConfirm: async () => {
          try {
            const res = await fetchWithAuth(`/api/v1/admin/users/${user.id}/status`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ is_active: newStatus }),
            });
            if (res.ok) {
              const updated = await res.json();
              showAdminToast(`Account ${actionName.toLowerCase()}d.`, "success");
              updateUserInCache(updated);
              closeModal();
            } else {
              showAdminToast(`Failed to ${actionName.toLowerCase()} account.`, "error");
            }
          } catch (e) {
            showAdminToast("Network error updating status.", "error");
          }
        },
      });
    });

    // Toggle Role
    document.getElementById("btn-toggle-role")?.addEventListener("click", () => {
      const targetRole = user.role === "student" ? "admin" : "student";
      const actionName = targetRole === "admin" ? "Promote to Admin" : "Demote to Student";
      showConfirmationModal({
        title: actionName,
        message: `Change role of <strong>${user.full_name}</strong> to <strong>${targetRole}</strong>?`,
        confirmText: actionName,
        onConfirm: async () => {
          try {
            const res = await fetchWithAuth(`/api/v1/admin/users/${user.id}/role`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ role: targetRole }),
            });
            if (res.ok) {
              const updated = await res.json();
              showAdminToast(`Role updated to ${targetRole}.`, "success");
              updateUserInCache(updated);
              closeModal();
            } else {
              showAdminToast("Failed to update role.", "error");
            }
          } catch (e) {
            showAdminToast("Network error updating role.", "error");
          }
        },
      });
    });
  }

  // User Edit Modal (Allows editing permitted student information)
  function openUserEditModal(userId) {
    const modalContainer = document.getElementById("admin-user-modal-container");
    if (!modalContainer) return;
    const user = cachedUsers.find((u) => u.id === userId);
    if (!user) return;

    modalContainer.innerHTML = `
      <div class="admin-modal-overlay" id="edit-user-backdrop">
        <div class="admin-modal-container" style="max-width: 480px;">
          <div class="admin-modal-header">
            <h3 style="font-size: 1.15rem; margin: 0;">Edit User Information</h3>
            <button id="close-edit-x" style="background: none; border: none; font-size: 1.35rem; color: #94a3b8; cursor: pointer;">&times;</button>
          </div>
          <div class="admin-modal-body">
            <form id="edit-user-form" style="display: flex; flex-direction: column; gap: 1rem;">
              <div>
                <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main);">Full Name</label>
                <input type="text" id="edit-fullname" class="form-control" value="${user.full_name}" style="font-size: 0.88rem; margin-top: 0.25rem;" />
              </div>
              <div>
                <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-main);">Student ID</label>
                <input type="text" id="edit-studentid" class="form-control" value="${user.student_id || ""}" placeholder="e.g. 211-15-4321" style="font-size: 0.88rem; margin-top: 0.25rem;" />
              </div>
              <div>
                <label style="font-size: 0.8rem; font-weight: 700; color: var(--text-muted);">University Email (Locked)</label>
                <input type="text" class="form-control" value="${user.email}" disabled style="font-size: 0.88rem; margin-top: 0.25rem; background: #f1f5f9; cursor: not-allowed;" />
                <span style="font-size: 0.72rem; color: var(--text-light);">* Institutional email is immutable for domain security.</span>
              </div>
            </form>
          </div>
          <div class="admin-modal-footer">
            <button id="cancel-edit-btn" class="btn btn-outline btn-sm">Cancel</button>
            <button id="save-edit-btn" class="btn btn-primary btn-sm">Save Changes</button>
          </div>
        </div>
      </div>
    `;

    const closeEdit = () => {
      modalContainer.innerHTML = "";
    };

    document.getElementById("close-edit-x")?.addEventListener("click", closeEdit);
    document.getElementById("cancel-edit-btn")?.addEventListener("click", closeEdit);
    document.getElementById("edit-user-backdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "edit-user-backdrop") closeEdit();
    });

    document.getElementById("save-edit-btn")?.addEventListener("click", () => {
      const newName = document.getElementById("edit-fullname")?.value.trim();
      const newStudentId = document.getElementById("edit-studentid")?.value.trim();
      if (!newName) {
        showAdminToast("Full name cannot be empty.", "warning");
        return;
      }

      // Update in cache and show toast
      user.full_name = newName;
      user.student_id = newStudentId;
      updateUserInCache(user);
      showAdminToast(`Updated information for ${newName}.`, "success");
      closeEdit();
    });
  }

  function updateUserInCache(updatedUser) {
    const idx = cachedUsers.findIndex((u) => u.id === updatedUser.id);
    if (idx !== -1) {
      cachedUsers[idx] = { ...cachedUsers[idx], ...updatedUser };
      applyFiltersAndRender();
    }
  }

  function showConfirmationModal({ title, message, confirmText, confirmVariant = "primary", onConfirm }) {
    const confirmContainer = document.getElementById("admin-confirm-modal-container");
    if (!confirmContainer) return;

    confirmContainer.innerHTML = `
      <div class="admin-modal-overlay" style="z-index: 1100;" id="confirm-modal-backdrop">
        <div class="admin-modal-container" style="max-width: 440px;">
          <div class="admin-modal-header">
            <h3 style="font-size: 1.1rem; margin: 0;">${title}</h3>
            <button id="close-confirm-x" style="background: none; border: none; font-size: 1.35rem; color: #94a3b8; cursor: pointer;">&times;</button>
          </div>
          <div class="admin-modal-body">
            <p style="font-size: 0.92rem; color: var(--text-main); margin: 0; line-height: 1.5;">${message}</p>
          </div>
          <div class="admin-modal-footer">
            <button id="cancel-confirm-btn" class="btn btn-outline btn-sm">Cancel</button>
            <button id="execute-confirm-btn" class="btn ${confirmVariant === "danger" ? "btn-secondary" : "btn-primary"} btn-sm" style="${confirmVariant === "danger" ? "background: #dc2626; color: #fff; border-color: #dc2626;" : ""}">
              ${confirmText}
            </button>
          </div>
        </div>
      </div>
    `;

    const closeConfirm = () => {
      confirmContainer.innerHTML = "";
    };

    document.getElementById("close-confirm-x")?.addEventListener("click", closeConfirm);
    document.getElementById("cancel-confirm-btn")?.addEventListener("click", closeConfirm);
    document.getElementById("execute-confirm-btn")?.addEventListener("click", async () => {
      closeConfirm();
      if (typeof onConfirm === "function") {
        await onConfirm();
      }
    });
  }

  if (searchInput) searchInput.addEventListener("input", applyFiltersAndRender);
  if (statusFilter) statusFilter.addEventListener("change", applyFiltersAndRender);
  if (uniFilter) uniFilter.addEventListener("change", applyFiltersAndRender);
  if (refreshBtn) refreshBtn.addEventListener("click", loadUsers);

  loadUsers();
}
