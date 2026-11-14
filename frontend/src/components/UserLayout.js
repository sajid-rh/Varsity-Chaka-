import { getUser, clearAuth, fetchWithAuth, isAuthenticated, getAppMode, setAppMode } from "../utils/auth.js";
import { getTheme, toggleTheme } from "../utils/theme.js";
import { getLang, toggleLang, t } from "../utils/i18n.js";

/**
 * Student / User Dashboard Layout Shell Component
 * 
 * Provides:
 *  - Left Sidebar (Fixed / Collapsible on desktop, Slide-in Drawer on mobile)
 *  - Top Application Header with Global Circular Profile Avatar and Fiverr-style Account Dropdown
 *  - Mode Switcher (Passenger / Rider) persisting in application state
 *  - Language & Theme toggles
 *  - Clean Scrollable Main Content Area
 */
export function renderUserLayout(activeRoute = "dashboard", contentHtml = "", pageTitle = "Dashboard") {
  const user = getUser() || {};
  const currentTheme = getTheme();
  const currentLang = getLang();
  const currentMode = getAppMode();

  const role = user.role || "student";
  const isApprovedRider = Boolean(user.is_rider || ["rider", "admin", "superadmin", "super_admin"].includes(role));
  const fullName = user.full_name || user.username || t("dash_user");
  const userInitial = fullName.charAt(0).toUpperCase();
  const userPhoto = user.profile_photo;
  const userIdentifier = user.student_id ? `ID: ${user.student_id}` : (user.email || "student@diu.edu.bd");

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
              ${userPhoto ? `<img src="${userPhoto}" alt="Avatar" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;">` : userInitial}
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

            <!-- ========================================================
                 GLOBAL CIRCULAR PROFILE AVATAR TRIGGER & DROPDOWN MENU
                 ======================================================== -->
            <div style="position: relative;" id="user-header-dropdown-wrap">
              
              <!-- Circular Avatar Trigger -->
              <button type="button" id="user-header-profile-btn" class="user-header-avatar-btn" aria-haspopup="true" aria-expanded="false" title="${fullName}">
                <div class="user-header-avatar-circle">
                  ${userPhoto ? `<img src="${userPhoto}" alt="${fullName}">` : userInitial}
                </div>
                <span class="user-header-status-badge ${user.is_verified ? 'verified' : 'pending'}" title="${user.is_verified ? 'Verified Student' : 'Verification Pending'}"></span>
              </button>

              <!-- Profile Dropdown (Fiverr-style Clean Architecture) -->
              <div id="user-profile-dropdown" class="user-dropdown-menu" role="menu">
                
                <!-- Profile Summary Section -->
                <div class="user-dropdown-header">
                  <div class="user-dropdown-avatar">
                    ${userPhoto ? `<img src="${userPhoto}" alt="${fullName}">` : userInitial}
                  </div>
                  <div class="user-dropdown-user-info">
                    <h4 class="user-dropdown-name">${fullName}</h4>
                    <p class="user-dropdown-sub">${userIdentifier}</p>
                    <span class="user-dropdown-badge ${user.is_verified ? '' : 'pending'}">
                      ${user.is_verified ? '✓ ' + (t("dash_verified_badge") || "Verified") : (t("dash_pending_badge") || "Pending")}
                    </span>
                  </div>
                </div>

                <!-- Mode Switch Section -->
                <div class="user-dropdown-mode-sec">
                  <button type="button" id="dropdown-mode-switch-btn" class="user-dropdown-mode-btn">
                    <span>${currentMode === 'rider' ? '👤 ' + t('menu_switch_to_passenger') : '🏍️ ' + t('menu_switch_to_rider')}</span>
                    <span class="user-dropdown-mode-badge">${currentMode === 'rider' ? t('dash_mode_rider') : t('dash_mode_passenger')}</span>
                  </button>
                </div>

                <!-- Menu Items -->
                <ul class="user-dropdown-links">
                  <li>
                    <a href="#/profile" class="user-dropdown-link" role="menuitem">
                      <span class="icon">👤</span>
                      <span>${t('menu_my_profile')}</span>
                    </a>
                  </li>
                  <li>
                    <a href="#/notifications" class="user-dropdown-link" role="menuitem">
                      <span class="icon">🔔</span>
                      <span>${t('menu_notifications')}</span>
                    </a>
                  </li>
                  <li>
                    <a href="#/account" class="user-dropdown-link" role="menuitem">
                      <span class="icon">⚙️</span>
                      <span>${t('menu_account_settings')}</span>
                    </a>
                  </li>
                </ul>

                <!-- Bottom Settings Area -->
                <div class="user-dropdown-footer">
                  <div class="user-dropdown-setting-row">
                    <span style="font-weight: 600; font-size: 0.78rem;">🌐 ${t('menu_language_label')}</span>
                    <div id="dropdown-lang-pill" class="user-dropdown-pill-toggle">
                      <span class="${currentLang === 'bn' ? 'active' : ''}">বাংলা</span>
                      <span class="${currentLang === 'en' ? 'active' : ''}">English</span>
                    </div>
                  </div>

                  <div class="user-dropdown-setting-row">
                    <span style="font-weight: 600; font-size: 0.78rem;">🌓 ${t('menu_theme_label')}</span>
                    <div id="dropdown-theme-pill" class="user-dropdown-pill-toggle">
                      <span class="${currentTheme === 'light' ? 'active' : ''}">${t('menu_theme_light')}</span>
                      <span class="${currentTheme === 'dark' ? 'active' : ''}">${t('menu_theme_dark')}</span>
                    </div>
                  </div>

                  <button type="button" id="dropdown-logout-btn" class="user-dropdown-logout-btn">
                    <span>🚪</span>
                    <span>${t('menu_sign_out')}</span>
                  </button>
                </div>

              </div>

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
 * Initializes sidebar events, drawer toggle, header controls, and profile dropdown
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

  // Language switcher in header
  const langBtn = document.getElementById("user-lang-toggle-btn");
  if (langBtn) {
    langBtn.addEventListener("click", () => {
      toggleLang();
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
  }

  // Theme switcher in header
  const themeBtn = document.getElementById("user-theme-toggle-btn");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      toggleTheme();
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
  }

  // Logout handler in sidebar
  const logoutBtn = document.getElementById("user-sidebar-logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", handleLogout);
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

  // ========================================================
  // PROFILE DROPDOWN EVENTS (Fiverr interaction style)
  // ========================================================
  initProfileDropdownEvents();
}

function initProfileDropdownEvents() {
  const profileBtn = document.getElementById("user-header-profile-btn");
  const dropdown = document.getElementById("user-profile-dropdown");
  const modeSwitchBtn = document.getElementById("dropdown-mode-switch-btn");
  const langPill = document.getElementById("dropdown-lang-pill");
  const themePill = document.getElementById("dropdown-theme-pill");
  const dropdownLogoutBtn = document.getElementById("dropdown-logout-btn");

  if (!profileBtn || !dropdown) return;

  const toggleDropdown = () => {
    const isOpen = dropdown.classList.contains("open");
    if (isOpen) {
      closeDropdown();
    } else {
      openDropdown();
    }
  };

  const openDropdown = () => {
    dropdown.classList.add("open");
    profileBtn.setAttribute("aria-expanded", "true");
  };

  const closeDropdown = () => {
    dropdown.classList.remove("open");
    profileBtn.setAttribute("aria-expanded", "false");
  };

  profileBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleDropdown();
  });

  // Close on outside click
  document.addEventListener("click", (e) => {
    if (!dropdown.contains(e.target) && !profileBtn.contains(e.target)) {
      closeDropdown();
    }
  });

  // Close on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && dropdown.classList.contains("open")) {
      closeDropdown();
      profileBtn.focus();
    }
  });

  // Mode Switch in Dropdown
  if (modeSwitchBtn) {
    modeSwitchBtn.addEventListener("click", () => {
      const user = getUser() || {};
      const role = user.role || 'student';
      const isApprovedRider = Boolean(user.is_rider || ["rider", "admin", "superadmin", "super_admin"].includes(role));
      const currentMode = getAppMode();

      if (currentMode === 'passenger') {
        if (!isApprovedRider) {
          closeDropdown();
          window.location.hash = "#/become-a-rider";
          return;
        }
        setAppMode('rider');
      } else {
        setAppMode('passenger');
      }

      closeDropdown();
      // Re-trigger view update
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
  }

  // Language Pill inside Dropdown
  if (langPill) {
    langPill.addEventListener("click", () => {
      toggleLang();
      closeDropdown();
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
  }

  // Theme Pill inside Dropdown
  if (themePill) {
    themePill.addEventListener("click", () => {
      toggleTheme();
      closeDropdown();
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
  }

  // Logout inside Dropdown
  if (dropdownLogoutBtn) {
    dropdownLogoutBtn.addEventListener("click", handleLogout);
  }
}

async function handleLogout() {
  try {
    await fetchWithAuth("/api/v1/auth/logout", { method: "POST" });
  } catch (e) {}
  clearAuth();
  window.location.hash = "#/login";
}
