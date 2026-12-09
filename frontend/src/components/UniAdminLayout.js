import { getUser, clearAuth, fetchWithAuth } from "../utils/auth.js";
import { getTheme, toggleTheme } from "../utils/theme.js";
import { showAdminToast } from "../utils/adminToast.js";
import { t, getLang, setLang } from "../utils/i18n.js";
import { getBrandLogoUrl, getBrandName, getBrandMarkUrl } from "../utils/branding.js";

/**
 * University Admin Layout Shell Component
 * 100% Identical Visual Style and Shared Design System with Super Admin.
 * Displays University Tenant Branding, Scoped Navigation, and Responsive Architecture.
 */
export function renderUniAdminLayout(activeTab, contentHtml, pageTitle = "University Command Center") {
  const user = getUser() || {};
  const currentLang = getLang();
  const adminName = user.full_name || user.username || "University Administrator";
  const uniName = user.university_name || (user.university && user.university.name) || "Daffodil International University";
  const uniSlug = user.university_slug || (user.university && user.university.slug) || "DIU";
  const adminInitials = (adminName || "Admin").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
  const currentTheme = (typeof getTheme === "function") ? getTheme() : "light";
  const isCollapsed = (typeof localStorage !== "undefined") && localStorage.getItem("varsity_admin_sidebar_collapsed") === "true";

  const navSections = [
    {
      sectionTitle: "Campus Operations",
      groups: [
        {
          id: "uni-dashboard",
          label: "Dashboard",
          href: "#/uni-admin/dashboard",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>`,
          items: [],
        },
        {
          id: "uni-verification",
          label: "Verification Center",
          href: "#/uni-admin/verification",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><polyline points="9 12 11 14 15 10"></polyline></svg>`,
          items: [],
        },
        {
          id: "uni-users",
          label: "Campus Users",
          href: "#/uni-admin/users",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,
          items: [],
        },
        {
          id: "uni-rides",
          label: "Campus Rides",
          href: "#/uni-admin/rides",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
          items: [],
        },
      ],
    },
    {
      sectionTitle: "Trust & Governance",
      groups: [
        {
          id: "uni-safety",
          label: "Campus Safety",
          href: "#/uni-admin/safety",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
          items: [],
        },
        {
          id: "uni-finance",
          label: "Payments & Billing",
          href: "#/uni-admin/finance",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>`,
          items: [],
        },
        {
          id: "uni-reports",
          label: "Reports & Analytics",
          href: "#/uni-admin/reports",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>`,
          items: [],
        },
      ],
    },
  ];

  const currentHash = (typeof window !== "undefined" && window.location && window.location.hash)
    ? window.location.hash.toLowerCase().split("?")[0]
    : "";

  return `
    <div class="user-layout-shell admin-layout ${isCollapsed ? 'sidebar-collapsed' : ''}" id="admin-layout">
      <!-- Uni Admin Sidebar -->
      <aside class="user-sidebar admin-sidebar ${isCollapsed ? 'collapsed' : ''}" id="admin-sidebar" aria-label="University Admin Navigation">
        <div class="user-sidebar-header admin-sidebar-header">
          <div class="admin-sidebar-brand-wrap" style="display: flex; align-items: center; gap: 0.75rem;">
            <div class="brand-icon" style="width: 38px; height: 38px; flex-shrink: 0; background: var(--bg-card); border: 1.5px solid var(--border-color); padding: 4px; border-radius: 9px; display: flex; align-items: center; justify-content: center; box-shadow: 0 1px 4px rgba(0,0,0,0.06);" title="${getBrandName()}">
              <img
                src="${getBrandMarkUrl()}"
                alt="${getBrandName()}"
                class="brand-dynamic-logo-img uni-admin-brand-logo-img"
                data-brand-logo-img="true"
                style="max-height: 100%; max-width: 100%; width: auto; height: auto; object-fit: contain;"
                onerror="this.src='/images/varsity-chaka-mark.svg'"
              />
            </div>
            <div class="user-sidebar-brand-text admin-sidebar-brand-text" style="min-width: 0;">
              <div class="user-brand-name admin-brand-name" style="font-family: var(--font-heading); font-weight: 800; font-size: 1.05rem; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; letter-spacing: -0.02em;" title="${uniName}">
                ${uniSlug.toUpperCase()} <span style="color: var(--primary);">Admin</span>
              </div>
              <span class="badge" style="background-color: rgba(56, 182, 255, 0.12); color: var(--primary); font-size: 0.68rem; padding: 0.1rem 0.45rem; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 135px; border-radius: var(--radius-sm); letter-spacing: 0.04em; text-transform: uppercase;" title="${uniName}">
                ${uniSlug.toUpperCase()} Campus Hub
              </span>
            </div>
          </div>
        </div>

        <!-- Sidebar Navigation (Unified Clean List) -->
        <nav class="admin-sidebar-nav" id="admin-sidebar-nav" aria-label="University Admin Navigation">
          <div style="display: flex; flex-direction: column; gap: 0.28rem;">
            ${navSections
              .flatMap((section) => section.groups)
              .map((group) => {
                const groupLabel = group.label;
                const isSingleActive = activeTab === group.id ||
                  (group.id === "uni-dashboard" && (activeTab === "uni-dashboard" || activeTab === "dashboard" || currentHash === "#/uni-admin" || currentHash === "#/uni-admin/dashboard")) ||
                  (group.id === "uni-verification" && (typeof activeTab === "string" && activeTab.startsWith("verif") || currentHash.startsWith("#/uni-admin/verification"))) ||
                  (group.id === "uni-users" && (activeTab === "uni-users" || currentHash.startsWith("#/uni-admin/users") || currentHash.startsWith("#/uni-admin/students") || currentHash.startsWith("#/uni-admin/riders") || currentHash.startsWith("#/uni-admin/passengers"))) ||
                  (group.id === "uni-rides" && (activeTab === "uni-rides" || currentHash.startsWith("#/uni-admin/rides") || currentHash.startsWith("#/uni-admin/matching"))) ||
                  (group.id === "uni-safety" && (activeTab === "uni-safety" || currentHash.startsWith("#/uni-admin/safety"))) ||
                  (group.id === "uni-finance" && (activeTab === "uni-finance" || currentHash.startsWith("#/uni-admin/finance"))) ||
                  (group.id === "uni-reports" && (activeTab === "uni-reports" || currentHash.startsWith("#/uni-admin/reports") || currentHash.startsWith("#/uni-admin/analytics"))) ||
                  (group.id === "uni-settings" && (activeTab === "uni-settings" || currentHash.startsWith("#/uni-admin/settings") || currentHash.startsWith("#/uni-admin/campus"))) ||
                  (group.href && currentHash === group.href.toLowerCase());
                return `
                  <div class="admin-nav-item ${isSingleActive ? "active" : ""}">
                    <a href="${group.href}" title="${groupLabel}" data-tooltip="${groupLabel}">
                      <span class="nav-icon">${group.icon}</span>
                      <span class="nav-label">${groupLabel}</span>
                    </a>
                  </div>
                `;
              })
              .join("")}
          </div>
        </nav>

        <!-- Single Log Out Footer -->
        <div class="admin-sidebar-footer">
          <div class="admin-sidebar-footer-full" style="display: flex; width: 100%;">
            <button id="uni-sidebar-logout-btn" class="sidebar-footer-logout-btn admin-sidebar-logout-btn" style="width: 100%; justify-content: center;" title="Log Out">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              <span>Log Out</span>
            </button>
          </div>

          <div class="admin-sidebar-footer-mini">
            <button id="uni-sidebar-mini-logout-btn" class="sidebar-mini-logout-btn admin-sidebar-logout-btn" title="Log Out" aria-label="Log Out">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline></svg>
            </button>
          </div>
        </div>
      </aside>

      <!-- Backdrop for mobile drawer -->
      <div class="admin-sidebar-backdrop" id="admin-sidebar-backdrop"></div>

      <!-- Main Container -->
      <div class="user-main-wrapper admin-main">
        <!-- University Admin Topbar -->
        <header class="user-top-header admin-topbar" style="height: 64px;">
          <div class="user-top-header-left admin-topbar-left" style="display: flex; align-items: center; gap: 0.85rem; min-width: 0;">
            <button id="admin-sidebar-toggle" class="user-sidebar-toggle mobile-toggle" aria-label="Toggle navigation" style="display: inline-flex; align-items: center; justify-content: center; background: none; border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); padding: 0.4rem; cursor: pointer; color: var(--text-main);">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
          </div>

          <div class="user-top-header-right admin-topbar-right" style="display: flex; align-items: center; gap: 0.65rem;">
            <!-- Direct Inline Search Bar & Dropdown (Matches Super Admin) -->
            <div class="admin-header-dropdown-wrap" id="uni-search-wrap" style="position: relative;">
              <div style="display: flex; align-items: center; gap: 0.5rem; padding: 0.36rem 0.75rem; width: 250px; border: 1px solid var(--border-subtle); background: var(--bg-card); border-radius: var(--radius-md); box-shadow: var(--shadow-xs);">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--text-muted); flex-shrink: 0;">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <input type="text" id="uni-search-input" placeholder="Search anything..." style="flex: 1; min-width: 0; border: none; background: transparent; font-size: 0.82rem; font-weight: 500; color: var(--text-main); outline: none; font-family: inherit;" autocomplete="off" />
                <button type="button" id="uni-search-clear-btn" title="Clear search" style="display: none; border: none; background: transparent; color: var(--text-muted); font-size: 0.82rem; line-height: 1; padding: 0.1rem 0.25rem; cursor: pointer;">✕</button>
              </div>
              <div id="uni-search-dropdown" style="display: none; position: absolute; right: 0; top: calc(100% + 8px); width: 360px; max-width: calc(100vw - 2rem); background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); box-shadow: var(--shadow-xl); z-index: 1200; overflow: hidden; flex-direction: column;">
                <div id="uni-search-results" style="padding: 0.6rem 0.75rem; max-height: 340px; overflow-y: auto; display: flex; flex-direction: column; gap: 0.35rem;"></div>
              </div>
            </div>

            <!-- Notifications Bell & Dropdown (Matches Super Admin) -->
            <div class="admin-header-dropdown-wrap" id="uni-notifications-wrap" style="position: relative;">
              <button id="uni-notifications-btn" class="admin-topbar-icon-btn" title="Campus Notifications" aria-label="Notifications" style="display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; border: 1px solid var(--border-subtle); background: var(--bg-card); border-radius: var(--radius-md); color: var(--text-main); cursor: pointer; position: relative; transition: all var(--transition-fast);">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                </svg>
                <span id="uni-notif-badge" style="position: absolute; top: -3px; right: -3px; background: #e11d48; color: #fff; font-size: 0.65rem; font-weight: 800; border-radius: 9999px; min-width: 17px; height: 17px; display: none; align-items: center; justify-content: center; padding: 0 4px; border: 2px solid var(--bg-card);">0</span>
              </button>
              <div class="admin-dropdown-menu" id="uni-notifications-menu" style="display: none; position: absolute; right: 0; top: calc(100% + 8px); width: 340px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); box-shadow: var(--shadow-xl); padding: 0; z-index: 500; overflow: hidden;">
                <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.85rem 1rem; border-bottom: 1px solid var(--border-subtle); background: var(--bg-subtle);">
                  <div style="font-weight: 800; color: var(--text-main); font-size: 0.92rem;">Campus Notifications</div>
                  <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <span id="uni-notif-status-badge" class="badge" style="background: rgba(56, 182, 255, 0.15); color: #38b6ff; font-size: 0.7rem; font-weight: 700; padding: 0.15rem 0.45rem;">0 Unread</span>
                    <button id="uni-mark-all-read-btn" title="Mark all notifications as read" style="background: none; border: none; font-size: 0.72rem; color: var(--primary); font-weight: 700; cursor: pointer; padding: 0.1rem 0.3rem;">Mark read</button>
                  </div>
                </div>
                <div id="uni-notifications-list" style="max-height: 330px; overflow-y: auto;">
                  <div style="padding: 1.5rem; text-align: center; color: var(--text-muted); font-size: 0.8rem;">Loading campus notifications...</div>
                </div>
                <div style="padding: 0.65rem 1rem; text-align: center; border-top: 1px solid var(--border-subtle); background: var(--bg-subtle);">
                  <a href="#/uni-admin/safety" style="font-size: 0.78rem; font-weight: 700; color: var(--primary); text-decoration: none;">Open Campus Safety →</a>
                </div>
              </div>
            </div>

            <!-- Uni Admin Avatar & Dropdown -->
            <div class="admin-header-dropdown-wrap" id="uni-profile-wrap" style="position: relative;">
              <button id="uni-profile-btn" class="admin-topbar-avatar-btn global-user-avatar-img" aria-haspopup="true" aria-expanded="false" title="Account Menu" style="width: 36px; height: 36px; border-radius: 50%; padding: 0; border: 2px solid var(--border-subtle); background: linear-gradient(135deg, #0284c7, #38b6ff); color: #fff; font-weight: 800; font-size: 0.82rem; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: var(--shadow-sm); flex-shrink: 0; overflow: hidden;">
                ${user.profile_photo ? `<img src="${user.profile_photo}" alt="${adminName}" style="width: 100%; height: 100%; object-fit: cover;">` : adminInitials}
              </button>
              <div class="admin-dropdown-menu" id="uni-profile-menu" style="display: none; position: absolute; right: 0; top: calc(100% + 8px); width: 250px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); box-shadow: var(--shadow-xl); padding: 0.5rem; z-index: 500;">
                <div style="padding: 0.6rem 0.75rem; border-bottom: 1px solid var(--border-subtle); margin-bottom: 0.35rem;">
                  <div style="font-weight: 800; color: var(--text-main); font-size: 0.9rem;">${adminName}</div>
                  <div style="font-size: 0.75rem; color: var(--text-muted);">${user.email || 'uniadmin@institution.edu.bd'}</div>
                  <span class="badge" style="background: rgba(56, 182, 255, 0.15); color: #38b6ff; font-size: 0.68rem; margin-top: 0.35rem; display: inline-block;">
                    ${uniSlug.toUpperCase()} Campus Administrator
                  </span>
                </div>
                <a href="#/uni-admin/account/profile" class="admin-dropdown-item" style="display: flex; align-items: center; gap: 0.6rem; padding: 0.5rem 0.65rem; border-radius: var(--radius-md); text-decoration: none; color: var(--text-main); font-size: 0.82rem;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                  <span>My Profile</span>
                </a>
                <a href="#/uni-admin/settings" class="admin-dropdown-item" style="display: flex; align-items: center; gap: 0.6rem; padding: 0.5rem 0.65rem; border-radius: var(--radius-md); text-decoration: none; color: var(--text-main); font-size: 0.82rem;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                  <span>University Settings</span>
                </a>
                <div style="height: 1px; background: var(--border-subtle); margin: 0.35rem 0;"></div>
                <button id="uni-topbar-logout-btn" class="admin-dropdown-item danger" style="width: 100%; border: none; background: transparent; cursor: pointer; text-align: left; display: flex; align-items: center; gap: 0.6rem; padding: 0.5rem 0.65rem; border-radius: var(--radius-md); color: #ef4444; font-size: 0.82rem; font-weight: 600;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        <!-- Dynamic Content Body -->
        <main class="user-content-area admin-content-area" id="admin-content-area">
          <div class="admin-main-container" style="max-width: 1200px; margin: 0 auto; width: 100%;">
            ${contentHtml}
          </div>
        </main>
      </div>
    </div>
      </div>
    </div>
  `;
}

