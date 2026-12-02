import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { fetchWithAuth } from "../../utils/auth.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { modernConfirm } from "../../utils/modalDialog.js";
import {
  renderPageHeader,
  renderFilterBar,
  renderStatusBadge,
  renderEmptyState,
} from "../../components/AdminUI.js";

/**
 * Enterprise Communication, Notifications & Announcements Views
 */
export function renderAdminNotificationsPage(subpage = "overview") {
  const activeSidebarTab =
    subpage === "all"
      ? "notif-all"
      : subpage === "send"
      ? "notif-send"
      : subpage === "templates"
      ? "notif-templates"
      : subpage === "history"
      ? "notif-history"
      : "notif-overview";

  const title =
    subpage === "all"
      ? "All Campus Notifications"
      : subpage === "send"
      ? "Dispatch Broadcast Notification"
      : subpage === "templates"
      ? "Notification Templates"
      : subpage === "history"
      ? "Notification Dispatch History"
      : "Communication & Notifications";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Manage transactional notifications, campus commuter alerts, and institutional broadcasts.",
    breadcrumbs: [
      { label: "Notifications", href: "#/admin/notifications" },
      { label: title },
    ],
    actionBtnHtml:
      subpage !== "send"
        ? `<a href="#/admin/notifications/send" class="btn btn-primary btn-sm">+ Send Notification</a>`
        : `<a href="#/admin/notifications/all" class="btn btn-outline btn-sm">&larr; View Notifications</a>`,
  });

  const filterBarHtml = renderFilterBar({
    tabs: [
      { id: "overview", label: "Overview", href: "#/admin/notifications" },
      { id: "all", label: "All Notifications", href: "#/admin/notifications/all" },
      { id: "send", label: "Send Broadcast", href: "#/admin/notifications/send" },
      { id: "history", label: "Delivery History", href: "#/admin/notifications/history" },
      { id: "templates", label: "Templates", href: "#/admin/notifications/templates" },
    ],
    activeTab: subpage,
    searchId: subpage === "all" || subpage === "history" ? "notif-search-input" : null,
    searchPlaceholder: "Search by title or user...",
  });

  let bodyHtml = "";

  if (subpage === "send") {
    bodyHtml = `
      <div class="card" style="padding: 2rem; max-width: 680px; margin: 0 auto;">
        <h4 style="font-size: 1.1rem; margin: 0 0 0.5rem 0; color: var(--secondary);">Draft System Broadcast</h4>
        <p style="font-size: 0.85rem; color: var(--text-muted); margin: 0 0 1.5rem 0;">
          Dispatches real transactional notification records to matched student peer accounts in the database.
        </p>
        <form id="send-notif-form" style="display: flex; flex-direction: column; gap: 1.25rem;">
          <div>
            <label style="font-size: 0.85rem; font-weight: 700; display:block; margin-bottom: 0.35rem;">Target Audience</label>
            <select id="notif-target-audience" class="form-control" style="font-size: 0.88rem; width:100%;">
              <option value="all">All Active University Users</option>
              <option value="students">Registered Students Only</option>
              <option value="riders">Verified Campus Riders Only</option>
              <option value="passengers">Student Passengers Only</option>
              <option value="unverified">Unverified Users (Email Verification Reminder)</option>
            </select>
          </div>

          <div>
            <label style="font-size: 0.85rem; font-weight: 700; display:block; margin-bottom: 0.35rem;">Target Institution</label>
            <select id="notif-target-uni" class="form-control" style="font-size: 0.88rem; width:100%;">
              <option value="">All Institutions (Global Platform Broadcast)</option>
              <option value="1">Daffodil International University (DIU)</option>
              <option value="2">BRAC University (BRACU)</option>
              <option value="3">North South University (NSU)</option>
              <option value="6">University of Dhaka (DU)</option>
            </select>
          </div>

          <div>
            <label style="font-size: 0.85rem; font-weight: 700; display:block; margin-bottom: 0.35rem;">Notification Category</label>
            <select id="notif-category" class="form-control" style="font-size: 0.88rem; width:100%;">
              <option value="announcement">Campus Announcement</option>
              <option value="safety">Safety &amp; Compliance Alert</option>
              <option value="system">System Notification</option>
              <option value="alert">Critical Commuter Alert</option>
            </select>
          </div>

          <div>
            <label style="font-size: 0.85rem; font-weight: 700; display:block; margin-bottom: 0.35rem;">Notification Title</label>
            <input type="text" id="notif-title" class="form-control" placeholder="e.g. Ashulia Highway Corridor Safety Notice" style="font-size: 0.88rem; width:100%;" required />
          </div>

          <div>
            <label style="font-size: 0.85rem; font-weight: 700; display:block; margin-bottom: 0.35rem;">Message Body</label>
            <textarea id="notif-body" class="form-control" rows="4" placeholder="Enter message text to be delivered to user inboxes..." style="font-size: 0.88rem; width:100%;" required></textarea>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 0.5rem;">
            <a href="#/admin/notifications" class="btn btn-outline btn-sm">Cancel</a>
            <button type="submit" id="submit-notif-btn" class="btn btn-primary btn-sm">Dispatch to Database</button>
          </div>
        </form>
      </div>
    `;
  } else if (subpage === "templates") {
    bodyHtml = `
      <div class="grid grid-2" style="gap: 1.25rem;">
        <div class="card" style="padding: 1.5rem;">
          <h5 style="font-size: 0.95rem; margin: 0 0 0.35rem 0;">Institutional Email Verification (OTP)</h5>
          <p style="font-size: 0.82rem; color: var(--text-muted); margin: 0 0 0.75rem 0;">Triggered upon registration to verify student institutional email domain.</p>
          <span class="badge badge-live">Active System Template</span>
        </div>
        <div class="card" style="padding: 1.5rem;">
          <h5 style="font-size: 0.95rem; margin: 0 0 0.35rem 0;">Rider Verification Approval</h5>
          <p style="font-size: 0.82rem; color: var(--text-muted); margin: 0 0 0.75rem 0;">Sent when student driver's license and motorcycle documents are approved by admin.</p>
          <span class="badge badge-live">Active System Template</span>
        </div>
        <div class="card" style="padding: 1.5rem;">
          <h5 style="font-size: 0.95rem; margin: 0 0 0.35rem 0;">Commuter Match Notification</h5>
          <p style="font-size: 0.82rem; color: var(--text-muted); margin: 0 0 0.75rem 0;">Sent to rider when a student peer requests a seat on their published campus route.</p>
          <span class="badge badge-live">Active System Template</span>
        </div>
        <div class="card" style="padding: 1.5rem;">
          <h5 style="font-size: 0.95rem; margin: 0 0 0.35rem 0;">Administrative Ride Cancellation Notice</h5>
          <p style="font-size: 0.82rem; color: var(--text-muted); margin: 0 0 0.75rem 0;">Dispatched automatically when platform administrators cancel a scheduled ride.</p>
          <span class="badge badge-live">Active System Template</span>
        </div>
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="admin-table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Recipient Student</th>
              <th>Institution</th>
              <th>Category</th>
              <th>Notification Subject &amp; Content</th>
              <th>Status</th>
              <th>Dispatched Date</th>
            </tr>
          </thead>
          <tbody id="admin-notifs-tbody">
            <tr>
              <td colspan="7" style="text-align:center; padding: 2.5rem; color: var(--text-muted);">
                Loading notifications from database...
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  const content = `
    ${headerHtml}
    ${filterBarHtml}
    ${bodyHtml}
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

/**
 * Enterprise Announcements Page View
 */
export function renderAdminAnnouncementsPage() {
  const activeSidebarTab = "announcements";
  const title = "Official Announcements & Bulletins";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Publish platform notices, institutional guidelines, and safety policies to campus feeds.",
    breadcrumbs: [
      { label: "Announcements", href: "#/admin/announcements" },
      { label: title },
    ],
  });

  const content = `
    ${headerHtml}

    <div style="display:grid; grid-template-columns: 360px 1fr; gap: 1.5rem; align-items: start;">
      <!-- Announcement Creation Form -->
      <div class="card" style="padding: 1.5rem;">
        <h4 style="font-size: 1rem; margin: 0 0 1rem 0; color: var(--secondary);">Publish Announcement</h4>
        <form id="ann-form" style="display: flex; flex-direction: column; gap: 1rem;">
          <div>
            <label style="font-size:0.82rem; font-weight:700; display:block; margin-bottom:0.25rem;">Announcement Title</label>
            <input type="text" id="ann-title" class="form-control" placeholder="e.g. Autumn Semester Ride Schedule Update" style="width:100%; font-size:0.88rem;" required />
          </div>

          <div>
            <label style="font-size:0.82rem; font-weight:700; display:block; margin-bottom:0.25rem;">Target Scope</label>
            <select id="ann-scope" class="form-control" style="width:100%; font-size:0.88rem;">
              <option value="">All Universities (Global)</option>
              <option value="1">Daffodil International University</option>
              <option value="2">BRAC University</option>
              <option value="3">North South University</option>
            </select>
          </div>

          <div>
            <label style="font-size:0.82rem; font-weight:700; display:block; margin-bottom:0.25rem;">Category</label>
            <select id="ann-category" class="form-control" style="width:100%; font-size:0.88rem;">
              <option value="general">General Campus Notice</option>
              <option value="safety">Safety &amp; Compliance</option>
              <option value="policy">Policy &amp; Corridor Update</option>
            </select>
          </div>

          <div>
            <label style="font-size:0.82rem; font-weight:700; display:block; margin-bottom:0.25rem;">Bulletin Message</label>
            <textarea id="ann-content" class="form-control" rows="4" placeholder="Enter announcement body text..." style="width:100%; font-size:0.88rem;" required></textarea>
          </div>

          <button type="submit" id="submit-ann-btn" class="btn btn-primary btn-sm" style="width:100%;">Publish Announcement</button>
        </form>
      </div>

      <!-- Published Announcements List -->
      <div class="card" style="padding: 1.5rem;">
        <h4 style="font-size: 1rem; margin: 0 0 1rem 0;">Published Bulletins</h4>
        <div id="announcements-list-container" style="display:flex; flex-direction:column; gap:1rem;">
          <div style="color:var(--text-muted); font-size:0.88rem;">Loading published announcements...</div>
        </div>
      </div>
    </div>
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

export function renderAdminCommunicationPage() {
  return renderAdminNotificationsPage("overview");
}

/**
 * Loads dynamic notification records
 */
async function loadAdminNotifications() {
  const tbody = document.getElementById("admin-notifs-tbody");
  if (!tbody) return;

  try {
    const searchVal = document.getElementById("notif-search-input")?.value || "";
    const params = new URLSearchParams({ skip: "0", limit: "50" });
    if (searchVal) params.append("search", searchVal);

    const resp = await fetchWithAuth(`/api/v1/admin/notifications?${params.toString()}`);
    if (!resp.ok) throw new Error("Failed to fetch notifications.");
    const data = await resp.json();

    if (data.notifications.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="padding:0;">
            ${renderEmptyState({
              title: "No notifications on record",
              message: "Notifications dispatched to students will appear here in chronological order.",
            })}
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = data.notifications
      .map((n) => {
        const timeFormatted = new Date(n.created_at).toLocaleString("en-US", {
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        });

        const catBadge =
          n.notification_type === "safety"
            ? "badge-suspended"
            : n.notification_type === "alert"
            ? "badge-pending"
            : "badge-live";

        return `
          <tr>
            <td style="font-weight:700; color:var(--text-muted);">#${n.id}</td>
            <td>
              <div style="font-weight:600;">${n.user_name}</div>
              <div style="font-size:0.75rem; color:var(--text-muted);">${n.user_email}</div>
            </td>
            <td>
              <span class="badge" style="background:#f1f5f9; color:#475569; font-size:0.75rem;">${n.university_name || "Platform"}</span>
            </td>
            <td>
              <span class="badge ${catBadge}">${n.notification_type.toUpperCase()}</span>
            </td>
            <td style="max-width:320px;">
              <div style="font-weight:600; font-size:0.85rem;">${n.title}</div>
              <div style="font-size:0.8rem; color:var(--text-muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${n.message}</div>
            </td>
            <td>
              <span style="font-size:0.8rem; color:${n.is_read ? "#059669" : "#d97706"};">
                ${n.is_read ? "Read &#10003;" : "Unread"}
              </span>
            </td>
            <td style="font-size:0.8rem; color:var(--text-muted);">${timeFormatted}</td>
          </tr>
        `;
      })
      .join("");
  } catch (err) {
    console.error("Notifications error:", err);
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2rem; color:#dc2626;">Error: ${err.message}</td></tr>`;
  }
}

