import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { fetchWithAuth, getUser } from "../../utils/auth.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { adminService } from "../../services/adminService.js";

/**
 * Admin Verification Center View (Phase 3 Expanded)
 * Supports Verification Overview, Pending Verifications, Student ID Verification, Rider Queue, and History.
 */
export function renderAdminVerificationPage(subpage = "overview") {
  const activeSidebarTab =
    subpage === "pending"
      ? "verif-pending"
      : subpage === "students"
        ? "verif-students"
        : subpage === "riders"
          ? "verif-riders"
          : subpage === "history"
            ? "verif-history"
            : subpage === "rejected"
              ? "verif-rejected"
              : "verif-overview";

  const title =
    subpage === "pending"
      ? "Pending Verifications"
      : subpage === "students"
        ? "Student ID Verification"
        : subpage === "riders"
          ? "Rider Verification Queue"
          : subpage === "history"
            ? "Verification History & Audit"
            : subpage === "rejected"
              ? "Rejected Verification Requests"
              : "Verification Center";

  const content = `
    <!-- Top Bar (Clean Header with Back Button & Refresh) -->
    <div class="admin-filter-bar" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 1.25rem;">
      <div style="display: flex; align-items: center; gap: 0.75rem;">
        <button
          id="verif-toolbar-back-btn"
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
            Institutional identity validation, email confirmation, and campus verification queues.
          </p>
        </div>
      </div>

      <div style="display: flex; gap: 0.55rem; align-items: center; flex-wrap: wrap;">
        <button id="verif-refresh-btn" class="btn btn-outline btn-sm" style="display: flex; align-items: center; gap: 0.4rem; color: #0f172a; border-color: var(--border-subtle);">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
          <span>Refresh</span>
        </button>
      </div>
    </div>

    <!-- Dynamic Body Content -->
    <div id="verif-body-container">
      <div style="text-align: center; padding: 3rem; color: var(--text-muted);">
        <span class="pulse-dot"></span>
        <div style="margin-top: 0.5rem;">Loading verification data...</div>
      </div>
    </div>

    <!-- Confirmation Modal Container -->
    <div id="verif-confirm-container"></div>
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

export async function initAdminVerificationEvents(subpage = "overview") {
  initAdminLayoutEvents();

  const container = document.getElementById("verif-body-container");
  const refreshBtn = document.getElementById("verif-refresh-btn");
  const backBtn = document.getElementById("verif-toolbar-back-btn");

  if (backBtn) {
    backBtn.addEventListener("click", () => {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.hash = "#/admin/dashboard";
      }
    });
  }

  async function loadData() {
    if (!container) return;
    container.innerHTML = `
      <div style="text-align: center; padding: 3rem; color: var(--text-muted);">
        <span class="pulse-dot"></span>
        <div style="margin-top: 0.5rem;">Loading verification data...</div>
      </div>
    `;

    try {
      if (subpage === "overview") {
        await renderOverviewView();
      } else if (subpage === "pending") {
        await renderPendingView();
      } else if (subpage === "students") {
        await renderStudentsView();
      } else if (subpage === "riders") {
        await renderRidersView();
      } else if (subpage === "history") {
        await renderHistoryView();
      } else if (subpage === "rejected") {
        await renderRejectedView();
      }
    } catch (e) {
      if (container) {
        container.innerHTML = `
          <div class="card" style="padding: 2rem; text-align: center; color: var(--danger);">
            Failed to load verification data. Please check backend connection.
          </div>
        `;
      }
    }
  }

  // Shared 10-per-page pagination renderer for verification tables
  function renderVerifPagination(footerId, totalCount, currentPage, pageSize, onPageChange, itemLabel = "records") {
    const footerEl = document.getElementById(footerId);
    if (!footerEl) return;
    if (totalCount === 0) {
      footerEl.innerHTML = `<span style="color: #0f172a;">Showing <strong>0</strong> ${itemLabel}</span>`;
      return;
    }
    const totalPages = Math.ceil(totalCount / pageSize) || 1;
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalCount);

    footerEl.innerHTML = `
      <div style="font-size: 0.82rem; color: #0f172a; font-weight: 500;">
        Showing <strong style="color: #0f172a; font-weight: 700;">${startIndex + 1}</strong> to <strong style="color: #0f172a; font-weight: 700;">${endIndex}</strong> of <strong style="color: #0f172a; font-weight: 700;">${totalCount}</strong> ${itemLabel}
      </div>
      ${totalPages > 1
        ? `
        <div class="admin-pagination" style="display: flex; align-items: center; gap: 0.35rem;">
          <button type="button" data-verif-nav="prev" class="btn btn-outline btn-sm" style="padding: 0.35rem 0.75rem; font-size: 0.78rem; font-weight: 600; color: #0f172a; border-radius: var(--radius-md); ${currentPage <= 1 ? "opacity: 0.4; cursor: not-allowed;" : "cursor: pointer;"}" ${currentPage <= 1 ? "disabled" : ""}>&laquo; Prev</button>
          ${Array.from({ length: totalPages }, (_, i) => i + 1)
          .map(
            (p) => `
            <button type="button" data-verif-page="${p}" class="btn btn-sm" style="min-width: 32px; height: 32px; padding: 0 0.5rem; font-size: 0.8rem; font-weight: ${p === currentPage ? "800" : "600"}; border-radius: var(--radius-md); ${p === currentPage
                ? "background: #0f172a; color: #ffffff; border: 1px solid #0f172a;"
                : "background: var(--bg-card); color: #0f172a; border: 1px solid var(--border-subtle); cursor: pointer;"
              }">${p}</button>
          `
          )
          .join("")}
          <button type="button" data-verif-nav="next" class="btn btn-outline btn-sm" style="padding: 0.35rem 0.75rem; font-size: 0.78rem; font-weight: 600; color: #0f172a; border-radius: var(--radius-md); ${currentPage >= totalPages ? "opacity: 0.4; cursor: not-allowed;" : "cursor: pointer;"}" ${currentPage >= totalPages ? "disabled" : ""}>Next &raquo;</button>
        </div>
      `
        : ""
      }
    `;

    footerEl.querySelector('[data-verif-nav="prev"]')?.addEventListener("click", () => {
      if (currentPage > 1) onPageChange(currentPage - 1);
    });
    footerEl.querySelector('[data-verif-nav="next"]')?.addEventListener("click", () => {
      if (currentPage < totalPages) onPageChange(currentPage + 1);
    });
    footerEl.querySelectorAll("[data-verif-page]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const p = parseInt(e.currentTarget.getAttribute("data-verif-page"), 10);
        if (p && p !== currentPage) onPageChange(p);
      });
    });
  }

  // 1. Overview View
  async function renderOverviewView() {
    const res = await fetchWithAuth("/api/v1/admin/verification/summary");
    if (!res.ok) throw new Error("Failed to fetch verification summary");
    const summary = await res.json();
    const recentList = summary.recent_verifications || [];
    let overviewPage = 1;
    const PAGE_SIZE = 10;

    container.innerHTML = `
      <!-- Stats Summary Grid (Clickable Cards) -->
      <div class="grid grid-4" style="gap: 0.85rem; margin-bottom: 1.5rem;">
        <a href="#/admin/verification/students" class="card" style="padding: 0.85rem 1.15rem; border-radius: 12px; border: 1px solid var(--border-subtle); background: var(--bg-card); box-shadow: var(--shadow-xs, 0 1px 3px rgba(0,0,0,0.03)); text-decoration: none; display: block;">
          <div style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #0f172a; letter-spacing: 0.05em; margin-bottom: 0.35rem;">Verified Students</div>
          <div style="font-family: var(--font-heading); font-size: 1.85rem; font-weight: 800; color: #0f172a; line-height: 1;">${summary.verified_students}</div>
        </a>

        <a href="#/admin/verification/pending" class="card" style="padding: 0.85rem 1.15rem; border-radius: 12px; border: 1px solid var(--border-subtle); background: var(--bg-card); box-shadow: var(--shadow-xs, 0 1px 3px rgba(0,0,0,0.03)); text-decoration: none; display: block;">
          <div style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #0f172a; letter-spacing: 0.05em; margin-bottom: 0.35rem;">Pending Email</div>
          <div style="font-family: var(--font-heading); font-size: 1.85rem; font-weight: 800; color: #0f172a; line-height: 1;">${summary.pending_email_verifications}</div>
        </a>

        <a href="#/admin/verification/riders" class="card" style="padding: 0.85rem 1.15rem; border-radius: 12px; border: 1px solid var(--border-subtle); background: var(--bg-card); box-shadow: var(--shadow-xs, 0 1px 3px rgba(0,0,0,0.03)); text-decoration: none; display: block;">
          <div style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #0f172a; letter-spacing: 0.05em; margin-bottom: 0.35rem;">Registered Riders</div>
          <div style="font-family: var(--font-heading); font-size: 1.85rem; font-weight: 800; color: #0f172a; line-height: 1;">${summary.registered_riders}</div>
        </a>

        <a href="#/admin/verification/riders" class="card" style="padding: 0.85rem 1.15rem; border-radius: 12px; border: 1px solid var(--border-subtle); background: var(--bg-card); box-shadow: var(--shadow-xs, 0 1px 3px rgba(0,0,0,0.03)); text-decoration: none; display: block;">
          <div style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #0f172a; letter-spacing: 0.05em; margin-bottom: 0.35rem;">Pending Approvals</div>
          <div style="font-family: var(--font-heading); font-size: 1.85rem; font-weight: 800; color: #0f172a; line-height: 1;">${summary.pending_rider_documents !== undefined ? summary.pending_rider_documents : 0}</div>
        </a>
      </div>

      <!-- Quick Queues & Audit Cards -->
      <div class="grid grid-2" style="gap: 1rem; margin-bottom: 1.5rem;">
        <div class="card" style="padding: 1.1rem 1.35rem; display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap;">
          <h4 style="font-size: 1rem; font-weight: 700; margin: 0; color: #0f172a;">Institutional Email Verification Status</h4>
          <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
            <a href="#/admin/verification/pending" class="btn btn-outline btn-sm" style="font-weight: 600; font-size: 0.82rem; padding: 0.45rem 0.9rem; border-radius: var(--radius-md); color: #0f172a; border-color: var(--border-subtle);">Pending (${summary.pending_email_verifications}) &rarr;</a>
            <a href="#/admin/verification/students" class="btn btn-outline btn-sm" style="font-weight: 600; font-size: 0.82rem; padding: 0.45rem 0.9rem; border-radius: var(--radius-md); color: #0f172a; border-color: var(--border-subtle);">Students (${summary.verified_students}) &rarr;</a>
          </div>
        </div>

        <div class="card" style="padding: 1.1rem 1.35rem; display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap;">
          <h4 style="font-size: 1rem; font-weight: 700; margin: 0; color: #0f172a;">Passenger &amp; Rider Verification Queue</h4>
          <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
            <a href="#/admin/verification/riders" class="btn btn-primary btn-sm" style="font-weight: 700; font-size: 0.82rem; padding: 0.45rem 0.9rem; border-radius: var(--radius-md);">Approval Queue (${summary.pending_rider_documents ?? summary.registered_riders}) &rarr;</a>
            <a href="#/admin/verification/history" class="btn btn-outline btn-sm" style="font-weight: 600; font-size: 0.82rem; padding: 0.45rem 0.9rem; border-radius: var(--radius-md); color: #0f172a; border-color: var(--border-subtle);">History &rarr;</a>
            <a href="#/admin/verification/rejected" class="btn btn-outline btn-sm" style="font-weight: 600; font-size: 0.82rem; padding: 0.45rem 0.9rem; border-radius: var(--radius-md); color: #0f172a; border-color: var(--border-subtle);">Rejected &rarr;</a>
          </div>
        </div>
      </div>

      <!-- Recent Verifications Table -->
      <div class="card" style="padding: 1.5rem;">
        <h4 style="font-size: 1.05rem; margin: 0 0 1rem 0; color: #0f172a;">Recent Verified Student Accounts</h4>
        <div class="admin-table-container">
          <table class="admin-table">
            <thead>
              <tr>
                <th style="color: #0f172a;">Student</th>
                <th style="color: #0f172a;">Institutional Email</th>
                <th style="color: #0f172a;">Student ID</th>
                <th style="color: #0f172a;">University</th>
                <th style="color: #0f172a;">Status</th>
              </tr>
            </thead>
            <tbody id="verif-overview-tbody"></tbody>
          </table>
          <div id="verif-overview-footer" style="padding: 0.75rem 1.25rem; border-top: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem;"></div>
        </div>
      </div>
    `;

    function drawOverviewRows() {
      const tbody = document.getElementById("verif-overview-tbody");
      if (!tbody) return;
      const startIndex = (overviewPage - 1) * PAGE_SIZE;
      const pageItems = recentList.slice(startIndex, startIndex + PAGE_SIZE);
      tbody.innerHTML =
        pageItems.length > 0
          ? pageItems
            .map(
              (u) => `
            <tr>
              <td><strong style="color: #0f172a; font-weight: 700;">${u.full_name}</strong></td>
              <td><code style="font-size: 0.8rem; color: #0f172a; background: var(--bg-subtle); padding: 0.14rem 0.38rem; border-radius: 4px; border: 1px solid var(--border-subtle); font-weight: 600;">${u.email}</code></td>
              <td style="color: #0f172a; font-weight: 600;">${u.student_id || "N/A"}</td>
              <td style="color: #0f172a; font-weight: 600;">${u.university_name || "DIU"}</td>
              <td>
                <span style="display: inline-flex; align-items: center; gap: 0.4rem; color: #0f172a; font-weight: 700; font-size: 0.84rem;">
                  <span style="width: 6px; height: 6px; border-radius: 50%; background-color: #0f172a; display: inline-block;"></span>
                  Verified
                </span>
              </td>
            </tr>
          `
            )
            .join("")
          : `<tr><td colspan="5" style="text-align: center; padding: 2rem; color: #0f172a;">No verified students found yet.</td></tr>`;

      renderVerifPagination("verif-overview-footer", recentList.length, overviewPage, PAGE_SIZE, (newPage) => {
        overviewPage = newPage;
        drawOverviewRows();
      }, "verified accounts");
    }

    drawOverviewRows();
  }

  // 2. Pending Verification View (Account Approvals + Email Verifications)
  async function renderPendingView() {
    const [res, queueData] = await Promise.all([
      fetchWithAuth("/api/v1/admin/users"),
      adminService.getRiderQueue({ status_filter: "pending", limit: 50 }).catch(() => ({ items: [] })),
    ]);
    if (!res.ok) throw new Error("Failed to load users");
    const users = await res.json();
    const pendingUsers = users.filter((u) => !u.is_email_verified);
    const pendingAccounts = queueData.items || [];
    let pendingPage = 1;
    const PAGE_SIZE = 10;

    container.innerHTML = `
      <div class="card" style="padding: 1.25rem; margin-bottom: 1.25rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.85rem; flex-wrap: wrap; gap: 0.5rem;">
          <div>
            <h4 style="font-size: 1rem; font-weight: 800; margin: 0; color: #0f172a;">Pending Passenger &amp; Rider Account Approvals (${pendingAccounts.length})</h4>
            <p style="font-size: 0.8rem; color: #64748b; margin: 0.2rem 0 0 0;">Both University Admin and Super Admin approvals are required before new accounts can access dashboards.</p>
          </div>
          <a href="#/admin/verification/riders" class="btn btn-outline btn-sm" style="font-size: 0.78rem; color: #0f172a;">Open Full Queue &rarr;</a>
        </div>
        ${pendingAccounts.length > 0 ? `
          <div class="admin-table-container">
            <table class="admin-table">
              <thead>
                <tr>
                  <th style="color: #0f172a;">Applicant</th>
                  <th style="color: #0f172a;">Account Type</th>
                  <th style="color: #0f172a;">University</th>
                  <th style="color: #0f172a;">Approval Progress</th>
                  <th style="text-align: right; color: #0f172a;">Action</th>
                </tr>
              </thead>
              <tbody>
                ${pendingAccounts.map((acc) => {
                  const uid = acc.user_id || acc.id;
                  const roleLbl = acc.account_type === "dual" ? "Rider & Passenger" : acc.account_type === "passenger" ? "Passenger" : "Rider";
                  return `
                    <tr>
                      <td>
                        <div style="font-weight: 700; color: #0f172a;">${acc.full_name}</div>
                        <div style="font-size: 0.74rem; color: #64748b;">${acc.email} &bull; ID: ${acc.student_id || "N/A"}</div>
                      </td>
                      <td><span class="badge" style="font-size: 0.72rem;">${roleLbl}</span></td>
                      <td style="color: #0f172a; font-weight: 600;">${acc.university_name || "Campus"}</td>
                      <td>
                        <div style="font-size: 0.74rem; font-weight: 600; color: ${acc.uni_admin_approved ? '#16a34a' : '#d97706'};">Uni Admin: ${acc.uni_admin_approved ? '✓ Approved' : 'Pending'}</div>
                        <div style="font-size: 0.74rem; font-weight: 600; color: ${acc.super_admin_approved ? '#16a34a' : '#d97706'};">Super Admin: ${acc.super_admin_approved ? '✓ Approved' : 'Pending'}</div>
                      </td>
                      <td style="text-align: right;">
                        <button class="btn ${!acc.super_admin_approved ? 'btn-primary' : 'btn-outline'} btn-sm pending-acc-inspect-btn" data-user-id="${uid}" style="font-size: 0.76rem; padding: 0.3rem 0.7rem;">
                          ${!acc.super_admin_approved ? 'Review &amp; Approve' : 'Inspect'}
                        </button>
                      </td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        ` : `<div style="font-size: 0.84rem; color: #64748b; padding: 0.5rem 0;">No passenger or rider accounts are currently awaiting approval.</div>`}
      </div>

      <div class="admin-table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th style="color: #0f172a;">Name &amp; Identity</th>
              <th style="color: #0f172a;">University Email</th>
              <th style="color: #0f172a;">Student ID</th>
              <th style="color: #0f172a;">University</th>
              <th style="color: #0f172a;">Registered Date</th>
              <th style="text-align: right; color: #0f172a;">Action</th>
            </tr>
          </thead>
          <tbody id="verif-pending-tbody"></tbody>
        </table>
        <div id="verif-pending-footer" style="padding: 0.75rem 1.25rem; border-top: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem;"></div>
      </div>
    `;

    container.querySelectorAll(".pending-acc-inspect-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const uid = btn.getAttribute("data-user-id");
        const target = pendingAccounts.find((a) => String(a.user_id || a.id) === String(uid));
        if (target) showApplicantDetailModal(target);
      });
    });

    function drawPendingRows() {
      const tbody = document.getElementById("verif-pending-tbody");
      if (!tbody) return;
      const startIndex = (pendingPage - 1) * PAGE_SIZE;
      const pageItems = pendingUsers.slice(startIndex, startIndex + PAGE_SIZE);
      tbody.innerHTML =
        pageItems.length > 0
          ? pageItems
            .map(
              (u) => `
            <tr>
              <td>
                <div style="font-weight: 700; color: #0f172a;">${u.full_name}</div>
              </td>
              <td><code style="background: var(--bg-subtle); padding: 0.14rem 0.38rem; border-radius: 4px; border: 1px solid var(--border-subtle); color: #0f172a; font-weight: 600;">${u.email}</code></td>
              <td style="color: #0f172a; font-weight: 600;">${u.student_id || "N/A"}</td>
              <td style="color: #0f172a; font-weight: 600;">${u.university_name || "DIU"}</td>
              <td style="color: #0f172a;">${u.created_at ? new Date(u.created_at).toLocaleDateString() : "Recent"}</td>
              <td style="text-align: right;">
                <button class="btn btn-primary btn-sm manual-verify-btn" data-id="${u.id}" data-name="${u.full_name}" data-email="${u.email}" style="font-size: 0.78rem; padding: 0.35rem 0.75rem; background: #0f172a; color: #ffffff; border: none;">
                  Verify Email
                </button>
              </td>
            </tr>
          `
            )
            .join("")
          : `<tr><td colspan="6" style="text-align: center; padding: 3rem; color: #0f172a;">
              <div style="font-size: 1.1rem; font-weight: 600; margin-bottom: 0.25rem;">No pending verifications</div>
              <div style="font-size: 0.85rem; opacity: 0.8;">All registered students have verified their university email.</div>
            </td></tr>`;

      document.querySelectorAll(".manual-verify-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const id = e.currentTarget.getAttribute("data-id");
          const name = e.currentTarget.getAttribute("data-name");
          const email = e.currentTarget.getAttribute("data-email");

          showConfirm({
            title: "Manually Verify Email",
            message: `Are you sure you want to mark <strong>${email}</strong> (${name}) as verified?`,
            onConfirm: async () => {
              try {
                const r = await fetchWithAuth(`/api/v1/admin/users/${id}/verify-email`, {
                  method: "POST",
                });
                if (r.ok) {
                  showAdminToast(`Email for ${name} verified successfully.`, "success");
                  loadData();
                } else {
                  showAdminToast("Failed to verify user email.", "error");
                }
              } catch (err) {
                showAdminToast("Network error during verification.", "error");
              }
            },
          });
        });
      });

      renderVerifPagination("verif-pending-footer", pendingUsers.length, pendingPage, PAGE_SIZE, (newPage) => {
        pendingPage = newPage;
        drawPendingRows();
      }, "pending accounts");
    }

    drawPendingRows();
  }

  // 3. Students View
  async function renderStudentsView() {
    const res = await fetchWithAuth("/api/v1/admin/users");
    if (!res.ok) throw new Error("Failed to load users");
    const users = await res.json();
    const verifiedStudents = users.filter((u) => u.role === "student" && u.is_email_verified);
    let studentsPage = 1;
    const PAGE_SIZE = 10;

    container.innerHTML = `
      <div class="admin-table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th style="color: #0f172a;">Student Name</th>
              <th style="color: #0f172a;">Student ID</th>
              <th style="color: #0f172a;">Institutional Email</th>
              <th style="color: #0f172a;">University</th>
              <th style="color: #0f172a;">Passenger Access</th>
              <th style="color: #0f172a;">Account Status</th>
            </tr>
          </thead>
          <tbody id="verif-students-tbody"></tbody>
        </table>
        <div id="verif-students-footer" style="padding: 0.75rem 1.25rem; border-top: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem;"></div>
      </div>
    `;

    function drawStudentsRows() {
      const tbody = document.getElementById("verif-students-tbody");
      if (!tbody) return;
      const startIndex = (studentsPage - 1) * PAGE_SIZE;
      const pageItems = verifiedStudents.slice(startIndex, startIndex + PAGE_SIZE);
      tbody.innerHTML =
        pageItems.length > 0
          ? pageItems
            .map((u) => {
              const initial = (u.full_name || "S").charAt(0).toUpperCase();
              return `
            <tr>
              <td>
                <div style="display: flex; align-items: center; gap: 0.6rem;">
                  <div style="width: 30px; height: 30px; border-radius: 50%; background: #f1f5f9; color: #0f172a; border: 1.5px solid #cbd5e1; font-weight: 800; font-size: 0.78rem; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                    ${initial}
                  </div>
                  <strong style="color: #0f172a; font-weight: 700; white-space: nowrap;">${u.full_name}</strong>
                </div>
              </td>
              <td style="white-space: nowrap;"><code style="background: var(--bg-subtle); padding: 0.14rem 0.42rem; border-radius: 4px; border: 1px solid var(--border-subtle); color: #0f172a; font-weight: 600; white-space: nowrap;">${u.student_id || "N/A"}</code></td>
              <td><code style="background: var(--bg-subtle); padding: 0.14rem 0.42rem; border-radius: 4px; border: 1px solid var(--border-subtle); color: #0f172a; font-weight: 600; white-space: nowrap;">${u.email}</code></td>
              <td style="color: #0f172a; font-weight: 600;">${u.university_name || "DIU"}</td>
              <td><span class="badge" style="font-size: 0.72rem; background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; font-weight: 700; border-radius: 9999px; padding: 0.16rem 0.5rem;">Enabled</span></td>
              <td style="white-space: nowrap;"><span style="color: #0f172a; font-weight: 700; font-size: 0.85rem; display: inline-flex; align-items: center; gap: 0.35rem;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #0f172a; display: inline-block;"></span><span>Active Peer</span></span></td>
            </tr>
          `;
            })
            .join("")
          : `<tr><td colspan="6" style="text-align: center; padding: 3rem; color: #0f172a;">No verified students yet.</td></tr>`;

      renderVerifPagination("verif-students-footer", verifiedStudents.length, studentsPage, PAGE_SIZE, (newPage) => {
        studentsPage = newPage;
        drawStudentsRows();
      }, "verified students");
    }

    drawStudentsRows();
  }

  // 4. Riders View — Enterprise Rider Verification Cockpit
  let riderQueueParams = {
    status_filter: "all",
    university_id: null,
    search: "",
    skip: 0,
    limit: 15,
  };

  async function renderRidersView() {
    renderRiderCockpit();
  }

  async function renderRiderCockpit() {
    container.innerHTML = `
      <div style="text-align: center; padding: 3rem; color: var(--text-muted);">
        <span class="pulse-dot"></span>
        <div style="margin-top: 0.5rem;">Loading rider verification monitoring data...</div>
      </div>
    `;

    try {
      const data = await adminService.getRiderQueue(riderQueueParams);
      const items = data.items || [];
      const total = data.total || 0;

      // Extract monitoring metrics across institutions
      const pendingCount = data.total_pending !== undefined ? data.total_pending : items.filter((i) => i.rider_verification_status === "pending").length;
      const approvedCount = data.total_approved !== undefined ? data.total_approved : items.filter((i) => i.rider_verification_status === "approved").length;
      const rejectedCount = data.total_rejected !== undefined ? data.total_rejected : items.filter((i) => i.rider_verification_status === "rejected").length;
      const uniStats = data.university_stats || [];

      let riderPage = 1;
      const PAGE_SIZE = 10;

      container.innerHTML = `
        <!-- KPI Overview Cards (Clean Monochrome) -->
        <div class="grid grid-4" style="gap: 0.85rem; margin-bottom: 1.25rem;">
          <div class="card" style="padding: 0.85rem 1.15rem; border-radius: 12px; border: 1px solid var(--border-subtle); background: var(--bg-card);">
            <div style="font-size: 0.72rem; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.04em;">Total Requests</div>
            <div style="font-size: 1.75rem; font-weight: 800; color: #0f172a; margin-top: 0.2rem;">${total}</div>
          </div>

          <div class="card" style="padding: 0.85rem 1.15rem; border-radius: 12px; border: 1px solid var(--border-subtle); background: var(--bg-card);">
            <div style="font-size: 0.72rem; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.04em;">Pending Vetting</div>
            <div style="font-size: 1.75rem; font-weight: 800; color: #0f172a; margin-top: 0.2rem;">${pendingCount}</div>
          </div>

          <div class="card" style="padding: 0.85rem 1.15rem; border-radius: 12px; border: 1px solid var(--border-subtle); background: var(--bg-card);">
            <div style="font-size: 0.72rem; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.04em;">Approved</div>
            <div style="font-size: 1.75rem; font-weight: 800; color: #0f172a; margin-top: 0.2rem;">${approvedCount}</div>
          </div>

          <div class="card" style="padding: 0.85rem 1.15rem; border-radius: 12px; border: 1px solid var(--border-subtle); background: var(--bg-card);">
            <div style="font-size: 0.72rem; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.04em;">Rejected</div>
            <div style="font-size: 1.75rem; font-weight: 800; color: #0f172a; margin-top: 0.2rem;">${rejectedCount}</div>
          </div>
        </div>

        <!-- Filter & Search Toolbar -->
        <div class="card" style="padding: 1rem 1.25rem; border-radius: 12px; margin-bottom: 1.25rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.85rem;">
          <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
            <button class="btn btn-sm queue-filter-btn" data-status="all" style="${riderQueueParams.status_filter === 'all' ? 'background: #0f172a; color: #ffffff; border: 1px solid #0f172a; font-weight: 700;' : 'background: #ffffff; color: #0f172a; border: 1px solid #cbd5e1; font-weight: 600;'}">All Records (${total})</button>
            <button class="btn btn-sm queue-filter-btn" data-status="pending" style="${riderQueueParams.status_filter === 'pending' ? 'background: #0f172a; color: #ffffff; border: 1px solid #0f172a; font-weight: 700;' : 'background: #ffffff; color: #0f172a; border: 1px solid #cbd5e1; font-weight: 600;'}">Pending (${pendingCount})</button>
            <button class="btn btn-sm queue-filter-btn" data-status="approved" style="${riderQueueParams.status_filter === 'approved' ? 'background: #0f172a; color: #ffffff; border: 1px solid #0f172a; font-weight: 700;' : 'background: #ffffff; color: #0f172a; border: 1px solid #cbd5e1; font-weight: 600;'}">Approved (${approvedCount})</button>
            <button class="btn btn-sm queue-filter-btn" data-status="rejected" style="${riderQueueParams.status_filter === 'rejected' ? 'background: #0f172a; color: #ffffff; border: 1px solid #0f172a; font-weight: 700;' : 'background: #ffffff; color: #0f172a; border: 1px solid #cbd5e1; font-weight: 600;'}">Rejected (${rejectedCount})</button>
          </div>

          <div style="position: relative; width: 100%; max-width: 320px;">
            <input type="text" id="rider-queue-search" class="offer-input" placeholder="Search by name, student ID, license #..." value="${riderQueueParams.search || ''}" style="padding-left: 2.25rem; font-size: 0.84rem; height: 36px; color: #0f172a;">
            <span style="position: absolute; left: 0.75rem; top: 50%; transform: translateY(-50%); color: #0f172a; display: flex; align-items: center;"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg></span>
          </div>
        </div>

        <!-- Applications Table -->
        <div class="admin-table-container">
          <table class="admin-table">
            <thead>
              <tr>
                <th style="color: #0f172a;">Applicant</th>
                <th style="color: #0f172a;">University</th>
                <th style="color: #0f172a;">Applied Date</th>
                <th style="color: #0f172a;">BRTA License</th>
                <th style="color: #0f172a;">Status</th>
                <th style="color: #0f172a;">Decision &amp; Admin</th>
                <th style="text-align: right; color: #0f172a;">Action</th>
              </tr>
            </thead>
            <tbody id="verif-rider-tbody"></tbody>
          </table>
          <div id="verif-rider-footer" style="padding: 0.75rem 1.25rem; border-top: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem;"></div>
        </div>
      `;

      function drawRiderRows() {
        const tbody = document.getElementById("verif-rider-tbody");
        if (!tbody) return;
        const startIndex = (riderPage - 1) * PAGE_SIZE;
        const pageItems = items.slice(startIndex, startIndex + PAGE_SIZE);

        tbody.innerHTML = pageItems.length > 0
          ? pageItems
            .map((item) => {
              const initial = (item.full_name || "R").charAt(0).toUpperCase();
              const isPassengerOnly = item.account_type === "passenger";
              const roleBadgeLabel = item.account_type === "dual" ? "Rider & Passenger" : isPassengerOnly ? "Passenger" : "Rider";
              const roleBadgeStyle = isPassengerOnly
                ? "background: rgba(56, 182, 255, 0.12); color: #0284c7; border: 1px solid rgba(56, 182, 255, 0.3);"
                : "background: rgba(249, 115, 22, 0.12); color: #ea580c; border: 1px solid rgba(249, 115, 22, 0.3);";
              const statusText =
                item.rider_verification_status === "approved"
                  ? "Approved"
                  : item.rider_verification_status === "pending"
                    ? "Pending Dual Review"
                    : item.rider_verification_status === "rejected"
                      ? "Rejected"
                      : "Revoked";

              const statusBadge = `<span style="color: #0f172a; font-weight: 700; font-size: 0.84rem; display: inline-flex; align-items: center; gap: 0.35rem; white-space: nowrap;"><span style="width: 6px; height: 6px; border-radius: 50%; background: ${item.rider_verification_status === 'approved' ? '#16a34a' : item.rider_verification_status === 'rejected' ? '#dc2626' : '#d97706'}; display: inline-block;"></span><span>${statusText}</span></span>`;
              const appliedStr = item.rider_applied_at ? new Date(item.rider_applied_at).toLocaleDateString() : "N/A";
              const isExpired = item.driving_license_expiry && new Date(item.driving_license_expiry) < new Date();

              let decisionAudit = `
                <div style="font-size: 0.74rem; font-weight: 600; color: ${item.uni_admin_approved ? '#16a34a' : '#d97706'};">Uni Admin: ${item.uni_admin_approved ? '✓ Approved' : 'Pending'}</div>
                <div style="font-size: 0.74rem; font-weight: 600; color: ${item.super_admin_approved ? '#16a34a' : '#d97706'};">Super Admin: ${item.super_admin_approved ? '✓ Approved' : 'Pending'}</div>
              `;
              if (item.rider_verification_status === "approved") {
                decisionAudit = `
                  <div style="font-size: 0.76rem; font-weight: 700; color: #16a34a;">
                    Dual-Approved on ${item.rider_verified_at ? new Date(item.rider_verified_at).toLocaleDateString() : "N/A"}
                  </div>
                  <div style="font-size: 0.72rem; color: #0f172a; opacity: 0.75;">
                    Uni Admin &amp; Super Admin Verified
                  </div>
                `;
              } else if (item.rider_verification_status === "rejected") {
                decisionAudit = `
                  <div style="font-size: 0.76rem; font-weight: 700; color: #dc2626;">
                    Rejected on ${item.rider_verified_at ? new Date(item.rider_verified_at).toLocaleDateString() : "N/A"}
                  </div>
                  <div style="font-size: 0.72rem; color: #0f172a; opacity: 0.75; max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${item.rider_rejection_reason || ''}">
                    ${item.rider_rejection_reason || "Document criteria unfulfilled"}
                  </div>
                `;
              }

              return `
                <tr>
                  <td>
                    <div style="display: flex; align-items: center; gap: 0.6rem;">
                      <div style="width: 30px; height: 30px; border-radius: 50%; background: #f1f5f9; color: #0f172a; border: 1.5px solid #cbd5e1; font-weight: 800; font-size: 0.78rem; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                        ${initial}
                      </div>
                      <div style="min-width: 0;">
                        <div style="display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap;">
                          <span style="font-weight: 700; color: #0f172a;">${item.full_name}</span>
                          <span style="font-size: 0.66rem; font-weight: 700; padding: 1px 6px; border-radius: 999px; ${roleBadgeStyle}">${roleBadgeLabel}</span>
                        </div>
                        <div style="font-size: 0.74rem; color: #0f172a; opacity: 0.75;">ID: ${item.student_id || "N/A"}</div>
                      </div>
                    </div>
                  </td>
                  <td style="color: #0f172a; font-weight: 600;">${item.university_name || item.university_slug || "Campus"}</td>
                  <td style="white-space: nowrap; color: #0f172a; font-weight: 600; font-size: 0.82rem;">${appliedStr}</td>
                  <td>
                    ${isPassengerOnly ? `<div style="font-size: 0.78rem; font-weight: 600; color: #64748b;">Passenger Account</div><div style="font-size: 0.7rem; color: #94a3b8;">Student ID / NID Review</div>` : `
                      <div style="font-weight: 700; font-size: 0.82rem; color: #0f172a;">${item.driving_license_number || "Not on file"}</div>
                      <div style="font-size: 0.72rem; color: #0f172a; opacity: 0.75;">
                        ${item.motorcycle ? `${item.motorcycle.brand} ${item.motorcycle.model} (${item.motorcycle.license_plate})` : (item.driving_license_expiry ? `Exp: ${item.driving_license_expiry}` : 'Vehicle pending')}${isExpired ? ' (Expired)' : ''}
                      </div>
                    `}
                  </td>
                  <td>${statusBadge}</td>
                  <td>${decisionAudit}</td>
                  <td style="text-align: right;">
                    <button class="btn ${item.rider_verification_status === 'pending' && !item.super_admin_approved ? 'btn-primary' : 'btn-outline'} btn-sm btn-inspect-applicant" data-user-id="${item.user_id || item.id}" style="font-size: 0.75rem; padding: 0.3rem 0.65rem; font-weight: 600;">
                      ${item.rider_verification_status === 'pending' && !item.super_admin_approved ? 'Review &amp; Approve' : 'Inspect'}
                    </button>
                  </td>
                </tr>
              `;
            })
            .join("")
          : `
            <tr>
              <td colspan="7" style="text-align: center; padding: 3.5rem 1rem; color: #0f172a;">
                <div style="font-size: 1rem; font-weight: 700; color: #0f172a;">No Rider Applications Match Current Filter</div>
                <div style="font-size: 0.85rem; margin-top: 0.25rem; opacity: 0.75;">Adjust search terms or status criteria to inspect other applicants.</div>
              </td>
            </tr>
          `;

        document.querySelectorAll(".btn-inspect-applicant").forEach((btn) => {
          btn.addEventListener("click", () => {
            const userId = btn.getAttribute("data-user-id");
            const targetItem = items.find((i) => (i.user_id || i.id) == userId);
            if (targetItem) {
              showApplicantDetailModal(targetItem);
            }
          });
        });

        renderVerifPagination("verif-rider-footer", items.length, riderPage, PAGE_SIZE, (newPage) => {
          riderPage = newPage;
          drawRiderRows();
        }, "rider applications");
      }

      drawRiderRows();

      // Wire queue toolbar events
      document.querySelectorAll(".queue-filter-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          riderQueueParams.status_filter = btn.getAttribute("data-status");
          renderRiderCockpit();
        });
      });

      const searchInput = document.getElementById("rider-queue-search");
      if (searchInput) {
        let debounceTimer;
        searchInput.addEventListener("input", (e) => {
          clearTimeout(debounceTimer);
          debounceTimer = setTimeout(() => {
            riderQueueParams.search = e.target.value.trim();
            renderRiderCockpit();
          }, 350);
        });
      }

    } catch (err) {
      container.innerHTML = `
        <div class="card" style="padding: 2.5rem; text-align: center; color: var(--danger);">
          <div style="width: 40px; height: 40px; border-radius: 10px; background: rgba(239, 68, 68, 0.1); color: #ef4444; display: inline-flex; align-items: center; justify-content: center; margin: 0 auto 0.5rem;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg></div>
          <div style="font-weight: 700; font-size: 1.05rem;">Failed to load rider verification monitoring data</div>
          <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0.5rem 0 1.25rem;">
            ${err.message || "Please check backend connection and admin authentication."}
          </p>
          <button id="btn-retry-queue" class="btn btn-outline btn-sm">Retry Connection</button>
        </div>
      `;
      document.getElementById("btn-retry-queue")?.addEventListener("click", renderRiderCockpit);
    }
  }

  // ==========================================================================
  // APPLICANT DETAIL MODAL (PROFILE, MOTORCYCLES & DOCUMENTS)
  // ==========================================================================
  function showApplicantDetailModal(applicant) {
    const modalContainer = document.getElementById("verif-confirm-container");
    if (!modalContainer) return;

    const motos = applicant.motorcycles || (applicant.motorcycle ? [applicant.motorcycle] : []);
    const isPending = applicant.rider_verification_status === "pending";
    const isApproved = applicant.rider_verification_status === "approved";
    const isPassengerOnly = applicant.account_type === "passenger";
    const applicantId = applicant.user_id || applicant.id;
    const roleLabel = applicant.account_type === "dual" ? "Rider & Passenger" : isPassengerOnly ? "Passenger" : "Rider";
    const docsObj = applicant.documents || {};

    modalContainer.innerHTML = `
      <div class="admin-modal-overlay" style="z-index: 1200;" id="applicant-modal-backdrop">
        <div class="admin-modal-container" style="max-width: 820px; max-height: 90vh; overflow-y: auto; padding: 0;">
          
          <!-- Header -->
          <div style="padding: 1.5rem 2rem; border-bottom: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; background: var(--bg-card); position: sticky; top: 0; z-index: 10;">
            <div>
              <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                <h3 style="font-size: 1.25rem; font-weight: 800; margin: 0; color: var(--text-main);">${applicant.full_name}</h3>
                <span class="badge" style="font-size: 0.72rem; text-transform: uppercase;">${roleLabel}</span>
                <span class="badge" style="font-size: 0.72rem; text-transform: uppercase;">${applicant.rider_verification_status}</span>
              </div>
              <div style="font-size: 0.82rem; color: var(--text-muted); margin-top: 0.2rem;">
                ${applicant.email} &bull; Student ID: ${applicant.student_id || "N/A"} &bull; Campus: ${applicant.university_name || "Campus"}
              </div>
            </div>
            <button id="btn-close-applicant-modal" style="background: none; border: none; font-size: 1.5rem; color: #94a3b8; cursor: pointer; line-height: 1;">&times;</button>
          </div>

          <!-- Body -->
          <div style="padding: 2rem; display: flex; flex-direction: column; gap: 1.75rem;">
            
            <!-- Section 1: Identity & License Information -->
            <div style="background: var(--bg-subtle, #f8fafc); border: 1px solid var(--border-subtle); border-radius: 0.75rem; padding: 1.25rem;">
              <h4 style="font-size: 0.95rem; font-weight: 800; margin: 0 0 0.85rem; color: var(--text-main); display: flex; align-items: center; gap: 0.4rem;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px; vertical-align: middle;"><rect width="20" height="14" x="2" y="5" rx="2"></rect><line x1="2" x2="22" y1="10" y2="10"></line></svg>${isPassengerOnly ? "Applicant Verification Overview" : "Official BRTA Driving License Credentials"}
              </h4>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem;">
                ${isPassengerOnly ? "" : `
                  <div>
                    <span style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; font-weight: 700;">License Number</span>
                    <div style="font-size: 1rem; font-weight: 800; color: var(--text-main);">${applicant.driving_license_number || "Not on file"}</div>
                  </div>
                  <div>
                    <span style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; font-weight: 700;">License Expiry Date</span>
                    <div style="font-size: 1rem; font-weight: 800; color: var(--text-main);">${applicant.driving_license_expiry || "Not on file"}</div>
                  </div>
                `}
                <div>
                  <span style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; font-weight: 700;">Department &amp; Batch</span>
                  <div style="font-size: 0.95rem; font-weight: 700; color: var(--text-main);">${applicant.department || "N/A"}${applicant.batch ? ` (${applicant.batch})` : ""}</div>
                </div>
                <div>
                  <span style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; font-weight: 700;">Phone</span>
                  <div style="font-size: 0.95rem; font-weight: 700; color: var(--text-main);">${applicant.phone || "N/A"}</div>
                </div>
                <div>
                  <span style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; font-weight: 700;">Submission Date</span>
                  <div style="font-size: 0.95rem; font-weight: 600; color: var(--text-main);">
                    ${applicant.rider_applied_at ? new Date(applicant.rider_applied_at).toLocaleString() : "N/A"}
                  </div>
                </div>
              </div>
            </div>

            <!-- Section 2: Submitted Verification Documents -->
            <div>
              <h4 style="font-size: 0.95rem; font-weight: 800; margin: 0 0 0.85rem; color: var(--text-main); display: flex; align-items: center; gap: 0.4rem;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px; vertical-align: middle;"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>Submitted Verification Documents
              </h4>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem;">
                ${renderDocumentCardItem("Student ID Card", docsObj.student_id_card_stream || docsObj.student_id_card_url || docsObj.student_id_card)}
                ${renderDocumentCardItem("National ID (NID)", docsObj.nid_card_stream || docsObj.nid_card_url)}
                ${isPassengerOnly ? "" : renderDocumentCardItem("Driving License Front", docsObj.license_front_stream || docsObj.license_front_url || docsObj.license_front)}
                ${isPassengerOnly ? "" : renderDocumentCardItem("Driving License Back", docsObj.license_back_stream || docsObj.license_back_url || docsObj.license_back)}
              </div>
            </div>

            <!-- Section 3: Registered Motorcycles & Vehicle Documents -->
            ${isPassengerOnly && motos.length === 0 ? "" : `
            <div>
              <h4 style="font-size: 0.95rem; font-weight: 800; margin: 0 0 0.85rem; color: var(--text-main); display: flex; align-items: center; gap: 0.4rem;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px; vertical-align: middle;"><circle cx="18.5" cy="17.5" r="3.5"></circle><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="15" cy="5" r="1"></circle><path d="M12 17.5V14l-3-3 4-3 2 3h2"></path></svg>Registered Motorcycles &amp; Vehicle Pictures
              </h4>
              
              ${motos.length > 0
        ? motos
          .map(
            (m) => `
                    <div style="background: var(--bg-subtle, #f8fafc); border: 1px solid var(--border-subtle); border-radius: 0.75rem; padding: 1.25rem; margin-bottom: 1rem;">
                      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.75rem;">
                        <div style="font-size: 1.05rem; font-weight: 800; color: var(--text-main);">
                          ${m.brand} ${m.model}
                        </div>
                        <div style="display: flex; align-items: center; gap: 0.5rem;">
                          <span class="badge" style="background: ${m.is_verified ? 'rgba(16, 185, 129, 0.15)' : '#fef3c7'}; color: ${m.is_verified ? '#10b981' : '#b45309'}; font-size: 0.72rem;">
                            ${m.is_verified ? 'Verified Motorcycle' : 'Pending Dual Approval'}
                          </span>
                        </div>
                      </div>

                      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 0.75rem; margin-bottom: 1rem;">
                        <div><span style="font-size: 0.72rem; color: var(--text-muted); font-weight: 700;">Plate:</span> <strong style="font-size: 0.88rem;">${m.license_plate}</strong></div>
                        <div><span style="font-size: 0.72rem; color: var(--text-muted); font-weight: 700;">Color:</span> <strong style="font-size: 0.88rem;">${m.color}</strong></div>
                        <div><span style="font-size: 0.72rem; color: var(--text-muted); font-weight: 700;">CC:</span> <strong style="font-size: 0.88rem;">${m.cc || m.engine_cc || "N/A"} CC</strong></div>
                        <div><span style="font-size: 0.72rem; color: var(--text-muted); font-weight: 700;">Reg #:</span> <strong style="font-size: 0.88rem;">${m.registration_number || "N/A"}</strong></div>
                      </div>

                      <!-- Vehicle Documents & Pictures -->
                      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.75rem;">
                        ${renderDocumentCardItem("Registration Blue Book", docsObj.registration_doc_stream || m.registration_document_url || m.registration_doc_url)}
                        ${renderDocumentCardItem("Bike with Number Plate Photo", docsObj.motorcycle_photo_stream || m.motorcycle_photo_stream || m.photo_url || m.motorcycle_photo_url)}
                      </div>
                    </div>
                  `
          )
          .join("")
        : `<div style="font-size: 0.85rem; color: var(--text-muted); padding: 1rem; background: var(--bg-subtle); border-radius: 0.5rem;">No motorcycle records attached yet.</div>`
      }
            </div>
            `}

            <!-- Section 4: Dual-Admin Approval Record -->
            <div style="background: var(--bg-subtle, #f8fafc); border: 1px solid var(--border-subtle); border-radius: 0.75rem; padding: 1.25rem;">
              <h4 style="font-size: 0.95rem; font-weight: 800; margin: 0 0 0.75rem; color: var(--text-main); display: flex; align-items: center; gap: 0.4rem;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>Dual-Admin Verification Status (Both Required)
              </h4>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; margin-bottom: 0.75rem;">
                <div style="padding: 0.65rem 0.85rem; border-radius: 8px; background: var(--bg-card); border: 1px solid ${applicant.uni_admin_approved ? 'rgba(16, 185, 129, 0.35)' : 'var(--border-subtle)'};">
                  <div style="font-size: 0.7rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted);">1. University Admin</div>
                  <div style="font-size: 0.86rem; font-weight: 800; color: ${applicant.uni_admin_approved ? '#10b981' : '#d97706'}; margin-top: 0.15rem;">
                    ${applicant.uni_admin_approved ? '✓ Approved' : 'Pending Approval'}
                  </div>
                </div>
                <div style="padding: 0.65rem 0.85rem; border-radius: 8px; background: var(--bg-card); border: 1px solid ${applicant.super_admin_approved ? 'rgba(16, 185, 129, 0.35)' : 'var(--border-subtle)'};">
                  <div style="font-size: 0.7rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted);">2. Super Admin</div>
                  <div style="font-size: 0.86rem; font-weight: 800; color: ${applicant.super_admin_approved ? '#10b981' : '#d97706'}; margin-top: 0.15rem;">
                    ${applicant.super_admin_approved ? '✓ Approved' : 'Pending Approval'}
                  </div>
                </div>
              </div>
              ${applicant.rider_verification_status === "approved"
        ? `
                    <div style="color: #10b981; font-weight: 700; font-size: 0.88rem;">Verification Completed by Both University Admin &amp; Super Admin</div>
                    <div style="font-size: 0.82rem; color: var(--text-muted); margin-top: 0.35rem;">
                      Decision Date: <strong>${applicant.rider_verified_at ? new Date(applicant.rider_verified_at).toLocaleString() : "N/A"}</strong>
                    </div>
                  `
        : applicant.rider_verification_status === "rejected"
          ? `
                    <div style="color: #dc2626; font-weight: 700; font-size: 0.88rem;">Application Rejected</div>
                    <div style="font-size: 0.82rem; color: #dc2626; font-weight: 600; margin-top: 0.4rem; padding: 0.5rem 0.75rem; background: #fef2f2; border: 1px solid #fecaca; border-radius: 0.35rem;">
                      Rejection Reason: ${applicant.rider_rejection_reason || "Document mismatch"}
                    </div>
                  `
          : `
                    <div style="color: #d97706; font-weight: 700; font-size: 0.84rem;">
                      ${applicant.super_admin_approved
                        ? "Super Admin has approved. Awaiting University Admin approval to activate account."
                        : applicant.uni_admin_approved
                          ? "University Admin has approved. Your Super Admin approval will finalize verification."
                          : "Awaiting approvals from both University Admin and Super Admin."}
                    </div>
                  `
      }
            </div>

          </div>

          <!-- Footer Actions -->
          <div style="padding: 1.25rem 2rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; flex-wrap: wrap; background: var(--bg-card); position: sticky; bottom: 0;">
            <button id="btn-modal-close-footer" class="btn btn-outline btn-sm">Close</button>
            <div style="display: flex; gap: 0.6rem; flex-wrap: wrap;">
              ${isPending ? `
                <button id="btn-modal-reject-sa" class="btn btn-outline btn-sm" style="color: #dc2626; border-color: rgba(220, 38, 38, 0.35); font-weight: 700;">
                  Reject Application
                </button>
                ${!applicant.super_admin_approved ? `
                  <button id="btn-modal-approve-sa" class="btn btn-primary btn-sm" style="background: #10b981; border-color: #10b981; font-weight: 700;">
                    Approve Verification (Super Admin)
                  </button>
                ` : `
                  <span style="font-size: 0.8rem; font-weight: 700; color: #10b981; padding: 0.4rem 0.75rem; background: rgba(16, 185, 129, 0.1); border-radius: 6px;">
                    ✓ Super Admin Approved (Awaiting Uni Admin)
                  </span>
                `}
              ` : ""}
              ${isApproved && !isPassengerOnly ? `
                <button id="btn-modal-revoke-sa" class="btn btn-outline btn-sm" style="color: #64748b; border-color: #cbd5e1; font-weight: 700;">
                  Revoke Rider
                </button>
              ` : ""}
            </div>
          </div>

        </div>
      </div>
    `;

    const closeModal = () => {
      modalContainer.innerHTML = "";
    };

    document.getElementById("btn-close-applicant-modal")?.addEventListener("click", closeModal);
    document.getElementById("btn-modal-close-footer")?.addEventListener("click", closeModal);

    document.getElementById("btn-modal-approve-sa")?.addEventListener("click", async () => {
      const approveBtn = document.getElementById("btn-modal-approve-sa");
      if (approveBtn) {
        approveBtn.disabled = true;
        approveBtn.textContent = "Approving...";
      }
      try {
        const res = await adminService.verifyRider(applicantId);
        closeModal();
        const done = res?.rider_verification_status === "approved";
        showAdminToast(
          done
            ? `${applicant.full_name} is now fully verified by both admins!`
            : `Super Admin approved ${applicant.full_name}. Awaiting University Admin approval.`,
          "success"
        );
        renderRiderCockpit();
      } catch (err) {
        if (approveBtn) {
          approveBtn.disabled = false;
          approveBtn.textContent = "Approve Verification (Super Admin)";
        }
        showAdminToast(err.message || "Failed to approve verification.", "error");
      }
    });

    document.getElementById("btn-modal-reject-sa")?.addEventListener("click", () => {
      closeModal();
      showRejectPromptModal(applicantId, applicant.full_name);
    });

    document.getElementById("btn-modal-revoke-sa")?.addEventListener("click", () => {
      closeModal();
      showRevokePromptModal(applicantId, applicant.full_name);
    });

    // Document inspect buttons
    modalContainer.querySelectorAll(".btn-open-lightbox").forEach((btn) => {
      btn.addEventListener("click", () => {
        const docUrl = btn.getAttribute("data-doc-url");
        const docTitle = btn.getAttribute("data-doc-title");
        if (docUrl) {
          openDocumentLightbox(docUrl, docTitle);
        }
      });
    });
  }

  function renderDocumentCardItem(title, docPath) {
    if (!docPath) {
      return `
        <div style="background: var(--bg-card); border: 1px dashed var(--border-subtle); padding: 0.85rem; border-radius: 0.5rem; display: flex; align-items: center; justify-content: space-between; opacity: 0.6;">
          <div style="font-size: 0.8rem; color: var(--text-muted); font-weight: 600;">${title}</div>
          <span style="font-size: 0.72rem; color: var(--text-muted);">Not provided</span>
        </div>
      `;
    }

    return `
      <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); padding: 0.85rem; border-radius: 0.5rem; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 1px 3px rgba(0,0,0,0.03);">
        <div style="display: flex; align-items: center; gap: 0.5rem; min-width: 0;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
          <div style="min-width: 0;">
            <div style="font-size: 0.82rem; font-weight: 700; color: var(--text-main);">${title}</div>
            <div style="font-size: 0.7rem; color: #10b981; font-weight: 600;">Authenticated Vault Link</div>
          </div>
        </div>
        <button type="button" class="btn btn-outline btn-sm btn-open-lightbox" data-doc-url="${docPath}" data-doc-title="${title}" style="font-size: 0.75rem; padding: 0.25rem 0.65rem; border-color: #10b981; color: #10b981;">
          Inspect
        </button>
      </div>
    `;
  }

  // ==========================================================================
  // DOCUMENT REVIEW LIGHTBOX (ZOOM, ROTATE, AUTHENTICATED STREAMING)
  // ==========================================================================
  async function openDocumentLightbox(docPath, docTitle = "Document Inspection") {
    let lightboxOverlay = document.getElementById("document-lightbox-overlay");
    if (!lightboxOverlay) {
      lightboxOverlay = document.createElement("div");
      lightboxOverlay.id = "document-lightbox-overlay";
      document.body.appendChild(lightboxOverlay);
    }

    let zoom = 1;
    let rotation = 0;

    lightboxOverlay.innerHTML = `
      <div style="position: fixed; inset: 0; background: rgba(15, 23, 42, 0.85); backdrop-filter: blur(4px); z-index: 2000; display: flex; flex-direction: column;">
        
        <!-- Toolbar Header -->
        <div style="height: 60px; background: rgba(30, 41, 59, 0.95); border-bottom: 1px solid rgba(255,255,255,0.1); display: flex; align-items: center; justify-content: space-between; padding: 0 1.5rem; color: white;">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
            <span style="font-weight: 700; font-size: 0.95rem;">${docTitle}</span>
            <span class="badge" style="background: rgba(16, 185, 129, 0.2); color: #34d399; font-size: 0.7rem;">Secure Stream</span>
          </div>

          <!-- Controls -->
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <button id="lb-zoom-in" class="btn btn-outline btn-sm" style="color: white; border-color: rgba(255,255,255,0.2);" title="Zoom In">+</button>
            <button id="lb-zoom-out" class="btn btn-outline btn-sm" style="color: white; border-color: rgba(255,255,255,0.2);" title="Zoom Out">-</button>
            <button id="lb-zoom-reset" class="btn btn-outline btn-sm" style="color: white; border-color: rgba(255,255,255,0.2);" title="Reset Zoom">1:1</button>
            <button id="lb-rotate" class="btn btn-outline btn-sm" style="color: white; border-color: rgba(255,255,255,0.2);" title="Rotate 90°">↻ Rotate</button>
            <a id="lb-download" href="#" target="_blank" class="btn btn-outline btn-sm" style="color: white; border-color: rgba(255,255,255,0.2);" download>⬇ Download</a>
            <button id="lb-close" class="btn btn-primary btn-sm" style="background: #ef4444; border-color: #ef4444; font-weight: 800; margin-left: 0.5rem;">Close</button>
          </div>
        </div>

        <!-- Viewer Pane -->
        <div id="lb-viewport" style="flex: 1; display: flex; align-items: center; justify-content: center; overflow: auto; position: relative; padding: 1.5rem;">
          <div id="lb-loading" style="color: white; text-align: center;">
            <span class="pulse-dot" style="background: #10b981;"></span>
            <div style="margin-top: 0.75rem; font-size: 0.9rem;">Fetching secured document from encrypted vault...</div>
          </div>
        </div>

      </div>
    `;

    const closeLightbox = () => {
      lightboxOverlay.innerHTML = "";
    };

    document.getElementById("lb-close")?.addEventListener("click", closeLightbox);

    try {
      let objectUrl = docPath;
      let contentType = "";
      if (docPath.startsWith("data:") || docPath.startsWith("http://") || docPath.startsWith("https://")) {
        contentType = docPath.startsWith("data:application/pdf") ? "application/pdf" : "image/*";
      } else {
        const fetched = await adminService.fetchDocumentBlob(docPath);
        objectUrl = fetched.objectUrl;
        contentType = fetched.contentType || "";
      }
      const viewport = document.getElementById("lb-viewport");
      const loading = document.getElementById("lb-loading");
      const downloadBtn = document.getElementById("lb-download");

      if (downloadBtn) {
        downloadBtn.href = objectUrl;
      }

      if (loading) loading.style.display = "none";

      if (contentType.includes("pdf") || docPath.toLowerCase().endsWith(".pdf")) {
        // PDF Viewer
        viewport.innerHTML = `
          <object data="${objectUrl}" type="application/pdf" style="width: 90%; height: 95%; border-radius: 0.5rem; background: white; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
            <iframe src="${objectUrl}" style="width: 100%; height: 100%; border: none;">
              <p>Your browser does not support embedded PDFs. <a href="${objectUrl}" download style="color: #38bdf8;">Download PDF</a>.</p>
            </iframe>
          </object>
        `;
      } else {
        // Image Viewer with Zoom & Rotate transforms
        const img = document.createElement("img");
        img.src = objectUrl;
        img.alt = docTitle;
        img.id = "lb-active-image";
        img.style.maxHeight = "80vh";
        img.style.maxWidth = "85vw";
        img.style.objectFit = "contain";
        img.style.borderRadius = "0.5rem";
        img.style.boxShadow = "0 10px 40px rgba(0,0,0,0.6)";
        img.style.transition = "transform 0.15s ease-out";
        img.style.transform = `scale(${zoom}) rotate(${rotation}deg)`;
        viewport.appendChild(img);

        const applyTransform = () => {
          img.style.transform = `scale(${zoom}) rotate(${rotation}deg)`;
        };

        document.getElementById("lb-zoom-in")?.addEventListener("click", () => {
          zoom = Math.min(zoom + 0.25, 3.5);
          applyTransform();
        });

        document.getElementById("lb-zoom-out")?.addEventListener("click", () => {
          zoom = Math.max(zoom - 0.25, 0.4);
          applyTransform();
        });

        document.getElementById("lb-zoom-reset")?.addEventListener("click", () => {
          zoom = 1;
          rotation = 0;
          applyTransform();
        });

        document.getElementById("lb-rotate")?.addEventListener("click", () => {
          rotation = (rotation + 90) % 360;
          applyTransform();
        });
      }

    } catch (err) {
      const viewport = document.getElementById("lb-viewport");
      if (viewport) {
        viewport.innerHTML = `
          <div style="background: rgba(239,68,68,0.2); border: 1px solid #ef4444; border-radius: 0.75rem; padding: 2rem; color: white; text-align: center; max-width: 440px;">
            <div style="width: 40px; height: 40px; border-radius: 10px; background: rgba(239, 68, 68, 0.1); color: #ef4444; display: inline-flex; align-items: center; justify-content: center; margin: 0 auto 0.5rem;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg></div>
            <div style="font-weight: 700; font-size: 1rem;">Document Access Blocked</div>
            <p style="font-size: 0.85rem; color: #fca5a5; margin: 0.5rem 0 1rem;">
              ${err.message || "Failed to load document. Tenant access control or file integrity issue."}
            </p>
            <button class="btn btn-outline btn-sm" onclick="document.getElementById('document-lightbox-overlay').innerHTML=''" style="color: white; border-color: rgba(255,255,255,0.4);">
              Dismiss
            </button>
          </div>
        `;
      }
    }
  }

  // ==========================================================================
  // REJECT MODAL (MANDATORY REASON)
  // ==========================================================================
  function showRejectPromptModal(userId, applicantName) {
    const modalContainer = document.getElementById("verif-confirm-container");
    if (!modalContainer) return;

    modalContainer.innerHTML = `
      <div class="admin-modal-overlay" style="z-index: 1200;">
        <div class="admin-modal-container" style="max-width: 480px;">
          <div class="admin-modal-header">
            <h3 style="font-size: 1.1rem; margin: 0; color: #dc2626;">Reject Rider Application</h3>
            <button id="btn-close-reject-x" style="background: none; border: none; font-size: 1.35rem; color: #94a3b8; cursor: pointer;">&times;</button>
          </div>
          <div class="admin-modal-body" style="display: flex; flex-direction: column; gap: 0.75rem;">
            <p style="font-size: 0.88rem; color: var(--text-main); margin: 0; line-height: 1.5;">
              You are rejecting <strong>${applicantName}</strong>'s rider application. Please provide a clear, constructive reason explaining what the student needs to correct.
            </p>
            <div class="offer-field-group">
              <label class="offer-label" for="reject-reason-input" style="font-size: 0.8rem;">
                Mandatory Rejection Note (Min 5 chars):
              </label>
              <textarea id="reject-reason-input" class="offer-input" rows="3" placeholder="e.g. Driving license image is blurry. Please upload a clear, legible photograph." style="font-size: 0.85rem; resize: vertical;"></textarea>
            </div>
          </div>
          <div class="admin-modal-footer">
            <button id="btn-cancel-reject" class="btn btn-outline btn-sm">Cancel</button>
            <button id="btn-submit-reject" class="btn btn-primary btn-sm" style="background: #ef4444; border-color: #ef4444; font-weight: 700;">
              Confirm Rejection
            </button>
          </div>
        </div>
      </div>
    `;

    const close = () => {
      modalContainer.innerHTML = "";
    };

    document.getElementById("btn-close-reject-x")?.addEventListener("click", close);
    document.getElementById("btn-cancel-reject")?.addEventListener("click", close);

    document.getElementById("btn-submit-reject")?.addEventListener("click", async () => {
      const reason = document.getElementById("reject-reason-input")?.value.trim();
      if (!reason || reason.length < 5) {
        showAdminToast("Please enter a rejection reason (minimum 5 characters).", "warning");
        return;
      }
      try {
        await adminService.rejectRider(userId, reason);
        close();
        showAdminToast(`Application for ${applicantName} has been rejected.`, "info");
        renderRiderCockpit();
      } catch (err) {
        showAdminToast(err.message || "Failed to reject application.", "error");
      }
    });
  }

  // ==========================================================================
  // REVOKE MODAL (MANDATORY REASON)
  // ==========================================================================
  function showRevokePromptModal(userId, applicantName) {
    const modalContainer = document.getElementById("verif-confirm-container");
    if (!modalContainer) return;

    modalContainer.innerHTML = `
      <div class="admin-modal-overlay" style="z-index: 1200;">
        <div class="admin-modal-container" style="max-width: 480px;">
          <div class="admin-modal-header">
            <h3 style="font-size: 1.1rem; margin: 0; color: #4b5563;">Revoke Rider Privileges</h3>
            <button id="btn-close-revoke-x" style="background: none; border: none; font-size: 1.35rem; color: #94a3b8; cursor: pointer;">&times;</button>
          </div>
          <div class="admin-modal-body" style="display: flex; flex-direction: column; gap: 0.75rem;">
            <p style="font-size: 0.88rem; color: var(--text-main); margin: 0; line-height: 1.5;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 4px; vertical-align: middle;"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><strong>Warning:</strong> Revoking <strong>${applicantName}</strong> will immediately disable rider privileges and automatically cancel any active or pending rides hosted by this user.
            </p>
            <div class="offer-field-group">
              <label class="offer-label" for="revoke-reason-input" style="font-size: 0.8rem;">
                Reason for Revocation (Min 5 chars):
              </label>
              <textarea id="revoke-reason-input" class="offer-input" rows="3" placeholder="e.g. Safety charter infraction: carrying multiple passengers on campus corridor." style="font-size: 0.85rem; resize: vertical;"></textarea>
            </div>
          </div>
          <div class="admin-modal-footer">
            <button id="btn-cancel-revoke" class="btn btn-outline btn-sm">Cancel</button>
            <button id="btn-submit-revoke" class="btn btn-primary btn-sm" style="background: #4b5563; border-color: #4b5563; font-weight: 700;">
              Confirm Revocation
            </button>
          </div>
        </div>
      </div>
    `;

    const close = () => {
      modalContainer.innerHTML = "";
    };

    document.getElementById("btn-close-revoke-x")?.addEventListener("click", close);
    document.getElementById("btn-cancel-revoke")?.addEventListener("click", close);

    document.getElementById("btn-submit-revoke")?.addEventListener("click", async () => {
      const reason = document.getElementById("revoke-reason-input")?.value.trim();
      if (!reason || reason.length < 5) {
        showAdminToast("Please enter a revocation reason (minimum 5 characters).", "warning");
        return;
      }
      try {
        await adminService.revokeRider(userId, reason);
        close();
        showAdminToast(`Rider privileges for ${applicantName} have been revoked.`, "info");
        renderRiderCockpit();
      } catch (err) {
        showAdminToast(err.message || "Failed to revoke rider privileges.", "error");
      }
    });
  }

  // 5. History View
  async function renderHistoryView() {
    const res = await fetchWithAuth("/api/v1/admin/verification/summary");
    if (!res.ok) throw new Error("Failed to fetch verification summary");
    const summary = await res.json();
    const historyList = summary.recent_verifications || [];
    let historyPage = 1;
    const PAGE_SIZE = 10;

    container.innerHTML = `
      <div class="admin-table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th style="color: #0f172a;">User Name</th>
              <th style="color: #0f172a;">Account Email</th>
              <th style="color: #0f172a;">University Tenant</th>
              <th style="color: #0f172a;">Verification Method</th>
              <th style="color: #0f172a;">Timestamp</th>
              <th style="color: #0f172a;">Audit Status</th>
            </tr>
          </thead>
          <tbody id="verif-history-tbody"></tbody>
        </table>
        <div id="verif-history-footer" style="padding: 0.75rem 1.25rem; border-top: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem;"></div>
      </div>
    `;

    function drawHistoryRows() {
      const tbody = document.getElementById("verif-history-tbody");
      if (!tbody) return;
      const startIndex = (historyPage - 1) * PAGE_SIZE;
      const pageItems = historyList.slice(startIndex, startIndex + PAGE_SIZE);
      tbody.innerHTML =
        pageItems.length > 0
          ? pageItems
              .map((u) => {
                const initial = (u.full_name || "U").charAt(0).toUpperCase();
                return `
                  <tr>
                    <td>
                      <div style="display: flex; align-items: center; gap: 0.6rem;">
                        <div style="width: 30px; height: 30px; border-radius: 50%; background: #f1f5f9; color: #0f172a; border: 1.5px solid #cbd5e1; font-weight: 800; font-size: 0.78rem; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                          ${initial}
                        </div>
                        <strong style="color: #0f172a; font-weight: 700;">${u.full_name}</strong>
                      </div>
                    </td>
                    <td><code style="background: var(--bg-subtle); padding: 0.14rem 0.42rem; border-radius: 4px; border: 1px solid var(--border-subtle); color: #0f172a; font-weight: 600; white-space: nowrap;">${u.email}</code></td>
                    <td style="color: #0f172a; font-weight: 600;">${u.university_name || "DIU"}</td>
                    <td><span class="badge" style="background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; font-size: 0.72rem; font-weight: 700; white-space: nowrap;">OTP &bull; Institutional</span></td>
                    <td style="color: #0f172a; font-size: 0.82rem; white-space: nowrap;">${u.created_at ? new Date(u.created_at).toLocaleString() : "Recent"}</td>
                    <td style="white-space: nowrap;"><span style="color: #0f172a; font-weight: 700; font-size: 0.84rem; display: inline-flex; align-items: center; gap: 0.35rem;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #0f172a; display: inline-block;"></span><span>Completed</span></span></td>
                  </tr>
                `;
              })
              .join("")
          : `<tr><td colspan="6" style="text-align: center; padding: 3rem; color: #0f172a;">No verification logs recorded.</td></tr>`;

      renderVerifPagination("verif-history-footer", historyList.length, historyPage, PAGE_SIZE, (newPage) => {
        historyPage = newPage;
        drawHistoryRows();
      }, "audit logs");
    }

    drawHistoryRows();
  }

  // 6. Rejected View
  async function renderRejectedView() {
    riderQueueParams.status_filter = "rejected";
    renderRiderCockpit();
  }

  function showConfirm({ title, message, onConfirm }) {
    const confirmContainer = document.getElementById("verif-confirm-container");
    if (!confirmContainer) return;

    confirmContainer.innerHTML = `
      <div class="admin-modal-overlay" style="z-index: 1100;" id="verif-confirm-backdrop">
        <div class="admin-modal-container" style="max-width: 440px;">
          <div class="admin-modal-header">
            <h3 style="font-size: 1.1rem; margin: 0;">${title}</h3>
            <button id="close-verif-confirm-x" style="background: none; border: none; font-size: 1.35rem; color: #94a3b8; cursor: pointer;">&times;</button>
          </div>
          <div class="admin-modal-body">
            <p style="font-size: 0.92rem; color: var(--text-main); margin: 0; line-height: 1.5;">${message}</p>
          </div>
          <div class="admin-modal-footer">
            <button id="cancel-verif-btn" class="btn btn-outline btn-sm">Cancel</button>
            <button id="exec-verif-btn" class="btn btn-primary btn-sm">Confirm</button>
          </div>
        </div>
      </div>
    `;

    const close = () => {
      confirmContainer.innerHTML = "";
    };

    document.getElementById("close-verif-confirm-x")?.addEventListener("click", close);
    document.getElementById("cancel-verif-btn")?.addEventListener("click", close);
    document.getElementById("exec-verif-btn")?.addEventListener("click", async () => {
      close();
      if (typeof onConfirm === "function") {
        await onConfirm();
      }
    });
  }

  if (refreshBtn) {
    refreshBtn.addEventListener("click", loadData);
  }

  loadData();
}

