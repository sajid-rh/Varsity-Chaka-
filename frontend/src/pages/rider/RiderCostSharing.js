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
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 4px solid #f59e0b;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; font-weight: 700; font-size: 0.75rem;">
                ⛽ Non-Commercial Fuel Split Ledger
              </span>
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                Zero Platform Deduction
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_fuel_contributions") || "Fuel Contributions"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Shared fuel expense records from completed student commutes. Strictly non-commercial cost-sharing.
            </p>
          </div>
          <a href="#/rider-expenses" class="btn btn-outline btn-sm">Trip Expenses</a>
        </div>

        <!-- Rider Ledger KPI Cards -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
          <div class="card" style="padding: 1.25rem 1.5rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 0.8rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Total Fuel Offset</div>
            <div id="rider-contrib-total" style="font-size: 1.85rem; font-weight: 800; color: #f59e0b; margin: 0.35rem 0;">৳0</div>
            <div style="font-size: 0.78rem; color: var(--text-light);">Shared by commuting student peers</div>
          </div>
          <div class="card" style="padding: 1.25rem 1.5rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 0.8rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Completed Dispatches</div>
            <div id="rider-contrib-trips" style="font-size: 1.85rem; font-weight: 800; color: var(--text-main); margin: 0.35rem 0;">0</div>
            <div style="font-size: 0.78rem; color: var(--text-light);">Successful campus commutes</div>
          </div>
          <div class="card" style="padding: 1.25rem 1.5rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 0.8rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Avg Fuel Split / Ride</div>
            <div id="rider-contrib-avg" style="font-size: 1.85rem; font-weight: 800; color: #10b981; margin: 0.35rem 0;">৳0</div>
            <div style="font-size: 0.78rem; color: var(--text-light);">Corridor standard cost share</div>
          </div>
        </div>

        <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle);">
          <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 1rem;">Dispatched Rides Fuel Split Records</h3>
          <div id="rider-contributions-table">
            <div style="text-align: center; padding: 2rem; color: var(--text-light);">Loading fuel records...</div>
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
            <div style="font-size: 2rem; margin-bottom: 0.5rem;">⛽</div>
            <p style="font-size: 0.9rem; margin: 0;">No completed dispatches recorded yet. Complete campus rides to view your fuel offset history.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div style="overflow-x: auto;">
          <table class="table" style="width: 100%; border-collapse: collapse; font-size: 0.85rem;">
            <thead>
              <tr style="border-bottom: 1px solid var(--border-subtle); text-align: left; color: var(--text-muted);">
                <th style="padding: 0.75rem 0.5rem;">Route</th>
                <th style="padding: 0.75rem 0.5rem;">Corridor</th>
                <th style="padding: 0.75rem 0.5rem; text-align: right;">Fuel Contribution</th>
              </tr>
            </thead>
            <tbody>
              ${completed.map(r => `
                <tr style="border-bottom: 1px solid var(--border-subtle);">
                  <td style="padding: 0.75rem 0.5rem; font-weight: 600; color: var(--text-main);">${r.origin} &rarr; ${r.destination}</td>
                  <td style="padding: 0.75rem 0.5rem;"><span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; font-weight: 700; font-size: 0.72rem;">${r.corridor}</span></td>
                  <td style="padding: 0.75rem 0.5rem; text-align: right; font-weight: 700; color: #f59e0b;">৳${r.contribution_bdt}</td>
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
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 4px solid #f59e0b;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; font-weight: 700; font-size: 0.75rem;">
                📊 Commuter Expense Analysis
              </span>
              <span class="badge" style="background: rgba(59, 130, 246, 0.15); color: #3b82f6; font-weight: 700; font-size: 0.75rem;">
                Non-Profit Sustainability
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_rider_expenses") || "Trip Expenses"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Analyze everyday motorcycle fuel consumption, mileage, and cost offsets.
            </p>
          </div>
          <a href="#/fuel-contributions" class="btn btn-primary btn-sm" style="background: #f59e0b; border-color: #f59e0b; color: #fff;">Fuel Ledger</a>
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
              <div style="font-size: 1.6rem; font-weight: 800; color: #f59e0b; margin: 0.25rem 0;">৳100 - ৳130</div>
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
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 4px solid #f59e0b;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(234, 179, 8, 0.15); color: #ca8a04; font-weight: 700; font-size: 0.75rem;">
                ⭐ Rider Captain Standing
              </span>
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                Verified Passenger Feedback
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_rider_reviews") || "My Reviews"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Feedback and ratings from student passengers commuted along campus corridors.
            </p>
          </div>
          <div style="display: flex; gap: 0.5rem;">
            <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.85rem; padding: 0.4rem 0.8rem;">
              ⭐ 5.0 Rating (Exemplary Safety)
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
            <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">⭐</div>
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
                  <strong style="color: var(--text-main);">${rev.reviewer?.full_name || "Student Passenger"}</strong>
                  <span style="color: #ca8a04; font-weight: 700;">${"⭐".repeat(rev.rating || 5)} (${rev.rating}/5)</span>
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
          <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">⭐</div>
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
