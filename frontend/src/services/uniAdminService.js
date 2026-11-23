import { fetchWithAuth } from "../utils/auth.js";

/**
 * University Admin API Service
 * 100% Dynamic Multi-Tenant Data Fetching & Mutation Engine.
 */
export class UniAdminService {
  static async getDashboard() {
    const res = await fetchWithAuth("/api/v1/uni-admin/dashboard");
    if (!res.ok) {
      throw new Error("Failed to load university dashboard telemetry.");
    }
    return await res.json();
  }

  static async getUsers(params = {}) {
    const query = new URLSearchParams();
    if (params.role) query.append("role", params.role);
    if (params.search) query.append("search", params.search);
    if (params.status) query.append("status", params.status);
    if (params.skip) query.append("skip", params.skip);
    if (params.limit) query.append("limit", params.limit || 50);

    const res = await fetchWithAuth(`/api/v1/uni-admin/users?${query.toString()}`);
    if (!res.ok) throw new Error("Failed to load university users.");
    return await res.json();
  }

  static async createUser(userData) {
    const res = await fetchWithAuth("/api/v1/uni-admin/users", {
      method: "POST",
      body: JSON.stringify(userData),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || "Failed to create university user.");
    }
    return await res.json();
  }

  static async updateUserStatus(userId, isActive) {
    const res = await fetchWithAuth(`/api/v1/uni-admin/users/${userId}/status?is_active=${isActive}`, {
      method: "PATCH",
    });
    if (!res.ok) throw new Error("Failed to update user status.");
    return await res.json();
  }

  static async getRiders(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.status) query.append("status", params.status);
    if (params.skip) query.append("skip", params.skip);
    if (params.limit) query.append("limit", params.limit || 50);

    const res = await fetchWithAuth(`/api/v1/uni-admin/riders?${query.toString()}`);
    if (!res.ok) throw new Error("Failed to load university riders.");
    return await res.json();
  }

  static async verifyRider(userId) {
    const res = await fetchWithAuth(`/api/v1/uni-admin/riders/${userId}/verify`, {
      method: "POST",
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || "Failed to approve rider application.");
    }
    return await res.json();
  }

  static async rejectRider(userId, reason) {
    const res = await fetchWithAuth(`/api/v1/uni-admin/riders/${userId}/reject?reason=${encodeURIComponent(reason)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || "Failed to reject rider application.");
    }
    return await res.json();
  }

  static async getRides(params = {}) {
    const query = new URLSearchParams();
    if (params.status) query.append("status", params.status);
    if (params.search) query.append("search", params.search);
    if (params.skip) query.append("skip", params.skip);
    if (params.limit) query.append("limit", params.limit || 50);

    const res = await fetchWithAuth(`/api/v1/uni-admin/rides?${query.toString()}`);
    if (!res.ok) throw new Error("Failed to load university rides.");
    return await res.json();
  }

  static async getCampus() {
    const res = await fetchWithAuth("/api/v1/uni-admin/campus");
    if (!res.ok) throw new Error("Failed to load campus locations.");
    return await res.json();
  }

  static async updateCampusProfile(data) {
    const res = await fetchWithAuth("/api/v1/uni-admin/campus/profile", {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update campus profile.");
    return await res.json();
  }

  static async getSafetyIncidents(params = {}) {
    const query = new URLSearchParams();
    if (params.status) query.append("status", params.status);
    if (params.skip) query.append("skip", params.skip);
    if (params.limit) query.append("limit", params.limit || 50);

    const res = await fetchWithAuth(`/api/v1/uni-admin/safety?${query.toString()}`);
    if (!res.ok) throw new Error("Failed to load safety incidents.");
    return await res.json();
  }

  static async resolveIncident(incidentId, notes) {
    const res = await fetchWithAuth(`/api/v1/uni-admin/safety/${incidentId}/resolve`, {
      method: "POST",
      body: JSON.stringify({ admin_notes: notes, status: "resolved" }),
    });
    if (!res.ok) throw new Error("Failed to resolve safety incident.");
    return await res.json();
  }

  static async getAnnouncements() {
    const res = await fetchWithAuth("/api/v1/uni-admin/announcements");
    if (!res.ok) throw new Error("Failed to load university announcements.");
    return await res.json();
  }

  static async createAnnouncement(data) {
    const res = await fetchWithAuth("/api/v1/uni-admin/announcements", {
      method: "POST",
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to broadcast announcement.");
    return await res.json();
  }

  static async getSettings() {
    const res = await fetchWithAuth("/api/v1/uni-admin/settings");
    if (!res.ok) throw new Error("Failed to load university settings.");
    return await res.json();
  }

  static async updateSettings(data) {
    const res = await fetchWithAuth("/api/v1/uni-admin/settings", {
      method: "PUT",
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update university settings.");
    return await res.json();
  }
}
