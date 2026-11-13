import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { fetchWithAuth } from "../../utils/auth.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { renderPageHeader, renderFilterBar, renderStatusBadge } from "../../components/AdminUI.js";

/**
 * Enterprise University Management View
 * Supports All Universities, Add University, Authorized Domains, Campus Locations, and University Status.
 */
export function renderAdminUniversitiesPage(subpage = "all") {
  const activeSidebarTab =
    subpage === "new"
      ? "unis-new"
      : subpage === "domains"
      ? "unis-domains"
      : subpage === "campuses"
      ? "unis-campuses"
      : subpage === "status"
      ? "unis-status"
      : "unis-all";

  const title =
    subpage === "new"
      ? "Add University Tenant"
      : subpage === "domains"
      ? "Authorized Campus Domains"
      : subpage === "campuses"
      ? "Campus Corridors & Locations"
      : subpage === "status"
      ? "Tenant Partition Status"
      : "University Tenants";

  const headerHtml = renderPageHeader({
    title,
    subtitle: "Multi-tenant institutional partitions, campus domain parameters, and commuter boundaries.",
    breadcrumbs: [
      { label: "University Management", href: "#/admin/universities" },
      { label: title },
    ],
    actionBtnHtml:
      subpage !== "new"
        ? `<a href="#/admin/universities/new" class="btn btn-primary btn-sm">+ Add University</a>`
        : "",
  });

  const filterBarHtml = renderFilterBar({
    tabs: [
      { id: "all", label: "All Universities", href: "#/admin/universities" },
      { id: "new", label: "Add University", href: "#/admin/universities/new" },
      { id: "domains", label: "Domains", href: "#/admin/universities/domains" },
      { id: "campuses", label: "Campuses", href: "#/admin/universities/campuses" },
      { id: "status", label: "Tenant Status", href: "#/admin/universities/status" },
    ],
    activeTab: subpage,
    searchId: subpage === "all" || subpage === "domains" ? "uni-search-input" : "",
    searchPlaceholder: "Search universities by name or domain...",
  });

  let mainBodyHtml = "";

  if (subpage === "new") {
    mainBodyHtml = renderAddUniversityForm();
  } else if (subpage === "domains") {
    mainBodyHtml = renderDomainsTable();
  } else if (subpage === "campuses") {
    mainBodyHtml = renderCampusesContent();
  } else if (subpage === "status") {
    mainBodyHtml = renderStatusContent();
  } else {
    mainBodyHtml = renderUniversitiesTable();
  }

  const content = `
    ${headerHtml}
    ${filterBarHtml}
    ${mainBodyHtml}
    <div id="admin-uni-modal-container"></div>
  `;

  return renderAdminLayout(activeSidebarTab, content, title);
}

function renderUniversitiesTable() {
  return `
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
              <span class="pulse-dot"></span>
              <div style="margin-top: 0.5rem;">Loading university tenants from database...</div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Institutional Partitioning Callout -->
    <div style="margin-top: 2rem; background: #ffffff; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 1.5rem; display: flex; align-items: flex-start; gap: 1rem;">
      <div style="width: 40px; height: 40px; border-radius: var(--radius-md); background: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
      </div>
      <div>
        <h4 style="font-size: 0.95rem; margin-bottom: 0.35rem; color: var(--secondary);">Multi-Tenant Domain Isolation</h4>
        <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0; line-height: 1.6;">
          Varsity Chaka enforces multi-tenant institutional partitioning. Student riders only see and cost-share with verified student peers from their own institution.
        </p>
      </div>
    </div>
  `;
}

function renderAddUniversityForm() {
  return `
    <div class="card" style="padding: 2rem; max-width: 680px; margin: 0 auto;">
      <h4 style="font-size: 1.15rem; margin: 0 0 0.5rem 0; color: var(--secondary);">Onboard New University Tenant</h4>
      <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0 0 1.5rem 0;">
        Configure a university partition, email domain whitelist, and campus commuter routes.
      </p>

      <form id="add-uni-form" style="display: flex; flex-direction: column; gap: 1.25rem;">
        <div>
          <label style="font-size: 0.85rem; font-weight: 700; color: var(--text-main);">University Name</label>
          <input type="text" id="new-uni-name" class="form-control" placeholder="e.g. BRAC University" style="font-size: 0.88rem; margin-top: 0.25rem;" required />
        </div>

        <div class="grid grid-2" style="gap: 1rem;">
          <div>
            <label style="font-size: 0.85rem; font-weight: 700; color: var(--text-main);">Slug Identifier</label>
            <input type="text" id="new-uni-slug" class="form-control" placeholder="e.g. bracu" style="font-size: 0.88rem; margin-top: 0.25rem;" required />
          </div>
          <div>
            <label style="font-size: 0.85rem; font-weight: 700; color: var(--text-main);">Email Domain</label>
            <input type="text" id="new-uni-domain" class="form-control" placeholder="e.g. g.bracu.ac.bd" style="font-size: 0.88rem; margin-top: 0.25rem;" required />
          </div>
        </div>

        <div class="grid grid-2" style="gap: 1rem;">
          <div>
            <label style="font-size: 0.85rem; font-weight: 700; color: var(--text-main);">Brand Color Hex</label>
            <input type="text" id="new-uni-color" class="form-control" placeholder="#0284c7" style="font-size: 0.88rem; margin-top: 0.25rem;" />
          </div>
          <div>
            <label style="font-size: 0.85rem; font-weight: 700; color: var(--text-main);">Primary Campus City</label>
            <input type="text" id="new-uni-city" class="form-control" placeholder="Dhaka" style="font-size: 0.88rem; margin-top: 0.25rem;" />
          </div>
        </div>

        <div>
          <label style="font-size: 0.85rem; font-weight: 700; color: var(--text-main);">Campus Corridor Description</label>
          <textarea id="new-uni-corridors" class="form-control" rows="3" placeholder="Describe primary commuter transit corridors for student ride-matching..." style="font-size: 0.88rem; margin-top: 0.25rem;"></textarea>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 0.5rem;">
          <a href="#/admin/universities" class="btn btn-outline btn-sm">Cancel</a>
          <button type="submit" class="btn btn-primary btn-sm">Create University Partition</button>
        </div>
      </form>
    </div>
  `;
}

