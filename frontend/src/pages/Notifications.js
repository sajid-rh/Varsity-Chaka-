import { getUser, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";

/**
 * Varsity Chaka - Premium Student Notifications Management Page
 * Rendered exclusively inside the Student Dashboard Application Shell.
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
    <div class="notifications-management-page" style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 980px;">
      
      <!-- ==============================================
           1. HERO BANNER & HEADER
           ============================================== -->
      <div class="card" style="padding: 1.75rem 2rem; border-radius: 1.15rem; background: var(--bg-card); border: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1.25rem;">
        <div>
          <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
            <span class="badge" style="background: rgba(16, 185, 129, 0.12); color: #10b981; font-weight: 700; font-size: 0.72rem;">
              🔔 ${t("notif_badge_inbox")}
            </span>
            <span id="notif-header-unread-badge" class="badge" style="background: rgba(245, 158, 11, 0.12); color: #f59e0b; font-weight: 700; font-size: 0.72rem;">
              ...
            </span>
          </div>
          <h1 style="font-size: 1.65rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
            ${t("notif_page_title")}
          </h1>
          <p style="color: var(--text-light); font-size: 0.85rem; margin: 0; max-width: 620px; line-height: 1.4;">
            ${t("notif_page_desc")}
          </p>
        </div>

        <div style="display: flex; align-items: center; gap: 0.65rem; flex-wrap: wrap;">
          <button id="notif-clear-read-btn" class="btn btn-outline btn-sm" style="font-size: 0.8rem; padding: 0.5rem 0.9rem;">
            🗑️ ${t("notif_btn_clear_read")}
          </button>
          <button id="notif-mark-all-btn" class="btn btn-primary btn-sm" style="font-size: 0.8rem; padding: 0.5rem 1rem; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.25);">
            ${t("notif_btn_mark_all_read")}
          </button>
        </div>
      </div>

      <!-- Action Feedback Alert Box -->
      <div id="notif-alert" style="display: none; padding: 0.85rem 1.15rem; border-radius: 0.75rem; font-size: 0.85rem; font-weight: 600;"></div>

      <!-- ==============================================
           2. FILTER TABS (All, Unread, Rides, Verification, System)
           ============================================== -->
      <div style="display: flex; align-items: center; gap: 0.5rem; overflow-x: auto; padding-bottom: 0.25rem; border-bottom: 1.5px solid var(--border-subtle);">
        <button class="notif-filter-btn active" data-filter="all" style="padding: 0.55rem 1.1rem; border: none; background: transparent; font-size: 0.85rem; font-weight: 700; color: #10b981; border-bottom: 2.5px solid #10b981; cursor: pointer; white-space: nowrap; margin-bottom: -2px;">
          ${t("notif_filter_all")} (<span id="count-filter-all">0</span>)
        </button>
        <button class="notif-filter-btn" data-filter="unread" style="padding: 0.55rem 1.1rem; border: none; background: transparent; font-size: 0.85rem; font-weight: 600; color: var(--text-light); cursor: pointer; white-space: nowrap; margin-bottom: -2px;">
          ${t("notif_filter_unread")} (<span id="count-filter-unread">0</span>)
        </button>
        <button class="notif-filter-btn" data-filter="rides" style="padding: 0.55rem 1.1rem; border: none; background: transparent; font-size: 0.85rem; font-weight: 600; color: var(--text-light); cursor: pointer; white-space: nowrap; margin-bottom: -2px;">
          🏍️ ${t("notif_filter_rides")}
        </button>
        <button class="notif-filter-btn" data-filter="verification" style="padding: 0.55rem 1.1rem; border: none; background: transparent; font-size: 0.85rem; font-weight: 600; color: var(--text-light); cursor: pointer; white-space: nowrap; margin-bottom: -2px;">
          🛡️ ${t("notif_filter_verification")}
        </button>
        <button class="notif-filter-btn" data-filter="system" style="padding: 0.55rem 1.1rem; border: none; background: transparent; font-size: 0.85rem; font-weight: 600; color: var(--text-light); cursor: pointer; white-space: nowrap; margin-bottom: -2px;">
          ⚡ ${t("notif_filter_system")}
        </button>
      </div>

      <!-- ==============================================
           3. NOTIFICATIONS FEED LIST
           ============================================== -->
      <div id="notifications-list-container">
        <div style="text-align: center; padding: 3rem; color: var(--text-light);">
          <div style="font-size: 2rem; margin-bottom: 0.5rem; opacity: 0.6;">🔔</div>
          <p style="font-size: 0.88rem;">${t("notif_loading")}</p>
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
      if (unreadCount > 0) {
        unreadBadge.textContent = t("notif_unread_count", { count: unreadCount });
        unreadBadge.style.background = "rgba(245, 158, 11, 0.15)";
        unreadBadge.style.color = "#f59e0b";
      } else {
        unreadBadge.textContent = t("notif_all_read_badge");
        unreadBadge.style.background = "rgba(16, 185, 129, 0.15)";
        unreadBadge.style.color = "#10b981";
      }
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
      // Normalize external or absolute links to internal dashboard routes
      if (notif.link.includes("my-rides")) return "#/my-rides";
      if (notif.link.includes("motorcycles")) return "#/my-motorcycles";
      if (notif.link.includes("profile")) return "#/profile";
      if (notif.link.includes("rides/")) {
        const idMatch = notif.link.match(/rides\/(\d+)/);
        return idMatch ? `#/rides/${idMatch[1]}` : "#/find-ride";
      }
      return notif.link.startsWith("#") ? notif.link : `#${notif.link}`;
    }

    // Heuristic categorization based on type or title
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

  const getCategoryIcon = (notif) => {
    const type = (notif.type || "").toLowerCase();
    const title = (notif.title || "").toLowerCase();

    if (title.includes("accepted") || title.includes("approved")) return "✅";
    if (title.includes("cancel") || title.includes("declined")) return "❌";
    if (type.includes("request") || title.includes("request")) return "🏍️";
    if (type.includes("verification") || title.includes("verification")) return "🛡️";
    return "🔔";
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
        <div class="card" style="padding: 3.5rem 1.5rem; text-align: center; border-radius: 1rem; border: 1px dashed var(--border-subtle);">
          <div style="font-size: 2.75rem; margin-bottom: 0.75rem;">🔔</div>
          <h3 style="font-size: 1.2rem; font-weight: 800; color: var(--text-main); margin-bottom: 0.35rem;">
            ${t("notif_empty_title")}
          </h3>
          <p style="color: var(--text-light); max-width: 440px; margin: 0 auto; font-size: 0.82rem; line-height: 1.45;">
            ${t("notif_empty_desc")}
          </p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 0.75rem;">
        ${filtered.map(n => {
          const isRead = Boolean(n.is_read);
          const icon = getCategoryIcon(n);
          const deepLink = resolveDeepLink(n);

          return `
            <div class="card notif-item-card" data-id="${n.id}" data-link="${deepLink}" style="padding: 1.15rem 1.4rem; border-radius: 0.85rem; border: 1px solid ${isRead ? 'var(--border-subtle)' : '#10b981'}; background: ${isRead ? 'var(--bg-card)' : 'rgba(16, 185, 129, 0.05)'}; display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; position: relative; cursor: pointer; transition: transform 0.15s, box-shadow 0.15s;">
              
              <!-- Unread Accent Dot Indicator -->
              ${!isRead ? `
                <div style="position: absolute; top: 14px; left: 10px; width: 7px; height: 7px; border-radius: 50%; background: #10b981;"></div>
              ` : ''}

              <!-- Content Area -->
              <div style="display: flex; align-items: flex-start; gap: 1rem; min-width: 0; padding-left: ${!isRead ? '0.65rem' : '0'};">
                <div style="width: 2.5rem; height: 2.5rem; border-radius: 0.65rem; background: ${isRead ? 'var(--bg-subtle)' : 'rgba(16, 185, 129, 0.12)'}; display: flex; align-items: center; justify-content: center; font-size: 1.25rem; flex-shrink: 0; margin-top: 0.1rem;">
                  ${icon}
                </div>

                <div style="min-width: 0;">
                  <div style="display: flex; align-items: center; gap: 0.45rem; flex-wrap: wrap;">
                    <h4 style="font-size: 0.95rem; font-weight: ${isRead ? '700' : '800'}; color: var(--text-main); margin: 0;">
                      ${n.title}
                    </h4>
                    ${!isRead ? `
                      <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 800; font-size: 0.65rem;">
                        NEW
                      </span>
                    ` : ''}
                  </div>

                  <p style="font-size: 0.8rem; color: var(--text-light); margin: 0.25rem 0 0.45rem; line-height: 1.45;">
                    ${n.message}
                  </p>

                  <div style="display: flex; align-items: center; gap: 0.85rem; font-size: 0.72rem; color: var(--text-light); flex-wrap: wrap;">
                    <span>🕒 ${formatRelativeTime(n.created_at)}</span>
                    <span style="opacity: 0.4;">•</span>
                    <span style="color: #10b981; font-weight: 700; text-decoration: underline;">
                      ${t("notif_view_action")} →
                    </span>
                  </div>
                </div>
              </div>

              <!-- Action Buttons (Mark Read / Delete) -->
              <div class="notif-actions" style="display: flex; align-items: center; gap: 0.4rem; flex-shrink: 0;" onclick="event.stopPropagation();">
                ${!isRead ? `
                  <button class="btn btn-outline btn-sm notif-read-btn" data-id="${n.id}" style="padding: 0.3rem 0.65rem; font-size: 0.72rem; font-weight: 700; border-radius: 0.5rem;" title="${t("notif_btn_mark_read")}">
                    ✓ ${t("notif_btn_mark_read")}
                  </button>
                ` : ''}

                <button class="btn btn-sm notif-delete-btn" data-id="${n.id}" style="padding: 0.3rem 0.55rem; font-size: 0.72rem; border-radius: 0.5rem; background: transparent; border: 1px solid var(--border-subtle); color: var(--text-light);" title="Delete">
                  🗑️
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
        container.innerHTML = `<p style="color: #ef4444; text-align: center; padding: 2rem;">${t("notif_failed_load")}</p>`;
      }
    }
  };

  // Filter Buttons Handler
  document.querySelectorAll(".notif-filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".notif-filter-btn").forEach(b => {
        b.classList.remove("active");
        b.style.fontWeight = "600";
        b.style.color = "var(--text-light)";
        b.style.borderBottom = "none";
      });

      btn.classList.add("active");
      btn.style.fontWeight = "700";
      btn.style.color = "#10b981";
      btn.style.borderBottom = "2.5px solid #10b981";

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
        showAlert(t("notif_marked_all_read_success"));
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
        showAlert(t("notif_cleared_success"));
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
