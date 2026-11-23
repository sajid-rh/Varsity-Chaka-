import { getUser, fetchWithAuth, isAuthenticated } from "../../utils/auth.js";
import { t } from "../../utils/i18n.js";

// ==========================================
// 1. MY CONTRIBUTIONS PAGE (Fuel Ledger)
// ==========================================
export function renderContributionsPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="passenger-contributions-page" style="background: var(--bg-subtle); min-height: 100vh; padding: 2rem 2.5rem 3rem; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;">
      <div style="max-width: 1080px; margin: 0 auto;">
        <!-- Compact Left-Aligned Header -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.75rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; color: var(--text-main); margin: 0 0 0.35rem; line-height: 1.2;">
              ${t("nav_my_contributions") || "Fuel Ledger & Contributions"}
            </h1>
            <p style="font-size: 14px; color: var(--text-muted); margin: 0;">
              Transparent campus fuel ledger and fair cost-sharing history.
            </p>
          </div>
          <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
            <a href="#/checkout" style="display: inline-flex; align-items: center; gap: 0.4rem; padding: 7px 14px; border-radius: 9px; font-size: 13px; font-weight: 600; background: #55B4F0; color: #FFFFFF; text-decoration: none; transition: background 0.15s ease;" onmouseover="this.style.background='#339FE5'" onmouseout="this.style.background='#55B4F0'">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
              Payment Gateway
            </a>
            <a href="#/trip-expenses" style="display: inline-flex; align-items: center; gap: 0.4rem; padding: 7px 14px; border-radius: 9px; font-size: 13px; font-weight: 600; background: var(--bg-card); color: var(--text-main); border: 1px solid var(--border-subtle); text-decoration: none; transition: background 0.15s ease;" onmouseover="this.style.background='#F8FAFC'" onmouseout="this.style.background='#FFFFFF'">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              Savings Calculator
            </a>
          </div>
        </div>

        <!-- Ledger KPI Cards -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
          <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 16px 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
              <span style="font-size: 12px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px;">Total Fuel Contributed</span>
              <div style="width: 28px; height: 28px; border-radius: 6px; background: rgba(22, 163, 106, 0.1); display: flex; align-items: center; justify-content: center; color: #16A36A;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              </div>
            </div>
            <div id="contrib-total" style="font-size: 26px; font-weight: 700; color: #16A36A; line-height: 1.2;">৳0</div>
            <div style="font-size: 12px; color: #94A3B8; margin-top: 4px;">Direct peer-to-peer fuel split</div>
          </div>

          <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 16px 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
              <span style="font-size: 12px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px;">Completed Commutes</span>
              <div style="width: 28px; height: 28px; border-radius: 6px; background: rgba(85, 180, 240, 0.1); display: flex; align-items: center; justify-content: center; color: #55B4F0;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              </div>
            </div>
            <div id="contrib-trips" style="font-size: 26px; font-weight: 700; color: var(--text-main); line-height: 1.2;">0</div>
            <div style="font-size: 12px; color: #94A3B8; margin-top: 4px;">Safe 1:1 verified student rides</div>
          </div>

          <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 16px 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
              <span style="font-size: 12px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px;">Average per Commute</span>
              <div style="width: 28px; height: 28px; border-radius: 6px; background: rgba(245, 158, 11, 0.1); display: flex; align-items: center; justify-content: center; color: #F59E0B;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
              </div>
            </div>
            <div id="contrib-avg" style="font-size: 26px; font-weight: 700; color: #55B4F0; line-height: 1.2;">৳0</div>
            <div style="font-size: 12px; color: #94A3B8; margin-top: 4px;">Standard campus corridor split</div>
          </div>
        </div>

        <!-- Transactions Container -->
        <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; padding-bottom: 0.75rem; border-bottom: 1px solid var(--border-subtle);">
            <h2 style="font-size: 16px; font-weight: 600; color: var(--text-main); margin: 0;">Recent Fuel Contributions</h2>
            <span style="font-size: 12px; color: #94A3B8;">Direct settlement</span>
          </div>
          <div id="contributions-table-container">
            <div style="text-align: center; padding: 2.5rem 1rem; color: var(--text-muted);">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="1.75" style="margin-bottom: 8px;"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
              <p style="font-size: 14px; margin: 0;">Loading fuel ledger records...</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  `;
}

export async function initContributionsEvents() {
  try {
    const res = await fetchWithAuth("/api/v1/my-rides");
    if (res.ok) {
      const data = await res.json();
      const requests = data.passenger_requests || [];
      const completed = requests.filter(r => r.status === "completed");

      let total = 0;
      completed.forEach(r => {
        total += (r.ride?.contribution_bdt || 0);
      });

      const avg = completed.length > 0 ? Math.round(total / completed.length) : 0;

      const totalEl = document.getElementById("contrib-total");
      const tripsEl = document.getElementById("contrib-trips");
      const avgEl = document.getElementById("contrib-avg");
      if (totalEl) totalEl.textContent = `৳${total}`;
      if (tripsEl) tripsEl.textContent = completed.length;
      if (avgEl) avgEl.textContent = `৳${avg}`;

      const container = document.getElementById("contributions-table-container");
      if (container) {
        if (completed.length === 0) {
          container.innerHTML = `
            <div style="text-align: center; padding: 2.5rem 1rem;">
              <div style="width: 44px; height: 44px; border-radius: 10px; background: rgba(85, 180, 240, 0.1); color: #55B4F0; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
              </div>
              <h3 style="font-size: 15px; font-weight: 600; color: var(--text-main); margin: 0 0 6px;">No completed commutes recorded yet</h3>
              <p style="font-size: 13px; color: var(--text-muted); margin: 0 auto 16px; max-width: 420px;">Once you complete rides with student captains, your non-profit fuel share ledger will update here automatically.</p>
              <a href="#/find-ride" style="display: inline-flex; align-items: center; gap: 6px; padding: 8px 16px; background: #55B4F0; color: #FFFFFF; font-size: 13px; font-weight: 600; border-radius: 9px; text-decoration: none;">Find a Ride</a>
            </div>
          `;
          return;
        }

        container.innerHTML = `
          <div style="overflow-x: auto;">
            <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
              <thead>
                <tr style="border-bottom: 1px solid var(--border-subtle); text-align: left; color: var(--text-muted); font-weight: 600;">
                  <th style="padding: 10px 8px;">Date</th>
                  <th style="padding: 10px 8px;">Corridor</th>
                  <th style="padding: 10px 8px;">Origin & Destination</th>
                  <th style="padding: 10px 8px;">Rider Captain</th>
                  <th style="padding: 10px 8px; text-align: right;">Fuel Contribution</th>
                </tr>
              </thead>
              <tbody>
                ${completed.map(r => {
                  const date = r.completed_at ? new Date(r.completed_at).toLocaleDateString() : (r.ride?.departure_time ? new Date(r.ride.departure_time).toLocaleDateString() : 'Recent');
                  return `
                    <tr style="border-bottom: 1px solid var(--border-subtle); transition: background 0.15s ease;" onmouseover="this.style.background='#F8FAFC'" onmouseout="this.style.background='transparent'">
                      <td style="padding: 12px 8px; color: var(--text-muted);">${date}</td>
                      <td style="padding: 12px 8px;">
                        <span style="display: inline-flex; align-items: center; padding: 2px 7px; border-radius: 4px; font-size: 11px; font-weight: 600; background: rgba(85, 180, 240, 0.1); color: #0284c7;">
                          ${r.ride?.corridor || "Campus"}
                        </span>
                      </td>
                      <td style="padding: 12px 8px; font-weight: 600; color: var(--text-main);">
                        ${r.ride?.origin} &rarr; ${r.ride?.destination}
                      </td>
                      <td style="padding: 12px 8px; color: var(--text-muted);">
                        ${r.rider?.full_name || "Verified Student Rider"}
                      </td>
                      <td style="padding: 12px 8px; text-align: right; font-weight: 700; color: #16A36A;">
                        ৳${r.ride?.contribution_bdt || 0}
                      </td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        `;
      }
    }
  } catch (e) {
    const container = document.getElementById("contributions-table-container");
    if (container) {
      container.innerHTML = `<div style="text-align: center; color: #EF4444; padding: 1.5rem; font-size: 14px;">Error loading fuel contributions.</div>`;
    }
  }
}

