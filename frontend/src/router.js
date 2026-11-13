import { renderNavbar, initNavbarEvents } from "./components/Navbar.js";
import { renderFooter } from "./components/Footer.js";
import { renderPhase2Modal, initPhase2ModalEvents } from "./components/Phase2Modal.js";
import { isAuthenticated, isAdmin } from "./utils/auth.js";

import { renderHomePage } from "./pages/Home.js";
import { renderAboutPage } from "./pages/About.js";
import { renderHowItWorksPage } from "./pages/HowItWorks.js";
import { renderSafetyPage } from "./pages/Safety.js";
import { renderUniversitiesPage, initUniversitiesEvents } from "./pages/Universities.js";
import { renderFAQPage, initFAQEvents } from "./pages/FAQ.js";
import { renderContactPage, initContactEvents } from "./pages/Contact.js";

// Authentication & Account Pages (Phase 2)
import { renderRegisterPage, initRegisterEvents } from "./pages/Register.js";
import { renderLoginPage, initLoginEvents } from "./pages/Login.js";
import { renderVerifyEmailPage, initVerifyEmailEvents } from "./pages/VerifyEmail.js";
import { renderAccountPage, initAccountEvents } from "./pages/Account.js";

// Admin Portal Pages (Phase 3 Expanded)
import { renderAdminLoginPage, initAdminLoginEvents } from "./pages/admin/AdminLogin.js";
import { renderAdminDashboardPage, initAdminDashboardEvents } from "./pages/admin/AdminDashboard.js";
import { renderAdminUsersPage, initAdminUsersEvents } from "./pages/admin/AdminUsers.js";
import { renderAdminUniversitiesPage, initAdminUniversitiesEvents } from "./pages/admin/AdminUniversities.js";
import { renderAdminVerificationPage, initAdminVerificationEvents } from "./pages/admin/AdminVerification.js";
import { renderAdminSettingsPage, initAdminSettingsEvents } from "./pages/admin/AdminSettings.js";
import { renderAdminAuditLogsPage, initAdminAuditLogsEvents } from "./pages/admin/AdminAuditLogs.js";

const routes = {
  // Public Pages (Phase 1)
  home: {
    title: "Varsity Chaka | University Motorcycle Ride-Sharing",
    render: renderHomePage,
    init: () => {
      initFAQEvents();
    },
  },
  about: {
    title: "About Us | Varsity Chaka",
    render: renderAboutPage,
  },
  "how-it-works": {
    title: "How It Works | Varsity Chaka",
    render: renderHowItWorksPage,
  },
  safety: {
    title: "Safety Charter | Varsity Chaka",
    render: renderSafetyPage,
  },
  universities: {
    title: "Supported Universities | Varsity Chaka",
    render: renderUniversitiesPage,
    init: () => {
      initUniversitiesEvents();
    },
  },
  faq: {
    title: "Frequently Asked Questions | Varsity Chaka",
    render: renderFAQPage,
    init: () => {
      initFAQEvents();
    },
  },
  contact: {
    title: "Campus Support & Contact | Varsity Chaka",
    render: renderContactPage,
    init: () => {
      initContactEvents();
    },
  },

  // Unified Auth Pages (Log In | Sign Up)
  register: {
    title: "Sign Up | Varsity Chaka",
    render: () => renderLoginPage("signup"),
    standalone: true,
    init: () => {
      initLoginEvents("signup");
    },
  },
  login: {
    title: "Sign In | Varsity Chaka",
    render: () => renderLoginPage("login"),
    standalone: true,
    init: () => {
      initLoginEvents("login");
    },
  },
  "verify-email": {
    title: "Verify University Email | Varsity Chaka",
    render: renderVerifyEmailPage,
    init: () => {
      initVerifyEmailEvents();
    },
  },
  account: {
    title: "My Account | Varsity Chaka",
    render: renderAccountPage,
    protected: true,
    init: () => {
      initAccountEvents();
    },
  },

  // Admin Portal Routes (Phase 3 Expanded)
  "admin/login": {
    title: "Sign In | Varsity Chaka",
    render: () => {
      window.location.hash = "#/login";
      return "";
    },
  },
  "admin/dashboard": {
    title: "Admin Dashboard | Varsity Chaka",
    render: renderAdminDashboardPage,
    adminProtected: true,
    init: () => {
      initAdminDashboardEvents();
    },
  },
  "admin/users": {
    title: "User Directory | Varsity Chaka Admin",
    render: () => renderAdminUsersPage("all"),
    adminProtected: true,
    init: () => {
      initAdminUsersEvents("all");
    },
  },
  "admin/users/students": {
    title: "Students & Peers | Varsity Chaka Admin",
    render: () => renderAdminUsersPage("students"),
    adminProtected: true,
    init: () => {
      initAdminUsersEvents("students");
    },
  },
  "admin/users/riders": {
    title: "Campus Riders | Varsity Chaka Admin",
    render: () => renderAdminUsersPage("riders"),
    adminProtected: true,
    init: () => {
      initAdminUsersEvents("riders");
    },
  },
  "admin/users/admins": {
    title: "Platform Administrators | Varsity Chaka Admin",
    render: () => renderAdminUsersPage("admins"),
    adminProtected: true,
    init: () => {
      initAdminUsersEvents("admins");
    },
  },
  "admin/universities": {
    title: "University Tenants | Varsity Chaka Admin",
    render: () => renderAdminUniversitiesPage("list"),
    adminProtected: true,
    init: () => {
      initAdminUniversitiesEvents("list");
    },
  },
  "admin/universities/domains": {
    title: "Authorized Campus Domains | Varsity Chaka Admin",
    render: () => renderAdminUniversitiesPage("domains"),
    adminProtected: true,
    init: () => {
      initAdminUniversitiesEvents("domains");
    },
  },
  "admin/verification": {
    title: "Verification Center | Varsity Chaka Admin",
    render: () => renderAdminVerificationPage("overview"),
    adminProtected: true,
    init: () => {
      initAdminVerificationEvents("overview");
    },
  },
  "admin/verification/pending": {
    title: "Pending Verifications | Varsity Chaka Admin",
    render: () => renderAdminVerificationPage("pending"),
    adminProtected: true,
    init: () => {
      initAdminVerificationEvents("pending");
    },
  },
  "admin/verification/students": {
    title: "Student ID Verification | Varsity Chaka Admin",
    render: () => renderAdminVerificationPage("students"),
    adminProtected: true,
    init: () => {
      initAdminVerificationEvents("students");
    },
  },
  "admin/verification/riders": {
    title: "Rider Verification Queue | Varsity Chaka Admin",
    render: () => renderAdminVerificationPage("riders"),
    adminProtected: true,
    init: () => {
      initAdminVerificationEvents("riders");
    },
  },
  "admin/verification/history": {
    title: "Verification History | Varsity Chaka Admin",
    render: () => renderAdminVerificationPage("history"),
    adminProtected: true,
    init: () => {
      initAdminVerificationEvents("history");
    },
  },
  "admin/settings": {
    title: "System Settings | Varsity Chaka Admin",
    render: renderAdminSettingsPage,
    adminProtected: true,
    init: () => {
      initAdminSettingsEvents();
    },
  },
  "admin/audit-logs": {
    title: "Audit & Activity Logs | Varsity Chaka Admin",
    render: renderAdminAuditLogsPage,
    adminProtected: true,
    init: () => {
      initAdminAuditLogsEvents();
    },
  },
};

