import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { showAdminToast } from "../../utils/adminToast.js";
import {
  renderPageHeader,
  renderFilterBar,
  renderStatusBadge,
  renderEmptyState,
} from "../../components/AdminUI.js";

/**
 * Enterprise Communication, Notifications & Announcements Views
 * Handles Area 11 (Notifications), Area 12 (Announcements), and Area 13 (University Communication)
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
      ? "Dispatch New Notification"
      : subpage === "templates"
      ? "Notification Templates"
      : subpage === "history"
      ? "Notification Dispatch History"
      : "Notification Management";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Manage transactional notifications, campus commuter alerts, and email broadcast templates.",
    breadcrumbs: [
      { label: "Notifications", href: "#/admin/notifications" },
      { label: title },
    ],
    actionBtnHtml:
      subpage !== "send"
        ? `<a href="#/admin/notifications/send" class="btn btn-primary btn-sm">+ Send Notification</a>`
        : "",
  });

  const filterBarHtml = renderFilterBar({
    tabs: [
      { id: "overview", label: "Overview", href: "#/admin/notifications" },
      { id: "all", label: "All", href: "#/admin/notifications/all" },
      { id: "send", label: "Send", href: "#/admin/notifications/send" },
      { id: "templates", label: "Templates", href: "#/admin/notifications/templates" },
      { id: "history", label: "History", href: "#/admin/notifications/history" },
    ],
    activeTab: subpage,
  });

  let bodyHtml = "";

  if (subpage === "send") {
    bodyHtml = `
      <div class="card" style="padding: 2rem; max-width: 640px; margin: 0 auto;">
        <h4 style="font-size: 1.1rem; margin: 0 0 1rem 0; color: var(--secondary);">Draft Notification Dispatch</h4>
        <form id="send-notif-form" style="display: flex; flex-direction: column; gap: 1rem;">
          <div>
            <label style="font-size: 0.85rem; font-weight: 700;">Target Audience</label>
            <select class="form-control" style="font-size: 0.88rem; margin-top: 0.25rem;">
              <option>All DIU Students &amp; Riders</option>
              <option>Verified Riders Only</option>
              <option>Passengers Only</option>
              <option>Unverified Email Users (Reminder)</option>
            </select>
          </div>
          <div>
            <label style="font-size: 0.85rem; font-weight: 700;">Notification Title</label>
            <input type="text" id="notif-title" class="form-control" placeholder="e.g. Campus Corridors Open for Autumn Semester" style="font-size: 0.88rem; margin-top: 0.25rem;" required />
          </div>
          <div>
            <label style="font-size: 0.85rem; font-weight: 700;">Notification Body</label>
            <textarea id="notif-body" class="form-control" rows="4" placeholder="Enter notification message..." style="font-size: 0.88rem; margin-top: 0.25rem;" required></textarea>
          </div>
          <div style="display: flex; justify-content: flex-end; gap: 0.5rem;">
            <a href="#/admin/notifications" class="btn btn-outline btn-sm">Cancel</a>
            <button type="submit" class="btn btn-primary btn-sm">Queue Notification</button>
          </div>
        </form>
      </div>
    `;
  } else if (subpage === "templates") {
    bodyHtml = `
      <div class="grid grid-2" style="gap: 1.25rem;">
        <div class="card" style="padding: 1.5rem;">
          <h5 style="font-size: 0.95rem; margin: 0 0 0.35rem 0;">OTP Email Verification Template</h5>
          <p style="font-size: 0.82rem; color: var(--text-muted); margin: 0 0 0.75rem 0;">Sent automatically to @diu.edu.bd students during registration.</p>
          <span class="badge badge-live">Active System Template</span>
        </div>
        <div class="card" style="padding: 1.5rem;">
          <h5 style="font-size: 0.95rem; margin: 0 0 0.35rem 0;">Rider Account Approval Notice</h5>
          <p style="font-size: 0.82rem; color: var(--text-muted); margin: 0 0 0.75rem 0;">Delivered when candidate rider documentation is verified.</p>
          <span class="badge" style="background: var(--bg-subtle); color: var(--text-muted);">Phase 4</span>
        </div>
      </div>
    `;
  } else {
    bodyHtml = renderEmptyState({
      title: "Notification History Clean",
      message: "Scheduled broadcasts and transactional dispatch logs will appear in this audit log.",
    });
  }

  const content = `
    ${headerHtml}
    ${filterBarHtml}
    ${bodyHtml}
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

export function renderAdminAnnouncementsPage(subpage = "all") {
  const activeSidebarTab =
    subpage === "new"
      ? "ann-new"
      : subpage === "active"
      ? "ann-active"
      : subpage === "archived"
      ? "ann-archived"
      : "ann-all";

  const title =
    subpage === "new"
      ? "Create Campus Announcement"
      : subpage === "active"
      ? "Active Announcements"
      : subpage === "archived"
      ? "Archived Announcements"
      : "All Campus Announcements";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Public notices displayed to students on mobile web and campus platform banners.",
    breadcrumbs: [
      { label: "Announcements", href: "#/admin/announcements" },
      { label: title },
    ],
    actionBtnHtml:
      subpage !== "new"
        ? `<a href="#/admin/announcements/new" class="btn btn-primary btn-sm">+ Create Announcement</a>`
        : "",
  });

  const filterBarHtml = renderFilterBar({
    tabs: [
      { id: "all", label: "All", href: "#/admin/announcements" },
      { id: "new", label: "Create", href: "#/admin/announcements/new" },
      { id: "active", label: "Active", href: "#/admin/announcements/active" },
      { id: "archived", label: "Archived", href: "#/admin/announcements/archived" },
    ],
    activeTab: subpage,
  });

  let bodyHtml = "";

  if (subpage === "new") {
    bodyHtml = `
      <div class="card" style="padding: 2rem; max-width: 640px; margin: 0 auto;">
        <h4 style="font-size: 1.1rem; margin: 0 0 1rem 0; color: var(--secondary);">Draft Campus Announcement</h4>
        <form id="ann-form" style="display: flex; flex-direction: column; gap: 1rem;">
          <div>
            <label style="font-size: 0.85rem; font-weight: 700;">Announcement Headline</label>
            <input type="text" id="ann-title" class="form-control" placeholder="e.g. DIU Ashulia Highway Shuttle Schedule Advisory" style="font-size: 0.88rem; margin-top: 0.25rem;" required />
          </div>
          <div>
            <label style="font-size: 0.85rem; font-weight: 700;">Target Campus Corridor</label>
            <select class="form-control" style="font-size: 0.88rem; margin-top: 0.25rem;">
              <option>All DIU Campuses (Ashulia + Dhanmondi)</option>
              <option>Daffodil Smart City (DSC) Only</option>
              <option>Dhanmondi Corridor Only</option>
            </select>
          </div>
          <div>
            <label style="font-size: 0.85rem; font-weight: 700;">Announcement Body</label>
            <textarea id="ann-body" class="form-control" rows="4" placeholder="Enter message text..." style="font-size: 0.88rem; margin-top: 0.25rem;" required></textarea>
          </div>
          <div style="display: flex; justify-content: flex-end; gap: 0.5rem;">
            <a href="#/admin/announcements" class="btn btn-outline btn-sm">Cancel</a>
            <button type="submit" class="btn btn-primary btn-sm">Publish Announcement</button>
          </div>
        </form>
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="card" style="padding: 1.5rem; margin-bottom: 1.25rem; border-left: 4px solid var(--primary);">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
          <h4 style="font-size: 1.05rem; margin: 0;">DIU Ashulia Peer Cost-Sharing Active</h4>
          <span class="badge badge-live">Published</span>
        </div>
        <p style="font-size: 0.88rem; color: var(--text-muted); line-height: 1.5; margin: 0 0 0.75rem 0;">
          Daffodil International University students can now register and verify institutional emails to participate in campus ride cost-sharing.
        </p>
        <span style="font-size: 0.78rem; color: var(--text-light);">Published by Platform Admin Tareq &bull; Audience: All DIU Peers</span>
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

export function renderAdminCommunicationPage(subpage = "overview") {
  const activeSidebarTab =
    subpage === "notices"
      ? "comm-notices"
      : subpage === "announcements"
      ? "comm-campus"
      : subpage === "history"
      ? "comm-history"
      : "comm-overview";

  const title =
    subpage === "notices"
      ? "University Notices & Bulletins"
      : subpage === "announcements"
      ? "Campus Dispatch Stream"
      : subpage === "history"
      ? "Communication History"
      : "University Communication Hub";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Coordinate institutional outreach, university authority notices, and campus commuter alerts.",
    breadcrumbs: [
      { label: "Communication", href: "#/admin/communication" },
      { label: title },
    ],
  });

  const filterBarHtml = renderFilterBar({
    tabs: [
      { id: "overview", label: "Overview", href: "#/admin/communication" },
      { id: "notices", label: "Notices", href: "#/admin/communication/notices" },
      { id: "announcements", label: "Campus Stream", href: "#/admin/communication/announcements" },
      { id: "history", label: "History", href: "#/admin/communication/history" },
    ],
    activeTab: subpage,
  });

  const content = `
    ${headerHtml}
    ${filterBarHtml}

    <div class="card" style="padding: 1.75rem;">
      <h4 style="font-size: 1.05rem; margin: 0 0 0.5rem 0; color: var(--secondary);">DIU Institutional Liaison</h4>
      <p style="font-size: 0.88rem; color: var(--text-muted); line-height: 1.6; margin: 0;">
        Campus-wide mobility advisories coordinated with the Daffodil International University Student Affairs and Transport division.
      </p>
    </div>
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

export function initAdminCommunicationEvents() {
  initAdminLayoutEvents();

  const sendForm = document.getElementById("send-notif-form");
  if (sendForm) {
    sendForm.addEventListener("submit", (e) => {
      e.preventDefault();
      showAdminToast("Notification queued for delivery to target audience.", "success");
      setTimeout(() => {
        window.location.hash = "#/admin/notifications";
      }, 1000);
    });
  }

  const annForm = document.getElementById("ann-form");
  if (annForm) {
    annForm.addEventListener("submit", (e) => {
      e.preventDefault();
      showAdminToast("Announcement published successfully.", "success");
      setTimeout(() => {
        window.location.hash = "#/admin/announcements";
      }, 1000);
    });
  }
}

