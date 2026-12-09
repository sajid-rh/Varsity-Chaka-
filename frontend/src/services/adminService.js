/**
 * Varsity Chaka — Central Admin Data & Analytics Service
 * Enterprise Service Layer connecting Admin Dashboard with Real Database APIs.
 */

import { fetchWithAuth } from "../utils/auth.js";

/**
 * Helper to safely extract descriptive backend error message and status
 */
async function parseError(res, defaultMsg) {
  let message = `${defaultMsg} (HTTP ${res.status})`;
  let code = res.status === 503 ? "CONNECTION_REFUSED" : null;
  try {
    const err = await res.json();
    if (err?.error?.message) message = err.error.message;
    else if (err?.detail) message = err.detail;
    if (err?.error?.code) code = err.error.code;
  } catch (_) {}
  const errorObj = new Error(message);
  errorObj.status = res.status;
  errorObj.code = code;
  return errorObj;
}

export const AdminService = {
  /**
   * Fetches aggregate live platform metrics from /api/v1/admin/dashboard
   */
  async getDashboardStats() {
    const res = await fetchWithAuth("/api/v1/admin/dashboard");
    if (!res.ok) {
      throw await parseError(res, "Failed to load dashboard statistics");
    }
    return await res.json();
  },

  /**
   * Fetches dynamic time-series analytics, SVG Bézier paths, comparisons, and heatmap matrix
   * @param {string} range 'today' | '7d' | '30d' | '90d'
   */
  async getAnalytics(range = "7d") {
    const res = await fetchWithAuth(`/api/v1/admin/analytics?range=${encodeURIComponent(range)}`);
    if (!res.ok) {
      throw await parseError(res, `Failed to load analytics for range ${range}`);
    }
    return await res.json();
  },

  /**
   * Fetches real-time system and audit activity logs
   */
  async getActivityLogs(limit = 15) {
    const res = await fetchWithAuth(`/api/v1/admin/activity?limit=${limit}`);
    if (!res.ok) {
      throw await parseError(res, "Failed to load platform activity logs");
    }
    return await res.json();
  },

  /**
   * Fetches live campus mobility corridor routes and demand stats
   */
  async getCorridors() {
    const res = await fetchWithAuth("/api/v1/admin/corridors");
    if (!res.ok) {
      throw await parseError(res, "Failed to load campus corridors");
    }
    return await res.json();
  },

  /**
   * Fetches operational priority alerts computed from live database state
   */
  async getAlerts() {
    const res = await fetchWithAuth("/api/v1/admin/alerts");
    if (!res.ok) {
      throw await parseError(res, "Failed to load operational alerts");
    }
    return await res.json();
  },

  /**
   * Fetches configured university tenants with live user and route counts
   */
  async getUniversities() {
    const res = await fetchWithAuth("/api/v1/admin/universities");
    if (!res.ok) {
      throw await parseError(res, "Failed to load universities");
    }
    return await res.json();
  },

  /**
   * Fetches recent registered commuters from database
   */
  async getRecentUsers(limit = 6) {
    const res = await fetchWithAuth(`/api/v1/admin/users?limit=${limit}`);
    if (!res.ok) {
      throw await parseError(res, "Failed to load users");
    }
    return await res.json();
  },

  /**
   * Dynamically searches users by name, email, student ID, or phone
   */
  async searchUsers(query, limit = 8) {
    if (!query || !query.trim()) return [];
    const res = await fetchWithAuth(`/api/v1/admin/users?limit=${limit}&search=${encodeURIComponent(query.trim())}`);
    if (!res.ok) {
      return [];
    }
    return await res.json();
  },

  /**
   * Fetches single user detail
   */
  async getUserDetail(userId) {
    const res = await fetchWithAuth(`/api/v1/admin/users/${userId}`);
    if (!res.ok) {
      throw new Error(`Failed to load user ${userId} details (HTTP ${res.status})`);
    }
    return await res.json();
  },

  /**
   * Fetches the multi-tenant admin rider verification queue
   */
  async getRiderQueue(params = {}) {
    const q = new URLSearchParams();
    if (params.university_id) q.set("university_id", params.university_id);
    if (params.status_filter) q.set("status_filter", params.status_filter);
    if (params.search) q.set("search", params.search);
    if (params.skip !== undefined) q.set("skip", params.skip);
    if (params.limit !== undefined) q.set("limit", params.limit);

    const qs = q.toString() ? `?${q.toString()}` : "";
    const res = await fetchWithAuth(`/api/v1/admin/verification/riders/queue${qs}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Failed to fetch rider queue (HTTP ${res.status})`);
    }
    return await res.json();
  },

  /**
   * Approves a pending rider application
   */
  async verifyRider(userId) {
    if (!userId || userId === "undefined") {
      throw new Error("Invalid User ID for rider verification.");
    }
    const res = await fetchWithAuth(`/api/v1/admin/users/${userId}/verify-rider`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "approved" }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      const msg = err.detail || err.error?.message || (err.error?.details ? JSON.stringify(err.error.details) : null) || `Failed to verify rider (HTTP ${res.status})`;
      throw new Error(msg);
    }
    return await res.json();
  },

  /**
   * Rejects a pending rider application with a mandatory reason
   */
  async rejectRider(userId, rejectionReason) {
    if (!userId || userId === "undefined") {
      throw new Error("Invalid User ID for rider rejection.");
    }
    const res = await fetchWithAuth(`/api/v1/admin/users/${userId}/reject-rider`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: rejectionReason }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      const msg = err.detail || err.error?.message || (err.error?.details ? JSON.stringify(err.error.details) : null) || `Failed to reject rider (HTTP ${res.status})`;
      throw new Error(msg);
    }
    return await res.json();
  },

  /**
   * Revokes an approved rider with a mandatory reason
   */
  async revokeRider(userId, reason) {
    if (!userId || userId === "undefined") {
      throw new Error("Invalid User ID for rider revocation.");
    }
    const res = await fetchWithAuth(`/api/v1/admin/users/${userId}/revoke-rider`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      const msg = err.detail || err.error?.message || (err.error?.details ? JSON.stringify(err.error.details) : null) || `Failed to revoke rider (HTTP ${res.status})`;
      throw new Error(msg);
    }
    return await res.json();
  },

  /**
   * Approves an individual motorcycle
   */
  async verifyMotorcycle(motoId) {
    const res = await fetchWithAuth(`/api/v1/admin/motorcycles/${motoId}/verify`, {
      method: "PATCH",
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Failed to verify motorcycle (HTTP ${res.status})`);
    }
    return await res.json();
  },

  /**
   * Rejects an individual motorcycle with reason
   */
  async rejectMotorcycle(motoId, rejectionReason) {
    const res = await fetchWithAuth(`/api/v1/admin/motorcycles/${motoId}/reject`, {
      method: "PATCH",
      body: JSON.stringify({ rejection_reason: rejectionReason }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Failed to reject motorcycle (HTTP ${res.status})`);
    }
    return await res.json();
  },

  /**
   * Fetches an authenticated document blob for secure streaming preview
   */
  async fetchDocumentBlob(docPath) {
    // Clean relative path if prefixed with documents/ or api/v1/
    let path = docPath.replace(/^\/?(api\/v1\/)?(documents\/)?/, "");
    const res = await fetchWithAuth(`/api/v1/documents/${path}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Failed to load document (HTTP ${res.status})`);
    }
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    const contentType = res.headers.get("content-type") || blob.type;
    return { blob, objectUrl, contentType };
  },

  /**
   * Executes legacy rider verification review (backward compatibility)
   */
  async reviewRiderVerification(userId, status, note = "") {
    if (status === "approved" || status === "verify") {
      return this.verifyRider(userId);
    } else {
      return this.rejectRider(userId, note || "Application rejected by administrator");
    }
  },

  /**
   * Manually verifies student institutional email
   */
  async verifyUserEmail(userId) {
    const res = await fetchWithAuth(`/api/v1/admin/users/${userId}/verify-email`, {
      method: "POST",
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Failed to verify email (HTTP ${res.status})`);
    }
    return await res.json();
  },

  /**
   * Toggles user account active/suspended state
   */
  async toggleUserStatus(userId, isActive) {
    const res = await fetchWithAuth(`/api/v1/admin/users/${userId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ is_active: isActive }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Failed to update status (HTTP ${res.status})`);
    }
    return await res.json();
  },

  /**
   * Universal search across Users, Universities, Rides, and Navigation shortcuts
   * @param {string} query
   */
  async universalSearch(query) {
    if (!query || !query.trim()) {
      return { query: "", total_results: 0, results: [] };
    }
    const res = await fetchWithAuth(`/api/v1/admin/search?q=${encodeURIComponent(query.trim())}`);
    if (!res.ok) {
      throw new Error(`Search failed (HTTP ${res.status})`);
    }
    return await res.json();
  },

  /**
   * Creates a new university tenant partition dynamically
   */
  async createUniversity(uniData) {
    const res = await fetchWithAuth("/api/v1/admin/universities", {
      method: "POST",
      body: JSON.stringify(uniData),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Failed to create university (HTTP ${res.status})`);
    }
    return await res.json();
  },
};

export const adminService = AdminService;
export default AdminService;
