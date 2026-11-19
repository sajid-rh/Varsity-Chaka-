import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getUser, fetchWithAuth } from "../../utils/auth.js";

/**
 * University Admin - Account & Support Page
 */
export function renderUniAdminAccountPage() {
  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "Daffodil International University";

  const content = `
    <!-- Top Action Toolbar -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.75rem;">
      <div>
        <h2 style="font-size: 1.25rem; font-weight: 800; color: var(--text-primary); margin: 0;">Administrator Account & Security</h2>
        <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0.2rem 0 0 0;">Manage your security credentials for <strong>${uniName}</strong></p>
      </div>
    </div>

    <!-- Security & Profile Card -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 1.25rem; max-width: 900px;">
      <!-- Profile Card -->
      <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 1.5rem;">
        <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-primary); margin-top: 0; margin-bottom: 1rem;">Administrator Profile</h3>
        <div style="font-size: 0.82rem; color: var(--text-secondary); line-height: 1.8;">
          <div><strong>Account Name:</strong> ${user.full_name || 'DIU Campus Administrator'}</div>
          <div><strong>Username:</strong> <span style="font-family: monospace; color: var(--color-primary); font-weight: 700;">${user.username || 'DIU'}</span></div>
          <div><strong>Email:</strong> ${user.email || 'uniadmin.diu@diu.edu.bd'}</div>
          <div><strong>Assigned Role:</strong> <span class="badge" style="background: rgba(13, 148, 136, 0.1); color: var(--color-primary); font-size: 0.7rem;">University Administrator</span></div>
          <div><strong>Tenant Scope:</strong> ${uniName} (ID: 1)</div>
        </div>
      </div>

      <!-- Password Change Card -->
      <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 1.5rem;">
        <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-primary); margin-top: 0; margin-bottom: 1rem;">Update Password</h3>
        <form id="uni-change-pw-form">
          <div style="margin-bottom: 0.85rem;">
            <label style="font-size: 0.75rem; font-weight: 600; display: block; margin-bottom: 0.25rem;">Current Password *</label>
            <input type="password" id="curr-password" class="form-input" required placeholder="••••••••" style="width: 100%; font-size: 0.82rem;" />
          </div>
          <div style="margin-bottom: 0.85rem;">
            <label style="font-size: 0.75rem; font-weight: 600; display: block; margin-bottom: 0.25rem;">New Password *</label>
            <input type="password" id="new-password" class="form-input" required placeholder="Minimum 6 characters" style="width: 100%; font-size: 0.82rem;" />
          </div>
          <div style="margin-bottom: 1.25rem;">
            <label style="font-size: 0.75rem; font-weight: 600; display: block; margin-bottom: 0.25rem;">Confirm New Password *</label>
            <input type="password" id="confirm-password" class="form-input" required placeholder="Repeat new password" style="width: 100%; font-size: 0.82rem;" />
          </div>
          <button type="submit" class="btn btn-primary btn-sm" style="width: 100%;">Change Password</button>
        </form>
      </div>
    </div>
  `;

  return renderUniAdminLayout("uni-account", content, "Account & Security | University Admin");
}

export function initUniAdminAccountEvents() {
  initUniAdminLayoutEvents();

  const form = document.getElementById("uni-change-pw-form");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const curr = document.getElementById("curr-password").value;
      const newP = document.getElementById("new-password").value;
      const conf = document.getElementById("confirm-password").value;

      if (newP !== conf) {
        showAdminToast("New passwords do not match!", "error");
        return;
      }
      if (newP.length < 6) {
        showAdminToast("Password must be at least 6 characters.", "error");
        return;
      }

      try {
        const res = await fetchWithAuth("/api/v1/users/change-password", {
          method: "POST",
          body: JSON.stringify({ current_password: curr, new_password: newP })
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.detail || "Failed to update password");
        }
        showAdminToast("Password updated successfully!", "success");
        form.reset();
      } catch (err) {
        showAdminToast(err.message, "error");
      }
    });
  }
}
