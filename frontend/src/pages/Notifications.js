import { getUser, fetchWithAuth, isAuthenticated, getAppMode } from "../utils/auth.js";
import { t } from "../utils/i18n.js";
import {
  sortNotificationsNewest,
  formatNotifRelativeTime,
  formatCompactNotifMessage,
  escapeHtml,
  resolveNotifTargetUrl,
  getNotifCategoryMeta,
  getNotifAccentColor,
  markNotificationsChecked,
  syncAllNotifCountBadges,
} from "../utils/notificationsUi.js";

/**
 * Varsity Chaka - Compact Modern Student Notifications Management Page
 */
export function renderNotificationsPage() {
  if (!isAuthenticated()) {
    return `
      <section class="section text-center" style="padding: 5rem 1rem;">
        <div class="container" style="max-width: 500px;">
          <h2>${t("auth_required_title")}</h2>
          <p style="margin: 1rem 0 1.5rem;">${t("auth_required_desc")}</p>
          <a href="#/login" class="btn btn-primary">${t("nav_login")}</a>
        </div>
      </section>
    `;
  }

  const { accent, soft } = getNotifAccentColor();

  return `
    <style>
      .vc-notif-page {
        display: flex;
        flex-direction: column;
        gap: 0.9rem;
        max-width: 960px;
        width: 100%;
        margin: 0 auto;
        font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif;
      }
      .vc-notif-header {
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 0.75rem;
        padding: 0.9rem 1.25rem;
        border-radius: 12px;
        background: var(--bg-card);
        border: 1px solid var(--border-subtle);
        box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
      }
      .vc-notif-row {
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        padding: 0.78rem 1.05rem;
        border-radius: 12px;
        cursor: pointer;
        text-align: left;
        transition: border-color 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease;
      }
      .vc-notif-row:hover {
        box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06);
      }
      @media (max-width: 640px) {
        .vc-notif-row {
          flex-wrap: wrap;
          align-items: flex-start;
        }
        .vc-notif-row-right {
          width: 100%;
          justify-content: space-between;
          padding-left: 44px;
        }
      }
    </style>

    <div class="notifications-management-page vc-notif-page">
      
      <!-- 1. COMPACT MODERN HEADER -->
      <div class="vc-notif-header">
        <div style="display: flex; align-items: center; gap: 0.7rem;">
          <div style="width: 34px; height: 34px; border-radius: 10px; background: ${soft}; color: ${accent}; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
          </div>
          <div style="display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;">
            <h1 style="font-size: 18px; font-weight: 700; color: var(--text-main); margin: 0;">
              ${t("notif_page_title") || "Notifications"}
            </h1>
            <span id="notif-header-unread-badge" style="font-size: 11px; font-weight: 700; color: var(--text-muted); background: var(--bg-subtle); padding: 2px 9px; border-radius: 999px;">
              0 unread
            </span>
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
          <button type="button" id="notif-clear-read-btn" class="btn btn-outline btn-sm" style="font-size: 12px; font-weight: 600; border-radius: 8px; padding: 6px 12px; border: 1px solid var(--border-subtle);">
            ${t("notif_btn_clear_read") || "Clear Read"}
          </button>
          <button type="button" id="notif-mark-all-btn" class="btn btn-primary btn-sm" style="font-size: 12px; font-weight: 600; border-radius: 8px; padding: 6px 13px; background: ${accent}; border-color: ${accent}; color: #fff;">
            ${t("notif_btn_mark_all_read") || "Mark All Read"}
          </button>
        </div>
      </div>

      <!-- Action Feedback Alert Box -->
      <div id="notif-alert" style="display: none; padding: 0.6rem 0.95rem; border-radius: 8px; font-size: 12.5px; font-weight: 600;"></div>

      <!-- 2. MODERN BOXED FILTER TABS -->
      <div class="vc-box-tabs-wrap">
        <div class="vc-box-tabs notif-tabs-bar" role="tablist" aria-label="Notification filters">
          <button type="button" role="tab" aria-selected="true" class="vc-box-tab notif-filter-btn active" data-filter="all">
            <span>All</span>
            <span class="vc-box-tab-badge" id="count-filter-all">0</span>
          </button>
          <button type="button" role="tab" aria-selected="false" class="vc-box-tab notif-filter-btn" data-filter="unread">
            <span>Unread</span>
            <span class="vc-box-tab-badge" id="count-filter-unread">0</span>
          </button>
          <button type="button" role="tab" aria-selected="false" class="vc-box-tab notif-filter-btn" data-filter="rides">
            <span>Ride Updates</span>
          </button>
          <button type="button" role="tab" aria-selected="false" class="vc-box-tab notif-filter-btn" data-filter="verification">
            <span>Verification</span>
          </button>
          <button type="button" role="tab" aria-selected="false" class="vc-box-tab notif-filter-btn" data-filter="system">
            <span>Safety &amp; System</span>
          </button>
        </div>
      </div>

      <!-- 3. COMPACT NOTIFICATIONS FEED LIST -->
      <div id="notifications-list-container">
        <div style="text-align: center; padding: 2.25rem; color: var(--text-muted);">
          <p style="font-size: 12.5px; margin: 0;">${t("notif_loading") || "Loading notifications..."}</p>
        </div>
      </div>

    </div>
  `;
}

