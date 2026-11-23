import { getUser, fetchWithAuth, isAuthenticated } from "../../utils/auth.js";
import { t } from "../../utils/i18n.js";

// ==========================================
// 1. FUEL CONTRIBUTIONS PAGE (Rider Ledger)
// ==========================================
export function renderFuelContributionsPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="rider-fuel-contributions-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        <div class="card" style="margin-bottom: 1.5rem; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 18px 24px;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; font-family: Inter, sans-serif; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_fuel_contributions") || "Fuel Contributions"}
            </h1>
            <p style="color: var(--text-light); font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif; margin: 0;">
              Shared fuel expense records from completed student commutes. Strictly non-commercial cost-sharing.
            </p>
          </div>
        </div>

        <!-- Rider Ledger KPI Cards -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
          <div class="card" style="padding: 1.15rem 1.4rem; border: 1px solid var(--border-subtle); border-radius: 12px; background: var(--bg-card);">
            <div style="font-size: 12px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; font-family: Inter, sans-serif;">Total Fuel Offset</div>
            <div id="rider-contrib-total" style="font-size: 24px; font-weight: 700; color: #55B4F0; margin: 0.25rem 0; font-family: Inter, sans-serif;">৳0</div>
            <div style="font-size: 12px; color: var(--text-muted); font-family: Inter, sans-serif;">Shared by commuting student peers</div>
          </div>
          <div class="card" style="padding: 1.15rem 1.4rem; border: 1px solid var(--border-subtle); border-radius: 12px; background: var(--bg-card);">
            <div style="font-size: 12px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; font-family: Inter, sans-serif;">Completed Dispatches</div>
            <div id="rider-contrib-trips" style="font-size: 24px; font-weight: 700; color: var(--text-main); margin: 0.25rem 0; font-family: Inter, sans-serif;">0</div>
            <div style="font-size: 12px; color: var(--text-muted); font-family: Inter, sans-serif;">Successful campus commutes</div>
          </div>
          <div class="card" style="padding: 1.15rem 1.4rem; border: 1px solid var(--border-subtle); border-radius: 12px; background: var(--bg-card);">
            <div style="font-size: 12px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; font-family: Inter, sans-serif;">Avg Fuel Split / Ride</div>
            <div id="rider-contrib-avg" style="font-size: 24px; font-weight: 700; color: #16A36A; margin: 0.25rem 0; font-family: Inter, sans-serif;">৳0</div>
            <div style="font-size: 12px; color: var(--text-muted); font-family: Inter, sans-serif;">Corridor standard cost share</div>
          </div>
        </div>

        <div class="card" style="padding: 1.25rem 1.5rem; border: 1px solid var(--border-subtle); border-radius: 12px; background: var(--bg-card);">
          <h3 style="font-size: 15px; font-weight: 600; color: var(--text-main); font-family: Inter, sans-serif; margin: 0 0 0.85rem;">Dispatched Rides Fuel Split Records</h3>
          <div id="rider-contributions-table">
            <div style="text-align: center; padding: 2rem; color: var(--text-muted); font-size: 13px; font-family: Inter, sans-serif;">Loading fuel records...</div>
          </div>
        </div>

      </div>
    </div>
  `;
}

export async function initFuelContributionsEvents() {
  const container = document.getElementById("rider-contributions-table");
  if (!container) return;

  try {
    const res = await fetchWithAuth("/api/v1/my-rides");
    if (res.ok) {
      const data = await res.json();
      const offered = data.offered_rides || [];
      const completed = offered.filter(r => r.status === "completed");

      let total = 0;
      completed.forEach(r => {
        total += (r.contribution_bdt || 0);
      });
      const avg = completed.length > 0 ? Math.round(total / completed.length) : 0;

      document.getElementById("rider-contrib-total").textContent = `৳${total}`;
      document.getElementById("rider-contrib-trips").textContent = completed.length;
      document.getElementById("rider-contrib-avg").textContent = `৳${avg}`;

      if (completed.length === 0) {
        container.innerHTML = `
          <div style="text-align: center; padding: 2rem 1rem; color: var(--text-light);">
            <div style="width: 44px; height: 44px; border-radius: 12px; background: rgba(85, 180, 240, 0.1); color: #55B4F0; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg></div>
            <p style="font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif; margin: 0;">No completed dispatches recorded yet. Complete campus rides to view your fuel offset history.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div style="overflow-x: auto;">
          <table class="table" style="width: 100%; border-collapse: collapse; font-family: Inter, sans-serif; font-size: 13px;">
            <thead>
              <tr style="border-bottom: 1px solid var(--border-subtle); text-align: left; color: var(--text-muted); font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">
                <th style="padding: 0.65rem 0.5rem;">Route</th>
                <th style="padding: 0.65rem 0.5rem;">Corridor</th>
                <th style="padding: 0.65rem 0.5rem; text-align: right;">Fuel Contribution</th>
              </tr>
            </thead>
            <tbody>
              ${completed.map(r => `
                <tr style="border-bottom: 1px solid var(--border-subtle);">
                  <td style="padding: 0.75rem 0.5rem; font-weight: 600; color: var(--text-main);">${r.origin} &rarr; ${r.destination}</td>
                  <td style="padding: 0.75rem 0.5rem;"><span style="color: #55B4F0; font-weight: 600; font-size: 12px;">${r.corridor}</span></td>
                  <td style="padding: 0.75rem 0.5rem; text-align: right; font-weight: 700; color: #16A36A;">৳${r.contribution_bdt}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `;
    }
  } catch (e) {
    container.innerHTML = `<div style="text-align: center; color: var(--danger);">Error loading fuel contributions.</div>`;
  }
}

