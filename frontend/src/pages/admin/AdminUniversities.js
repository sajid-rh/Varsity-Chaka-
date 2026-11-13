import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { fetchWithAuth } from "../../utils/auth.js";
import { showAdminToast } from "../../utils/adminToast.js";

/**
 * Admin Universities & Domains Management View (Phase 3 Expanded)
 * Supports university tenant listing, detailed tenant metrics, and authorized domain security management.
 */
export function renderAdminUniversitiesPage(viewMode = "list") {
  const isDomainsView = viewMode === "domains";
  const activeSidebarTab = isDomainsView ? "universities-domains" : "universities";
  const title = isDomainsView ? "Authorized Campus Domains" : "University Tenants";

  const content = isDomainsView
    ? renderDomainsContent()
    : renderUniversitiesListContent();

  return renderAdminLayout(activeSidebarTab, content, title);
}

function renderUniversitiesListContent() {
  return `
    <!-- Top Action Bar -->
    <div class="admin-filter-bar">
      <div>
        <h3 style="font-size: 1.25rem; margin: 0;">Configured University Tenants</h3>
        <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0.25rem 0 0 0;">
          Multi-tenant institutional partitions, campus domain parameters, and real registered peer metrics.
        </p>
      </div>

      <div style="display: flex; gap: 0.75rem;">
        <button id="uni-refresh-btn" class="btn btn-outline btn-sm" style="display: flex; align-items: center; gap: 0.4rem;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
          <span>Refresh</span>
        </button>
      </div>
    </div>

    <!-- Universities Table Container -->
    <div class="admin-table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th>University Name</th>
            <th>Slug Identifier</th>
            <th>Allowed Domain</th>
            <th>Brand Accent</th>
            <th>Registered Peers</th>
            <th>Tenant Status</th>
            <th style="text-align: right;">Action</th>
          </tr>
        </thead>
        <tbody id="admin-unis-tbody">
          <tr>
            <td colspan="7" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
              Loading university tenants from database...
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Multi-Tenant Architecture Note -->
    <div style="margin-top: 2rem; background: #ffffff; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 1.5rem;">
      <div style="display: flex; align-items: flex-start; gap: 1rem;">
        <div style="width: 40px; height: 40px; border-radius: var(--radius-md); background: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
        </div>
        <div>
          <h4 style="font-size: 0.95rem; margin-bottom: 0.35rem; color: var(--secondary);">Institutional Partitioning Principle</h4>
          <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0; line-height: 1.6;">
            Varsity Chaka is strictly architected around university domains. Users from one institution only see and share rides with verified students from their own university. 
            All ride offers and requests in Phase 4 and beyond are partitioned by <code>university_id</code>.
          </p>
        </div>
      </div>
    </div>

    <!-- University Detail Modal Container -->
    <div id="admin-uni-modal-container"></div>
  `;
}

