import { renderNavbar, initNavbarEvents } from "./components/Navbar.js";
import { renderFooter } from "./components/Footer.js";
import { renderPhase2Modal, initPhase2ModalEvents } from "./components/Phase2Modal.js";
import { isAuthenticated } from "./utils/auth.js";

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

const routes = {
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
  // Phase 2 Routes
  register: {
    title: "Student Registration | Varsity Chaka",
    render: renderRegisterPage,
    init: () => {
      initRegisterEvents();
    },
  },
  login: {
    title: "Student Log In | Varsity Chaka",
    render: renderLoginPage,
    init: () => {
      initLoginEvents();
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
};

export function getActiveRouteKey() {
  const hash = window.location.hash.replace(/^#\/?/, "").split("?")[0].split("/")[0];
  return hash in routes ? hash : "home";
}

export function navigateTo(routeKey) {
  window.location.hash = routeKey === "home" ? "#/" : `#/${routeKey}`;
}

export function renderApp() {
  const app = document.getElementById("app");
  if (!app) return;

  const activeKey = getActiveRouteKey();
  const route = routes[activeKey] || routes.home;

  // Protected route check
  if (route.protected && !isAuthenticated()) {
    window.location.hash = "#/login";
    return;
  }

  document.title = route.title;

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

  // Bind any elements that link to registration/login
  document.querySelectorAll("[data-action='register']").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      window.location.hash = "#/register";
    });
  });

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