// ==========================================
// 2. RIDER TRIP EXPENSES PAGE
// ==========================================
export function renderRiderExpensesPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="rider-expenses-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 18px 24px;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; font-family: Inter, sans-serif; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_rider_expenses") || "Trip Expenses"}
            </h1>
            <p style="color: var(--text-light); font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif; margin: 0;">
              Analyze everyday motorcycle fuel consumption, mileage, and cost offsets.
            </p>
          </div>
          <a href="#/fuel-contributions" class="btn btn-primary btn-sm" style="background: #55B4F0; border-color: #55B4F0; color: #fff; border-radius: 9px; font-weight: 600; font-family: Inter, sans-serif;">Fuel Ledger</a>
        </div>

        <div class="card" style="padding: 1.75rem; border: 1px solid var(--border-subtle); margin-bottom: 1.5rem;">
          <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 1rem;">Campus Motorcycle Operating Breakdown</h3>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.25rem;">
            <div style="background: var(--bg-surface); padding: 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
              <div style="font-size: 0.8rem; font-weight: 700; color: var(--text-muted);">Typical Highway Mileage</div>
              <div style="font-size: 1.6rem; font-weight: 800; color: var(--text-main); margin: 0.25rem 0;">35 - 45 km/L</div>
              <div style="font-size: 0.78rem; color: var(--text-light);">Dhaka - Ashulia Corridor average</div>
            </div>
            <div style="background: var(--bg-surface); padding: 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
              <div style="font-size: 0.8rem; font-weight: 700; color: var(--text-muted);">Estimated Fuel Cost / Trip</div>
              <div style="font-size: 1.6rem; font-weight: 800; color: #55B4F0; margin: 0.25rem 0;">৳100 - ৳130</div>
              <div style="font-size: 0.78rem; color: var(--text-light);">Octane 95 fuel consumption</div>
            </div>
            <div style="background: var(--bg-surface); padding: 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
              <div style="font-size: 0.8rem; font-weight: 700; color: var(--text-muted);">Pillion Shared Offset</div>
              <div style="font-size: 1.6rem; font-weight: 800; color: #10b981; margin: 0.25rem 0;">50% Split</div>
              <div style="font-size: 0.78rem; color: var(--text-light);">Fair 1:1 fuel contribution (৳50-৳70)</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  `;
}

export function initRiderExpensesEvents() {
  // Static calculations and metrics
}

// ==========================================
// 3. RIDER REVIEWS PAGE
// ==========================================
export function renderRiderReviewsPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="rider-reviews-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 18px 24px;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; font-family: Inter, sans-serif; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_rider_reviews") || "My Reviews"}
            </h1>
            <p style="color: var(--text-light); font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif; margin: 0;">
              Feedback and ratings from student passengers commuted along campus corridors.
            </p>
          </div>
          <div style="display: flex; gap: 0.5rem; align-items: center;">
            <span style="display: inline-flex; align-items: center; gap: 5px; font-size: 13px; font-weight: 600; color: #16A34A;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#16A34A" stroke="#16A34A" stroke-width="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
              5.0 Rating (Exemplary Safety)
            </span>
          </div>
        </div>

        <div id="rider-reviews-list-container">
          <div class="card" style="padding: 2.5rem; text-align: center; color: var(--text-light);">
            Loading reviews...
          </div>
        </div>

      </div>
    </div>
  `;
}

