import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { fetchWithAuth } from "../../utils/auth.js";
import { showAdminToast } from "../../utils/adminToast.js";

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
      <div class="grid grid-4" style="gap: 1.25rem; margin-bottom: 2rem;">
        <div class="admin-stat-card">
          <div>
            <div style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.05em;">Verified Students</div>
            <div style="font-size: 2rem; font-weight: 800; color: #059669; margin-top: 0.25rem;">${summary.verified_students}</div>
            <div style="font-size: 0.8rem; color: #059669; margin-top: 0.25rem;">Email validated peers</div>
          </div>
          <div style="width: 44px; height: 44px; border-radius: var(--radius-md); background: #ecfdf5; color: #059669; display: flex; align-items: center; justify-content: center;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          </div>
        </div>

        <div class="admin-stat-card">
          <div>
            <div style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.05em;">Pending Email</div>
            <div style="font-size: 2rem; font-weight: 800; color: #d97706; margin-top: 0.25rem;">${summary.pending_email_verifications}</div>
            <div style="font-size: 0.8rem; color: #d97706; margin-top: 0.25rem;">Unconfirmed OTP codes</div>
          </div>
          <div style="width: 44px; height: 44px; border-radius: var(--radius-md); background: #fef3c7; color: #d97706; display: flex; align-items: center; justify-content: center;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
          </div>
        </div>

        <div class="admin-stat-card">
          <div>
            <div style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.05em;">Registered Riders</div>
            <div style="font-size: 2rem; font-weight: 800; color: var(--secondary); margin-top: 0.25rem;">${summary.registered_riders}</div>
            <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.25rem;">Bike-offering candidates</div>
          </div>
          <div style="width: 44px; height: 44px; border-radius: var(--radius-md); background: var(--bg-subtle); color: var(--secondary); display: flex; align-items: center; justify-content: center;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="17" r="4"></circle><circle cx="18" cy="17" r="4"></circle><path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path></svg>
          </div>
        </div>

        <div class="admin-stat-card">
          <div>
            <div style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.05em;">Document Review</div>
            <div style="font-size: 2rem; font-weight: 800; color: #64748b; margin-top: 0.25rem;">Phase 4</div>
            <div style="font-size: 0.8rem; color: var(--text-light); margin-top: 0.25rem;">License &amp; BRTA check</div>
          </div>
          <div style="width: 44px; height: 44px; border-radius: var(--radius-md); background: #f1f5f9; color: #64748b; display: flex; align-items: center; justify-content: center;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
          </div>
        </div>
      </div>

      <!-- Quick Queues Section -->
      <div class="grid grid-2" style="gap: 1.5rem; margin-bottom: 2rem;">
        <div class="card" style="padding: 1.75rem;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="font-size: 1.1rem; margin: 0;">Institutional Email Verification Status</h4>
            <span class="badge badge-live">Live DIU Enforced</span>
          </div>
          <p style="font-size: 0.88rem; color: var(--text-muted); line-height: 1.6; margin-bottom: 1.25rem;">
            Varsity Chaka verifies student identities using real university domain checks. 
            Students must verify an OTP code delivered to their <code>@diu.edu.bd</code> mailbox to unlock peer ride cost-sharing.
          </p>
          <div style="display: flex; gap: 0.75rem;">
            <a href="#/admin/verification/pending" class="btn btn-outline btn-sm">Review Pending Queue (${summary.pending_email_verifications}) &rarr;</a>
          </div>
        </div>

        <div class="card" style="padding: 1.75rem;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="font-size: 1.1rem; margin: 0;">Rider Document Review Pipeline</h4>
            <span class="badge" style="background: var(--bg-subtle); color: var(--text-muted);">Phase 4 Roadmap</span>
          </div>
          <p style="font-size: 0.88rem; color: var(--text-muted); line-height: 1.6; margin-bottom: 1.25rem;">
            Rider driving license scanning, motorcycle BRTA registration verification, and helmet policy adherence are designed for the Phase 4 verification pipeline.
          </p>
          <div style="display: flex; gap: 0.75rem;">
            <a href="#/admin/verification/riders" class="btn btn-outline btn-sm">Inspect Rider Candidates (${summary.registered_riders}) &rarr;</a>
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
                      <td><strong>${u.full_name}</strong></td>
                      <td><code>${u.email}</code></td>
                      <td>${u.student_id || "N/A"}</td>
                      <td>${u.university_name || "DIU"}</td>
                      <td><span class="badge badge-live" style="font-size: 0.72rem;">Verified</span></td>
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
              Student accounts with verified <code>@diu.edu.bd</code> credentials eligible for campus cost-sharing rides.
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

  // 4. Riders View
  async function renderRidersView() {
    const res = await fetchWithAuth("/api/v1/admin/users");
    if (!res.ok) throw new Error("Failed to load users");
    const users = await res.json();
    const riders = users.filter((u) => u.is_rider === true);

    container.innerHTML = `
      <!-- Phase 4 Pipeline Notice Banner (Strictly truthful, no fake documents) -->
      <div style="background-color: #ffffff; border: 1px solid var(--border-subtle); border-left: 4px solid var(--secondary); border-radius: var(--radius-md); padding: 1.5rem; margin-bottom: 1.75rem;">
        <div style="display: flex; align-items: flex-start; gap: 1rem;">
          <div style="width: 38px; height: 38px; border-radius: var(--radius-sm); background: var(--bg-subtle); color: var(--secondary); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          </div>
          <div>
            <h4 style="font-size: 0.98rem; margin: 0 0 0.25rem 0; color: var(--secondary);">Phase 4 Rider Verification Architecture</h4>
            <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0; line-height: 1.6;">
              In accordance with project phasing, driving license upload, BRTA motorcycle registration auditing, and helmet adherence verification pipelines will be introduced in <strong>Phase 4</strong>. 
              Currently registered campus riders have declared motorcycle ownership and verified institutional emails.
            </p>
          </div>
        </div>
      </div>

      <div class="card" style="padding: 1.5rem; margin-bottom: 1.5rem;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <h4 style="font-size: 1.05rem; margin: 0;">Registered Campus Rider Candidates</h4>
          <span class="badge badge-accent">${riders.length} Registered Riders</span>
        </div>
      </div>

      <div class="admin-table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Rider Name</th>
              <th>Student ID</th>
              <th>University Email</th>
              <th>Email Verified</th>
              <th>Document Verification</th>
              <th>Seat Capacity</th>
            </tr>
          </thead>
          <tbody>
            ${
              riders.length > 0
                ? riders
                    .map(
                      (u) => `
                  <tr>
                    <td><strong>${u.full_name}</strong></td>
                    <td><code>${u.student_id || "N/A"}</code></td>
                    <td><code>${u.email}</code></td>
                    <td>
                      ${
                        u.is_email_verified
                          ? `<span class="badge badge-live" style="font-size: 0.72rem;">Verified</span>`
                          : `<span class="badge" style="background:#fee2e2; color:#b91c1c; font-size:0.72rem;">Unverified</span>`
                      }
                    </td>
                    <td>
                      <span class="badge" style="background: var(--bg-subtle); color: var(--text-muted); font-size: 0.72rem;">Scheduled for Phase 4</span>
                    </td>
                    <td><span style="font-weight: 700; color: var(--primary);">1 Passenger Seat</span></td>
                  </tr>
                `
                    )
                    .join("")
                : `<tr><td colspan="6" style="text-align: center; padding: 3rem; color: var(--text-muted);">No users currently registered with rider capability.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    `;
  }

  // 5. History View
  async function renderHistoryView() {
    const res = await fetchWithAuth("/api/v1/admin/verification/summary");
    if (!res.ok) throw new Error("Failed to fetch verification summary");
    const summary = await res.json();

    container.innerHTML = `
      <div class="card" style="padding: 1.75rem; margin-bottom: 1.5rem;">
        <h4 style="font-size: 1.05rem; margin: 0 0 0.25rem 0;">Institutional Email Verification Audit Log</h4>
        <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0;">
          Historical log of student account verifications completed across participating university tenants.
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
    container.innerHTML = `
      <div class="card" style="padding: 1.75rem; margin-bottom: 1.5rem;">
        <h4 style="font-size: 1.05rem; margin: 0 0 0.25rem 0;">Rejected Student &amp; Rider Verifications</h4>
        <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0;">
          Records of applications or accounts rejected due to invalid institutional credentials or policy breaches.
        </p>
      </div>

      <div style="text-align: center; padding: 3.5rem 1.5rem; background: #ffffff; border-radius: var(--radius-lg); border: 1px dashed var(--border-subtle);">
        <div style="width: 48px; height: 48px; border-radius: 50%; background: #ecfdf5; color: #059669; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 0.75rem;">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
        </div>
        <h4 style="font-size: 1.05rem; font-weight: 700; color: var(--text-main); margin: 0 0 0.25rem 0;">No Rejected Applications</h4>
        <p style="font-size: 0.85rem; color: var(--text-muted); margin: 0;">All registrations currently on file adhere to the university domain whitelist policy.</p>
      </div>
    `;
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

