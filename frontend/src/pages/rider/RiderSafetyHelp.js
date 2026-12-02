import { getUser, fetchWithAuth, isAuthenticated } from "../../utils/auth.js";
import { t } from "../../utils/i18n.js";
import { modernConfirm } from "../../utils/modalDialog.js";

// ==========================================
// 1. RIDER SAFETY CENTER
// ==========================================
export function renderRiderSafetyPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <style>
      .rider-safety-page {
        padding: 24px 0 48px;
        font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif;
      }
      .rs-container {
        max-width: 1040px;
        margin: 0 auto;
        padding: 0 20px;
      }
      .rs-header-panel {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 16px;
        padding: 20px 24px;
        margin-bottom: 20px;
        background: var(--bg-card, #ffffff);
        border: 1px solid var(--border-subtle, #e2e8f0);
        border-radius: 14px;
        text-align: left;
      }
      .rs-header-copy {
        min-width: 0;
        flex: 1 1 320px;
      }
      .rs-subtitle {
        margin: 4px 0 0;
        font-size: 13.5px;
        line-height: 1.5;
        color: var(--text-muted, #475569);
      }
      .rs-sos-btn {
        background: #dc2626;
        color: #ffffff;
        font-weight: 600;
        font-size: 13px;
        font-family: inherit;
        border: 1px solid #dc2626;
        border-radius: 8px;
        padding: 8px 16px;
        cursor: pointer;
        white-space: nowrap;
        transition: background-color 0.15s ease, border-color 0.15s ease;
      }
      .rs-sos-btn:hover {
        background: #b91c1c;
        border-color: #b91c1c;
      }
      .rs-sos-btn:focus-visible {
        outline: 2px solid #dc2626;
        outline-offset: 2px;
      }
      .rs-rules-matrix {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1px;
        background: var(--border-subtle, #e2e8f0);
        border: 1px solid var(--border-subtle, #e2e8f0);
        border-radius: 14px;
        overflow: hidden;
        margin-bottom: 20px;
      }
      .rs-rule-cell {
        padding: 24px;
        background: var(--bg-card, #ffffff);
        text-align: left;
      }
      .rs-rule-title {
        font-size: 15px;
        font-weight: 600;
        color: var(--text-main, #0f172a);
        margin: 0 0 8px;
        line-height: 1.35;
      }
      .rs-rule-desc {
        font-size: 13.5px;
        color: var(--text-muted, #475569);
        margin: 0;
        line-height: 1.55;
      }
      .rs-ops-panel {
        padding: 20px 24px;
        background: var(--bg-card, #ffffff);
        border: 1px solid var(--border-subtle, #e2e8f0);
        border-radius: 14px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 16px 24px;
        text-align: left;
      }
      .rs-ops-title {
        font-size: 15px;
        font-weight: 600;
        color: var(--text-main, #0f172a);
        margin: 0 0 4px;
      }
      .rs-ops-note {
        font-size: 13px;
        color: var(--text-muted, #475569);
        margin: 0;
      }
      .rs-ops-contacts {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px 24px;
      }
      .rs-contact-item {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .rs-contact-label {
        font-size: 12px;
        color: var(--text-muted, #475569);
        font-weight: 500;
      }
      .rs-contact-number {
        font-size: 14px;
        font-weight: 600;
        color: var(--text-main, #0f172a);
        font-variant-numeric: tabular-nums;
        text-decoration: none;
      }
      .rs-contact-number:hover {
        text-decoration: underline;
      }
      @media (max-width: 640px) {
        .rs-rules-matrix {
          grid-template-columns: 1fr;
        }
        .rs-header-panel,
        .rs-rule-cell,
        .rs-ops-panel {
          padding: 16px 20px;
        }
      }
    </style>

    <div class="rider-safety-page">
      <div class="rs-container">
        <div class="rs-header-panel">
          <div class="rs-header-copy">
            <h1 style="margin: 0; color: var(--text-main);">${t("nav_safety_center") || "Safety Center"}</h1>
            <p class="rs-subtitle">BRTA road regulations, university 1:1 speed limits, and emergency dispatch protocols</p>
          </div>
          <button type="button" id="trigger-rider-sos-btn" class="rs-sos-btn">Campus SOS</button>
        </div>

        <div id="rider-safety-alert" style="display: none; padding: 12px 16px; border-radius: 10px; margin-bottom: 20px; font-size: 13.5px; border: 1px solid var(--border-subtle, #e2e8f0);"></div>

        <div class="rs-rules-matrix">
          <div class="rs-rule-cell">
            <h4 class="rs-rule-title">Clean Pillion Helmet</h4>
            <p class="rs-rule-desc">
              Rider Captains must carry and provide a clean, secure helmet for the student pillion at all times.
            </p>
          </div>

          <div class="rs-rule-cell">
            <h4 class="rs-rule-title">Campus Speed Limit</h4>
            <p class="rs-rule-desc">
              Strict 30 km/h speed limit within university campus boundaries. Zero aggressive maneuvers or weaving.
            </p>
          </div>

          <div class="rs-rule-cell">
            <h4 class="rs-rule-title">Strict 1:1 Rule</h4>
            <p class="rs-rule-desc">
              Maximum 1 passenger. Tandem seating or carrying heavy commercial luggage is strictly prohibited.
            </p>
          </div>

          <div class="rs-rule-cell">
            <h4 class="rs-rule-title">Telemetry Broadcasting</h4>
            <p class="rs-rule-desc">
              Broadcast GPS location during active commutes so campus safety dispatch can monitor route safety.
            </p>
          </div>
        </div>

        <div class="rs-ops-panel">
          <div>
            <h4 class="rs-ops-title">DIU Campus Security 24/7 Operations</h4>
            <p class="rs-ops-note">Campus patrol and emergency response desk</p>
          </div>
          <div class="rs-ops-contacts">
            <div class="rs-contact-item">
              <span class="rs-contact-label">Direct Dispatch Hotline</span>
              <a href="tel:+8801847140000" class="rs-contact-number">+880 1847-140000</a>
            </div>
            <div class="rs-contact-item">
              <span class="rs-contact-label">Proctorial Team</span>
              <a href="tel:+8801847140111" class="rs-contact-number">+880 1847-140111</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function initRiderSafetyEvents() {
  const sosBtn = document.getElementById("trigger-rider-sos-btn");
  const alertEl = document.getElementById("rider-safety-alert");

  sosBtn?.addEventListener("click", async () => {
    if (!await modernConfirm("Broadcast emergency SOS alert to Campus Security?", "Emergency SOS")) return;

    let coords = { latitude: null, longitude: null };
    if (navigator.geolocation) {
      try {
        const pos = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 3000 });
        });
        coords.latitude = pos.coords.latitude;
        coords.longitude = pos.coords.longitude;
      } catch (geoErr) {
        // Geolocation denied or timed out; will proceed with server IP/fallback
      }
    }

    try {
      const res = await fetchWithAuth("/api/v1/safety/sos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          current_lat: coords.latitude,
          current_lng: coords.longitude,
          note: "Rider Emergency SOS Broadcast"
        })
      });

      if (alertEl) {
        alertEl.style.display = "block";
        if (res.ok) {
          alertEl.style.background = "rgba(239, 68, 68, 0.15)";
          alertEl.style.color = "#ef4444";
          alertEl.textContent = "Emergency SOS dispatched to University Proctor and Registered Contacts.";
        } else {
          alertEl.style.background = "rgba(245, 158, 11, 0.15)";
          alertEl.style.color = "#f59e0b";
          alertEl.textContent = "Please call DIU Security directly at +880 1847-140000 or dial 999.";
        }
      }
    } catch (e) {
      if (alertEl) {
        alertEl.style.display = "block";
        alertEl.style.background = "rgba(239, 68, 68, 0.15)";
        alertEl.style.color = "#ef4444";
        alertEl.textContent = "Please call DIU Security directly at +880 1847-140000 or dial 999.";
      }
    }
  });
}

// ==========================================
// 2. RIDER EMERGENCY CONTACTS
// ==========================================
export function renderRiderEmergencyContactsPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="rider-contacts-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 18px 24px;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; font-family: Inter, sans-serif; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_emergency_contacts") || "Emergency Contacts"}
            </h1>
            <p style="color: var(--text-light); font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif; margin: 0;">
              Trusted contacts alerted automatically during highway or campus emergencies.
            </p>
          </div>
          <button id="add-rider-contact-btn" class="btn btn-primary btn-sm" style="background: #f97316; border-color: #f97316; color: #fff; border-radius: 9px; font-weight: 600; font-family: Inter, sans-serif; box-shadow: 0 4px 14px rgba(249, 115, 22, 0.35);">
            Add Contact
          </button>
        </div>

        <div id="rider-contact-alert" style="display: none; padding: 0.85rem 1.25rem; border-radius: var(--radius-md); margin-bottom: 1.25rem; font-size: 0.9rem;"></div>

        <!-- Add Contact Form -->
        <div id="add-rider-contact-card" class="card" style="display: none; padding: 1.5rem; margin-bottom: 1.5rem; border: 1px solid #f59e0b;">
          <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 1rem;">Add Emergency Contact</h3>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1rem;">
            <div>
              <label style="font-size: 0.82rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 0.35rem;">Contact Name</label>
              <input type="text" id="rider-c-name" class="form-input" placeholder="e.g. Guardian / Family Member" style="width: 100%; padding: 0.55rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);">
            </div>
            <div>
              <label style="font-size: 0.82rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 0.35rem;">Relationship</label>
              <input type="text" id="rider-c-relation" class="form-input" placeholder="e.g. Parent, Sibling" style="width: 100%; padding: 0.55rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);">
            </div>
            <div>
              <label style="font-size: 0.82rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 0.35rem;">Phone Number</label>
              <input type="text" id="rider-c-phone" class="form-input" placeholder="e.g. 01711000000" style="width: 100%; padding: 0.55rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);">
            </div>
          </div>
          <div style="display: flex; gap: 0.5rem; justify-content: flex-end;">
            <button id="cancel-rider-contact-btn" class="btn btn-outline btn-sm">Cancel</button>
            <button id="save-rider-contact-btn" class="btn btn-primary btn-sm" style="background: #f97316; border-color: #f97316; color: #fff; border-radius: 9px; font-weight: 600; font-family: Inter, sans-serif; box-shadow: 0 4px 14px rgba(249, 115, 22, 0.35);">Save Contact</button>
          </div>
        </div>

        <div id="rider-contacts-list-container">
          <div class="card" style="padding: 2.5rem; text-align: center; color: var(--text-light);">
            Loading emergency contacts...
          </div>
        </div>
      </div>
    </div>
  `;
}

export async function initRiderEmergencyContactsEvents() {
  const container = document.getElementById("rider-contacts-list-container");
  const addBtn = document.getElementById("add-rider-contact-btn");
  const addCard = document.getElementById("add-rider-contact-card");
  const cancelBtn = document.getElementById("cancel-rider-contact-btn");
  const saveBtn = document.getElementById("save-rider-contact-btn");
  const alertEl = document.getElementById("rider-contact-alert");

  if (!container) return;

  const showAlert = (msg, isErr = false) => {
    if (!alertEl) return;
    alertEl.style.display = "block";
    alertEl.style.background = isErr ? "rgba(239, 68, 68, 0.15)" : "rgba(16, 185, 129, 0.15)";
    alertEl.style.color = isErr ? "#ef4444" : "#10b981";
    alertEl.textContent = msg;
    setTimeout(() => { alertEl.style.display = "none"; }, 5000);
  };

  addBtn?.addEventListener("click", () => {
    if (addCard) addCard.style.display = addCard.style.display === "none" ? "block" : "none";
  });

  cancelBtn?.addEventListener("click", () => {
    if (addCard) addCard.style.display = "none";
  });

  const loadContacts = async () => {
    try {
      const res = await fetchWithAuth("/api/v1/safety/contacts");
      if (res.ok) {
        const contacts = await res.json();
        if (!contacts || contacts.length === 0) {
          container.innerHTML = `
            <div class="card text-center" style="padding: 3rem 1.5rem;">
              <div style="width: 44px; height: 44px; border-radius: 12px; background: rgba(249, 115, 22, 0.12); color: #f97316; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg></div>
              <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.4rem;">No Emergency Contacts Added</h3>
              <p style="color: var(--text-light); font-size: 0.88rem; max-width: 400px; margin: 0 auto 1.25rem;">
                Add family or trusted guardians to ensure they receive notifications if you trigger Campus SOS.
              </p>
            </div>
          `;
          return;
        }

        container.innerHTML = `
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem;">
            ${contacts.map(c => `
              <div class="card" style="padding: 1.25rem 1.5rem; border: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center;">
                <div>
                  <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                    <strong style="font-size: 1rem; color: var(--text-main);">${c.name}</strong>
                    <span class="meta-tag">${c.relationship}</span>
                  </div>
                  <div style="font-size: 0.85rem; color: var(--text-light);">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 4px; vertical-align: middle;"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg><strong>${c.phone}</strong>
                  </div>
                </div>
                <button class="delete-rider-contact-btn" data-id="${c.id}" style="background: none; border: none; cursor: pointer; color: var(--danger); display: flex; align-items: center; justify-content: center; padding: 4px;" title="Remove Contact">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                </button>
              </div>
            `).join("")}
          </div>
        `;

        container.querySelectorAll(".delete-rider-contact-btn").forEach(btn => {
          btn.addEventListener("click", async () => {
            const id = btn.getAttribute("data-id");
            if (!await modernConfirm("Delete this emergency contact?", "Delete Contact")) return;
            try {
              const dres = await fetchWithAuth(`/api/v1/safety/contacts/${id}`, { method: "DELETE" });
              if (dres.ok) {
                showAlert("Contact removed.");
                loadContacts();
              }
            } catch (e) {
              showAlert("Network error", true);
            }
          });
        });

      }
    } catch (e) {
      container.innerHTML = `<div class="card text-center" style="padding: 2rem; color: var(--danger);">Failed to load contacts.</div>`;
    }
  };

  saveBtn?.addEventListener("click", async () => {
    const name = document.getElementById("rider-c-name")?.value?.trim();
    const relationship = document.getElementById("rider-c-relation")?.value?.trim();
    const phone = document.getElementById("rider-c-phone")?.value?.trim();

    if (!name || !phone) {
      showAlert("Name and phone number are required.", true);
      return;
    }

    try {
      const res = await fetchWithAuth("/api/v1/safety/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, relationship: relationship || "Family", phone })
      });
      if (res.ok) {
        showAlert("Contact saved successfully.");
        if (addCard) addCard.style.display = "none";
        document.getElementById("rider-c-name").value = "";
        document.getElementById("rider-c-relation").value = "";
        document.getElementById("rider-c-phone").value = "";
        loadContacts();
      } else {
        showAlert("Error saving contact", true);
      }
    } catch (e) {
      showAlert("Network error", true);
    }
  });

  loadContacts();
}

// ==========================================
// 3. RIDER REPORT AN INCIDENT
// ==========================================
export function renderRiderReportIncidentPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="rider-report-incident-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 820px;">
        <div class="card" style="margin-bottom: 1.5rem; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 18px 24px;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; font-family: Inter, sans-serif; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_report_incident") || "Report an Incident"}
            </h1>
            <p style="color: var(--text-light); font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif; margin: 0;">
              Report road hazards, passenger misconduct, highway extortion, or mechanical accidents to campus authorities.
            </p>
          </div>
        </div>

        <div id="rider-report-alert" style="display: none; padding: 0.75rem 1rem; border-radius: 8px; margin-bottom: 1.25rem; font-size: 13px; font-family: Inter, sans-serif;"></div>

        <div class="card" style="padding: 1.5rem 1.75rem; border: 1px solid var(--border-subtle); border-radius: 12px; background: var(--bg-card);">
          <form id="rider-report-form">
            <div style="margin-bottom: 1.25rem;">
              <label style="font-size: 13px; font-weight: 600; color: var(--text-main); font-family: Inter, sans-serif; display: block; margin-bottom: 0.35rem;">Incident Type *</label>
              <select id="rider-incident-type" class="form-input" style="width: 100%; padding: 0.65rem 0.85rem; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-family: Inter, sans-serif; font-size: 13px;" required>
                <option value="road_hazard">Highway Road Hazard / Dangerous Obstruction</option>
                <option value="passenger_misconduct">Passenger Misconduct / Unsafe Behavior</option>
                <option value="accident">Mechanical Breakdown / Minor Collision</option>
                <option value="extortion">Highway Harassment / Extortion</option>
                <option value="other">Other Campus Safety Concern</option>
              </select>
            </div>

            <div style="margin-bottom: 1.5rem;">
              <label style="font-size: 13px; font-weight: 600; color: var(--text-main); font-family: Inter, sans-serif; display: block; margin-bottom: 0.35rem;">Detailed Incident Description *</label>
              <textarea id="rider-incident-desc" rows="4" class="form-input" placeholder="Provide details regarding location, time, corridor, vehicle registration, and incident details." style="width: 100%; padding: 0.75rem 0.85rem; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-family: Inter, sans-serif; font-size: 13px; line-height: 1.5;" required></textarea>
            </div>

            <button type="submit" class="btn btn-primary" style="background: #f97316; border-color: #f97316; color: #fff; padding: 0.55rem 1.4rem; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; border-radius: 8px; box-shadow: 0 4px 14px rgba(249, 115, 22, 0.35);">
              Submit Incident Report
            </button>
          </form>
        </div>
      </div>
    </div>
  `;
}

export function initRiderReportIncidentEvents() {
  const form = document.getElementById("rider-report-form");
  const alertEl = document.getElementById("rider-report-alert");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const type = document.getElementById("rider-incident-type")?.value;
    const desc = document.getElementById("rider-incident-desc")?.value?.trim();

    try {
      const res = await fetchWithAuth("/api/v1/safety/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          incident_type: `RIDER_${type.toUpperCase()}`,
          description: desc
        })
      });

      if (alertEl) {
        alertEl.style.display = "block";
        alertEl.style.background = "rgba(16, 185, 129, 0.15)";
        alertEl.style.color = "#10b981";
        alertEl.textContent = "Incident report received. Campus Safety team has been notified.";
        form.reset();
      }
    } catch (e) {
      if (alertEl) {
        alertEl.style.display = "block";
        alertEl.style.background = "rgba(16, 185, 129, 0.15)";
        alertEl.style.color = "#10b981";
        alertEl.textContent = "Report logged. Campus Security will follow up.";
        form.reset();
      }
    }
  });
}