function renderDomainsContent() {
  return `
    <div class="admin-filter-bar">
      <div>
        <h3 style="font-size: 1.25rem; margin: 0;">Authorized University Domains</h3>
        <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0.25rem 0 0 0;">
          Configured institutional email domains and registration validation policies.
        </p>
      </div>

      <div style="display: flex; gap: 0.75rem;">
        <span class="badge badge-live">Strict Verification Enforced</span>
      </div>
    </div>

    <!-- Active Domain Card -->
    <div class="card" style="padding: 1.75rem; margin-bottom: 2rem;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; border-bottom: 1px solid var(--border-subtle); padding-bottom: 1rem;">
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <div style="width: 36px; height: 36px; border-radius: var(--radius-sm); background: #ecfdf5; color: #059669; display: flex; align-items: center; justify-content: center;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          </div>
          <div>
            <h4 style="font-size: 1.1rem; margin: 0; color: var(--text-main);">Daffodil International University (DIU)</h4>
            <span style="font-size: 0.82rem; color: var(--text-light);">Primary Launch Tenant &bull; Slug: <code>diu</code></span>
          </div>
        </div>
        <span class="badge badge-live">Active Whitelist</span>
      </div>

      <div class="admin-detail-grid" style="margin-bottom: 1.5rem;">
        <div class="admin-detail-item">
          <span class="admin-detail-label">Authorized Domain Pattern</span>
          <span class="admin-detail-val"><code style="font-size: 1.05rem; color: var(--primary);">@diu.edu.bd</code></span>
        </div>
        <div class="admin-detail-item">
          <span class="admin-detail-label">Registration Policy</span>
          <span class="admin-detail-val">Strict Domain Matching &amp; OTP Verification</span>
        </div>
        <div class="admin-detail-item">
          <span class="admin-detail-label">Disposable Email Rejection</span>
          <span class="admin-detail-val" style="color: #059669;">Enabled (Blocked)</span>
        </div>
        <div class="admin-detail-item">
          <span class="admin-detail-label">Campus Corridors</span>
          <span class="admin-detail-val">Ashulia Daffodil Smart City &bull; Dhanmondi</span>
        </div>
      </div>

      <div style="background-color: var(--bg-subtle); border-radius: var(--radius-md); padding: 1rem 1.25rem; font-size: 0.85rem; color: var(--text-muted); line-height: 1.5;">
        <strong>Validation Rule:</strong> During registration, the platform inspects the candidate's email suffix. Any email not ending in <code>@diu.edu.bd</code> is rejected with an institutional access restriction code.
      </div>
    </div>

    <!-- Planned Universities Queue -->
    <div class="card" style="padding: 1.75rem;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
        <h4 style="font-size: 1.05rem; margin: 0;">Multi-University Expansion Pipeline</h4>
        <span class="badge" style="background-color: var(--bg-subtle); color: var(--text-muted);">Future Roadmap</span>
      </div>

      <p style="font-size: 0.88rem; color: var(--text-muted); line-height: 1.6; margin-bottom: 1.25rem;">
        Varsity Chaka's schema is architected to support multiple universities with tenant isolation. Institutional domain records for prospective partner universities are configured in the roadmap:
      </p>

      <div class="admin-table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th>University</th>
              <th>Target Domain</th>
              <th>Campus Corridors</th>
              <th>Onboarding Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>BRAC University (BRACU)</strong></td>
              <td><code>@g.bracu.ac.bd</code></td>
              <td>Merul Badda Campus &bull; Mohakhali</td>
              <td><span class="badge" style="background: #f1f5f9; color: #64748b;">Roadmap Expansion</span></td>
            </tr>
            <tr>
              <td><strong>North South University (NSU)</strong></td>
              <td><code>@northsouth.edu</code></td>
              <td>Bashundhara R/A &bull; Kuril</td>
              <td><span class="badge" style="background: #f1f5f9; color: #64748b;">Roadmap Expansion</span></td>
            </tr>
            <tr>
              <td><strong>American International University-BD (AIUB)</strong></td>
              <td><code>@aiub.edu</code></td>
              <td>Kuratoli, Kuril &bull; Banani</td>
              <td><span class="badge" style="background: #f1f5f9; color: #64748b;">Roadmap Expansion</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
}

let cachedUniversities = [];

export async function initAdminUniversitiesEvents(viewMode = "list") {
  initAdminLayoutEvents();

  if (viewMode === "domains") {
    // Domains view is static representation of institutional security rules
    return;
  }

  const tbody = document.getElementById("admin-unis-tbody");
  const refreshBtn = document.getElementById("uni-refresh-btn");

  async function loadUniversities() {
    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
            <div style="display: inline-block; margin-bottom: 0.5rem;"><span class="pulse-dot"></span></div>
            <div>Loading university tenants...</div>
          </td>
        </tr>
      `;
    }

    try {
      const res = await fetchWithAuth("/api/v1/admin/universities");
      if (res.ok) {
        cachedUniversities = await res.json();
        renderTableRows(cachedUniversities);
      } else {
        if (tbody) {
          tbody.innerHTML = `
            <tr>
              <td colspan="7" style="text-align: center; padding: 2.5rem; color: var(--danger);">
                Failed to load university tenants. Status: ${res.status}
              </td>
            </tr>
          `;
        }
      }
    } catch (e) {
      if (tbody) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" style="text-align: center; padding: 2.5rem; color: var(--danger);">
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
          <td colspan="7" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
            No university tenants found.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = unis
      .map((u) => {
        const statusBadge = u.is_active
          ? `<span class="badge badge-live" style="font-size: 0.72rem;">Active Tenant</span>`
          : `<span class="badge" style="font-size: 0.72rem;">Disabled</span>`;

        const colorDot = u.primary_color
          ? `<span style="display: inline-block; width: 12px; height: 12px; border-radius: 50%; background: ${u.primary_color}; vertical-align: middle; margin-right: 6px;"></span><code>${u.primary_color}</code>`
          : `<span>Default</span>`;

        return `
          <tr>
            <td>
              <div style="font-weight: 700; color: var(--text-main); font-size: 0.95rem;">${u.name}</div>
              <div style="font-size: 0.78rem; color: var(--text-light);">ID: #${u.id}</div>
            </td>
            <td><code>${u.slug}</code></td>
            <td><code>@${u.email_domain}</code></td>
            <td>${colorDot}</td>
            <td>
              <span style="font-weight: 800; color: var(--primary); font-size: 1rem;">${u.user_count}</span> students
            </td>
            <td>${statusBadge}</td>
            <td style="text-align: right;">
              <button class="btn btn-outline btn-sm view-uni-btn" data-id="${u.id}" style="font-size: 0.78rem; padding: 0.3rem 0.65rem;">
                View Details
              </button>
            </td>
          </tr>
        `;
      })
      .join("");

    // Details modal trigger
    document.querySelectorAll(".view-uni-btn").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        const uniId = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        openUniversityDetailModal(uniId);
      });
    });
  }

  async function openUniversityDetailModal(uniId) {
    const modalContainer = document.getElementById("admin-uni-modal-container");
    if (!modalContainer) return;

    try {
      const res = await fetchWithAuth(`/api/v1/admin/universities/${uniId}`);
      if (!res.ok) {
        showAdminToast("Failed to fetch university details.", "error");
        return;
      }
      const uni = await res.json();

      modalContainer.innerHTML = `
        <div class="admin-modal-overlay" id="uni-modal-backdrop">
          <div class="admin-modal-container" style="max-width: 580px;">
            <div class="admin-modal-header">
              <div style="display: flex; align-items: center; gap: 0.75rem;">
                <div style="width: 36px; height: 36px; border-radius: var(--radius-sm); background: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center; font-weight: 800;">
                  ${uni.slug.toUpperCase()}
                </div>
                <div>
                  <h3 style="font-size: 1.15rem; margin: 0;">${uni.name}</h3>
                  <div style="font-size: 0.8rem; color: var(--text-light);">Tenant #${uni.id} &bull; Slug: ${uni.slug}</div>
                </div>
              </div>
              <button id="close-uni-modal-x" style="background: none; border: none; font-size: 1.35rem; color: #94a3b8; cursor: pointer;">&times;</button>
            </div>

            <div class="admin-modal-body">
              <div class="admin-detail-grid" style="margin-bottom: 1.5rem;">
                <div class="admin-detail-item">
                  <span class="admin-detail-label">Authorized Email Domain</span>
                  <span class="admin-detail-val"><code>@${uni.email_domain}</code></span>
                </div>
                <div class="admin-detail-item">
                  <span class="admin-detail-label">Status</span>
                  <span class="admin-detail-val">${uni.is_active ? "Active Platform Tenant" : "Disabled"}</span>
                </div>
                <div class="admin-detail-item">
                  <span class="admin-detail-label">Total Registered Users</span>
                  <span class="admin-detail-val" style="font-size: 1.15rem; font-weight: 800; color: var(--primary);">${uni.total_users}</span>
                </div>
                <div class="admin-detail-item">
                  <span class="admin-detail-label">Verified Student Peers</span>
                  <span class="admin-detail-val" style="font-weight: 700; color: #059669;">${uni.total_verified}</span>
                </div>
                <div class="admin-detail-item">
                  <span class="admin-detail-label">Registered Campus Riders</span>
                  <span class="admin-detail-val" style="font-weight: 700; color: var(--secondary);">${uni.total_riders}</span>
                </div>
                <div class="admin-detail-item">
                  <span class="admin-detail-label">Partition Created</span>
                  <span class="admin-detail-val" style="font-size: 0.85rem;">${new Date(uni.created_at).toLocaleDateString()}</span>
                </div>
              </div>

              <div style="background-color: var(--bg-subtle); border-radius: var(--radius-md); padding: 1rem 1.25rem;">
                <h4 style="font-size: 0.85rem; margin: 0 0 0.35rem 0; color: var(--secondary);">Corridor Geofence Scope</h4>
                <p style="font-size: 0.82rem; color: var(--text-muted); margin: 0; line-height: 1.5;">
                  Daffodil Smart City (DSC) Ashulia campus corridor and Dhanmondi campus commuter routes. Peer matching in future phases will enforce these corridor boundaries.
                </p>
              </div>
            </div>

            <div class="admin-modal-footer">
              <button id="close-uni-modal-btn" class="btn btn-outline btn-sm">Close</button>
            </div>
          </div>
        </div>
      `;

      const closeModal = () => {
        modalContainer.innerHTML = "";
      };

      document.getElementById("close-uni-modal-x")?.addEventListener("click", closeModal);
      document.getElementById("close-uni-modal-btn")?.addEventListener("click", closeModal);
      document.getElementById("uni-modal-backdrop")?.addEventListener("click", (e) => {
        if (e.target.id === "uni-modal-backdrop") closeModal();
      });
    } catch (err) {
      showAdminToast("Error loading university details.", "error");
    }
  }

  if (refreshBtn) {
    refreshBtn.addEventListener("click", loadUniversities);
  }

  loadUniversities();
}
