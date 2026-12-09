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
  const uniSlug = (user.university_slug || (user.university && user.university.slug) || "DIU").toUpperCase();

  const content = `
    <style>
      .vc-settings-shell {
        max-width: 780px;
        display: flex;
        flex-direction: column;
        gap: 1.25rem;
      }
      .vc-settings-card {
        background: var(--bg-card, #ffffff);
        border: 1px solid var(--border-subtle, #e2e8f0);
        border-radius: 14px;
        padding: 1.5rem;
        box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
      }
      .vc-settings-card-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 1rem;
        padding-bottom: 1rem;
        margin-bottom: 1.25rem;
        border-bottom: 1px solid var(--border-subtle, #e2e8f0);
      }
      .vc-field-group {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
      }
      .vc-field-label {
        font-size: 0.8125rem;
        font-weight: 600;
        color: var(--text-main, #0f172a);
        margin: 0;
      }
      .vc-field-input {
        width: 100%;
        height: 40px;
        padding: 0 0.75rem;
        font-size: 0.875rem;
        color: var(--text-main, #0f172a);
        background: var(--bg-subtle, #f8fafc);
        border: 1px solid var(--border-subtle, #cbd5e1);
        border-radius: 8px;
        outline: none;
        box-sizing: border-box;
        transition: border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
      }
      .vc-field-input:focus {
        background: var(--bg-card, #ffffff);
        border-color: #0284c7;
        box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.14);
      }
      .vc-field-help {
        font-size: 0.75rem;
        color: var(--text-muted, #64748b);
        line-height: 1.45;
      }
      .vc-toggle-panel {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        padding: 0.875rem 1rem;
        background: var(--bg-subtle, #f8fafc);
        border: 1px solid var(--border-subtle, #e2e8f0);
        border-radius: 10px;
        cursor: pointer;
      }
      .vc-toggle-switch {
        position: relative;
        width: 42px;
        height: 24px;
        flex-shrink: 0;
      }
      .vc-toggle-switch input {
        opacity: 0;
        width: 0;
        height: 0;
        position: absolute;
      }
      .vc-toggle-track {
        position: absolute;
        inset: 0;
        background: #cbd5e1;
        border-radius: 9999px;
        transition: background-color 0.18s ease;
      }
      .vc-toggle-track::after {
        content: "";
        position: absolute;
        top: 3px;
        left: 3px;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: #ffffff;
        box-shadow: 0 1px 3px rgba(15, 23, 42, 0.2);
        transition: transform 0.18s ease;
      }
      .vc-toggle-switch input:checked + .vc-toggle-track {
        background: #0284c7;
      }
      .vc-toggle-switch input:checked + .vc-toggle-track::after {
        transform: translateX(18px);
      }
      .vc-settings-save-btn {
        height: 40px;
        padding: 0 1.15rem;
        border-radius: 8px;
        border: none;
        background: #0284c7;
        color: #ffffff;
        font-size: 0.84rem;
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        gap: 0.45rem;
        cursor: pointer;
        transition: background-color 0.15s ease;
      }
      .vc-settings-save-btn:hover {
        background: #0369a1;
      }
      @media (max-width: 640px) {
        .vc-two-col-grid {
          grid-template-columns: 1fr !important;
        }
      }
    </style>

    <div class="vc-settings-shell">
      <div style="display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 0.75rem;">
        <div>
          <h2 style="font-size: 1.35rem; font-weight: 700; color: var(--text-main, #0f172a); margin: 0; letter-spacing: -0.01em;">
            Institutional Settings &amp; Policies
          </h2>
          <p style="font-size: 0.84rem; color: var(--text-muted, #64748b); margin: 0.25rem 0 0 0;">
            Campus operational rules, domain validation, and ride parameters for <strong style="color: var(--text-main, #0f172a); font-weight: 600;">${uniName}</strong>
          </p>
        </div>
        <span style="display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.3rem 0.7rem; border-radius: 9999px; font-size: 0.74rem; font-weight: 600; background: rgba(2, 132, 199, 0.1); color: #0284c7; border: 1px solid rgba(2, 132, 199, 0.2);">
          ${uniSlug} Tenant Policy
        </span>
      </div>

      <div class="vc-settings-card">
        <form id="uni-settings-form" style="display: flex; flex-direction: column; gap: 1.15rem;">
          <div class="vc-settings-card-head" style="margin-bottom: 0.15rem;">
            <div>
              <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-main, #0f172a); margin: 0;">Campus Mobility Parameters</h3>
              <p style="font-size: 0.78rem; color: var(--text-muted, #64748b); margin: 0.2rem 0 0 0;">Controls registration domain enforcement, operating hours, and cost-sharing limits.</p>
            </div>
          </div>

          <div class="vc-field-group">
            <label for="settings-domain" class="vc-field-label">Institutional Email Domain Allowed</label>
            <input type="text" id="settings-domain" class="vc-field-input" value="diu.edu.bd" style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;" />
            <span class="vc-field-help">Only students using this institutional email domain can register under your campus tenant.</span>
          </div>

          <div class="vc-two-col-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="vc-field-group">
              <label for="settings-start-time" class="vc-field-label">Daily Service Start Time</label>
              <input type="time" id="settings-start-time" class="vc-field-input" value="07:00" />
            </div>
            <div class="vc-field-group">
              <label for="settings-end-time" class="vc-field-label">Daily Service End Time</label>
              <input type="time" id="settings-end-time" class="vc-field-input" value="21:30" />
            </div>
          </div>

          <div class="vc-field-group">
            <label for="settings-max-fare" class="vc-field-label">Max Fare-Share Surcharge Cap (BDT)</label>
            <input type="number" id="settings-max-fare" class="vc-field-input" value="80" min="0" />
            <span class="vc-field-help">Prevents commercial overcharging between peers along university corridors.</span>
          </div>

          <label class="vc-toggle-panel" for="settings-helmet-mandatory">
            <div style="display: flex; flex-direction: column; gap: 0.15rem;">
              <span style="font-size: 0.85rem; font-weight: 600; color: var(--text-main, #0f172a);">Mandatory Helmet Rule Enforcement for Passengers</span>
              <span class="vc-field-help">Campus security verifies spare passenger helmet compliance at entry gates.</span>
            </div>
            <span class="vc-toggle-switch">
              <input type="checkbox" id="settings-helmet-mandatory" checked />
              <span class="vc-toggle-track"></span>
            </span>
          </label>

          <div style="display: flex; justify-content: flex-end; padding-top: 0.75rem; border-top: 1px solid var(--border-subtle, #e2e8f0);">
            <button type="submit" class="vc-settings-save-btn">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
              <span>Save Institutional Settings</span>
            </button>
          </div>
        </form>
      </div>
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
      if (typeof data.helmet_mandatory === "boolean") {
        document.getElementById("settings-helmet-mandatory").checked = data.helmet_mandatory;
      }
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