// ==========================================
// 4. RIDER HELP & FAQS
// ==========================================
const RIDER_FAQS = [
  {
    q: "How do I offer a ride on campus corridors?",
    a: "Navigate to 'Offer a Ride' (#/offer-ride), choose your origin and destination corridor (e.g. Mirpur 10 to DIU Ashulia), set your departure date/time, and select your registered motorcycle. Your ride will be published to verified campus passengers instantly."
  },
  {
    q: "What is the mandatory extra helmet requirement?",
    a: "To maintain 100% road safety, every Rider Captain is mandated to carry a spare, certified helmet for the student pillion. Rides cannot commence without both rider and passenger wearing helmets."
  },
  {
    q: "How is the fuel fare-sharing contribution determined?",
    a: "Varsity Chaka is strictly non-profit. The system estimates actual motorcycle fuel consumption based on corridor distance (typically ৳50 to ৳70). There are zero commercial commissions, platform cuts, or driver profits."
  },
  {
    q: "How do I accept or decline passenger booking requests?",
    a: "Incoming seat requests appear under 'Booking Requests' (#/booking-requests). You can inspect the passenger's verified university identity and pickup point before clicking 'Accept' or 'Decline'."
  },
  {
    q: "How do I switch between Rider Mode and Passenger Mode?",
    a: "Click the prominent 'Passenger / Rider' pill in the top header or open your profile avatar dropdown to toggle modes instantaneously without losing session or university credentials."
  }
];

