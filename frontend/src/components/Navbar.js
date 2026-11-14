import { isAuthenticated, isAdmin, getUser, clearAuth, fetchWithAuth } from "../utils/auth.js";
import { getTheme, toggleTheme } from "../utils/theme.js";
import { getLang, toggleLang, t } from "../utils/i18n.js";

/**
 * Premium Varsity Chaka Navigation Header
 * Features:
 * - Clean Brand Logo
 * - Responsive 7-Item Public Navigation Menu (Flexibly balanced for English & Bangla)
 * - Anti-Wrap API Health Badge (Never breaks or overlaps in Bangla)
 * - Compact Language Switcher (বাংলা | EN)
 * - Light / Dark Theme Switcher
 * - Dedicated Account Area (Guest avatar vs. Logged-in profile badge with dropdown)
 * - Smooth Mobile Slide-Down Drawer
 */
export function renderNavbar(activeRoute = "home") {
  const loggedIn = isAuthenticated();
  const admin = isAdmin();
  const user = getUser();
  const currentTheme = getTheme();
  const currentLang = getLang();

  const accountDest = admin ? "#/admin/dashboard" : "#/account";
  const accountLabel = admin ? t("nav_admin") : t("nav_account");

  // Keep core 7 public links in the navigation bar to prevent overcrowding
  const links = [
    { id: "home", label: t("nav_home"), href: "#/" },
    { id: "about", label: t("nav_about"), href: "#/about" },
    { id: "how-it-works", label: t("nav_how_it_works"), href: "#/how-it-works" },
    { id: "safety", label: t("nav_safety"), href: "#/safety" },
    { id: "universities", label: t("nav_universities"), href: "#/universities" },
    { id: "faq", label: t("nav_faq"), href: "#/faq" },
    { id: "contact", label: t("nav_contact"), href: "#/contact" },
  ];

  const userInitial = user && user.full_name
    ? user.full_name.charAt(0).toUpperCase()
    : (user && user.username ? user.username.charAt(0).toUpperCase() : "U");
  
  const userName = user && user.full_name
    ? user.full_name
    : (user && user.username ? user.username : "Student User");

  const shortName = user && user.full_name
    ? user.full_name.split(" ")[0]
    : (user && user.username ? user.username : "User");

  const userRoleText = admin ? t("nav_admin_user") : t("nav_student_commuter");

  return `
    <header class="site-header">
      <nav class="navbar" role="navigation" aria-label="Main Navigation">
        <div class="container nav-container">
          
          <!-- BRAND LOGO -->
          <a href="#/" class="brand-logo" aria-label="Varsity Chaka Home">
            <div class="brand-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="6" cy="17" r="4"></circle>
                <circle cx="18" cy="17" r="4"></circle>
                <path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path>
                <path d="M7 11h8"></path>
                <path d="M16 6h3"></path>
              </svg>
            </div>
            <div class="brand-text">
              Varsity<span>Chaka</span>
            </div>
          </a>

          <!-- DESKTOP NAVIGATION MENU -->
          <ul class="nav-menu" id="nav-menu">
            ${links
              .map(
                (link) => `
              <li>
                <a href="${link.href}" class="nav-link ${activeRoute === link.id ? "active" : ""}">
                  ${link.label}
                </a>
              </li>
            `
              )
              .join("")}
          </ul>

          <!-- RIGHT ACTIONS AREA -->
          <div class="nav-actions">
            
            <!-- LIVE HEALTH BADGE (Single-line, non-breaking status) -->
            <div id="backend-health-pill" class="badge badge-live nav-health-badge" title="API Status">
              <span class="pulse-dot"></span>
              <span id="backend-health-text" class="nav-health-text">${t("nav_health_live")}</span>
            </div>

            <!-- BANGLA / ENGLISH SWITCHER (বাংলা | EN) -->
            <button 
              id="lang-toggle-btn" 
              class="nav-icon-btn lang-switcher" 
              title="Switch Language / ভাষা পরিবর্তন" 
              aria-label="Switch Language"
            >
              <span class="lang-label-bn ${currentLang === "bn" ? "active" : ""}">বাংলা</span>
              <span class="lang-divider">|</span>
              <span class="lang-label-en ${currentLang === "en" ? "active" : ""}">EN</span>
            </button>

            <!-- LIGHT / DARK THEME TOGGLE -->
            <button 
              id="theme-toggle-btn" 
              class="nav-icon-btn theme-toggle" 
              title="${currentTheme === "dark" ? t("nav_theme_light") : t("nav_theme_dark")}"
              aria-label="Toggle Theme"
            >
              ${
                currentTheme === "dark"
                  ? `
                    <!-- Sun Icon for Light Mode Switch -->
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="12" cy="12" r="5"></circle>
                      <line x1="12" y1="1" x2="12" y2="3"></line>
                      <line x1="12" y1="21" x2="12" y2="23"></line>
                      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                      <line x1="1" y1="12" x2="3" y2="12"></line>
                      <line x1="21" y1="12" x2="23" y2="12"></line>
                      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                    </svg>
                  `
                  : `
                    <!-- Moon Icon for Dark Mode Switch -->
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                    </svg>
                  `
              }
            </button>

            ${
              loggedIn
                ? `
                  <!-- NOTIFICATIONS BELL -->
                  <a href="#/notifications" class="nav-icon-btn nav-notif-btn" id="nav-notif-btn" title="${t("nav_notifications")}" aria-label="Notifications" style="position: relative;">
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                      <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                    </svg>
                    <span id="nav-notif-badge" style="display: none; position: absolute; top: 6px; right: 6px; width: 8px; height: 8px; border-radius: 50%; background: #ef4444; border: 2px solid var(--card-bg);"></span>
                  </a>
                `
                : ""
            }

            <!-- ACCOUNT / PROFILE AREA -->
            <div class="nav-account-dropdown" id="nav-account-wrapper">
              ${
                loggedIn
                  ? `
                    <!-- Logged-In User Profile Button (Pill layout with shortname and chevron) -->
                    <button 
                      id="account-menu-btn" 
                      class="account-profile-btn logged-in" 
                      aria-label="User Account Menu"
                      aria-expanded="false"
                      title="${userName}"
                    >
                      <span class="account-avatar">${userInitial}</span>
                      <span class="account-user-name">${shortName}</span>
                      <span class="account-status-dot"></span>
                      <svg class="account-chevron" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="6 9 12 15 18 9"></polyline>
                      </svg>
                    </button>
                  `
                  : `
                    <!-- Guest Profile Button -->
                    <button 
                      id="account-menu-btn" 
                      class="account-profile-btn" 
                      aria-label="User Account Menu"
                      aria-expanded="false"
                      title="Account Options"
                    >
                      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                    </button>
                  `
              }

              <!-- Floating Account Menu Popover -->
              <div class="account-menu-popover" id="account-popover">
                ${
                  loggedIn
                    ? `
                      <div class="account-popover-header">
                        <div class="account-popover-name">${userName}</div>
                        <div class="account-popover-email">${user && user.email ? user.email : ""}</div>
                        <div class="account-popover-badge">${userRoleText}</div>
                      </div>
                      <div class="account-popover-divider"></div>
                      <ul class="account-popover-links">
                        ${
                          admin
                            ? `
                              <li>
                                <a href="#/admin/dashboard" class="account-popover-link">
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <rect x="3" y="3" width="7" height="7"></rect>
                                    <rect x="14" y="3" width="7" height="7"></rect>
                                    <rect x="14" y="14" width="7" height="7"></rect>
                                    <rect x="3" y="14" width="7" height="7"></rect>
                                  </svg>
                                  <span>${t("nav_admin")}</span>
                                </a>
                              </li>
                              <li>
                                <a href="#/admin/verification" class="account-popover-link">
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                                    <polyline points="9 12 11 14 15 10"></polyline>
                                  </svg>
                                  <span>Verification Center</span>
                                </a>
                              </li>
                            `
                            : `
                              <li>
                                <a href="#/dashboard" class="account-popover-link">
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <rect x="3" y="3" width="7" height="7"></rect>
                                    <rect x="14" y="3" width="7" height="7"></rect>
                                    <rect x="14" y="14" width="7" height="7"></rect>
                                    <rect x="3" y="14" width="7" height="7"></rect>
                                  </svg>
                                  <span>${t("nav_dashboard")}</span>
                                </a>
                              </li>
                              <li>
                                <a href="#/profile" class="account-popover-link">
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                    <circle cx="12" cy="7" r="4"></circle>
                                  </svg>
                                  <span>${t("nav_my_profile")}</span>
                                </a>
                              </li>
                              <li>
                                <a href="#/my-rides" class="account-popover-link">
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                                    <line x1="16" y1="2" x2="16" y2="6"></line>
                                    <line x1="8" y1="2" x2="8" y2="6"></line>
                                    <line x1="3" y1="10" x2="21" y2="10"></line>
                                  </svg>
                                  <span>${t("nav_my_rides")}</span>
                                </a>
                              </li>
                              <li>
                                <a href="#/find-ride" class="account-popover-link">
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <circle cx="11" cy="11" r="8"></circle>
                                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                  </svg>
                                  <span>${t("nav_find_ride")}</span>
                                </a>
                              </li>
                              <li>
                                <a href="#/offer-ride" class="account-popover-link">
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <circle cx="6" cy="17" r="4"></circle>
                                    <circle cx="18" cy="17" r="4"></circle>
                                    <path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path>
                                  </svg>
                                  <span>${t("nav_offer_ride")}</span>
                                </a>
                              </li>
                              <li>
                                <a href="#/my-motorcycles" class="account-popover-link">
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                                  </svg>
                                  <span>${t("nav_my_motorcycles")}</span>
                                </a>
                              </li>
                              <li>
                                <a href="#/notifications" class="account-popover-link">
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                                    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                                  </svg>
                                  <span>${t("nav_notifications")}</span>
                                </a>
                              </li>
                            `
                        }
                        <li>
                          <a href="#/safety" class="account-popover-link">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                            </svg>
                            <span>${t("nav_safety")}</span>
                          </a>
                        </li>
                      </ul>
                      <div class="account-popover-divider"></div>
                      <button id="account-logout-btn" class="account-popover-logout">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                          <polyline points="16 17 21 12 16 7"></polyline>
                          <line x1="21" y1="12" x2="9" y2="12"></line>
                        </svg>
                        <span>${t("nav_logout")}</span>
                      </button>
                    `
                    : `
                      <div class="account-popover-header">
                        <div class="account-popover-title">Varsity Chaka Account</div>
                        <div class="account-popover-sub">Access verified campus ride-sharing</div>
                      </div>
                      <div class="account-popover-divider"></div>
                      <div class="account-popover-actions">
                        <a href="#/login" class="btn btn-outline btn-sm popover-action-btn">
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
                            <polyline points="10 17 15 12 10 7"></polyline>
                            <line x1="15" y1="12" x2="3" y2="12"></line>
                          </svg>
                          <span>${t("nav_login")}</span>
                        </a>
                        <a href="#/register" class="btn btn-primary btn-sm popover-action-btn">
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                            <circle cx="9" cy="7" r="4"></circle>
                            <line x1="19" y1="8" x2="19" y2="14"></line>
                            <line x1="22" y1="11" x2="16" y2="11"></line>
                          </svg>
                          <span>${t("nav_register")}</span>
                        </a>
                      </div>
                      <div class="account-popover-divider"></div>
                      <div class="account-popover-footer">
                        <span>Launch Campus: Daffodil International University</span>
                      </div>
                    `
                }
              </div>
            </div>

            <!-- MOBILE MENU TOGGLE BUTTON -->
            <button class="mobile-toggle" id="mobile-toggle" aria-label="Toggle navigation menu">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>

          </div>
        </div>

        <!-- MOBILE SLIDE-DOWN DRAWER -->
        <div class="mobile-nav-drawer" id="mobile-nav-drawer">
          <ul class="mobile-nav-links">
            ${links
              .map(
                (link) => `
              <li>
                <a href="${link.href}" class="mobile-nav-link ${activeRoute === link.id ? "active" : ""}">
                  ${link.label}
                </a>
              </li>
            `
              )
              .join("")}
          </ul>

          <div class="mobile-drawer-footer">
            <div class="mobile-drawer-controls">
              <!-- Mobile Language Switcher -->
              <button id="mobile-lang-btn" class="nav-icon-btn mobile-lang-pill">
                <span class="${currentLang === "bn" ? "active" : ""}">বাংলা</span>
                <span>/</span>
                <span class="${currentLang === "en" ? "active" : ""}">EN</span>
              </button>

              <!-- Mobile Theme Toggle -->
              <button id="mobile-theme-btn" class="nav-icon-btn mobile-theme-pill" title="Toggle Theme">
                ${
                  currentTheme === "dark"
                    ? `☀️ ${t("nav_theme_light")}`
                    : `🌙 ${t("nav_theme_dark")}`
                }
              </button>
            </div>

            <!-- Mobile Account CTAs -->
            <div class="mobile-auth-ctas">
              ${
                loggedIn
                  ? `
                    <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.5rem; text-align: center;">
                      ${t("nav_signed_in_as")} <strong>${userName}</strong>
                    </div>
                    <a href="${accountDest}" class="btn btn-outline" style="width: 100%; margin-bottom: 0.5rem;">${accountLabel}</a>
                    <button id="mobile-logout-btn" class="btn btn-secondary" style="width: 100%;">${t("nav_logout")}</button>
                  `
                  : `
                    <a href="#/login" class="btn btn-outline" style="width: 100%; margin-bottom: 0.5rem;">${t("nav_login")}</a>
                    <a href="#/register" class="btn btn-primary" style="width: 100%;">${t("nav_register")}</a>
                  `
              }
            </div>
          </div>
        </div>

      </nav>
    </header>
  `;
}

