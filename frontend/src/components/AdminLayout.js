import { getUser, clearAuth, fetchWithAuth } from "../utils/auth.js";
import { getTheme, toggleTheme } from "../utils/theme.js";
import { AdminService } from "../services/adminService.js";
import { showAdminToast } from "../utils/adminToast.js";
import { t, getLang, setLang } from "../utils/i18n.js";
import { getBrandLogoUrl, getBrandName, getBrandMarkUrl } from "../utils/branding.js";
import { setupAvatarUpload } from "../utils/avatarUpload.js";

const groupKeyMap = {
  dashboard: "admin_nav_dashboard",
  universities: "admin_nav_universities",
  users: "admin_nav_users",
  verification: "admin_nav_verification",
  rides: "admin_nav_rides_mgmt",
  safety: "admin_nav_safety",
  payments: "admin_nav_payments",
  analytics: "admin_nav_analytics",
  settings: "admin_nav_settings",
};

/**
 * Admin Layout Shell Component (Phase 3 Enterprise)
 * Provides collapsible multi-group navigation for all 22 Varsity Chaka management areas.
 */
export function renderAdminLayout(activeTab, contentHtml, pageTitle = "Dashboard") {
  const user = getUser();
  const currentLang = getLang();
  const adminName = user ? (user.full_name || user.username || "Administrator") : "Administrator";
  const adminInitials = (adminName || "Admin").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
  const currentTheme = (typeof getTheme === "function") ? getTheme() : "light";
  const isCollapsed = (typeof localStorage !== "undefined") && localStorage.getItem("varsity_admin_sidebar_collapsed") === "true";

  const navSections = [
    {
      sectionTitle: "Core Mobility",
      groups: [
        {
          id: "dashboard",
          label: "Dashboard",
          href: "#/admin/dashboard",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>`,
          items: [],
        },
        {
          id: "universities",
          label: "University Management",
          href: "#/admin/universities",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`,
          items: [],
        },
        {
          id: "users",
          label: "User Management",
          href: "#/admin/users",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,
          items: [],
        },
        {
          id: "verification",
          label: "Verification Center",
          href: "#/admin/verification",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,
          items: [],
        },
        {
          id: "rides",
          label: "Ride Management",
          href: "#/admin/rides",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"></polygon></svg>`,
          items: [],
        },
      ],
    },
    {
      sectionTitle: "Trust & Governance",
      groups: [
        {
          id: "safety",
          label: "Support Center",
          href: "#/admin/safety",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,
          items: [],
        },
        {
          id: "payments",
          label: "Payments & Cost Sharing",
          href: "#/admin/payments",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>`,
          items: [],
        },
        {
          id: "analytics",
          label: "Platform Analytics",
          href: "#/admin/analytics",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"></path><path d="m19 9-5 5-4-4-3 3"></path></svg>`,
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
      <!-- Admin Sidebar -->
      <aside class="user-sidebar admin-sidebar ${isCollapsed ? 'collapsed' : ''}" id="admin-sidebar" aria-label="Super Admin Navigation">
        <div class="user-sidebar-header admin-sidebar-header">
          <div class="admin-sidebar-brand-wrap" style="display: flex; align-items: center; gap: 0.75rem;">
            <div class="brand-icon" style="width: 38px; height: 38px; flex-shrink: 0; background: var(--bg-card); border: 1.5px solid var(--border-color); padding: 4px; border-radius: 9px; display: flex; align-items: center; justify-content: center; box-shadow: 0 1px 4px rgba(0,0,0,0.06);" title="${getBrandName()}">
              <img
                src="${getBrandMarkUrl()}"
                alt="${getBrandName()}"
                class="brand-dynamic-logo-img admin-brand-logo-img"
                data-brand-logo-img="true"
                style="max-height: 100%; max-width: 100%; width: auto; height: auto; object-fit: contain;"
                onerror="this.src='/images/varsity-chaka-mark.svg'"
              />
            </div>
            <div class="user-sidebar-brand-text admin-sidebar-brand-text">
              <div class="user-brand-name admin-brand-name" style="font-family: var(--font-heading); font-weight: 800; font-size: 1.12rem; color: var(--text-main); letter-spacing: -0.02em;">
                Varsity<span style="color: var(--primary);">Chaka</span>
              </div>
              <span class="badge" style="background-color: rgba(56, 182, 255, 0.12); color: var(--primary); font-size: 0.68rem; padding: 0.1rem 0.45rem; font-weight: 700; border-radius: var(--radius-sm); letter-spacing: 0.04em; text-transform: uppercase;">
                Super Admin
              </span>
            </div>
          </div>
        </div>

        <!-- Sidebar Navigation (Unified Clean List) -->
        <nav class="admin-sidebar-nav" id="admin-sidebar-nav" aria-label="Admin Navigation">
          <div style="display: flex; flex-direction: column; gap: 0.28rem;">
            ${navSections
              .flatMap((section) => section.groups)
              .map((group) => {
                const groupLabel = groupKeyMap[group.id] ? t(groupKeyMap[group.id]) : group.label;
                const isSingleActive = activeTab === group.id || 
                  (group.id === "dashboard" && (activeTab === "dashboard" || currentHash === "" || currentHash === "#/admin" || currentHash === "#/admin/dashboard")) ||
                  (group.id === "verification" && (typeof activeTab === "string" && activeTab.startsWith("verif") || currentHash.startsWith("#/admin/verification"))) ||
                  (group.id === "universities" && (activeTab === "universities" || currentHash.startsWith("#/admin/universities"))) ||
                  (group.id === "users" && (activeTab === "users" || currentHash.startsWith("#/admin/users") || currentHash.startsWith("#/admin/riders") || currentHash.startsWith("#/admin/passengers"))) ||
                  (group.id === "rides" && (activeTab === "rides" || currentHash.startsWith("#/admin/rides") || currentHash.startsWith("#/admin/matching"))) ||
                  (group.id === "safety" && (activeTab === "safety" || currentHash.startsWith("#/admin/safety"))) ||
                  (group.id === "payments" && (activeTab === "payments" || currentHash.startsWith("#/admin/payments"))) ||
                  (group.id === "analytics" && (activeTab === "analytics" || currentHash.startsWith("#/admin/analytics") || currentHash.startsWith("#/admin/reports"))) ||
                  (group.id === "settings" && (activeTab === "settings" || currentHash.startsWith("#/admin/settings") || currentHash.startsWith("#/admin/configuration"))) ||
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

        <!-- Sidebar Footer (Single Log Out Button) -->
        <div class="admin-sidebar-footer">
          <!-- Expanded Footer -->
          <div class="admin-sidebar-footer-full" style="display: flex; width: 100%;">
            <button id="admin-sidebar-logout-btn" class="sidebar-footer-logout-btn admin-sidebar-logout-btn" style="width: 100%; justify-content: center;" title="${t('nav_logout') || t('admin_profile_sign_out') || 'Log Out'}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              <span>${t('nav_logout') || t('admin_profile_sign_out') || 'Log Out'}</span>
            </button>
          </div>

          <!-- Mini Collapsed Footer -->
          <div class="admin-sidebar-footer-mini">
            <button id="admin-sidebar-mini-logout-btn" class="sidebar-mini-logout-btn admin-sidebar-logout-btn" title="${t('nav_logout') || t('admin_profile_sign_out') || 'Log Out'}" aria-label="${t('nav_logout') || t('admin_profile_sign_out') || 'Log Out'}">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
            </button>
          </div>
        </div>
      </aside>

      <!-- Backdrop for mobile drawer -->
      <div class="admin-sidebar-backdrop" id="admin-sidebar-backdrop"></div>

      <!-- Main Dashboard Container -->
      <div class="admin-main">
        <!-- Enterprise Admin Control Bar -->
        <header class="admin-topbar">
          <!-- Left: Mobile Toggle & Page Title -->
          <div class="user-top-header-left admin-topbar-left" style="display: flex; align-items: center; gap: 0.85rem; min-width: 0;">
            <button id="admin-sidebar-toggle" class="user-sidebar-toggle mobile-toggle" aria-label="Toggle admin navigation" style="display: inline-flex; align-items: center; justify-content: center; background: none; border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); padding: 0.4rem; cursor: pointer; color: var(--text-main);">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
          </div>

          <!-- Right: Enterprise Admin Controls -->
          <div class="admin-topbar-right" style="display: flex; align-items: center; gap: 0.65rem;">
            <!-- Direct Inline Search Bar & Dropdown -->
            <div class="admin-header-dropdown-wrap" id="admin-search-wrap" style="position: relative;">
              <div style="display: flex; align-items: center; gap: 0.5rem; padding: 0.36rem 0.75rem; width: 260px; border: 1px solid var(--border-subtle); background: var(--bg-card); border-radius: var(--radius-md); box-shadow: var(--shadow-xs); transition: border-color var(--transition-fast);">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--text-muted); flex-shrink: 0;">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <input type="text" id="admin-search-input" placeholder="Search anything..." style="flex: 1; min-width: 0; border: none; background: transparent; font-size: 0.82rem; font-weight: 500; color: var(--text-main); outline: none; font-family: inherit;" autocomplete="off" />
                <button type="button" id="admin-search-close-btn" title="Clear search" style="display: none; border: none; background: transparent; color: var(--text-muted); font-size: 0.82rem; line-height: 1; padding: 0.1rem 0.25rem; cursor: pointer;">✕</button>
              </div>

              <div id="admin-search-modal" style="display: none; position: absolute; right: 0; top: calc(100% + 8px); width: 380px; max-width: calc(100vw - 2rem); background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); box-shadow: var(--shadow-xl); z-index: 1200; overflow: hidden; flex-direction: column;">
                <div id="admin-search-results" style="padding: 0.6rem 0.75rem; max-height: 360px; overflow-y: auto;">
                  <div id="admin-search-recent-box"></div>
                  <div id="admin-search-dynamic-results"></div>
                </div>
                <div id="admin-search-count-badge" style="display: none; padding: 0.4rem 0.75rem; border-top: 1px solid var(--border-subtle); background: var(--bg-subtle); font-size: 0.72rem; font-weight: 700; color: var(--text-muted);"></div>
              </div>
            </div>

            <!-- Global Language Switcher (Replaces Quick Actions completely) -->
            <!-- Notifications Bell & Dropdown -->
            <div class="admin-header-dropdown-wrap" id="admin-notifications-wrap" style="position: relative;">
              <button id="admin-notifications-btn" class="admin-topbar-icon-btn" title="Platform Notifications" aria-label="Notifications" style="display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; border: 1px solid var(--border-subtle); background: var(--bg-card); border-radius: var(--radius-md); color: var(--text-main); cursor: pointer; position: relative; transition: all var(--transition-fast);">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                </svg>
                <span id="admin-notif-badge" style="position: absolute; top: -3px; right: -3px; background: #e11d48; color: #fff; font-size: 0.65rem; font-weight: 800; border-radius: 9999px; min-width: 17px; height: 17px; display: none; align-items: center; justify-content: center; padding: 0 4px; border: 2px solid var(--bg-card);">0</span>
              </button>
              <div class="admin-dropdown-menu" id="admin-notifications-menu" style="display: none; position: absolute; right: 0; top: calc(100% + 8px); width: 340px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); box-shadow: var(--shadow-xl); padding: 0; z-index: 500; overflow: hidden;">
                <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.85rem 1rem; border-bottom: 1px solid var(--border-subtle); background: var(--bg-subtle);">
                  <div style="font-weight: 800; color: var(--text-main); font-size: 0.92rem;">Platform Notifications</div>
                  <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <span id="admin-notif-status-badge" class="badge" style="background: rgba(56, 182, 255, 0.15); color: #38b6ff; font-size: 0.7rem; font-weight: 700; padding: 0.15rem 0.45rem;">3 Active</span>
                    <button id="admin-mark-all-read-btn" title="Mark all notifications as read" style="background: none; border: none; font-size: 0.72rem; color: var(--primary); font-weight: 700; cursor: pointer; padding: 0.1rem 0.3rem;">Mark read</button>
                  </div>
                </div>
                <div id="admin-notifications-list" style="max-height: 330px; overflow-y: auto;">
                  <div style="padding: 1.5rem; text-align: center; color: var(--text-muted); font-size: 0.8rem;">
                    Loading platform notifications...
                  </div>
                </div>
                <div style="padding: 0.65rem 1rem; text-align: center; border-top: 1px solid var(--border-subtle); background: var(--bg-subtle);">
                  <a href="#/admin/safety" style="font-size: 0.78rem; font-weight: 700; color: var(--primary); text-decoration: none;">Open Support & Alerts →</a>
                </div>
              </div>
            </div>

            <!-- Admin Profile Avatar & Dropdown -->
            <div class="admin-header-dropdown-wrap" id="admin-profile-wrap" style="position: relative;">
              <input type="file" id="admin-avatar-file-input" accept="image/*" style="display: none;" />
              <button id="admin-profile-btn" class="admin-topbar-avatar-btn global-user-avatar-img" aria-haspopup="true" aria-expanded="false" title="Account Menu" style="width: 36px; height: 36px; border-radius: 50%; padding: 0; border: 2px solid var(--border-subtle); background: linear-gradient(135deg, #0284c7, #38b6ff); color: #fff; font-weight: 800; font-size: 0.82rem; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: var(--shadow-sm); transition: transform 0.15s ease, border-color 0.15s ease; flex-shrink: 0; overflow: hidden;">
                ${user && user.profile_photo ? `<img src="${user.profile_photo}" alt="${adminName}" style="width: 100%; height: 100%; object-fit: cover;">` : adminInitials}
              </button>
              <div class="admin-dropdown-menu" id="admin-profile-menu" style="display: none; position: absolute; right: 0; top: calc(100% + 8px); width: 240px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); box-shadow: var(--shadow-xl); padding: 0.5rem; z-index: 500;">
                <div style="padding: 0.6rem 0.75rem; border-bottom: 1px solid var(--border-subtle); margin-bottom: 0.35rem;">
                  <div style="font-weight: 800; color: var(--text-main); font-size: 0.9rem;">${adminName}</div>
                  <div style="font-size: 0.75rem; color: var(--text-muted);">${user ? user.email || 'admin@varsitychaka.ac' : 'admin@varsitychaka.ac'}</div>
                  <span class="badge" style="background: rgba(56, 182, 255, 0.15); color: #38b6ff; font-size: 0.68rem; margin-top: 0.35rem; display: inline-block;">National Governance</span>
                </div>
                <button type="button" id="admin-upload-photo-btn" class="admin-dropdown-item" style="width: 100%; border: none; background: transparent; cursor: pointer; text-align: left; display: flex; align-items: center; gap: 0.6rem; padding: 0.5rem 0.65rem; border-radius: var(--radius-md); color: var(--text-main); font-size: 0.82rem; font-family: inherit;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#38b6ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>
                  <span>Upload Photo from Gallery</span>
                </button>
                <a href="#/admin/admins" class="admin-dropdown-item" style="display: flex; align-items: center; gap: 0.6rem; padding: 0.5rem 0.65rem; border-radius: var(--radius-md); text-decoration: none; color: var(--text-main); font-size: 0.82rem;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                  <span>My Profile</span>
                </a>
                <a href="#/admin/settings" class="admin-dropdown-item" style="display: flex; align-items: center; gap: 0.6rem; padding: 0.5rem 0.65rem; border-radius: var(--radius-md); text-decoration: none; color: var(--text-main); font-size: 0.82rem;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                  <span>Account Settings</span>
                </a>
                <a href="#/admin/admins/activity" class="admin-dropdown-item" style="display: flex; align-items: center; gap: 0.6rem; padding: 0.5rem 0.65rem; border-radius: var(--radius-md); text-decoration: none; color: var(--text-main); font-size: 0.82rem;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
                  <span>Admin Activity</span>
                </a>
                <div style="height: 1px; background: var(--border-subtle); margin: 0.35rem 0;"></div>
                <button id="admin-topbar-logout-btn" class="admin-dropdown-item danger" style="width: 100%; border: none; background: transparent; cursor: pointer; text-align: left; display: flex; align-items: center; gap: 0.6rem; padding: 0.5rem 0.65rem; border-radius: var(--radius-md); color: #ef4444; font-size: 0.82rem; font-weight: 600;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        <!-- Dynamic Content Body (Independent Vertical Scroll Area) -->
        <main class="user-content-area admin-content-area" id="admin-content-area">
          <div class="admin-main-container" style="max-width: 1200px; margin: 0 auto; width: 100%;">
            ${user && user.must_change_password ? `
            <div id="admin-must-change-password-banner" style="margin-bottom: 1.25rem; padding: 1rem 1.25rem; background: rgba(245, 158, 11, 0.12); border: 1px solid rgba(245, 158, 11, 0.4); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem;">
              <div style="display: flex; align-items: center; gap: 0.75rem;">
                <div style="width: 32px; height: 32px; border-radius: 50%; background: rgba(245, 158, 11, 0.25); color: #d97706; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1rem; flex-shrink: 0;">!</div>
                <div>
                  <div style="font-weight: 700; color: #b45309; font-size: 0.88rem;">Temporary Password in Use</div>
                  <div style="font-size: 0.8rem; color: var(--text-muted);">You are currently signed in with a temporary password (diu12345). For platform security, please set your permanent password.</div>
                </div>
              </div>
              <button type="button" id="admin-open-change-pw-btn" class="btn btn-warning btn-sm" style="font-weight: 700; font-size: 0.78rem; padding: 0.45rem 0.9rem; border-radius: var(--radius-sm); cursor: pointer; background: #d97706; color: #fff; border: none;">
                Update Password
              </button>
            </div>

            <!-- Password Change Modal -->
            <div id="admin-change-pw-modal" style="display: none; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.7); backdrop-filter: blur(4px); z-index: 2000; align-items: center; justify-content: center; padding: 1rem;">
              <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); width: 100%; max-width: 440px; box-shadow: var(--shadow-2xl); padding: 1.75rem;">
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.25rem;">
                  <h3 style="font-size: 1.15rem; font-weight: 800; margin: 0; color: var(--text-main);">Update Temporary Password</h3>
                  <button type="button" id="admin-close-change-pw-btn" style="background: none; border: none; font-size: 1.2rem; cursor: pointer; color: var(--text-muted);">&times;</button>
                </div>
                <div id="admin-change-pw-alert" style="display: none; padding: 0.65rem 0.85rem; border-radius: var(--radius-sm); margin-bottom: 1rem; font-size: 0.82rem;"></div>
                <form id="admin-change-pw-form">
                  <div class="form-group" style="margin-bottom: 1rem;">
                    <label class="form-label" style="font-size: 0.82rem; font-weight: 600; margin-bottom: 0.35rem; display: block;">Current Password</label>
                    <input type="password" id="admin-current-pw" class="form-control" placeholder="diu12345" required />
                  </div>
                  <div class="form-group" style="margin-bottom: 1rem;">
                    <label class="form-label" style="font-size: 0.82rem; font-weight: 600; margin-bottom: 0.35rem; display: block;">New Password (min 8 chars)</label>
                    <input type="password" id="admin-new-pw" class="form-control" placeholder="Enter new password" required />
                  </div>
                  <div class="form-group" style="margin-bottom: 1.25rem;">
                    <label class="form-label" style="font-size: 0.82rem; font-weight: 600; margin-bottom: 0.35rem; display: block;">Confirm New Password</label>
                    <input type="password" id="admin-confirm-pw" class="form-control" placeholder="Confirm new password" required />
                  </div>
                  <div style="display: flex; justify-content: flex-end; gap: 0.65rem;">
                    <button type="button" id="admin-cancel-change-pw-btn" class="btn btn-outline btn-sm" style="font-size: 0.82rem;">Cancel</button>
                    <button type="submit" id="admin-submit-change-pw-btn" class="btn btn-primary btn-sm" style="font-size: 0.82rem;">Save New Password</button>
                  </div>
                </form>
              </div>
            </div>
          ` : ""}
            ${contentHtml}
          </div>
        </main>
      </div>
    </div>
  `;
}

export function initAdminLayoutEvents() {
  const toggleBtn = document.getElementById("admin-sidebar-toggle");
  const sidebar = document.getElementById("admin-sidebar");
  const adminLayout = document.querySelector(".admin-layout");
  const logoutBtn = document.getElementById("admin-sidebar-logout-btn");
  const miniLogoutBtn = document.getElementById("admin-sidebar-mini-logout-btn");
  const topbarLogoutBtn = document.getElementById("admin-topbar-logout-btn");
  const backdrop = document.getElementById("admin-sidebar-backdrop");

  // Restore saved desktop sidebar collapse state
  const savedCollapsed = localStorage.getItem("varsity_admin_sidebar_collapsed");
  if (savedCollapsed === "true" && window.innerWidth > 768) {
    const layout = document.getElementById("admin-layout") || document.querySelector(".admin-layout");
    if (layout) layout.classList.add("sidebar-collapsed");
    if (sidebar) sidebar.classList.add("collapsed");
  }

  // Unified sidebar toggle (Desktop mini-collapse ~76px + Mobile drawer)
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
          // Collapse sidebar: auto-close expanded submenus
          document.querySelectorAll(".admin-nav-group.expanded").forEach((group) => {
            group.classList.remove("expanded");
            const headerBtn = group.querySelector(".admin-nav-group-header");
            if (headerBtn) headerBtn.setAttribute("aria-expanded", "false");
          });
          if (layout) layout.classList.add("sidebar-collapsed");
          sidebar.classList.add("collapsed");
          localStorage.setItem("varsity_admin_sidebar_collapsed", "true");
        } else {
          // Expand sidebar: restore active submenu if any
          if (layout) layout.classList.remove("sidebar-collapsed");
          sidebar.classList.remove("collapsed");
          localStorage.setItem("varsity_admin_sidebar_collapsed", "false");

          const activeSub = sidebar.querySelector(".admin-nav-item.sub-item.active");
          if (activeSub) {
            const parentGroup = activeSub.closest(".admin-nav-group");
            if (parentGroup) {
              parentGroup.classList.add("expanded", "active");
              const headerBtn = parentGroup.querySelector(".admin-nav-group-header");
              if (headerBtn) headerBtn.setAttribute("aria-expanded", "true");
            }
          }
        }
      }
    });
  }

  // Backdrop click closes mobile sidebar drawer
  if (backdrop && sidebar) {
    backdrop.addEventListener("click", () => {
      sidebar.classList.remove("active");
      backdrop.classList.remove("active");
    });
  }

  // Exclusive Accordion Navigation Groups
  // Only one menu with subpages is expanded at a time.
  const groupHeaders = document.querySelectorAll(".admin-nav-group-header");
  groupHeaders.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const parentGroup = btn.closest(".admin-nav-group");
      if (!parentGroup) return;

      const layout = document.getElementById("admin-layout") || document.querySelector(".admin-layout");

      // If clicked while sidebar is collapsed on desktop, uncollapse and expand this group
      if (window.innerWidth > 768 && (sidebar.classList.contains("collapsed") || (layout && layout.classList.contains("sidebar-collapsed")))) {
        if (layout) layout.classList.remove("sidebar-collapsed");
        sidebar.classList.remove("collapsed");
        localStorage.setItem("varsity_admin_sidebar_collapsed", "false");
      }

      const isAlreadyExpanded = parentGroup.classList.contains("expanded");

      // First collapse all other groups (exclusive accordion)
      document.querySelectorAll(".admin-nav-group").forEach((group) => {
        if (group !== parentGroup) {
          group.classList.remove("expanded");
          const otherBtn = group.querySelector(".admin-nav-group-header");
          if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
        }
      });

      // Toggle current clicked group
      if (isAlreadyExpanded) {
        parentGroup.classList.remove("expanded");
        btn.setAttribute("aria-expanded", "false");
      } else {
        parentGroup.classList.add("expanded");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  // Direct navigation / Active route auto-expansion
  const activeSubItem = document.querySelector(".admin-nav-item.sub-item.active");
  if (activeSubItem) {
    const parentGroup = activeSubItem.closest(".admin-nav-group");
    if (parentGroup) {
      document.querySelectorAll(".admin-nav-group").forEach((group) => {
        if (group === parentGroup) {
          group.classList.add("expanded", "active");
          const headerBtn = group.querySelector(".admin-nav-group-header");
          if (headerBtn) headerBtn.setAttribute("aria-expanded", "true");
        } else {
          group.classList.remove("expanded");
          const headerBtn = group.querySelector(".admin-nav-group-header");
          if (headerBtn) headerBtn.setAttribute("aria-expanded", "false");
        }
      });

      setTimeout(() => {
        activeSubItem.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }, 50);
    }
  }

  // Close mobile drawer when clicking any link
  if (sidebar) {
    sidebar.querySelectorAll(".admin-nav-item a").forEach((link) => {
      link.addEventListener("click", () => {
        if (window.innerWidth <= 900) {
          sidebar.classList.remove("active");
          if (backdrop) backdrop.classList.remove("active");
        }
      });
    });
  }

  // Header Dropdowns Controller (Language Switcher, Notifications, More Options, Profile)
  const dropdownWraps = [
    { wrap: document.getElementById("admin-lang-wrap"), btn: document.getElementById("admin-lang-btn"), menu: document.getElementById("admin-lang-menu") },
    { wrap: document.getElementById("admin-notifications-wrap"), btn: document.getElementById("admin-notifications-btn"), menu: document.getElementById("admin-notifications-menu") },
    { wrap: document.getElementById("admin-more-wrap"), btn: document.getElementById("admin-more-btn"), menu: document.getElementById("admin-more-menu") },
    { wrap: document.getElementById("admin-profile-wrap"), btn: document.getElementById("admin-profile-btn"), menu: document.getElementById("admin-profile-menu") },
  ];

  const closeAllDropdowns = () => {
    dropdownWraps.forEach(({ btn, menu }) => {
      if (menu) {
        menu.style.display = "none";
        menu.classList.remove("show");
      }
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  };

  dropdownWraps.forEach(({ btn, menu }) => {
    if (btn && menu) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const isOpen = menu.style.display === "block" || menu.classList.contains("show");
        closeAllDropdowns();
        if (!isOpen) {
          menu.style.display = "block";
          menu.classList.add("show");
          btn.setAttribute("aria-expanded", "true");
        }
      });

      menu.addEventListener("click", (e) => {
        if (e.target.closest("a, button, .admin-dropdown-item, .admin-lang-option")) {
          closeAllDropdowns();
        }
      });
    }
  });

  // Global Language Switcher Option Handlers
  const langOptions = document.querySelectorAll(".admin-lang-option");
  langOptions.forEach((opt) => {
    opt.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const chosenLang = opt.getAttribute("data-lang");
      closeAllDropdowns();
      if (chosenLang && (chosenLang === "en" || chosenLang === "bn")) {
        setLang(chosenLang);
        const toastMsg = chosenLang === "bn" ? "ভাষা পরিবর্তন সম্পন্ন হয়েছে (বাংলা)" : "Language changed to English";
        showAdminToast(toastMsg, "success");
      }
    });
  });

  // Clicking outside any dropdown closes all dropdowns
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".admin-header-dropdown-wrap")) {
      closeAllDropdowns();
    }
  });

  // Super Admin profile photo upload from gallery
  const adminUploadBtn = document.getElementById("admin-upload-photo-btn");
  const adminFileInput = document.getElementById("admin-avatar-file-input");
  const adminAvatarTarget = document.getElementById("admin-profile-btn");
  if (adminUploadBtn && adminFileInput) {
    setupAvatarUpload({
      containerEl: adminUploadBtn,
      fileInputEl: adminFileInput,
      imgTargetEl: adminAvatarTarget,
    });
  }

  // Dark / Light Theme Toggle
  const themeToggleBtn = document.getElementById("admin-theme-toggle-btn");
  if (themeToggleBtn) {
    const updateThemeButtonUi = (theme) => {
      const isDark = theme === "dark";
      const lightIcon = themeToggleBtn.querySelector(".theme-icon-light");
      const darkIcon = themeToggleBtn.querySelector(".theme-icon-dark");
      if (lightIcon && darkIcon) {
        lightIcon.style.display = isDark ? "none" : "inline-flex";
        darkIcon.style.display = isDark ? "inline-flex" : "none";
      }
      const label = isDark ? t("admin_theme_light") : t("admin_theme_dark");
      themeToggleBtn.setAttribute("title", label);
      themeToggleBtn.setAttribute("aria-label", label);
    };

    updateThemeButtonUi(getTheme ? getTheme() : "light");

    themeToggleBtn.addEventListener("click", (e) => {
      e.preventDefault();
      const nextTheme = toggleTheme();
      updateThemeButtonUi(nextTheme);
    });
  }

  // =========================================================================
  // UPGRADED COMMAND PALETTE & ENTERPRISE UNIVERSAL SEARCH
  // =========================================================================
  const searchWrap = document.getElementById("admin-search-wrap");
  const searchModal = document.getElementById("admin-search-modal");
  const searchCloseBtn = document.getElementById("admin-search-close-btn");
  const searchInput = document.getElementById("admin-search-input");
  const recentBox = document.getElementById("admin-search-recent-box");
  const dynamicResults = document.getElementById("admin-search-dynamic-results");
  const countBadge = document.getElementById("admin-search-count-badge");
  const filterTabs = document.querySelectorAll(".admin-search-filter-tab");

  let currentCategory = "all";
  let activeSearchIndex = -1;
  let searchDebounceTimer = null;
  let lastSearchResults = [];

  const getRecentSearches = () => {
    try {
      return JSON.parse(localStorage.getItem("varsity_admin_recent_searches") || "[]");
    } catch {
      return [];
    }
  };

  const saveRecentSearch = (item) => {
    try {
      const recents = getRecentSearches().filter((r) => r.url !== item.url);
      recents.unshift({ title: item.title, url: item.url, badge: item.badge, icon: item.icon });
      localStorage.setItem("varsity_admin_recent_searches", JSON.stringify(recents.slice(0, 5)));
    } catch {
      // Ignore storage errors
    }
  };

  const clearRecentSearches = () => {
    localStorage.removeItem("varsity_admin_recent_searches");
    renderRecentSearches();
  };

  const renderRecentSearches = () => {
    if (!recentBox) return;
    const recents = getRecentSearches();
    if (recents.length === 0) {
      recentBox.innerHTML = "";
      return;
    }

    recentBox.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.35rem 0.5rem; margin-bottom: 0.25rem;">
        <span style="font-size: 0.7rem; font-weight: 700; text-transform: uppercase; color: var(--text-light); letter-spacing: 0.05em;">${t("admin_search_recent")}</span>
        <button id="admin-clear-recent-btn" style="background: none; border: none; font-size: 0.7rem; color: var(--text-muted); cursor: pointer; text-decoration: underline;">${t("admin_search_clear_recent")}</button>
      </div>
      <div style="display: flex; flex-direction: column; gap: 0.2rem; margin-bottom: 0.75rem;">
        ${recents
          .map(
            (r, idx) => `
          <a href="${r.url}" class="admin-search-item recent-item" data-index="${idx}" style="display: flex; align-items: center; justify-content: space-between; padding: 0.5rem 0.75rem; border-radius: var(--radius-md); text-decoration: none; color: var(--text-main); background: var(--bg-card); border: 1px solid var(--border-subtle); transition: all var(--transition-fast);">
            <div style="display: flex; align-items: center; gap: 0.65rem;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="opacity: 0.8;"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              <span style="font-size: 0.84rem; font-weight: 600;">${r.title}</span>
            </div>
            ${r.badge ? `<span class="badge" style="background: var(--bg-subtle); color: var(--text-muted); font-size: 0.68rem;">${r.badge}</span>` : ""}
          </a>
        `
          )
          .join("")}
      </div>
    `;

    const clearBtn = document.getElementById("admin-clear-recent-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        clearRecentSearches();
      });
    }

    recentBox.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        closeSearch();
      });
    });
  };

  const updateActiveSearchHighlight = () => {
    const items = searchModal ? searchModal.querySelectorAll(".admin-search-item:not([style*='display: none'])") : [];
    items.forEach((item, idx) => {
      if (idx === activeSearchIndex) {
        item.classList.add("active-search-focus");
        item.style.borderColor = "var(--primary)";
        item.style.background = "rgba(13, 148, 136, 0.08)";
        item.scrollIntoView({ block: "nearest", behavior: "smooth" });
      } else {
        item.classList.remove("active-search-focus");
        item.style.borderColor = "var(--border-subtle)";
        item.style.background = item.classList.contains("recent-item") ? "var(--bg-card)" : "";
      }
    });
  };

  const openSearch = () => {
    if (searchModal) {
      searchModal.style.display = "flex";
      activeSearchIndex = -1;
      if (!searchInput || !searchInput.value.trim()) {
        renderRecentSearches();
        if (dynamicResults) dynamicResults.innerHTML = "";
        if (countBadge) countBadge.style.display = "none";
      }
    }
  };

  const closeSearch = () => {
    if (searchModal) {
      searchModal.style.display = "none";
      activeSearchIndex = -1;
    }
  };

  if (searchInput) {
    searchInput.addEventListener("focus", () => {
      if (searchInput.value.trim()) openSearch();
    });
  }
  if (searchCloseBtn) {
    searchCloseBtn.addEventListener("click", () => {
      if (searchInput) {
        searchInput.value = "";
        searchInput.dispatchEvent(new Event("input"));
        searchInput.focus();
      }
      searchCloseBtn.style.display = "none";
    });
  }
  document.addEventListener("click", (e) => {
    if (searchWrap && !searchWrap.contains(e.target)) {
      closeSearch();
    }
  });

  // Filter Tab Switching
  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      filterTabs.forEach((t) => {
        t.classList.remove("active");
        t.style.background = "var(--bg-card)";
        t.style.color = "var(--text-muted)";
        t.style.borderColor = "var(--border-subtle)";
      });
      tab.classList.add("active");
      tab.style.background = "var(--primary)";
      tab.style.color = "#fff";
      tab.style.borderColor = "var(--primary)";

      currentCategory = tab.getAttribute("data-cat") || "all";
      applyResultsFilter();
    });
  });

  const applyResultsFilter = () => {
    if (!dynamicResults) return;
    const items = dynamicResults.querySelectorAll(".dynamic-search-result");
    let visibleCount = 0;
    items.forEach((item) => {
      const cat = item.getAttribute("data-category");
      const match = currentCategory === "all" || cat === currentCategory;
      item.style.display = match ? "flex" : "none";
      if (match) visibleCount++;
    });

    if (countBadge) {
      countBadge.style.display = visibleCount > 0 ? "inline-block" : "none";
      countBadge.textContent = `${visibleCount} ${visibleCount === 1 ? "Result" : "Results"}`;
    }
    activeSearchIndex = -1;
  };

  // Keyboard shortcut Ctrl+K / Cmd+K and Esc
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearch();
      if (searchInput) searchInput.focus();
    } else if (e.key === "Escape") {
      closeAllDropdowns();
      if (searchModal && searchModal.style.display === "flex") {
        closeSearch();
      }
    } else if (searchModal && searchModal.style.display === "flex") {
      const items = Array.from(searchModal.querySelectorAll(".admin-search-item:not([style*='display: none'])"));
      if (items.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        activeSearchIndex = (activeSearchIndex + 1) % items.length;
        updateActiveSearchHighlight();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        activeSearchIndex = (activeSearchIndex - 1 + items.length) % items.length;
        updateActiveSearchHighlight();
      } else if (e.key === "Enter" && activeSearchIndex >= 0 && items[activeSearchIndex]) {
        e.preventDefault();
        items[activeSearchIndex].click();
      }
    }
  });

  // Debounced Dynamic Universal Search Input
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const q = searchInput.value.trim();
      if (searchCloseBtn) searchCloseBtn.style.display = q ? "inline-flex" : "none";
      if (searchModal && searchModal.style.display !== "flex") {
        openSearch();
      }

      if (!q) {
        if (dynamicResults) dynamicResults.innerHTML = "";
        if (countBadge) countBadge.style.display = "none";
        closeSearch();
        return;
      }

      if (recentBox) recentBox.style.display = "none";
      clearTimeout(searchDebounceTimer);

      searchDebounceTimer = setTimeout(async () => {
        try {
          if (dynamicResults) {
            dynamicResults.innerHTML = `
              <div style="padding: 1.25rem; text-align: center; color: var(--text-muted); font-size: 0.8rem;">
                <div class="spinner" style="width: 18px; height: 18px; border: 2px solid rgba(13, 148, 136, 0.2); border-top-color: var(--primary); border-radius: 50%; animation: spin 0.7s linear infinite; margin: 0 auto 0.5rem auto;"></div>
                Searching database for "<strong>${q}</strong>"...
              </div>
            `;
          }

          const data = await AdminService.universalSearch(q);
          const results = data.results || [];
          lastSearchResults = results;

          if (results.length === 0) {
            if (dynamicResults) {
              dynamicResults.innerHTML = `
                <div style="padding: 1.75rem; text-align: center; color: var(--text-muted); font-size: 0.82rem;">
                  <div style="display: flex; justify-content: center; margin-bottom: 0.35rem; opacity: 0.6;"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg></div>
                  ${t("admin_search_no_results")} "<strong>${q}</strong>".
                </div>
              `;
            }
            if (countBadge) countBadge.style.display = "none";
            return;
          }

          let html = `<div style="display: flex; flex-direction: column; gap: 0.35rem;">`;

          results.forEach((item, idx) => {
            const iconGlyph = item.category === "users" ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>` : item.category === "universities" ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"></path><path d="M6 6h10"></path><path d="M6 10h10"></path></svg>` : item.category === "rides" ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"></circle><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="15" cy="5" r="1"></circle><path d="M12 17.5V14l-3-3 4-3 2 3h2"></path></svg>` : `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`;
            const badgeBg = item.category === "users" ? "rgba(2, 132, 199, 0.12)" : item.category === "universities" ? "rgba(13, 148, 136, 0.12)" : item.category === "rides" ? "rgba(16, 185, 129, 0.12)" : "rgba(245, 158, 11, 0.12)";
            const badgeColor = item.category === "users" ? "#0284c7" : item.category === "universities" ? "#0d9488" : item.category === "rides" ? "#10b981" : "#d97706";

            html += `
              <a href="${item.url}" class="admin-search-item dynamic-search-result" data-category="${item.category}" data-index="${idx}" style="display: flex; align-items: center; justify-content: space-between; padding: 0.65rem 0.85rem; border-radius: var(--radius-md); text-decoration: none; color: var(--text-main); background: var(--bg-card); border: 1px solid var(--border-subtle); transition: all var(--transition-fast);">
                <div style="display: flex; align-items: center; gap: 0.75rem; min-width: 0;">
                  <div style="width: 30px; height: 30px; border-radius: var(--radius-sm); background: ${badgeBg}; color: ${badgeColor}; display: flex; align-items: center; justify-content: center; font-size: 0.95rem; flex-shrink: 0;">
                    ${iconGlyph}
                  </div>
                  <div style="min-width: 0;">
                    <div style="font-weight: 700; font-size: 0.86rem; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${item.title}</div>
                    ${item.subtitle ? `<div style="font-size: 0.74rem; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${item.subtitle}</div>` : ""}
                  </div>
                </div>
                ${item.badge ? `<span class="badge" style="background: ${badgeBg}; color: ${badgeColor}; font-size: 0.68rem; font-weight: 700; margin-left: 0.5rem; flex-shrink: 0;">${item.badge}</span>` : ""}
              </a>
            `;
          });

          html += `</div>`;

          if (dynamicResults) {
            dynamicResults.innerHTML = html;
            dynamicResults.querySelectorAll(".dynamic-search-result").forEach((link) => {
              link.addEventListener("click", () => {
                const idx = parseInt(link.getAttribute("data-index"), 10);
                if (lastSearchResults[idx]) {
                  saveRecentSearch(lastSearchResults[idx]);
                }
                closeSearch();
              });
            });
          }

          applyResultsFilter();
        } catch (err) {
          if (dynamicResults) {
            dynamicResults.innerHTML = `
              <div style="padding: 1rem; text-align: center; color: #ef4444; font-size: 0.78rem;">
                Unable to complete search query. Please check network connectivity.
              </div>
            `;
          }
        }
      }, 200);
    });
  }

  // Live Notifications Data Integration
  const loadHeaderNotifications = async () => {
    const listContainer = document.getElementById("admin-notifications-list");
    const badge = document.getElementById("admin-notif-badge");
    const statusBadge = document.getElementById("admin-notif-status-badge");
    const markReadBtn = document.getElementById("admin-mark-all-read-btn");

    try {
      const [alerts, dbNotifRes] = await Promise.all([
        AdminService.getAlerts().catch(() => []),
        fetchWithAuth("/api/v1/notifications?limit=25").then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);
      const rawDbNotifs = Array.isArray(dbNotifRes) ? dbNotifRes : (dbNotifRes?.notifications || []);
      const dbItems = rawDbNotifs.map((n) => ({
        _dbId: n.id,
        _dbRead: Boolean(n.is_read),
        id: `notif-${n.id}`,
        title: n.title || "Notification",
        description: n.message || "",
        priority: n.type === "verification" ? "high" : n.type === "alert" ? "critical" : "medium",
        timestamp: n.created_at ? new Date(n.created_at).toLocaleString() : "New",
        action_label: "Review",
        action_href: n.link || "#/admin/verification",
      }));
      const combined = [...dbItems, ...(alerts || [])];
      const readKeys = (() => {
        try {
          return JSON.parse(localStorage.getItem("varsity_admin_read_alerts") || "[]");
        } catch {
          return [];
        }
      })();

      if (!combined || combined.length === 0) {
        if (badge) badge.style.display = "none";
        if (statusBadge) statusBadge.textContent = "0 Active";
        if (listContainer) {
          listContainer.innerHTML = `
            <div style="padding: 1.5rem; text-align: center; color: var(--text-muted); font-size: 0.8rem;">
              <div style="display: flex; justify-content: center; margin-bottom: 0.35rem;"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16A36A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></div>
              All platform systems operational. Zero active alerts.
            </div>
          `;
        }
        return;
      }

      const alertKey = (a) => (a._dbId ? `db-${a._dbId}` : `${a.title || ""}|${a.timestamp || ""}`);
      const isAlertRead = (a) => (a._dbId ? a._dbRead || readKeys.includes(alertKey(a)) : readKeys.includes(alertKey(a)));
      const unreadCount = combined.filter((a) => !isAlertRead(a)).length;

      if (badge) {
        badge.style.display = unreadCount > 0 ? "inline-flex" : "none";
        badge.textContent = unreadCount;
      }
      if (statusBadge) {
        statusBadge.textContent = `${unreadCount} Unread`;
      }

      if (listContainer) {
        listContainer.innerHTML = combined.map((a) => {
          const level = a.priority || a.type || "low";
          const isRead = isAlertRead(a);
          const icon = (level === "high" || level === "critical")
            ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`
            : (level === "medium" || level === "warning")
              ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`
              : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
          const bgTint = isRead ? "transparent" : ((level === "high" || level === "critical") ? "rgba(239, 68, 68, 0.06)" : (level === "medium" || level === "warning") ? "rgba(245, 158, 11, 0.06)" : "rgba(56, 182, 255, 0.06)");
          const borderTint = isRead ? "var(--border-subtle)" : ((level === "high" || level === "critical") ? "#ef4444" : (level === "medium" || level === "warning") ? "#d97706" : "#0284c7");
          const msg = a.description || a.message || "";
          const href = a.action_href || a.action_url || "";
          const actionLabel = a.action_label || "Take Action";
          return `
            <div class="admin-notif-item" data-db-id="${a._dbId || ""}" style="padding: 0.75rem 1rem; border-bottom: 1px solid var(--border-subtle); display: flex; gap: 0.65rem; background: ${bgTint}; border-left: 3px solid ${borderTint};">
              <span style="font-size: 1.1rem; line-height: 1;">${icon}</span>
              <div style="flex: 1; min-width: 0;">
                <div style="font-weight: 700; font-size: 0.82rem; color: var(--text-main);">${a.title || "System Notice"}</div>
                <div style="font-size: 0.74rem; color: var(--text-muted); margin-top: 0.15rem; line-height: 1.35;">${msg}</div>
                <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 0.35rem;">
                  <span style="font-size: 0.68rem; color: var(--text-light);">${a.timestamp || 'Live'}</span>
                  ${href ? `<a href="${href}" class="admin-notif-link" data-db-id="${a._dbId || ""}" style="font-size: 0.72rem; font-weight: 700; color: var(--primary); text-decoration: none;">${actionLabel} →</a>` : ""}
                </div>
              </div>
            </div>
          `;
        }).join("");

        listContainer.querySelectorAll(".admin-notif-link[data-db-id]").forEach((lnk) => {
          const nid = lnk.getAttribute("data-db-id");
          if (nid) {
            lnk.addEventListener("click", () => {
              fetchWithAuth(`/api/v1/notifications/${nid}/read`, { method: "POST" }).catch(() => {});
            });
          }
        });
      }

      if (markReadBtn) {
        markReadBtn.onclick = async (e) => {
          e.preventDefault();
          e.stopPropagation();
          try {
            await fetchWithAuth("/api/v1/notifications/read-all", { method: "POST" }).catch(() => {});
            const keys = combined.map((a) => alertKey(a));
            localStorage.setItem("varsity_admin_read_alerts", JSON.stringify(keys));
          } catch {}
          if (badge) badge.style.display = "none";
          if (statusBadge) statusBadge.textContent = "0 Unread";
          const items = listContainer?.querySelectorAll(".admin-notif-item");
          items?.forEach((item) => {
            item.style.background = "transparent";
            item.style.borderLeftColor = "var(--border-subtle)";
          });
          showAdminToast("All notifications marked as read", "info");
        };
      }
    } catch (err) {
      if (listContainer) {
        listContainer.innerHTML = `
          <div style="padding: 1rem; text-align: center; color: var(--text-muted); font-size: 0.78rem;">
            Unable to stream real-time alerts.
          </div>
        `;
      }
    }
  };

  loadHeaderNotifications();

  // Temporary Password Change Handling
  const openChangePwBtn = document.getElementById("admin-open-change-pw-btn");
  const changePwModal = document.getElementById("admin-change-pw-modal");
  const closeChangePwBtn = document.getElementById("admin-close-change-pw-btn");
  const cancelChangePwBtn = document.getElementById("admin-cancel-change-pw-btn");
  const changePwForm = document.getElementById("admin-change-pw-form");
  const changePwAlert = document.getElementById("admin-change-pw-alert");
  const changePwBanner = document.getElementById("admin-must-change-password-banner");

  if (openChangePwBtn && changePwModal) {
    openChangePwBtn.addEventListener("click", () => {
      changePwModal.style.display = "flex";
      const currInput = document.getElementById("admin-current-pw");
      if (currInput) currInput.focus();
    });
  }

  const hideChangePwModal = () => {
    if (changePwModal) changePwModal.style.display = "none";
    if (changePwAlert) {
      changePwAlert.style.display = "none";
      changePwAlert.textContent = "";
    }
  };

  if (closeChangePwBtn) closeChangePwBtn.addEventListener("click", hideChangePwModal);
  if (cancelChangePwBtn) cancelChangePwBtn.addEventListener("click", hideChangePwModal);

  if (changePwForm) {
    changePwForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const currentPw = document.getElementById("admin-current-pw")?.value || "";
      const newPw = document.getElementById("admin-new-pw")?.value || "";
      const confirmPw = document.getElementById("admin-confirm-pw")?.value || "";

      if (newPw.length < 8) {
        if (changePwAlert) {
          changePwAlert.style.display = "block";
          changePwAlert.style.background = "rgba(239, 68, 68, 0.15)";
          changePwAlert.style.color = "#ef4444";
          changePwAlert.textContent = "New password must be at least 8 characters long.";
        }
        return;
      }

      if (newPw !== confirmPw) {
        if (changePwAlert) {
          changePwAlert.style.display = "block";
          changePwAlert.style.background = "rgba(239, 68, 68, 0.15)";
          changePwAlert.style.color = "#ef4444";
          changePwAlert.textContent = "New password and confirmation do not match.";
        }
        return;
      }

      const submitBtn = document.getElementById("admin-submit-change-pw-btn");
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Updating...";
      }

      try {
        const res = await fetchWithAuth("/api/v1/users/change-password", {
          method: "POST",
          body: JSON.stringify({
            current_password: currentPw,
            new_password: newPw,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          if (changePwAlert) {
            changePwAlert.style.display = "block";
            changePwAlert.style.background = "rgba(239, 68, 68, 0.15)";
            changePwAlert.style.color = "#ef4444";
            changePwAlert.textContent = data.detail || "Failed to update password.";
          }
        } else {
          hideChangePwModal();
          if (changePwBanner) changePwBanner.style.display = "none";
          const currentUser = getUser();
          if (currentUser) {
            currentUser.must_change_password = false;
            localStorage.setItem("varsity_chaka_user", JSON.stringify(currentUser));
          }
          showAdminToast("Password changed successfully!", "success");
        }
      } catch (err) {
        if (changePwAlert) {
          changePwAlert.style.display = "block";
          changePwAlert.style.background = "rgba(239, 68, 68, 0.15)";
          changePwAlert.style.color = "#ef4444";
          changePwAlert.textContent = "Error connecting to server. Please try again.";
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Save New Password";
        }
      }
    });
  }

  // Logout Handlers (Sidebar & Topbar)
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
