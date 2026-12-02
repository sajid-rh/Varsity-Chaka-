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
    // Flag for one-time rider welcome animation on passenger dashboard
    sessionStorage.setItem("riderPlayed", "pending");
  }
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    if (!isApprovedRider(user)) {
      localStorage.setItem(MODE_KEY, "passenger");
    }
  }
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(MODE_KEY);
  sessionStorage.removeItem("varsity_chaka_session_only");
  sessionStorage.removeItem("riderPlayed");
  sessionStorage.removeItem("vc_trip_sim_state_v1");
  sessionStorage.removeItem("vc_started_trips_alerted");
  sessionStorage.removeItem("vc_popup_shown_notif_id");
  try {
    Object.keys(sessionStorage).forEach((key) => {
      if (key.startsWith("vc_arrival_dismissed_v1_") || key.startsWith("vc_paid_dialog_dismissed_v1_")) {
        sessionStorage.removeItem(key);
      }
    });
  } catch {}
}

export function isAuthenticated() {
  return Boolean(getToken());
}

export function isAdmin() {
  const user = getUser();
  if (!user || !user.role) return false;
  return ["admin", "super_admin", "university_admin"].includes(user.role);
}

export function isUniversityAdmin() {
  const user = getUser();
  if (!user || !user.role) return false;
  return user.role === "university_admin";
}

export function isSuperAdmin() {
  const user = getUser();
  if (!user || !user.role) return false;
  return ["admin", "super_admin"].includes(user.role);
}

const MODE_KEY = "varsity_chaka_mode";

export function isApprovedRider(user) {
  const u = user || getUser() || {};
  if (["admin", "superadmin", "super_admin"].includes(u.role)) {
    return true;
  }
  return Boolean(u.is_rider && u.rider_verification_status === "approved");
}

export function getAppMode() {
  const user = getUser();
  if (!user) {
    return "passenger";
  }
  if (["admin", "superadmin", "super_admin"].includes(user.role)) {
    const saved = localStorage.getItem(MODE_KEY);
    return saved === "rider" ? "rider" : "passenger";
  }
  // Strict role separation: A rider account is in rider mode, passenger in passenger mode
  if (user.is_rider && !user.is_passenger) {
    return "rider";
  }
  if (!user.is_rider) {
    return "passenger";
  }
  const saved = localStorage.getItem(MODE_KEY);
  return saved === "rider" ? "rider" : "passenger";
}

export function setAppMode(mode) {
  const user = getUser();
  if (!user) return false;

  const isAdminUser = ["admin", "superadmin", "super_admin"].includes(user.role);
  if (!isAdminUser) {
    // Non-admins cannot switch away from their registered role
    if (user.is_rider && !user.is_passenger && mode !== "rider") {
      return false;
    }
    if (!user.is_rider && mode !== "passenger") {
      return false;
    }
  }

  const newMode = mode === "rider" ? "rider" : "passenger";
  localStorage.setItem(MODE_KEY, newMode);
  window.dispatchEvent(new CustomEvent("appModeChanged", {
    detail: {
      mode: newMode,
      success: true,
    }
  }));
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
      return "#/admin/dashboard";
    case "university_admin":
      return "#/uni-admin/dashboard";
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
    Accept: "application/json",
    ...(options.headers || {}),
  };

  // Do not set default application/json header if sending multipart/FormData
  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // Configurable request timeout with AbortController
  const timeoutMs = options.timeoutMs || 10000;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(resolvedUrl, {
      ...options,
      headers,
      signal: options.signal || controller.signal,
    });
  } catch (err) {
    clearTimeout(timeoutId);
    const isTimeout = err.name === "AbortError";
    const errorMsg = isTimeout
      ? `API request timed out after ${timeoutMs}ms.`
      : `Failed to connect to backend API server at ${resolvedUrl}.`;

    // Return standard synthetic response object so callers don't throw unhandled errors
    return new Response(
      JSON.stringify({
        success: false,
        error: {
          status_code: 503,
          message: errorMsg,
          code: isTimeout ? "TIMEOUT" : "CONNECTION_REFUSED",
        },
        detail: errorMsg,
      }),
      {
        status: 503,
        statusText: "Service Unavailable",
        headers: { "Content-Type": "application/json" },
      }
    );
  } finally {
    clearTimeout(timeoutId);
  }

  if (response.status === 401 && !options.skipAuthRedirect) {
    const isLoginPage = typeof window !== "undefined" && window.location && window.location.hash.includes("/login");
    if (!isLoginPage) {
      clearAuth();
      const isAdminRoute = typeof window !== "undefined" && window.location && window.location.hash.includes("/admin");
      window.location.hash = isAdminRoute ? "#/login?admin=1" : "#/login";
    }
  }

  return response;
}

