/**
 * Varsity Chaka — Central Admin Data & Analytics Service
 * Enterprise Service Layer connecting Admin Dashboard with Real Database APIs.
 */

import { fetchWithAuth } from "../utils/auth.js";

export const AdminService = {
  /**
   * Fetches aggregate live platform metrics from /api/v1/admin/dashboard
   */
  async getDashboardStats() {
    const res = await fetchWithAuth("/api/v1/admin/dashboard");
    if (!res.ok) {
      throw new Error(`Failed to load dashboard statistics (HTTP ${res.status})`);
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
      throw new Error(`Failed to load analytics for range ${range} (HTTP ${res.status})`);
    }
    return await res.json();
  },

  /**
   * Fetches real-time system and audit activity logs
   */
  async getActivityLogs(limit = 15) {
    const res = await fetchWithAuth(`/api/v1/admin/activity?limit=${limit}`);
    if (!res.ok) {
      throw new Error(`Failed to load platform activity logs (HTTP ${res.status})`);
    }
    return await res.json();
  },

  /**
   * Fetches live campus mobility corridor routes and demand stats
   */
  async getCorridors() {
    const res = await fetchWithAuth("/api/v1/admin/corridors");
    if (!res.ok) {
      throw new Error(`Failed to load campus corridors (HTTP ${res.status})`);
    }
    return await res.json();
  },

  /**
   * Fetches operational priority alerts computed from live database state
   */
  async getAlerts() {
    const res = await fetchWithAuth("/api/v1/admin/alerts");
    if (!res.ok) {
      throw new Error(`Failed to load operational alerts (HTTP ${res.status})`);
    }
    return await res.json();
  },

  /**
   * Fetches configured university tenants with live user and route counts
   */
  async getUniversities() {
    const res = await fetchWithAuth("/api/v1/admin/universities");
    if (!res.ok) {
      throw new Error(`Failed to load universities (HTTP ${res.status})`);
    }
    return await res.json();
  },

  /**
   * Fetches recent registered commuters from database
   */
  async getRecentUsers(limit = 6) {
    const res = await fetchWithAuth(`/api/v1/admin/users?limit=${limit}`);
    if (!res.ok) {
      throw new Error(`Failed to load users (HTTP ${res.status})`);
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
   * Executes real rider verification review (approve or reject)
   */
  async reviewRiderVerification(userId, status, note = "") {
    const res = await fetchWithAuth(`/api/v1/admin/users/${userId}/verify-rider`, {
      method: "PATCH",
      body: JSON.stringify({ status, note }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Failed to review rider verification (HTTP ${res.status})`);
    }
    return await res.json();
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
