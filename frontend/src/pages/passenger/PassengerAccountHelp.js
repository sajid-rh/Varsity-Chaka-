import { getUser, fetchWithAuth, isAuthenticated } from "../../utils/auth.js";
import { t } from "../../utils/i18n.js";

// ==========================================
// 1. STUDENT VERIFICATION PAGE
// ==========================================
export function renderStudentVerificationPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  const user = getUser() || {};
  const isApproved = user.is_verified || user.role === "student" || user.is_rider;
  const isRiderApproved = user.is_rider && user.rider_verification_status === "approved";

  return `
    <div class="passenger-verification-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 960px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                🎓 Academic Identity Vetting
              </span>
              <span class="badge" style="background: rgba(59, 130, 246, 0.15); color: #3b82f6; font-weight: 700; font-size: 0.75rem;">
                Daffodil International University
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_student_verification") || "Student Verification"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Your verified university student status, institutional email vetting, and Rider eligibility.
            </p>
          </div>
          <a href="#/profile" class="btn btn-outline btn-sm">Edit Profile</a>
        </div>

        <!-- Verification Status Cards Grid -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.25rem; margin-bottom: 1.5rem;">
          
          <!-- Student Commuter Status -->
          <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle); border-top: 4px solid #10b981;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
              <div style="font-size: 1.75rem;">🎒</div>
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700;">
                ✓ Active Student
              </span>
            </div>
            <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.25rem; color: var(--text-main);">
              Passenger Verification
            </h3>
            <p style="font-size: 0.82rem; color: var(--text-light); line-height: 1.4; margin-bottom: 1rem;">
              Verified via institutional domain (<code>${user.email || 'student@diu.edu.bd'}</code>). Eligible to book campus rides along all corridors.
            </p>
            <div style="font-size: 0.8rem; color: var(--text-muted); padding-top: 0.75rem; border-top: 1px solid var(--border-subtle);">
              Student ID: <strong>${user.student_id || '211-15-XXXX'}</strong>
            </div>
          </div>

          <!-- Rider Captain Status -->
          <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle); border-top: 4px solid ${isRiderApproved ? '#10b981' : '#f59e0b'};">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
              <div style="font-size: 1.75rem;">🏍️</div>
              <span class="badge" style="background: ${isRiderApproved ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)'}; color: ${isRiderApproved ? '#10b981' : '#f59e0b'}; font-weight: 700;">
                ${isRiderApproved ? '✓ Verified Captain' : (user.rider_verification_status === 'pending' ? '⏳ Under Review' : 'Not Registered')}
              </span>
            </div>
            <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.25rem; color: var(--text-main);">
              Rider Captain Eligibility
            </h3>
            <p style="font-size: 0.82rem; color: var(--text-light); line-height: 1.4; margin-bottom: 1rem;">
              ${isRiderApproved
      ? 'Your BRTA driving license and motorcycle papers are vetted. You can switch to Rider Mode anytime.'
      : 'Offer rides on campus by submitting your valid BRTA driving license and bike registration.'}
            </p>
            <div style="padding-top: 0.75rem; border-top: 1px solid var(--border-subtle);">
              ${isRiderApproved ? `
                <button class="btn btn-primary btn-sm switch-to-rider-shortcut" style="width: 100%;">
                  Switch to Rider Mode
                </button>
              ` : `
                <a href="#/become-a-rider" class="btn btn-outline btn-sm" style="display: block; text-align: center;">
                  Become a Verified Rider
                </a>
              `}
            </div>
          </div>

        </div>

        <!-- Verification Details & Requirements -->
        <div class="card" style="padding: 1.75rem; border: 1px solid var(--border-subtle);">
          <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 1rem;">University Verification Checklist</h3>
          
          <div style="display: flex; flex-direction: column; gap: 0.85rem;">
            <div style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem; background: var(--bg-surface); border-radius: var(--radius-md);">
              <span style="color: #10b981; font-size: 1.25rem;">✓</span>
              <div>
                <strong style="font-size: 0.88rem; color: var(--text-main);">Institutional Email Verified</strong>
                <div style="font-size: 0.8rem; color: var(--text-light);">${user.email || 'student@diu.edu.bd'} confirmed active</div>
              </div>
            </div>

            <div style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem; background: var(--bg-surface); border-radius: var(--radius-md);">
              <span style="color: #10b981; font-size: 1.25rem;">✓</span>
              <div>
                <strong style="font-size: 0.88rem; color: var(--text-main);">University Enrollment Standing</strong>
                <div style="font-size: 0.8rem; color: var(--text-light);">Undergraduate / Graduate Student at DIU Ashulia Smart City</div>
              </div>
            </div>

            <div style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem; background: var(--bg-surface); border-radius: var(--radius-md);">
              <span style="color: #10b981; font-size: 1.25rem;">✓</span>
              <div>
                <strong style="font-size: 0.88rem; color: var(--text-main);">Safety Charter Acknowledgment</strong>
                <div style="font-size: 0.8rem; color: var(--text-light);">Agreed to 1:1 safety rules and mandatory helmet compliance</div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  `;
}

