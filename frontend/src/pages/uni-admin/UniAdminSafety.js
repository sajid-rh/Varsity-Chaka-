import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { UniAdminService } from "../../services/uniAdminService.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getUser } from "../../utils/auth.js";

/**
 * University Admin - Trust & Safety Oversight Page
 */
export function renderUniAdminSafetyPage() {
  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "Daffodil International University";

  const content = `
    <!-- Top Action Toolbar -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.75rem;">
      <div>
        <h2 style="font-size: 1.25rem; font-weight: 800; color: var(--text-primary); margin: 0;">Trust & Safety Oversight</h2>
        <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0.2rem 0 0 0;">Incident monitoring, SOS logs & safety investigation for <strong>${uniName}</strong></p>
      </div>
      <div style="display: flex; gap: 0.5rem;">
        <button id="uni-safety-refresh-btn" class="btn btn-outline btn-sm" style="display: inline-flex; align-items: center; gap: 0.35rem;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
          Refresh Feed
        </button>
      </div>
    </div>

    <!-- Safety Stats Bar -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.85rem; margin-bottom: 1.25rem;">
      <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 0.85rem 1rem;">
        <div style="font-size: 0.72rem; color: var(--text-muted); font-weight: 600;">CAMPUS SAFETY SCORE</div>
        <div style="font-size: 1.4rem; font-weight: 800; color: #10b981;">100%</div>
      </div>
      <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 0.85rem 1rem;">
        <div style="font-size: 0.72rem; color: var(--text-muted); font-weight: 600;">ACTIVE SOS ALERTS</div>
        <div style="font-size: 1.4rem; font-weight: 800; color: #10b981;">0 Active</div>
      </div>
      <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 0.85rem 1rem;">
        <div style="font-size: 0.72rem; color: var(--text-muted); font-weight: 600;">RESOLVED CASES</div>
        <div style="font-size: 1.4rem; font-weight: 800; color: var(--color-primary);" id="safety-resolved-count">--</div>
      </div>
    </div>

    <!-- Incidents Table Card -->
    <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 0;">
      <div class="table-responsive">
        <table class="table admin-table" style="width: 100%; font-size: 0.82rem; margin: 0;">
          <thead>
            <tr>
              <th>Case ID</th>
              <th>Incident Category</th>
              <th>Reported By</th>
              <th>Description / Details</th>
              <th>Report Date</th>
              <th>Status</th>
              <th style="text-align: right;">Action</th>
            </tr>
          </thead>
          <tbody id="uni-safety-table-body">
            <tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">Loading safety records...</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Resolve Modal -->
    <div id="uni-resolve-modal" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 9999; align-items: center; justify-content: center;">
      <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); width: 95%; max-width: 480px; padding: 1.5rem;">
        <h3 style="font-size: 1.05rem; font-weight: 700; margin-top: 0; color: var(--text-primary); margin-bottom: 0.5rem;">Resolve Safety Incident</h3>
        <p style="font-size: 0.78rem; color: var(--text-muted); margin-bottom: 1rem;">Enter resolution notes and campus administrative action taken.</p>
        <textarea id="uni-resolve-notes" class="form-input" rows="3" placeholder="e.g. Spoke with both rider and passenger. Warning issued to rider." style="width: 100%; font-size: 0.82rem; margin-bottom: 1rem;"></textarea>
        <div style="display: flex; justify-content: flex-end; gap: 0.5rem;">
          <button id="uni-resolve-cancel" class="btn btn-outline btn-sm">Cancel</button>
          <button id="uni-resolve-confirm" class="btn btn-primary btn-sm">Mark Resolved</button>
        </div>
      </div>
    </div>
  `;

  return renderUniAdminLayout("uni-safety", content, "Trust & Safety | University Admin");
}

export function initUniAdminSafetyEvents() {
  initUniAdminLayoutEvents();

  const tbody = document.getElementById("uni-safety-table-body");
  const refreshBtn = document.getElementById("uni-safety-refresh-btn");
  const resolveModal = document.getElementById("uni-resolve-modal");
  const resolveNotes = document.getElementById("uni-resolve-notes");
  const resolveConfirm = document.getElementById("uni-resolve-confirm");
  const resolveCancel = document.getElementById("uni-resolve-cancel");

  let activeIncidentId = null;

  async function loadIncidents() {
    if (!tbody) return;
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">Fetching incidents...</td></tr>`;

    try {
      const res = await UniAdminService.getSafetyIncidents();
      const items = res.items || [];

      const resolvedCountEl = document.getElementById("safety-resolved-count");
      if (resolvedCountEl) resolvedCountEl.textContent = items.filter(i => i.status === "resolved").length;

      if (items.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: #10b981; font-weight: 600; padding: 1.5rem;">✓ No safety incidents reported on campus corridors!</td></tr>`;
        return;
      }

      tbody.innerHTML = items.map(inc => `
        <tr>
          <td style="font-family: monospace; font-weight: 700; color: #ef4444;">#INC-${inc.id}</td>
          <td><span class="badge" style="background: rgba(239, 68, 68, 0.1); color: #ef4444; font-size: 0.72rem;">${inc.category || 'General Safety'}</span></td>
          <td style="font-weight: 600; color: var(--text-primary);">${inc.reporter_name || 'Campus Student'}</td>
          <td style="color: var(--text-secondary); max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${inc.description || 'No description'}</td>
          <td style="font-size: 0.75rem; color: var(--text-muted);">${inc.created_at ? new Date(inc.created_at).toLocaleDateString() : 'Recent'}</td>
          <td>
            <span class="badge" style="background: ${inc.status === 'resolved' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'}; color: ${inc.status === 'resolved' ? '#10b981' : '#ef4444'}; font-size: 0.72rem;">
              ${inc.status}
            </span>
          </td>
          <td style="text-align: right;">
            ${inc.status !== 'resolved' ? `
              <button class="btn btn-primary btn-sm uni-resolve-btn" data-id="${inc.id}" style="font-size: 0.68rem; padding: 0.15rem 0.45rem;">Resolve</button>
            ` : `
              <span style="font-size: 0.72rem; color: #10b981; display: inline-flex; align-items: center; gap: 3px;"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>Resolved</span>
            `}
          </td>
        </tr>
      `).join("");

      tbody.querySelectorAll(".uni-resolve-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          activeIncidentId = btn.getAttribute("data-id");
          if (resolveNotes) resolveNotes.value = "";
          if (resolveModal) resolveModal.style.display = "flex";
        });
      });

    } catch (err) {
      console.error(err);
      tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: #ef4444; padding: 1.5rem;">Failed to load safety records: ${err.message}</td></tr>`;
    }
  }

  if (resolveCancel && resolveModal) {
    resolveCancel.addEventListener("click", () => {
      resolveModal.style.display = "none";
      activeIncidentId = null;
    });
  }

  if (resolveConfirm && resolveModal) {
    resolveConfirm.addEventListener("click", async () => {
      if (!activeIncidentId) return;
      const notes = resolveNotes ? resolveNotes.value.trim() : "Investigated and closed by campus administrator.";
      try {
        await UniAdminService.resolveIncident(activeIncidentId, notes);
        showAdminToast("Safety incident marked as resolved!", "success");
        resolveModal.style.display = "none";
        activeIncidentId = null;
        loadIncidents();
      } catch (err) {
        showAdminToast(err.message, "error");
      }
    });
  }

  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      loadIncidents();
      showAdminToast("Refreshing safety records...", "info");
    });
  }

  loadIncidents();
}
