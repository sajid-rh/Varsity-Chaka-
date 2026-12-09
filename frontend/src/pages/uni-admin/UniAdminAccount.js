import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getUser, fetchWithAuth } from "../../utils/auth.js";

/**
 * University Admin - Account & Support Page
 */
export function renderUniAdminAccountPage() {
  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "Daffodil International University";
  const uniId = user.university_id || 1;
  const displayName = user.full_name || "Campus Administrator";
  const initials = displayName.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2) || "UA";

  const content = `
    <style>
      .vc-acc-shell {
        max-width: 960px;
        display: flex;
        flex-direction: column;
        gap: 1.25rem;
      }
      .vc-acc-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(330px, 1fr));
        gap: 1.25rem;
        align-items: start;
      }
      .vc-acc-card {
        background: var(--bg-card, #ffffff);
        border: 1px solid var(--border-subtle, #e2e8f0);
        border-radius: 14px;
        padding: 1.5rem;
        box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
      }
      .vc-acc-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        padding: 0.7rem 0;
        border-bottom: 1px solid var(--border-subtle, #e2e8f0);
        font-size: 0.84rem;
      }
      .vc-acc-row:last-child {
        border-bottom: none;
        padding-bottom: 0;
      }
      .vc-acc-key {
        color: var(--text-muted, #64748b);
        font-weight: 500;
      }
      .vc-acc-val {
        color: var(--text-main, #0f172a);
        font-weight: 600;
        text-align: right;
      }
      .vc-acc-field {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
      }
      .vc-acc-label {
        font-size: 0.8rem;
        font-weight: 600;
        color: var(--text-main, #0f172a);
      }
      .vc-acc-input-wrap {
        position: relative;
        display: flex;
        align-items: center;
      }
      .vc-acc-input {
        width: 100%;
        height: 40px;
        padding: 0 3.25rem 0 0.75rem;
        font-size: 0.85rem;
        color: var(--text-main, #0f172a);
        background: var(--bg-subtle, #f8fafc);
        border: 1px solid var(--border-subtle, #cbd5e1);
        border-radius: 8px;
        outline: none;
        box-sizing: border-box;
        transition: border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
      }
      .vc-acc-input:focus {
        background: var(--bg-card, #ffffff);
        border-color: #0284c7;
        box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.14);
      }
      .vc-acc-pw-toggle {
        position: absolute;
        right: 0.45rem;
        background: var(--bg-card, #ffffff);
        border: 1px solid var(--border-subtle, #cbd5e1);
        color: var(--text-muted, #64748b);
        font-size: 0.7rem;
        font-weight: 600;
        padding: 0.2rem 0.5rem;
        border-radius: 6px;
        cursor: pointer;
      }
      .vc-acc-submit-btn {
        width: 100%;
        height: 40px;
        border: none;
        border-radius: 8px;
        background: #0284c7;
        color: #ffffff;
        font-size: 0.85rem;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.15s ease;
      }
      .vc-acc-submit-btn:hover {
        background: #0369a1;
      }
    </style>

    <div class="vc-acc-shell">
      <div>
        <h2 style="font-size: 1.35rem; font-weight: 700; color: var(--text-main, #0f172a); margin: 0; letter-spacing: -0.01em;">
          Account &amp; Security Settings
        </h2>
        <p style="font-size: 0.84rem; color: var(--text-muted, #64748b); margin: 0.25rem 0 0 0;">
          Manage your administrator identity and login credentials for <strong style="color: var(--text-main, #0f172a); font-weight: 600;">${uniName}</strong>
        </p>
      </div>

      <div class="vc-acc-grid">
        <!-- Profile Overview Card -->
        <div class="vc-acc-card">
          <div style="display: flex; align-items: center; gap: 0.9rem; padding-bottom: 1.1rem; margin-bottom: 0.35rem; border-bottom: 1px solid var(--border-subtle, #e2e8f0);">
            <div style="width: 48px; height: 48px; border-radius: 50%; background: #0284c7; color: #ffffff; font-weight: 700; font-size: 1rem; display: flex; align-items: center; justify-content: center; flex-shrink: 0; overflow: hidden;">
              ${user.profile_photo ? `<img src="${user.profile_photo}" alt="${displayName}" style="width: 100%; height: 100%; object-fit: cover;" />` : initials}
            </div>
            <div style="min-width: 0;">
              <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-main, #0f172a); margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${displayName}</h3>
              <div style="font-size: 0.78rem; color: var(--text-muted, #64748b); margin-top: 0.15rem;">${user.email || "uniadmin@institution.edu.bd"}</div>
            </div>
          </div>

          <div>
            <div class="vc-acc-row">
              <span class="vc-acc-key">Username</span>
              <span class="vc-acc-val" style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; color: #0284c7;">${user.username || "DIU"}</span>
            </div>
            <div class="vc-acc-row">
              <span class="vc-acc-key">Role</span>
              <span class="vc-acc-val">
                <span style="display: inline-block; padding: 0.18rem 0.55rem; border-radius: 9999px; font-size: 0.72rem; font-weight: 600; background: rgba(2, 132, 199, 0.1); color: #0284c7;">University Administrator</span>
              </span>
            </div>
            <div class="vc-acc-row">
              <span class="vc-acc-key">Institution</span>
              <span class="vc-acc-val">${uniName}</span>
            </div>
            <div class="vc-acc-row">
              <span class="vc-acc-key">Tenant ID</span>
              <span class="vc-acc-val" style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;">#${uniId}</span>
            </div>
          </div>
        </div>

        <!-- Password Update Card -->
        <div class="vc-acc-card">
          <div style="padding-bottom: 0.9rem; margin-bottom: 1.1rem; border-bottom: 1px solid var(--border-subtle, #e2e8f0);">
            <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-main, #0f172a); margin: 0;">Update Password</h3>
            <p style="font-size: 0.78rem; color: var(--text-muted, #64748b); margin: 0.2rem 0 0 0;">Use at least 6 characters to keep your campus portal secure.</p>
          </div>
          <form id="uni-change-pw-form" style="display: flex; flex-direction: column; gap: 0.95rem;">
            <div class="vc-acc-field">
              <label for="curr-password" class="vc-acc-label">Current Password</label>
              <div class="vc-acc-input-wrap">
                <input type="password" id="curr-password" class="vc-acc-input" required placeholder="Enter current password" />
                <button type="button" class="vc-acc-pw-toggle" data-pw-target="curr-password">Show</button>
              </div>
            </div>
            <div class="vc-acc-field">
              <label for="new-password" class="vc-acc-label">New Password</label>
              <div class="vc-acc-input-wrap">
                <input type="password" id="new-password" class="vc-acc-input" required placeholder="Minimum 6 characters" />
                <button type="button" class="vc-acc-pw-toggle" data-pw-target="new-password">Show</button>
              </div>
            </div>
            <div class="vc-acc-field">
              <label for="confirm-password" class="vc-acc-label">Confirm New Password</label>
              <div class="vc-acc-input-wrap">
                <input type="password" id="confirm-password" class="vc-acc-input" required placeholder="Repeat new password" />
                <button type="button" class="vc-acc-pw-toggle" data-pw-target="confirm-password">Show</button>
              </div>
            </div>
            <div style="padding-top: 0.25rem;">
              <button type="submit" class="vc-acc-submit-btn">Change Password</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  return renderUniAdminLayout("uni-account", content, "Account & Security | University Admin");
}

export function initUniAdminAccountEvents() {
  initUniAdminLayoutEvents();

  document.querySelectorAll(".vc-acc-pw-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-pw-target");
      const input = targetId ? document.getElementById(targetId) : null;
      if (!input) return;
      const isPw = input.type === "password";
      input.type = isPw ? "text" : "password";
      btn.textContent = isPw ? "Hide" : "Show";
    });
  });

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