export function initStudentVerificationEvents() {
  document.querySelectorAll(".switch-to-rider-shortcut").forEach(btn => {
    btn.addEventListener("click", () => {
      // Trigger mode switch via existing custom event
      import("../../utils/auth.js").then(({ setAppMode }) => {
        setAppMode("rider");
        window.dispatchEvent(new CustomEvent("appModeChanged", { detail: { mode: "rider" } }));
      });
    });
  });
}

// ==========================================
// 2. MESSAGES & SUPPORT PAGE
// ==========================================
export function renderMessagesSupportPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="passenger-messages-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                💬 Student Commuter Helpdesk
              </span>
              <span class="badge" style="background: rgba(59, 130, 246, 0.15); color: #3b82f6; font-weight: 700; font-size: 0.75rem;">
                Inquiries & Dispatch
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_messages_support") || "Messages & Support"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Communicate with university support admins, view inquiry responses, and send messages.
            </p>
          </div>
          <a href="#/contact-support" class="btn btn-primary btn-sm">➕ New Inquiry</a>
        </div>

        <!-- Inquiries / Messages Container -->
        <div id="messages-list-container">
          <div class="card" style="padding: 2.5rem; text-align: center; color: var(--text-light);">
            Loading your support tickets and messages...
          </div>
        </div>

      </div>
    </div>
  `;
}

export async function initMessagesSupportEvents() {
  const container = document.getElementById("messages-list-container");
  if (!container) return;

  try {
    const res = await fetchWithAuth("/api/v1/support/tickets/my");
    if (!res.ok) throw new Error("Failed to load tickets");
    const tickets = await res.json();

    if (!tickets || tickets.length === 0) {
      container.innerHTML = `
        <div class="card text-center" style="padding: 3rem 1.5rem; border: 1px dashed var(--border-subtle);">
          <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">💬</div>
          <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.4rem; color: var(--text-main);">No Support Tickets Yet</h3>
          <p style="color: var(--text-light); font-size: 0.88rem; max-width: 440px; margin: 0 auto 1.25rem; line-height: 1.5;">
            Have a question about campus corridors, lost a personal item, or need help with a ride? Submit an inquiry and our campus desk will assist you.
          </p>
          <a href="#/contact-support" class="btn btn-primary btn-sm">➕ Submit New Inquiry</a>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        ${tickets.map(t => {
      const dateStr = t.created_at ? new Date(t.created_at).toLocaleDateString() : "Recent";
      const isResolved = t.status === "resolved";
      const statusBadge = isResolved
        ? `<span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700;">✓ Resolved</span>`
        : `<span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; font-weight: 700;">⏳ ${t.status.toUpperCase()}</span>`;

      return `
            <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle); border-left: 4px solid ${isResolved ? '#10b981' : '#f59e0b'};">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.5rem;">
                <div>
                  <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                    ${statusBadge}
                    <span class="badge" style="background: rgba(59, 130, 246, 0.1); color: #3b82f6; font-size: 0.75rem;">${t.category}</span>
                  </div>
                  <h3 style="font-size: 1.05rem; font-weight: 700; color: var(--text-main); margin: 0;">${t.subject}</h3>
                </div>
                <span style="font-size: 0.8rem; color: var(--text-muted);">${dateStr}</span>
              </div>
              <p style="font-size: 0.88rem; color: var(--text-light); line-height: 1.45; margin: 0 0 0.75rem;">
                ${t.description}
              </p>
              ${t.admin_response ? `
                <div style="background: var(--bg-surface); padding: 0.75rem 1rem; border-radius: var(--radius-md); border-left: 3px solid var(--primary); margin-bottom: 0.5rem;">
                  <strong style="font-size: 0.8rem; color: var(--primary); display: block; margin-bottom: 0.2rem;">🏛️ Campus Desk Response:</strong>
                  <p style="font-size: 0.84rem; color: var(--text-main); margin: 0; line-height: 1.4;">${t.admin_response}</p>
                </div>
              ` : ''}
              <div style="font-size: 0.78rem; color: var(--text-muted); font-weight: 600;">
                Ticket #${t.ticket_number}
              </div>
            </div>
          `;
    }).join("")}
      </div>
    `;
  } catch (err) {
    container.innerHTML = `
      <div class="card text-center" style="padding: 2rem; color: var(--danger);">
        Error loading support messages. Please refresh or try again later.
      </div>
    `;
  }
}

// ==========================================
// 3. HELP & FAQS PAGE
// ==========================================
const FAQS = [
  {
    q: "How does Varsity Chaka match me with a student rider?",
    a: "When you search for a ride on the 'Find a Ride' page, our smart corridor matching engine compares your departure point (e.g. Mirpur 10, Dhanmondi, Uttara) with verified university riders heading toward campus at the same time."
  },
  {
    q: "How does the fuel cost-sharing contribution work?",
    a: "Varsity Chaka is strictly non-profit. The fuel contribution (typically ৳50-৳70) is calculated based on the actual distance and motorcycle fuel consumption, allowing students to split everyday fuel costs without commercial markups."
  },
  {
    q: "Are helmets mandatory for passengers?",
    a: "Yes! Helmet safety is 100% strictly enforced. Every Rider Captain is required to provide a sanitized, secure helmet for the pillion student before starting the commute."
  },
  {
    q: "Can I cancel a ride request?",
    a: "Yes, you can cancel your request anytime before pickup directly from the 'My Bookings' page. Please cancel at least 30 minutes in advance so your fellow student can offer the seat to another peer."
  },
  {
    q: "Where are the official pickup and dropoff points on campus?",
    a: "Official DIU pickup and dropoff points are located at DIU Main Gate, Knowledge Tower Entry, and Academic Building 4 roundabout to ensure smooth traffic flow."
  }
];

export function renderHelpFaqsPage() {
  return `
    <div class="passenger-faqs-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 960px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                📚 Knowledge Base & FAQs
              </span>
              <span class="badge" style="background: rgba(59, 130, 246, 0.15); color: #3b82f6; font-weight: 700; font-size: 0.75rem;">
                Campus Commuter Guide
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_help_faqs") || "Help & FAQs"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Frequently asked questions about campus rides, cost-sharing, safety rules, and booking procedures.
            </p>
          </div>
          <a href="#/contact-support" class="btn btn-primary btn-sm">Contact Support</a>
        </div>

        <!-- Search Bar -->
        <div class="card" style="padding: 0.75rem 1.25rem; margin-bottom: 1.5rem; border: 1px solid var(--border-subtle);">
          <input type="text" id="faq-search-input" placeholder="🔍 Search FAQs (e.g. helmet, cost, cancellation)..." style="width: 100%; border: none; outline: none; background: transparent; color: var(--text-main); font-size: 0.9rem;">
        </div>

        <!-- Accordions -->
        <div id="faq-accordion-list" style="display: flex; flex-direction: column; gap: 0.75rem;">
          ${FAQS.map((faq, idx) => `
            <div class="card faq-item" style="padding: 1.25rem 1.5rem; border: 1px solid var(--border-subtle); cursor: pointer;">
              <div class="faq-question" style="display: flex; justify-content: space-between; align-items: center; font-weight: 700; color: var(--text-main); font-size: 0.95rem;">
                <span>${faq.q}</span>
                <span class="faq-toggle-icon" style="font-size: 1.1rem; color: var(--primary);">+</span>
              </div>
              <div class="faq-answer" style="display: none; padding-top: 0.85rem; font-size: 0.88rem; color: var(--text-light); line-height: 1.5; border-top: 1px solid var(--border-subtle); margin-top: 0.75rem;">
                ${faq.a}
              </div>
            </div>
          `).join("")}
        </div>

      </div>
    </div>
  `;
}

export function initHelpFaqsEvents() {
  const items = document.querySelectorAll(".faq-item");
  items.forEach(item => {
    item.addEventListener("click", () => {
      const ans = item.querySelector(".faq-answer");
      const icon = item.querySelector(".faq-toggle-icon");
      if (!ans) return;
      const isOpen = ans.style.display === "block";
      ans.style.display = isOpen ? "none" : "block";
      if (icon) icon.textContent = isOpen ? "+" : "−";
    });
  });

  const searchInput = document.getElementById("faq-search-input");
  searchInput?.addEventListener("input", (e) => {
    const q = e.target.value.toLowerCase().trim();
    items.forEach(item => {
      const text = item.textContent.toLowerCase();
      item.style.display = text.includes(q) ? "block" : "none";
    });
  });
}

// ==========================================
// 4. CONTACT SUPPORT PAGE
// ==========================================
export function renderContactSupportPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="passenger-contact-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 900px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                🎧 Campus Support Desk
              </span>
              <span class="badge" style="background: rgba(59, 130, 246, 0.15); color: #3b82f6; font-weight: 700; font-size: 0.75rem;">
                Fast Resolution
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_contact_support") || "Contact Support"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Need help with a ride, lost an item, or have questions for campus mobility administrators?
            </p>
          </div>
          <a href="#/help-faqs" class="btn btn-outline btn-sm">Browse FAQs</a>
        </div>

        <div id="support-alert" style="display: none; padding: 0.85rem 1.25rem; border-radius: var(--radius-md); margin-bottom: 1.25rem; font-size: 0.9rem;"></div>

        <!-- Contact Support Form -->
        <div class="card" style="padding: 2rem; border: 1px solid var(--border-subtle);">
          <form id="contact-support-form">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.25rem; margin-bottom: 1.25rem;">
              <div>
                <label style="font-size: 0.85rem; font-weight: 700; color: var(--text-main); display: block; margin-bottom: 0.35rem;">Inquiry Topic *</label>
                <select id="support-topic" class="form-input" style="width: 100%; padding: 0.65rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);" required>
                  <option value="ride_issue">🏍️ Ride / Booking Assistance</option>
                  <option value="lost_found">🎒 Lost & Found on Campus</option>
                  <option value="fuel_split">⛽ Fuel Contribution Clarification</option>
                  <option value="account_verification">🎓 Student Identity / Email Verification</option>
                  <option value="technical_bug">💻 App Bug / Technical Issue</option>
                  <option value="general">📌 General Campus Inquiry</option>
                </select>
              </div>

              <div>
                <label style="font-size: 0.85rem; font-weight: 700; color: var(--text-main); display: block; margin-bottom: 0.35rem;">Subject *</label>
                <input type="text" id="support-subject" class="form-input" placeholder="e.g. Left water bottle on motorcycle" style="width: 100%; padding: 0.65rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);" required>
              </div>
            </div>

            <div style="margin-bottom: 1.25rem;">
              <label style="font-size: 0.85rem; font-weight: 700; color: var(--text-main); display: block; margin-bottom: 0.35rem;">Message / Details *</label>
              <textarea id="support-message" rows="4" class="form-input" placeholder="Please provide details so our team can assist you promptly." style="width: 100%; padding: 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);" required></textarea>
            </div>

            <button type="submit" class="btn btn-primary" style="padding: 0.75rem 2rem; font-weight: 700;">
              Send Inquiry to Campus Desk
            </button>
          </form>
        </div>

      </div>
    </div>
  `;
}