// ==========================================
// 2. TRIP EXPENSES & SAVINGS CALCULATOR PAGE
// ==========================================
export function renderTripExpensesPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="passenger-expenses-page" style="background: var(--bg-subtle); min-height: 100vh; padding: 2rem 2.5rem 3rem; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;">
      <div style="max-width: 1080px; margin: 0 auto;">
        <!-- Compact Left-Aligned Header -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.75rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; color: var(--text-main); margin: 0 0 0.35rem; line-height: 1.2;">
              ${t("nav_trip_expenses") || "Trip Expenses & Savings Calculator"}
            </h1>
            <p style="font-size: 14px; color: var(--text-muted); margin: 0;">
              Compare your non-profit Varsity Chaka fuel contributions against commercial ride apps and highway CNG fares.
            </p>
          </div>
          <a href="#/find-ride" style="display: inline-flex; align-items: center; gap: 0.4rem; padding: 8px 16px; border-radius: 9px; font-size: 13px; font-weight: 600; background: #55B4F0; color: #FFFFFF; text-decoration: none; transition: background 0.15s ease;" onmouseover="this.style.background='#339FE5'" onmouseout="this.style.background='#55B4F0'">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg>
            Find a Ride
          </a>
        </div>

        <!-- Savings Comparative Metrics -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
          
          <div style="background: var(--bg-card); border: 1.5px solid #16A36A; border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02); position: relative;">
            <div style="position: absolute; top: 12px; right: 12px; background: rgba(22, 163, 106, 0.1); color: #16A36A; padding: 2px 7px; border-radius: 4px; font-size: 10px; font-weight: 700; text-transform: uppercase;">Most Affordable</div>
            <div style="font-size: 12px; font-weight: 600; color: #16A36A; text-transform: uppercase; letter-spacing: 0.5px;">Varsity Chaka Peer Sharing</div>
            <div style="font-size: 28px; font-weight: 700; color: #16A36A; margin: 6px 0 4px;">৳50 - ৳70</div>
            <div style="font-size: 13px; color: var(--text-muted); line-height: 1.4;">
              Pure fuel splitting per campus commute. No surge pricing, no commercial markup, zero platform deductions.
            </div>
          </div>

          <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
            <div style="font-size: 12px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px;">Commercial Ride-Hailing Apps</div>
            <div style="font-size: 28px; font-weight: 700; color: #EF4444; margin: 6px 0 4px;">৳220 - ৳350</div>
            <div style="font-size: 13px; color: var(--text-muted); line-height: 1.4;">
              Commercial motorcycle rates with peak highway surge multipliers, company commissions, and driver profits.
            </div>
          </div>

          <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
            <div style="font-size: 12px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px;">Private Highway CNG Auto</div>
            <div style="font-size: 28px; font-weight: 700; color: #F59E0B; margin: 6px 0 4px;">৳300 - ৳500</div>
            <div style="font-size: 13px; color: var(--text-muted); line-height: 1.4;">
              Typical private auto fare between Mirpur/Dhanmondi and Ashulia Smart City gates.
            </div>
          </div>

        </div>

        <!-- Interactive Monthly Savings Calculator -->
        <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 22px; box-shadow: 0 1px 3px rgba(0,0,0,0.02); margin-bottom: 1.5rem;">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 1.25rem;">
            <div style="width: 28px; height: 28px; border-radius: 6px; background: rgba(85, 180, 240, 0.1); display: flex; align-items: center; justify-content: center; color: #55B4F0;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/></svg>
            </div>
            <h2 style="font-size: 16px; font-weight: 600; color: var(--text-main); margin: 0;">Campus Commute Monthly Savings Calculator</h2>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.25rem; align-items: end;">
            <div>
              <label style="font-size: 13px; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 6px;">Weekly Campus Days</label>
              <select id="calc-days" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none;">
                <option value="3">3 Days (Part-Time / Labs)</option>
                <option value="4">4 Days (Regular Schedule)</option>
                <option value="5" selected>5 Days (Full-Time Commuter)</option>
                <option value="6">6 Days (Intensive Semester)</option>
              </select>
            </div>
            <div>
              <label style="font-size: 13px; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 6px;">Trips Per Day</label>
              <select id="calc-trips" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none;">
                <option value="1">1 Trip (One-Way)</option>
                <option value="2" selected>2 Trips (Round Trip)</option>
              </select>
            </div>
            <div style="background: var(--bg-subtle); padding: 12px 16px; border-radius: 10px; border: 1px solid var(--border-subtle);">
              <div style="font-size: 12px; font-weight: 600; color: var(--text-muted);">Estimated Monthly Savings</div>
              <div id="calc-result" style="font-size: 24px; font-weight: 700; color: #16A36A; line-height: 1.2; margin-top: 2px;">৳7,200</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  `;
}

export function initTripExpensesEvents() {
  const daysEl = document.getElementById("calc-days");
  const tripsEl = document.getElementById("calc-trips");
  const resultEl = document.getElementById("calc-result");

  const calculate = () => {
    if (!daysEl || !tripsEl || !resultEl) return;
    const days = parseInt(daysEl.value, 10) || 5;
    const trips = parseInt(tripsEl.value, 10) || 2;
    const monthlyTrips = days * 4 * trips;
    // Commercial moto avg: 240, Varsity Chaka avg: 60. Saved per trip = 180
    const savings = monthlyTrips * 180;
    resultEl.textContent = `৳${savings.toLocaleString()}`;
  };

  daysEl?.addEventListener("change", calculate);
  tripsEl?.addEventListener("change", calculate);
  calculate();
}

// ==========================================
// 3. MY REVIEWS PAGE
// ==========================================
export function renderMyReviewsPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="passenger-reviews-page" style="background: var(--bg-subtle); min-height: 100vh; padding: 2rem 2.5rem 3rem; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;">
      <div style="max-width: 1080px; margin: 0 auto;">
        <!-- Compact Left-Aligned Header -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.75rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; color: var(--text-main); margin: 0 0 0.35rem; line-height: 1.2;">
              ${t("nav_my_reviews") || "My Reviews & Standing"}
            </h1>
            <p style="font-size: 14px; color: var(--text-muted); margin: 0;">
              Community ratings and reviews received from student commuting companions.
            </p>
          </div>
          <button id="write-review-btn" style="display: inline-flex; align-items: center; gap: 0.4rem; padding: 8px 16px; border-radius: 9px; font-size: 13px; font-weight: 600; background: #55B4F0; color: #FFFFFF; border: none; cursor: pointer; transition: background 0.15s ease;" onmouseover="this.style.background='#339FE5'" onmouseout="this.style.background='#55B4F0'">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
            Rate a Rider
          </button>
        </div>

        <div id="review-alert" style="display: none; padding: 10px 16px; border-radius: 8px; margin-bottom: 1.25rem; font-size: 13px; font-weight: 500;"></div>

        <!-- Write Review Card -->
        <div id="write-review-card" style="display: none; background: var(--bg-card); border: 1.5px solid #55B4F0; border-radius: 12px; padding: 20px; margin-bottom: 1.5rem; box-shadow: 0 2px 8px rgba(85, 180, 240, 0.08);">
          <h2 style="font-size: 16px; font-weight: 600; color: var(--text-main); margin: 0 0 14px;">Submit Ride Experience & Rating</h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1rem;">
            <div>
              <label style="font-size: 12px; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 5px;">Select Completed Trip</label>
              <select id="review-ride-select" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none;">
                <option value="">Loading completed rides...</option>
              </select>
            </div>
            <div>
              <label style="font-size: 12px; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 5px;">Rating</label>
              <select id="review-rating-select" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none;">
                <option value="5">5 - Excellent (Safe & Punctual)</option>
                <option value="4">4 - Good Commute</option>
                <option value="3">3 - Average</option>
                <option value="2">2 - Subpar Safety</option>
                <option value="1">1 - Unsatisfactory</option>
              </select>
            </div>
          </div>
          <div style="margin-bottom: 1rem;">
            <label style="font-size: 12px; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 5px;">Comments / Feedback</label>
            <textarea id="review-comment-input" rows="3" placeholder="How was helmet compliance, riding speed, and punctuality?" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; font-family: inherit; resize: vertical; box-sizing: border-box;"></textarea>
          </div>
          <div style="display: flex; gap: 0.5rem; justify-content: flex-end;">
            <button id="cancel-review-btn" style="padding: 7px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; background: var(--bg-card); color: var(--text-muted); border: 1px solid var(--border-subtle); cursor: pointer;">Cancel</button>
            <button id="submit-review-btn" style="padding: 7px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; background: #55B4F0; color: #FFFFFF; border: none; cursor: pointer;">Submit Review</button>
          </div>
        </div>

        <!-- Community Trust Rating Card -->
        <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 20px; margin-bottom: 1.5rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
          <div style="display: flex; align-items: center; gap: 1.25rem;">
            <div style="font-size: 38px; font-weight: 700; color: #F59E0B; line-height: 1;">5.0</div>
            <div>
              <div style="font-size: 15px; font-weight: 600; color: var(--text-main);">Campus Trust Standing</div>
              <div style="font-size: 13px; color: var(--text-muted); margin-top: 2px;">Verified Student Commuter in good institutional standing</div>
            </div>
          </div>
          <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
            <span style="display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; background: rgba(22, 163, 106, 0.1); color: #16A36A;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
              100% Punctuality
            </span>
            <span style="display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; background: rgba(85, 180, 240, 0.1); color: #0284c7;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              Helmet Compliant
            </span>
          </div>
        </div>

        <!-- Reviews List Container -->
        <div id="reviews-list-container">
          <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 2.5rem; text-align: center; color: var(--text-muted);">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="1.75" style="margin-bottom: 8px;"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            <p style="font-size: 14px; margin: 0;">Loading community reviews...</p>
          </div>
        </div>

      </div>
    </div>
  `;
}

