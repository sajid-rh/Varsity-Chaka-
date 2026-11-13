import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { fetchWithAuth } from "../../utils/auth.js";

/**
 * Admin Users Overview Page (Phase 3)
 * Displays all registered users with their verification and role status.
 */
export function renderAdminUsersPage() {
  const content = `
    <!-- Top Action Bar -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
      <div>
        <h3 style="font-size: 1.25rem; margin: 0;">Registered Accounts</h3>
        <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0.25rem 0 0 0;">
          All student and administrative profiles currently recorded in the platform database.
        </p>
      </div>

      <div style="display: flex; gap: 0.75rem; align-items: center;">
        <input 
          type="text" 
          id="user-search-input" 
          class="form-control" 
          placeholder="Filter by name, email, or role..." 
          style="max-width: 280px; font-size: 0.88rem; padding: 0.5rem 0.85rem;"
        />
        <button id="user-refresh-btn" class="btn btn-outline btn-sm">Refresh</button>
      </div>
    </div>

    <!-- Users Table Container -->
    <div class="admin-table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Name &amp; Identity</th>
            <th>Email</th>
            <th>University</th>
            <th>Role</th>
            <th>Email Verified</th>
            <th>Status</th>
            <th>Created Date</th>
          </tr>
        </thead>
        <tbody id="admin-users-tbody">
          <tr>
            <td colspan="7" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
              Loading registered users from database...
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div style="margin-top: 1rem; font-size: 0.82rem; color: var(--text-light); text-align: right;" id="user-count-footer">
      Showing live records from database
    </div>
  `;

  return renderAdminLayout("users", content, "User Directory");
}

let cachedUsers = [];

export async function initAdminUsersEvents() {
  initAdminLayoutEvents();

  const tbody = document.getElementById("admin-users-tbody");
  const searchInput = document.getElementById("user-search-input");
  const refreshBtn = document.getElementById("user-refresh-btn");
  const footer = document.getElementById("user-count-footer");

  async function loadUsers() {
    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
            Loading registered users from database...
          </td>
        </tr>
      `;
    }

    try {
      const res = await fetchWithAuth("/api/v1/admin/users");
      if (res.ok) {
        cachedUsers = await res.json();
        renderTableRows(cachedUsers);
      } else {
        if (tbody) {
          tbody.innerHTML = `
            <tr>
              <td colspan="7" style="text-align: center; padding: 2.5rem; color: var(--danger);">
                Failed to load users from backend.
              </td>
            </tr>
          `;
        }
      }
    } catch (e) {
      if (tbody) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" style="text-align: center; padding: 2.5rem; color: var(--danger);">
              Error connecting to backend API.
            </td>
          </tr>
        `;
      }
    }
  }

  function renderTableRows(users) {
    if (!tbody) return;

    if (!users || users.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
            No users match the criteria.
          </td>
        </tr>
      `;
      if (footer) footer.textContent = "0 users found";
      return;
    }

    tbody.innerHTML = users
      .map((u) => {
        const roleBadge =
          u.role === "admin"
            ? `<span class="badge badge-accent" style="font-size: 0.75rem;">Admin</span>`
            : `<span class="badge badge-primary" style="font-size: 0.75rem;">Student</span>`;

        const verifyBadge = u.is_email_verified
          ? `<span class="badge badge-live" style="font-size: 0.75rem;">Verified</span>`
          : `<span class="badge" style="background-color: var(--danger-bg); color: var(--danger); font-size: 0.75rem;">Unverified</span>`;

        const activeBadge = u.is_active
          ? `<span style="color: var(--success); font-weight: 600;">Active</span>`
          : `<span style="color: var(--danger); font-weight: 600;">Inactive</span>`;

        const createdDate = u.created_at ? new Date(u.created_at).toLocaleDateString() : "Recent";

        return `
          <tr>
            <td>
              <div style="font-weight: 700; color: var(--text-main);">${u.full_name}</div>
              <div style="font-size: 0.8rem; color: var(--text-light);">
                ${u.username ? `@${u.username}` : (u.student_id ? `ID: ${u.student_id}` : "")}
              </div>
            </td>
            <td><code>${u.email}</code></td>
            <td>
              <div style="font-weight: 600; color: var(--text-main);">${u.university_name || "DIU"}</div>
            </td>
            <td>${roleBadge}</td>
            <td>${verifyBadge}</td>
            <td>${activeBadge}</td>
            <td style="font-size: 0.85rem; color: var(--text-light);">${createdDate}</td>
          </tr>
        `;
      })
      .join("");

    if (footer) footer.textContent = `Total registered accounts: ${users.length}`;
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const q = searchInput.value.toLowerCase().trim();
      if (!q) {
        renderTableRows(cachedUsers);
        return;
      }
      const filtered = cachedUsers.filter(
        (u) =>
          u.full_name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.username && u.username.toLowerCase().includes(q)) ||
          u.role.toLowerCase().includes(q)
      );
      renderTableRows(filtered);
    });
  }

  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      loadUsers();
    });
  }

  loadUsers();
}

