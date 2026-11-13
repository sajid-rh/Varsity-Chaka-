import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { showAdminToast } from "../../utils/adminToast.js";
import {
  renderPageHeader,
  renderFilterBar,
  renderStatusBadge,
  renderEmptyState,
} from "../../components/AdminUI.js";

/**
 * Enterprise Safety Center & Support Center Views
 * Handles Area 9 (Safety Center) and Area 10 (Support Center)
 */
export function renderAdminSafetyPage(subpage = "overview") {
  const activeSidebarTab =
    subpage === "reports"
      ? "safety-reports"
      : subpage === "reported-users"
      ? "safety-users"
      : subpage === "incidents"
      ? "safety-incidents"
      : subpage === "emergency-contacts"
      ? "safety-contacts"
      : subpage === "history"
      ? "safety-history"
      : "safety-overview";

  const title =
    subpage === "reports"
      ? "Safety Reports"
      : subpage === "reported-users"
      ? "Reported User Accounts"
      : subpage === "incidents"
      ? "Incident Management"
      : subpage === "emergency-contacts"
      ? "Campus Emergency Contacts"
      : subpage === "history"
      ? "Safety Audit History"
      : "Safety Center Overview";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "University safety charter enforcement, incident handling, and campus security coordination.",
    breadcrumbs: [
      { label: "Safety Center", href: "#/admin/safety" },
      { label: title },
    ],
  });

  const filterBarHtml = renderFilterBar({
    tabs: [
      { id: "overview", label: "Overview", href: "#/admin/safety" },
      { id: "reports", label: "Reports", href: "#/admin/safety/reports" },
      { id: "reported-users", label: "Reported Users", href: "#/admin/safety/reported-users" },
      { id: "incidents", label: "Incidents", href: "#/admin/safety/incidents" },
      { id: "emergency-contacts", label: "Emergency Contacts", href: "#/admin/safety/emergency-contacts" },
      { id: "history", label: "History", href: "#/admin/safety/history" },
    ],
    activeTab: subpage,
  });

  let bodyContent = "";

  if (subpage === "emergency-contacts") {
    bodyContent = `
      <div class="grid grid-3" style="gap: 1.5rem;">
        <div class="card" style="padding: 1.75rem;">
          <h4 style="font-size: 1.05rem; margin: 0 0 0.5rem 0; color: var(--secondary);">DIU Campus Security (Ashulia)</h4>
          <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0 0 1rem 0;">Direct on-campus security control room at Daffodil Smart City.</p>
          <div style="font-weight: 700; color: var(--primary); font-size: 1.1rem;">+880 1811-458850</div>
        </div>
        <div class="card" style="padding: 1.75rem;">
          <h4 style="font-size: 1.05rem; margin: 0 0 0.5rem 0; color: var(--secondary);">National Emergency Hotline</h4>
          <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0 0 1rem 0;">Bangladesh Police, Fire Service, Ambulance services.</p>
          <div style="font-weight: 700; color: #dc2626; font-size: 1.1rem;">999</div>
        </div>
        <div class="card" style="padding: 1.75rem;">
          <h4 style="font-size: 1.05rem; margin: 0 0 0.5rem 0; color: var(--secondary);">Varsity Chaka Trust &amp; Safety</h4>
          <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0 0 1rem 0;">Internal campus safety review desk and escalation team.</p>
          <div style="font-weight: 700; color: var(--secondary); font-size: 1.1rem;">safety@varsitychaka.com</div>
        </div>
      </div>
    `;
  } else {
    bodyContent = `
      <div class="grid grid-3" style="gap: 1.25rem; margin-bottom: 2rem;">
        <div class="card" style="padding: 1.5rem;">
          <span style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; color: var(--text-light);">Active Safety Cases</span>
          <div style="font-size: 1.85rem; font-weight: 800; color: #059669; margin-top: 0.25rem;">0</div>
          <span class="badge badge-live" style="margin-top: 0.5rem;">Clear Record</span>
        </div>
        <div class="card" style="padding: 1.5rem;">
          <span style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; color: var(--text-light);">Resolved Inquiries</span>
          <div style="font-size: 1.85rem; font-weight: 800; color: var(--text-main); margin-top: 0.25rem;">0</div>
          <span class="badge" style="background: var(--bg-subtle); color: var(--text-muted); margin-top: 0.5rem;">All Closed</span>
        </div>
        <div class="card" style="padding: 1.5rem;">
          <span style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; color: var(--text-light);">Helmet Compliance</span>
          <div style="font-size: 1.85rem; font-weight: 800; color: #059669; margin-top: 0.25rem;">100%</div>
          <span class="badge badge-live" style="margin-top: 0.5rem;">Strict Mandate</span>
        </div>
      </div>

      ${renderEmptyState({
        title: "No Active Safety Reports",
        message: "No safety infractions or rider/passenger incident reports have been submitted.",
      })}
    `;
  }

  const content = `
    ${headerHtml}
    ${filterBarHtml}
    ${bodyContent}
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

export function renderAdminSupportPage(subpage = "overview") {
  const activeSidebarTab =
    subpage === "tickets"
      ? "support-tickets"
      : subpage === "open"
      ? "support-open"
      : subpage === "resolved"
      ? "support-resolved"
      : subpage === "faqs"
      ? "support-faqs"
      : subpage === "contact-requests"
      ? "support-requests"
      : "support-overview";

  const title =
    subpage === "tickets"
      ? "All Support Tickets"
      : subpage === "open"
      ? "Open Support Tickets"
      : subpage === "resolved"
      ? "Resolved Support Cases"
      : subpage === "faqs"
      ? "FAQ Management"
      : subpage === "contact-requests"
      ? "Campus Contact Requests"
      : "Support Center Overview";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Student helpdesk tickets, FAQ knowledgebase entries, and campus inquiries.",
    breadcrumbs: [
      { label: "Support Center", href: "#/admin/support" },
      { label: title },
    ],
  });

  const filterBarHtml = renderFilterBar({
    tabs: [
      { id: "overview", label: "Overview", href: "#/admin/support" },
      { id: "tickets", label: "All Tickets", href: "#/admin/support/tickets" },
      { id: "open", label: "Open", href: "#/admin/support/open" },
      { id: "resolved", label: "Resolved", href: "#/admin/support/resolved" },
      { id: "faqs", label: "FAQ Management", href: "#/admin/support/faqs" },
      { id: "contact-requests", label: "Contact Requests", href: "#/admin/support/contact-requests" },
    ],
    activeTab: subpage,
    searchId: "support-search-input",
    searchPlaceholder: "Search tickets by student or subject...",
  });

  const content = `
    ${headerHtml}
    ${filterBarHtml}

    ${renderEmptyState({
      title: `No ${subpage === "overview" ? "support" : subpage} tickets found`,
      message: "Student support requests submitted via the contact form will appear here for administrative resolution.",
    })}
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

export function initAdminSafetyEvents() {
  initAdminLayoutEvents();
}

export function initAdminSupportEvents() {
  initAdminLayoutEvents();
}