/**
 * Loads published announcements
 */
async function loadAnnouncements() {
  const container = document.getElementById("announcements-list-container");
  if (!container) return;

  try {
    const resp = await fetchWithAuth("/api/v1/admin/announcements");
    if (!resp.ok) throw new Error("Failed to fetch announcements.");
    const items = await resp.json();

    if (items.length === 0) {
      container.innerHTML = `
        <div style="text-align:center; padding: 2rem; color: var(--text-muted); font-size:0.88rem;">
          No active bulletins published. Use the form on the left to create the first platform announcement.
        </div>
      `;
      return;
    }

    container.innerHTML = items
      .map(
        (a) => `
      <div class="card" style="padding: 1rem 1.25rem; border-left: 4px solid var(--primary); display:flex; justify-content:space-between; align-items:start;">
        <div>
          <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.25rem;">
            <span style="font-weight:700; font-size:0.95rem;">${a.title}</span>
            <span class="badge badge-live" style="font-size:0.7rem;">${a.category.toUpperCase()}</span>
          </div>
          <p style="font-size:0.85rem; color:var(--text-muted); margin:0 0 0.5rem 0;">${a.content}</p>
          <div style="font-size:0.75rem; color:var(--text-muted);">
            Scope: <strong>${a.target_scope}</strong> &bull; Published: ${a.created_at}
          </div>
        </div>
        <button class="btn btn-sm btn-outline delete-ann-btn" data-ann-id="${a.id}" style="color:#dc2626; border-color:#fecaca; margin-left:1rem;">
          Delete
        </button>
      </div>
    `
      )
      .join("");

    document.querySelectorAll(".delete-ann-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-ann-id");
        if (await modernConfirm("Are you sure you want to delete this announcement?", "Delete Announcement")) {
          try {
            const dResp = await fetchWithAuth(`/api/v1/admin/announcements/${id}`, { method: "DELETE" });
            if (!dResp.ok) throw new Error("Delete failed.");
            showAdminToast("Announcement deleted successfully.", "success");
            loadAnnouncements();
          } catch (e) {
            showAdminToast(e.message, "error");
          }
        }
      });
    });
  } catch (err) {
    container.innerHTML = `<div style="color:#dc2626;">Error: ${err.message}</div>`;
  }
}

