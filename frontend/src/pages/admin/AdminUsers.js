import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { fetchWithAuth, getUser } from "../../utils/auth.js";
import { showAdminToast } from "../../utils/adminToast.js";

/**
 * Admin Users Management View (Phase 3 Expanded)
 * Supports All Users, Students, Riders, and Admins with search, detail modal, and live status actions.
 */
export function renderAdminUsersPage(presetFilter = "all") {
  const activeSidebarTab =
    presetFilter === "students"
      ? "users-students"
      : presetFilter === "riders"
      ? "users-riders"
      : presetFilter === "admins"
      ? "users-admins"
      : "users";

  const title =
    presetFilter === "students"
      ? "Students & Passengers"
      : presetFilter === "riders"
      ? "Registered Campus Riders"
      : presetFilter === "admins"
      ? "Platform Administrators"
      : "User Directory";

  const content = `
    <!-- Top Action & Filter Bar -->
    <div class="admin-filter-bar">
      <div>
        <h3 style="font-size: 1.25rem; margin: 0;">${title}</h3>
        <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0.25rem 0 0 0;">
          Inspect, manage, and verify student and staff accounts across university tenants.
        </p>
      </div>

      <div style="display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap;">
        <!-- In-page Role Filter Tabs -->
        <div class="admin-filter-tabs">
          <button class="admin-filter-tab ${presetFilter === "all" ? "active" : ""}" data-filter="all">All</button>
          <button class="admin-filter-tab ${presetFilter === "students" ? "active" : ""}" data-filter="students">Students</button>
          <button class="admin-filter-tab ${presetFilter === "riders" ? "active" : ""}" data-filter="riders">Riders</button>
          <button class="admin-filter-tab ${presetFilter === "admins" ? "active" : ""}" data-filter="admins">Admins</button>
        </div>

        <button id="user-refresh-btn" class="btn btn-outline btn-sm" style="display: flex; align-items: center; gap: 0.4rem;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
          <span>Refresh</span>
        </button>
      </div>
    </div>

    <!-- Search & Status Filter Controls -->
    <div style="display: flex; gap: 0.75rem; margin-bottom: 1.25rem; flex-wrap: wrap;">
      <div style="flex: 1; min-width: 260px;">
        <input 
          type="text" 
          id="user-search-input" 
          class="form-control" 
          placeholder="Search by full name, email, student ID, or username..." 
          style="font-size: 0.88rem; padding: 0.55rem 0.9rem;"
        />
      </div>
      <div style="width: 200px;">
        <select id="user-status-filter" class="form-control" style="font-size: 0.88rem; padding: 0.55rem 0.9rem;">
          <option value="all">All Statuses</option>
          <option value="active">Active Only</option>
          <option value="suspended">Suspended Only</option>
          <option value="verified">Verified Email</option>
          <option value="unverified">Unverified Email</option>
        </select>
      </div>
    </div>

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
              Loading accounts from database...
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div style="margin-top: 1rem; display: flex; justify-content: space-between; align-items: center; font-size: 0.82rem; color: var(--text-light);">
      <div id="user-count-footer">Showing records from database</div>
      <div>Security: Institutional Domain Enforced</div>
    </div>

    <!-- User Detail Modal Container -->
    <div id="admin-user-modal-container"></div>

    <!-- Confirmation Dialog Container -->
    <div id="admin-confirm-modal-container"></div>
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

let cachedUsers = [];
let currentFilter = "all";

export async function initAdminUsersEvents(initialFilter = "all") {
  initAdminLayoutEvents();
  currentFilter = initialFilter;

  const tbody = document.getElementById("admin-users-tbody");
  const searchInput = document.getElementById("user-search-input");
  const statusFilter = document.getElementById("user-status-filter");
  const refreshBtn = document.getElementById("user-refresh-btn");
  const footer = document.getElementById("user-count-footer");
  const filterTabs = document.querySelectorAll(".admin-filter-tab");

  // Tab switcher
  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      filterTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      currentFilter = tab.getAttribute("data-filter") || "all";
      applyFiltersAndRender();
    });
  });

  async function loadUsers() {
    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
            <div style="display: inline-block; margin-bottom: 0.5rem;">
              <span class="pulse-dot"></span>
            </div>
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

    // 1. Role Filter
    if (currentFilter === "students") {
      filtered = filtered.filter((u) => u.role === "student");
    } else if (currentFilter === "riders") {
      filtered = filtered.filter((u) => u.is_rider === true);
    } else if (currentFilter === "admins") {
      filtered = filtered.filter((u) => ["admin", "super_admin", "university_admin"].includes(u.role));
    }

    // 2. Status Dropdown Filter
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

    // 3. Search Query Filter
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
              <button class="btn btn-outline btn-sm view-user-btn" data-id="${u.id}" style="font-size: 0.78rem; padding: 0.3rem 0.65rem;">
                Details
              </button>
            </td>
          </tr>
        `;
      })
      .join("");

    if (footer) footer.textContent = `Showing ${users.length} of ${cachedUsers.length} total registered accounts`;

    // Attach click events to detail buttons
    document.querySelectorAll(".view-user-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const userId = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        openUserDetailModal(userId);
      });
    });
  }

  // Open User Detail Modal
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
            <button id="close-modal-x-btn" style="background: none; border: none; font-size: 1.35rem; color: #94a3b8; cursor: pointer; line-height: 1;">&times;</button>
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

    // Close modal handlers
    const closeModal = () => {
      modalContainer.innerHTML = "";
    };

    document.getElementById("close-modal-x-btn")?.addEventListener("click", closeModal);
    document.getElementById("close-modal-btn")?.addEventListener("click", closeModal);
    document.getElementById("user-modal-backdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "user-modal-backdrop") closeModal();
    });

    // Action: Manual Verify Email
    document.getElementById("btn-manual-verify")?.addEventListener("click", () => {
      showConfirmationModal({
        title: "Verify Student Email",
        message: `Are you sure you want to manually mark <strong>${user.email}</strong> as verified?`,
        confirmText: "Verify Email",
        confirmVariant: "primary",
        onConfirm: async () => {
          try {
            const res = await fetchWithAuth(`/api/v1/admin/users/${user.id}/verify-email`, {
              method: "POST",
            });
            if (res.ok) {
              const updated = await res.json();
              showAdminToast(`Email for ${user.full_name} marked as verified.`, "success");
              updateUserInCache(updated);
              closeModal();
            } else {
              const err = await res.json();
              showAdminToast(err?.detail || "Failed to verify email.", "error");
            }
          } catch (e) {
            showAdminToast("Network error verifying email.", "error");
          }
        },
      });
    });

    // Action: Toggle Status (Suspend / Reactivate)
    document.getElementById("btn-toggle-status")?.addEventListener("click", () => {
      const newStatus = !user.is_active;
      const actionName = newStatus ? "Reactivate" : "Suspend";
      const variant = newStatus ? "primary" : "danger";

      showConfirmationModal({
        title: `${actionName} Account`,
        message: newStatus
          ? `Reactivate <strong>${user.full_name}</strong>? The user will be able to sign in.`
          : `Are you sure you want to suspend <strong>${user.full_name}</strong>? They will be immediately blocked from signing into Varsity Chaka.`,
        confirmText: actionName,
        confirmVariant: variant,
        onConfirm: async () => {
          try {
            const res = await fetchWithAuth(`/api/v1/admin/users/${user.id}/status`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ is_active: newStatus }),
            });
            if (res.ok) {
              const updated = await res.json();
              showAdminToast(`Account ${actionName.toLowerCase()}d successfully.`, "success");
              updateUserInCache(updated);
              closeModal();
            } else {
              const err = await res.json();
              showAdminToast(err?.error?.message || err?.detail || `Failed to ${actionName.toLowerCase()} account.`, "error");
            }
          } catch (e) {
            showAdminToast("Network error updating status.", "error");
          }
        },
      });
    });

    // Action: Toggle Role
    document.getElementById("btn-toggle-role")?.addEventListener("click", () => {
      const targetRole = user.role === "student" ? "admin" : "student";
      const actionName = targetRole === "admin" ? "Promote to Admin" : "Demote to Student";

      showConfirmationModal({
        title: actionName,
        message:
          targetRole === "admin"
            ? `Grant administrator access to <strong>${user.full_name}</strong>? They will have administrative access to the platform.`
            : `Demote <strong>${user.full_name}</strong> to standard student peer?`,
        confirmText: actionName,
        confirmVariant: "primary",
        onConfirm: async () => {
          try {
            const res = await fetchWithAuth(`/api/v1/admin/users/${user.id}/role`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ role: targetRole }),
            });
            if (res.ok) {
              const updated = await res.json();
              showAdminToast(`Role for ${user.full_name} updated to ${targetRole}.`, "success");
              updateUserInCache(updated);
              closeModal();
            } else {
              const err = await res.json();
              showAdminToast(err?.error?.message || err?.detail || "Failed to update role.", "error");
            }
          } catch (e) {
            showAdminToast("Network error updating role.", "error");
          }
        },
      });
    });
  }

  function updateUserInCache(updatedUser) {
    const idx = cachedUsers.findIndex((u) => u.id === updatedUser.id);
    if (idx !== -1) {
      cachedUsers[idx] = { ...cachedUsers[idx], ...updatedUser };
      applyFiltersAndRender();
    }
  }

  // Confirmation modal helper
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

  // Listeners
  if (searchInput) {
    searchInput.addEventListener("input", applyFiltersAndRender);
  }
  if (statusFilter) {
    statusFilter.addEventListener("change", applyFiltersAndRender);
  }
  if (refreshBtn) {
    refreshBtn.addEventListener("click", loadUsers);
  }

  loadUsers();
}