export function initNotificationsEvents() {
  if (!isAuthenticated()) return;

  let allNotifications = [];
  let activeFilter = "all";

  const container = document.getElementById("notifications-list-container");
  const markAllBtn = document.getElementById("notif-mark-all-btn");
  const clearReadBtn = document.getElementById("notif-clear-read-btn");
  const alertBox = document.getElementById("notif-alert");
  const { accent, soft } = getNotifAccentColor();

  const showAlert = (msg, isError = false) => {
    if (!alertBox) return;
    alertBox.style.display = "block";
    alertBox.style.background = isError ? "rgba(239, 68, 68, 0.12)" : "rgba(16, 185, 129, 0.12)";
    alertBox.style.color = isError ? "#ef4444" : "#10b981";
    alertBox.style.border = `1px solid ${isError ? "rgba(239, 68, 68, 0.3)" : "rgba(16, 185, 129, 0.3)"}`;
    alertBox.textContent = msg;

    setTimeout(() => {
      if (alertBox) alertBox.style.display = "none";
    }, 3500);
  };

  const updateHeaderCounters = (notifs) => {
    const unreadCount = notifs.filter(n => !n.is_read).length;
    const totalCount = notifs.length;

    const unreadBadge = document.getElementById("notif-header-unread-badge");
    const countAllEl = document.getElementById("count-filter-all");
    const countUnreadEl = document.getElementById("count-filter-unread");

    if (unreadBadge) {
      unreadBadge.textContent = `${unreadCount} unread`;
      unreadBadge.style.color = unreadCount > 0 ? accent : "var(--text-muted)";
      unreadBadge.style.background = unreadCount > 0 ? soft : "var(--bg-subtle)";
    }

    if (countAllEl) countAllEl.innerText = totalCount;
    if (countUnreadEl) countUnreadEl.innerText = unreadCount;

    syncAllNotifCountBadges(notifs);
  };

  const filterNotifications = (notifs, filter) => {
    if (filter === "unread") return notifs.filter(n => !n.is_read);
    if (filter === "rides") {
      return notifs.filter(n => {
        const str = ((n.type || "") + " " + (n.title || "")).toLowerCase();
        return str.includes("ride") || str.includes("request") || str.includes("booking");
      });
    }
    if (filter === "verification") {
      return notifs.filter(n => {
        const str = ((n.type || "") + " " + (n.title || "")).toLowerCase();
        return str.includes("verif") || str.includes("license") || str.includes("motorcycle") || str.includes("bike");
      });
    }
    if (filter === "system") {
      return notifs.filter(n => {
        const str = ((n.type || "") + " " + (n.title || "")).toLowerCase();
        return !str.includes("ride") && !str.includes("verif");
      });
    }
    return notifs;
  };

  const renderList = () => {
    if (!container) return;

    const filtered = filterNotifications(allNotifications, activeFilter);

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="card" style="padding: 2.25rem 1.25rem; text-align: center; border-radius: 12px; background: var(--bg-card); border: 1px dashed var(--border-subtle);">
          <div style="width: 36px; height: 36px; border-radius: 10px; background: ${soft}; color: ${accent}; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 8px;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
          </div>
          <h3 style="font-size: 14.5px; font-weight: 700; color: var(--text-main); margin: 0 0 3px;">
            ${t("notif_empty_title") || "No Notifications"}
          </h3>
          <p style="color: var(--text-muted); max-width: 380px; margin: 0 auto; font-size: 12px; line-height: 1.4;">
            ${t("notif_empty_desc") || "When you receive updates about rides, payments, or safety alerts, they will appear here."}
          </p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 0.55rem;">
        ${filtered.map(n => {
          const isRead = Boolean(n.is_read);
          const iconObj = getNotifCategoryMeta(n);
          const deepLink = resolveNotifTargetUrl(n);
          const compactMsg = formatCompactNotifMessage(n.message || "");

          return `
            <div class="vc-notif-row notif-item-card" data-id="${n.id}" data-link="${deepLink}" style="border: 1px solid ${isRead ? 'var(--border-subtle)' : accent}; background: ${isRead ? 'var(--bg-card)' : soft};">
              
              <!-- Left & Middle: Icon + Precise Notification Summary -->
              <div style="display: flex; align-items: center; gap: 0.85rem; min-width: 0; flex: 1;">
                <div style="width: 36px; height: 36px; border-radius: 10px; background: ${iconObj.bg}; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  ${iconObj.svg}
                </div>

                <div style="min-width: 0; flex: 1;">
                  <div style="display: flex; align-items: center; gap: 0.45rem; flex-wrap: wrap;">
                    <h4 style="font-size: 13.5px; font-weight: ${isRead ? '600' : '700'}; color: var(--text-main); margin: 0; line-height: 1.3;">
                      ${escapeHtml(n.title || "Notification")}
                    </h4>
                    ${!isRead ? `<span style="width: 6px; height: 6px; border-radius: 50%; background: ${accent}; display: inline-block; flex-shrink: 0;"></span>` : ''}
                  </div>

                  <p title="${escapeHtml(n.message || "")}" style="font-size: 12.5px; color: var(--text-muted); margin: 3px 0 0; line-height: 1.4; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                    ${escapeHtml(compactMsg)}
                  </p>
                </div>
              </div>

              <!-- Right: Timestamp + View + Actions cleanly on same row -->
              <div class="vc-notif-row-right notif-actions" style="display: flex; align-items: center; gap: 0.6rem; flex-shrink: 0;">
                <span style="font-size: 11.5px; color: var(--text-muted); font-weight: 500; white-space: nowrap;">${formatNotifRelativeTime(n.created_at)}</span>
                <span style="font-size: 12px; color: ${accent}; font-weight: 700; white-space: nowrap;">
                  ${t("notif_view_action") || "View"} &rarr;
                </span>
                <div style="display: flex; align-items: center; gap: 0.35rem;" onclick="event.stopPropagation();">
                  ${!isRead ? `
                    <button type="button" class="btn btn-outline btn-sm notif-read-btn" data-id="${n.id}" style="padding: 4px 9px; font-size: 11px; font-weight: 600; border-radius: 7px; border: 1px solid var(--border-subtle); background: var(--bg-card);" title="${t("notif_btn_mark_read") || "Mark as read"}">
                      Read
                    </button>
                  ` : ''}

                  <button type="button" class="btn btn-sm notif-delete-btn" data-id="${n.id}" style="padding: 5px 7px; border-radius: 7px; background: var(--bg-card); border: 1px solid var(--border-subtle); color: var(--text-muted); display: flex; align-items: center; justify-content: center;" title="Delete">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                  </button>
                </div>
              </div>

            </div>
          `;
        }).join("")}
      </div>
    `;

    container.querySelectorAll(".notif-item-card").forEach(card => {
      card.addEventListener("click", async () => {
        const id = card.getAttribute("data-id");
        const link = card.getAttribute("data-link");
        const notif = allNotifications.find(n => String(n.id) === String(id));

        if (notif && !notif.is_read) {
          try {
            await fetchWithAuth(`/api/v1/notifications/${id}/read`, { method: "POST" });
            notif.is_read = true;
            updateHeaderCounters(allNotifications);
          } catch {}
        }

        if (link) {
          window.location.hash = link;
        }
      });
    });

    container.querySelectorAll(".notif-read-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        try {
          const res = await fetchWithAuth(`/api/v1/notifications/${id}/read`, { method: "POST" });
          if (res.ok) {
            const notif = allNotifications.find(n => String(n.id) === String(id));
            if (notif) notif.is_read = true;
            updateHeaderCounters(allNotifications);
            renderList();
          }
        } catch {
          showAlert("Failed to mark notification as read", true);
        }
      });
    });

    container.querySelectorAll(".notif-delete-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        try {
          const res = await fetchWithAuth(`/api/v1/notifications/${id}`, { method: "DELETE" });
          if (res.ok) {
            allNotifications = allNotifications.filter(n => String(n.id) !== String(id));
            updateHeaderCounters(allNotifications);
            renderList();
          }
        } catch {
          showAlert("Failed to delete notification", true);
        }
      });
    });
  };

  const loadNotifications = async () => {
    try {
      const res = await fetchWithAuth("/api/v1/notifications");
      if (!res.ok) throw new Error("API error");
      const notifs = await res.json();
      const rawNotifs = Array.isArray(notifs) ? notifs : [];

      allNotifications = sortNotificationsNewest(rawNotifs);
      markNotificationsChecked(allNotifications, true);
      updateHeaderCounters(allNotifications);
      renderList();
    } catch {
      if (container) {
        container.innerHTML = `<p style="color: #ef4444; text-align: center; padding: 1.5rem; font-size: 13px;">${t("notif_failed_load") || "Failed to load notifications."}</p>`;
      }
    }
  };

  document.querySelectorAll(".notif-filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".notif-filter-btn").forEach(b => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });

      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      btn.scrollIntoView({ block: "nearest", inline: "nearest" });

      activeFilter = btn.getAttribute("data-filter");
      renderList();
    });
  });

  markAllBtn?.addEventListener("click", async () => {
    try {
      const res = await fetchWithAuth("/api/v1/notifications/read-all", { method: "POST" });
      if (res.ok) {
        allNotifications.forEach(n => { n.is_read = true; });
        updateHeaderCounters(allNotifications);
        renderList();
        showAlert(t("notif_marked_all_read_success") || "All notifications marked as read.");
      }
    } catch {
      showAlert("Failed to mark all as read", true);
    }
  });

  clearReadBtn?.addEventListener("click", async () => {
    try {
      const res = await fetchWithAuth("/api/v1/notifications", { method: "DELETE" });
      if (res.ok) {
        allNotifications = allNotifications.filter(n => !n.is_read);
        updateHeaderCounters(allNotifications);
        renderList();
        showAlert(t("notif_cleared_success") || "Read notifications cleared.");
      }
    } catch {
      showAlert("Failed to clear read notifications", true);
    }
  });

  loadNotifications();
}