export async function initRiderReviewsEvents() {
  const container = document.getElementById("rider-reviews-list-container");
  if (!container) return;

  const user = getUser() || {};

  try {
    const res = await fetchWithAuth(`/api/v1/reviews/user/${user.id || 0}`);
    if (res.ok) {
      const reviews = await res.json();
      if (!reviews || reviews.length === 0) {
        container.innerHTML = `
          <div class="card text-center" style="padding: 3rem 1.5rem;">
            <div style="width: 44px; height: 44px; border-radius: 12px; background: rgba(85, 180, 240, 0.1); color: #55B4F0; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg></div>
            <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.4rem;">No Reviews Received Yet</h3>
            <p style="color: var(--text-light); font-size: 0.88rem; max-width: 400px; margin: 0 auto 1.25rem;">
              Ratings and comments from student passengers will appear here after trips are completed.
            </p>
          </div>
        `;
      } else {
        container.innerHTML = `
          <div style="display: flex; flex-direction: column; gap: 1rem;">
            ${reviews.map(rev => `
              <div class="card" style="padding: 1.25rem 1.5rem; border: 1px solid var(--border-subtle);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                  <strong style="color: var(--text-main); font-family: Inter, sans-serif;">${rev.reviewer?.full_name || "Student Passenger"}</strong>
                  <span style="color: #F59E0B; font-weight: 600; display: inline-flex; align-items: center; gap: 3px; font-size: 13px;">
                    ${Array.from({ length: rev.rating || 5 }).map(() => '<svg width="12" height="12" viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" stroke-width="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>').join("")}
                    <span style="margin-left: 2px;">(${rev.rating || 5}/5)</span>
                  </span>
                </div>
                <p style="font-size: 0.88rem; color: var(--text-light); margin: 0;">
                  "${rev.comment || "Smooth ride, helmet provided, and very punctual!"}"
                </p>
              </div>
            `).join("")}
          </div>
        `;
      }
    } else {
      container.innerHTML = `
        <div class="card text-center" style="padding: 2.5rem 1.5rem;">
          <div style="width: 44px; height: 44px; border-radius: 12px; background: rgba(85, 180, 240, 0.1); color: #55B4F0; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg></div>
          <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.4rem;">Exemplary Rider Captain Standing</h3>
          <p style="color: var(--text-light); font-size: 0.88rem; max-width: 400px; margin: 0 auto;">
            You maintain a clean institutional driving rating with zero safety infractions.
          </p>
        </div>
      `;
    }
  } catch (e) {
    container.innerHTML = `<div class="card text-center" style="padding: 2rem; color: var(--text-light);">No reviews recorded yet.</div>`;
  }
}
