import { getUser, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";

/**
 * Varsity Chaka - Premium Student Notifications Management Page
 * Rendered inside the Student Dashboard Application Shell.
 * Clean, compact, professional SaaS layout with Lucide SVG icons.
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

  return `
    <div class="notifications-management-page" style="display: flex; flex-direction: column; gap: 1.25rem; max-width: 980px;">
      
      <!-- ==============================================
           1. COMPACT HORIZONTAL HEADER
           ============================================== -->
      <div class="card" style="padding: 1.25rem 1.75rem; border-radius: 12px; background: var(--bg-card); border: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
        <div>
          <div style="display: flex; align-items: baseline; gap: 0.65rem; margin-bottom: 0.25rem;">
            <h1 style="font-size: 24px; font-weight: 700; color: var(--text-main); font-family: Inter, sans-serif; margin: 0;">
              ${t("notif_page_title") || "Notifications"}
            </h1>
            <span id="notif-header-unread-badge" style="font-size: 13px; font-weight: 500; color: var(--text-muted); font-family: Inter, sans-serif;">
              0 unread
            </span>
          </div>
          <p style="color: var(--text-muted); font-size: 13px; font-family: Inter, sans-serif; margin: 0; line-height: 1.4;">
            ${t("notif_page_desc") || "Stay updated on rides, bookings and safety."}
          </p>
        </div>

        <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
          <button id="notif-clear-read-btn" class="btn btn-outline btn-sm" style="font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; border-radius: 9px; padding: 6px 14px; border: 1px solid var(--border-subtle);">
            ${t("notif_btn_clear_read") || "Clear Read"}
          </button>
          <button id="notif-mark-all-btn" class="btn btn-primary btn-sm" style="font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; border-radius: 9px; padding: 6px 16px; background: #55B4F0; border-color: #55B4F0; color: #fff;">
            ${t("notif_btn_mark_all_read") || "Mark All Read"}
          </button>
        </div>
      </div>

      <!-- Action Feedback Alert Box -->
      <div id="notif-alert" style="display: none; padding: 0.75rem 1.15rem; border-radius: 8px; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif;"></div>

      <!-- ==============================================
           2. FILTER TABS (All, Unread, Rides, Verification, Safety & System)
           ============================================== -->
      <div class="notif-tabs-bar" style="display: flex; align-items: center; gap: 1.5rem; overflow-x: auto; padding-bottom: 0.5rem; border-bottom: 1px solid var(--border-subtle); margin-top: 0.25rem;">
        <button class="notif-filter-btn active" data-filter="all" style="padding: 0.5rem 0; border: none; background: transparent; font-size: 13px; font-weight: 600; font-family: Inter, sans-serif; color: #55B4F0; border-bottom: 2px solid #55B4F0; cursor: pointer; white-space: nowrap; margin-bottom: -1px; transition: color 0.15s ease;">
          All Notifications (<span id="count-filter-all">0</span>)
        </button>
        <button class="notif-filter-btn" data-filter="unread" style="padding: 0.5rem 0; border: none; background: transparent; font-size: 13px; font-weight: 500; font-family: Inter, sans-serif; color: var(--text-muted); cursor: pointer; white-space: nowrap; margin-bottom: -1px; transition: color 0.15s ease;">
          Unread (<span id="count-filter-unread">0</span>)
        </button>
        <button class="notif-filter-btn" data-filter="rides" style="padding: 0.5rem 0; border: none; background: transparent; font-size: 13px; font-weight: 500; font-family: Inter, sans-serif; color: var(--text-muted); cursor: pointer; white-space: nowrap; margin-bottom: -1px; transition: color 0.15s ease;">
          Ride Updates
        </button>
        <button class="notif-filter-btn" data-filter="verification" style="padding: 0.5rem 0; border: none; background: transparent; font-size: 13px; font-weight: 500; font-family: Inter, sans-serif; color: var(--text-muted); cursor: pointer; white-space: nowrap; margin-bottom: -1px; transition: color 0.15s ease;">
          Verification
        </button>
        <button class="notif-filter-btn" data-filter="system" style="padding: 0.5rem 0; border: none; background: transparent; font-size: 13px; font-weight: 500; font-family: Inter, sans-serif; color: var(--text-muted); cursor: pointer; white-space: nowrap; margin-bottom: -1px; transition: color 0.15s ease;">
          Safety &amp; System
        </button>
      </div>

      <!-- ==============================================
           3. NOTIFICATIONS FEED LIST
           ============================================== -->
      <div id="notifications-list-container">
        <div style="text-align: center; padding: 3rem; color: var(--text-muted);">
          <div style="width: 44px; height: 44px; border-radius: 12px; background: rgba(85, 180, 240, 0.1); color: #55B4F0; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
          </div>
          <p style="font-size: 13px; font-family: Inter, sans-serif;">${t("notif_loading") || "Loading notifications..."}</p>
        </div>
      </div>

    </div>
  `;
}

/**
 * Initializes notification interactions, filters, real-time read state, and deep linking
 */
export function initNotificationsEvents() {
  if (!isAuthenticated()) return;

  let allNotifications = [];
  let activeFilter = "all";

  const container = document.getElementById("notifications-list-container");
  const markAllBtn = document.getElementById("notif-mark-all-btn");
  const clearReadBtn = document.getElementById("notif-clear-read-btn");
  const alertBox = document.getElementById("notif-alert");

  const showAlert = (msg, isError = false) => {
    if (!alertBox) return;
    alertBox.style.display = "block";
    alertBox.style.background = isError ? "rgba(239, 68, 68, 0.12)" : "rgba(16, 185, 129, 0.12)";
    alertBox.style.color = isError ? "#ef4444" : "#10b981";
    alertBox.style.border = `1px solid ${isError ? "rgba(239, 68, 68, 0.3)" : "rgba(16, 185, 129, 0.3)"}`;
    alertBox.textContent = msg;

    setTimeout(() => {
      if (alertBox) alertBox.style.display = "none";
    }, 4000);
  };

  const updateHeaderCounters = (notifs) => {
    const unreadCount = notifs.filter(n => !n.is_read).length;
    const totalCount = notifs.length;

    const unreadBadge = document.getElementById("notif-header-unread-badge");
    const countAllEl = document.getElementById("count-filter-all");
    const countUnreadEl = document.getElementById("count-filter-unread");

    if (unreadBadge) {
      unreadBadge.textContent = `${unreadCount} unread`;
      unreadBadge.style.color = unreadCount > 0 ? "#55B4F0" : "var(--text-muted)";
      unreadBadge.style.fontWeight = unreadCount > 0 ? "600" : "500";
    }

    if (countAllEl) countAllEl.innerText = totalCount;
    if (countUnreadEl) countUnreadEl.innerText = unreadCount;

    // Synchronize topbar notification dot
    const topbarDot = document.getElementById("user-header-notif-dot");
    if (topbarDot) {
      topbarDot.style.display = unreadCount > 0 ? "block" : "none";
    }
  };

  /**
   * Resolves appropriate deep link ensuring user stays within Student Dashboard Shell
   */
  const resolveDeepLink = (notif) => {
    if (notif.link) {
      if (notif.link.includes("my-rides")) return "#/my-rides";
      if (notif.link.includes("motorcycles")) return "#/my-motorcycles";
      if (notif.link.includes("profile")) return "#/profile";
      if (notif.link.includes("rides/")) {
        const idMatch = notif.link.match(/rides\/(\d+)/);
        return idMatch ? `#/rides/${idMatch[1]}` : "#/find-ride";
      }
      return notif.link.startsWith("#") ? notif.link : `#${notif.link}`;
    }

    const type = (notif.type || "").toLowerCase();
    const title = (notif.title || "").toLowerCase();

    if (type.includes("request") || type.includes("booking") || title.includes("request") || title.includes("ride")) {
      return "#/my-rides";
    }
    if (type.includes("motorcycle") || title.includes("motorcycle") || title.includes("bike")) {
      return "#/my-motorcycles";
    }
    if (type.includes("verification") || title.includes("verification") || title.includes("license")) {
      return "#/profile";
    }
    return "#/dashboard";
  };

  /**
   * Returns professional Lucide SVG icon per notification category
   */
  const getCategoryIconSvg = (notif) => {
    const type = (notif.type || "").toLowerCase();
    const title = (notif.title || "").toLowerCase();

    // Trip Completed
    if (title.includes("complete") || title.includes("arrived") || type.includes("completed")) {
      return {
        svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#16A36A" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path></svg>`,
        bg: "rgba(22, 163, 106, 0.1)"
      };
    }

    // Trip Started
    if (title.includes("started") || title.includes("departed") || type.includes("started")) {
      return {
        svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polygon points="10 8 16 12 10 16 10 8"></polygon></svg>`,
        bg: "rgba(85, 180, 240, 0.1)"
      };
    }

    // Verification
    if (type.includes("verification") || title.includes("verification") || title.includes("license") || title.includes("approved")) {
      return {
        svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#16A36A" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="m9 12 2 2 4-4"></path></svg>`,
        bg: "rgba(22, 163, 106, 0.1)"
      };
    }

    // Safety & SOS
    if (type.includes("safety") || title.includes("safety") || title.includes("sos") || title.includes("alert")) {
      return {
        svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`,
        bg: "rgba(239, 68, 68, 0.1)"
      };
    }

    // Payment & Ledger
    if (type.includes("payment") || title.includes("payment") || title.includes("fuel") || title.includes("bdt") || title.includes("bkash")) {
      return {
        svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"></rect><line x1="2" x2="22" y1="10" y2="10"></line></svg>`,
        bg: "rgba(245, 158, 11, 0.1)"
      };
    }

    // Ride Updates
    if (type.includes("ride") || type.includes("request") || title.includes("ride") || title.includes("request")) {
      return {
        svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"></circle><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="15" cy="5" r="1"></circle><path d="M12 17.5V14l-3-3 4-3 2 3h2"></path></svg>`,
        bg: "rgba(85, 180, 240, 0.1)"
      };
    }

    // Default System Bell
    return {
      svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>`,
      bg: "rgba(85, 180, 240, 0.1)"
    };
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
        <div class="card" style="padding: 3rem 1.5rem; text-align: center; border-radius: 12px; background: var(--bg-card); border: 1px dashed var(--border-subtle);">
          <div style="width: 44px; height: 44px; border-radius: 12px; background: rgba(85, 180, 240, 0.1); color: #55B4F0; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
          </div>
          <h3 style="font-size: 16px; font-weight: 600; color: var(--text-main); margin-bottom: 4px; font-family: Inter, sans-serif;">
            ${t("notif_empty_title") || "No Notifications"}
          </h3>
          <p style="color: var(--text-muted); max-width: 440px; margin: 0 auto; font-size: 13px; font-family: Inter, sans-serif; line-height: 1.45;">
            ${t("notif_empty_desc") || "When you receive updates about rides, payments, or safety alerts, they will appear here."}
          </p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 0.65rem;">
        ${filtered.map(n => {
          const isRead = Boolean(n.is_read);
          const iconObj = getCategoryIconSvg(n);
          const deepLink = resolveDeepLink(n);

          return `
            <div class="card notif-item-card" data-id="${n.id}" data-link="${deepLink}" style="padding: 1.1rem 1.35rem; border-radius: 12px; border: 1px solid var(--border-subtle); background: var(--bg-card); display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; position: relative; cursor: pointer; transition: transform 0.15s, box-shadow 0.15s;">
              
              <!-- Content Area -->
              <div style="display: flex; align-items: flex-start; gap: 0.9rem; min-width: 0;">
                <div style="width: 40px; height: 40px; border-radius: 10px; background: ${iconObj.bg}; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 1px;">
                  ${iconObj.svg}
                </div>

                <div style="min-width: 0;">
                  <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                    <h4 style="font-size: 14px; font-weight: ${isRead ? '600' : '700'}; color: var(--text-main); margin: 0; font-family: Inter, sans-serif;">
                      ${n.title}
                    </h4>
                    ${!isRead ? `
                      <span style="display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 600; color: #0284C7; font-family: Inter, sans-serif;">
                        <span style="width: 5px; height: 5px; border-radius: 50%; background: #0284C7;"></span>
                        New
                      </span>
                    ` : ''}
                  </div>

                  <p style="font-size: 13px; color: var(--text-muted); margin: 0.25rem 0 0.35rem; line-height: 1.45; font-family: Inter, sans-serif;">
                    ${n.message}
                  </p>

                  <div style="display: flex; align-items: center; gap: 0.75rem; font-size: 12px; color: var(--text-muted); font-family: Inter, sans-serif; flex-wrap: wrap;">
                    <span>${formatRelativeTime(n.created_at)}</span>
                    <span style="opacity: 0.3;">•</span>
                    <span style="color: #55B4F0; font-weight: 600;">
                      ${t("notif_view_action") || "View Details"} &rarr;
                    </span>
                  </div>
                </div>
              </div>

              <!-- Action Buttons (Mark Read / Delete) -->
              <div class="notif-actions" style="display: flex; align-items: center; gap: 0.4rem; flex-shrink: 0;" onclick="event.stopPropagation();">
                ${!isRead ? `
                  <button class="btn btn-outline btn-sm notif-read-btn" data-id="${n.id}" style="padding: 4px 10px; font-size: 12px; font-weight: 600; font-family: Inter, sans-serif; border-radius: 7px; border: 1px solid var(--border-subtle);" title="${t("notif_btn_mark_read") || "Mark as read"}">
                    Mark Read
                  </button>
                ` : ''}

                <button class="btn btn-sm notif-delete-btn" data-id="${n.id}" style="padding: 5px 8px; font-size: 12px; border-radius: 7px; background: transparent; border: 1px solid var(--border-subtle); color: var(--text-muted); display: flex; align-items: center; justify-content: center;" title="Delete">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                </button>
              </div>

            </div>
          `;
        }).join("")}
      </div>
    `;

    // Item click -> mark read and navigate to deep link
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

    // Mark single as read button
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

    // Delete single notification button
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
      allNotifications = Array.isArray(notifs) ? notifs : [];

      updateHeaderCounters(allNotifications);
      renderList();
    } catch {
      if (container) {
        container.innerHTML = `<p style="color: #ef4444; text-align: center; padding: 2rem; font-family: Inter, sans-serif;">${t("notif_failed_load") || "Failed to load notifications."}</p>`;
      }
    }
  };

  // Filter Buttons Handler
  document.querySelectorAll(".notif-filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".notif-filter-btn").forEach(b => {
        b.classList.remove("active");
        b.style.fontWeight = "500";
        b.style.color = "var(--text-muted)";
        b.style.borderBottom = "none";
      });

      btn.classList.add("active");
      btn.style.fontWeight = "600";
      btn.style.color = "#55B4F0";
      btn.style.borderBottom = "2px solid #55B4F0";

      activeFilter = btn.getAttribute("data-filter");
      renderList();
    });
  });

  // Mark All Read Handler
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

  // Clear Read Notifications Handler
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

/**
 * Helper to display human-friendly relative time (e.g. "10 minutes ago", "Yesterday")
 */
function formatRelativeTime(dateStr) {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    const now = new Date();
    const diffSec = Math.floor((now - d) / 1000);

    if (diffSec < 60) return "Just now";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;

    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  } catch {
    return dateStr;
  }
}
