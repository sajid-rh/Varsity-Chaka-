import { fetchWithAuth, getAppMode, getUser } from "./auth.js";

export function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function formatCompactNotifMessage(rawMsg) {
  if (!rawMsg) return "";
  let text = String(rawMsg).trim();
  // Remove verbose trailing instructions and format cleanly with key details
  text = text
    .replace(/\s*(Get ready|Track real-time movement|Please confirm your trip|Review in My Bookings|Thank you for riding)[^]*$/i, "")
    .replace(/\bgave you a (\S+) rating for ride on\s*/i, "rated $1 • ")
    .replace(/\bconfirmed the ride on corridor\s*/i, "confirmed trip • ")
    .replace(/\brequested to join your ride\s*\(([^)]+)\)\s*(?:at\s+)?/i, "requested seat • $1 · Pickup: ")
    .replace(/\brequested to join your ride\s*/i, "requested seat • ")
    .replace(/\bhas started your trip on corridor\s*/i, "started trip • ")
    .replace(/\bon corridor\s*/gi, "• ")
    .replace(/['"]+/g, "")
    .replace(/\(([^)]+)\)/g, "$1")
    .replace(/\s*\.\s*$/, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  return text;
}

export function sortNotificationsNewest(list) {
  if (!Array.isArray(list)) return [];
  return [...list].sort((a, b) => {
    const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
    const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
    if (timeA && timeB && timeA !== timeB) return timeB - timeA;
    return (Number(b.id) || 0) - (Number(a.id) || 0);
  });
}

export function formatNotifRelativeTime(dateStr) {
  if (!dateStr) return "Just now";
  try {
    const d = new Date(dateStr);
    const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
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
    return "";
  }
}

export function getNotifAccentColor() {
  const user = getUser() || {};
  const isRider = getAppMode() === "rider" || Boolean(user.is_rider);
  return isRider
    ? { accent: "#f97316", soft: "rgba(249, 115, 22, 0.1)", dark: "#ea580c" }
    : { accent: "#0284c7", soft: "rgba(2, 132, 199, 0.1)", dark: "#0369a1" };
}

export function resolveNotifTargetUrl(notif) {
  if (!notif) return "#/notifications";
  const user = getUser() || {};
  const isRider = getAppMode() === "rider" || Boolean(user.is_rider);
  const text = ((notif.title || "") + " " + (notif.message || "")).toLowerCase();
  const type = String(notif.type || "").toLowerCase();

  if (text.includes("rider application") || text.includes("rider verification")) {
    return "#/rider-verification";
  }

  if (notif.link) {
    if (notif.link.includes("motorcycles")) return "#/my-motorcycles";
    if (notif.link.includes("profile")) return "#/profile";
    if (notif.link.includes("rides/")) {
      const m = notif.link.match(/rides\/(\d+)/);
      return m ? `#/rides/${m[1]}` : "#/find-ride";
    }
    if (notif.link.includes("my-rides")) return isRider ? "#/booking-requests" : "#/my-rides";
    return notif.link.startsWith("#") ? notif.link : `#${notif.link}`;
  }

  if (isRider) {
    if (type.includes("request") || text.includes("booking request") || text.includes("ride request")) return "#/booking-requests";
    if (text.includes("payment") || text.includes("cash")) return "#/payment-collected";
    if (text.includes("complet")) return "#/trip-history";
    if (type.includes("motorcycle") || text.includes("bike") || text.includes("license")) return "#/vehicle-documents";
  } else {
    if (text.includes("accept") || text.includes("confirm") || text.includes("approved")) return "#/my-bookings";
    if (text.includes("start") || text.includes("in progress") || text.includes("active")) return "#/my-rides";
    if (text.includes("complet")) return "#/ride-history";
    if (text.includes("payment") || text.includes("paid")) return "#/my-contributions";
  }
  return "#/notifications";
}

export function getNotifCategoryMeta(notif) {
  const type = String(notif?.type || "").toLowerCase();
  const title = String(notif?.title || "").toLowerCase();

  if (title.includes("complete") || title.includes("arrived") || type.includes("completed")) {
    return {
      svg: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16A36A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path></svg>`,
      bg: "rgba(22, 163, 106, 0.1)",
    };
  }
  if (title.includes("started") || title.includes("departed") || type.includes("started")) {
    return {
      svg: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polygon points="10 8 16 12 10 16 10 8"></polygon></svg>`,
      bg: "rgba(2, 132, 199, 0.1)",
    };
  }
  if (type.includes("verification") || title.includes("verification") || title.includes("license") || title.includes("approved")) {
    return {
      svg: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16A36A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="m9 12 2 2 4-4"></path></svg>`,
      bg: "rgba(22, 163, 106, 0.1)",
    };
  }
  if (type.includes("safety") || title.includes("safety") || title.includes("sos") || title.includes("alert")) {
    return {
      svg: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`,
      bg: "rgba(239, 68, 68, 0.1)",
    };
  }
  if (type.includes("payment") || title.includes("payment") || title.includes("fuel") || title.includes("bdt") || title.includes("bkash") || title.includes("cash")) {
    return {
      svg: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"></rect><line x1="2" x2="22" y1="10" y2="10"></line></svg>`,
      bg: "rgba(245, 158, 11, 0.1)",
    };
  }
  if (type.includes("ride") || type.includes("request") || title.includes("ride") || title.includes("request") || title.includes("accept")) {
    return {
      svg: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"></circle><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="15" cy="5" r="1"></circle><path d="M12 17.5V14l-3-3 4-3 2 3h2"></path></svg>`,
      bg: "rgba(2, 132, 199, 0.1)",
    };
  }
  return {
    svg: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>`,
    bg: "rgba(2, 132, 199, 0.1)",
  };
}

const NOTIF_LAST_SEEN_PREFIX = "vc_notif_last_seen_v1_";
let pendingNotifCheckUserKey = null;

function getCurrentNotifUserKey() {
  const user = getUser();
  return user?.id != null ? String(user.id) : "anon";
}

function readNotifLastSeenState() {
  const userKey = getCurrentNotifUserKey();
  try {
    const raw = localStorage.getItem(`${NOTIF_LAST_SEEN_PREFIX}${userKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Counts only unread notifications that arrived after the user last checked notifications.
 */
export function getRecentUnseenNotifCount(sortedNotifs = []) {
  const unread = (sortedNotifs || []).filter((n) => !n.is_read);
  if (unread.length === 0) return 0;

  const userKey = getCurrentNotifUserKey();
  if (pendingNotifCheckUserKey === userKey) {
    return 0;
  }

  const state = readNotifLastSeenState();
  if (!state) {
    return unread.length;
  }

  const lastSeenMaxId = Number(state.maxId) || 0;
  const lastSeenAt = Number(state.checkedAt) || 0;

  return unread.filter((n) => {
    const idNum = Number(n.id);
    if (lastSeenMaxId > 0 && Number.isFinite(idNum) && idNum > 0) {
      return idNum > lastSeenMaxId;
    }
    const createdMs = n.created_at ? new Date(n.created_at).getTime() : 0;
    return createdMs > lastSeenAt;
  }).length;
}

/**
 * Records the watermark where the user last checked notifications and hides count badges.
 */
export function markNotificationsChecked(notifs = null, hasLoaded = true) {
  const userKey = getCurrentNotifUserKey();
  const prev = readNotifLastSeenState();
  let maxId = Number(prev?.maxId) || 0;

  if (hasLoaded && Array.isArray(notifs)) {
    for (const n of notifs) {
      const idNum = Number(n?.id) || 0;
      if (idNum > maxId) maxId = idNum;
    }
    pendingNotifCheckUserKey = null;
  } else {
    pendingNotifCheckUserKey = userKey;
  }

  try {
    localStorage.setItem(
      `${NOTIF_LAST_SEEN_PREFIX}${userKey}`,
      JSON.stringify({ maxId, checkedAt: Date.now() })
    );
  } catch {
    // ignore storage errors
  }

  syncAllNotifCountBadges([]);
}

/**
 * Updates bell & sidebar notification count badges across layouts.
 */
export function syncAllNotifCountBadges(notifs = null) {
  const userKey = getCurrentNotifUserKey();
  if (Array.isArray(notifs) && pendingNotifCheckUserKey === userKey) {
    markNotificationsChecked(notifs, true);
    return;
  }

  const count = Array.isArray(notifs) ? getRecentUnseenNotifCount(notifs) : 0;
  const badgeText = count > 99 ? "99+" : String(count);

  const topbarDot = document.getElementById("user-header-notif-dot");
  if (topbarDot) {
    topbarDot.textContent = badgeText;
    topbarDot.style.display = count > 0 ? "inline-block" : "none";
  }

  const navBadge = document.getElementById("nav-notif-badge");
  if (navBadge) {
    navBadge.style.display = count > 0 ? "block" : "none";
  }

  document.querySelectorAll(".user-sidebar-notif-badge").forEach((el) => {
    el.textContent = badgeText;
    el.style.display = count > 0 ? "inline-block" : "none";
  });
}

let activeToastTimer = null;

/**
 * Compact, smaller floating notification toast (stays 4 seconds) whenever
 * any Passenger or Rider receives a new notification.
 */
export function maybeShowNotifToast(sortedNotifs) {
  if (!Array.isArray(sortedNotifs) || sortedNotifs.length === 0) return;
  if (document.getElementById("ride-arrival-dialog")) return;

  const recentNotif = sortedNotifs.find((n) => !n.is_read) || sortedNotifs[0];
  if (!recentNotif) return;

  const lastShownId = sessionStorage.getItem("vc_popup_shown_notif_id");
  if (String(recentNotif.id) === lastShownId) return;
  sessionStorage.setItem("vc_popup_shown_notif_id", String(recentNotif.id));

  const existing = document.getElementById("dash-recent-notif-popup");
  if (existing) existing.remove();
  if (activeToastTimer) {
    clearTimeout(activeToastTimer);
    activeToastTimer = null;
  }

  if (!document.getElementById("vc-notif-popup-keyframes")) {
    const kf = document.createElement("style");
    kf.id = "vc-notif-popup-keyframes";
    kf.textContent = `
      @keyframes vcNotifSlideIn {
        from { opacity: 0; transform: translateY(-8px) scale(0.97); }
        to   { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes vcNotifFadeOut {
        from { opacity: 1; transform: scale(1); }
        to   { opacity: 0; transform: scale(0.96); }
      }
    `;
    document.head.appendChild(kf);
  }

  const { accent, soft, dark } = getNotifAccentColor();
  const iconMeta = getNotifCategoryMeta(recentNotif);
  const targetHref = resolveNotifTargetUrl(recentNotif);
  const labelText = !recentNotif.is_read ? "New" : "Recent";

  const popup = document.createElement("div");
  popup.id = "dash-recent-notif-popup";
  popup.style.cssText = [
    "position: fixed",
    "top: 72px",
    "right: 18px",
    "z-index: 9999",
    "width: 360px",
    "max-width: calc(100vw - 24px)",
    "background: var(--bg-card, #ffffff)",
    "color: var(--text-main, #0f172a)",
    "border: 1px solid var(--border-subtle, #e2e8f0)",
    "border-radius: 14px",
    "overflow: hidden",
    "box-shadow: 0 14px 34px rgba(15, 23, 42, 0.2)",
    "font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif",
    "animation: vcNotifSlideIn 0.22s ease forwards",
  ].join("; ");

  popup.innerHTML = `
    <div style="height: 3.5px; background: linear-gradient(90deg, ${accent}, ${dark});"></div>
    <div style="padding: 0.9rem 1.05rem; display: flex; gap: 0.78rem; align-items: flex-start;">
      <div style="width: 36px; height: 36px; border-radius: 10px; background: ${iconMeta.bg}; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 1px;">
        ${iconMeta.svg}
      </div>
      <div style="flex: 1; min-width: 0;">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.45rem; margin-bottom: 3px;">
          <span style="font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: ${accent}; background: ${soft}; padding: 2px 8px; border-radius: 999px;">${labelText}</span>
          <button type="button" id="dash-notif-popup-close" aria-label="Close" style="background: none; border: none; color: var(--text-muted, #94a3b8); cursor: pointer; font-size: 17px; line-height: 1; padding: 0;">&times;</button>
        </div>
        <div style="font-size: 14px; font-weight: 700; color: var(--text-main, #0f172a); line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
          ${escapeHtml(recentNotif.title || "Notification")}
        </div>
        <div style="font-size: 12.5px; color: var(--text-muted, #64748b); line-height: 1.4; margin: 4px 0 9px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
          ${escapeHtml(formatCompactNotifMessage(recentNotif.message || ""))}
        </div>
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
          <span style="font-size: 11.5px; color: var(--text-muted, #94a3b8);">${formatNotifRelativeTime(recentNotif.created_at)}</span>
          <a href="${targetHref}" id="dash-notif-popup-view" style="font-size: 12px; font-weight: 700; color: ${accent}; text-decoration: none; padding: 3px 10px; border-radius: 999px; border: 1px solid ${accent};">View &rarr;</a>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(popup);

  const closePopup = () => {
    if (activeToastTimer) {
      clearTimeout(activeToastTimer);
      activeToastTimer = null;
    }
    popup.style.animation = "vcNotifFadeOut 0.2s ease forwards";
    setTimeout(() => popup.remove(), 200);
  };

  document.getElementById("dash-notif-popup-close")?.addEventListener("click", closePopup);
  document.getElementById("dash-notif-popup-view")?.addEventListener("click", closePopup);
  activeToastTimer = setTimeout(closePopup, 4000);
}

/**
 * Renders the 3 most recent notifications inside a compact floating bell popover
 * with a "View all notifications" footer button.
 */
export function renderBellPopoverList(popoverEl, sortedNotifs, onAfterItemClick) {
  if (!popoverEl) return;
  const { accent, soft } = getNotifAccentColor();
  const top3 = (sortedNotifs || []).slice(0, 3);
  const unreadCount = (sortedNotifs || []).filter((n) => !n.is_read).length;

  const listHtml =
    top3.length === 0
      ? `<div style="padding: 1.35rem 1rem; text-align: center; font-size: 12px; color: var(--text-muted);">No recent notifications yet.</div>`
      : top3
          .map((n) => {
            const meta = getNotifCategoryMeta(n);
            const target = resolveNotifTargetUrl(n);
            const unread = !n.is_read;
            const compactDetail = formatCompactNotifMessage(n.message || "");
            return `
              <button type="button" class="vc-bell-notif-item" data-id="${n.id}" data-link="${escapeHtml(target)}" title="${escapeHtml(n.message || "")}" style="width: 100%; display: flex; align-items: flex-start; gap: 11px; padding: 0.75rem 1rem; border: none; border-bottom: 1px solid var(--border-subtle); background: ${unread ? soft : "transparent"}; text-align: left; cursor: pointer; transition: background 0.15s ease;">
                <div style="width: 32px; height: 32px; border-radius: 9px; background: ${meta.bg}; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 1px;">
                  ${meta.svg}
                </div>
                <div style="flex: 1; min-width: 0;">
                  <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px;">
                    <span style="font-size: 13px; font-weight: ${unread ? "700" : "600"}; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                      ${escapeHtml(n.title || "Notification")}
                    </span>
                    ${unread ? `<span style="width: 6px; height: 6px; border-radius: 50%; background: ${accent}; flex-shrink: 0;"></span>` : ""}
                  </div>
                  <div style="font-size: 11.5px; color: var(--text-muted); line-height: 1.35; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                    ${escapeHtml(compactDetail)}
                  </div>
                  <div style="font-size: 10.5px; color: var(--text-muted); margin-top: 3px; opacity: 0.85;">
                    ${formatNotifRelativeTime(n.created_at)}
                  </div>
                </div>
              </button>
            `;
          })
          .join("");

  popoverEl.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.72rem 1rem; border-bottom: 1px solid var(--border-subtle); background: var(--bg-card);">
      <span style="font-size: 13px; font-weight: 700; color: var(--text-main);">Recent Notifications</span>
      ${unreadCount > 0 ? `<span style="font-size: 11px; font-weight: 700; color: ${accent}; background: ${soft}; padding: 2px 8px; border-radius: 999px;">${unreadCount} unread</span>` : ""}
    </div>
    <div style="max-height: 320px; overflow-y: auto;">
      ${listHtml}
    </div>
    <a href="#/notifications" class="vc-bell-view-all-link" style="display: flex; align-items: center; justify-content: center; gap: 5px; padding: 0.72rem 1rem; font-size: 12.5px; font-weight: 700; color: ${accent}; text-decoration: none; background: var(--bg-subtle, #f8fafc); border-top: 1px solid var(--border-subtle);">
      <span>View all notifications</span>
      <span>&rarr;</span>
    </a>
  `;

  popoverEl.querySelectorAll(".vc-bell-notif-item").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-id");
      const link = btn.getAttribute("data-link") || "#/notifications";
      const match = (sortedNotifs || []).find((x) => String(x.id) === String(id));
      if (match && !match.is_read) {
        match.is_read = true;
        fetchWithAuth(`/api/v1/notifications/${id}/read`, { method: "POST" }).catch(() => {});
      }
      popoverEl.style.display = "none";
      if (onAfterItemClick) onAfterItemClick(sortedNotifs);
      window.location.hash = link;
    });
  });

  popoverEl.querySelector(".vc-bell-view-all-link")?.addEventListener("click", () => {
    popoverEl.style.display = "none";
  });
}
