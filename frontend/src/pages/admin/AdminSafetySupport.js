import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { fetchWithAuth } from "../../utils/auth.js";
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
      ? "Support Reports"
      : subpage === "reported-users"
        ? "Reported User Accounts"
        : subpage === "incidents"
          ? "Incident Management"
          : subpage === "emergency-contacts"
            ? "Campus Emergency Contacts"
            : subpage === "history"
              ? "Support Audit History"
              : "Support Center";

  const topBarHtml = `
    <div class="admin-filter-bar" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 1.25rem;">
      <div style="display: flex; align-items: center; gap: 0.75rem;">
        <button
          id="safety-toolbar-back-btn"
          class="admin-toolbar-back-btn"
          title="Go Back"
          aria-label="Go Back"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
        </button>
        <div>
          <h3 style="font-size: 1.25rem; margin: 0; color: #0f172a;">${title}</h3>
          <p style="font-size: 0.88rem; color: #0f172a; margin: 0.25rem 0 0 0; opacity: 0.8;">
            Incident handling, SOS alerts, user reports, and campus support coordination.
          </p>
        </div>
      </div>

      <div style="display: flex; gap: 0.55rem; align-items: center; flex-wrap: wrap;">
        <a href="#/admin/safety/emergency-contacts" class="btn btn-outline btn-sm" style="color: #0f172a; border-color: var(--border-subtle); font-weight: 600; text-decoration: none;">Emergency Contacts</a>
        <button id="safety-refresh-btn" class="btn btn-outline btn-sm" style="display: flex; align-items: center; gap: 0.4rem; color: #0f172a; border-color: var(--border-subtle); font-weight: 600;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
          <span>Refresh</span>
        </button>
      </div>
    </div>
  `;

  let bodyContent = "";

  if (subpage === "emergency-contacts") {
    bodyContent = `
      <div class="grid grid-3" style="gap: 1.25rem;">
        <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle);">
          <h4 style="font-size: 1.02rem; margin: 0 0 0.5rem 0; color: #0f172a;">DIU Campus Security (Ashulia)</h4>
          <p style="font-size: 0.86rem; color: #0f172a; opacity: 0.75; margin: 0 0 1rem 0;">Direct on-campus security control room at Daffodil Smart City.</p>
          <div style="font-weight: 800; color: #0f172a; font-size: 1.08rem;">+880 1811-458850</div>
        </div>
        <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle);">
          <h4 style="font-size: 1.02rem; margin: 0 0 0.5rem 0; color: #0f172a;">National Emergency Hotline</h4>
          <p style="font-size: 0.86rem; color: #0f172a; opacity: 0.75; margin: 0 0 1rem 0;">Bangladesh Police, Fire Service, Ambulance services.</p>
          <div style="font-weight: 800; color: #0f172a; font-size: 1.08rem;">999</div>
        </div>
        <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle);">
          <h4 style="font-size: 1.02rem; margin: 0 0 0.5rem 0; color: #0f172a;">Varsity Chaka Support Desk</h4>
          <p style="font-size: 0.86rem; color: #0f172a; opacity: 0.75; margin: 0 0 1rem 0;">Internal campus safety review desk and escalation team.</p>
          <div style="font-weight: 800; color: #0f172a; font-size: 1.08rem;">support@varsitychaka.com</div>
        </div>
      </div>
    `;
  } else {
    bodyContent = `
      <div class="grid grid-3" style="gap: 1rem; margin-bottom: 1.25rem;">
        <div class="card" style="padding: 1rem 1.25rem; border: 1px solid var(--border-subtle);">
          <span style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #0f172a; letter-spacing: 0.04em;">Active Support Cases</span>
          <div id="metric-active-cases" style="font-size: 1.8rem; font-weight: 800; color: #0f172a; margin-top: 0.25rem;">0</div>
        </div>
        <div class="card" style="padding: 1rem 1.25rem; border: 1px solid var(--border-subtle);">
          <span style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #0f172a; letter-spacing: 0.04em;">Resolved Inquiries</span>
          <div id="metric-resolved-cases" style="font-size: 1.8rem; font-weight: 800; color: #0f172a; margin-top: 0.25rem;">0</div>
        </div>
        <div class="card" style="padding: 1rem 1.25rem; border: 1px solid var(--border-subtle);">
          <span style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #0f172a; letter-spacing: 0.04em;">Helmet Compliance</span>
          <div style="font-size: 1.8rem; font-weight: 800; color: #0f172a; margin-top: 0.25rem;">100%</div>
        </div>
      </div>

      <div id="safety-incidents-container">
        <div style="text-align: center; padding: 2.5rem; color: #0f172a;">
          <div class="spinner" style="margin: 0 auto 1rem;"></div>
          <p>Loading support cases &amp; incidents...</p>
        </div>
      </div>
    `;
  }

  const content = `
    ${topBarHtml}
    ${bodyContent}
    <div id="safety-resolve-modal-container"></div>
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

  const backBtn = document.getElementById("safety-toolbar-back-btn");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.hash = "#/admin/dashboard";
      }
    });
  }

  const refreshBtn = document.getElementById("safety-refresh-btn");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      initAdminSafetyEvents();
    });
  }

  const container = document.getElementById("safety-incidents-container");
  if (!container) return;

  try {
    const res = await fetchWithAuth("/api/v1/safety/admin/incidents");
    if (!res.ok) {
      container.innerHTML = renderEmptyState({
        title: "No Active Support Cases",
        message: "No support inquiries or incident reports have been submitted.",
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
      activeEl.style.color = "#0f172a";
    }
    if (resolvedEl) {
      resolvedEl.textContent = resolvedCases;
      resolvedEl.style.color = "#0f172a";
    }

    if (!incidents || incidents.length === 0) {
      container.innerHTML = renderEmptyState({
        title: "No Active Support Cases",
        message: "No support inquiries or incident reports have been submitted.",
      });
      return;
    }

    let currentPage = 1;
    const PAGE_SIZE = 10;

    container.innerHTML = `
      <div class="admin-table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th style="color: #0f172a;">Case ID</th>
              <th style="color: #0f172a;">Type</th>
              <th style="color: #0f172a;">Severity</th>
              <th style="color: #0f172a;">Reporter</th>
              <th style="color: #0f172a;">Description</th>
              <th style="color: #0f172a;">Status</th>
              <th style="color: #0f172a; text-align: right;">Action</th>
            </tr>
          </thead>
          <tbody id="safety-incidents-tbody"></tbody>
        </table>
        <div id="safety-incidents-footer" style="padding: 0.75rem 1.25rem; border-top: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem;"></div>
      </div>
    `;

    function drawIncidents() {
      const tbody = document.getElementById("safety-incidents-tbody");
      const footer = document.getElementById("safety-incidents-footer");
      if (!tbody) return;

      const totalCount = incidents.length;
      const totalPages = Math.ceil(totalCount / PAGE_SIZE) || 1;
      if (currentPage > totalPages) currentPage = totalPages;
      if (currentPage < 1) currentPage = 1;
      const startIndex = (currentPage - 1) * PAGE_SIZE;
      const endIndex = Math.min(startIndex + PAGE_SIZE, totalCount);
      const pageItems = incidents.slice(startIndex, endIndex);

      tbody.innerHTML = pageItems.map(inc => `
        <tr>
          <td style="font-weight: 700; color: #0f172a; white-space: nowrap;">#INC-${inc.id}</td>
          <td>
            <span class="badge" style="background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; font-weight: 700; font-size: 0.72rem;">
              ${inc.incident_type.toUpperCase()}
            </span>
          </td>
          <td>
            <span class="badge" style="background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; font-weight: 700; font-size: 0.72rem;">
              ${inc.severity.toUpperCase()}
            </span>
          </td>
          <td>
            <div style="font-weight: 700; color: #0f172a;">${inc.reporter_name || inc.reporter?.full_name || 'Student Commuter'}</div>
            <div style="font-size: 0.76rem; color: #0f172a; opacity: 0.75;">${inc.reporter?.email || ''}</div>
          </td>
          <td style="max-width: 280px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #0f172a;">
            ${inc.description || 'No notes provided'}
          </td>
          <td style="white-space: nowrap;">
            <span style="color: #0f172a; font-weight: 700; font-size: 0.8rem; display: inline-flex; align-items: center; gap: 0.35rem;">
              <span style="width: 6px; height: 6px; border-radius: 50%; background: #0f172a; display: inline-block;"></span>
              <span>${inc.status === 'resolved' ? 'RESOLVED' : 'PENDING'}</span>
            </span>
          </td>
          <td style="text-align: right;">
            ${inc.status !== 'resolved'
          ? `<button class="btn btn-sm btn-primary resolve-incident-btn" data-id="${inc.id}" style="padding: 0.35rem 0.85rem; font-size: 0.78rem; background: #0f172a; color: #ffffff; border: none; font-weight: 700;">Resolve</button>`
          : `<span style="font-size: 0.78rem; color: #0f172a; opacity: 0.75; font-weight: 600;">Closed</span>`
        }
          </td>
        </tr>
      `).join("");

      if (footer) {
        footer.innerHTML = `
          <div style="font-size: 0.82rem; color: #0f172a; font-weight: 500;">
            Showing <strong style="color: #0f172a; font-weight: 700;">${startIndex + 1}</strong> to <strong style="color: #0f172a; font-weight: 700;">${endIndex}</strong> of <strong style="color: #0f172a; font-weight: 700;">${totalCount}</strong> support cases
          </div>
          ${totalPages > 1 ? `
            <div class="admin-pagination" style="display: flex; align-items: center; gap: 0.35rem;">
              <button type="button" id="safety-page-prev" class="btn btn-outline btn-sm" style="padding: 0.35rem 0.75rem; font-size: 0.78rem; font-weight: 600; color: #0f172a; border-radius: var(--radius-md); ${currentPage <= 1 ? "opacity: 0.4; cursor: not-allowed;" : "cursor: pointer;"}" ${currentPage <= 1 ? "disabled" : ""}>&laquo; Prev</button>
              ${Array.from({ length: totalPages }, (_, i) => i + 1).map(p => `
                <button type="button" class="btn btn-sm admin-safety-page-num-btn" data-page="${p}" style="min-width: 32px; height: 32px; padding: 0 0.5rem; font-size: 0.8rem; font-weight: ${p === currentPage ? "800" : "600"}; border-radius: var(--radius-md); ${p === currentPage ? "background: #0f172a; color: #ffffff; border: 1px solid #0f172a;" : "background: var(--bg-card); color: #0f172a; border: 1px solid var(--border-subtle); cursor: pointer;"}">${p}</button>
              `).join("")}
              <button type="button" id="safety-page-next" class="btn btn-outline btn-sm" style="padding: 0.35rem 0.75rem; font-size: 0.78rem; font-weight: 600; color: #0f172a; border-radius: var(--radius-md); ${currentPage >= totalPages ? "opacity: 0.4; cursor: not-allowed;" : "cursor: pointer;"}" ${currentPage >= totalPages ? "disabled" : ""}>Next &raquo;</button>
            </div>
          ` : ""}
        `;

        document.getElementById("safety-page-prev")?.addEventListener("click", () => {
          if (currentPage > 1) { currentPage--; drawIncidents(); }
        });
        document.getElementById("safety-page-next")?.addEventListener("click", () => {
          if (currentPage < totalPages) { currentPage++; drawIncidents(); }
        });
        document.querySelectorAll(".admin-safety-page-num-btn").forEach(btn => {
          btn.addEventListener("click", (e) => {
            const p = parseInt(e.currentTarget.getAttribute("data-page"), 10);
            if (p && p !== currentPage) { currentPage = p; drawIncidents(); }
          });
        });
      }

      container.querySelectorAll(".resolve-incident-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const incId = btn.getAttribute("data-id");
          const modalContainer = document.getElementById("safety-resolve-modal-container");
          if (!modalContainer) return;

          modalContainer.innerHTML = `
            <div class="admin-modal-overlay" id="resolve-case-backdrop" style="position: fixed; inset: 0; background: rgba(0, 0, 0, 0.55); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 9999; padding: 1rem;">
              <div class="admin-modal-container" style="max-width: 480px; width: 100%; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.2); padding: 1.4rem; box-sizing: border-box;">
                <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #f1f5f9; padding-bottom: 0.7rem; margin-bottom: 0.9rem;">
                  <h3 style="margin: 0; font-size: 1.05rem; font-weight: 800; color: #0f172a;">Resolve Support Case #INC-${incId}</h3>
                  <button type="button" id="close-resolve-x" style="background: none; border: none; font-size: 1.4rem; color: #475569; cursor: pointer; line-height: 1;">&times;</button>
                </div>
                <div style="margin-bottom: 1rem;">
                  <label for="resolve-notes-input" style="display: block; font-size: 0.8rem; font-weight: 700; color: #0f172a; margin-bottom: 0.35rem;">Resolution Notes</label>
                  <textarea id="resolve-notes-input" rows="3" class="form-control" style="width: 100%; padding: 0.55rem 0.75rem; font-size: 0.86rem; border: 1px solid #cbd5e1; border-radius: 8px; color: #0f172a; background: #ffffff; resize: vertical; box-sizing: border-box;">Investigated and resolved by support center.</textarea>
                </div>
                <div style="display: flex; justify-content: flex-end; gap: 0.6rem;">
                  <button type="button" id="cancel-resolve-btn" class="btn btn-outline btn-sm" style="color: #0f172a; border-color: #cbd5e1; font-weight: 600;">Cancel</button>
                  <button type="button" id="confirm-resolve-btn" class="btn btn-primary btn-sm" style="background: #0f172a; color: #ffffff; border: none; font-weight: 700;">Confirm Resolve</button>
                </div>
              </div>
            </div>
          `;

          const closeModal = () => { modalContainer.innerHTML = ""; };
          document.getElementById("close-resolve-x")?.addEventListener("click", closeModal);
          document.getElementById("cancel-resolve-btn")?.addEventListener("click", closeModal);
          document.getElementById("resolve-case-backdrop")?.addEventListener("click", (e) => {
            if (e.target.id === "resolve-case-backdrop") closeModal();
          });

          document.getElementById("confirm-resolve-btn")?.addEventListener("click", async () => {
            const confirmBtn = document.getElementById("confirm-resolve-btn");
            const notesInput = document.getElementById("resolve-notes-input");
            const resolution = notesInput ? notesInput.value.trim() : "";

            if (confirmBtn) {
              confirmBtn.disabled = true;
              confirmBtn.textContent = "Resolving...";
            }

            try {
              const res = await fetchWithAuth(`/api/v1/safety/admin/incidents/${incId}/resolve`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  status: "resolved",
                  admin_notes: resolution || "Investigated and resolved by support center.",
                }),
              });
              if (res.ok) {
                closeModal();
                showAdminToast("Case resolved successfully", "success");
                initAdminSafetyEvents();
              } else {
                const err = await res.json().catch(() => ({}));
                showAdminToast(err.detail || "Failed to resolve case", "error");
                if (confirmBtn) {
                  confirmBtn.disabled = false;
                  confirmBtn.textContent = "Confirm Resolve";
                }
              }
            } catch (e) {
              showAdminToast("Network error resolving case", "error");
              if (confirmBtn) {
                confirmBtn.disabled = false;
                confirmBtn.textContent = "Confirm Resolve";
              }
            }
          });
        });
      });
    }

    drawIncidents();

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
