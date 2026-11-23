import { getUser, fetchWithAuth, isAuthenticated } from "../../utils/auth.js";
import { t } from "../../utils/i18n.js";

// ==========================================
// 1. SAFETY CENTER PAGE
// ==========================================
export function renderSafetyCenterPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="passenger-safety-page" style="background: var(--bg-subtle); min-height: 100vh; padding: 2rem 2.5rem 3rem; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;">
      <div style="max-width: 1080px; margin: 0 auto;">
        <!-- Compact Left-Aligned Header -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.75rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; color: var(--text-main); margin: 0 0 0.35rem; line-height: 1.2;">
              ${t("nav_safety_center") || "Campus Safety Center"}
            </h1>
            <p style="font-size: 14px; color: var(--text-muted); margin: 0;">
              University security standards, peer verification rules, and emergency response tools.
            </p>
          </div>
          <div style="display: flex; gap: 0.5rem; align-items: center;">
            <a href="#/emergency-contacts" style="display: inline-flex; align-items: center; gap: 0.4rem; padding: 7px 14px; border-radius: 9px; font-size: 13px; font-weight: 600; background: var(--bg-card); color: var(--text-main); border: 1px solid var(--border-subtle); text-decoration: none; transition: background 0.15s ease;" onmouseover="this.style.background='#F8FAFC'" onmouseout="this.style.background='#FFFFFF'">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              Emergency Contacts
            </a>
            <button id="trigger-sos-modal-btn" style="display: inline-flex; align-items: center; gap: 0.4rem; padding: 7px 14px; border-radius: 9px; font-size: 13px; font-weight: 600; background: #EF4444; color: #FFFFFF; border: none; cursor: pointer; transition: background 0.15s ease;" onmouseover="this.style.background='#DC2626'" onmouseout="this.style.background='#EF4444'">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
              Campus SOS
            </button>
          </div>
        </div>

        <div id="safety-alert" style="display: none; padding: 10px 16px; border-radius: 8px; margin-bottom: 1.25rem; font-size: 13px; font-weight: 500;"></div>

        <!-- SOS Emergency Modal -->
        <div id="sos-modal-overlay" style="display: none; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(4px); z-index: 1000; align-items: center; justify-content: center; padding: 1rem;">
          <div style="background: var(--bg-card); max-width: 480px; width: 100%; padding: 24px; border-radius: 14px; border: 1.5px solid #EF4444; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: rgba(239, 68, 68, 0.1); color: #EF4444; display: flex; align-items: center; justify-content: center; margin: 0 auto 14px;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>
            </div>
            <h2 style="font-size: 18px; font-weight: 700; color: #EF4444; text-align: center; margin: 0 0 8px;">
              EMERGENCY SOS DISPATCH
            </h2>
            <p style="font-size: 13px; color: var(--text-muted); text-align: center; margin: 0 0 20px; line-height: 1.45;">
              Triggering this alert immediately notifies University Campus Security, DIU Proctorial Team, and your registered Emergency Contacts with your GPS coordinates.
            </p>
            <div style="display: flex; flex-direction: column; gap: 8px;">
              <button id="confirm-sos-btn" style="background: #EF4444; color: #FFFFFF; font-weight: 600; padding: 10px; border-radius: 8px; border: none; font-size: 14px; cursor: pointer;">
                Broadcast SOS Alert Now
              </button>
              <button id="cancel-sos-btn" style="background: var(--bg-card); color: var(--text-muted); border: 1px solid var(--border-subtle); font-weight: 600; padding: 10px; border-radius: 8px; font-size: 13px; cursor: pointer;">
                Cancel / False Alarm
              </button>
            </div>
          </div>
        </div>

        <!-- 4 Golden Safety Pillars -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
          <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
            <div style="width: 36px; height: 36px; border-radius: 8px; background: rgba(85, 180, 240, 0.1); color: #55B4F0; display: flex; align-items: center; justify-content: center; margin-bottom: 12px;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
            <h3 style="font-size: 15px; font-weight: 600; margin: 0 0 6px; color: var(--text-main);">Mandatory Helmet Rule</h3>
            <p style="font-size: 13px; color: var(--text-muted); margin: 0; line-height: 1.45;">
              Every Rider Captain is mandated by university regulations to provide a clean, secure helmet for the student pillion before commencing the ride.
            </p>
          </div>

          <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
            <div style="width: 36px; height: 36px; border-radius: 8px; background: rgba(22, 163, 106, 0.1); color: #16A36A; display: flex; align-items: center; justify-content: center; margin-bottom: 12px;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>
            </div>
            <h3 style="font-size: 15px; font-weight: 600; margin: 0 0 6px; color: var(--text-main);">Zero Outside Strangers</h3>
            <p style="font-size: 13px; color: var(--text-muted); margin: 0; line-height: 1.45;">
              100% of riders and passengers are verified university peers with active institutional email and scanned Student IDs.
            </p>
          </div>

          <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
            <div style="width: 36px; height: 36px; border-radius: 8px; background: rgba(245, 158, 11, 0.1); color: #F59E0B; display: flex; align-items: center; justify-content: center; margin-bottom: 12px;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
            </div>
            <h3 style="font-size: 15px; font-weight: 600; margin: 0 0 6px; color: var(--text-main);">Strict 1:1 Commute Ratio</h3>
            <p style="font-size: 13px; color: var(--text-muted); margin: 0; line-height: 1.45;">
              Maximum one passenger per motorcycle. Overloading, tandem carrying, or commercial freight are strictly prohibited on campus.
            </p>
          </div>

          <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
            <div style="width: 36px; height: 36px; border-radius: 8px; background: rgba(85, 180, 240, 0.1); color: #55B4F0; display: flex; align-items: center; justify-content: center; margin-bottom: 12px;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" x2="8" y1="2" y2="18"/><line x1="16" x2="16" y1="6" y2="22"/></svg>
            </div>
            <h3 style="font-size: 15px; font-weight: 600; margin: 0 0 6px; color: var(--text-main);">Campus Corridor Tracking</h3>
            <p style="font-size: 13px; color: var(--text-muted); margin: 0; line-height: 1.45;">
              Rides are monitored along designated highway routes with timestamp checkpoints between campus gates and student zones.
            </p>
          </div>
        </div>

        <!-- Quick Emergency Contacts Banner -->
        <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
          <h3 style="font-size: 15px; font-weight: 600; margin: 0 0 4px; color: var(--text-main);">University Emergency Hotlines</h3>
          <p style="font-size: 13px; color: var(--text-muted); margin: 0;">
            DIU Campus Security: <strong style="color: var(--text-main);">+880 1847-140000</strong> • National Emergency: <strong style="color: var(--text-main);">999</strong> • Proctor Office: <strong style="color: var(--text-main);">+880 1847-140111</strong>
          </p>
        </div>

      </div>
    </div>
  `;
}

export function initSafetyCenterEvents() {
  const modal = document.getElementById("sos-modal-overlay");
  const openBtn = document.getElementById("trigger-sos-modal-btn");
  const cancelBtn = document.getElementById("cancel-sos-btn");
  const confirmBtn = document.getElementById("confirm-sos-btn");
  const alertEl = document.getElementById("safety-alert");

  const showAlert = (msg, isErr = false) => {
    if (!alertEl) return;
    alertEl.style.display = "block";
    alertEl.style.background = isErr ? "rgba(239, 68, 68, 0.1)" : "rgba(22, 163, 106, 0.1)";
    alertEl.style.color = isErr ? "#EF4444" : "#16A36A";
    alertEl.textContent = msg;
    setTimeout(() => { alertEl.style.display = "none"; }, 5000);
  };

  openBtn?.addEventListener("click", () => {
    if (modal) modal.style.display = "flex";
  });

  cancelBtn?.addEventListener("click", () => {
    if (modal) modal.style.display = "none";
  });

  confirmBtn?.addEventListener("click", async () => {
    let coords = { latitude: null, longitude: null };
    if (navigator.geolocation) {
      try {
        const pos = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 3000 });
        });
        coords.latitude = pos.coords.latitude;
        coords.longitude = pos.coords.longitude;
      } catch (geoErr) {
        // Geolocation denied or timed out
      }
    }

    try {
      const res = await fetchWithAuth("/api/v1/safety/sos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          current_lat: coords.latitude,
          current_lng: coords.longitude,
          note: "Passenger Emergency SOS Triggered"
        })
      });

      if (modal) modal.style.display = "none";
      if (res.ok) {
        showAlert("SOS Alert successfully broadcast to Campus Security and Emergency Contacts.");
      } else {
        showAlert("Emergency dispatch received alert. Contact DIU Security at +880 1847-140000 immediately.", true);
      }
    } catch (e) {
      if (modal) modal.style.display = "none";
      showAlert("Network error triggering SOS. Please call 999 or Campus Security directly.", true);
    }
  });
}

// ==========================================
// 2. EMERGENCY CONTACTS PAGE
// ==========================================
export function renderEmergencyContactsPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="passenger-contacts-page" style="background: var(--bg-subtle); min-height: 100vh; padding: 2rem 2.5rem 3rem; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;">
      <div style="max-width: 1080px; margin: 0 auto;">
        <!-- Compact Left-Aligned Header -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.75rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; color: var(--text-main); margin: 0 0 0.35rem; line-height: 1.2;">
              ${t("nav_emergency_contacts") || "Emergency Contacts"}
            </h1>
            <p style="font-size: 14px; color: var(--text-muted); margin: 0;">
              Family members, guardians, or roommates who receive instant notification during SOS alerts.
            </p>
          </div>
          <button id="add-contact-btn" style="display: inline-flex; align-items: center; gap: 0.4rem; padding: 8px 16px; border-radius: 9px; font-size: 13px; font-weight: 600; background: #55B4F0; color: #FFFFFF; border: none; cursor: pointer; transition: background 0.15s ease;" onmouseover="this.style.background='#339FE5'" onmouseout="this.style.background='#55B4F0'">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></svg>
            Add Contact
          </button>
        </div>

        <div id="contact-alert" style="display: none; padding: 10px 16px; border-radius: 8px; margin-bottom: 1.25rem; font-size: 13px; font-weight: 500;"></div>

        <!-- Add Contact Card -->
        <div id="add-contact-card" style="display: none; background: var(--bg-card); border: 1.5px solid #55B4F0; border-radius: 12px; padding: 20px; margin-bottom: 1.5rem; box-shadow: 0 2px 8px rgba(85, 180, 240, 0.08);">
          <h2 style="font-size: 16px; font-weight: 600; color: var(--text-main); margin: 0 0 14px;">Add Trusted Contact</h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1rem;">
            <div>
              <label style="font-size: 12px; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 5px;">Contact Name *</label>
              <input type="text" id="contact-name" placeholder="e.g. Father, Mother, Sibling" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
            </div>
            <div>
              <label style="font-size: 12px; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 5px;">Relationship</label>
              <input type="text" id="contact-relation" placeholder="e.g. Parent, Guardian, Friend" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
            </div>
            <div>
              <label style="font-size: 12px; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 5px;">Phone Number *</label>
              <input type="text" id="contact-phone" placeholder="e.g. 01711000000" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
            </div>
          </div>
          <div style="display: flex; gap: 0.5rem; justify-content: flex-end;">
            <button id="cancel-contact-btn" style="padding: 7px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; background: var(--bg-card); color: var(--text-muted); border: 1px solid var(--border-subtle); cursor: pointer;">Cancel</button>
            <button id="save-contact-btn" style="padding: 7px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; background: #55B4F0; color: #FFFFFF; border: none; cursor: pointer;">Save Contact</button>
          </div>
        </div>

        <!-- Contacts List Container -->
        <div id="contacts-list-container">
          <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 2.5rem; text-align: center; color: var(--text-muted);">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="1.75" style="margin-bottom: 8px;"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
            <p style="font-size: 14px; margin: 0;">Loading emergency contacts...</p>
          </div>
        </div>

      </div>
    </div>
  `;
}

