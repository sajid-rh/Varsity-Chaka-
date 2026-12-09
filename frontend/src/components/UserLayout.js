import { getUser, clearAuth, fetchWithAuth, isAuthenticated, getAppMode, setAppMode } from "../utils/auth.js";
import { getTheme, setTheme, toggleTheme } from "../utils/theme.js";
import { t } from "../utils/i18n.js";
import { getBrandLogoUrl, getBrandName, getBrandMarkUrl } from "../utils/branding.js";
import { setupAvatarUpload } from "../utils/avatarUpload.js";
import { modernAlert } from "../utils/modalDialog.js";
import {
  sortNotificationsNewest,
  maybeShowNotifToast,
  renderBellPopoverList,
  markNotificationsChecked,
  syncAllNotifCountBadges,
} from "../utils/notificationsUi.js";
import { initLiquidClickUi } from "../utils/liquidClickUi.js";
import { initGlobalTripSimulation, syncGlobalTripLifecycle } from "../utils/tripSimulation.js";

const getThemeIconSvg = (theme) => theme === 'dark' 
  ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`
  : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;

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
  const currentMode = getAppMode();

  const isCollapsed = localStorage.getItem("varsity_user_sidebar_collapsed") === "true";

  const role = user.role || "student";
  const isApprovedRider = Boolean(
    (user.is_rider && user.rider_verification_status === "approved") ||
    ["admin", "superadmin", "super_admin"].includes(role)
  );
  const isUserVerified = Boolean(
    user.is_verified ||
    user.is_email_verified ||
    user.student_id_verified ||
    isApprovedRider
  );
  const fullName = user.full_name || user.username || t("dash_user");
  const userInitial = fullName.charAt(0).toUpperCase();
  const userPhoto = user.profile_photo;
  const userIdentifier = user.student_id ? `ID: ${user.student_id}` : (user.email || "student@diu.edu.bd");

  // Navigation Group Structure based on active operational mode
  const isAdminUser = ["admin", "superadmin", "super_admin"].includes(role);
  const isRiderActive = Boolean(currentMode === "rider" && (user.is_rider || isAdminUser));
  const isPassengerRestricted = Boolean(!isAdminUser && user.is_rider && !user.is_passenger);

  const navSvgIcons = {
    dashboard: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>`,
    "find-ride": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`,
    "live-map": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon><line x1="8" y1="2" x2="8" y2="18"></line><line x1="16" y1="6" x2="16" y2="22"></line></svg>`,
    "my-bookings": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>`,
    "upcoming-rides": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line><path d="m9 16 2 2 4-4"></path></svg>`,
    "ride-history": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 8 12 12 14 14"></polyline><path d="M3.05 11a9 9 0 0 1 .5-2m-.5 2h4m-4 0V7"></path></svg>`,
    "saved-routes": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="3"></circle><path d="M9 19h8.5a4.5 4.5 0 0 0 0-9H15"></path><circle cx="18" cy="5" r="3"></circle><path d="M12 5H6a4 4 0 0 0 0 8h3"></path></svg>`,
    notifications: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>`,
    "messages-support": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`,
    "my-contributions": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg>`,
    "trip-expenses": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>`,
    "my-reviews": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`,
    "safety-center": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,
    "emergency-contacts": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>`,
    "report-incident": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
    profile: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`,
    "student-verification": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="7"></circle><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline></svg>`,
    account: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>`,
    "help-faqs": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
    "contact-support": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path></svg>`,
    "offer-ride": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>`,
    "passenger-requests": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="18" y1="8" x2="23" y2="13"></line><line x1="23" y1="8" x2="18" y2="13"></line></svg>`,
    "my-offered-rides": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`,
    "booking-requests": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect><path d="m9 14 2 2 4-4"></path></svg>`,
    "upcoming-trips": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
    "active-trips": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"></polygon></svg>`,
    "trip-history": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 8 12 12 14 14"></polyline><path d="M3.05 11a9 9 0 0 1 .5-2m-.5 2h4m-4 0V7"></path></svg>`,
    "my-motorcycles": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="17" r="4"></circle><circle cx="18" cy="17" r="4"></circle><path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path></svg>`,
    "vehicle-documents": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>`,
    "rider-verification": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><polyline points="9 12 11 14 15 10"></polyline></svg>`,
    "rider-messages": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`,
    "fuel-contributions": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg>`,
    "payment-collected": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"></path><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"></path><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"></path></svg>`,
    "rider-expenses": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>`,
    "rider-reviews": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`,
    "rider-safety": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,
    "rider-emergency-contacts": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>`,
    "rider-report-incident": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
    "rider-help-faqs": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
    "rider-contact-support": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path></svg>`,
    "my-rides": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="3"></circle><path d="M9 19h8.5a4.5 4.5 0 0 0 0-9H15"></path><circle cx="18" cy="5" r="3"></circle><path d="M12 5H6a4 4 0 0 0 0 8h3"></path></svg>`,
    "become-a-rider": `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,
  };

  const navGroups = isRiderActive
    ? [
      {
        groupTitle: t("nav_group_main") || "MAIN",
        items: [
          {
            id: "dashboard",
            label: t("nav_dashboard") || "Dashboard",
            href: "#/dashboard",
            icon: navSvgIcons.dashboard,
          },
        ],
      },
      {
        groupTitle: t("nav_group_rider_dispatch") || "RIDER DISPATCH",
        items: [
          {
            id: "booking-requests",
            label: t("nav_booking_requests") || "Booking Requests",
            href: "#/booking-requests",
            icon: navSvgIcons["booking-requests"],
          },
          {
            id: "upcoming-trips",
            label: t("nav_upcoming_trips") || "Upcoming Trips",
            href: "#/upcoming-trips",
            icon: navSvgIcons["upcoming-trips"],
          },
          {
            id: "messages",
            label: "Messages",
            href: "#/messages",
            icon: navSvgIcons["rider-messages"],
          },
        ],
      },
      {
        groupTitle: t("nav_group_cost_sharing") || "FARE SHARING",
        items: [
          {
            id: "fuel-contributions",
            label: t("nav_fuel_contributions") || "Fuel Contributions",
            href: "#/fuel-contributions",
            icon: navSvgIcons["fuel-contributions"],
          },
          {
            id: "payment-collected",
            label: "Fair Collected",
            href: "#/payment-collected",
            icon: navSvgIcons["payment-collected"],
          },
        ],
      },
    ]
    : [
      {
        groupTitle: t("nav_group_main") || "MAIN",
        items: [
          {
            id: "dashboard",
            label: t("nav_dashboard") || "Dashboard",
            href: "#/dashboard",
            icon: navSvgIcons.dashboard,
          },
          {
            id: "live-map",
            label: t("nav_live_map") || "Live Ride Map",
            href: "#/live-map",
            icon: navSvgIcons["live-map"],
          },
        ],
      },
      {
        groupTitle: t("nav_group_my_journeys") || "MY JOURNEYS",
        items: [
          {
            id: "upcoming-rides",
            label: t("nav_upcoming_rides") || "Upcoming Rides",
            href: "#/upcoming-rides",
            icon: navSvgIcons["upcoming-rides"],
          },
          {
            id: "ride-history",
            label: t("nav_ride_history") || "Ride History",
            href: "#/ride-history",
            icon: navSvgIcons["ride-history"],
          },
          {
            id: "messages",
            label: "Messages",
            href: "#/messages",
            icon: navSvgIcons["messages-support"],
          },
        ],
      },
      {
        groupTitle: t("nav_group_cost_sharing") || "FARE SHARING",
        items: [
          {
            id: "checkout",
            label: "Payment",
            href: "#/checkout",
            icon: navSvgIcons["my-contributions"],
          },
          {
            id: "my-reviews",
            label: t("nav_my_reviews") || "My Reviews",
            href: "#/my-reviews",
            icon: navSvgIcons["my-reviews"],
          },
        ],
      },
    ];

  const formatGroupTitle = (title) => {
    if (!title) return "";
    if (/^[A-Z\s&]+$/.test(title)) {
      return title.split(" ").map(w => w === "&" ? "&" : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
    }
    return title;
  };

  return `
    <div class="user-layout-shell ${isCollapsed ? 'sidebar-collapsed' : ''} ${isRiderActive ? 'mode-rider' : 'mode-passenger'}" id="user-layout-shell">
      
      <!-- Backdrop for mobile drawer -->
      <div class="user-sidebar-backdrop" id="user-sidebar-backdrop"></div>

      <!-- ==============================================
           LEFT SIDEBAR (Dark Premium Floating Nav - Concept 3)
           ============================================== -->
      <aside class="user-sidebar ${isCollapsed ? 'collapsed' : ''} ${isRiderActive ? 'rider-mode-sidebar' : 'passenger-mode-sidebar'}" id="user-sidebar" aria-label="${isRiderActive ? 'Rider Navigation' : 'Passenger Navigation'}">
        
        <!-- Sidebar Header: Brand & Role Indicator (Concept 3) -->
        <div class="user-sidebar-header">
          <a href="#/dashboard" class="user-sidebar-brand" title="VarsityChaka">
            <div class="brand-icon" title="${getBrandName()}">
              <img
                src="${getBrandMarkUrl()}"
                alt="${getBrandName()}"
                class="brand-dynamic-logo-img user-brand-logo-img"
                data-brand-logo-img="true"
                onerror="this.src='/images/varsity-chaka-mark.svg'"
              />
            </div>
            <div class="user-sidebar-brand-text">
              <div class="user-brand-name">
                VarsityChaka
              </div>
              <span class="user-brand-role-badge">
                ${isRiderActive ? 'RIDER MODE' : 'PASSENGER MODE'}
              </span>
            </div>
          </a>

          <!-- Sidebar Minimizer / Toggle -->
          <button id="user-sidebar-toggle" class="user-sidebar-toggle" aria-label="Toggle Navigation" title="Toggle Navigation">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>

          <!-- Close button for mobile drawer -->
          <button id="user-sidebar-close-btn" class="user-sidebar-close-btn" aria-label="Close Sidebar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <!-- Navigation Groups -->
        <nav class="user-sidebar-nav">
          ${navGroups.filter(group => group.items && group.items.length > 0).map(group => `
            <div class="user-nav-group">
              <h5 class="user-nav-group-title">${formatGroupTitle(group.groupTitle)}</h5>
              <ul class="user-nav-list">
                ${group.items.map(item => {
    const isActive = activeRoute === item.id ||
      item.href === `"#/${activeRoute}"` ||
      (item.id === "dashboard" && activeRoute === "dashboard") ||
      (item.id === "checkout" && (activeRoute === "checkout" || activeRoute === "payment" || activeRoute === "my-contributions")) ||
      (item.id === "my-motorcycles" && (activeRoute === "motorcycles" || activeRoute === "my-motorcycles")) ||
      (item.id === "become-a-rider" && (activeRoute === "become-rider" || activeRoute === "become-a-rider")) ||
      (item.id === "profile" && activeRoute === "profile") ||
      (item.id === "account" && activeRoute === "account") ||
      (item.id === "find-ride" && (activeRoute === "find-ride" || activeRoute === "rides/details"));

    return `
                    <li>
                      <a href="${item.href}" class="user-nav-link ${isActive ? 'active' : ''}" title="${item.label}" data-tooltip="${item.label}">
                        <span class="user-nav-icon">${item.icon || ''}</span>
                        <span class="user-nav-label">${item.label}</span>
                        ${item.id === "notifications" ? `<span class="user-sidebar-notif-badge" style="display: none; margin-left: auto; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9999px; background: #ef4444; color: #ffffff; font-size: 10px; font-weight: 800; line-height: 18px; text-align: center;"></span>` : ''}
                        ${item.id === "passenger-requests" ? `<span class="user-sidebar-rider-req-badge" style="display: none; margin-left: auto; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9999px; background: #ef4444; color: #ffffff; font-size: 10px; font-weight: 800; line-height: 18px; text-align: center;"></span>` : ''}
                        ${item.id === "my-bookings" ? `<span class="user-sidebar-passenger-acc-badge" style="display: none; margin-left: auto; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9999px; background: #ef4444; color: #ffffff; font-size: 10px; font-weight: 800; line-height: 18px; text-align: center;"></span>` : ''}
                      </a>
                    </li>
                  `;
  }).join('')}
              </ul>
            </div>
          `).join('')}
        </nav>

        <!-- Sidebar Bottom: Log Out (Concept 3) -->
        <div class="user-sidebar-footer">
          <div class="user-sidebar-footer-full">
            <button type="button" id="user-sidebar-logout-btn" class="sidebar-footer-logout-btn user-sidebar-logout-btn" title="${t('nav_logout') || 'Log Out'}" aria-label="${t('nav_logout') || 'Log Out'}">
              <span class="user-logout-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                  <polyline points="16 17 21 12 16 7"></polyline>
                  <line x1="21" y1="12" x2="9" y2="12"></line>
                </svg>
              </span>
              <span class="user-logout-label">${t('nav_logout') || 'Log Out'}</span>
            </button>
          </div>
          <div class="user-sidebar-footer-mini">
            <button type="button" id="user-sidebar-mini-logout-btn" class="sidebar-mini-logout-btn user-sidebar-logout-btn" title="${t('nav_logout') || 'Log Out'}" aria-label="${t('nav_logout') || 'Log Out'}">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
            </button>
          </div>
        </div>

      </aside>

      <!-- ==============================================
           RIGHT MAIN WORKSPACE (Header + Independent Scroll)
           ============================================== -->
      <div class="user-main-wrapper">
        
        <!-- Top Compact App Header -->
        <header class="user-top-header">
          <div class="user-top-header-left">
            <div class="user-header-page-meta">
              ${((!isRiderActive && activeRoute === "dashboard") || ["upcoming-rides", "ride-history", "checkout", "payment", "my-reviews"].includes(activeRoute))
                ? ""
                : `<h2 class="user-header-page-title">${pageTitle}</h2>`}
            </div>
          </div>

          <!-- Top Header Right Controls -->
          <div class="user-top-header-right">
            
            <!-- Prominent Dual Mode Switcher Pill in Top App Header -->
            <div class="user-header-mode-toggle" id="user-header-mode-toggle" role="group" aria-label="Operational Mode Switcher">
              <button type="button" class="mode-pill-btn ${currentMode === 'passenger' && !isPassengerRestricted ? 'active passenger' : ''}" data-mode="passenger" title="${isPassengerRestricted ? 'Passenger mode restricted for Rider-only accounts' : 'Switch to Passenger Commuter Mode'}">
                <span class="mode-label">${t("dash_mode_passenger") || "Passenger"}</span>
                ${isPassengerRestricted ? `<span class="mode-lock-icon" title="Passenger registration required" style="display: inline-flex; align-items: center; margin-left: 4px; vertical-align: middle;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg></span>` : ''}
              </button>
              <button type="button" class="mode-pill-btn ${currentMode === 'rider' && isApprovedRider ? 'active rider' : ''}" data-mode="rider" title="${isApprovedRider ? 'Switch to Rider Driver Mode' : 'Apply to become a rider'}">
                <span class="mode-label">${t("dash_mode_rider") || "Rider"}</span>
                ${!isApprovedRider ? `<span class="mode-lock-icon" title="Rider verification required" style="display: inline-flex; align-items: center; margin-left: 4px; vertical-align: middle;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg></span>` : ''}
              </button>
            </div>

            <!-- Notification Bell Shortcut & 3-Recent Floating Popover -->
            <div style="position: relative;" id="user-header-notif-wrap">
              <button type="button" id="user-header-notif-btn" class="user-header-icon-btn" style="position: relative;" title="${t('nav_notifications') || 'Notifications'}" aria-label="Notifications" aria-haspopup="true" aria-expanded="false">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                </svg>
                <span id="user-header-notif-dot" style="display: none; position: absolute; top: -4px; right: -4px; min-width: 17px; height: 17px; padding: 0 4px; border-radius: 9999px; background: #ef4444; color: #ffffff; font-size: 10px; font-weight: 800; line-height: 17px; text-align: center; box-shadow: 0 2px 6px rgba(239,68,68,0.45);"></span>
              </button>
              <div id="user-header-notif-popover" style="display: none; position: absolute; top: calc(100% + 10px); right: 0; width: 356px; max-width: calc(100vw - 24px); background: var(--bg-card, #ffffff); border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 14px; box-shadow: 0 18px 42px rgba(15, 23, 42, 0.16); z-index: 1200; overflow: hidden; font-family: Inter, sans-serif;"></div>
            </div>

            <!-- Global Circular Profile Avatar Trigger & Dropdown Menu -->
            <div style="position: relative;" id="user-header-dropdown-wrap">
              <!-- Circular Avatar Trigger -->
              <button type="button" id="user-header-profile-btn" class="user-header-avatar-btn" aria-haspopup="true" aria-expanded="false" title="${fullName}">
                <div class="user-header-avatar-circle global-user-avatar-img">
                  ${userPhoto ? `<img src="${userPhoto}" alt="${fullName}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">` : userInitial}
                </div>
                <span class="user-header-status-badge ${isUserVerified ? 'verified' : 'pending'}" title="${isUserVerified ? (isRiderActive ? 'Verified Rider' : 'Verified Student') : 'Verification Pending'}"></span>
              </button>

              <!-- Profile Dropdown (Clean Architecture) -->
              <div id="user-profile-dropdown" class="user-dropdown-menu ${isRiderActive ? 'mode-rider' : ''}" role="menu" style="font-family: Inter, sans-serif; width: 280px; padding: 0;">
                
                <!-- Profile Summary Section -->
                <div class="user-dropdown-header" style="padding: 1rem 1.25rem 0.85rem;">
                  <div class="user-dropdown-avatar">
                    <div id="user-dropdown-avatar-inner" class="global-user-avatar-img" style="width: 100%; height: 100%; border-radius: 50%; overflow: hidden; display: flex; align-items: center; justify-content: center; background: ${isRiderActive ? '#f97316' : '#55B4F0'}; color: #fff; font-weight: 700;">
                      ${userPhoto ? `<img src="${userPhoto}" alt="${fullName}" style="width: 100%; height: 100%; object-fit: cover;">` : userInitial}
                    </div>
                  </div>
                  <div class="user-dropdown-user-info">
                    <h4 class="user-dropdown-name" style="font-family: Inter, sans-serif; font-size: 15px; font-weight: 600; color: var(--text-main); margin: 0 0 2px;">${fullName}</h4>
                    <p class="user-dropdown-sub" style="font-family: Inter, sans-serif; font-size: 12px; color: var(--text-muted); margin: 0;">${userIdentifier}</p>
                  </div>
                </div>

                <!-- MY ACCOUNT Group Header -->
                <div style="padding: 10px 18px 4px; font-size: 11px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; font-family: Inter, sans-serif;">
                  MY ACCOUNT
                </div>

                <!-- Menu Items -->
                <ul class="user-dropdown-links" style="list-style: none; margin: 0; padding: 2px 0 6px;">
                  <li>
                    <a href="#/profile" class="user-dropdown-link" role="menuitem">
                      <span class="icon" style="display: flex; align-items: center; justify-content: center; color: #334155; width: 18px; height: 18px;">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                      </span>
                      <span>${t('menu_my_profile') || 'My Profile'}</span>
                    </a>
                  </li>
                  ${isRiderActive
                    ? `
                      <li>
                        <a href="#/vehicle-documents" class="user-dropdown-link" role="menuitem">
                          <span class="icon" style="display: flex; align-items: center; justify-content: center; color: #334155; width: 18px; height: 18px;">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                          </span>
                          <span>${t('nav_vehicle_documents') || 'Vehicle Documents'}</span>
                        </a>
                      </li>
                      <li>
                        <a href="#/rider-verification" class="user-dropdown-link" role="menuitem">
                          <span class="icon" style="display: flex; align-items: center; justify-content: center; color: #334155; width: 18px; height: 18px;">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><polyline points="9 12 11 14 15 10"></polyline></svg>
                          </span>
                          <span>${t('nav_rider_verification') || 'Rider Verification'}</span>
                        </a>
                      </li>
                      <li>
                        <a href="#/rider-safety" class="user-dropdown-link" role="menuitem">
                          <span class="icon" style="display: flex; align-items: center; justify-content: center; color: #334155; width: 18px; height: 18px;">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                          </span>
                          <span>${t('nav_safety_center') || 'Safety Center'}</span>
                        </a>
                      </li>
                      <li>
                        <a href="#/rider-report-incident" class="user-dropdown-link" role="menuitem">
                          <span class="icon" style="display: flex; align-items: center; justify-content: center; color: #334155; width: 18px; height: 18px;">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                          </span>
                          <span>${t('nav_report_incident') || 'Report an Incident'}</span>
                        </a>
                      </li>
                    `
                    : `
                      <li>
                        <a href="#/safety-center" class="user-dropdown-link" role="menuitem">
                          <span class="icon" style="display: flex; align-items: center; justify-content: center; color: #334155; width: 18px; height: 18px;">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                          </span>
                          <span>${t('nav_safety_center') || 'Safety Center'}</span>
                        </a>
                      </li>
                      <li>
                        <a href="#/report-incident" class="user-dropdown-link" role="menuitem">
                          <span class="icon" style="display: flex; align-items: center; justify-content: center; color: #334155; width: 18px; height: 18px;">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                          </span>
                          <span>${t('nav_report_incident') || 'Report an Incident'}</span>
                        </a>
                      </li>
                      <li>
                        <a href="#/help-faqs" class="user-dropdown-link" role="menuitem">
                          <span class="icon" style="display: flex; align-items: center; justify-content: center; color: #334155; width: 18px; height: 18px;">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                          </span>
                          <span>${t('nav_help_faqs') || 'Help & FAQs'}</span>
                        </a>
                      </li>
                    `
                  }
                  <li>
                    <a href="#/account" class="user-dropdown-link" role="menuitem">
                      <span class="icon" style="display: flex; align-items: center; justify-content: center; color: #334155; width: 18px; height: 18px;">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                      </span>
                      <span>${t('menu_account_settings') || 'Account Settings'}</span>
                    </a>
                  </li>
                  <li>
                    <div class="user-dropdown-link" role="menuitem" style="justify-content: space-between; gap: 0.5rem;">
                      <span style="display: inline-flex; align-items: center; gap: 0.75rem;">
                        <span id="dropdown-theme-icon" class="icon" style="display: flex; align-items: center; justify-content: center; color: #334155; width: 18px; height: 18px;">
                          ${getThemeIconSvg(currentTheme)}
                        </span>
                        <span>${t('menu_theme_label') || 'Theme'}</span>
                      </span>
                      <div id="dropdown-theme-pill" class="user-dropdown-pill-toggle" role="group" aria-label="Theme Mode">
                        <button type="button" id="dropdown-theme-light-btn" style="border: none; background: ${currentTheme === 'light' ? (isRiderActive ? '#f97316' : '#0284c7') : 'transparent'}; color: ${currentTheme === 'light' ? '#ffffff' : 'var(--text-light)'}; padding: 0.22rem 0.6rem; border-radius: 9999px; font-size: 0.74rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; transition: all 0.15s ease;">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
                          <span>${t('menu_theme_light') || 'Light'}</span>
                        </button>
                        <button type="button" id="dropdown-theme-dark-btn" style="border: none; background: ${currentTheme === 'dark' ? (isRiderActive ? '#f97316' : '#0284c7') : 'transparent'}; color: ${currentTheme === 'dark' ? '#ffffff' : 'var(--text-light)'}; padding: 0.22rem 0.6rem; border-radius: 9999px; font-size: 0.74rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; transition: all 0.15s ease;">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
                          <span>${t('menu_theme_dark') || 'Dark'}</span>
                        </button>
                      </div>
                    </div>
                  </li>
                </ul>

              </div>

            </div>

          </div>
        </header>

        <!-- Main Content Area -->
        <main class="user-content-area" id="user-content-area">
          <div id="user-location-permission-banner" style="display: none; margin: 0 auto 14px; max-width: 1140px; padding: 11px 16px; border-radius: 12px; background: ${isRiderActive ? 'rgba(249, 115, 22, 0.08)' : 'rgba(14, 165, 233, 0.08)'}; border: 1px solid ${isRiderActive ? 'rgba(249, 115, 22, 0.25)' : 'rgba(14, 165, 233, 0.25)'}; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;">
            <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
              <span style="width: 30px; height: 30px; border-radius: 8px; background: ${isRiderActive ? 'rgba(249, 115, 22, 0.14)' : 'rgba(14, 165, 233, 0.14)'}; color: ${isRiderActive ? '#ea580c' : '#0284c7'}; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              </span>
              <span id="user-location-banner-text" style="font-size: 13px; font-weight: 600; color: var(--text-main);">
                Turn on your location so VarsityChaka can show live pickup &amp; ride tracking.
              </span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
              <button type="button" id="user-enable-location-btn" style="height: 32px; padding: 0 14px; border-radius: 8px; border: none; background: ${isRiderActive ? '#f97316' : '#0284c7'}; color: #ffffff; font-size: 12px; font-weight: 700; cursor: pointer;">
                Enable Location
              </button>
              <button type="button" id="user-dismiss-location-btn" aria-label="Dismiss" style="background: none; border: none; color: var(--text-muted); font-size: 18px; cursor: pointer; line-height: 1; padding: 2px 6px;">&times;</button>
            </div>
          </div>
          ${contentHtml}
        </main>

        <!-- Universal Unverified Rider Modal (Accessible from any page in UserLayout) -->
        <div id="user-rider-unverified-modal" class="dash-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="user-unverified-modal-title">
          <div class="dash-modal-card">
            <div style="width: 3.5rem; height: 3.5rem; border-radius: 1rem; background: ${user.rider_verification_status === 'pending' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(85, 180, 240, 0.12)'}; color: ${user.rider_verification_status === 'pending' ? '#f59e0b' : '#55B4F0'}; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.25rem;">
              ${user.rider_verification_status === 'pending'
                ? `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`
                : `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"></circle><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="15" cy="5" r="1"></circle><path d="M12 17.5V14l-3-3 4-3 2 3h2"></path></svg>`
              }
            </div>
            <h3 id="user-unverified-modal-title" style="font-size: 1.3rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.5rem;">
              ${user.rider_verification_status === 'pending' ? (t('dash_action_pending_verification_title') || 'Verification in Review') : (t('dash_mode_unverified_title') || 'Rider Mode Locked')}
            </h3>
            <p style="font-size: 0.88rem; color: var(--text-light); line-height: 1.5; margin: 0 0 1.5rem;">
              ${user.rider_verification_status === 'pending' ? (t('dash_action_pending_verification_desc') || 'Your application is currently being vetted by university administration.') : (t('dash_mode_unverified_desc') || 'To access Rider Dispatch and offer rides to campus peers, you must apply and get verified as a student rider.')}
            </p>
            <div style="display: flex; flex-direction: column; gap: 0.75rem;">
              <a href="#/become-rider" id="user-btn-modal-apply-rider" class="btn btn-primary" style="min-height: 44px; font-weight: 700; border-radius: 0.65rem; text-decoration: none; display: flex; align-items: center; justify-content: center;">
                ${user.rider_verification_status === 'pending' ? (t('dash_action_check_status') || 'Check Status') : (t('dash_mode_unverified_cta') || 'Apply to Become a Rider')}
              </a>
              <button type="button" id="user-btn-close-unverified-modal" class="btn btn-outline" style="min-height: 42px; font-weight: 600; border-radius: 0.65rem;">
                ${t('dash_mode_close_modal') || 'Close'}
              </button>
            </div>
          </div>
        </div>

        <!-- Universal Passenger Restricted Modal (Accessible when Rider attempts to switch to Passenger) -->
        <div id="user-passenger-restricted-modal" class="dash-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="user-passenger-restricted-title">
          <div class="dash-modal-card">
            <h3 id="user-passenger-restricted-title" style="font-size: 1.3rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.5rem;">
              Passenger Mode Restricted
            </h3>
            <p style="font-size: 0.88rem; color: var(--text-light); line-height: 1.5; margin: 0 0 1.5rem;">
              This account is registered as a Campus Rider. Passenger booking and features are reserved for Passenger accounts. If you want to commute as a passenger, please register a separate Passenger account.
            </p>
            <div style="display: flex; flex-direction: column; gap: 0.75rem;">
              <a href="#/register?role=passenger" id="user-btn-modal-reg-passenger" class="btn btn-primary" style="min-height: 44px; font-weight: 700; border-radius: 0.65rem; text-decoration: none; display: flex; align-items: center; justify-content: center;">
                Register as Passenger
              </a>
              <button type="button" id="user-btn-close-passenger-restricted-modal" class="btn btn-outline" style="min-height: 42px; font-weight: 600; border-radius: 0.65rem;">
                Close
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  `;
}

/**
 * Initializes sidebar events, drawer toggle, header controls, and profile dropdown
 */
export function initUserLayoutEvents() {
  initLiquidClickUi();
  const toggleBtn = document.getElementById("user-sidebar-toggle") || document.getElementById("user-mobile-hamburger");
  const sidebar = document.getElementById("user-sidebar");
  const layout = document.getElementById("user-layout-shell") || document.querySelector(".user-layout-shell");
  const backdrop = document.getElementById("user-sidebar-backdrop");
  const closeBtn = document.getElementById("user-sidebar-close-btn");
  const miniLogoutBtn = document.getElementById("user-sidebar-mini-logout-btn");

  // Restore saved desktop sidebar collapse state
  const savedCollapsed = localStorage.getItem("varsity_user_sidebar_collapsed");
  if (savedCollapsed === "true" && window.innerWidth > 860) {
    if (layout) layout.classList.add("sidebar-collapsed");
    if (sidebar) sidebar.classList.add("collapsed");
  }

  // Unified Toggle: Desktop collapsible mini-sidebar (~76px) + Mobile slide-out drawer
  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();

      const isMobile = window.innerWidth <= 860;
      if (isMobile) {
        const isOpen = sidebar.classList.contains("open");
        if (isOpen) {
          sidebar.classList.remove("open");
          if (backdrop) backdrop.classList.remove("visible");
          document.body.classList.remove("sidebar-locked");
        } else {
          sidebar.classList.add("open");
          if (backdrop) backdrop.classList.add("visible");
          document.body.classList.add("sidebar-locked");
        }
      } else {
        const isCurrentlyCollapsed = sidebar.classList.contains("collapsed") || (layout && layout.classList.contains("sidebar-collapsed"));
        if (!isCurrentlyCollapsed) {
          sidebar.classList.add("collapsed");
          if (layout) layout.classList.add("sidebar-collapsed");
          localStorage.setItem("varsity_user_sidebar_collapsed", "true");
        } else {
          sidebar.classList.remove("collapsed");
          if (layout) layout.classList.remove("sidebar-collapsed");
          localStorage.setItem("varsity_user_sidebar_collapsed", "false");
        }
      }
    });
  }

  const closeSidebar = () => {
    if (sidebar) sidebar.classList.remove("open");
    if (backdrop) backdrop.classList.remove("visible");
    document.body.classList.remove("sidebar-locked");
  };

  if (closeBtn) closeBtn.addEventListener("click", closeSidebar);
  if (backdrop) backdrop.addEventListener("click", closeSidebar);

  // Close drawer & always navigate to dashboard when clicking VarsityChaka brand logo
  if (sidebar) {
    sidebar.querySelectorAll(".user-nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        if (window.innerWidth <= 860) {
          closeSidebar();
        }
      });
    });

    const sidebarBrandLink = sidebar.querySelector(".user-sidebar-brand");
    if (sidebarBrandLink) {
      sidebarBrandLink.addEventListener("click", (e) => {
        e.preventDefault();
        if (window.innerWidth <= 860) {
          closeSidebar();
        }
        if (window.location.hash !== "#/dashboard") {
          window.location.hash = "#/dashboard";
        } else {
          const contentArea = document.getElementById("user-content-area");
          if (contentArea) contentArea.scrollTo({ top: 0, behavior: "smooth" });
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      });
    }
  }

  if (miniLogoutBtn) {
    miniLogoutBtn.addEventListener("click", handleLogout);
  }

  const updateThemeUI = (theme) => {
    if (themeBtn) {
      themeBtn.innerHTML = getThemeIconSvg(theme);
    }
    const dropdownIcon = document.getElementById("dropdown-theme-icon");
    if (dropdownIcon) {
      dropdownIcon.innerHTML = getThemeIconSvg(theme);
    }
    const lightBtn = document.getElementById("dropdown-theme-light-btn");
    const darkBtn = document.getElementById("dropdown-theme-dark-btn");
    if (lightBtn && darkBtn) {
      const dropdownMenu = document.getElementById("user-profile-dropdown");
      const activeColor = dropdownMenu?.classList.contains("mode-rider") ? "#f97316" : "#0284c7";
      const isDark = theme === "dark";
      lightBtn.style.background = isDark ? "transparent" : activeColor;
      lightBtn.style.color = isDark ? "var(--text-light)" : "#ffffff";
      darkBtn.style.background = isDark ? activeColor : "transparent";
      darkBtn.style.color = isDark ? "#ffffff" : "var(--text-light)";
    }
  };

  // Theme switcher in header
  const themeBtn = document.getElementById("user-theme-toggle-btn");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = toggleTheme();
      updateThemeUI(next);
    });
  }

  // Global themeChanged listener for instant UI sync
  if (!window._userThemeListenerAttached) {
    window._userThemeListenerAttached = true;
    window.addEventListener("themeChanged", (e) => {
      const th = (e.detail && e.detail.theme) || getTheme();
      updateThemeUI(th);
    });
  }

  // Sidebar Log Out action (Concept 3 floating sidebar)
  const sidebarLogoutBtn = document.getElementById("user-sidebar-logout-btn");
  if (sidebarLogoutBtn) {
    sidebarLogoutBtn.addEventListener("click", handleLogout);
  }
  if (miniLogoutBtn) {
    miniLogoutBtn.addEventListener("click", handleLogout);
  }

  // Universal Unverified Rider Modal events
  const unverifiedModal = document.getElementById("user-rider-unverified-modal");
  const closeUnverifiedModal = () => {
    if (unverifiedModal) unverifiedModal.classList.remove("open");
  };
  const openUnverifiedModal = () => {
    if (unverifiedModal) {
      unverifiedModal.classList.add("open");
    } else {
      const dashModal = document.getElementById("dash-rider-unverified-modal");
      if (dashModal) dashModal.classList.add("open");
      else window.location.hash = "#/become-rider";
    }
  };

  const modalCloseBtn = document.getElementById("user-btn-close-unverified-modal");
  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeUnverifiedModal);

  const modalApplyBtn = document.getElementById("user-btn-modal-apply-rider");
  if (modalApplyBtn) modalApplyBtn.addEventListener("click", closeUnverifiedModal);

  if (unverifiedModal) {
    unverifiedModal.addEventListener("click", (e) => {
      if (e.target === unverifiedModal) closeUnverifiedModal();
    });
  }

  // Universal Passenger Restricted Modal events
  const passRestrictedModal = document.getElementById("user-passenger-restricted-modal");
  const closePassRestrictedModal = () => {
    if (passRestrictedModal) passRestrictedModal.classList.remove("open");
  };
  const openPassengerRestrictedModal = () => {
    if (passRestrictedModal) passRestrictedModal.classList.add("open");
  };
  const passModalCloseBtn = document.getElementById("user-btn-close-passenger-restricted-modal");
  if (passModalCloseBtn) passModalCloseBtn.addEventListener("click", closePassRestrictedModal);
  const passModalRegBtn = document.getElementById("user-btn-modal-reg-passenger");
  if (passModalRegBtn) {
    passModalRegBtn.addEventListener("click", (e) => {
      e.preventDefault();
      closePassRestrictedModal();
      clearAuth();
      window.location.hash = "#/register?role=passenger";
    });
  }
  if (passRestrictedModal) {
    passRestrictedModal.addEventListener("click", (e) => {
      if (e.target === passRestrictedModal) closePassRestrictedModal();
    });
  }

  // Mode switcher pill in top header (Role-safe operational switcher)
  const headerModeToggle = document.getElementById("user-header-mode-toggle");
  if (headerModeToggle) {
    headerModeToggle.querySelectorAll(".mode-pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetMode = btn.getAttribute("data-mode");
        const currentUser = getUser() || {};
        const isAdminUser = ["admin", "superadmin", "super_admin"].includes(currentUser.role);

        if (isAdminUser) {
          if (targetMode) setAppMode(targetMode);
          return;
        }

        // Role-based security enforcement:
        if (targetMode === "rider") {
          const isApproved = Boolean(currentUser.is_rider && currentUser.rider_verification_status === "approved");
          if (!isApproved) {
            openUnverifiedModal();
            return;
          }
          setAppMode("rider");
          return;
        }

        if (targetMode === "passenger") {
          if (currentUser.is_rider && !currentUser.is_passenger) {
            openPassengerRestrictedModal();
            return;
          }
          setAppMode("passenger");
          return;
        }
      });
    });
  }

  // Global listener for appModeChanged to synchronize views
  if (!window._appModeListenerAttached) {
    window._appModeListenerAttached = true;
    window.addEventListener("appModeChanged", () => {
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
  }

  // Check recent notifications since last check & 3-recent floating bell popover
  let cachedSortedNotifs = [];
  let hasLoadedNotifs = false;
  const notifBtn = document.getElementById("user-header-notif-btn");
  const notifPopover = document.getElementById("user-header-notif-popover");

  const syncNotifBadgeEls = (notifs) => {
    syncAllNotifCountBadges(notifs);
  };

  const checkPassengerTripStarted = (data) => {
    if (!data || !isAuthenticated()) return;
    if (getAppMode() === "rider") return;

    const booked = data.booked_rides || data.passenger_requests || [];
    const startedTrip = booked.find((b) => {
      if (b.destination_arrived) return false;
      const reqStatus = String(b.status || "").toLowerCase();
      const rideStatus = String(b.ride?.status || "").toLowerCase();
      return reqStatus === "started" || (reqStatus === "confirmed" && rideStatus === "in_progress");
    });
    if (!startedTrip) return;

    const tripKey = String(startedTrip.id || startedTrip.ride_id || startedTrip.ride?.id || "");
    if (!tripKey) return;

    let seen = [];
    try {
      seen = JSON.parse(sessionStorage.getItem("vc_started_trips_alerted") || "[]");
    } catch {
      seen = [];
    }
    if (seen.includes(tripKey)) return;

    seen.push(tripKey);
    sessionStorage.setItem("vc_started_trips_alerted", JSON.stringify(seen));

    let navigated = false;
    const goLiveMap = () => {
      if (navigated) return;
      navigated = true;
      window.dispatchEvent(new CustomEvent("varsitychaka:trip-started"));
      if (!window.location.hash.includes("live-map")) {
        window.location.hash = "#/live-map";
      }
    };

    const autoTimer = setTimeout(() => {
      const okBtn = document.getElementById("modern-alert-ok");
      if (okBtn) okBtn.click();
      else goLiveMap();
    }, 2500);

    modernAlert("The trip has started.", "Trip Started").then(() => {
      clearTimeout(autoTimer);
      goLiveMap();
    });
  };

  const refreshNotifBadges = () => {
    if (!isAuthenticated()) return;
    const notifPromise = fetchWithAuth("/api/v1/notifications")
      .then(res => res.ok ? res.json() : [])
      .catch(() => []);

    const ridesPromise = fetchWithAuth("/api/v1/my-rides")
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (!data) return;
        const offered = data.offered_rides || [];
        const booked = data.booked_rides || data.passenger_requests || [];
        const pendingReqs = offered.reduce((sum, r) => {
          const reqs = Array.isArray(r.requests) ? r.requests.filter(rq => rq.status === "pending").length : 0;
          return sum + (reqs || Number(r.pending_requests_count || 0));
        }, 0);
        document.querySelectorAll(".user-sidebar-rider-req-badge").forEach((el) => {
          el.textContent = pendingReqs > 99 ? "99+" : String(pendingReqs);
          el.style.display = pendingReqs > 0 ? "inline-block" : "none";
        });

        const acceptedCount = booked.filter(b => String(b.status || "").toLowerCase() === "accepted").length;
        document.querySelectorAll(".user-sidebar-passenger-acc-badge").forEach((el) => {
          el.textContent = acceptedCount > 99 ? "99+" : String(acceptedCount);
          el.style.display = acceptedCount > 0 ? "inline-block" : "none";
        });

        syncGlobalTripLifecycle(data);
        checkPassengerTripStarted(data);
      })
      .catch(() => { });

    Promise.all([notifPromise, ridesPromise])
      .then(([notifs]) => {
        const sorted = sortNotificationsNewest(Array.isArray(notifs) ? notifs : []);
        cachedSortedNotifs = sorted;
        hasLoadedNotifs = true;
        syncNotifBadgeEls(sorted);
        maybeShowNotifToast(sorted);
        if (notifPopover && notifPopover.style.display === "block") {
          renderBellPopoverList(notifPopover, cachedSortedNotifs, syncNotifBadgeEls);
        }
      })
      .catch(() => { });
  };

  initGlobalTripSimulation();

  if (notifBtn && notifPopover) {
    notifBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const profileDropdown = document.getElementById("user-profile-dropdown");
      if (profileDropdown) profileDropdown.classList.remove("open");

      const isOpen = notifPopover.style.display === "block";
      markNotificationsChecked(cachedSortedNotifs, hasLoadedNotifs);
      if (isOpen) {
        notifPopover.style.display = "none";
        notifBtn.setAttribute("aria-expanded", "false");
      } else {
        renderBellPopoverList(notifPopover, cachedSortedNotifs, syncNotifBadgeEls);
        notifPopover.style.display = "block";
        notifBtn.setAttribute("aria-expanded", "true");
        refreshNotifBadges();
      }
    });

    document.addEventListener("click", (e) => {
      if (!notifPopover.contains(e.target) && !notifBtn.contains(e.target)) {
        notifPopover.style.display = "none";
        notifBtn.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && notifPopover.style.display === "block") {
        notifPopover.style.display = "none";
        notifBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  if (isAuthenticated()) {
    refreshNotifBadges();
    if (!window._vcNotifPollTimer) {
      window._vcNotifPollTimer = setInterval(() => {
        if (!isAuthenticated()) return;
        fetchWithAuth("/api/v1/notifications")
          .then(res => res.ok ? res.json() : [])
          .then(notifs => {
            const sorted = sortNotificationsNewest(Array.isArray(notifs) ? notifs : []);
            syncAllNotifCountBadges(sorted);
            maybeShowNotifToast(sorted);
          })
          .catch(() => {});

        fetchWithAuth("/api/v1/my-rides")
          .then(res => res.ok ? res.json() : null)
          .then(data => {
            if (data) {
              syncGlobalTripLifecycle(data);
              checkPassengerTripStarted(data);
            }
          })
          .catch(() => {});
      }, 3000);
    }

    // Refresh fresh profile status in background to keep verification and badge in sync with database/admin updates
    fetchWithAuth("/api/v1/users/profile")
      .then(res => res.ok ? res.json() : null)
      .then(freshUser => {
        if (!freshUser) return;
        const cachedUser = getUser() || {};
        if (
          freshUser.is_verified !== cachedUser.is_verified ||
          freshUser.rider_verification_status !== cachedUser.rider_verification_status ||
          freshUser.is_rider !== cachedUser.is_rider ||
          freshUser.student_id_verified !== cachedUser.student_id_verified ||
          freshUser.is_email_verified !== cachedUser.is_email_verified
        ) {
          setAuth(null, freshUser);
          const isFreshApprovedRider = Boolean(
            (freshUser.is_rider && freshUser.rider_verification_status === "approved") ||
            ["admin", "superadmin", "super_admin"].includes(freshUser.role)
          );
          const isFreshVerified = Boolean(
            freshUser.is_verified ||
            freshUser.is_email_verified ||
            freshUser.student_id_verified ||
            isFreshApprovedRider
          );
          const isRider = getAppMode() === "rider" && isFreshApprovedRider;

          const dot = document.querySelector(".user-header-status-badge");
          if (dot) {
            dot.className = `user-header-status-badge ${isFreshVerified ? "verified" : "pending"}`;
            dot.title = isFreshVerified ? (isRider ? "Verified Rider" : "Verified Student") : "Verification Pending";
          }
        }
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

  // Close dropdown when a navigation link is clicked
  dropdown.querySelectorAll(".user-dropdown-link").forEach((link) => {
    link.addEventListener("click", () => {
      closeDropdown();
    });
  });

  // Mode Switch in Dropdown
  if (modeSwitchBtn) {
    modeSwitchBtn.addEventListener("click", () => {
      const user = getUser() || {};
      const role = user.role || 'student';
      const isApproved = Boolean(
        (user.is_rider && user.rider_verification_status === "approved") ||
        ["admin", "superadmin", "super_admin"].includes(role)
      );
      const currentMode = getAppMode();

      if (currentMode === 'passenger') {
        if (!isApproved) {
          openUnverifiedModal();
          closeDropdown();
          return;
        }
        setAppMode('rider');
      } else {
        if (user.is_rider && !user.is_passenger) {
          openPassengerRestrictedModal();
          closeDropdown();
          return;
        }
        setAppMode('passenger');
      }

      closeDropdown();
    });
  }

  // Theme Switcher inside Dropdown (Light / Dark)
  const lightThemeBtn = document.getElementById("dropdown-theme-light-btn");
  const darkThemeBtn = document.getElementById("dropdown-theme-dark-btn");
  if (lightThemeBtn) {
    lightThemeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setTheme("light");
    });
  }
  if (darkThemeBtn) {
    darkThemeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setTheme("dark");
    });
  }

  // Logout inside Dropdown
  if (dropdownLogoutBtn) {
    dropdownLogoutBtn.addEventListener("click", handleLogout);
  }

  // Profile picture upload from gallery
  const uploadFileInput = document.getElementById("user-header-file-input");
  const uploadBtn = document.getElementById("user-dropdown-upload-btn");
  const avatarWrap = document.getElementById("user-dropdown-avatar-wrap");
  const avatarTarget = document.querySelector(".user-header-avatar-circle");

  if (uploadFileInput) {
    if (uploadBtn) {
      setupAvatarUpload({
        containerEl: uploadBtn,
        fileInputEl: uploadFileInput,
        imgTargetEl: avatarTarget,
      });
    }
    if (avatarWrap) {
      setupAvatarUpload({
        containerEl: avatarWrap,
        fileInputEl: uploadFileInput,
        imgTargetEl: avatarTarget,
      });
    }
  }

  // Location Permission Prompt & Alert Banner (Passenger & Rider)
  const locBanner = document.getElementById("user-location-permission-banner");
  const locBannerText = document.getElementById("user-location-banner-text");
  const enableLocBtn = document.getElementById("user-enable-location-btn");
  const dismissLocBtn = document.getElementById("user-dismiss-location-btn");

  if (locBanner && navigator.geolocation) {
    const requestBrowserLocation = () => {
      navigator.geolocation.getCurrentPosition(
        () => {
          locBanner.style.display = "none";
          sessionStorage.setItem("vc_geo_granted", "1");
        },
        (err) => {
          if (sessionStorage.getItem("vc_geo_banner_dismissed") === "1") return;
          if (err && err.code === 1 && locBannerText) {
            locBannerText.textContent = "Location permission is blocked. Please allow location access in your browser site settings for live ride tracking.";
          }
          locBanner.style.display = "flex";
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    };

    enableLocBtn?.addEventListener("click", requestBrowserLocation);
    dismissLocBtn?.addEventListener("click", () => {
      locBanner.style.display = "none";
      sessionStorage.setItem("vc_geo_banner_dismissed", "1");
    });

    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: "geolocation" }).then((perm) => {
        if (perm.state === "granted") {
          locBanner.style.display = "none";
          return;
        }
        if (sessionStorage.getItem("vc_geo_banner_dismissed") !== "1") {
          locBanner.style.display = "flex";
        }
        if (perm.state === "prompt" && sessionStorage.getItem("vc_geo_prompted") !== "1") {
          sessionStorage.setItem("vc_geo_prompted", "1");
          requestBrowserLocation();
        } else if (perm.state === "denied" && locBannerText) {
          locBannerText.textContent = "Location permission is blocked. Please allow location access in your browser site settings for live ride tracking.";
        }
        perm.onchange = () => {
          if (perm.state === "granted") locBanner.style.display = "none";
        };
      }).catch(() => {
        if (sessionStorage.getItem("vc_geo_prompted") !== "1") {
          sessionStorage.setItem("vc_geo_prompted", "1");
          requestBrowserLocation();
        }
      });
    } else if (sessionStorage.getItem("vc_geo_prompted") !== "1") {
      sessionStorage.setItem("vc_geo_prompted", "1");
      requestBrowserLocation();
    }
  }
}

async function handleLogout() {
  try {
    await fetchWithAuth("/api/v1/auth/logout", { method: "POST" });
  } catch (e) { }
  clearAuth();
  window.location.hash = "#/login";
}
