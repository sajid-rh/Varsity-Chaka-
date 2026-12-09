import React from "react";
import ReactDOM from "react-dom/client";
import { setAuth, isAuthenticated, getUser, getRoleRedirectPath, isAdmin, clearAuth } from "../utils/auth.js";
import { LoginPage } from "../components/auth/LoginPage";

let authReactRoot = null;

/**
 * Exact Glassmorphism Authentication Viewport with Continuous Motorcycle Animation
 * - Left: Strictly "Varsity Chaka" brand typography and subtitle with no extra elements
 * - Right: Premium Translucent Glassmorphism Card (Log In & Sign Up switching)
 * - Background: Cinematic sunny campus with continuous motorcycle riding loop
 */
export function renderLoginPage(initialTab = "login") {
  return `<div id="react-auth-root" class="react-auth-root-container"></div>`;
}

export async function initLoginEvents(initialTab = "login") {
  const hash = window.location.hash || "";
  const search = window.location.search || "";
  const isAdminLoginRequest =
    hash.includes("admin=1") ||
    hash.includes("role=admin") ||
    hash.includes("admin/login") ||
    hash.includes("uni-admin") ||
    hash.includes("role=university_admin") ||
    hash.includes("role=uni-admin") ||
    search.includes("admin=1") ||
    search.includes("role=admin");

  // If already authenticated:
  if (isAuthenticated()) {
    const user = getUser();
    const isRoleSpecificLogin = hash.includes("role=passenger") || hash.includes("role=rider");

    if (isAdminLoginRequest) {
      if (isAdmin()) {
        window.location.hash = getRoleRedirectPath(user);
        return;
      } else {
        // Clear student session if admin login is specifically requested
        clearAuth();
      }
    } else if (isRoleSpecificLogin) {
      // Clear session so user can log in or register under requested role
      clearAuth();
    } else {
      const dest = getRoleRedirectPath(user);
      window.location.hash = dest;
      return;
    }
  }

  // Determine active tab
  let activeTab = initialTab;
  if (hash.includes("tab=signup") || hash.includes("#/register") || hash.includes("#/signup")) {
    activeTab = "signup";
  }

  const container = document.getElementById("react-auth-root");
  if (!container) return;

  // Unmount existing root if any to prevent memory leaks during SPA navigation
  if (authReactRoot) {
    try {
      authReactRoot.unmount();
    } catch (e) {
      // ignore
    }
    authReactRoot = null;
  }

  // Mount React Component
  authReactRoot = ReactDOM.createRoot(container);
  authReactRoot.render(
    React.createElement(LoginPage, { initialTab: activeTab, isAdminLogin: isAdminLoginRequest })
  );
}
