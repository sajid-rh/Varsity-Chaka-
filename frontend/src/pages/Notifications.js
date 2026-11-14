import { getUser, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";

/**
 * Phase 4: User Notifications System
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
    <div class="notifications-page" style="padding: 3rem 0 5rem;">
      <div class="container" style="max-width: 820px;">
        
        <!-- Header -->
        <div class="card" style="padding: 2.25rem; margin-bottom: 2rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge badge-primary">🔔 ${t("notif_badge_inbox")}</span>
              <span class="badge badge-live">Real-Time Alerts</span>
            </div>
            <h1 style="font-size: 1.85rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("notif_page_title")}
            </h1>
            <p style="color: var(--text-light); font-size: 0.92rem; margin: 0;">
              ${t("notif_page_desc")}
            </p>
          </div>

          <button id="notif-mark-all-btn" class="btn btn-outline btn-sm">
            ${t("notif_btn_mark_all_read")}
          </button>
        </div>

        <!-- Feed List -->
        <div id="notifications-list-container">
          <div style="text-align: center; padding: 3rem; color: var(--text-light);">
            <div class="spinner" style="margin: 0 auto 1rem;"></div>
            <p>${t("notif_loading")}</p>
          </div>
        </div>

      </div>
    </div>
  `;
}

export function initNotificationsEvents() {
  if (!isAuthenticated()) return;

  const container = document.getElementById("notifications-list-container");
  const markAllBtn = document.getElementById("notif-mark-all-btn");

  const loadNotifications = async () => {
    if (!container) return;

    try {
      const res = await fetchWithAuth("/api/v1/notifications");
      const notifs = await res.json();

      if (!notifs || notifs.length === 0) {
        container.innerHTML = `
          <div class="card" style="padding: 3.5rem 1.5rem; text-align: center;">
            <div style="font-size: 3rem; margin-bottom: 1rem;">🔔</div>
            <h3 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 0.5rem;">${t("notif_empty_title")}</h3>
            <p style="color: var(--text-light); max-width: 400px; margin: 0 auto;">${t("notif_empty_desc")}</p>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 1rem;">
          ${notifs.map(n => {
            const icon = n.type === 'request' ? '👥' : n.type === 'verification' ? '🛡️' : '🔔';
            return `
              <div class="card notif-card" style="padding: 1.25rem 1.5rem; border: 1px solid ${n.is_read ? 'var(--border-subtle)' : 'var(--primary)'}; background: ${n.is_read ? 'var(--card-bg)' : 'rgba(22, 163, 74, 0.04)'}; display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; position: relative;">
                ${!n.is_read ? `<div style="position: absolute; top: 12px; left: 12px; width: 8px; height: 8px; border-radius: 50%; background: var(--primary);"></div>` : ''}
                
                <div style="display: flex; gap: 1rem; align-items: flex-start; padding-left: ${!n.is_read ? '0.75rem' : '0'};">
                  <div style="font-size: 1.5rem; margin-top: 0.1rem;">${icon}</div>
                  <div>
                    <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-main); margin: 0 0 0.25rem;">
                      ${n.title}
                    </h3>
                    <p style="font-size: 0.88rem; color: var(--text-light); margin: 0 0 0.5rem; line-height: 1.5;">
                      ${n.message}
                    </p>
                    <div style="display: flex; align-items: center; gap: 1rem; font-size: 0.78rem; color: var(--text-light);">
                      <span>${new Date(n.created_at).toLocaleDateString()} ${new Date(n.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      ${n.link ? `<a href="${n.link}" style="color: var(--primary); font-weight: 600; text-decoration: none;">View details &rarr;</a>` : ''}
                    </div>
                  </div>
                </div>

                ${
                  !n.is_read
                    ? `<button class="btn btn-sm btn-outline mark-read-btn" data-id="${n.id}" style="padding: 0.35rem 0.65rem; font-size: 0.75rem; white-space: nowrap;">✓ ${t("notif_btn_mark_read")}</button>`
                    : ''
                }
              </div>
            `;
          }).join("")}
        </div>
      `;

      // Mark single read
      container.querySelectorAll(".mark-read-btn").forEach(btn => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-id");
          try {
            await fetchWithAuth(`/api/v1/notifications/${id}/read`, { method: "POST" });
            loadNotifications();
          } catch (e) {
            console.error(e);
          }
        });
      });

    } catch (err) {
      container.innerHTML = `<p style="color: var(--danger); text-align: center;">${t("notif_failed_load")}</p>`;
    }
  };

  markAllBtn?.addEventListener("click", async () => {
    try {
      await fetchWithAuth("/api/v1/notifications/read-all", { method: "POST" });
      loadNotifications();
    } catch (e) {
      console.error(e);
    }
  });

  loadNotifications();
}

