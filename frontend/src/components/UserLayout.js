import { getUser, clearAuth, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { getTheme, toggleTheme } from "../utils/theme.js";
import { getLang, toggleLang, t } from "../utils/i18n.js";

/**
 * Student / User Dashboard Layout Shell Component
 * 
 * Provides:
 *  - Left Sidebar (Fixed / Collapsible on desktop, Slide-in Drawer on mobile)
 *  - Top Application Header (Page Title, Theme & Language Toggles, Alerts, Mobile Toggle)
 *  - Clean Scrollable Main Content Area
 */
export function renderUserLayout(activeRoute = "dashboard", contentHtml = "", pageTitle = "Dashboard") {
  const user = getUser() || {};
  const currentTheme = getTheme();
  const currentLang = getLang();

  const role = user.role || "student";
  const isRider = ["rider", "admin", "superadmin", "super_admin"].includes(role);
  const fullName = user.full_name || user.username || t("dash_user");
  const userInitial = fullName.charAt(0).toUpperCase();

  // Navigation Group Structure
  const navGroups = [
    {
      groupTitle: t("nav_group_main") || "MAIN",
      items: [
        {
          id: "dashboard",
          label: t("nav_dashboard") || "Dashboard",
          href: "#/dashboard",
          icon: "🏠",
        },
        {
          id: "find-ride",
          label: t("nav_find_ride") || "Find a Ride",
          href: "#/find-ride",
          icon: "🔍",
        },
        {
          id: "offer-ride",
          label: t("nav_offer_ride") || "Offer a Ride",
          href: "#/offer-ride",
          icon: "➕",
        },
      ],
    },
    {
      groupTitle: t("nav_group_my_activity") || "MY ACTIVITY",
      items: [
        {
          id: "my-rides",
          label: t("nav_my_rides") || "My Rides",
          href: "#/my-rides",
          icon: "🛣️",
        },
        {
          id: "my-motorcycles",
          label: t("nav_my_motorcycles") || "My Motorcycles",
          href: "#/my-motorcycles",
          icon: "🏍️",
        },
        {
          id: "notifications",
          label: t("nav_notifications") || "Notifications",
          href: "#/notifications",
          icon: "🔔",
        },
      ],
    },
    {
      groupTitle: t("nav_group_account") || "ACCOUNT",
      items: [
        {
          id: "profile",
          label: t("nav_my_profile") || "My Profile",
          href: "#/profile",
          icon: "👤",
        },
        {
          id: "become-a-rider",
          label: t("nav_become_rider") || "Become a Rider",
          href: "#/become-a-rider",
          icon: "🛡️",
        },
        {
          id: "account",
          label: t("nav_account_settings") || "Settings",
          href: "#/account",
          icon: "⚙️",
        },
      ],
    },
  ];

  return `
    <div class="user-layout-shell" id="user-layout-shell">
      
      <!-- Backdrop for mobile drawer -->
      <div class="user-sidebar-backdrop" id="user-sidebar-backdrop"></div>

      <!-- ==============================================
           LEFT SIDEBAR (Fixed / Sticky Application Nav)
           ============================================== -->
      <aside class="user-sidebar" id="user-sidebar">
        
        <!-- Sidebar Header: Brand & Identity -->
        <div class="user-sidebar-header">
          <a href="#/dashboard" class="user-sidebar-brand">
            <span class="user-brand-symbol">🏍️</span>
            <div class="user-brand-text">
              <span class="user-brand-name">Varsity Chaka</span>
              <span class="user-brand-tag">Campus Mobility</span>
            </div>
          </a>

          <!-- Close button for mobile drawer -->
          <button id="user-sidebar-close-btn" class="user-sidebar-close-btn" aria-label="Close Sidebar">
            ✕
          </button>
        </div>

        <!-- User Profile Card in Sidebar -->
        <div class="user-sidebar-profile">
          <div class="user-sidebar-avatar-wrap">
            <div class="user-sidebar-avatar">
              ${userInitial}
            </div>
            <span class="user-sidebar-status-dot ${user.is_verified ? 'verified' : 'pending'}" title="${user.is_verified ? 'Verified Student' : 'Verification Pending'}"></span>
          </div>
          <div class="user-sidebar-info">
            <h4 class="user-sidebar-name" title="${fullName}">${fullName}</h4>
            <div class="user-sidebar-badge-row">
              <span class="user-sidebar-role-badge">
                ${user.is_verified ? '✓ ' + (t("dash_verified_badge") || "Verified Student") : (t("dash_pending_badge") || "Verification Pending")}
              </span>
            </div>
            <p class="user-sidebar-campus">${user.university_name || "DIU Smart City"}</p>
          </div>
        </div>

        <!-- Navigation Groups -->
        <nav class="user-sidebar-nav">
          ${navGroups.map(group => `
            <div class="user-nav-group">
              <h5 class="user-nav-group-title">${group.groupTitle}</h5>
              <ul class="user-nav-list">
                ${group.items.map(item => {
                  const isActive = activeRoute === item.id || 
                    (item.id === "dashboard" && activeRoute === "dashboard") ||
                    (item.id === "my-motorcycles" && (activeRoute === "motorcycles" || activeRoute === "my-motorcycles")) ||
                    (item.id === "become-a-rider" && (activeRoute === "become-rider" || activeRoute === "become-a-rider")) ||
                    (item.id === "find-ride" && (activeRoute === "find-ride" || activeRoute === "rides/details"));

                  return `
                    <li>
                      <a href="${item.href}" class="user-nav-link ${isActive ? 'active' : ''}">
                        <span class="user-nav-icon">${item.icon}</span>
                        <span class="user-nav-label">${item.label}</span>
                      </a>
                    </li>
                  `;
                }).join('')}
              </ul>
            </div>
          `).join('')}
        </nav>

        <!-- Sidebar Footer / Logout -->
        <div class="user-sidebar-footer">
          <button id="user-sidebar-logout-btn" class="user-sidebar-logout-btn">
            <span class="user-logout-icon">🚪</span>
            <span>${t("nav_logout") || "Log Out"}</span>
          </button>
        </div>

      </aside>

      <!-- ==============================================
           RIGHT MAIN WORKSPACE (Header + Independent Scroll)
           ============================================== -->
      <div class="user-main-wrapper">
        
        <!-- Top Compact App Header -->
        <header class="user-top-header">
          <div class="user-top-header-left">
            <!-- Mobile Sidebar Hamburger -->
            <button id="user-mobile-hamburger" class="user-header-icon-btn user-mobile-toggle" aria-label="Open Sidebar">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
            
            <div class="user-header-page-meta">
              <h1 class="user-header-page-title">${pageTitle}</h1>
            </div>
          </div>

          <!-- Top Header Right Controls -->
          <div class="user-top-header-right">
            
            <!-- Language Switcher -->
            <button id="user-lang-toggle-btn" class="user-header-icon-btn user-lang-pill" title="Switch Language / ভাষা পরিবর্তন">
              <span class="${currentLang === 'bn' ? 'active font-bold text-emerald-400' : ''}">বাং</span>
              <span class="user-lang-divider">|</span>
              <span class="${currentLang === 'en' ? 'active font-bold text-emerald-400' : ''}">EN</span>
            </button>

            <!-- Theme Toggle -->
            <button id="user-theme-toggle-btn" class="user-header-icon-btn" title="Toggle Theme">
              ${currentTheme === 'dark' ? '☀️' : '🌙'}
            </button>

            <!-- Notification Bell Shortcut -->
            <a href="#/notifications" class="user-header-icon-btn relative" title="${t('nav_notifications') || 'Notifications'}">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
              </svg>
              <span id="user-header-notif-dot" style="display: none; position: absolute; top: 6px; right: 6px; width: 7px; height: 7px; border-radius: 50%; background: #10b981;"></span>
            </a>

            <!-- Return to Public Site -->
            <a href="#/" class="user-header-portal-link" title="Visit Public Home">
              🌐 <span class="hidden sm:inline">Campus Public Site</span>
            </a>

            <!-- User Quick Avatar Dropdown Trigger -->
            <div class="relative" id="user-header-dropdown-wrap">
              <button id="user-header-profile-btn" class="user-header-avatar-btn">
                <div class="w-8 h-8 rounded-lg bg-emerald-600 text-white font-extrabold flex items-center justify-center text-sm shadow">
                  ${userInitial}
                </div>
              </button>
            </div>

          </div>
        </header>

        <!-- Main Content Area -->
        <main class="user-content-area" id="user-content-area">
          ${contentHtml}
        </main>

      </div>

    </div>
  `;
}

/**
 * Initializes sidebar events, drawer toggle, and header controls
 */
export function initUserLayoutEvents() {
  const hamburger = document.getElementById("user-mobile-hamburger");
  const sidebar = document.getElementById("user-sidebar");
  const backdrop = document.getElementById("user-sidebar-backdrop");
  const closeBtn = document.getElementById("user-sidebar-close-btn");

  const openSidebar = () => {
    if (sidebar) sidebar.classList.add("open");
    if (backdrop) backdrop.classList.add("visible");
    document.body.classList.add("sidebar-locked");
  };

  const closeSidebar = () => {
    if (sidebar) sidebar.classList.remove("open");
    if (backdrop) backdrop.classList.remove("visible");
    document.body.classList.remove("sidebar-locked");
  };

  if (hamburger) hamburger.addEventListener("click", openSidebar);
  if (closeBtn) closeBtn.addEventListener("click", closeSidebar);
  if (backdrop) backdrop.addEventListener("click", closeSidebar);

  // Language switcher
  const langBtn = document.getElementById("user-lang-toggle-btn");
  if (langBtn) {
    langBtn.addEventListener("click", () => {
      toggleLang();
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
  }

  // Theme switcher
  const themeBtn = document.getElementById("user-theme-toggle-btn");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      toggleTheme();
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
  }

  // Logout handler
  const logoutBtn = document.getElementById("user-sidebar-logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      try {
        await fetchWithAuth("/api/v1/auth/logout", { method: "POST" });
      } catch (e) {}
      clearAuth();
      window.location.hash = "#/login";
    });
  }

  // Check unread notifications
  if (isAuthenticated()) {
    fetchWithAuth("/api/v1/notifications")
      .then(res => res.ok ? res.json() : [])
      .then(notifs => {
        const unread = (notifs || []).filter(n => !n.is_read).length;
        const dot = document.getElementById("user-header-notif-dot");
        if (dot && unread > 0) dot.style.display = "block";
      })
      .catch(() => {});
  }
}

