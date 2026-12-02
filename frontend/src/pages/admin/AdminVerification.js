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
    <!-- Top Bar with Sub-navigation Tabs -->
    <div class="admin-filter-bar">
      <div>
        <h3 style="font-size: 1.25rem; margin: 0;">${title}</h3>
        <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0.25rem 0 0 0;">
          Institutional identity validation, email confirmation, and campus verification queues.
        </p>
      </div>

      <div style="display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap;">
        <div class="admin-filter-tabs">
          <a href="#/admin/verification" class="admin-filter-tab ${subpage === "overview" ? "active" : ""}">Overview</a>
          <a href="#/admin/verification/pending" class="admin-filter-tab ${subpage === "pending" ? "active" : ""}">Pending</a>
          <a href="#/admin/verification/students" class="admin-filter-tab ${subpage === "students" ? "active" : ""}">Students</a>
          <a href="#/admin/verification/riders" class="admin-filter-tab ${subpage === "riders" ? "active" : ""}">Riders</a>
          <a href="#/admin/verification/history" class="admin-filter-tab ${subpage === "history" ? "active" : ""}">History</a>
          <a href="#/admin/verification/rejected" class="admin-filter-tab ${subpage === "rejected" ? "active" : ""}">Rejected</a>
        </div>

        <button id="verif-refresh-btn" class="btn btn-outline btn-sm" style="display: flex; align-items: center; gap: 0.4rem;">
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

  // 1. Overview View
  async function renderOverviewView() {
    const res = await fetchWithAuth("/api/v1/admin/verification/summary");
    if (!res.ok) throw new Error("Failed to fetch verification summary");
    const summary = await res.json();

    container.innerHTML = `
      <!-- Stats Summary Grid -->
      <div class="grid grid-4" style="gap: 0.85rem; margin-bottom: 1.5rem;">
        <div class="card" style="padding: 0.85rem 1.15rem; border-radius: 12px; border: 1px solid var(--border-subtle); background: var(--bg-card); box-shadow: var(--shadow-xs, 0 1px 3px rgba(0,0,0,0.03));">
          <div style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.05em; margin-bottom: 0.35rem;">Verified Students</div>
          <div style="font-family: var(--font-heading); font-size: 1.85rem; font-weight: 800; color: #059669; line-height: 1;">${summary.verified_students}</div>
        </div>

        <div class="card" style="padding: 0.85rem 1.15rem; border-radius: 12px; border: 1px solid var(--border-subtle); background: var(--bg-card); box-shadow: var(--shadow-xs, 0 1px 3px rgba(0,0,0,0.03));">
          <div style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.05em; margin-bottom: 0.35rem;">Pending Email</div>
          <div style="font-family: var(--font-heading); font-size: 1.85rem; font-weight: 800; color: #d97706; line-height: 1;">${summary.pending_email_verifications}</div>
        </div>

        <div class="card" style="padding: 0.85rem 1.15rem; border-radius: 12px; border: 1px solid var(--border-subtle); background: var(--bg-card); box-shadow: var(--shadow-xs, 0 1px 3px rgba(0,0,0,0.03));">
          <div style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.05em; margin-bottom: 0.35rem;">Registered Riders</div>
          <div style="font-family: var(--font-heading); font-size: 1.85rem; font-weight: 800; color: #0284c7; line-height: 1;">${summary.registered_riders}</div>
        </div>

        <div class="card" style="padding: 0.85rem 1.15rem; border-radius: 12px; border: 1px solid var(--border-subtle); background: var(--bg-card); box-shadow: var(--shadow-xs, 0 1px 3px rgba(0,0,0,0.03));">
          <div style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.05em; margin-bottom: 0.35rem;">Document Review</div>
          <div style="font-family: var(--font-heading); font-size: 1.85rem; font-weight: 800; color: #64748b; line-height: 1;">${summary.pending_rider_documents !== undefined ? summary.pending_rider_documents : 0}</div>
        </div>
      </div>

      <!-- Quick Queues Section -->
      <div class="grid grid-2" style="gap: 1rem; margin-bottom: 1.5rem;">
        <div class="card" style="padding: 1.1rem 1.35rem; display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap;">
          <h4 style="font-size: 1rem; font-weight: 700; margin: 0; color: var(--text-main);">Institutional Email Verification Status</h4>
          <div>
            <a href="#/admin/verification/pending" class="btn btn-outline btn-sm" style="font-weight: 600; font-size: 0.82rem; padding: 0.45rem 0.9rem; border-radius: var(--radius-md);">Review Pending Queue (${summary.pending_email_verifications}) &rarr;</a>
          </div>
        </div>

        <div class="card" style="padding: 1.1rem 1.35rem; display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap;">
          <h4 style="font-size: 1rem; font-weight: 700; margin: 0; color: var(--text-main);">Rider Document Review Pipeline</h4>
          <div>
            <a href="#/admin/verification/riders" class="btn btn-outline btn-sm" style="font-weight: 600; font-size: 0.82rem; padding: 0.45rem 0.9rem; border-radius: var(--radius-md);">Inspect Rider Candidates (${summary.registered_riders}) &rarr;</a>
          </div>
        </div>
      </div>

      <!-- Recent Verifications Table -->
      <div class="card" style="padding: 1.75rem;">
        <h4 style="font-size: 1.05rem; margin: 0 0 1rem 0;">Recent Verified Student Accounts</h4>
        <div class="admin-table-container">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Institutional Email</th>
                <th>Student ID</th>
                <th>University</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${
                summary.recent_verifications && summary.recent_verifications.length > 0
                  ? summary.recent_verifications
                      .map(
                        (u) => `
                    <tr>
                      <td><strong style="color: var(--text-main); font-weight: 700;">${u.full_name}</strong></td>
                      <td><code style="font-size: 0.82rem; color: var(--text-muted); background: transparent; padding: 0;">${u.email}</code></td>
                      <td style="color: var(--text-main);">${u.student_id || "N/A"}</td>
                      <td style="color: var(--text-main);">${u.university_name || "DIU"}</td>
                      <td>
                        <span style="display: inline-flex; align-items: center; gap: 0.45rem; color: #10b981; font-weight: 600; font-size: 0.86rem;">
                          <span style="width: 7px; height: 7px; border-radius: 50%; background-color: #10b981; display: inline-block;"></span>
                          Verified
                        </span>
                      </td>
                    </tr>
                  `
                      )
                      .join("")
                  : `<tr><td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-muted);">No verified students found yet.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // 2. Pending Verification View
  async function renderPendingView() {
    const res = await fetchWithAuth("/api/v1/admin/users");
    if (!res.ok) throw new Error("Failed to load users");
    const users = await res.json();
    const pendingUsers = users.filter((u) => !u.is_email_verified);

    container.innerHTML = `
      <div class="card" style="padding: 1.75rem; margin-bottom: 1.5rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
          <h4 style="font-size: 1.05rem; margin: 0;">Pending University Email Confirmations</h4>
          <span class="badge badge-accent">${pendingUsers.length} Pending</span>
        </div>
        <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0; line-height: 1.5;">
          These students have registered their university credentials but have not yet entered their verification OTP code. 
          Administrators can manually verify accounts during on-campus onboarding helpdesk events.
        </p>
      </div>

      <div class="admin-table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Name &amp; Identity</th>
              <th>University Email</th>
              <th>Student ID</th>
              <th>University</th>
              <th>Registered Date</th>
              <th style="text-align: right;">Action</th>
            </tr>
          </thead>
          <tbody>
            ${
              pendingUsers.length > 0
                ? pendingUsers
                    .map(
                      (u) => `
                  <tr>
                    <td>
                      <div style="font-weight: 700; color: var(--text-main);">${u.full_name}</div>
                      <div style="font-size: 0.78rem; color: var(--text-light);">${u.username ? `@${u.username}` : "Student"}</div>
                    </td>
                    <td><code>${u.email}</code></td>
                    <td>${u.student_id || "N/A"}</td>
                    <td>${u.university_name || "DIU"}</td>
                    <td>${u.created_at ? new Date(u.created_at).toLocaleDateString() : "Recent"}</td>
                    <td style="text-align: right;">
                      <button class="btn btn-primary btn-sm manual-verify-btn" data-id="${u.id}" data-name="${u.full_name}" data-email="${u.email}" style="font-size: 0.78rem; padding: 0.35rem 0.75rem;">
                        Verify Email
                      </button>
                    </td>
                  </tr>
                `
                    )
                    .join("")
                : `<tr><td colspan="6" style="text-align: center; padding: 3rem; color: var(--text-muted);">
                    <div style="font-size: 1.1rem; font-weight: 600; margin-bottom: 0.25rem;">No pending verifications</div>
                    <div style="font-size: 0.85rem;">All registered students have verified their university email.</div>
                  </td></tr>`
            }
          </tbody>
        </table>
      </div>
    `;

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
  }

  // 3. Students View
  async function renderStudentsView() {
    const res = await fetchWithAuth("/api/v1/admin/users");
    if (!res.ok) throw new Error("Failed to load users");
    const users = await res.json();
    const verifiedStudents = users.filter((u) => u.role === "student" && u.is_email_verified);

    container.innerHTML = `
      <div class="card" style="padding: 1.75rem; margin-bottom: 1.5rem;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <h4 style="font-size: 1.05rem; margin: 0;">Verified University Students Register</h4>
            <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0.25rem 0 0 0;">
              Student accounts with verified <code>@diu.edu.bd</code> credentials eligible for campus fare-sharing rides.
            </p>
          </div>
          <span class="badge badge-live">${verifiedStudents.length} Verified</span>
        </div>
      </div>

      <div class="admin-table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Student ID</th>
              <th>Institutional Email</th>
              <th>University</th>
              <th>Passenger Access</th>
              <th>Account Status</th>
            </tr>
          </thead>
          <tbody>
            ${
              verifiedStudents.length > 0
                ? verifiedStudents
                    .map(
                      (u) => `
                  <tr>
                    <td><strong>${u.full_name}</strong></td>
                    <td><code>${u.student_id || "N/A"}</code></td>
                    <td><code>${u.email}</code></td>
                    <td>${u.university_name || "DIU"}</td>
                    <td><span class="badge badge-primary" style="font-size: 0.72rem;">Enabled</span></td>
                    <td><span style="color: #059669; font-weight: 600; font-size: 0.85rem;">Active Peer</span></td>
                  </tr>
                `
                    )
                    .join("")
                : `<tr><td colspan="6" style="text-align: center; padding: 3rem; color: var(--text-muted);">No verified students yet.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    `;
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

      container.innerHTML = `
        <!-- Monitoring Authority Notice -->
        <div style="background: rgba(56, 189, 248, 0.08); border: 1px solid rgba(56, 189, 248, 0.25); border-radius: 0.75rem; padding: 1rem 1.25rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <div style="width: 36px; height: 36px; border-radius: 8px; background: rgba(56, 189, 248, 0.2); color: #0284c7; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
            <div>
              <div style="font-weight: 700; color: var(--text-main); font-size: 0.92rem;">University Verification Monitoring (Read-Only)</div>
              <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.15rem;">
                Verification decisions are exclusively managed by each university's administration. Superadmin maintains global visibility for monitoring, compliance tracking, and audit accountability.
              </div>
            </div>
          </div>
          <span style="font-size: 0.72rem; font-weight: 700; background: #e2e8f0; color: #475569; padding: 0.25rem 0.65rem; border-radius: 9999px;">
            Read-Only Audit Mode
          </span>
        </div>

        <!-- KPI Overview Cards -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
          <div class="card" style="padding: 1.25rem; border-radius: 0.75rem; border-left: 4px solid #6366f1;">
            <div style="font-size: 0.75rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Total Requests (All Universities)</div>
            <div style="font-size: 1.6rem; font-weight: 800; color: var(--text-main); margin-top: 0.25rem;">${total}</div>
          </div>

          <div class="card" style="padding: 1.25rem; border-radius: 0.75rem; border-left: 4px solid #f59e0b;">
            <div style="font-size: 0.75rem; font-weight: 700; color: #d97706; text-transform: uppercase; display: flex; align-items: center; gap: 0.35rem;">
              <span class="pulse-dot" style="width: 8px; height: 8px; background: #f59e0b;"></span> Pending Campus Vetting
            </div>
            <div style="font-size: 1.6rem; font-weight: 800; color: #d97706; margin-top: 0.25rem;">${pendingCount}</div>
          </div>

          <div class="card" style="padding: 1.25rem; border-radius: 0.75rem; border-left: 4px solid #10b981;">
            <div style="font-size: 0.75rem; font-weight: 700; color: #10b981; text-transform: uppercase;">Approved by University</div>
            <div style="font-size: 1.6rem; font-weight: 800; color: #10b981; margin-top: 0.25rem;">${approvedCount}</div>
          </div>

          <div class="card" style="padding: 1.25rem; border-radius: 0.75rem; border-left: 4px solid #ef4444;">
            <div style="font-size: 0.75rem; font-weight: 700; color: #dc2626; text-transform: uppercase;">Rejected by University</div>
            <div style="font-size: 1.6rem; font-weight: 800; color: #dc2626; margin-top: 0.25rem;">${rejectedCount}</div>
          </div>
        </div>

        <!-- University Breakdown Statistics -->
        ${
          uniStats.length > 0
            ? `
              <div class="card" style="padding: 1rem 1.25rem; border-radius: 0.75rem; margin-bottom: 1.5rem; background: var(--bg-card);">
                <div style="font-size: 0.75rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 0.75rem;">University-Level Activity Overview</div>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 0.75rem;">
                  ${uniStats.map(u => `
                    <div style="background: var(--bg-subtle, #f8fafc); border: 1px solid var(--border-subtle); border-radius: 0.5rem; padding: 0.75rem;">
                      <div style="font-weight: 700; font-size: 0.85rem; color: var(--text-main);">${u.university_name}</div>
                      <div style="display: flex; gap: 0.65rem; margin-top: 0.35rem; font-size: 0.75rem;">
                        <span style="color: #d97706; font-weight: 600;">Pending: ${u.pending_count}</span>
                        <span style="color: #10b981; font-weight: 600;">Approved: ${u.approved_count}</span>
                        <span style="color: #dc2626; font-weight: 600;">Rejected: ${u.rejected_count}</span>
                      </div>
                    </div>
                  `).join("")}
                </div>
              </div>
            `
            : ""
        }

        <!-- Filter & Search Toolbar -->
        <div class="card" style="padding: 1.25rem; border-radius: 0.85rem; margin-bottom: 1.5rem; display: flex; flex-direction: column; gap: 1rem;">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
            
            <!-- Status Filter Pills -->
            <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
              <button class="btn btn-sm queue-filter-btn ${riderQueueParams.status_filter === 'all' ? 'btn-primary' : 'btn-outline'}" data-status="all">All Records (${total})</button>
              <button class="btn btn-sm queue-filter-btn ${riderQueueParams.status_filter === 'pending' ? 'btn-primary' : 'btn-outline'}" data-status="pending" style="${riderQueueParams.status_filter === 'pending' ? 'background: #f59e0b; border-color: #f59e0b;' : ''}">Pending (${pendingCount})</button>
              <button class="btn btn-sm queue-filter-btn ${riderQueueParams.status_filter === 'approved' ? 'btn-primary' : 'btn-outline'}" data-status="approved" style="${riderQueueParams.status_filter === 'approved' ? 'background: #10b981; border-color: #10b981;' : ''}">Approved (${approvedCount})</button>
              <button class="btn btn-sm queue-filter-btn ${riderQueueParams.status_filter === 'rejected' ? 'btn-primary' : 'btn-outline'}" data-status="rejected" style="${riderQueueParams.status_filter === 'rejected' ? 'background: #ef4444; border-color: #ef4444;' : ''}">Rejected (${rejectedCount})</button>
            </div>

            <!-- Search input -->
            <div style="display: flex; gap: 0.5rem; align-items: center; flex: 1; max-width: 380px;">
              <div style="position: relative; width: 100%;">
                <input type="text" id="rider-queue-search" class="offer-input" placeholder="Search by name, student ID, license #..." value="${riderQueueParams.search || ''}" style="padding-left: 2.25rem; font-size: 0.85rem; height: 38px;">
                <span style="position: absolute; left: 0.75rem; top: 50%; transform: translateY(-50%); color: var(--text-muted); display: flex; align-items: center;"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg></span>
              </div>
            </div>

          </div>
        </div>

        <!-- Read-Only Applications Monitoring Table -->
        <div class="admin-table-container">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Applicant</th>
                <th>University Tenant</th>
                <th>Applied Date</th>
                <th>BRTA License &amp; Expiry</th>
                <th>Status</th>
                <th>Decision &amp; Reviewing Admin</th>
                <th style="text-align: right;">Monitoring Details</th>
              </tr>
            </thead>
            <tbody>
              ${
                items.length > 0
                  ? items
                      .map((item) => {
                        const statusBadge =
                          item.rider_verification_status === "approved"
                            ? `<span class="badge badge-live" style="font-size: 0.75rem;">Approved</span>`
                            : item.rider_verification_status === "pending"
                            ? `<span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #d97706; font-size: 0.75rem; font-weight: 700;">Pending Review</span>`
                            : item.rider_verification_status === "rejected"
                            ? `<span class="badge" style="background: rgba(239, 68, 68, 0.15); color: #dc2626; font-size: 0.75rem; font-weight: 700;">Rejected</span>`
                            : `<span class="badge" style="background: #f1f5f9; color: #475569; font-size: 0.75rem; font-weight: 700;">Revoked</span>`;

                        const appliedStr = item.rider_applied_at ? new Date(item.rider_applied_at).toLocaleDateString() : "N/A";
                        const isExpired = item.driving_license_expiry && new Date(item.driving_license_expiry) < new Date();

                        let decisionAudit = `<span style="font-size: 0.75rem; color: var(--text-muted);">Awaiting University Review</span>`;
                        if (item.rider_verification_status === "approved") {
                          decisionAudit = `
                            <div style="font-size: 0.75rem; font-weight: 600; color: #10b981;">
                              Approved on ${item.rider_verified_at ? new Date(item.rider_verified_at).toLocaleDateString() : "N/A"}
                            </div>
                            <div style="font-size: 0.7rem; color: var(--text-muted);">
                              ${item.reviewing_university_admin || item.reviewed_by_name || "University Admin"}
                            </div>
                          `;
                        } else if (item.rider_verification_status === "rejected") {
                          decisionAudit = `
                            <div style="font-size: 0.75rem; font-weight: 600; color: #dc2626;">
                              Rejected on ${item.rider_verified_at ? new Date(item.rider_verified_at).toLocaleDateString() : "N/A"}
                            </div>
                            <div style="font-size: 0.7rem; color: var(--text-muted);">
                              ${item.reviewing_university_admin || item.reviewed_by_name || "University Admin"}
                            </div>
                            <div style="font-size: 0.7rem; color: #dc2626; font-weight: 600; margin-top: 0.15rem; max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${item.rider_rejection_reason || ''}">
                              Reason: ${item.rider_rejection_reason || "Document criteria unfulfilled"}
                            </div>
                          `;
                        }

                        return `
                          <tr>
                            <td>
                              <div style="font-weight: 700; color: var(--text-main);">${item.full_name}</div>
                              <div style="font-size: 0.78rem; color: var(--text-light);">${item.email} &bull; ${item.phone || "No phone"}</div>
                              <div style="font-size: 0.72rem; color: var(--text-muted); font-family: monospace;">ID: ${item.student_id || "N/A"}</div>
                            </td>
                            <td>
                              <span class="badge" style="background: rgba(99, 102, 241, 0.1); color: #6366f1; font-size: 0.72rem;">
                                ${item.university_name || item.university_slug || "Campus"}
                              </span>
                            </td>
                            <td><span style="font-size: 0.82rem; color: var(--text-muted);">${appliedStr}</span></td>
                            <td>
                              <div style="font-weight: 700; font-size: 0.82rem;">${item.driving_license_number || "Not on file"}</div>
                              <div style="font-size: 0.74rem; color: ${isExpired ? '#dc2626' : 'var(--text-light)'}; font-weight: 600;">
                                ${item.driving_license_expiry ? `Exp: ${item.driving_license_expiry}` : 'No date'}
                                ${isExpired ? ' (Expired)' : ''}
                              </div>
                            </td>
                            <td>${statusBadge}</td>
                            <td>${decisionAudit}</td>
                            <td style="text-align: right;">
                              <button class="btn btn-outline btn-sm btn-inspect-applicant" data-user-id="${item.user_id || item.id}" style="font-size: 0.75rem; padding: 0.3rem 0.65rem;" title="Inspect Profile & Documents (Read-Only)">
                                Inspect Details
                              </button>
                            </td>
                          </tr>
                        `;
                      })
                      .join("")
                  : `
                    <tr>
                      <td colspan="7" style="text-align: center; padding: 3.5rem 1rem; color: var(--text-muted);">
                        <div style="width: 44px; height: 44px; border-radius: 12px; background: rgba(85, 180, 240, 0.1); color: #55B4F0; display: inline-flex; align-items: center; justify-content: center; margin: 0 auto 0.75rem;"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"></rect><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><path d="m9 14 2 2 4-4"></path></svg></div>
                        <div style="font-size: 1rem; font-weight: 700; color: var(--text-main);">No Rider Applications Match Current Filter</div>
                        <div style="font-size: 0.85rem; margin-top: 0.25rem;">Adjust search terms or status criteria to inspect other applicants.</div>
                      </td>
                    </tr>
                  `
              }
            </tbody>
          </table>
        </div>
      `;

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

      document.querySelectorAll(".btn-inspect-applicant").forEach((btn) => {
        btn.addEventListener("click", () => {
          const userId = btn.getAttribute("data-user-id");
          const targetItem = items.find((i) => (i.user_id || i.id) == userId);
          if (targetItem) {
            showApplicantDetailModal(targetItem);
          }
        });
      });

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

    const motos = applicant.motorcycles || [];
    const isPending = applicant.rider_verification_status === "pending";
    const isApproved = applicant.rider_verification_status === "approved";

    modalContainer.innerHTML = `
      <div class="admin-modal-overlay" style="z-index: 1200;" id="applicant-modal-backdrop">
        <div class="admin-modal-container" style="max-width: 820px; max-height: 90vh; overflow-y: auto; padding: 0;">
          
          <!-- Header -->
          <div style="padding: 1.5rem 2rem; border-bottom: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; background: var(--bg-card); position: sticky; top: 0; z-index: 10;">
            <div>
              <div style="display: flex; align-items: center; gap: 0.5rem;">
                <h3 style="font-size: 1.25rem; font-weight: 800; margin: 0; color: var(--text-main);">${applicant.full_name}</h3>
                <span class="badge" style="font-size: 0.72rem; text-transform: uppercase;">${applicant.rider_verification_status}</span>
              </div>
              <div style="font-size: 0.82rem; color: var(--text-muted); margin-top: 0.2rem;">
                ${applicant.email} &bull; Student ID: ${applicant.student_id || "N/A"} &bull; Campus: ${applicant.university_name || "DIU"}
              </div>
            </div>
            <button id="btn-close-applicant-modal" style="background: none; border: none; font-size: 1.5rem; color: #94a3b8; cursor: pointer; line-height: 1;">&times;</button>
          </div>

          <!-- Body -->
          <div style="padding: 2rem; display: flex; flex-direction: column; gap: 1.75rem;">
            
            <!-- Section 1: Driving License Information -->
            <div style="background: var(--bg-subtle, #f8fafc); border: 1px solid var(--border-subtle); border-radius: 0.75rem; padding: 1.25rem;">
              <h4 style="font-size: 0.95rem; font-weight: 800; margin: 0 0 0.85rem; color: var(--text-main); display: flex; align-items: center; gap: 0.4rem;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px; vertical-align: middle;"><rect width="20" height="14" x="2" y="5" rx="2"></rect><line x1="2" x2="22" y1="10" y2="10"></line></svg>Official BRTA Driving License Credentials
              </h4>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
                <div>
                  <span style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; font-weight: 700;">License Number</span>
                  <div style="font-size: 1rem; font-weight: 800; color: var(--text-main);">${applicant.driving_license_number || "Not on file"}</div>
                </div>
                <div>
                  <span style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; font-weight: 700;">License Expiry Date</span>
                  <div style="font-size: 1rem; font-weight: 800; color: var(--text-main);">${applicant.driving_license_expiry || "Not on file"}</div>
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
                
                <!-- License Front -->
                ${renderDocumentCardItem("Driving License Front", applicant.documents?.license_front)}
                
                <!-- License Back -->
                ${renderDocumentCardItem("Driving License Back", applicant.documents?.license_back)}

                <!-- Student ID Card -->
                ${renderDocumentCardItem("Student ID Card", applicant.documents?.student_id_card)}

              </div>
            </div>

            <!-- Section 3: Registered Motorcycles & Vehicle Documents -->
            <div>
              <h4 style="font-size: 0.95rem; font-weight: 800; margin: 0 0 0.85rem; color: var(--text-main); display: flex; align-items: center; gap: 0.4rem;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px; vertical-align: middle;"><circle cx="18.5" cy="17.5" r="3.5"></circle><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="15" cy="5" r="1"></circle><path d="M12 17.5V14l-3-3 4-3 2 3h2"></path></svg>Registered Motorcycles &amp; Fleet Vetting
              </h4>
              
              ${
                motos.length > 0
                  ? motos
                      .map(
                        (m) => `
                    <div style="background: var(--bg-subtle, #f8fafc); border: 1px solid var(--border-subtle); border-radius: 0.75rem; padding: 1.25rem; margin-bottom: 1rem;">
                      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.75rem;">
                        <div style="font-size: 1.05rem; font-weight: 800; color: var(--text-main);">
                          ${m.brand} ${m.model}
                        </div>
                        <div style="display: flex; align-items: center; gap: 0.5rem;">
                          <span class="badge" style="background: ${m.is_verified ? 'rgba(16, 185, 129, 0.15)' : '#fee2e2'}; color: ${m.is_verified ? '#10b981' : '#b91c1c'}; font-size: 0.72rem;">
                            ${m.is_verified ? 'Verified Motorcycle' : 'Unverified'}
                          </span>
                        </div>
                      </div>

                      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 0.75rem; margin-bottom: 1rem;">
                        <div><span style="font-size: 0.72rem; color: var(--text-muted); font-weight: 700;">Plate:</span> <strong style="font-size: 0.88rem;">${m.license_plate}</strong></div>
                        <div><span style="font-size: 0.72rem; color: var(--text-muted); font-weight: 700;">Color:</span> <strong style="font-size: 0.88rem;">${m.color}</strong></div>
                        <div><span style="font-size: 0.72rem; color: var(--text-muted); font-weight: 700;">CC:</span> <strong style="font-size: 0.88rem;">${m.cc || m.engine_cc || 150} CC</strong></div>
                        <div><span style="font-size: 0.72rem; color: var(--text-muted); font-weight: 700;">Reg #:</span> <strong style="font-size: 0.88rem;">${m.registration_number || "N/A"}</strong></div>
                      </div>

                      <!-- Vehicle Documents -->
                      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.75rem;">
                        ${renderDocumentCardItem("Registration Blue Book", m.registration_document_url || m.registration_doc_url)}
                        ${renderDocumentCardItem("Motorcycle Photo", m.photo_url || m.motorcycle_photo_url)}
                      </div>
                    </div>
                  `
                      )
                      .join("")
                  : `<div style="font-size: 0.85rem; color: var(--text-muted); padding: 1rem; background: var(--bg-subtle); border-radius: 0.5rem;">No motorcycle records attached yet.</div>`
              }
            </div>

            <!-- Section 4: Institutional Decision Record -->
            <div style="background: var(--bg-subtle, #f8fafc); border: 1px solid var(--border-subtle); border-radius: 0.75rem; padding: 1.25rem;">
              <h4 style="font-size: 0.95rem; font-weight: 800; margin: 0 0 0.5rem; color: var(--text-main); display: flex; align-items: center; gap: 0.4rem;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>Institutional Verification Audit Trail
              </h4>
              ${
                applicant.rider_verification_status === "approved"
                  ? `
                    <div style="color: #10b981; font-weight: 700; font-size: 0.88rem;">Approved by University Administration</div>
                    <div style="font-size: 0.82rem; color: var(--text-muted); margin-top: 0.35rem;">
                      Decision Date: <strong>${applicant.rider_verified_at ? new Date(applicant.rider_verified_at).toLocaleString() : "N/A"}</strong>
                    </div>
                    <div style="font-size: 0.82rem; color: var(--text-muted); margin-top: 0.2rem;">
                      Reviewing University Admin: <strong>${applicant.reviewing_university_admin || applicant.reviewed_by_name || "Institutional Administrator"}</strong>
                    </div>
                  `
                  : applicant.rider_verification_status === "rejected"
                  ? `
                    <div style="color: #dc2626; font-weight: 700; font-size: 0.88rem;">Rejected by University Administration</div>
                    <div style="font-size: 0.82rem; color: var(--text-muted); margin-top: 0.35rem;">
                      Decision Date: <strong>${applicant.rider_verified_at ? new Date(applicant.rider_verified_at).toLocaleString() : "N/A"}</strong>
                    </div>
                    <div style="font-size: 0.82rem; color: var(--text-muted); margin-top: 0.2rem;">
                      Reviewing University Admin: <strong>${applicant.reviewing_university_admin || applicant.reviewed_by_name || "Institutional Administrator"}</strong>
                    </div>
                    <div style="font-size: 0.82rem; color: #dc2626; font-weight: 600; margin-top: 0.4rem; padding: 0.5rem 0.75rem; background: #fef2f2; border: 1px solid #fecaca; border-radius: 0.35rem;">
                      Rejection Reason: ${applicant.rider_rejection_reason || "Document mismatch"}
                    </div>
                  `
                  : `
                    <div style="color: #d97706; font-weight: 700; font-size: 0.88rem;">Pending Institutional Review</div>
                    <div style="font-size: 0.82rem; color: var(--text-muted); margin-top: 0.35rem;">
                      This application is queued for vetting by <strong>${applicant.university_name || "the university's"}</strong> administration.
                    </div>
                  `
              }
            </div>

          </div>

          <!-- Footer Actions (Read-Only) -->
          <div style="padding: 1.25rem 2rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: flex-end; align-items: center; background: var(--bg-card); position: sticky; bottom: 0;">
            <button id="btn-modal-close-footer" class="btn btn-outline btn-sm">Close</button>
          </div>

        </div>
      </div>
    `;

    const closeModal = () => {
      modalContainer.innerHTML = "";
    };

    document.getElementById("btn-close-applicant-modal")?.addEventListener("click", closeModal);
    document.getElementById("btn-modal-close-footer")?.addEventListener("click", closeModal);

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
      const { blob, objectUrl, contentType } = await adminService.fetchDocumentBlob(docPath);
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

    container.innerHTML = `
      <div class="card" style="padding: 1.75rem; margin-bottom: 1.5rem;">
        <h4 style="font-size: 1.05rem; margin: 0 0 0.25rem 0;">Institutional Verification Audit Log</h4>
        <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0;">
          Historical log of student account and rider verification audits completed across university tenants.
        </p>
      </div>

      <div class="admin-table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th>User Name</th>
              <th>Account Email</th>
              <th>University Tenant</th>
              <th>Verification Method</th>
              <th>Timestamp</th>
              <th>Audit Status</th>
            </tr>
          </thead>
          <tbody>
            ${
              summary.recent_verifications && summary.recent_verifications.length > 0
                ? summary.recent_verifications
                    .map(
                      (u) => `
                  <tr>
                    <td><strong>${u.full_name}</strong></td>
                    <td><code>${u.email}</code></td>
                    <td>${u.university_name || "DIU"}</td>
                    <td><span class="badge" style="background: #e0f2fe; color: #0284c7; font-size: 0.72rem;">OTP &bull; @diu.edu.bd</span></td>
                    <td>${u.created_at ? new Date(u.created_at).toLocaleString() : "Recent"}</td>
                    <td><span class="badge badge-live" style="font-size: 0.72rem;">Completed</span></td>
                  </tr>
                `
                    )
                    .join("")
                : `<tr><td colspan="6" style="text-align: center; padding: 3rem; color: var(--text-muted);">No verification logs recorded.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    `;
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

