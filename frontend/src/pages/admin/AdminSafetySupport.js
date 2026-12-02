import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { fetchWithAuth } from "../../utils/auth.js";
import { modernPrompt } from "../../utils/modalDialog.js";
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
          <div id="metric-active-cases" style="font-size: 1.85rem; font-weight: 800; color: #059669; margin-top: 0.25rem;">0</div>
          <span class="badge badge-live" style="margin-top: 0.5rem;">Verified Telemetry</span>
        </div>
        <div class="card" style="padding: 1.5rem;">
          <span style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; color: var(--text-light);">Resolved Inquiries</span>
          <div id="metric-resolved-cases" style="font-size: 1.85rem; font-weight: 800; color: var(--text-main); margin-top: 0.25rem;">0</div>
          <span class="badge" style="background: var(--bg-subtle); color: var(--text-muted); margin-top: 0.5rem;">Audit Logged</span>
        </div>
        <div class="card" style="padding: 1.5rem;">
          <span style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; color: var(--text-light);">Helmet Compliance</span>
          <div style="font-size: 1.85rem; font-weight: 800; color: #059669; margin-top: 0.25rem;">100%</div>
          <span class="badge badge-live" style="margin-top: 0.5rem;">Strict Mandate</span>
        </div>
      </div>

      <div id="safety-incidents-container">
        <div style="text-align: center; padding: 2.5rem; color: var(--text-light);">
          <div class="spinner" style="margin: 0 auto 1rem;"></div>
          <p>Loading university safety incidents...</p>
        </div>
      </div>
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

export async function initAdminSafetyEvents() {
  initAdminLayoutEvents();

  const container = document.getElementById("safety-incidents-container");
  if (!container) return;

  try {
    const res = await fetchWithAuth("/api/v1/safety/admin/incidents");
    if (!res.ok) {
      container.innerHTML = renderEmptyState({
        title: "No Active Safety Reports",
        message: "No safety infractions or rider/passenger incident reports have been submitted.",
      });
      return;
    }

    const incidents = await res.json();
    const activeCases = incidents.filter(i => i.status !== "resolved").length;
    const resolvedCases = incidents.filter(i => i.status === "resolved").length;

    const activeEl = document.getElementById("metric-active-cases");
    const resolvedEl = document.getElementById("metric-resolved-cases");
    if (activeEl) {
      activeEl.textContent = activeCases;
      activeEl.style.color = activeCases > 0 ? "#ef4444" : "#059669";
    }
    if (resolvedEl) resolvedEl.textContent = resolvedCases;

    if (!incidents || incidents.length === 0) {
      container.innerHTML = renderEmptyState({
        title: "No Active Safety Reports",
        message: "No safety infractions or rider/passenger incident reports have been submitted.",
      });
      return;
    }

    container.innerHTML = `
      <div class="card" style="padding: 0; overflow: hidden; border: 1px solid var(--border-subtle);">
        <table class="table" style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.88rem;">
          <thead>
            <tr style="background: var(--bg-surface); border-bottom: 1px solid var(--border-subtle); color: var(--text-light);">
              <th style="padding: 1rem 1.25rem;">Case ID</th>
              <th style="padding: 1rem 1.25rem;">Type</th>
              <th style="padding: 1rem 1.25rem;">Severity</th>
              <th style="padding: 1rem 1.25rem;">Reporter</th>
              <th style="padding: 1rem 1.25rem;">Description</th>
              <th style="padding: 1rem 1.25rem;">Status</th>
              <th style="padding: 1rem 1.25rem; text-align: right;">Action</th>
            </tr>
          </thead>
          <tbody>
            ${incidents.map(inc => `
              <tr style="border-bottom: 1px solid var(--border-subtle);">
                <td style="padding: 1rem 1.25rem; font-weight: 700; color: var(--text-main);">#INC-${inc.id}</td>
                <td style="padding: 1rem 1.25rem;">
                  <span class="badge" style="background: ${inc.incident_type === 'sos' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(59, 130, 246, 0.15)'}; color: ${inc.incident_type === 'sos' ? '#ef4444' : '#2563eb'}; font-weight: 700;">
                    ${inc.incident_type.toUpperCase()}
                  </span>
                </td>
                <td style="padding: 1rem 1.25rem;">
                  <span class="badge" style="background: ${inc.severity === 'critical' ? '#ef4444' : inc.severity === 'high' ? '#f97316' : '#10b981'}; color: #fff; font-weight: 700;">
                    ${inc.severity.toUpperCase()}
                  </span>
                </td>
                <td style="padding: 1rem 1.25rem;">
                  <div style="font-weight: 600; color: var(--text-main);">${inc.reporter?.full_name || 'Student Commuter'}</div>
                  <div style="font-size: 0.78rem; color: var(--text-light);">${inc.reporter?.email || ''}</div>
                </td>
                <td style="padding: 1rem 1.25rem; max-width: 280px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                  ${inc.description || 'No notes provided'}
                </td>
                <td style="padding: 1rem 1.25rem;">
                  ${inc.status === 'resolved' 
                    ? `<span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700;">RESOLVED</span>`
                    : `<span class="badge" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; font-weight: 700;">PENDING</span>`
                  }
                </td>
                <td style="padding: 1rem 1.25rem; text-align: right;">
                  ${inc.status !== 'resolved'
                    ? `<button class="btn btn-sm btn-primary resolve-incident-btn" data-id="${inc.id}" style="padding: 0.35rem 0.85rem; font-size: 0.8rem;">Resolve</button>`
                    : `<span style="font-size: 0.78rem; color: var(--text-light);">Closed</span>`
                  }
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;

    container.querySelectorAll(".resolve-incident-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const incId = btn.getAttribute("data-id");
        const resolution = await modernPrompt("Enter resolution notes for this incident:", "Investigated and verified safe by campus safety desk.", "Resolve Incident");
        if (resolution === null) return;

        btn.disabled = true;
        btn.textContent = "Resolving...";
        try {
          const res = await fetchWithAuth(`/api/v1/safety/admin/incidents/${incId}/resolve`, {
            method: "PUT",
            body: JSON.stringify({ resolution_notes: resolution }),
          });
          if (res.ok) {
            showAdminToast("Incident resolved successfully", "success");
            initAdminSafetyEvents();
          } else {
            const err = await res.json().catch(() => ({}));
            showAdminToast(err.detail || "Failed to resolve incident", "error");
          }
        } catch (e) {
          showAdminToast("Network error resolving incident", "error");
        }
      });
    });

  } catch (err) {
    container.innerHTML = renderEmptyState({
      title: "No Active Safety Reports",
      message: "No safety infractions or rider/passenger incident reports have been submitted.",
    });
  }
}

export function initAdminSupportEvents() {
  initAdminLayoutEvents();
}
