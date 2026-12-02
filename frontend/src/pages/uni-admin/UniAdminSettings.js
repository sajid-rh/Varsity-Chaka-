import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { UniAdminService } from "../../services/uniAdminService.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getUser } from "../../utils/auth.js";

/**
 * University Admin - University Settings Page
 */
export function renderUniAdminSettingsPage() {
  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "Daffodil International University";

  const content = `
    <!-- Top Action Toolbar -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.75rem;">
      <div>
        <h2 style="font-size: 1.25rem; font-weight: 800; color: var(--text-primary); margin: 0;">Institutional Settings & Policies</h2>
        <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0.2rem 0 0 0;">Campus operational rules, domain validation & ride parameters for <strong>${uniName}</strong></p>
      </div>
    </div>

    <!-- Settings Form Card -->
    <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 1.5rem; max-width: 750px;">
      <form id="uni-settings-form">
        <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-primary); margin-top: 0; margin-bottom: 1rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem;">
          Campus Mobility Parameters
        </h3>

        <div style="margin-bottom: 1rem;">
          <label style="font-size: 0.8rem; font-weight: 600; display: block; margin-bottom: 0.35rem;">Institutional Email Domain Allowed</label>
          <input type="text" id="settings-domain" class="form-input" value="diu.edu.bd" style="width: 100%; font-size: 0.82rem; font-family: monospace;" />
          <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 0.25rem;">Only users with this email domain can register under this university tenant.</div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1rem;">
          <div>
            <label style="font-size: 0.8rem; font-weight: 600; display: block; margin-bottom: 0.35rem;">Daily Service Start Time</label>
            <input type="time" id="settings-start-time" class="form-input" value="07:00" style="width: 100%; font-size: 0.82rem;" />
          </div>
          <div>
            <label style="font-size: 0.8rem; font-weight: 600; display: block; margin-bottom: 0.35rem;">Daily Service End Time</label>
            <input type="time" id="settings-end-time" class="form-input" value="21:30" style="width: 100%; font-size: 0.82rem;" />
          </div>
        </div>

        <div style="margin-bottom: 1rem;">
          <label style="font-size: 0.8rem; font-weight: 600; display: block; margin-bottom: 0.35rem;">Max Fare-Share Surcharge Cap (BDT)</label>
          <input type="number" id="settings-max-fare" class="form-input" value="80" style="width: 100%; font-size: 0.82rem;" />
          <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 0.25rem;">Prevents commercial overcharging between students on campus corridors.</div>
        </div>

        <div style="margin-bottom: 1.5rem;">
          <label style="display: flex; align-items: center; gap: 0.5rem; font-size: 0.82rem; cursor: pointer;">
            <input type="checkbox" id="settings-helmet-mandatory" checked style="width: 16px; height: 16px;" />
            <span style="font-weight: 600; color: var(--text-primary);">Mandatory Helmet Rule Enforcement for Passengers</span>
          </label>
          <div style="font-size: 0.72rem; color: var(--text-muted); margin-left: 1.5rem; margin-top: 0.15rem;">Campus security will inspect extra helmet at security gates.</div>
        </div>

        <div style="display: flex; justify-content: flex-end;">
          <button type="submit" class="btn btn-primary btn-sm" style="display: inline-flex; align-items: center; gap: 0.35rem;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
            Save Institutional Settings
          </button>
        </div>
      </form>
    </div>
  `;

  return renderUniAdminLayout("uni-settings", content, "Settings | University Admin");
}

export function initUniAdminSettingsEvents() {
  initUniAdminLayoutEvents();

  const form = document.getElementById("uni-settings-form");

  async function loadSettings() {
    try {
      const data = await UniAdminService.getSettings();
      if (!data) return;
      if (data.allowed_domains) document.getElementById("settings-domain").value = data.allowed_domains;
      if (data.operating_hours_start) document.getElementById("settings-start-time").value = data.operating_hours_start;
      if (data.operating_hours_end) document.getElementById("settings-end-time").value = data.operating_hours_end;
      if (data.max_fare_cap) document.getElementById("settings-max-fare").value = data.max_fare_cap;
    } catch (err) {
      console.error(err);
    }
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const payload = {
          allowed_domains: document.getElementById("settings-domain").value.trim(),
          operating_hours_start: document.getElementById("settings-start-time").value,
          operating_hours_end: document.getElementById("settings-end-time").value,
          max_fare_cap: parseInt(document.getElementById("settings-max-fare").value, 10),
          helmet_mandatory: document.getElementById("settings-helmet-mandatory").checked,
        };
        await UniAdminService.updateSettings(payload);
        showAdminToast("Institutional settings saved successfully!", "success");
      } catch (err) {
        showAdminToast(err.message, "error");
      }
    });
  }

  loadSettings();
}
