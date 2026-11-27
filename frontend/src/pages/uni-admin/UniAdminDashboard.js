import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { resolveCoordinates } from "../../components/LiveRideMap.js";
import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { UniAdminService } from "../../services/uniAdminService.js";
import { getUser } from "../../utils/auth.js";

/**
 * University Admin Dashboard (Clean & 100% Dynamic)
 */
export function renderUniAdminDashboardPage() {
  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "University Campus";

  const content = `
    <style>
      @keyframes uniDashFadeUp {
        from { opacity: 0; transform: translateY(6px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .uni-kpi-card {
        background: var(--bg-card);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-md);
        padding: 1.15rem 1.25rem;
        transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        animation: uniDashFadeUp 0.28s ease both;
      }
      .uni-kpi-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 18px rgba(15, 23, 42, 0.06);
        border-color: rgba(56, 182, 255, 0.35);
      }
    </style>

    <div id="uni-dashboard-error-banner" style="display: none; margin-bottom: 1rem; padding: 0.75rem 1rem; border-radius: var(--radius-md); background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.25); color: #ef4444; align-items: center; justify-content: space-between;">
      <span id="uni-dashboard-error-text" style="font-size: 0.8rem; font-weight: 600;">Unable to load university telemetry.</span>
      <button id="uni-dashboard-retry-btn" class="btn btn-outline btn-sm" style="font-size: 0.72rem; padding: 0.2rem 0.5rem; border-color: #ef4444; color: #ef4444; cursor: pointer;">Retry</button>
    </div>

    <!-- 4 CORE KPI CARDS -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 1rem; margin-bottom: 1.25rem;">
      <div class="uni-kpi-card">
        <div style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #000000; margin-bottom: 0.45rem;">Enrolled Students</div>
        <div style="display: flex; align-items: baseline; gap: 0.5rem;">
          <span id="kpi-students-count" style="font-size: 1.75rem; font-weight: 800; color: #000000; font-variant-numeric: tabular-nums; white-space: nowrap;">--</span>
          <span style="font-size: 0.75rem; color: #000000; font-weight: 600;">Verified</span>
        </div>
      </div>

      <div class="uni-kpi-card" style="animation-delay: 0.04s;">
        <div style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #000000; margin-bottom: 0.45rem;">Campus Riders</div>
        <div style="display: flex; align-items: baseline; gap: 0.5rem;">
          <span id="kpi-riders-count" style="font-size: 1.75rem; font-weight: 800; color: #000000; font-variant-numeric: tabular-nums; white-space: nowrap;">--</span>
          <span style="font-size: 0.75rem; color: #000000; font-weight: 600;">Active</span>
        </div>
      </div>

      <a href="#/uni-admin/verification" class="uni-kpi-card" style="text-decoration: none; display: block; animation-delay: 0.08s;">
        <div style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #000000; margin-bottom: 0.45rem;">Pending Verifications</div>
        <div style="display: flex; align-items: baseline; gap: 0.5rem;">
          <span id="kpi-pending-verifications" style="font-size: 1.75rem; font-weight: 800; color: #000000; font-variant-numeric: tabular-nums; white-space: nowrap;">--</span>
          <span style="font-size: 0.75rem; color: #000000; font-weight: 600; white-space: nowrap;">Profiles</span>
        </div>
      </a>

      <div class="uni-kpi-card" style="animation-delay: 0.12s;">
        <div style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #000000; margin-bottom: 0.45rem;">Total Campus Rides</div>
        <div style="display: flex; align-items: baseline; gap: 0.5rem;">
          <span id="kpi-total-rides" style="font-size: 1.75rem; font-weight: 800; color: #000000; font-variant-numeric: tabular-nums; white-space: nowrap;">--</span>
          <span id="kpi-cost-shared-tag" style="font-size: 0.75rem; color: #000000; font-weight: 600;">৳ 0</span>
        </div>
      </div>
    </div>

    <!-- ROW 1: 7-DAY CAMPUS RIDE BAR CHART + ROLE DONUT -->
    <div style="display: grid; grid-template-columns: 1.65fr 1fr; gap: 1rem; margin-bottom: 1.15rem; align-items: stretch;">
      <!-- Graph 1: Dynamic 7-Day Grouped Bar Chart -->
      <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 1.15rem 1.25rem; display: flex; flex-direction: column; justify-content: space-between;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.75rem;">
          <h3 style="font-size: 0.98rem; font-weight: 700; margin: 0; color: var(--text-main);">Weekly Campus Ride Activity</h3>
          <span class="badge" style="background: rgba(56, 182, 255, 0.12); color: #38b6ff; font-size: 0.68rem; font-weight: 600;">${uniName}</span>
        </div>
        <div id="uni-weekly-chart-container" style="height: 205px; display: flex; flex-direction: column; justify-content: flex-end;">
          <div style="text-align: center; color: var(--text-muted); font-size: 0.8rem; padding: 3rem 0;">Loading ride chart...</div>
        </div>
        <div style="display: flex; align-items: center; justify-content: space-between; padding-top: 0.75rem; margin-top: 0.5rem; border-top: 1px solid var(--border-subtle); font-size: 0.75rem; font-weight: 600;">
          <div style="display: flex; gap: 1rem;">
            <span style="display: inline-flex; align-items: center; gap: 0.4rem;"><span style="width: 10px; height: 10px; background: #38b6ff; border-radius: 3px;"></span>Total Rides</span>
            <span style="display: inline-flex; align-items: center; gap: 0.4rem;"><span style="width: 10px; height: 10px; background: #10b981; border-radius: 3px;"></span>Completed</span>
          </div>
          <span style="color: var(--text-muted); font-size: 0.72rem;">Last 7 Days</span>
        </div>
      </div>

      <!-- Graph 2 & 3: Role Donut + Top Corridors -->
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 1.05rem 1.15rem;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.65rem;">
            <div style="font-weight: 700; font-size: 0.92rem; color: var(--text-main);">Campus Role Breakdown</div>
            <span class="badge" style="background: rgba(16, 185, 129, 0.12); color: #10b981; font-size: 0.68rem; font-weight: 600;">Live DB</span>
          </div>
          <div style="display: flex; align-items: center; gap: 1.15rem;">
            <div style="position: relative; width: 82px; height: 82px; flex-shrink: 0;">
              <svg width="82" height="82" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="38" fill="none" stroke="var(--bg-subtle)" stroke-width="10"></circle>
                <circle id="uni-donut-students" cx="50" cy="50" r="38" fill="none" stroke="#38b6ff" stroke-width="10" stroke-dasharray="0 238.8" stroke-dashoffset="0" transform="rotate(-90 50 50)"></circle>
                <circle id="uni-donut-riders" cx="50" cy="50" r="38" fill="none" stroke="#f59e0b" stroke-width="10" stroke-dasharray="0 238.8" stroke-dashoffset="0" transform="rotate(-90 50 50)"></circle>
              </svg>
              <div style="position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;">
                <span id="uni-donut-total" style="font-size: 1rem; font-weight: 800; color: var(--text-main); line-height: 1;">--</span>
                <span style="font-size: 0.6rem; font-weight: 600; color: var(--text-muted);">Users</span>
              </div>
            </div>
            <div style="flex: 1; display: flex; flex-direction: column; gap: 0.38rem; font-size: 0.75rem;">
              <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-muted);"><span style="color: #38b6ff;">●</span> Students</span><strong id="uni-role-students">--</strong></div>
              <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-muted);"><span style="color: #f59e0b;">●</span> Riders</span><strong id="uni-role-riders">--</strong></div>
              <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-muted);"><span style="color: #10b981;">●</span> Active Rides</span><strong id="uni-role-active-rides">--</strong></div>
            </div>
          </div>
        </div>

        <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 1.05rem 1.15rem; flex: 1;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.7rem;">
            <div style="font-weight: 700; font-size: 0.92rem; color: var(--text-main);">Top Campus Corridors</div>
            <a href="#/uni-admin/rides" style="font-size: 0.72rem; font-weight: 600; color: var(--primary); text-decoration: none;">All Rides →</a>
          </div>
          <div id="uni-corridors-bar-container" style="display: flex; flex-direction: column; gap: 0.55rem;">
            <div style="font-size: 0.75rem; color: var(--text-muted);">Loading corridors...</div>
          </div>
        </div>
      </div>
    </div>

    <!-- ROW 2: REAL INTERACTIVE CAMPUS MAP -->
    <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 1.15rem 1.25rem;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.85rem;">
        <div style="display: flex; align-items: center; gap: 0.5rem;">
          <h3 style="font-size: 0.98rem; font-weight: 700; margin: 0; color: var(--text-main);">Campus Mobility Map</h3>
          <span class="badge" style="background: rgba(16, 185, 129, 0.12); color: #10b981; font-size: 0.68rem; font-weight: 600;">● Live Corridors</span>
        </div>
        <a href="#/uni-admin/rides" class="btn btn-outline btn-sm" style="font-weight: 600; font-size: 0.72rem; padding: 0.25rem 0.6rem; border-radius: var(--radius-md); text-decoration: none;">View Rides →</a>
      </div>
      <div id="uni-dashboard-leaflet-map" style="width: 100%; height: 290px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); z-index: 1;"></div>
    </div>
  `;

  return renderUniAdminLayout("uni-dashboard", content, "Dashboard");
}