export function initContactSupportEvents() {
  const form = document.getElementById("contact-support-form");
  const alertEl = document.getElementById("support-alert");
  if (!form) return;

  const showAlert = (msg, isErr = false) => {
    if (!alertEl) return;
    alertEl.style.display = "block";
    alertEl.style.background = isErr ? "rgba(239, 68, 68, 0.15)" : "rgba(16, 185, 129, 0.15)";
    alertEl.style.color = isErr ? "#ef4444" : "#10b981";
    alertEl.textContent = msg;
    window.scrollTo({ top: 100, behavior: "smooth" });
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const topic = document.getElementById("support-topic")?.value;
    const subject = document.getElementById("support-subject")?.value?.trim();
    const msg = document.getElementById("support-message")?.value?.trim();
    const submitBtn = form.querySelector("button[type='submit']");

    if (!subject || !msg) {
      showAlert("Please enter a subject and message description.", true);
      return;
    }

    const originalBtnText = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Submitting Inquiry...";
    }

    try {
      const res = await fetchWithAuth("/api/v1/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: topic || "general",
          subject: subject,
          description: msg
        })
      });

      if (res.ok) {
        const ticketData = await res.json();
        showAlert(`Thank you! Your inquiry has been registered with Ticket #${ticketData.ticket_number}. Our campus support desk will review and respond shortly.`);
        form.reset();
      } else {
        const err = await res.json().catch(() => ({}));
        showAlert(err.detail || "Unable to submit inquiry. Please try again or email campus support.", true);
      }
    } catch (e) {
      showAlert("Network error. Please try again or contact campus safety directly.", true);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }
  });
}
