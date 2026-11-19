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
    <div class="passenger-safety-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                🛡️ Campus Safety Protocol
              </span>
              <span class="badge" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; font-weight: 700; font-size: 0.75rem;">
                24/7 Security Dispatch
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_safety_center") || "Safety Center"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              University security standards, peer verification rules, and emergency response tools.
            </p>
          </div>
          <div style="display: flex; gap: 0.5rem;">
            <a href="#/emergency-contacts" class="btn btn-outline btn-sm">📞 Emergency Contacts</a>
            <button id="trigger-sos-modal-btn" class="btn btn-sm" style="background: #ef4444; color: #fff; font-weight: 700; border: none;">
              🚨 Campus SOS
            </button>
          </div>
        </div>

        <div id="safety-alert" style="display: none; padding: 0.85rem 1.25rem; border-radius: var(--radius-md); margin-bottom: 1.25rem; font-size: 0.9rem;"></div>

        <!-- SOS Emergency Modal -->
        <div id="sos-modal-overlay" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.65); z-index: 1000; align-items: center; justify-content: center; padding: 1rem;">
          <div class="card" style="max-width: 500px; width: 100%; padding: 2rem; border: 2px solid #ef4444; box-shadow: 0 20px 40px rgba(239,68,68,0.3);">
            <div style="font-size: 3rem; text-align: center; margin-bottom: 0.5rem;">🚨</div>
            <h2 style="font-size: 1.4rem; font-weight: 800; color: #ef4444; text-align: center; margin-bottom: 0.5rem;">
              EMERGENCY SOS DISPATCH
            </h2>
            <p style="font-size: 0.88rem; color: var(--text-light); text-align: center; margin-bottom: 1.5rem; line-height: 1.45;">
              Triggering this alert immediately notifies University Campus Security, DIU Proctorial Team, and your registered Emergency Contacts with your GPS telemetry.
            </p>
            <div style="display: flex; flex-direction: column; gap: 0.75rem;">
              <button id="confirm-sos-btn" class="btn" style="background: #ef4444; color: #fff; font-weight: 800; padding: 0.75rem; border: none; font-size: 1rem;">
                BROADCAST SOS ALERT NOW
              </button>
              <button id="cancel-sos-btn" class="btn btn-outline" style="padding: 0.6rem;">
                Cancel / False Alarm
              </button>
            </div>
          </div>
        </div>

        <!-- 4 Golden Safety Pillars -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
          <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 2rem; margin-bottom: 0.5rem;">🪖</div>
            <h4 style="font-size: 1.05rem; font-weight: 700; margin: 0 0 0.35rem; color: var(--text-main);">Mandatory Helmet Rule</h4>
            <p style="font-size: 0.82rem; color: var(--text-light); margin: 0; line-height: 1.4;">
              Every Rider Captain is mandated by university regulations to provide a clean, secure helmet for the student pillion before commencing the ride.
            </p>
          </div>

          <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 2rem; margin-bottom: 0.5rem;">🎓</div>
            <h4 style="font-size: 1.05rem; font-weight: 700; margin: 0 0 0.35rem; color: var(--text-main);">Zero Outside Strangers</h4>
            <p style="font-size: 0.82rem; color: var(--text-light); margin: 0; line-height: 1.4;">
              100% of riders and passengers are verified university peers with active institutional email and scanned Student IDs.
            </p>
          </div>

          <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 2rem; margin-bottom: 0.5rem;">🤝</div>
            <h4 style="font-size: 1.05rem; font-weight: 700; margin: 0 0 0.35rem; color: var(--text-main);">Strict 1:1 Commute Ratio</h4>
            <p style="font-size: 0.82rem; color: var(--text-light); margin: 0; line-height: 1.4;">
              Maximum one passenger per motorcycle. Overloading, tandem carrying, or commercial freight are strictly prohibited on campus.
            </p>
          </div>

          <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 2rem; margin-bottom: 0.5rem;">📍</div>
            <h4 style="font-size: 1.05rem; font-weight: 700; margin: 0 0 0.35rem; color: var(--text-main);">Campus Corridor Tracking</h4>
            <p style="font-size: 0.82rem; color: var(--text-light); margin: 0; line-height: 1.4;">
              Rides are monitored along designated highway routes with timestamp checkpoints between campus gates and student residential zones.
            </p>
          </div>
        </div>

        <!-- Quick Emergency Contacts Banner -->
        <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h3 style="font-size: 1.1rem; font-weight: 700; margin: 0 0 0.25rem;">University Emergency Hotlines</h3>
            <p style="font-size: 0.85rem; color: var(--text-light); margin: 0;">
              DIU Campus Security: <strong>+880 1847-140000</strong> • National Emergency: <strong>999</strong> • Proctor Office: <strong>+880 1847-140111</strong>
            </p>
          </div>
          <a href="#/report-incident" class="btn btn-outline btn-sm">Report a Concern</a>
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
    alertEl.style.background = isErr ? "rgba(239, 68, 68, 0.15)" : "rgba(16, 185, 129, 0.15)";
    alertEl.style.color = isErr ? "#ef4444" : "#10b981";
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
        showAlert("🚨 SOS Alert successfully broadcast to Campus Security and Emergency Contacts.");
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
    <div class="passenger-contacts-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                👨‍👩‍👦 Trusted Safety Circle
              </span>
              <span class="badge" style="background: rgba(59, 130, 246, 0.15); color: #3b82f6; font-weight: 700; font-size: 0.75rem;">
                Automatic SOS Notification
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_emergency_contacts") || "Emergency Contacts"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Family members, guardians, or roommates who receive instant notification during SOS alerts.
            </p>
          </div>
          <button id="add-contact-btn" class="btn btn-primary btn-sm">➕ Add Contact</button>
        </div>

        <div id="contact-alert" style="display: none; padding: 0.85rem 1.25rem; border-radius: var(--radius-md); margin-bottom: 1.25rem; font-size: 0.9rem;"></div>

        <!-- Add Contact Form / Card -->
        <div id="add-contact-card" class="card" style="display: none; padding: 1.5rem; margin-bottom: 1.5rem; border: 1px solid var(--primary);">
          <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 1rem;">Add Trusted Contact</h3>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1rem;">
            <div>
              <label style="font-size: 0.82rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 0.35rem;">Contact Name</label>
              <input type="text" id="contact-name" class="form-input" placeholder="e.g. Father, Mother, Sibling" style="width: 100%; padding: 0.55rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);">
            </div>
            <div>
              <label style="font-size: 0.82rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 0.35rem;">Relationship</label>
              <input type="text" id="contact-relation" class="form-input" placeholder="e.g. Parent, Guardian, Friend" style="width: 100%; padding: 0.55rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);">
            </div>
            <div>
              <label style="font-size: 0.82rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 0.35rem;">Phone Number</label>
              <input type="text" id="contact-phone" class="form-input" placeholder="e.g. 01711000000" style="width: 100%; padding: 0.55rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);">
            </div>
          </div>
          <div style="display: flex; gap: 0.5rem; justify-content: flex-end;">
            <button id="cancel-contact-btn" class="btn btn-outline btn-sm">Cancel</button>
            <button id="save-contact-btn" class="btn btn-primary btn-sm">Save Contact</button>
          </div>
        </div>

        <!-- Contacts List Container -->
        <div id="contacts-list-container">
          <div class="card" style="padding: 2.5rem; text-align: center; color: var(--text-light);">
            Loading emergency contacts...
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
              <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">👥</div>
              <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.4rem;">No Emergency Contacts Added</h3>
              <p style="color: var(--text-light); font-size: 0.88rem; max-width: 420px; margin: 0 auto 1.25rem;">
                Add at least one family member or guardian to ensure they are alerted if you ever trigger Campus SOS.
              </p>
              <button class="btn btn-primary btn-sm trigger-add-contact">Add First Contact</button>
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
              <div class="card" style="padding: 1.25rem 1.5rem; border: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center;">
                <div>
                  <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                    <span style="font-weight: 700; font-size: 1.05rem; color: var(--text-main);">${c.name}</span>
                    <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.72rem;">${c.relationship || "Guardian"}</span>
                  </div>
                  <div style="font-size: 0.88rem; color: var(--text-light);">
                    📞 <strong>${c.phone}</strong>
                  </div>
                </div>
                <button class="delete-contact-btn" data-id="${c.id}" style="background: none; border: none; cursor: pointer; color: var(--danger); font-size: 0.85rem;" title="Delete Contact">
                  🗑️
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
        container.innerHTML = `<div class="card text-center" style="padding: 2rem; color: var(--danger);">Failed to load contacts.</div>`;
      }
    } catch (e) {
      container.innerHTML = `<div class="card text-center" style="padding: 2rem; color: var(--danger);">Network error loading contacts.</div>`;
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
    <div class="passenger-report-incident-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 900px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; font-weight: 700; font-size: 0.75rem;">
                ⚖️ Zero Tolerance Policy
              </span>
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                Confidential Investigation
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_report_incident") || "Report an Incident"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Confidential reporting channel for safety infractions, harassment, overspeeding, or university guideline violations.
            </p>
          </div>
          <a href="#/safety-center" class="btn btn-outline btn-sm">Safety Protocols</a>
        </div>

        <div id="report-alert" style="display: none; padding: 0.85rem 1.25rem; border-radius: var(--radius-md); margin-bottom: 1.25rem; font-size: 0.9rem;"></div>

        <!-- Incident Report Form -->
        <div class="card" style="padding: 2rem; border: 1px solid var(--border-subtle);">
          <form id="incident-report-form">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.25rem; margin-bottom: 1.25rem;">
              <div>
                <label style="font-size: 0.85rem; font-weight: 700; color: var(--text-main); display: block; margin-bottom: 0.35rem;">Incident Category *</label>
                <select id="incident-type" class="form-input" style="width: 100%; padding: 0.65rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);" required>
                  <option value="rash_driving">🏎️ Rash Driving / Dangerous Overspeeding</option>
                  <option value="helmet_violation">🪖 No Helmet Provided / Helmet Refused</option>
                  <option value="route_deviation">🗺️ Unauthorized Route Deviation</option>
                  <option value="harassment">⚠️ Misconduct / Inappropriate Behavior</option>
                  <option value="commercial_demand">💰 Commercial Fare Demanded (Beyond Fuel Split)</option>
                  <option value="other">📌 Other Campus Safety Concern</option>
                </select>
              </div>

              <div>
                <label style="font-size: 0.85rem; font-weight: 700; color: var(--text-main); display: block; margin-bottom: 0.35rem;">Associated Ride (Optional)</label>
                <select id="incident-ride-select" class="form-input" style="width: 100%; padding: 0.65rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);">
                  <option value="">No specific ride / General Campus Concern</option>
                </select>
              </div>
            </div>

            <div style="margin-bottom: 1.25rem;">
              <label style="font-size: 0.85rem; font-weight: 700; color: var(--text-main); display: block; margin-bottom: 0.35rem;">Detailed Incident Description *</label>
              <textarea id="incident-desc" rows="4" class="form-input" placeholder="Please describe what happened, date, time, location, motorcycle registration if known, and any immediate actions taken." style="width: 100%; padding: 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);" required></textarea>
            </div>

            <div style="background: var(--bg-surface); padding: 1rem 1.25rem; border-radius: var(--radius-md); margin-bottom: 1.5rem; border: 1px solid var(--border-subtle); font-size: 0.82rem; color: var(--text-light); line-height: 1.45;">
              🔒 <strong>Proctorial Confidentiality:</strong> Reports submitted here are encrypted and routed directly to the university disciplinary board and campus security team.
            </div>

            <button type="submit" class="btn btn-primary" style="padding: 0.75rem 2rem; font-weight: 700;">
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
    alertEl.style.background = isErr ? "rgba(239, 68, 68, 0.15)" : "rgba(16, 185, 129, 0.15)";
    alertEl.style.color = isErr ? "#ef4444" : "#10b981";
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