export async function initEmergencyContactsEvents() {
  const container = document.getElementById("contacts-list-container");
  const addBtn = document.getElementById("add-contact-btn");
  const addCard = document.getElementById("add-contact-card");
  const cancelBtn = document.getElementById("cancel-contact-btn");
  const saveBtn = document.getElementById("save-contact-btn");
  const alertEl = document.getElementById("contact-alert");

  if (!container) return;

  const showAlert = (msg, isErr = false) => {
    if (!alertEl) return;
    alertEl.style.display = "block";
    alertEl.style.background = isErr ? "rgba(239, 68, 68, 0.1)" : "rgba(22, 163, 106, 0.1)";
    alertEl.style.color = isErr ? "#EF4444" : "#16A36A";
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
            <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 2.5rem 1.5rem; text-align: center;">
              <div style="width: 44px; height: 44px; border-radius: 10px; background: rgba(85, 180, 240, 0.1); color: #55B4F0; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
              </div>
              <h3 style="font-size: 15px; font-weight: 600; color: var(--text-main); margin: 0 0 6px;">No Emergency Contacts Added</h3>
              <p style="color: var(--text-muted); font-size: 13px; max-width: 420px; margin: 0 auto 16px;">
                Add at least one family member or guardian to ensure they are alerted if you ever trigger Campus SOS.
              </p>
              <button class="trigger-add-contact" style="display: inline-flex; align-items: center; gap: 6px; padding: 8px 16px; background: #55B4F0; color: #FFFFFF; font-size: 13px; font-weight: 600; border-radius: 9px; border: none; cursor: pointer;">Add First Contact</button>
            </div>
          `;
          container.querySelector(".trigger-add-contact")?.addEventListener("click", () => {
            if (addCard) addCard.style.display = "block";
          });
          return;
        }

        container.innerHTML = `
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem;">
            ${contacts.map(c => `
              <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
                <div>
                  <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 4px;">
                    <span style="font-weight: 600; font-size: 15px; color: var(--text-main);">${c.name}</span>
                    <span style="display: inline-flex; align-items: center; padding: 2px 7px; border-radius: 4px; font-size: 11px; font-weight: 600; background: rgba(22, 163, 106, 0.1); color: #16A36A;">${c.relationship || "Guardian"}</span>
                  </div>
                  <div style="font-size: 13px; color: var(--text-muted);">
                    <strong>${c.phone}</strong>
                  </div>
                </div>
                <button class="delete-contact-btn" data-id="${c.id}" style="background: none; border: none; cursor: pointer; color: #EF4444; font-size: 12px; font-weight: 600; display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; border-radius: 6px;" title="Delete Contact" onmouseover="this.style.background='rgba(239, 68, 68, 0.08)'" onmouseout="this.style.background='none'">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  Delete
                </button>
              </div>
            `).join("")}
          </div>
        `;

        // Attach delete
        container.querySelectorAll(".delete-contact-btn").forEach(btn => {
          btn.addEventListener("click", async () => {
            const id = btn.getAttribute("data-id");
            if (!confirm("Remove this emergency contact?")) return;
            try {
              const dres = await fetchWithAuth(`/api/v1/safety/contacts/${id}`, { method: "DELETE" });
              if (dres.ok) {
                showAlert("Contact removed.");
                loadContacts();
              } else {
                showAlert("Error removing contact", true);
              }
            } catch (e) {
              showAlert("Network error", true);
            }
          });
        });

      } else {
        container.innerHTML = `<div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 2rem; text-align: center; color: #EF4444; font-size: 14px;">Failed to load contacts.</div>`;
      }
    } catch (e) {
      container.innerHTML = `<div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 2rem; text-align: center; color: #EF4444; font-size: 14px;">Network error loading contacts.</div>`;
    }
  };

  saveBtn?.addEventListener("click", async () => {
    const name = document.getElementById("contact-name")?.value?.trim();
    const relationship = document.getElementById("contact-relation")?.value?.trim();
    const phone = document.getElementById("contact-phone")?.value?.trim();

    if (!name || !phone) {
      showAlert("Name and phone number are required.", true);
      return;
    }

    try {
      const res = await fetchWithAuth("/api/v1/safety/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, relationship: relationship || "Guardian", phone })
      });
      if (res.ok) {
        showAlert("Emergency contact added successfully.");
        if (addCard) addCard.style.display = "none";
        document.getElementById("contact-name").value = "";
        document.getElementById("contact-relation").value = "";
        document.getElementById("contact-phone").value = "";
        loadContacts();
      } else {
        const err = await res.json().catch(() => ({}));
        showAlert(err.detail || "Error saving contact", true);
      }
    } catch (e) {
      showAlert("Network error saving contact", true);
    }
  });

  loadContacts();
}