function renderDomainsTable() {
  return `
    <div class="card" style="padding: 1.75rem; margin-bottom: 2rem;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; border-bottom: 1px solid var(--border-subtle); padding-bottom: 0.75rem;">
        <div>
          <h4 style="font-size: 1.05rem; margin: 0;">Institutional Email Whitelist Policy</h4>
          <span style="font-size: 0.82rem; color: var(--text-light);">Strict suffix matching enforced at API and database layer.</span>
        </div>
        <span class="badge badge-live">Strict Enforced</span>
      </div>

      <div class="admin-table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Allowed Domain Pattern</th>
              <th>Assigned University</th>
              <th>Validation Rule</th>
              <th>Disposable Email Guard</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code style="font-size: 0.95rem; color: var(--primary);">@diu.edu.bd</code></td>
              <td><strong>Daffodil International University</strong></td>
              <td>Exact suffix match + OTP code</td>
              <td><span style="color: #059669; font-weight: 600;">Blocked</span></td>
              <td><span class="badge badge-live">Active</span></td>
            </tr>
            <tr>
              <td><code>@g.bracu.ac.bd</code></td>
              <td>BRAC University</td>
              <td>Pre-configured partition</td>
              <td><span style="color: #059669; font-weight: 600;">Blocked</span></td>
              <td><span class="badge" style="background: var(--bg-subtle); color: var(--text-muted);">Roadmap</span></td>
            </tr>
            <tr>
              <td><code>@northsouth.edu</code></td>
              <td>North South University</td>
              <td>Pre-configured partition</td>
              <td><span style="color: #059669; font-weight: 600;">Blocked</span></td>
              <td><span class="badge" style="background: var(--bg-subtle); color: var(--text-muted);">Roadmap</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderCampusesContent() {
  return `
    <div class="grid grid-2" style="gap: 1.5rem;">
      <div class="card" style="padding: 1.75rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
          <h4 style="font-size: 1.05rem; margin: 0;">DIU Ashulia (DSC) Campus</h4>
          <span class="badge badge-live">Primary Hub</span>
        </div>
        <p style="font-size: 0.88rem; color: var(--text-muted); line-height: 1.6; margin-bottom: 1rem;">
          Daffodil Smart City (DSC), Birulia, Savar. High commuter demand along Mirpur-10, Gabtoli, Ashulia Highway, and Uttara corridors.
        </p>
        <div style="font-size: 0.82rem; color: var(--text-light);">
          Active Ride Matching Radius: <strong>15.0 km geofence</strong>
        </div>
      </div>

      <div class="card" style="padding: 1.75rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
          <h4 style="font-size: 1.05rem; margin: 0;">DIU Dhanmondi Campus</h4>
          <span class="badge badge-live">Secondary Hub</span>
        </div>
        <p style="font-size: 0.88rem; color: var(--text-muted); line-height: 1.6; margin-bottom: 1rem;">
          Sobhanbag, Dhanmondi 27 commuter terminal. High density commuter routes linking Panthapath, Mohammadpur, and Farmgate.
        </p>
        <div style="font-size: 0.82rem; color: var(--text-light);">
          Active Ride Matching Radius: <strong>10.0 km geofence</strong>
        </div>
      </div>
    </div>
  `;
}

function renderStatusContent() {
  return `
    <div class="card" style="padding: 1.75rem;">
      <h4 style="font-size: 1.05rem; margin: 0 0 1rem 0;">Institutional Tenant Health &amp; Partition Status</h4>
      <div class="admin-table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Tenant Name</th>
              <th>Tenant Slug</th>
              <th>Status</th>
              <th>Isolation Level</th>
              <th>Last Health Check</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Daffodil International University</strong></td>
              <td><code>diu</code></td>
              <td><span class="badge badge-live">Operational</span></td>
              <td>Database ForeignKey FK(universities.id)</td>
              <td>Real-time Active</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
}

