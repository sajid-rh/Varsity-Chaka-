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
    <div class="passenger-verification-page" style="background: var(--bg-subtle); min-height: 100vh; padding: 2rem 2.5rem 3rem; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;">
      <div style="max-width: 1080px; margin: 0 auto;">
        <!-- Compact Left-Aligned Header -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.75rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; color: var(--text-main); margin: 0 0 0.35rem; line-height: 1.2;">
              ${t("nav_student_verification") || "Student Verification Status"}
            </h1>
            <p style="font-size: 14px; color: var(--text-muted); margin: 0;">
              Your verified university student credentials, institutional email vetting, and Rider eligibility.
            </p>
          </div>
          <a href="#/profile" style="display: inline-flex; align-items: center; gap: 0.4rem; padding: 7px 14px; border-radius: 9px; font-size: 13px; font-weight: 600; background: var(--bg-card); color: var(--text-main); border: 1px solid var(--border-subtle); text-decoration: none; transition: background 0.15s ease;" onmouseover="this.style.background='#F8FAFC'" onmouseout="this.style.background='#FFFFFF'">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            Edit Profile
          </a>
        </div>

        <!-- Verification Status Cards Grid -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
          
          <!-- Student Commuter Status -->
          <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-top: 3px solid #16A36A; border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
              <div style="width: 32px; height: 32px; border-radius: 8px; background: rgba(22, 163, 106, 0.1); color: #16A36A; display: flex; align-items: center; justify-content: center;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
              </div>
              <span style="display: inline-flex; align-items: center; padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; background: rgba(22, 163, 106, 0.1); color: #16A36A;">
                Active Student
              </span>
            </div>
            <h3 style="font-size: 16px; font-weight: 600; margin: 0 0 6px; color: var(--text-main);">
              Passenger Verification
            </h3>
            <p style="font-size: 13px; color: var(--text-muted); line-height: 1.45; margin: 0 0 14px;">
              Verified via institutional domain (<code style="font-size: 12px; background: #F1F5F9; padding: 2px 6px; border-radius: 4px; color: var(--text-main);">${user.email || 'student@diu.edu.bd'}</code>). Eligible to book campus rides along all corridors.
            </p>
            <div style="font-size: 12px; color: var(--text-muted); padding-top: 10px; border-top: 1px solid var(--border-subtle);">
              Student ID: <strong style="color: var(--text-main);">${user.student_id || '211-15-XXXX'}</strong>
            </div>
          </div>

          <!-- Rider Captain Status -->
          <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-top: 3px solid ${isRiderApproved ? '#16A36A' : '#F59E0B'}; border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
              <div style="width: 32px; height: 32px; border-radius: 8px; background: ${isRiderApproved ? 'rgba(22, 163, 106, 0.1)' : 'rgba(245, 158, 11, 0.1)'}; color: ${isRiderApproved ? '#16A36A' : '#F59E0B'}; display: flex; align-items: center; justify-content: center;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/></svg>
              </div>
              <span style="display: inline-flex; align-items: center; padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; background: ${isRiderApproved ? 'rgba(22, 163, 106, 0.1)' : 'rgba(245, 158, 11, 0.1)'}; color: ${isRiderApproved ? '#16A36A' : '#F59E0B'};">
                ${isRiderApproved ? 'Verified Captain' : (user.rider_verification_status === 'pending' ? 'Under Review' : 'Not Registered')}
              </span>
            </div>
            <h3 style="font-size: 16px; font-weight: 600; margin: 0 0 6px; color: var(--text-main);">
              Rider Captain Eligibility
            </h3>
            <p style="font-size: 13px; color: var(--text-muted); line-height: 1.45; margin: 0 0 14px;">
              ${isRiderApproved
                ? 'Your BRTA driving license and motorcycle papers are vetted. You can switch to Rider Mode anytime.'
                : 'Offer rides on campus by submitting your valid BRTA driving license and bike registration.'}
            </p>
            <div style="padding-top: 10px; border-top: 1px solid var(--border-subtle);">
              ${isRiderApproved ? `
                <button class="switch-to-rider-shortcut" style="width: 100%; padding: 8px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; background: #55B4F0; color: #FFFFFF; border: none; cursor: pointer; transition: background 0.15s ease;" onmouseover="this.style.background='#339FE5'" onmouseout="this.style.background='#55B4F0'">
                  Switch to Rider Mode
                </button>
              ` : `
                <a href="#/become-a-rider" style="display: block; text-align: center; padding: 8px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; background: var(--bg-card); color: var(--text-main); border: 1px solid var(--border-subtle); text-decoration: none; transition: background 0.15s ease;" onmouseover="this.style.background='#F8FAFC'" onmouseout="this.style.background='#FFFFFF'">
                  Become a Verified Rider
                </a>
              `}
            </div>
          </div>

        </div>

        <!-- Verification Details & Requirements -->
        <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 22px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
          <h2 style="font-size: 16px; font-weight: 600; margin: 0 0 14px; color: var(--text-main);">University Verification Checklist</h2>
          
          <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            <div style="display: flex; align-items: center; gap: 12px; padding: 12px 16px; background: var(--bg-subtle); border-radius: 8px; border: 1px solid var(--border-subtle);">
              <div style="width: 24px; height: 24px; border-radius: 6px; background: rgba(22, 163, 106, 0.1); color: #16A36A; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <div>
                <div style="font-size: 13px; font-weight: 600; color: var(--text-main);">Institutional Email Verified</div>
                <div style="font-size: 12px; color: var(--text-muted);">${user.email || 'student@diu.edu.bd'} confirmed active</div>
              </div>
            </div>

            <div style="display: flex; align-items: center; gap: 12px; padding: 12px 16px; background: var(--bg-subtle); border-radius: 8px; border: 1px solid var(--border-subtle);">
              <div style="width: 24px; height: 24px; border-radius: 6px; background: rgba(22, 163, 106, 0.1); color: #16A36A; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <div>
                <div style="font-size: 13px; font-weight: 600; color: var(--text-main);">University Enrollment Standing</div>
                <div style="font-size: 12px; color: var(--text-muted);">Undergraduate / Graduate Student at DIU Ashulia Smart City</div>
              </div>
            </div>

            <div style="display: flex; align-items: center; gap: 12px; padding: 12px 16px; background: var(--bg-subtle); border-radius: 8px; border: 1px solid var(--border-subtle);">
              <div style="width: 24px; height: 24px; border-radius: 6px; background: rgba(22, 163, 106, 0.1); color: #16A36A; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <div>
                <div style="font-size: 13px; font-weight: 600; color: var(--text-main);">Safety Charter Acknowledgment</div>
                <div style="font-size: 12px; color: var(--text-muted);">Agreed to 1:1 safety rules and mandatory helmet compliance</div>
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
    <div class="passenger-messages-page" style="background: var(--bg-subtle); min-height: 100vh; padding: 2rem 2.5rem 3rem; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;">
      <div style="max-width: 1080px; margin: 0 auto;">
        <!-- Compact Left-Aligned Header -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.75rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; color: var(--text-main); margin: 0 0 0.35rem; line-height: 1.2;">
              ${t("nav_messages_support") || "Messages & Support Desk"}
            </h1>
            <p style="font-size: 14px; color: var(--text-muted); margin: 0;">
              Communicate with university support admins, view inquiry responses, and send messages.
            </p>
          </div>
          <a href="#/contact-support" style="display: inline-flex; align-items: center; gap: 0.4rem; padding: 8px 16px; border-radius: 9px; font-size: 13px; font-weight: 600; background: #55B4F0; color: #FFFFFF; text-decoration: none; transition: background 0.15s ease;" onmouseover="this.style.background='#339FE5'" onmouseout="this.style.background='#55B4F0'">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></svg>
            New Inquiry
          </a>
        </div>

        <!-- Inquiries / Messages Container -->
        <div id="messages-list-container">
          <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 2.5rem; text-align: center; color: var(--text-muted);">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="1.75" style="margin-bottom: 8px;"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            <p style="font-size: 14px; margin: 0;">Loading your support tickets and messages...</p>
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
        <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 2.5rem 1.5rem; text-align: center;">
          <div style="width: 44px; height: 44px; border-radius: 10px; background: rgba(85, 180, 240, 0.1); color: #55B4F0; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          </div>
          <h3 style="font-size: 15px; font-weight: 600; margin: 0 0 6px; color: var(--text-main);">No Support Tickets Yet</h3>
          <p style="color: var(--text-muted); font-size: 13px; max-width: 420px; margin: 0 auto 16px; line-height: 1.5;">
            Have a question about campus corridors, lost a personal item, or need help with a ride? Submit an inquiry and our campus desk will assist you.
          </p>
          <a href="#/contact-support" style="display: inline-flex; align-items: center; gap: 6px; padding: 8px 16px; background: #55B4F0; color: #FFFFFF; font-size: 13px; font-weight: 600; border-radius: 9px; text-decoration: none;">Submit New Inquiry</a>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 0.75rem;">
        ${tickets.map(t => {
          const dateStr = t.created_at ? new Date(t.created_at).toLocaleDateString() : "Recent";
          const isResolved = t.status === "resolved";
          const statusBadge = isResolved
            ? `<span style="display: inline-flex; align-items: center; gap: 3px; font-size: 11px; font-weight: 600; color: #16A34A;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg> Resolved</span>`
            : `<span style="display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 600; color: #D97706;"><span style="width: 5px; height: 5px; border-radius: 50%; background: #D97706;"></span>${t.status.toUpperCase()}</span>`;

          return `
            <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-left: 3px solid ${isResolved ? '#16A34A' : '#D97706'}; border-radius: 12px; padding: 18px 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 6px;">
                <div>
                  <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 4px;">
                    ${statusBadge}
                    <span class="meta-tag">${t.category}</span>
                  </div>
                  <h3 style="font-size: 15px; font-weight: 600; color: var(--text-main); margin: 0;">${t.subject}</h3>
                </div>
                <span style="font-size: 12px; color: #94A3B8;">${dateStr}</span>
              </div>
              <p style="font-size: 13px; color: var(--text-muted); line-height: 1.45; margin: 0 0 10px;">
                ${t.description}
              </p>
              ${t.admin_response ? `
                <div style="background: var(--bg-subtle); padding: 10px 14px; border-radius: 8px; border-left: 3px solid #55B4F0; margin-bottom: 8px;">
                  <strong style="font-size: 12px; color: #0284c7; display: block; margin-bottom: 2px;">Campus Desk Response:</strong>
                  <p style="font-size: 13px; color: var(--text-main); margin: 0; line-height: 1.4;">${t.admin_response}</p>
                </div>
              ` : ''}
              <div style="font-size: 12px; color: #94A3B8; font-weight: 500;">
                Ticket #${t.ticket_number}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  } catch (err) {
    container.innerHTML = `
      <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 2rem; text-align: center; color: #EF4444; font-size: 14px;">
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
    <div class="passenger-faqs-page" style="background: var(--bg-subtle); min-height: 100vh; padding: 2rem 2.5rem 3rem; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;">
      <div style="max-width: 960px; margin: 0 auto;">
        <!-- Compact Left-Aligned Header (No Contact Support button) -->
        <div style="margin-bottom: 1.75rem;">
          <h1 style="font-size: 24px; font-weight: 700; color: var(--text-main); margin: 0 0 0.35rem; line-height: 1.2;">
            ${t("nav_help_faqs") || "Help & Frequently Asked Questions"}
          </h1>
          <p style="font-size: 14px; color: var(--text-muted); margin: 0;">
            Frequently asked questions about campus rides, cost-sharing, safety rules, and booking procedures.
          </p>
        </div>

        <!-- Search Bar -->
        <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 10px 14px; margin-bottom: 1.25rem; display: flex; align-items: center; gap: 10px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg>
          <input type="text" id="faq-search-input" placeholder="Search FAQs (e.g. helmet, cost, cancellation)..." style="width: 100%; border: none; outline: none; background: transparent; color: var(--text-main); font-size: 13px; font-family: inherit;">
        </div>

        <!-- Accordions -->
        <div id="faq-accordion-list" style="display: flex; flex-direction: column; gap: 0.65rem;">
          ${FAQS.map((faq, idx) => `
            <div class="faq-item" style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 16px 18px; cursor: pointer; transition: border-color 0.15s ease; box-shadow: 0 1px 3px rgba(0,0,0,0.02);" onmouseover="this.style.borderColor='#CBD5E1'" onmouseout="this.style.borderColor='#E2EAF2'">
              <div class="faq-question" style="display: flex; justify-content: space-between; align-items: center; font-weight: 600; color: var(--text-main); font-size: 14px;">
                <span>${faq.q}</span>
                <span class="faq-toggle-icon" style="font-size: 16px; font-weight: 700; color: #55B4F0; line-height: 1;">+</span>
              </div>
              <div class="faq-answer" style="display: none; padding-top: 10px; font-size: 13px; color: var(--text-muted); line-height: 1.5; border-top: 1px solid var(--border-subtle); margin-top: 10px;">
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
    <div class="passenger-contact-page" style="background: var(--bg-subtle); min-height: 100vh; padding: 2rem 2.5rem 3rem; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;">
      <div style="max-width: 900px; margin: 0 auto;">
        <!-- Compact Left-Aligned Header -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.75rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; color: var(--text-main); margin: 0 0 0.35rem; line-height: 1.2;">
              ${t("nav_contact_support") || "Contact Campus Support"}
            </h1>
            <p style="font-size: 14px; color: var(--text-muted); margin: 0;">
              Need help with a ride, lost an item, or have questions for campus mobility administrators?
            </p>
          </div>
          <a href="#/help-faqs" style="display: inline-flex; align-items: center; gap: 0.4rem; padding: 7px 14px; border-radius: 9px; font-size: 13px; font-weight: 600; background: var(--bg-card); color: var(--text-main); border: 1px solid var(--border-subtle); text-decoration: none; transition: background 0.15s ease;" onmouseover="this.style.background='#F8FAFC'" onmouseout="this.style.background='#FFFFFF'">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>
            Browse FAQs
          </a>
        </div>

        <div id="support-alert" style="display: none; padding: 10px 16px; border-radius: 8px; margin-bottom: 1.25rem; font-size: 13px; font-weight: 500;"></div>

        <!-- Contact Support Form -->
        <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
          <form id="contact-support-form">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.25rem; margin-bottom: 1.25rem;">
              <div>
                <label style="font-size: 13px; font-weight: 600; color: var(--text-main); display: block; margin-bottom: 6px;">Inquiry Topic *</label>
                <select id="support-topic" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;" required>
                  <option value="ride_issue">Ride / Booking Assistance</option>
                  <option value="lost_found">Lost & Found on Campus</option>
                  <option value="fuel_split">Fuel Contribution Clarification</option>
                  <option value="account_verification">Student Identity / Email Verification</option>
                  <option value="technical_bug">App Bug / Technical Issue</option>
                  <option value="general">General Campus Inquiry</option>
                </select>
              </div>

              <div>
                <label style="font-size: 13px; font-weight: 600; color: var(--text-main); display: block; margin-bottom: 6px;">Subject *</label>
                <input type="text" id="support-subject" placeholder="e.g. Left water bottle on motorcycle" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;" required>
              </div>
            </div>

            <div style="margin-bottom: 1.5rem;">
              <label style="font-size: 13px; font-weight: 600; color: var(--text-main); display: block; margin-bottom: 6px;">Message / Details *</label>
              <textarea id="support-message" rows="4" placeholder="Please provide details so our team can assist you promptly." style="width: 100%; padding: 10px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; font-family: inherit; resize: vertical; box-sizing: border-box;" required></textarea>
            </div>

            <button type="submit" style="display: inline-flex; align-items: center; gap: 6px; padding: 10px 20px; font-size: 14px; font-weight: 600; border-radius: 9px; background: #55B4F0; color: #FFFFFF; border: none; cursor: pointer; transition: background 0.15s ease;" onmouseover="this.style.background='#339FE5'" onmouseout="this.style.background='#55B4F0'">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" x2="11" y1="2" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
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
    alertEl.style.background = isErr ? "rgba(239, 68, 68, 0.1)" : "rgba(22, 163, 106, 0.1)";
    alertEl.style.color = isErr ? "#EF4444" : "#16A36A";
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
