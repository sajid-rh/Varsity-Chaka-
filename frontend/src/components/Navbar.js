import { isAuthenticated, isAdmin, getUser, clearAuth, fetchWithAuth } from "../utils/auth.js";

/**
 * Navbar Component with Live Health Check, Responsive Navigation & Auth State
 */
export function renderNavbar(activeRoute = "home") {
  const loggedIn = isAuthenticated();
  const admin = isAdmin();
  const user = getUser();
  const accountDest = admin ? "#/admin/dashboard" : "#/account";
  const accountLabel = admin ? "Admin Portal" : "Account";

  const links = [
    { id: "home", label: "Home", href: "#/" },
    { id: "about", label: "About", href: "#/about" },
    { id: "how-it-works", label: "How It Works", href: "#/how-it-works" },
    { id: "safety", label: "Safety", href: "#/safety" },
    { id: "universities", label: "Universities", href: "#/universities" },
    { id: "faq", label: "FAQ", href: "#/faq" },
    { id: "contact", label: "Contact", href: "#/contact" },
  ];

  if (loggedIn) {
    links.push({ id: admin ? "admin" : "account", label: accountLabel, href: accountDest });
  }

  return `
    <nav class="navbar">
      <div class="container nav-container">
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
          <div class="brand-text">Varsity<span>Chaka</span></div>
        </a>

        <!-- Desktop Menu -->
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
          
          <!-- Mobile-only CTA -->
          <li class="mobile-only-cta" style="display: none; padding-top: 1rem; border-top: 1px solid var(--border-subtle); width: 100%;">
            ${
              loggedIn
                ? `
                  <a href="${accountDest}" class="btn btn-outline" style="width: 100%; margin-bottom: 0.5rem;">${accountLabel}</a>
                  <button id="mobile-logout-btn" class="btn btn-secondary" style="width: 100%;">Log Out</button>
                `
                : `
                  <a href="#/login" class="btn btn-outline" style="width: 100%; margin-bottom: 0.5rem;">Log In</a>
                  <a href="#/register" class="btn btn-primary" style="width: 100%;">Get Started</a>
                `
            }
          </li>
        </ul>

        <!-- Action CTAs -->
        <div class="nav-actions">
          <div id="backend-health-pill" class="badge badge-live" title="Backend Status">
            <span class="pulse-dot"></span>
            <span id="backend-health-text" style="font-size: 0.78rem;">Connecting...</span>
          </div>

          ${
            loggedIn
              ? `
                <a href="${accountDest}" class="btn btn-outline btn-sm">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                  <span>${admin ? "Admin Dashboard" : (user ? user.full_name.split(" ")[0] : "Account")}</span>
                </a>
                <button id="nav-logout-btn" class="btn btn-secondary btn-sm" title="Log out">
                  Log Out
                </button>
              `
              : `
                <a href="#/login" class="btn btn-outline btn-sm">Log In</a>
                <a href="#/register" class="btn btn-primary btn-sm">Get Started</a>
              `
          }
        </div>

        <!-- Mobile Menu Toggle Button -->
        <button class="mobile-toggle" id="mobile-toggle" aria-label="Toggle navigation menu">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      </div>
    </nav>
  `;
}

export function initNavbarEvents() {
  const toggle = document.getElementById("mobile-toggle");
  const menu = document.getElementById("nav-menu");

  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      menu.classList.toggle("active");
    });

    // Close menu when a link is clicked
    menu.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        menu.classList.remove("active");
      });
    });
  }

  // Logout button handlers
  const navLogoutBtn = document.getElementById("nav-logout-btn");
  const mobileLogoutBtn = document.getElementById("mobile-logout-btn");

  const handleLogout = async () => {
    try {
      await fetchWithAuth("/api/v1/auth/logout", { method: "POST" });
    } catch (e) {
      // Continue clearing client state
    }
    clearAuth();
    window.location.hash = "#/login";
  };

  if (navLogoutBtn) navLogoutBtn.addEventListener("click", handleLogout);
  if (mobileLogoutBtn) mobileLogoutBtn.addEventListener("click", handleLogout);

  // Check backend health asynchronously
  checkBackendHealth();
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
        healthText.textContent = "API Live (DIU)";
        if (healthPill) healthPill.className = "badge badge-live";
      } else {
        healthText.textContent = "API Degraded";
      }
    } else {
      healthText.textContent = "Backend Offline";
      if (healthPill) healthPill.style.borderColor = "var(--border-subtle)";
    }
  } catch (err) {
    healthText.textContent = "Local Server";
  }
}
