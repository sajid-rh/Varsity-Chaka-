import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { UniAdminService } from "../../services/uniAdminService.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getUser } from "../../utils/auth.js";

/**
 * University Admin - Ride Management Page
 */
export function renderUniAdminRidesPage() {
  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "Daffodil International University";

  const content = `
    <!-- Top Action Toolbar -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.75rem;">
      <div>
        <h2 style="font-size: 1.25rem; font-weight: 800; color: var(--text-primary); margin: 0;">Campus Ride Management</h2>
        <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0.2rem 0 0 0;">Corridor trips, live campus mobility & completion telemetry for <strong>${uniName}</strong></p>
      </div>
      <div style="display: flex; gap: 0.5rem;">
        <button id="uni-rides-refresh-btn" class="btn btn-outline btn-sm" style="display: inline-flex; align-items: center; gap: 0.35rem;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
          Refresh Rides
        </button>
      </div>
    </div>

    <!-- Search & Status Filter -->
    <div class="card" style="margin-bottom: 1.25rem; padding: 0.85rem 1.15rem; border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface);">
      <div style="display: flex; gap: 0.85rem; flex-wrap: wrap;">
        <input type="text" id="uni-rides-search" class="form-input" placeholder="Search ride by pickup, dropoff, or rider..." style="flex: 1; min-width: 240px; font-size: 0.82rem; padding: 0.4rem 0.75rem;" />
        <select id="uni-rides-filter-status" class="form-select" style="min-width: 150px; font-size: 0.82rem; padding: 0.4rem 0.75rem;">
          <option value="">All Ride Statuses</option>
          <option value="active">Active & In-Transit</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>
    </div>

    <!-- Rides Table -->
    <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 0;">
      <div class="table-responsive">
        <table class="table admin-table" style="width: 100%; font-size: 0.82rem; margin: 0;">
          <thead>
            <tr>
              <th>Ride ID</th>
              <th>Campus Route Corridor</th>
              <th>Campus Rider</th>
              <th>Departure Time</th>
              <th>Seats Available</th>
              <th>Fare / Seat</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody id="uni-rides-table-body">
            <tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">Loading campus rides...</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `;

  return renderUniAdminLayout("uni-rides", content, "Ride Management | University Admin");
}

export function initUniAdminRidesEvents() {
  initUniAdminLayoutEvents();

  const tbody = document.getElementById("uni-rides-table-body");
  const searchInput = document.getElementById("uni-rides-search");
  const filterStatus = document.getElementById("uni-rides-filter-status");
  const refreshBtn = document.getElementById("uni-rides-refresh-btn");

  async function loadRides() {
    if (!tbody) return;
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">Loading campus rides...</td></tr>`;

    try {
      const params = {};
      if (searchInput && searchInput.value) params.search = searchInput.value.trim();
      if (filterStatus && filterStatus.value) params.status = filterStatus.value;

      const res = await UniAdminService.getRides(params);
      const items = res.items || [];

      if (items.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">No rides found for current filter.</td></tr>`;
        return;
      }

      tbody.innerHTML = items.map(r => `
        <tr>
          <td style="font-family: monospace; font-weight: 700; color: var(--color-primary);">#RIDE-${r.id}</td>
          <td>
            <div style="font-weight: 700; color: var(--text-primary);">${r.origin} ➔ ${r.destination}</div>
            <div style="font-size: 0.72rem; color: var(--text-muted);">Main Campus Corridor</div>
          </td>
          <td>
            <div style="font-weight: 600; color: var(--text-secondary);">${r.rider_name || 'Campus Rider'}</div>
          </td>
          <td style="font-size: 0.75rem; color: var(--text-muted);">
            ${r.departure_time ? new Date(r.departure_time).toLocaleString() : 'Immediate'}
          </td>
          <td style="font-weight: 600;">${r.available_seats || 1} Seat(s)</td>
          <td style="font-weight: 800; color: #2dd4bf;">৳ ${r.price_per_seat || 40}</td>
          <td>
            <span class="badge" style="background: ${r.status === 'active' ? 'rgba(16, 185, 129, 0.1)' : r.status === 'completed' ? 'rgba(99, 102, 241, 0.1)' : 'rgba(239, 68, 68, 0.1)'}; color: ${r.status === 'active' ? '#10b981' : r.status === 'completed' ? '#6366f1' : '#ef4444'}; font-size: 0.72rem;">
              ${r.status}
            </span>
          </td>
        </tr>
      `).join("");

    } catch (err) {
      console.error(err);
      tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: #ef4444; padding: 1.5rem;">Failed to load rides: ${err.message}</td></tr>`;
    }
  }

  if (searchInput) searchInput.addEventListener("input", debounce(loadRides, 300));
  if (filterStatus) filterStatus.addEventListener("change", loadRides);
  if (refreshBtn) refreshBtn.addEventListener("click", () => {
    loadRides();
    showAdminToast("Refreshing campus rides...", "info");
  });

  loadRides();
}

function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
