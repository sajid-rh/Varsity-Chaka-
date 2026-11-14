/**
 * Authentication and Session State Manager for Varsity Chaka
 */

import { buildApiUrl } from "./api.js";

const TOKEN_KEY = "varsity_chaka_token";
const USER_KEY = "varsity_chaka_user";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

export function setAuth(token, user, remember = true) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
    if (!remember) {
      sessionStorage.setItem("varsity_chaka_session_only", "true");
    } else {
      sessionStorage.removeItem("varsity_chaka_session_only");
    }
  }
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem("varsity_chaka_session_only");
}

export function isAuthenticated() {
  return Boolean(getToken());
}

export function isAdmin() {
  const user = getUser();
  if (!user || !user.role) return false;
  return ["admin", "super_admin", "university_admin"].includes(user.role);
}

const MODE_KEY = "varsity_chaka_mode";

export function getAppMode() {
  const user = getUser() || {};
  const isApprovedRider = Boolean(user.is_rider || ["rider", "admin", "superadmin", "super_admin"].includes(user.role));
  const saved = localStorage.getItem(MODE_KEY);
  if (saved === "rider" && isApprovedRider) {
    return "rider";
  }
  return "passenger";
}

export function setAppMode(mode) {
  const user = getUser() || {};
  const isApprovedRider = Boolean(user.is_rider || ["rider", "admin", "superadmin", "super_admin"].includes(user.role));
  if (mode === "rider" && !isApprovedRider) {
    localStorage.setItem(MODE_KEY, "passenger");
    window.dispatchEvent(new CustomEvent("appModeChanged", { detail: { mode: "passenger" } }));
    return false;
  }
  const newMode = mode === "rider" ? "rider" : "passenger";
  localStorage.setItem(MODE_KEY, newMode);
  window.dispatchEvent(new CustomEvent("appModeChanged", { detail: { mode: newMode } }));
  return true;
}


/**
 * Resolves the destination route based on the authenticated user's role.
 * Scalable for future platform roles (student, rider, passenger, admin, super_admin).
 */
export function getRoleRedirectPath(user) {
  if (!user || !user.role) return "#/dashboard";
  const role = String(user.role).toLowerCase();
  switch (role) {
    case "admin":
    case "super_admin":
    case "university_admin":
      return "#/admin/dashboard";
    case "rider":
    case "passenger":
    case "student":
    default:
      return "#/dashboard";
  }
}

export async function fetchWithAuth(url, options = {}) {
  const token = getToken();
  const resolvedUrl = buildApiUrl(url);
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(resolvedUrl, { ...options, headers });

  if (response.status === 401) {
    // Token expired or invalid
    clearAuth();
    window.location.hash = "#/login";
  }

  return response;
}