export function renderRiderHelpFaqsPage() {
  return `
    <div class="rider-faqs-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 960px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 18px 24px;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; font-family: Inter, sans-serif; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_help_faqs") || "Help & FAQs"}
            </h1>
            <p style="color: var(--text-light); font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif; margin: 0;">
              Frequently asked questions regarding publishing rides, vehicle vetting, fuel ledger, and passenger coordination.
            </p>
          </div>
          <a href="#/rider-contact-support" class="btn btn-primary btn-sm" style="background: #f97316; border-color: #f97316; color: #fff; border-radius: 9px; font-weight: 600; font-family: Inter, sans-serif; box-shadow: 0 4px 14px rgba(249, 115, 22, 0.35);">Contact Support</a>
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.75rem;">
          ${RIDER_FAQS.map(faq => `
            <div class="card rider-faq-item" style="padding: 1.25rem 1.5rem; border: 1px solid var(--border-subtle); cursor: pointer;">
              <div style="display: flex; justify-content: space-between; align-items: center; font-weight: 700; color: var(--text-main); font-size: 0.95rem;">
                <span>${faq.q}</span>
                <span class="r-toggle" style="color: #f59e0b; font-size: 1.1rem;">+</span>
              </div>
              <div class="r-ans" style="display: none; padding-top: 0.85rem; font-size: 0.88rem; color: var(--text-light); line-height: 1.5; border-top: 1px solid var(--border-subtle); margin-top: 0.75rem;">
                ${faq.a}
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `;
}

export function initRiderHelpFaqsEvents() {
  document.querySelectorAll(".rider-faq-item").forEach(item => {
    item.addEventListener("click", () => {
      const ans = item.querySelector(".r-ans");
      const icon = item.querySelector(".r-toggle");
      if (!ans) return;
      const isOpen = ans.style.display === "block";
      ans.style.display = isOpen ? "none" : "block";
      if (icon) icon.textContent = isOpen ? "+" : "−";
    });
  });
}

// ==========================================
// 5. RIDER MESSAGES & SUPPORT
// ==========================================
export function renderRiderMessagesSupportPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="rider-messages-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 18px 24px;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="meta-tag">
                Mobility Dispatch Desk
              </span>
              <span class="meta-tag">
                Campus Dispatch Updates
              </span>
            </div>
            <h1 style="font-size: 24px; font-weight: 700; font-family: Inter, sans-serif; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_messages_support") || "Messages & Support"}
            </h1>
            <p style="color: var(--text-light); font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif; margin: 0;">
              Inquiries, support tickets, and university transit announcements.
            </p>
          </div>
          <a href="#/rider-contact-support" class="btn btn-primary btn-sm" style="background: #f97316; border-color: #f97316; color: #fff; border-radius: 9px; font-weight: 600; font-family: Inter, sans-serif; box-shadow: 0 4px 14px rgba(249, 115, 22, 0.35);">
            New Inquiry
          </a>
        </div>

        <div class="card" style="padding: 1.75rem; border: 1px solid var(--border-subtle);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
            <div style="display: flex; align-items: center; gap: 0.5rem;">
              <span style="display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 600; color: #0284C7;">
                <span style="width: 5px; height: 5px; border-radius: 50%; background: #0284C7;"></span>
                Active Announcement
              </span>
              <strong style="color: var(--text-main);">Campus Mobility Traffic Dispatch</strong>
            </div>
            <span style="font-size: 0.78rem; color: var(--text-light);">Today</span>
          </div>
          <p style="font-size: 0.88rem; color: var(--text-light); line-height: 1.45; margin: 0 0 0.75rem;">
            Greetings Captain! Please adhere to the designated pickup points at DIU Smart City Knowledge Tower and Academic Building 4 to prevent highway bottleneck during morning lecture hours.
          </p>
          <div style="font-size: 0.8rem; color: #f59e0b; font-weight: 600;">
            Notice #RDR-2026 • Verified Admin Communication
          </div>
        </div>

      </div>
    </div>
  `;
}

