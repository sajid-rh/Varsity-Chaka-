import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { fetchWithAuth } from "../../utils/auth.js";

/**
 * Admin Universities Overview Page (Phase 3)
 * Displays configured university tenants and user counts.
 */
export function renderAdminUniversitiesPage() {
  const content = `
    <!-- Top Action Bar -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
      <div>
        <h3 style="font-size: 1.25rem; margin: 0;">Configured University Tenants</h3>
        <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0.25rem 0 0 0;">
          Multi-tenant institutional partitions and their domain configurations.
        </p>
      </div>

      <div>
        <button id="uni-refresh-btn" class="btn btn-outline btn-sm">Refresh Tenants</button>
      </div>
    </div>

    <!-- Universities Table Container -->
    <div class="admin-table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th>University Name</th>
            <th>Slug Identifier</th>
            <th>Allowed Email Domain</th>
            <th>Brand Color</th>
            <th>Registered Users</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody id="admin-unis-tbody">
          <tr>
            <td colspan="6" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
              Loading universities from database...
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Multi-Tenant Architecture Note -->
    <div style="margin-top: 2rem; background: #ffffff; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 1.5rem;">
      <h4 style="font-size: 0.95rem; margin-bottom: 0.35rem; color: var(--secondary);">Multi-Tenant Domain Isolation</h4>
      <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0; line-height: 1.6;">
        Every university tenant possesses an isolated institutional domain (e.g. <code>diu.edu.bd</code>). 
        Student registrations are checked dynamically against the configured <code>email_domain</code>. 
        Upcoming universities (e.g. BRACU, NSU, AIUB) will be enabled in future phases.
      </p>
    </div>
  `;

  return renderAdminLayout("universities", content, "Campus Tenants");
}

export async function initAdminUniversitiesEvents() {
  initAdminLayoutEvents();

  const tbody = document.getElementById("admin-unis-tbody");
  const refreshBtn = document.getElementById("uni-refresh-btn");

  async function loadUniversities() {
    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
            Loading universities from database...
          </td>
        </tr>
      `;
    }

    try {
      const res = await fetchWithAuth("/api/v1/admin/universities");
      if (res.ok) {
        const unis = await res.json();
        renderTableRows(unis);
      } else {
        if (tbody) {
          tbody.innerHTML = `
            <tr>
              <td colspan="6" style="text-align: center; padding: 2.5rem; color: var(--danger);">
                Failed to load university tenants.
              </td>
            </tr>
          `;
        }
      }
    } catch (e) {
      if (tbody) {
        tbody.innerHTML = `
          <tr>
            <td colspan="6" style="text-align: center; padding: 2.5rem; color: var(--danger);">
              Error connecting to backend API.
            </td>
          </tr>
        `;
      }
    }
  }

  function renderTableRows(unis) {
    if (!tbody) return;

    if (!unis || unis.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
            No universities found.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = unis
      .map((u) => {
        const statusBadge = u.is_active
          ? `<span class="badge badge-live" style="font-size: 0.75rem;">Active Tenant</span>`
          : `<span class="badge" style="font-size: 0.75rem;">Disabled</span>`;

        const colorDot = u.primary_color
          ? `<span style="display: inline-block; width: 14px; height: 14px; border-radius: 50%; background: ${u.primary_color}; vertical-align: middle; margin-right: 6px;"></span><code>${u.primary_color}</code>`
          : `<span>Default</span>`;

        return `
          <tr>
            <td>
              <div style="font-weight: 700; color: var(--text-main);">${u.name}</div>
            </td>
            <td><code>${u.slug}</code></td>
            <td><code>@${u.email_domain}</code></td>
            <td>${colorDot}</td>
            <td>
              <span style="font-weight: 700; color: var(--primary);">${u.user_count}</span> students
            </td>
            <td>${statusBadge}</td>
          </tr>
        `;
      })
      .join("");
  }

  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      loadUniversities();
    });
  }

  loadUniversities();
}