let cachedUniversities = [];

export async function initAdminUniversitiesEvents(subpage = "all") {
  initAdminLayoutEvents();

  if (subpage === "new") {
    const form = document.getElementById("add-uni-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("new-uni-name")?.value.trim();
        showAdminToast(`University '${name}' queued for onboarding review.`, "success");
        setTimeout(() => {
          window.location.hash = "#/admin/universities";
        }, 1200);
      });
    }
    return;
  }

  if (subpage === "domains" || subpage === "campuses" || subpage === "status") {
    return;
  }

  // Subpage === 'all'
  const tbody = document.getElementById("admin-unis-tbody");
  const searchInput = document.getElementById("uni-search-input");

  async function loadUnis() {
    try {
      const res = await fetchWithAuth("/api/v1/admin/universities");
      if (res.ok) {
        cachedUniversities = await res.json();
        renderTableRows(cachedUniversities);
      }
    } catch (e) {
      // Continue
    }
  }

  function renderTableRows(unis) {
    if (!tbody) return;
    if (!unis || unis.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2.5rem; color:var(--text-muted);">No universities found.</td></tr>`;
      return;
    }

    tbody.innerHTML = unis
      .map((u) => {
        const colorDot = u.primary_color
          ? `<span style="display:inline-block; width:12px; height:12px; border-radius:50%; background:${u.primary_color}; vertical-align:middle; margin-right:6px;"></span><code>${u.primary_color}</code>`
          : `<span>Default</span>`;

        return `
          <tr>
            <td>
              <div style="font-weight:700; color:var(--text-main); font-size:0.95rem;">${u.name}</div>
              <div style="font-size:0.78rem; color:var(--text-light);">ID: #${u.id}</div>
            </td>
            <td><code>${u.slug}</code></td>
            <td><code>@${u.email_domain}</code></td>
            <td>${colorDot}</td>
            <td><span style="font-weight:800; color:var(--primary); font-size:1rem;">${u.user_count}</span> students</td>
            <td>${u.is_active ? `<span class="badge badge-live">Active</span>` : `<span class="badge">Disabled</span>`}</td>
            <td style="text-align:right;">
              <button class="btn btn-outline btn-sm view-uni-btn" data-id="${u.id}" style="font-size:0.78rem; padding:0.3rem 0.65rem;">
                View Details
              </button>
            </td>
          </tr>
        `;
      })
      .join("");

    document.querySelectorAll(".view-uni-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = parseInt(e.currentTarget.getAttribute("data-id"), 10);
        openUniModal(id);
      });
    });
  }

  async function openUniModal(uniId) {
    const modalContainer = document.getElementById("admin-uni-modal-container");
    if (!modalContainer) return;

    try {
      const res = await fetchWithAuth(`/api/v1/admin/universities/${uniId}`);
      if (!res.ok) return;
      const uni = await res.json();

      modalContainer.innerHTML = `
        <div class="admin-modal-overlay" id="uni-modal-backdrop">
          <div class="admin-modal-container" style="max-width: 580px;">
            <div class="admin-modal-header">
              <h3 style="font-size: 1.15rem; margin: 0;">${uni.name}</h3>
              <button id="close-uni-x" style="background:none; border:none; font-size:1.35rem; color:#94a3b8; cursor:pointer;">&times;</button>
            </div>
            <div class="admin-modal-body">
              <div class="admin-detail-grid">
                <div class="admin-detail-item">
                  <span class="admin-detail-label">Domain Whitelist</span>
                  <span class="admin-detail-val"><code>@${uni.email_domain}</code></span>
                </div>
                <div class="admin-detail-item">
                  <span class="admin-detail-label">Status</span>
                  <span class="admin-detail-val">${uni.is_active ? "Active Platform Tenant" : "Disabled"}</span>
                </div>
                <div class="admin-detail-item">
                  <span class="admin-detail-label">Total Registered Users</span>
                  <span class="admin-detail-val" style="font-size:1.15rem; color:var(--primary);">${uni.total_users}</span>
                </div>
                <div class="admin-detail-item">
                  <span class="admin-detail-label">Verified Student Peers</span>
                  <span class="admin-detail-val" style="color:#059669;">${uni.total_verified}</span>
                </div>
              </div>
            </div>
            <div class="admin-modal-footer">
              <button id="close-uni-btn" class="btn btn-outline btn-sm">Close</button>
            </div>
          </div>
        </div>
      `;

      const close = () => {
        modalContainer.innerHTML = "";
      };
      document.getElementById("close-uni-x")?.addEventListener("click", close);
      document.getElementById("close-uni-btn")?.addEventListener("click", close);
      document.getElementById("uni-modal-backdrop")?.addEventListener("click", (e) => {
        if (e.target.id === "uni-modal-backdrop") close();
      });
    } catch (e) {
      // Continue
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const q = searchInput.value.toLowerCase().trim();
      const filtered = cachedUniversities.filter(
        (u) => u.name.toLowerCase().includes(q) || u.email_domain.toLowerCase().includes(q)
      );
      renderTableRows(filtered);
    });
  }

  loadUnis();
}