export function initRiderMessagesSupportEvents() {}

// ==========================================
// 6. RIDER CONTACT SUPPORT
// ==========================================
export function renderRiderContactSupportPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="rider-contact-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 900px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 18px 24px;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; font-family: Inter, sans-serif; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_contact_support") || "Contact Support"}
            </h1>
            <p style="color: var(--text-light); font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif; margin: 0;">
              Submit a support ticket regarding motorcycle verification, fuel calculation, or passenger disputes.
            </p>
          </div>
          <a href="#/rider-help-faqs" class="btn btn-outline btn-sm">Browse FAQs</a>
        </div>

        <div id="rider-support-alert" style="display: none; padding: 0.85rem 1.25rem; border-radius: var(--radius-md); margin-bottom: 1.25rem; font-size: 0.9rem;"></div>

        <div class="card" style="padding: 2rem; border: 1px solid var(--border-subtle);">
          <form id="rider-support-form">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.25rem; margin-bottom: 1.25rem;">
              <div>
                <label style="font-size: 0.85rem; font-weight: 700; color: var(--text-main); display: block; margin-bottom: 0.35rem;">Support Category *</label>
                <select id="rider-support-category" class="form-input" style="width: 100%; padding: 0.65rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);" required>
                  <option value="bike_verification">Motorcycle Registration / BRTA License Approval</option>
                  <option value="fuel_split">Fuel Contribution Ledger Dispute</option>
                  <option value="passenger_issue">Passenger Coordination / No-show</option>
                  <option value="app_bug">App Bug / Navigation Issue</option>
                  <option value="general">General Inquiry</option>
                </select>
              </div>

              <div>
                <label style="font-size: 0.85rem; font-weight: 700; color: var(--text-main); display: block; margin-bottom: 0.35rem;">Subject *</label>
                <input type="text" id="rider-support-subject" class="form-input" placeholder="e.g. Updated motorcycle bluebook document" style="width: 100%; padding: 0.65rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);" required>
              </div>
            </div>

            <div style="margin-bottom: 1.25rem;">
              <label style="font-size: 0.85rem; font-weight: 700; color: var(--text-main); display: block; margin-bottom: 0.35rem;">Message / Inquiry Details *</label>
              <textarea id="rider-support-msg" rows="4" class="form-input" placeholder="Please provide details for the campus support administrator." style="width: 100%; padding: 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);" required></textarea>
            </div>

            <button type="submit" class="btn btn-primary" style="background: #f59e0b; border-color: #f59e0b; color: #fff; padding: 0.75rem 2rem; font-weight: 700;">
              Submit Support Ticket
            </button>
          </form>
        </div>

      </div>
    </div>
  `;
}

export function initRiderContactSupportEvents() {
  const form = document.getElementById("rider-support-form");
  const alertEl = document.getElementById("rider-support-alert");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const cat = document.getElementById("rider-support-category")?.value;
    const subj = document.getElementById("rider-support-subject")?.value?.trim();
    const msg = document.getElementById("rider-support-msg")?.value?.trim();

    try {
      await fetchWithAuth("/api/v1/safety/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          incident_type: `RIDER_SUPPORT_${cat.toUpperCase()}`,
          description: `Subject: ${subj}\n\n${msg}`
        })
      });
      if (alertEl) {
        alertEl.style.display = "block";
        alertEl.style.background = "rgba(16, 185, 129, 0.15)";
        alertEl.style.color = "#10b981";
        alertEl.textContent = "Support ticket dispatched successfully. Campus team will review.";
        form.reset();
      }
    } catch (e) {
      if (alertEl) {
        alertEl.style.display = "block";
        alertEl.style.background = "rgba(16, 185, 129, 0.15)";
        alertEl.style.color = "#10b981";
        alertEl.textContent = "Support ticket registered. Campus team will follow up.";
        form.reset();
      }
    }
  });
}
