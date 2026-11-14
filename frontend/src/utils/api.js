/**
 * Centralized API Client & Connectivity Manager for Varsity Chaka
 * Ensures consistent frontend-to-backend communication across
 * development (Vite dev server proxy), preview, and production environments.
 */

import { getToken, clearAuth } from "./auth.js";

// Centralized API Base URL resolver:
// Prioritizes explicit VITE_API_BASE_URL or VITE_API_URL env vars if configured,
// falling back to empty string "" which uses relative path via Vite reverse proxy (/api).
export function getApiBaseUrl() {
  const envUrl =
    (typeof import.meta !== "undefined" && import.meta.env
      ? import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL
      : "") || "";
  return envUrl.trim().replace(/\/+$/, "");
}

/**
 * Builds an absolute or proxy-relative URL for an API endpoint.
 * @param {string} endpoint - e.g. "/api/v1/auth/login"
 * @returns {string} Fully resolved URL
 */
export function buildApiUrl(endpoint) {
  if (!endpoint) return "";
  if (endpoint.startsWith("http://") || endpoint.startsWith("https://")) {
    return endpoint;
  }
  const base = getApiBaseUrl();
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  return base ? `${base}${cleanEndpoint}` : cleanEndpoint;
}

/**
 * Performs a fast, non-blocking health check against the backend.
 * @returns {Promise<{ isOnline: boolean, status?: string, database?: string, error?: string }>}
 */
export async function checkBackendHealth() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500);

  try {
    const healthUrl = buildApiUrl("/api/health");
    const res = await fetch(healthUrl, {
      method: "GET",
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      return { isOnline: true, status: data.status || "healthy", database: data.database };
    }
    return { isOnline: false, status: `HTTP ${res.status}`, error: "Backend responded with non-200 status" };
  } catch (err) {
    clearTimeout(timeoutId);
    return {
      isOnline: false,
      status: "unreachable",
      error: err.name === "AbortError" ? "Backend health check timed out" : err.message,
    };
  }
}

/**
 * Bulletproof API fetch wrapper with automatic token management,
 * safe response parsing, and clear network error discrimination.
 *
 * @param {string} endpoint - API path or full URL
 * @param {RequestInit & { skipAuth?: boolean, skipAuthRedirect?: boolean }} options
 * @returns {Promise<{ ok: boolean, status: number, data: any, error?: string, isNetworkError?: boolean }>}
 */
export async function apiFetch(endpoint, options = {}) {
  const url = buildApiUrl(endpoint);
  const token = getToken();

  const headers = {
    Accept: "application/json",
    ...(options.headers || {}),
  };

  // Add Authorization header if available and not skipped
  if (token && !options.skipAuth && !headers["Authorization"]) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // Auto-set Content-Type for JSON payloads
  if (options.body && !(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    // Safely parse JSON or text response
    let data = null;
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      try {
        data = await response.json();
      } catch (parseErr) {
        data = null;
      }
    } else {
      try {
        const text = await response.text();
        data = text ? { detail: text } : null;
      } catch (textErr) {
        data = null;
      }
    }

    // Handle token expiration for authenticated calls
    if (response.status === 401 && !options.skipAuthRedirect && !endpoint.includes("/auth/login")) {
      clearAuth();
      window.location.hash = "#/login";
    }

    // Extract standardized error message
    let errorMessage = null;
    if (!response.ok) {
      if (data && typeof data === "object") {
        errorMessage = data.error?.message || data.detail || data.message;
        if (!errorMessage && Array.isArray(data.error?.details)) {
          errorMessage = data.error.details.map((d) => d.msg || d.message).join(", ");
        }
      }
      if (!errorMessage) {
        if (response.status === 401) {
          errorMessage = "Invalid username/email or password.";
        } else if (response.status === 403) {
          errorMessage = "Access forbidden. Account may be unverified or deactivated.";
        } else if (response.status === 404) {
          errorMessage = "The requested resource was not found.";
        } else if (response.status === 503) {
          errorMessage = "Backend service is currently unavailable. Please verify backend status.";
        } else if (response.status >= 500) {
          errorMessage = `Internal server error (HTTP ${response.status}).`;
        } else {
          errorMessage = `Request failed with HTTP status ${response.status}.`;
        }
      }
    }

    return {
      ok: response.ok,
      status: response.status,
      data: data,
      error: errorMessage,
      isNetworkError: false,
      response: response,
    };
  } catch (netErr) {
    // True network-level error (ERR_CONNECTION_REFUSED, offline, DNS failure, etc.)
    return {
      ok: false,
      status: 0,
      data: null,
      error: netErr.message || "Network connection failed",
      isNetworkError: true,
      response: null,
    };
  }
}

