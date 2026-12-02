import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { UniAdminService } from "../../services/uniAdminService.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getUser } from "../../utils/auth.js";

/**
 * University Admin - Governance & Administration Page
 */
export function renderUniAdminGovernancePage() {
  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "Daffodil International University";

  const content = `
    <!-- Top Action Toolbar -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.75rem;">
      <div>
        <h2 style="font-size: 1.25rem; font-weight: 800; color: var(--text-primary); margin: 0;">University Administration & Governance</h2>
        <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0.2rem 0 0 0;">Campus administrators & authorized officers for <strong>${uniName}</strong></p>
      </div>
    </div>

    <!-- Governance Cards -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 1.25rem; margin-bottom: 1.5rem;">
      <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 1.25rem;">
        <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem;">
          <div style="width: 40px; height: 40px; border-radius: 8px; background: rgba(13, 148, 136, 0.15); color: var(--color-primary); display: flex; align-items: center; justify-content: center; font-weight: 800;">
            DIU
          </div>
          <div>
            <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-primary); margin: 0;">Campus Transport Cell</h3>
            <span class="badge" style="background: rgba(16, 185, 129, 0.1); color: #10b981; font-size: 0.68rem;">Authorized Administrative Body</span>
          </div>
        </div>
        <div style="font-size: 0.8rem; color: var(--text-secondary); line-height: 1.6;">
          <div><strong>Designated Administrator:</strong> ${user.full_name || 'DIU Campus Administrator'}</div>
          <div><strong>Primary Username:</strong> <span style="font-family: monospace; color: var(--color-primary);">${user.username || 'DIU'}</span></div>
          <div><strong>Official Email:</strong> ${user.email || 'uniadmin.diu@diu.edu.bd'}</div>
          <div><strong>Tenant Scope:</strong> Daffodil International University (Tenant ID: 1)</div>
        </div>
      </div>

      <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 1.25rem;">
        <h3 style="font-size: 0.95rem; font-weight: 700; color: var(--text-primary); margin-top: 0; margin-bottom: 0.75rem;">Institutional Authority Matrix</h3>
        <ul style="font-size: 0.8rem; color: var(--text-secondary); line-height: 1.8; padding-left: 1.2rem; margin: 0;">
          <li style="list-style: none; display: flex; align-items: center; gap: 4px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" style="vertical-align: -1px; margin-right: 5px;"><polyline points="20 6 9 17 4 12"/></svg><strong>Student Verification:</strong> Authorize student access via institutional ID</li>
          <li style="list-style: none; display: flex; align-items: center; gap: 4px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" style="vertical-align: -1px; margin-right: 5px;"><polyline points="20 6 9 17 4 12"/></svg><strong>Rider Certification:</strong> Validate BRTA licenses and motorcycle plates</li>
          <li style="list-style: none; display: flex; align-items: center; gap: 4px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" style="vertical-align: -1px; margin-right: 5px;"><polyline points="20 6 9 17 4 12"/></svg><strong>Safety Oversight:</strong> Manage campus emergency responses and incident reports</li>
          <li style="list-style: none; display: flex; align-items: center; gap: 4px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" style="vertical-align: -1px; margin-right: 5px;"><polyline points="20 6 9 17 4 12"/></svg><strong>Broadcast Communication:</strong> Dispatch alerts to registered university commuters</li>
        </ul>
      </div>
    </div>
  `;

  return renderUniAdminLayout("uni-governance", content, "Governance | University Admin");
}

export function initUniAdminGovernanceEvents() {
  initUniAdminLayoutEvents();
}