export function initAdminCommunicationEvents() {
  initAdminLayoutEvents();

  loadAdminNotifications();
  loadAnnouncements();

  // Search input debounce
  const searchInput = document.getElementById("notif-search-input");
  if (searchInput) {
    let timer;
    searchInput.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        loadAdminNotifications();
      }, 350);
    });
  }

  // Handle Broadcast Notification Submit
  const sendForm = document.getElementById("send-notif-form");
  if (sendForm) {
    sendForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById("submit-notif-btn");
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Delivering...";
      }

      const payload = {
        title: document.getElementById("notif-title")?.value?.trim(),
        message: document.getElementById("notif-body")?.value?.trim(),
        notification_type: document.getElementById("notif-category")?.value || "announcement",
        target_audience: document.getElementById("notif-target-audience")?.value || "all",
        university_id: document.getElementById("notif-target-uni")?.value
          ? parseInt(document.getElementById("notif-target-uni").value)
          : null,
      };

      try {
        const resp = await fetchWithAuth("/api/v1/admin/notifications/broadcast", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!resp.ok) {
          const errData = await resp.json().catch(() => ({}));
          throw new Error(errData.detail || "Broadcast delivery failed.");
        }

        const data = await resp.json();
        showAdminToast(data.message || "Notification delivered to audience.", "success");
        setTimeout(() => {
          window.location.hash = "#/admin/notifications/all";
        }, 800);
      } catch (err) {
        showAdminToast(`Failed: ${err.message}`, "error");
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Dispatch to Database";
        }
      }
    });
  }

  // Handle Announcement Submit
  const annForm = document.getElementById("ann-form");
  if (annForm) {
    annForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById("submit-ann-btn");
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Publishing...";
      }

      const payload = {
        title: document.getElementById("ann-title")?.value?.trim(),
        content: document.getElementById("ann-content")?.value?.trim(),
        category: document.getElementById("ann-category")?.value || "general",
        university_id: document.getElementById("ann-scope")?.value
          ? parseInt(document.getElementById("ann-scope").value)
          : null,
      };

      try {
        const resp = await fetchWithAuth("/api/v1/admin/announcements", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!resp.ok) {
          const errData = await resp.json().catch(() => ({}));
          throw new Error(errData.detail || "Publishing failed.");
        }

        showAdminToast("Announcement published successfully.", "success");
        annForm.reset();
        loadAnnouncements();
      } catch (err) {
        showAdminToast(`Failed: ${err.message}`, "error");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Publish Announcement";
        }
      }
    });
  }
}
