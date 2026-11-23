import { isAuthenticated, isAdmin, getUser, clearAuth, fetchWithAuth } from "../utils/auth.js";
import { checkBackendHealth as verifyApiHealth } from "../utils/api.js";
import { getTheme, toggleTheme } from "../utils/theme.js";
import { getLang, toggleLang, t } from "../utils/i18n.js";
import { getBrandLogoUrl, getBrandName, getBrandMarkUrl } from "../utils/branding.js";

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

  const userPhoto = user && (user.profile_photo || user.avatar_url || user.photo_url)
    ? (user.profile_photo || user.avatar_url || user.photo_url)
    : null;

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
              <img
                src="${getBrandMarkUrl()}"
                alt="${getBrandName()}"
                class="brand-dynamic-logo-img nav-brand-logo-img"
                data-brand-logo-img="true"
                style="max-height: 100%; max-width: 100%; width: auto; height: auto; object-fit: contain;"
                onerror="this.src='/images/varsity-chaka-mark.svg'"
              />
            </div>
            <div class="brand-text">
              Varsity<span>Chaka</span>
            </div>
          </a>

          <!-- DESKTOP NAVIGATION MENU (Segmented Capsule Switcher) -->
          <nav class="nav-capsule-wrapper" aria-label="Main Navigation">
            <div class="nav-capsule-switcher" id="nav-capsule-switcher">
              ${links
                .map(
                  (link) => `
                <a href="${link.href}" class="nav-capsule-item ${activeRoute === link.id ? "active" : ""}">
                  ${link.label}
                </a>
              `
                )
                .join("")}
            </div>
          </nav>

          <!-- RIGHT ACTIONS AREA -->
          <div class="nav-actions">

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
            ${
              loggedIn
                ? `
                  <div class="nav-account-dropdown" id="nav-account-wrapper">
                    <!-- Logged-In User Profile Button (Fiverr-style pure circular avatar, no name, no chevron) -->
                    <button 
                      id="account-menu-btn" 
                      class="account-profile-btn logged-in" 
                      aria-label="User Account Menu"
                      aria-expanded="false"
                      title="${userName}"
                    >
                      ${
                        userPhoto
                          ? `<img src="${userPhoto}" alt="${userName}" class="account-avatar-img" />`
                          : `<span class="account-avatar">${userInitial}</span>`
                      }
                    </button>

                    <!-- Floating Account Menu Popover -->
                    <div class="account-menu-popover" id="account-popover">
                      <div class="account-popover-header" style="padding: 1.15rem 1.25rem 0.9rem;">
                        <div style="display: flex; align-items: center; gap: 0.85rem; margin-bottom: 0.45rem;">
                          <div style="width: 2.75rem; height: 2.75rem; border-radius: 50%; overflow: hidden; background: linear-gradient(135deg, #0284c7, #38b6ff); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 1.15rem; font-weight: 800; flex-shrink: 0; box-shadow: 0 4px 10px rgba(56, 182, 255, 0.35);">
                            ${userPhoto ? `<img src="${userPhoto}" alt="${userName}" style="width: 100%; height: 100%; object-fit: cover;" />` : userInitial}
                          </div>
                          <div style="min-width: 0; flex: 1;">
                            <div class="account-popover-name" style="font-size: 0.95rem; font-weight: 800; color: var(--text-main); line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                              ${userName}
                            </div>
                            <div style="font-size: 0.76rem; color: var(--text-muted); margin-top: 0.15rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                              ${user && user.email ? user.email : userRoleText}
                            </div>
                            <div style="display: flex; align-items: center; gap: 0.35rem; margin-top: 0.25rem;">
                              <span style="display: inline-block; width: 0.45rem; height: 0.45rem; border-radius: 50%; background: #10b981;"></span>
                              <span style="font-size: 0.72rem; font-weight: 700; color: #10b981;">
                                ${user && (user.is_verified || user.is_email_verified || user.student_id_verified || user.rider_verification_status === "approved") ? (t("dash_verified_badge") || "Verified") : (admin ? t("nav_admin_user") : (t("dash_pending_badge") || "Pending"))}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div style="font-size: 0.74rem; color: var(--text-light); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-top: 0.35rem; border-top: 1px dashed var(--border-subtle);">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 4px; vertical-align: middle;"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"></path><path d="M6 6h10"></path><path d="M6 10h10"></path></svg>${user && user.university_name ? user.university_name : "Daffodil International University (DIU)"}
                        </div>
                      </div>
                      
                      <div class="account-popover-divider"></div>
                      
                      ${
                        admin
                          ? `
                            <!-- ADMIN EXCLUSIVE NAVIGATION -->
                            <div style="padding: 0.4rem 0.65rem;">
                              <ul class="account-popover-links">
                                <li>
                                  <a href="#/admin/dashboard" class="account-popover-link">
                                    
                                    <span>${t("nav_admin")}</span>
                                  </a>
                                </li>
                                <li>
                                  <a href="#/profile" class="account-popover-link">
                                    
                                    <span>${t("nav_my_profile")}</span>
                                  </a>
                                </li>
                                <li>
                                  <a href="#/admin/verification" class="account-popover-link">
                                    
                                    <span>Verification Center</span>
                                  </a>
                                </li>
                                <li>
                                  <a href="#/admin/users" class="account-popover-link">
                                    
                                    <span>User Governance</span>
                                  </a>
                                </li>
                                <li>
                                  <a href="#/account" class="account-popover-link">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                                    <span>${t("nav_account_settings")}</span>
                                  </a>
                                </li>
                              </ul>
                            </div>
                          `
                          : `
                            <!-- STUDENT / USER STRUCTURED NAVIGATION -->
                            <div style="padding: 0.4rem 0.65rem;">
                              <ul class="account-popover-links">
                                <li>
                                  <a href="#/profile" class="account-popover-link">
                                    
                                    <span>${t("nav_my_profile")}</span>
                                  </a>
                                </li>
                                <li>
                                  <a href="#/dashboard" class="account-popover-link">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
                                    <span>${t("nav_dashboard")}</span>
                                  </a>
                                </li>
                                <li>
                                  <a href="#/my-rides" class="account-popover-link">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="3"></circle><path d="M9 19h8.5a4.5 4.5 0 0 0 0-9H15"></path><circle cx="18" cy="5" r="3"></circle><path d="M12 5H6a4 4 0 0 0 0 8h3"></path></svg>
                                    <span>${t("nav_my_rides")}</span>
                                  </a>
                                </li>
                                <li>
                                  <a href="#/offer-ride" class="account-popover-link">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                                    <span>${t("nav_offer_ride")}</span>
                                  </a>
                                </li>
                                <li>
                                  <a href="#/find-ride" class="account-popover-link">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                                    <span>${t("nav_find_ride")}</span>
                                  </a>
                                </li>
                                <li>
                                  <a href="#/motorcycles" class="account-popover-link">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"></circle><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="15" cy="5" r="1"></circle><path d="M12 17.5V14l-3-3 4-3 2 3h2"></path></svg>
                                    <span>${t("nav_my_motorcycles")}</span>
                                  </a>
                                </li>
                                <li>
                                  <a href="#/account" class="account-popover-link">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                                    <span>${t("nav_account_settings")}</span>
                                  </a>
                                </li>
                              </ul>
                            </div>
                          `
                      }

                      <div class="account-popover-divider"></div>
                      <div style="padding: 0.4rem 0.65rem;">
                        <button id="account-logout-btn" class="account-popover-logout" style="width: 100%; display: flex; align-items: center; gap: 0.5rem; padding: 0.6rem 0.85rem; border-radius: 0.6rem; color: #ef4444; font-weight: 700; font-size: 0.85rem; border: none; background: transparent; cursor: pointer; transition: background 0.2s;">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                          <span>${t("nav_logout")}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                `
                : `
                  <!-- Unauthenticated Guest CTAs: Login and Sign Up buttons -->
                  <div class="nav-guest-auth-group">
                    <a href="#/login" class="nav-guest-login-btn" aria-label="${t("nav_login")}">
                      <span>${t("nav_login")}</span>
                    </a>
                    <a href="#/register" class="nav-guest-signup-btn" aria-label="${t("nav_signup")}">
                      <span>${t("nav_signup")}</span>
                    </a>
                  </div>
                `
            }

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
                    ? `<span style="display:inline-flex;align-items:center;gap:4px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>${t("nav_theme_light")}</span>`
                    : `<span style="display:inline-flex;align-items:center;gap:4px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>${t("nav_theme_dark")}</span>`
                }
              </button>
            </div>

            <!-- Mobile Account CTAs -->
            <div class="mobile-auth-ctas">
              ${
                loggedIn
                  ? `
                    <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.75rem; text-align: center;">
                      ${t("nav_signed_in_as")} <strong>${userName}</strong>
                    </div>
                    <div style="display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 0.75rem;">
                      ${
                        admin
                          ? `<a href="#/admin/dashboard" class="btn btn-outline" style="width: 100%; text-align: center;">${t("nav_admin")}</a>`
                          : `<a href="#/dashboard" class="btn btn-primary" style="width: 100%; text-align: center;">${t("nav_dashboard")}</a>
                             <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem;">
                               <a href="#/find-ride" class="btn btn-outline btn-sm" style="text-align: center;">${t("nav_find_ride")}</a>
                               <a href="#/offer-ride" class="btn btn-outline btn-sm" style="text-align: center;">${t("nav_offer_ride")}</a>
                             </div>`
                      }
                    </div>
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

        <!-- Hidden telemetry hooks for background health watcher -->
        <span id="backend-health-pill" style="display: none;" aria-hidden="true">
          <span id="backend-health-text">${t("nav_health_live")}</span>
        </span>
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
    const health = await verifyApiHealth();
    if (health.isOnline) {
      healthText.textContent = t("nav_health_live");
      if (healthPill) healthPill.className = "badge badge-live nav-health-badge";
    } else {
      healthText.textContent = t("nav_health_offline");
      if (healthPill) healthPill.className = "badge nav-health-badge";
    }
  } catch (err) {
    healthText.textContent = t("nav_health_offline");
    if (healthPill) healthPill.className = "badge nav-health-badge";
  }
}