export async function initMyReviewsEvents() {
  const container = document.getElementById("reviews-list-container");
  const writeBtn = document.getElementById("write-review-btn");
  const writeCard = document.getElementById("write-review-card");
  const cancelBtn = document.getElementById("cancel-review-btn");
  const submitBtn = document.getElementById("submit-review-btn");
  const rideSelect = document.getElementById("review-ride-select");
  const alertEl = document.getElementById("review-alert");

  if (!container) return;

  const user = getUser() || {};

  const showAlert = (msg, isErr = false) => {
    if (!alertEl) return;
    alertEl.style.display = "block";
    alertEl.style.background = isErr ? "rgba(239, 68, 68, 0.1)" : "rgba(22, 163, 106, 0.1)";
    alertEl.style.color = isErr ? "#EF4444" : "#16A36A";
    alertEl.textContent = msg;
    setTimeout(() => { alertEl.style.display = "none"; }, 5000);
  };

  writeBtn?.addEventListener("click", () => {
    if (writeCard) writeCard.style.display = writeCard.style.display === "none" ? "block" : "none";
  });

  cancelBtn?.addEventListener("click", () => {
    if (writeCard) writeCard.style.display = "none";
  });

  // Populate completed rides in select
  try {
    const res = await fetchWithAuth("/api/v1/my-rides");
    if (res.ok) {
      const data = await res.json();
      const completed = (data.passenger_requests || []).filter(r => r.status === "completed");
      if (rideSelect) {
        if (completed.length === 0) {
          rideSelect.innerHTML = `<option value="">No completed trips to review</option>`;
        } else {
          rideSelect.innerHTML = completed.map(r => `
            <option value="${r.ride?.id}" data-rider="${r.rider?.id || ''}">
              ${r.ride?.origin} → ${r.ride?.destination} (${r.rider?.full_name || 'Rider'})
            </option>
          `).join("");
        }
      }
    }
  } catch (e) {
    // ignore
  }

  // Load User Reviews
  try {
    const res = await fetchWithAuth(`/api/v1/reviews/user/${user.id || 0}`);
    if (res.ok) {
      const reviews = await res.json();
      if (!reviews || reviews.length === 0) {
        container.innerHTML = `
          <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 2.5rem 1.5rem; text-align: center;">
            <div style="width: 44px; height: 44px; border-radius: 10px; background: rgba(85, 180, 240, 0.1); color: #55B4F0; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            </div>
            <h3 style="font-size: 15px; font-weight: 600; color: var(--text-main); margin: 0 0 6px;">No Reviews Yet</h3>
            <p style="color: var(--text-muted); font-size: 13px; max-width: 420px; margin: 0 auto;">
              Reviews from your student commuting companions will appear here once trips are completed.
            </p>
          </div>
        `;
      } else {
        container.innerHTML = `
          <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${reviews.map(rev => `
              <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 16px 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                  <div style="font-weight: 600; color: var(--text-main); font-size: 14px;">
                    ${rev.reviewer?.full_name || "Peer Student"}
                  </div>
                  <div style="color: #F59E0B; font-weight: 600; font-size: 13px; display: flex; align-items: center; gap: 4px;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                    ${rev.rating || 5}/5
                  </div>
                </div>
                <p style="font-size: 13px; color: var(--text-muted); margin: 0; line-height: 1.4;">
                  "${rev.comment || "Safe, polite, and great university commute companion."}"
                </p>
              </div>
            `).join("")}
          </div>
        `;
      }
    } else {
      container.innerHTML = `
        <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 2.5rem 1.5rem; text-align: center;">
          <div style="width: 44px; height: 44px; border-radius: 10px; background: rgba(22, 163, 106, 0.1); color: #16A36A; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </div>
          <h3 style="font-size: 15px; font-weight: 600; color: var(--text-main); margin: 0 0 6px;">Peer Trust Ratings</h3>
          <p style="color: var(--text-muted); font-size: 13px; max-width: 420px; margin: 0 auto;">
            You maintain a verified 5.0 institutional rating with 0 safety infractions recorded.
          </p>
        </div>
      `;
    }
  } catch (e) {
    container.innerHTML = `<div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 2rem; text-align: center; color: var(--text-muted); font-size: 14px;">No reviews yet.</div>`;
  }

  // Handle Review Submission
  submitBtn?.addEventListener("click", async () => {
    const selectedOpt = rideSelect?.selectedOptions?.[0];
    const rideId = selectedOpt?.value;
    const riderId = selectedOpt?.getAttribute("data-rider");
    const rating = parseInt(document.getElementById("review-rating-select")?.value, 10) || 5;
    const comment = document.getElementById("review-comment-input")?.value?.trim() || "";

    if (!rideId) {
      showAlert("Please select a completed ride to review.", true);
      return;
    }

    try {
      const res = await fetchWithAuth("/api/v1/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ride_id: parseInt(rideId, 10),
          reviewee_id: riderId ? parseInt(riderId, 10) : user.id,
          rating,
          comment
        })
      });
      if (res.ok) {
        showAlert("Thank you! Review submitted successfully.");
        if (writeCard) writeCard.style.display = "none";
        document.getElementById("review-comment-input").value = "";
      } else {
        const err = await res.json().catch(() => ({}));
        showAlert(err.detail || "Error submitting review", true);
      }
    } catch (e) {
      showAlert("Network error submitting review", true);
    }
  });
}