export function getActiveRouteKey() {
  const hash = window.location.hash.replace(/^#\/?/, "").split("?")[0];
  if (hash in routes) {
    return hash;
  }
  if (hash.startsWith("admin/")) {
    return "admin/dashboard";
  }
  const firstPart = hash.split("/")[0];
  return firstPart in routes ? firstPart : "home";
}

export function navigateTo(routeKey) {
  window.location.hash = routeKey === "home" ? "#/" : `#/${routeKey}`;
}

export function renderApp() {
  const app = document.getElementById("app");
  if (!app) return;

  const activeKey = getActiveRouteKey();
  const route = routes[activeKey] || routes.home;

  // Safe redirect for previous separate admin login route
  if (activeKey === "admin/login") {
    window.location.hash = "#/login";
    return;
  }

  // 1. Admin Route Protection Check
  if (route.adminProtected && !isAdmin()) {
    window.location.hash = "#/login";
    return;
  }

  // 2. Student Protected Route Check
  if (route.protected && !isAuthenticated()) {
    window.location.hash = "#/login";
    return;
  }

  document.title = route.title;

  // 3. Render Standalone (split-screen auth) or Admin Layout views directly without student navbar/footer
  if (route.standalone || activeKey.startsWith("admin/")) {
    app.innerHTML = route.render();
    if (typeof route.init === "function") {
      route.init();
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }

  // 4. Render Public & Student Views
  app.innerHTML = `
    ${renderNavbar(activeKey)}
    <main id="main-content">
      ${route.render()}
    </main>
    ${renderFooter()}
    ${renderPhase2Modal()}
  `;

  // Initialize interactive components
  initNavbarEvents();
  initPhase2ModalEvents();

  if (typeof route.init === "function") {
    route.init();
  }

  // Scroll handling: check for element anchor in hash, else scroll to top
  const anchorParts = window.location.hash.split("#");
  if (anchorParts.length > 2) {
    const el = document.getElementById(anchorParts[2]);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
      return;
    }
  }
  window.scrollTo({ top: 0, behavior: "instant" });
}

export function initRouter() {
  window.addEventListener("hashchange", renderApp);
  renderApp();
}
