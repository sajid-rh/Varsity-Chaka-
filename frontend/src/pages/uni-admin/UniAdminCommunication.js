import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { UniAdminService } from "../../services/uniAdminService.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getUser } from "../../utils/auth.js";

/**
 * University Admin - Communication Center Page
 */
export function renderUniAdminCommunicationPage() {
  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "Daffodil International University";

  const content = `
    <!-- Top Action Toolbar -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.75rem;">
      <div>
        <h2 style="font-size: 1.25rem; font-weight: 800; color: var(--text-primary); margin: 0;">Campus Communication & Broadcasts</h2>
        <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0.2rem 0 0 0;">Campus alerts, ride bulletins & emergency notices for <strong>${uniName}</strong></p>
      </div>
      <div style="display: flex; gap: 0.5rem;">
        <button id="uni-comm-refresh-btn" class="btn btn-outline btn-sm" style="display: inline-flex; align-items: center; gap: 0.35rem;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
          Refresh
        </button>
        <button id="uni-new-broadcast-btn" class="btn btn-primary btn-sm" style="display: inline-flex; align-items: center; gap: 0.35rem;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
          New Campus Broadcast
        </button>
      </div>
    </div>

    <!-- Announcements Feed Card -->
    <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 1.25rem; margin-bottom: 1.25rem;">
      <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-primary); margin-top: 0; margin-bottom: 1rem;">Active Campus Broadcasts & Alerts</h3>
      <div id="uni-announcements-feed" style="display: flex; flex-direction: column; gap: 0.85rem;">
        <div style="text-align: center; color: var(--text-muted); padding: 1.5rem;">Loading announcements...</div>
      </div>
    </div>

    <!-- Create Broadcast Modal -->
    <div id="uni-broadcast-modal" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 9999; align-items: center; justify-content: center;">
      <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); width: 95%; max-width: 500px; padding: 1.5rem;">
        <h3 style="font-size: 1.1rem; font-weight: 700; margin-top: 0; color: var(--text-primary); margin-bottom: 1rem;">Send Campus Broadcast</h3>
        <form id="uni-broadcast-form">
          <div style="margin-bottom: 0.85rem;">
            <label style="font-size: 0.75rem; font-weight: 600; display: block; margin-bottom: 0.25rem;">Broadcast Title *</label>
            <input type="text" id="broadcast-title" class="form-input" required placeholder="e.g. Helmet Check Mandatory at Gate 1" style="width: 100%; font-size: 0.82rem;" />
          </div>
          <div style="margin-bottom: 0.85rem;">
            <label style="font-size: 0.75rem; font-weight: 600; display: block; margin-bottom: 0.25rem;">Target Audience</label>
            <select id="broadcast-target" class="form-select" style="width: 100%; font-size: 0.82rem;">
              <option value="all">All Campus Commuters (Students & Riders)</option>
              <option value="riders">Registered Riders Only</option>
              <option value="passengers">Student Passengers Only</option>
            </select>
          </div>
          <div style="margin-bottom: 1.25rem;">
            <label style="font-size: 0.75rem; font-weight: 600; display: block; margin-bottom: 0.25rem;">Message Content *</label>
            <textarea id="broadcast-content" class="form-input" rows="4" required placeholder="Write clear operational guidelines or announcements..." style="width: 100%; font-size: 0.82rem;"></textarea>
          </div>
          <div style="display: flex; justify-content: flex-end; gap: 0.5rem;">
            <button type="button" id="broadcast-cancel" class="btn btn-outline btn-sm">Cancel</button>
            <button type="submit" class="btn btn-primary btn-sm">Dispatch Broadcast</button>
          </div>
        </form>
      </div>
    </div>
  `;

  return renderUniAdminLayout("uni-communication", content, "Communication Center | University Admin");
}

export function initUniAdminCommunicationEvents() {
  initUniAdminLayoutEvents();

  const feed = document.getElementById("uni-announcements-feed");
  const refreshBtn = document.getElementById("uni-comm-refresh-btn");
  const newBtn = document.getElementById("uni-new-broadcast-btn");
  const modal = document.getElementById("uni-broadcast-modal");
  const cancelBtn = document.getElementById("broadcast-cancel");
  const form = document.getElementById("uni-broadcast-form");

  async function loadAnnouncements() {
    if (!feed) return;
    feed.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 1.5rem;">Loading announcements...</div>`;

    try {
      const data = await UniAdminService.getAnnouncements();
      const items = data.announcements || [];

      if (items.length === 0) {
        feed.innerHTML = `
          <div style="padding: 1.25rem; border-radius: var(--radius-md); background: rgba(13, 148, 136, 0.05); border: 1px dashed rgba(13, 148, 136, 0.25); text-align: center;">
            <div style="font-weight: 700; color: var(--color-primary); margin-bottom: 0.25rem;">No active broadcasts posted.</div>
            <div style="font-size: 0.78rem; color: var(--text-muted);">Use the "New Campus Broadcast" button to announce ride updates, safety alerts, or corridor notices.</div>
          </div>
        `;
        return;
      }

      feed.innerHTML = items.map(a => `
        <div style="padding: 1rem 1.15rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-surface);">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.4rem;">
            <div style="font-weight: 700; font-size: 0.92rem; color: var(--text-primary);">${a.title}</div>
            <span class="badge" style="background: rgba(13, 148, 136, 0.1); color: var(--color-primary); font-size: 0.68rem;">${a.target_audience || 'All Commuters'}</span>
          </div>
          <p style="font-size: 0.8rem; color: var(--text-secondary); margin: 0 0 0.5rem 0; line-height: 1.5;">${a.content}</p>
          <div style="font-size: 0.7rem; color: var(--text-muted);">Posted by Campus Administrator • ${a.created_at ? new Date(a.created_at).toLocaleString() : 'Just now'}</div>
        </div>
      `).join("");

    } catch (err) {
      console.error(err);
      feed.innerHTML = `<div style="text-align: center; color: #ef4444; padding: 1.5rem;">Failed to load broadcasts: ${err.message}</div>`;
    }
  }

  if (newBtn && modal) {
    newBtn.addEventListener("click", () => {
      modal.style.display = "flex";
    });
  }

  if (cancelBtn && modal) {
    cancelBtn.addEventListener("click", () => {
      modal.style.display = "none";
    });
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const payload = {
          title: document.getElementById("broadcast-title").value.trim(),
          target_audience: document.getElementById("broadcast-target").value,
          content: document.getElementById("broadcast-content").value.trim(),
        };
        await UniAdminService.createAnnouncement(payload);
        showAdminToast("Broadcast published to campus portal!", "success");
        if (modal) modal.style.display = "none";
        form.reset();
        loadAnnouncements();
      } catch (err) {
        showAdminToast(err.message, "error");
      }
    });
  }

  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      loadAnnouncements();
      showAdminToast("Refreshing broadcasts...", "info");
    });
  }

  loadAnnouncements();
}