export function initUniAdminLayoutEvents() {
  const toggleBtn = document.getElementById("admin-sidebar-toggle");
  const sidebar = document.getElementById("admin-sidebar");
  const adminLayout = document.querySelector(".admin-layout");
  const logoutBtn = document.getElementById("uni-sidebar-logout-btn");
  const miniLogoutBtn = document.getElementById("uni-sidebar-mini-logout-btn");
  const topbarLogoutBtn = document.getElementById("uni-topbar-logout-btn");
  const backdrop = document.getElementById("admin-sidebar-backdrop");
  const themeToggle = document.getElementById("uni-theme-toggle-btn");
  const profileBtn = document.getElementById("uni-profile-btn");
  const profileMenu = document.getElementById("uni-profile-menu");

  // Restore saved desktop sidebar collapse state
  const savedCollapsed = localStorage.getItem("varsity_admin_sidebar_collapsed");
  if (savedCollapsed === "true" && window.innerWidth > 768 && sidebar && adminLayout) {
    sidebar.classList.add("collapsed");
    adminLayout.classList.add("sidebar-collapsed");
  }

  // Sidebar toggle
  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const layout = document.getElementById("admin-layout") || document.querySelector(".admin-layout");
      const isMobile = window.innerWidth <= 768;

      if (isMobile) {
        sidebar.classList.toggle("active");
        if (backdrop) backdrop.classList.toggle("active", sidebar.classList.contains("active"));
      } else {
        const isCurrentlyCollapsed = sidebar.classList.contains("collapsed") || (layout && layout.classList.contains("sidebar-collapsed"));
        if (!isCurrentlyCollapsed) {
          document.querySelectorAll(".admin-nav-group.expanded").forEach((group) => {
            group.classList.remove("expanded");
            const headerBtn = group.querySelector(".admin-nav-group-header");
            if (headerBtn) headerBtn.setAttribute("aria-expanded", "false");
          });
          if (layout) layout.classList.add("sidebar-collapsed");
          sidebar.classList.add("collapsed");
          localStorage.setItem("varsity_admin_sidebar_collapsed", "true");
        } else {
          if (layout) layout.classList.remove("sidebar-collapsed");
          sidebar.classList.remove("collapsed");
          localStorage.setItem("varsity_admin_sidebar_collapsed", "false");
        }
      }
    });
  }

  if (backdrop && sidebar) {
    backdrop.addEventListener("click", () => {
      sidebar.classList.remove("active");
      backdrop.classList.remove("active");
    });
  }

  // Accordion sub-menus
  document.querySelectorAll(".admin-nav-group-header").forEach((headerBtn) => {
    headerBtn.addEventListener("click", (e) => {
      e.preventDefault();
      const group = headerBtn.closest(".admin-nav-group");
      if (!group) return;

      const isExpanded = group.classList.contains("expanded");
      document.querySelectorAll(".admin-nav-group.expanded").forEach((other) => {
        if (other !== group) {
          other.classList.remove("expanded");
          const otherBtn = other.querySelector(".admin-nav-group-header");
          if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
        }
      });

      if (isExpanded) {
        group.classList.remove("expanded");
        headerBtn.setAttribute("aria-expanded", "false");
      } else {
        group.classList.add("expanded");
        headerBtn.setAttribute("aria-expanded", "true");
      }
    });
  });

  // Notifications Bell & Profile Menu
  const notifBtn = document.getElementById("uni-notifications-btn");
  const notifMenu = document.getElementById("uni-notifications-menu");

  if (notifBtn && notifMenu) {
    notifBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (profileMenu) profileMenu.style.display = "none";
      const isOpen = notifMenu.style.display === "block";
      notifMenu.style.display = isOpen ? "none" : "block";
    });
    notifMenu.addEventListener("click", (e) => {
      if (e.target.closest("a")) notifMenu.style.display = "none";
    });
  }

  if (profileBtn && profileMenu) {
    profileBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (notifMenu) notifMenu.style.display = "none";
      const isOpen = profileMenu.style.display === "block";
      profileMenu.style.display = isOpen ? "none" : "block";
    });
  }

  document.addEventListener("click", (e) => {
    if (profileMenu) profileMenu.style.display = "none";
    if (notifMenu) notifMenu.style.display = "none";
    const sWrap = document.getElementById("uni-search-wrap");
    const sDrop = document.getElementById("uni-search-dropdown");
    if (sWrap && sDrop && !sWrap.contains(e.target)) {
      sDrop.style.display = "none";
    }
  });

  // Direct Inline Search Controller
  const uniSearchInput = document.getElementById("uni-search-input");
  const uniSearchClear = document.getElementById("uni-search-clear-btn");
  const uniSearchDrop = document.getElementById("uni-search-dropdown");
  const uniSearchResults = document.getElementById("uni-search-results");
  let uniSearchTimer = null;

  const uniNavLinks = [
    { title: "Dashboard", url: "#/uni-admin/dashboard", badge: "Page" },
    { title: "Verification Center", url: "#/uni-admin/verification", badge: "Page" },
    { title: "Campus Users", url: "#/uni-admin/users", badge: "Page" },
    { title: "Campus Rides", url: "#/uni-admin/rides", badge: "Page" },
    { title: "Campus Safety", url: "#/uni-admin/safety", badge: "Page" },
    { title: "Payments & Billing", url: "#/uni-admin/finance", badge: "Page" },
    { title: "Reports & Analytics", url: "#/uni-admin/reports", badge: "Page" },
    { title: "University Settings", url: "#/uni-admin/settings", badge: "Page" },
  ];

  if (uniSearchClear && uniSearchInput && uniSearchDrop) {
    uniSearchClear.addEventListener("click", () => {
      uniSearchInput.value = "";
      uniSearchClear.style.display = "none";
      uniSearchDrop.style.display = "none";
      uniSearchInput.focus();
    });
  }

  if (uniSearchInput && uniSearchDrop && uniSearchResults) {
    uniSearchInput.addEventListener("focus", () => {
      if (uniSearchInput.value.trim()) uniSearchDrop.style.display = "flex";
    });
    uniSearchInput.addEventListener("input", () => {
      const q = uniSearchInput.value.trim();
      if (uniSearchClear) uniSearchClear.style.display = q ? "inline-flex" : "none";
      if (!q) {
        uniSearchDrop.style.display = "none";
        uniSearchResults.innerHTML = "";
        return;
      }
      uniSearchDrop.style.display = "flex";
      clearTimeout(uniSearchTimer);
      uniSearchTimer = setTimeout(async () => {
        const ql = q.toLowerCase();
        const pageHits = uniNavLinks
          .filter((p) => p.title.toLowerCase().includes(ql))
          .map((p) => ({ title: p.title, sub: "Navigation", url: p.url, badge: p.badge }));

        let userHits = [];
        try {
          const resp = await fetchWithAuth(`/api/v1/uni-admin/users?search=${encodeURIComponent(q)}&limit=6`);
          if (resp.ok) {
            const users = await resp.json();
            userHits = (Array.isArray(users) ? users : []).map((u) => ({
              title: u.full_name || u.username || u.email,
              sub: `${u.email || ""} • ${u.role || "student"}`,
              url: "#/uni-admin/users",
              badge: "User",
            }));
          }
        } catch {}

        const allHits = [...pageHits, ...userHits];
        if (allHits.length === 0) {
          uniSearchResults.innerHTML = `<div style="padding: 1rem; text-align: center; color: var(--text-muted); font-size: 0.78rem;">No results found for "<strong>${q}</strong>".</div>`;
          return;
        }
        uniSearchResults.innerHTML = allHits.map((item) => `
          <a href="${item.url}" style="display: flex; align-items: center; justify-content: space-between; padding: 0.55rem 0.7rem; border-radius: var(--radius-md); text-decoration: none; color: var(--text-main); border: 1px solid var(--border-subtle); background: var(--bg-card);">
            <div style="min-width: 0;">
              <div style="font-size: 0.82rem; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${item.title}</div>
              <div style="font-size: 0.7rem; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${item.sub}</div>
            </div>
            <span class="badge" style="background: rgba(56, 182, 255, 0.12); color: #0284c7; font-size: 0.68rem; font-weight: 700;">${item.badge}</span>
          </a>
        `).join("");
        uniSearchResults.querySelectorAll("a").forEach((a) => {
          a.addEventListener("click", () => { uniSearchDrop.style.display = "none"; });
        });
      }, 220);
    });
  }

  async function loadUniNotifications() {
    const listEl = document.getElementById("uni-notifications-list");
    const badge = document.getElementById("uni-notif-badge");
    const statusBadge = document.getElementById("uni-notif-status-badge");
    const markReadBtn = document.getElementById("uni-mark-all-read-btn");
    if (!listEl) return;

    try {
      const [resp, dbNotifRes] = await Promise.all([
        fetchWithAuth("/api/v1/uni-admin/dashboard"),
        fetchWithAuth("/api/v1/notifications?limit=25").then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);
      const dash = resp.ok ? await resp.json() : {};
      const alerts = [];

      const rawDbNotifs = Array.isArray(dbNotifRes) ? dbNotifRes : (dbNotifRes?.notifications || []);
      if (rawDbNotifs.length) {
        rawDbNotifs.forEach((n) => {
          alerts.push({
            _dbId: n.id,
            _dbRead: Boolean(n.is_read),
            key: `db-${n.id}`,
            title: n.title || "Campus Notification",
            desc: n.message || "",
            href: n.link || "#/uni-admin/verification",
            color: n.type === "verification" ? "#d97706" : "#0284c7",
            bg: n.type === "verification" ? "rgba(245, 158, 11, 0.06)" : "rgba(56, 182, 255, 0.06)",
          });
        });
      }

      const kpiPending = dash?.kpi_cards?.pending_verifications ?? dash.pending_verifications ?? 0;
      const kpiSafety = dash?.kpi_cards?.safety_incidents ?? dash.safety_incidents ?? 0;

      if (kpiPending > 0) {
        alerts.push({
          key: `verif-${kpiPending}`,
          title: `${kpiPending} Pending Verification(s)`,
          desc: "Students or riders awaiting campus ID & license approval.",
          href: "#/uni-admin/verification",
          color: "#d97706",
          bg: "rgba(245, 158, 11, 0.06)",
        });
      }
      if (kpiSafety > 0) {
        alerts.push({
          key: `safety-${kpiSafety}`,
          title: `${kpiSafety} Campus Safety Alert(s)`,
          desc: "Open safety incidents require campus admin review.",
          href: "#/uni-admin/safety",
          color: "#ef4444",
          bg: "rgba(239, 68, 68, 0.06)",
        });
      }

      const readKeys = (() => {
        try { return JSON.parse(localStorage.getItem("varsity_uni_read_alerts") || "[]"); } catch { return []; }
      })();

      if (alerts.length === 0) {
        if (badge) badge.style.display = "none";
        if (statusBadge) statusBadge.textContent = "0 Unread";
        listEl.innerHTML = `
          <div style="padding: 1.5rem; text-align: center; color: var(--text-muted); font-size: 0.8rem;">
            <div style="display: flex; justify-content: center; margin-bottom: 0.35rem;"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16A36A" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg></div>
            All campus operations normal. Zero active alerts.
          </div>
        `;
        return;
      }

      const isAlertRead = (a) => (a._dbId ? a._dbRead || readKeys.includes(a.key) : readKeys.includes(a.key));
      const unread = alerts.filter((a) => !isAlertRead(a)).length;
      if (badge) {
        badge.style.display = unread > 0 ? "inline-flex" : "none";
        badge.textContent = unread;
      }
      if (statusBadge) statusBadge.textContent = `${unread} Unread`;

      listEl.innerHTML = alerts.map((a) => {
        const isRead = isAlertRead(a);
        return `
          <div class="uni-notif-item" data-db-id="${a._dbId || ""}" style="padding: 0.75rem 1rem; border-bottom: 1px solid var(--border-subtle); background: ${isRead ? "transparent" : a.bg}; border-left: 3px solid ${isRead ? "var(--border-subtle)" : a.color};">
            <div style="font-weight: 700; font-size: 0.82rem; color: var(--text-main);">${a.title}</div>
            <div style="font-size: 0.74rem; color: var(--text-muted); margin-top: 0.15rem;">${a.desc}</div>
            <a href="${a.href}" class="uni-notif-link" data-db-id="${a._dbId || ""}" style="display: inline-block; margin-top: 0.35rem; font-size: 0.72rem; font-weight: 700; color: var(--primary); text-decoration: none;">Take Action →</a>
          </div>
        `;
      }).join("");

      listEl.querySelectorAll(".uni-notif-link[data-db-id]").forEach((lnk) => {
        const nid = lnk.getAttribute("data-db-id");
        if (nid) {
          lnk.addEventListener("click", () => {
            fetchWithAuth(`/api/v1/notifications/${nid}/read`, { method: "POST" }).catch(() => {});
          });
        }
      });

      if (markReadBtn) {
        markReadBtn.onclick = async (e) => {
          e.preventDefault();
          e.stopPropagation();
          await fetchWithAuth("/api/v1/notifications/read-all", { method: "POST" }).catch(() => {});
          try { localStorage.setItem("varsity_uni_read_alerts", JSON.stringify(alerts.map((a) => a.key))); } catch {}
          if (badge) badge.style.display = "none";
          if (statusBadge) statusBadge.textContent = "0 Unread";
          listEl.querySelectorAll(".uni-notif-item").forEach((el) => {
            el.style.background = "transparent";
            el.style.borderLeftColor = "var(--border-subtle)";
          });
          showAdminToast("Campus notifications marked as read", "info");
        };
      }
    } catch (e) {
      listEl.innerHTML = `<div style="padding: 1rem; text-align: center; color: var(--text-muted); font-size: 0.78rem;">Unable to load alerts.</div>`;
    }
  }
  loadUniNotifications();

  // Theme Toggle
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      if (typeof toggleTheme === "function") {
        const newTheme = toggleTheme();
        const lightIcons = document.querySelectorAll(".theme-icon-light");
        const darkIcons = document.querySelectorAll(".theme-icon-dark");
        lightIcons.forEach(el => el.style.display = newTheme === "dark" ? "none" : "inline-flex");
        darkIcons.forEach(el => el.style.display = newTheme === "dark" ? "inline-flex" : "none");
        showAdminToast(`Theme set to ${newTheme} mode`, "info");
      }
    });
  }

  // Logout Handlers
  const doLogout = async () => {
    try {
      await fetchWithAuth("/api/v1/auth/logout", { method: "POST" });
    } catch (e) {
      // Continue clear
    }
    clearAuth();
    window.location.hash = "#/login";
  };

  if (logoutBtn) logoutBtn.addEventListener("click", doLogout);
  if (miniLogoutBtn) miniLogoutBtn.addEventListener("click", doLogout);
  if (topbarLogoutBtn) topbarLogoutBtn.addEventListener("click", doLogout);
}