let uniLeafletMap = null;

export function initUniAdminDashboardEvents() {
  initUniAdminLayoutEvents();

  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "University Campus";
  const uniSlug = user.university_slug || (user.university && user.university.slug) || "";

  async function loadDashboardTelemetry() {
    const errorBanner = document.getElementById("uni-dashboard-error-banner");
    const errorText = document.getElementById("uni-dashboard-error-text");

    try {
      const [data, ridesRes] = await Promise.all([
        UniAdminService.getDashboard(),
        UniAdminService.getRides({ limit: 200 }).catch(() => ({ items: [] })),
      ]);

      if (errorBanner) errorBanner.style.display = "none";

      const totalStudents = data.total_students || 0;
      const totalRiders = data.total_riders || 0;
      const activeRides = data.active_rides || 0;
      const totalRides = data.total_rides || 0;
      const pendingVerifs = data.pending_verifications || 0;
      const grossVol = data.gross_sharing_volume || 0;

      const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      setTxt("kpi-students-count", totalStudents.toLocaleString());
      setTxt("kpi-riders-count", totalRiders.toLocaleString());
      setTxt("kpi-pending-verifications", pendingVerifs.toLocaleString());
      setTxt("kpi-total-rides", totalRides.toLocaleString());
      setTxt("kpi-cost-shared-tag", `৳ ${grossVol.toLocaleString()}`);

      // Donut update
      const totalUsers = Math.max(totalStudents + totalRiders, 1);
      setTxt("uni-donut-total", (totalStudents + totalRiders).toLocaleString());
      setTxt("uni-role-students", `${totalStudents} (${Math.round((totalStudents / totalUsers) * 100)}%)`);
      setTxt("uni-role-riders", `${totalRiders} (${Math.round((totalRiders / totalUsers) * 100)}%)`);
      setTxt("uni-role-active-rides", activeRides.toLocaleString());

      const circ = 2 * Math.PI * 38;
      const sLen = (totalStudents / totalUsers) * circ;
      const rLen = (totalRiders / totalUsers) * circ;
      const cStu = document.getElementById("uni-donut-students");
      const cRid = document.getElementById("uni-donut-riders");
      if (cStu) {
        cStu.setAttribute("stroke-dasharray", `${sLen.toFixed(1)} ${circ.toFixed(1)}`);
        cStu.setAttribute("stroke-dashoffset", "0");
      }
      if (cRid) {
        cRid.setAttribute("stroke-dasharray", `${rLen.toFixed(1)} ${circ.toFixed(1)}`);
        cRid.setAttribute("stroke-dashoffset", `-${sLen.toFixed(1)}`);
      }

      const rides = ridesRes.items || data.recent_rides || [];
      renderWeeklyRideChart(rides);
      renderCorridorBars(rides);
      renderUniMap(rides);
    } catch (err) {
      if (errorBanner) {
        errorBanner.style.display = "flex";
        if (errorText) errorText.textContent = err.message || "Failed to load university telemetry.";
      }
    }
  }

  function renderWeeklyRideChart(rides) {
    const container = document.getElementById("uni-weekly-chart-container");
    if (!container) return;

    const now = new Date();
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const lbl = i === 0 ? "Today" : d.toLocaleDateString("en-US", { weekday: "short" });
      days.push({ key, lbl, total: 0, completed: 0 });
    }

    const dayMap = Object.fromEntries(days.map((d) => [d.key, d]));
    rides.forEach((r) => {
      const dtStr = r.created_at || r.departure_time;
      if (!dtStr) return;
      const key = new Date(dtStr).toISOString().slice(0, 10);
      if (dayMap[key]) {
        dayMap[key].total += 1;
        if ((r.status || "").toLowerCase() === "completed") dayMap[key].completed += 1;
      }
    });

    const maxVal = Math.max(...days.map((d) => d.total), 1);

    container.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.65rem; align-items: end; height: 170px; border-bottom: 1px solid var(--border-subtle); padding: 0 0.25rem;">
        ${days.map((d) => {
      const tH = Math.max(d.total > 0 ? 12 : 3, Math.round((d.total / maxVal) * 135));
      const cH = Math.max(d.completed > 0 ? 12 : 3, Math.round((d.completed / maxVal) * 135));
      return `
            <div style="display: flex; align-items: flex-end; justify-content: center; gap: 4px; height: 100%;">
              <div title="${d.lbl} • Total: ${d.total}" style="display: flex; flex-direction: column; align-items: center; width: 15px;">
                <span style="font-size: 0.62rem; font-weight: 700; color: var(--text-muted); margin-bottom: 2px;">${d.total}</span>
                <div style="width: 100%; height: ${tH}px; background: linear-gradient(180deg, #38b6ff, #0284c7); border-radius: 4px 4px 0 0;"></div>
              </div>
              <div title="${d.lbl} • Completed: ${d.completed}" style="display: flex; flex-direction: column; align-items: center; width: 15px;">
                <span style="font-size: 0.62rem; font-weight: 700; color: var(--text-muted); margin-bottom: 2px;">${d.completed}</span>
                <div style="width: 100%; height: ${cH}px; background: linear-gradient(180deg, #34d399, #059669); border-radius: 4px 4px 0 0;"></div>
              </div>
            </div>
          `;
    }).join("")}
      </div>
      <div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.65rem; text-align: center; padding-top: 0.45rem;">
        ${days.map((d, idx) => `<span style="font-size: 0.7rem; font-weight: ${idx === 6 ? "700" : "600"}; color: ${idx === 6 ? "var(--text-main)" : "var(--text-muted)"};">${d.lbl}</span>`).join("")}
      </div>
    `;
  }

  function renderCorridorBars(rides) {
    const container = document.getElementById("uni-corridors-bar-container");
    if (!container) return;

    const counts = {};
    rides.forEach((r) => {
      const route = `${r.origin || "Campus"} ➔ ${r.destination || "Hub"}`;
      counts[route] = (counts[route] || 0) + 1;
    });

    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 4);
    if (sorted.length === 0) {
      container.innerHTML = `<div style="font-size: 0.75rem; color: var(--text-muted);">No rides recorded yet for this campus.</div>`;
      return;
    }

    const maxC = sorted[0][1] || 1;
    container.innerHTML = sorted.map(([route, cnt]) => {
      const pct = Math.max(12, Math.round((cnt / maxC) * 100));
      return `
        <div>
          <div style="display: flex; justify-content: space-between; font-size: 0.74rem; font-weight: 600; margin-bottom: 3px;">
            <span style="color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 185px;" title="${route}">${route}</span>
            <span style="color: #0284c7; font-weight: 700;">${cnt} rides</span>
          </div>
          <div style="height: 5px; background: var(--bg-subtle); border-radius: 3px; overflow: hidden;">
            <div style="width: ${pct}%; height: 100%; background: #38b6ff; border-radius: 3px;"></div>
          </div>
        </div>
      `;
    }).join("");
  }

  function renderUniMap(rides) {
    const mapEl = document.getElementById("uni-dashboard-leaflet-map");
    if (!mapEl) return;
    if (uniLeafletMap) {
      uniLeafletMap.remove();
      uniLeafletMap = null;
    }

    const campusCoords = resolveCoordinates(`${uniSlug} ${uniName}`);
    uniLeafletMap = L.map(mapEl, {
      center: campusCoords,
      zoom: 12,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19 }).addTo(uniLeafletMap);

    const pts = [campusCoords];
    const campusIcon = L.divIcon({
      className: "",
      html: `<div style="display:flex;align-items:center;gap:4px;white-space:nowrap;">
        <div style="width:14px;height:14px;border-radius:50%;background:#0284c7;border:2.5px solid #fff;box-shadow:0 2px 6px rgba(15,23,42,0.35);"></div>
        <span style="background:#fff;color:#0f172a;font-size:10px;font-weight:700;padding:1px 6px;border-radius:9999px;border:1px solid #cbd5e1;">${(uniSlug || uniName).toUpperCase()}</span>
      </div>`,
      iconSize: [110, 20],
      iconAnchor: [7, 10],
    });
    L.marker(campusCoords, { icon: campusIcon }).bindPopup(`<strong>${uniName}</strong>`).addTo(uniLeafletMap);

    rides.slice(0, 12).forEach((r) => {
      if (!r.origin || !r.destination) return;
      const p1 = resolveCoordinates(r.origin);
      const p2 = resolveCoordinates(r.destination);
      if (p1[0] !== p2[0] || p1[1] !== p2[1]) {
        pts.push(p1, p2);
        L.polyline([p1, p2], { color: "#10b981", weight: 3, opacity: 0.85, dashArray: "6, 6" })
          .bindPopup(`<strong>${r.origin} ➔ ${r.destination}</strong><br>Rider: ${r.rider_name || "Campus Rider"}`)
          .addTo(uniLeafletMap);
      }
    });

    if (pts.length > 1) {
      uniLeafletMap.fitBounds(L.latLngBounds(pts), { padding: [32, 32] });
    }
    setTimeout(() => uniLeafletMap && uniLeafletMap.invalidateSize(), 150);
  }

  document.getElementById("uni-dashboard-retry-btn")?.addEventListener("click", loadDashboardTelemetry);
  loadDashboardTelemetry();
}