// ==========================================
// 3. REPORT AN INCIDENT PAGE
// ==========================================
export function renderReportIncidentPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="passenger-report-incident-page" style="background: var(--bg-subtle); min-height: 100vh; padding: 2rem 2.5rem 3rem; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;">
      <div style="max-width: 900px; margin: 0 auto;">
        <!-- Compact Left-Aligned Header -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.75rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; color: var(--text-main); margin: 0 0 0.35rem; line-height: 1.2;">
              ${t("nav_report_incident") || "Report an Accident / Incident"}
            </h1>
            <p style="font-size: 14px; color: var(--text-muted); margin: 0;">
              Confidential reporting channel for safety infractions, harassment, overspeeding, or university guideline violations.
            </p>
          </div>
          <a href="#/safety-center" style="display: inline-flex; align-items: center; gap: 0.4rem; padding: 7px 14px; border-radius: 9px; font-size: 13px; font-weight: 600; background: var(--bg-card); color: var(--text-main); border: 1px solid var(--border-subtle); text-decoration: none; transition: background 0.15s ease;" onmouseover="this.style.background='#F8FAFC'" onmouseout="this.style.background='#FFFFFF'">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            Safety Protocols
          </a>
        </div>

        <div id="report-alert" style="display: none; padding: 10px 16px; border-radius: 8px; margin-bottom: 1.25rem; font-size: 13px; font-weight: 500;"></div>

        <!-- Incident Report Form -->
        <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
          <form id="incident-report-form">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.25rem; margin-bottom: 1.25rem;">
              <div>
                <label style="font-size: 13px; font-weight: 600; color: var(--text-main); display: block; margin-bottom: 6px;">Incident Category *</label>
                <select id="incident-type" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;" required>
                  <option value="rash_driving">Rash Driving / Dangerous Overspeeding</option>
                  <option value="helmet_violation">No Helmet Provided / Helmet Refused</option>
                  <option value="route_deviation">Unauthorized Route Deviation</option>
                  <option value="harassment">Misconduct / Inappropriate Behavior</option>
                  <option value="commercial_demand">Commercial Fare Demanded (Beyond Fuel Split)</option>
                  <option value="other">Other Campus Safety Concern</option>
                </select>
              </div>

              <div>
                <label style="font-size: 13px; font-weight: 600; color: var(--text-main); display: block; margin-bottom: 6px;">Associated Ride (Optional)</label>
                <select id="incident-ride-select" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
                  <option value="">No specific ride / General Campus Concern</option>
                </select>
              </div>
            </div>

            <div style="margin-bottom: 1.25rem;">
              <label style="font-size: 13px; font-weight: 600; color: var(--text-main); display: block; margin-bottom: 6px;">Detailed Incident Description *</label>
              <textarea id="incident-desc" rows="4" placeholder="Please describe what happened, date, time, location, motorcycle registration if known, and any immediate actions taken." style="width: 100%; padding: 10px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; font-family: inherit; resize: vertical; box-sizing: border-box;" required></textarea>
            </div>

            <div style="background: var(--bg-subtle); padding: 12px 16px; border-radius: 8px; margin-bottom: 1.5rem; border: 1px solid var(--border-subtle); font-size: 12px; color: var(--text-muted); line-height: 1.45; display: flex; align-items: flex-start; gap: 8px;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="2" style="flex-shrink: 0; margin-top: 2px;"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              <div><strong style="color: var(--text-main);">Proctorial Confidentiality:</strong> Reports submitted here are encrypted and routed directly to the university disciplinary board and campus security team.</div>
            </div>

            <button type="submit" style="display: inline-flex; align-items: center; gap: 6px; padding: 10px 20px; font-size: 14px; font-weight: 600; border-radius: 9px; background: #55B4F0; color: #FFFFFF; border: none; cursor: pointer; transition: background 0.15s ease;" onmouseover="this.style.background='#339FE5'" onmouseout="this.style.background='#55B4F0'">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" x2="11" y1="2" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
              Submit Incident Report
            </button>
          </form>
        </div>

      </div>
    </div>
  `;
}

export async function initReportIncidentEvents() {
  const form = document.getElementById("incident-report-form");
  const rideSelect = document.getElementById("incident-ride-select");
  const alertEl = document.getElementById("report-alert");

  if (!form) return;

  const showAlert = (msg, isErr = false) => {
    if (!alertEl) return;
    alertEl.style.display = "block";
    alertEl.style.background = isErr ? "rgba(239, 68, 68, 0.1)" : "rgba(22, 163, 106, 0.1)";
    alertEl.style.color = isErr ? "#EF4444" : "#16A36A";
    alertEl.textContent = msg;
    window.scrollTo({ top: 100, behavior: "smooth" });
  };

  // Populate recent rides in select
  try {
    const res = await fetchWithAuth("/api/v1/my-rides");
    if (res.ok) {
      const data = await res.json();
      const requests = data.passenger_requests || [];
      if (rideSelect && requests.length > 0) {
        requests.forEach(r => {
          if (r.ride) {
            const opt = document.createElement("option");
            opt.value = r.ride.id;
            opt.textContent = `Ride #${r.ride.id}: ${r.ride.origin} → ${r.ride.destination} (${r.status})`;
            rideSelect.appendChild(opt);
          }
        });
      }
    }
  } catch (e) {
    // ignore
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const type = document.getElementById("incident-type")?.value;
    const rideId = document.getElementById("incident-ride-select")?.value;
    const desc = document.getElementById("incident-desc")?.value?.trim();

    if (!desc) {
      showAlert("Please enter an incident description.", true);
      return;
    }

    try {
      const payload = {
        incident_type: type,
        description: desc
      };
      if (rideId) payload.ride_id = parseInt(rideId, 10);

      const res = await fetchWithAuth("/api/v1/safety/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showAlert("Incident report submitted successfully. University Campus Security has been alerted.");
        form.reset();
      } else {
        const err = await res.json().catch(() => ({}));
        showAlert(err.detail || "Error submitting report", true);
      }
    } catch (e) {
      showAlert("Network error submitting report", true);
    }
  });
}
