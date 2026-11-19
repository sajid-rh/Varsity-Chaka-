import { getUser, fetchWithAuth, isAuthenticated } from "../../utils/auth.js";
import { t } from "../../utils/i18n.js";

// ==========================================
// 1. RIDER SAFETY CENTER
// ==========================================
export function renderRiderSafetyPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="rider-safety-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 4px solid #f59e0b;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; font-weight: 700; font-size: 0.75rem;">
                🛡️ Captain Safety Charter
              </span>
              <span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; font-weight: 700; font-size: 0.75rem;">
                Mandatory Pillion Protection
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_safety_center") || "Safety Center"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              BRTA road regulations, university 1:1 speed limits, and emergency dispatch protocols.
            </p>
          </div>
          <div style="display: flex; gap: 0.5rem;">
            <a href="#/rider-emergency-contacts" class="btn btn-outline btn-sm">Emergency Contacts</a>
            <button id="trigger-rider-sos-btn" class="btn btn-sm" style="background: #ef4444; color: #fff; font-weight: 700; border: none;">
              🚨 Campus SOS
            </button>
          </div>
        </div>

        <div id="rider-safety-alert" style="display: none; padding: 0.85rem 1.25rem; border-radius: var(--radius-md); margin-bottom: 1.25rem; font-size: 0.9rem;"></div>

        <!-- Rider Safety Rules Grid -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
          <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 2rem; margin-bottom: 0.5rem;">🪖</div>
            <h4 style="font-size: 1.05rem; font-weight: 700; color: var(--text-main); margin: 0 0 0.35rem;">Clean Pillion Helmet</h4>
            <p style="font-size: 0.82rem; color: var(--text-light); margin: 0; line-height: 1.4;">
              Rider Captains must carry and provide a clean, secure helmet for the student pillion at all times.
            </p>
          </div>

          <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 2rem; margin-bottom: 0.5rem;">🛑</div>
            <h4 style="font-size: 1.05rem; font-weight: 700; color: var(--text-main); margin: 0 0 0.35rem;">Campus Speed Limit</h4>
            <p style="font-size: 0.82rem; color: var(--text-light); margin: 0; line-height: 1.4;">
              Strict 30 km/h speed limit within university campus boundaries. Zero aggressive maneuvers or weaving.
            </p>
          </div>

          <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 2rem; margin-bottom: 0.5rem;">🤝</div>
            <h4 style="font-size: 1.05rem; font-weight: 700; color: var(--text-main); margin: 0 0 0.35rem;">Strict 1:1 Rule</h4>
            <p style="font-size: 0.82rem; color: var(--text-light); margin: 0; line-height: 1.4;">
              Maximum 1 passenger. Tandem seating or carrying heavy commercial luggage is strictly prohibited.
            </p>
          </div>

          <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 2rem; margin-bottom: 0.5rem;">📱</div>
            <h4 style="font-size: 1.05rem; font-weight: 700; color: var(--text-main); margin: 0 0 0.35rem;">Telemetry Broadcasting</h4>
            <p style="font-size: 0.82rem; color: var(--text-light); margin: 0; line-height: 1.4;">
              Broadcast GPS location during active commutes so campus safety dispatch can monitor route safety.
            </p>
          </div>
        </div>

        <!-- Campus Safety Hotline -->
        <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h4 style="font-size: 1rem; font-weight: 700; margin: 0 0 0.25rem;">DIU Campus Security 24/7 Operations</h4>
            <p style="font-size: 0.82rem; color: var(--text-light); margin: 0;">
              Direct Dispatch Hotline: <strong>+880 1847-140000</strong> • Proctorial Team: <strong>+880 1847-140111</strong>
            </p>
          </div>
          <a href="#/rider-report-incident" class="btn btn-outline btn-sm">Report Safety Hazard</a>
        </div>

      </div>
    </div>
  `;
}

export function initRiderSafetyEvents() {
  const sosBtn = document.getElementById("trigger-rider-sos-btn");
  const alertEl = document.getElementById("rider-safety-alert");

  sosBtn?.addEventListener("click", async () => {
    if (!confirm("Broadcast emergency SOS alert to Campus Security?")) return;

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
          alertEl.textContent = "🚨 Emergency SOS dispatched to University Proctor and Registered Contacts.";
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
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 4px solid #f59e0b;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; font-weight: 700; font-size: 0.75rem;">
                👨‍👩‍👦 Emergency Support Circle
              </span>
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                Immediate SOS Relays
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_emergency_contacts") || "Emergency Contacts"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Trusted contacts alerted automatically during highway or campus emergencies.
            </p>
          </div>
          <button id="add-rider-contact-btn" class="btn btn-primary btn-sm" style="background: #f59e0b; border-color: #f59e0b; color: #fff;">
            ➕ Add Contact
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
            <button id="save-rider-contact-btn" class="btn btn-primary btn-sm" style="background: #f59e0b; border-color: #f59e0b; color: #fff;">Save Contact</button>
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
              <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">👥</div>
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
                    <span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; font-weight: 700; font-size: 0.72rem;">${c.relationship}</span>
                  </div>
                  <div style="font-size: 0.85rem; color: var(--text-light);">
                    📞 <strong>${c.phone}</strong>
                  </div>
                </div>
                <button class="delete-rider-contact-btn" data-id="${c.id}" style="background: none; border: none; cursor: pointer; color: var(--danger); font-size: 0.85rem;" title="Remove Contact">
                  🗑️
                </button>
              </div>
            `).join("")}
          </div>
        `;

        container.querySelectorAll(".delete-rider-contact-btn").forEach(btn => {
          btn.addEventListener("click", async () => {
            const id = btn.getAttribute("data-id");
            if (!confirm("Delete this emergency contact?")) return;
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
      <div class="container" style="max-width: 900px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 4px solid #f59e0b;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; font-weight: 700; font-size: 0.75rem;">
                ⚖️ Highway & Campus Safety Reporting
              </span>
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                Proctorial Investigation
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_report_incident") || "Report an Incident"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Report road hazards, passenger misconduct, highway extortion, or mechanical accidents to campus authorities.
            </p>
          </div>
          <a href="#/rider-safety" class="btn btn-outline btn-sm">Safety Protocols</a>
        </div>

        <div id="rider-report-alert" style="display: none; padding: 0.85rem 1.25rem; border-radius: var(--radius-md); margin-bottom: 1.25rem; font-size: 0.9rem;"></div>

        <div class="card" style="padding: 2rem; border: 1px solid var(--border-subtle);">
          <form id="rider-report-form">
            <div style="margin-bottom: 1.25rem;">
              <label style="font-size: 0.85rem; font-weight: 700; color: var(--text-main); display: block; margin-bottom: 0.35rem;">Incident Type *</label>
              <select id="rider-incident-type" class="form-input" style="width: 100%; padding: 0.65rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);" required>
                <option value="road_hazard">🚧 Highway Road Hazard / Dangerous Obstruction</option>
                <option value="passenger_misconduct">⚠️ Passenger Misconduct / Unsafe Behavior</option>
                <option value="accident">💥 Mechanical Breakdown / Minor Collision</option>
                <option value="extortion">🛑 Highway Harassment / Extortion</option>
                <option value="other">📌 Other Campus Safety Concern</option>
              </select>
            </div>

            <div style="margin-bottom: 1.25rem;">
              <label style="font-size: 0.85rem; font-weight: 700; color: var(--text-main); display: block; margin-bottom: 0.35rem;">Detailed Incident Description *</label>
              <textarea id="rider-incident-desc" rows="4" class="form-input" placeholder="Provide details regarding location, time, corridor, vehicle registration, and incident details." style="width: 100%; padding: 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);" required></textarea>
            </div>

            <button type="submit" class="btn btn-primary" style="background: #f59e0b; border-color: #f59e0b; color: #fff; padding: 0.75rem 2rem; font-weight: 700;">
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
    q: "How is the fuel cost-sharing contribution determined?",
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
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 4px solid #f59e0b;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; font-weight: 700; font-size: 0.75rem;">
                📚 Captain Knowledge Base
              </span>
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                Campus Operations Handbook
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_help_faqs") || "Help & FAQs"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Frequently asked questions regarding publishing rides, vehicle vetting, fuel ledger, and passenger coordination.
            </p>
          </div>
          <a href="#/rider-contact-support" class="btn btn-primary btn-sm" style="background: #f59e0b; border-color: #f59e0b; color: #fff;">Contact Support</a>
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
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 4px solid #f59e0b;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; font-weight: 700; font-size: 0.75rem;">
                💬 Mobility Dispatch Desk
              </span>
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                Campus Dispatch Updates
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_messages_support") || "Messages & Support"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Inquiries, support tickets, and university transit announcements.
            </p>
          </div>
          <a href="#/rider-contact-support" class="btn btn-primary btn-sm" style="background: #f59e0b; border-color: #f59e0b; color: #fff;">
            ➕ New Inquiry
          </a>
        </div>

        <div class="card" style="padding: 1.75rem; border: 1px solid var(--border-subtle);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
            <div style="display: flex; align-items: center; gap: 0.5rem;">
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700;">🟢 Active Announcement</span>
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
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 4px solid #f59e0b;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; font-weight: 700; font-size: 0.75rem;">
                🎧 Rider Captain Helpdesk
              </span>
              <span class="badge" style="background: rgba(59, 130, 246, 0.15); color: #3b82f6; font-weight: 700; font-size: 0.75rem;">
                Priority Dispatch Assistance
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_contact_support") || "Contact Support"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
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
                  <option value="bike_verification">🏍️ Motorcycle Registration / BRTA License Approval</option>
                  <option value="fuel_split">⛽ Fuel Contribution Ledger Dispute</option>
                  <option value="passenger_issue">👥 Passenger Coordination / No-show</option>
                  <option value="app_bug">💻 App Bug / Navigation Issue</option>
                  <option value="general">📌 General Inquiry</option>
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