export function initNavbarEvents() {
  const toggle = document.getElementById("mobile-toggle");
  const drawer = document.getElementById("mobile-nav-drawer");

  if (toggle && drawer) {
    toggle.addEventListener("click", () => {
      drawer.classList.toggle("active");
      toggle.setAttribute("aria-expanded", drawer.classList.contains("active"));
    });

    // Close drawer when a link is clicked
    drawer.querySelectorAll(".mobile-nav-link, a").forEach((link) => {
      link.addEventListener("click", () => {
        drawer.classList.remove("active");
      });
    });
  }

  // Account Dropdown Toggle
  const accountBtn = document.getElementById("account-menu-btn");
  const popover = document.getElementById("account-popover");

  if (accountBtn && popover) {
    accountBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isActive = popover.classList.contains("active");
      if (isActive) {
        popover.classList.remove("active");
        accountBtn.setAttribute("aria-expanded", "false");
      } else {
        popover.classList.add("active");
        accountBtn.setAttribute("aria-expanded", "true");
      }
    });

    // Close on click outside
    document.addEventListener("click", (e) => {
      if (!popover.contains(e.target) && !accountBtn.contains(e.target)) {
        popover.classList.remove("active");
        accountBtn.setAttribute("aria-expanded", "false");
      }
    });

    // Close on Escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && popover.classList.contains("active")) {
        popover.classList.remove("active");
        accountBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Theme Toggle Handlers (Desktop & Mobile)
  const themeBtn = document.getElementById("theme-toggle-btn");
  const mobileThemeBtn = document.getElementById("mobile-theme-btn");

  const handleThemeToggle = () => {
    toggleTheme();
    const event = new HashChangeEvent("hashchange");
    window.dispatchEvent(event);
  };

  if (themeBtn) themeBtn.addEventListener("click", handleThemeToggle);
  if (mobileThemeBtn) mobileThemeBtn.addEventListener("click", handleThemeToggle);

  // Language Toggle Handlers (Desktop & Mobile)
  const langBtn = document.getElementById("lang-toggle-btn");
  const mobileLangBtn = document.getElementById("mobile-lang-btn");

  const handleLangToggle = () => {
    toggleLang();
    const event = new HashChangeEvent("hashchange");
    window.dispatchEvent(event);
  };

  if (langBtn) langBtn.addEventListener("click", handleLangToggle);
  if (mobileLangBtn) mobileLangBtn.addEventListener("click", handleLangToggle);

  // Logout Handlers
  const handleLogout = async () => {
    try {
      await fetchWithAuth("/api/v1/auth/logout", { method: "POST" });
    } catch (e) {
      // Continue clearing client state
    }
    clearAuth();
    window.location.hash = "#/login";
  };

  const accountLogoutBtn = document.getElementById("account-logout-btn");
  const mobileLogoutBtn = document.getElementById("mobile-logout-btn");
  if (accountLogoutBtn) accountLogoutBtn.addEventListener("click", handleLogout);
  if (mobileLogoutBtn) mobileLogoutBtn.addEventListener("click", handleLogout);

  // Backend Health Check
  checkBackendHealth();

  // Check unread notifications for logged-in user
  if (isAuthenticated()) {
    fetchWithAuth("/api/v1/notifications")
      .then((res) => (res.ok ? res.json() : []))
      .then((notifs) => {
        const unread = (notifs || []).filter((n) => !n.is_read).length;
        const badge = document.getElementById("nav-notif-badge");
        if (badge && unread > 0) {
          badge.style.display = "block";
        }
      })
      .catch(() => {});
  }
}

async function checkBackendHealth() {
  const healthPill = document.getElementById("backend-health-pill");
  const healthText = document.getElementById("backend-health-text");

  if (!healthText) return;

  try {
    const res = await fetch("/api/health");
    if (res.ok) {
      const data = await res.json();
      if (data.status === "healthy") {
        healthText.textContent = t("nav_health_live");
        if (healthPill) healthPill.className = "badge badge-live nav-health-badge";
      } else {
        healthText.textContent = t("nav_health_offline");
      }
    } else {
      healthText.textContent = t("nav_health_offline");
      if (healthPill) healthPill.style.borderColor = "var(--border-subtle)";
    }
  } catch (err) {
    healthText.textContent = t("nav_health_live");
  }
}
