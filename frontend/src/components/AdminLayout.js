import { getUser, clearAuth, fetchWithAuth } from "../utils/auth.js";

/**
 * Admin Layout Shell Component (Phase 3)
 * Provides sidebar, header, and container for all admin pages.
 */
export function renderAdminLayout(activeTab, contentHtml, pageTitle = "Dashboard") {
  const user = getUser();
  const adminName = user ? user.username || user.full_name : "Admin";

  const navLinks = [
    {
      id: "dashboard",
      label: "Dashboard",
      href: "#/admin/dashboard",
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>`,
    },
    {
      id: "users",
      label: "Users",
      href: "#/admin/users",
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,
    },
    {
      id: "universities",
      label: "Universities",
      href: "#/admin/universities",
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`,
    },
    {
      id: "verification",
      label: "Verification",
      href: "#/admin/verification",
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,
    },
    {
      id: "settings",
      label: "System Settings",
      href: "#/admin/settings",
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>`,
    },
  ];

  return `
    <div class="admin-layout">
      <!-- Admin Sidebar -->
      <aside class="admin-sidebar" id="admin-sidebar">
        <div class="admin-sidebar-header">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <div class="brand-icon" style="width: 34px; height: 34px;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="6" cy="17" r="4"></circle>
                <circle cx="18" cy="17" r="4"></circle>
                <path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path>
              </svg>
            </div>
            <div>
              <div style="font-family: var(--font-heading); font-weight: 800; font-size: 1.15rem; color: #fff;">
                Varsity<span style="color: #2dd4bf;">Chaka</span>
              </div>
              <span class="badge" style="background-color: rgba(13, 148, 136, 0.25); color: #2dd4bf; font-size: 0.72rem; padding: 0.15rem 0.5rem;">
                Admin Portal
              </span>
            </div>
          </div>
        </div>

        <ul class="admin-sidebar-menu">
          ${navLinks
            .map(
              (item) => `
            <li class="admin-nav-item ${activeTab === item.id ? "active" : ""}">
              <a href="${item.href}">
                <span>${item.icon}</span>
                <span>${item.label}</span>
              </a>
            </li>
          `
            )
            .join("")}
        </ul>

        <div class="admin-sidebar-footer">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.75rem;">
            <div style="font-size: 0.85rem; color: #e2e8f0; font-weight: 700;">
              User: <span style="color: #2dd4bf;">${adminName}</span>
            </div>
            <span class="badge badge-accent" style="font-size: 0.7rem; padding: 0.15rem 0.45rem;">Admin</span>
          </div>
          <div style="display: flex; gap: 0.5rem;">
            <a href="#/" class="btn btn-outline btn-sm" style="flex: 1; font-size: 0.75rem; color: #94a3b8; border-color: rgba(255,255,255,0.15); padding: 0.35rem 0.5rem; text-align: center;">
              Public Site
            </a>
            <button id="admin-sidebar-logout-btn" class="btn btn-secondary btn-sm" style="flex: 1; font-size: 0.75rem; padding: 0.35rem 0.5rem;">
              Log Out
            </button>
          </div>
        </div>
      </aside>

      <!-- Main Dashboard Container -->
      <div class="admin-main">
        <!-- Topbar -->
        <header class="admin-topbar">
          <div style="display: flex; align-items: center; gap: 1rem;">
            <button id="admin-sidebar-toggle" class="mobile-toggle" aria-label="Toggle admin navigation" style="display: inline-block;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
            <h2 style="font-size: 1.35rem; margin: 0;">${pageTitle}</h2>
          </div>

          <div style="display: flex; align-items: center; gap: 1rem;">
            <span class="badge badge-live" style="font-size: 0.8rem;">
              <span class="pulse-dot"></span>
              <span>Phase 3 Live</span>
            </span>
            <div style="font-size: 0.88rem; font-weight: 600; color: var(--text-main);">
              ${user ? user.full_name : "Administrator"}
            </div>
          </div>
        </header>

        <!-- Dynamic Content Body -->
        <main class="admin-content-area">
          ${contentHtml}
        </main>
      </div>
    </div>
  `;
}

export function initAdminLayoutEvents() {
  const toggleBtn = document.getElementById("admin-sidebar-toggle");
  const sidebar = document.getElementById("admin-sidebar");
  const logoutBtn = document.getElementById("admin-sidebar-logout-btn");

  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener("click", () => {
      sidebar.classList.toggle("active");
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      try {
        await fetchWithAuth("/api/v1/auth/logout", { method: "POST" });
      } catch (e) {
        // Proceed with client clear
      }
      clearAuth();
      window.location.hash = "#/admin/login";
    });
  }
}
