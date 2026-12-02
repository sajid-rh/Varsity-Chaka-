import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { UniAdminService } from "../../services/uniAdminService.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getUser } from "../../utils/auth.js";

/**
 * University Admin - Reports & Analytics Page
 */
export function renderUniAdminReportsPage() {
  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "Daffodil International University";

  const content = `
    <!-- Top Action Toolbar -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.75rem;">
      <div>
        <h2 style="font-size: 1.25rem; font-weight: 800; color: var(--text-primary); margin: 0;">Institutional Reports & Exports</h2>
        <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0.2rem 0 0 0;">Download official mobility audit spreadsheets & compliance summaries for <strong>${uniName}</strong></p>
      </div>
    </div>

    <!-- Export Actions Cards Grid -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.25rem; margin-bottom: 1.5rem;">
      <!-- Card 1: Student Export -->
      <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 1.25rem; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <div style="width: 36px; height: 36px; border-radius: 8px; background: rgba(13, 148, 136, 0.15); color: var(--color-primary); display: flex; align-items: center; justify-content: center; margin-bottom: 0.75rem;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>
          </div>
          <h3 style="font-size: 0.95rem; font-weight: 700; color: var(--text-primary); margin: 0 0 0.4rem 0;">Enrolled Student Roster</h3>
          <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0 0 1rem 0;">Complete export of all enrolled student accounts with verified IDs and activity records.</p>
        </div>
        <button id="export-students-csv" class="btn btn-outline btn-sm" style="width: 100%; display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          Export Students (CSV)
        </button>
      </div>

      <!-- Card 2: Riders Export -->
      <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 1.25rem; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <div style="width: 36px; height: 36px; border-radius: 8px; background: rgba(56, 189, 248, 0.15); color: #0284c7; display: flex; align-items: center; justify-content: center; margin-bottom: 0.75rem;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="18.5" cy="17.5" r="3.5"></circle><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h4"></path></svg>
          </div>
          <h3 style="font-size: 0.95rem; font-weight: 700; color: var(--text-primary); margin: 0 0 0.4rem 0;">Campus Rider Roster & Licenses</h3>
          <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0 0 1rem 0;">BRTA driving license numbers, motorcycle registration plates, and safety audits.</p>
        </div>
        <button id="export-riders-csv" class="btn btn-outline btn-sm" style="width: 100%; display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          Export Riders (CSV)
        </button>
      </div>

      <!-- Card 3: Rides Export -->
      <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 1.25rem; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <div style="width: 36px; height: 36px; border-radius: 8px; background: rgba(16, 185, 129, 0.15); color: #10b981; display: flex; align-items: center; justify-content: center; margin-bottom: 0.75rem;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>
          </div>
          <h3 style="font-size: 0.95rem; font-weight: 700; color: var(--text-primary); margin: 0 0 0.4rem 0;">Campus Corridor Trip History</h3>
          <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0 0 1rem 0;">Historical ride logs, departure times, passenger counts, and fare-sharing amounts.</p>
        </div>
        <button id="export-rides-csv" class="btn btn-outline btn-sm" style="width: 100%; display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          Export Rides (CSV)
        </button>
      </div>
    </div>
  `;

  return renderUniAdminLayout("uni-reports", content, "Reports & Exports | University Admin");
}

export function initUniAdminReportsEvents() {
  initUniAdminLayoutEvents();

  const exportStudentsBtn = document.getElementById("export-students-csv");
  const exportRidersBtn = document.getElementById("export-riders-csv");
  const exportRidesBtn = document.getElementById("export-rides-csv");

  function downloadCsv(filename, headers, rows) {
    const csvContent = "data:text/csv;charset=utf-8," + 
      [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showAdminToast(`Downloaded ${filename}`, "success");
  }

  if (exportStudentsBtn) {
    exportStudentsBtn.addEventListener("click", async () => {
      try {
        const res = await UniAdminService.getUsers({ role: "student", limit: 1000 });
        const items = res.items || [];
        const headers = ["ID", "Full Name", "Email", "Student ID", "Phone", "Status"];
        const rows = items.map(s => [
          s.id,
          `"${s.full_name || s.username}"`,
          `"${s.email}"`,
          `"${s.student_id || ''}"`,
          `"${s.phone_number || ''}"`,
          s.is_active ? "Active" : "Suspended"
        ]);
        downloadCsv("diu_students_roster.csv", headers, rows);
      } catch (err) {
        showAdminToast(err.message, "error");
      }
    });
  }

  if (exportRidersBtn) {
    exportRidersBtn.addEventListener("click", async () => {
      try {
        const res = await UniAdminService.getRiders({ limit: 1000 });
        const items = res.items || [];
        const headers = ["ID", "Full Name", "Email", "License No", "Motorcycle", "Plate", "Status", "Rides"];
        const rows = items.map(r => [
          r.id,
          `"${r.full_name || r.username}"`,
          `"${r.email}"`,
          `"${r.license_number || ''}"`,
          `"${r.motorcycle_model || ''}"`,
          `"${r.license_plate || ''}"`,
          r.rider_status || "pending",
          r.total_rides || 0
        ]);
        downloadCsv("diu_campus_riders.csv", headers, rows);
      } catch (err) {
        showAdminToast(err.message, "error");
      }
    });
  }

  if (exportRidesBtn) {
    exportRidesBtn.addEventListener("click", async () => {
      try {
        const res = await UniAdminService.getRides({ limit: 1000 });
        const items = res.items || [];
        const headers = ["Ride ID", "Origin", "Destination", "Fare", "Rider", "Status", "Departure"];
        const rows = items.map(r => [
          r.id,
          `"${r.origin}"`,
          `"${r.destination}"`,
          r.price_per_seat || 40,
          `"${r.rider_name || ''}"`,
          r.status,
          `"${r.departure_time || ''}"`
        ]);
        downloadCsv("diu_campus_rides.csv", headers, rows);
      } catch (err) {
        showAdminToast(err.message, "error");
      }
    });
  }
}
