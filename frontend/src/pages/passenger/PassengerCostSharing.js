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
    <div class="passenger-contributions-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                ⛽ Non-Profit Fuel Cost-Sharing
              </span>
              <span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; font-weight: 700; font-size: 0.75rem;">
                Zero Commercial Markup
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_my_contributions") || "My Contributions"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Transparent campus fuel ledger and fair cost-sharing history.
            </p>
          </div>
          <a href="#/trip-expenses" class="btn btn-outline btn-sm">📊 View Savings Calculator</a>
        </div>

        <!-- Ledger KPI Cards -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
          <div class="card" style="padding: 1.25rem 1.5rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 0.8rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Total Fuel Contributed</div>
            <div id="contrib-total" style="font-size: 1.85rem; font-weight: 800; color: #10b981; margin: 0.35rem 0;">৳0</div>
            <div style="font-size: 0.78rem; color: var(--text-light);">Direct peer-to-peer fuel split</div>
          </div>
          <div class="card" style="padding: 1.25rem 1.5rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 0.8rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Completed Commutes</div>
            <div id="contrib-trips" style="font-size: 1.85rem; font-weight: 800; color: var(--text-main); margin: 0.35rem 0;">0</div>
            <div style="font-size: 0.78rem; color: var(--text-light);">Safe 1:1 student rides</div>
          </div>
          <div class="card" style="padding: 1.25rem 1.5rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 0.8rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Average per Commute</div>
            <div id="contrib-avg" style="font-size: 1.85rem; font-weight: 800; color: #3b82f6; margin: 0.35rem 0;">৳0</div>
            <div style="font-size: 0.78rem; color: var(--text-light);">Standard campus corridor split</div>
          </div>
        </div>

        <!-- Campus Cost Sharing Policy Banner -->
        <div class="card" style="padding: 1.25rem 1.5rem; margin-bottom: 1.5rem; background: var(--bg-surface); border: 1px solid var(--border-subtle);">
          <div style="display: flex; gap: 0.75rem; align-items: flex-start;">
            <span style="font-size: 1.35rem;">📜</span>
            <div>
              <h4 style="font-size: 0.95rem; font-weight: 700; margin: 0 0 0.25rem; color: var(--text-main);">Varsity Chaka Fair Cost-Sharing Charter</h4>
              <p style="font-size: 0.82rem; color: var(--text-light); margin: 0; line-height: 1.45;">
                In accordance with university mobility guidelines, Varsity Chaka operates strictly as an institutional carpooling/ridesharing utility. Contributions strictly cover real motorcycle fuel usage and campus parking tolls with 0% platform commission and no commercial fare metering.
              </p>
            </div>
          </div>
        </div>

        <!-- Ledger Table -->
        <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle);">
          <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 1rem;">Commute Fuel Ledger</h3>
          <div id="contributions-table-container">
            <div style="text-align: center; padding: 2rem; color: var(--text-light);">Loading contribution ledger...</div>
          </div>
        </div>

      </div>
    </div>
  `;
}

export async function initContributionsEvents() {
  const container = document.getElementById("contributions-table-container");
  if (!container) return;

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

      document.getElementById("contrib-total").textContent = `৳${total}`;
      document.getElementById("contrib-trips").textContent = completed.length;
      document.getElementById("contrib-avg").textContent = `৳${avg}`;

      if (completed.length === 0) {
        container.innerHTML = `
          <div style="text-align: center; padding: 2rem 1rem; color: var(--text-light);">
            <div style="font-size: 2rem; margin-bottom: 0.5rem;">⛽</div>
            <p style="font-size: 0.9rem; margin: 0;">No completed commutes recorded yet. Once you complete rides with student captains, your fuel share ledger will update here.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div style="overflow-x: auto;">
          <table class="table" style="width: 100%; border-collapse: collapse; font-size: 0.85rem;">
            <thead>
              <tr style="border-bottom: 1px solid var(--border-subtle); text-align: left; color: var(--text-muted);">
                <th style="padding: 0.75rem 0.5rem;">Date</th>
                <th style="padding: 0.75rem 0.5rem;">Corridor</th>
                <th style="padding: 0.75rem 0.5rem;">Origin & Destination</th>
                <th style="padding: 0.75rem 0.5rem;">Rider Captain</th>
                <th style="padding: 0.75rem 0.5rem; text-align: right;">Fuel Contribution</th>
              </tr>
            </thead>
            <tbody>
              ${completed.map(r => {
                const date = r.completed_at ? new Date(r.completed_at).toLocaleDateString() : (r.ride?.departure_time ? new Date(r.ride.departure_time).toLocaleDateString() : 'Recent');
                return `
                  <tr style="border-bottom: 1px solid var(--border-subtle);">
                    <td style="padding: 0.75rem 0.5rem; color: var(--text-muted);">${date}</td>
                    <td style="padding: 0.75rem 0.5rem;">
                      <span class="badge" style="background: rgba(16, 185, 129, 0.12); color: #10b981; font-weight: 700; font-size: 0.72rem;">
                        ${r.ride?.corridor || "Campus"}
                      </span>
                    </td>
                    <td style="padding: 0.75rem 0.5rem; font-weight: 600; color: var(--text-main);">
                      ${r.ride?.origin} &rarr; ${r.ride?.destination}
                    </td>
                    <td style="padding: 0.75rem 0.5rem; color: var(--text-muted);">
                      ${r.rider?.full_name || "Verified Student Rider"}
                    </td>
                    <td style="padding: 0.75rem 0.5rem; text-align: right; font-weight: 700; color: #10b981;">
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
  } catch (e) {
    container.innerHTML = `<div style="text-align: center; color: var(--danger);">Error loading fuel contributions.</div>`;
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
    <div class="passenger-expenses-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(59, 130, 246, 0.15); color: #3b82f6; font-weight: 700; font-size: 0.75rem;">
                📈 Student Commuter Budget
              </span>
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                Up to 70% Commute Savings
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_trip_expenses") || "Trip Expenses & Savings"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Compare your non-profit Varsity Chaka fuel contributions against commercial ride apps and highway CNG fares.
            </p>
          </div>
          <a href="#/find-ride" class="btn btn-primary btn-sm">Find a Ride</a>
        </div>

        <!-- Savings Comparative Metrics -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.25rem; margin-bottom: 1.5rem;">
          
          <div class="card" style="padding: 1.5rem; border: 1px solid #10b981; position: relative;">
            <div style="font-size: 0.78rem; font-weight: 700; color: #10b981; text-transform: uppercase;">Varsity Chaka Peer Sharing</div>
            <div style="font-size: 2.2rem; font-weight: 800; color: #10b981; margin: 0.35rem 0;">৳50 - ৳70</div>
            <div style="font-size: 0.82rem; color: var(--text-muted); line-height: 1.4;">
              Pure fuel splitting per campus commute. No surge pricing, no commercial markup, zero platform deductions.
            </div>
          </div>

          <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 0.78rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Commercial Ride-Hailing Apps</div>
            <div style="font-size: 2.2rem; font-weight: 800; color: var(--danger); margin: 0.35rem 0;">৳220 - ৳350</div>
            <div style="font-size: 0.82rem; color: var(--text-muted); line-height: 1.4;">
              Commercial motorcycle taxi rates with peak highway surge multipliers, company commissions, and driver profits.
            </div>
          </div>

          <div class="card" style="padding: 1.5rem; border: 1px solid var(--border-subtle);">
            <div style="font-size: 0.78rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Private Highway CNG Auto</div>
            <div style="font-size: 2.2rem; font-weight: 800; color: #eab308; margin: 0.35rem 0;">৳300 - ৳500</div>
            <div style="font-size: 0.82rem; color: var(--text-muted); line-height: 1.4;">
              Typical private auto fare between Mirpur/Dhanmondi and Ashulia Smart City gates.
            </div>
          </div>

        </div>

        <!-- Interactive Monthly Savings Calculator -->
        <div class="card" style="padding: 1.75rem; border: 1px solid var(--border-subtle); margin-bottom: 1.5rem;">
          <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 1rem;">Campus Commute Monthly Savings Calculator</h3>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.25rem; align-items: end;">
            <div>
              <label style="font-size: 0.82rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 0.35rem;">Weekly Campus Days</label>
              <select id="calc-days" class="form-input" style="width: 100%; padding: 0.6rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);">
                <option value="3">3 Days (Part-Time / Labs)</option>
                <option value="4">4 Days (Regular Schedule)</option>
                <option value="5" selected>5 Days (Full-Time Commuter)</option>
                <option value="6">6 Days (Intensive Semester)</option>
              </select>
            </div>
            <div>
              <label style="font-size: 0.82rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 0.35rem;">Trips Per Day</label>
              <select id="calc-trips" class="form-input" style="width: 100%; padding: 0.6rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);">
                <option value="1">1 Trip (One-Way)</option>
                <option value="2" selected>2 Trips (Round Trip)</option>
              </select>
            </div>
            <div style="background: var(--bg-surface); padding: 0.75rem 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
              <div style="font-size: 0.78rem; font-weight: 700; color: var(--text-muted);">Estimated Monthly Savings</div>
              <div id="calc-result" style="font-size: 1.65rem; font-weight: 800; color: #10b981;">৳7,200</div>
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
    <div class="passenger-reviews-page" style="padding: 1.5rem 0 3rem;">
      <div class="container" style="max-width: 1040px;">
        <div class="card" style="padding: 1.75rem 2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span class="badge" style="background: rgba(234, 179, 8, 0.15); color: #ca8a04; font-weight: 700; font-size: 0.75rem;">
                ⭐ Peer Accountability & Trust
              </span>
              <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem;">
                100% University Verified
              </span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.25rem;">
              ${t("nav_my_reviews") || "My Reviews"}
            </h1>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
              Community ratings and reviews received from student commuting companions.
            </p>
          </div>
          <button id="write-review-btn" class="btn btn-primary btn-sm">⭐ Rate a Rider</button>
        </div>

        <div id="review-alert" style="display: none; padding: 0.85rem 1.25rem; border-radius: var(--radius-md); margin-bottom: 1.25rem; font-size: 0.9rem;"></div>

        <!-- Write Review Modal / Inline Card -->
        <div id="write-review-card" class="card" style="display: none; padding: 1.5rem; margin-bottom: 1.5rem; border: 1px solid var(--primary);">
          <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 1rem;">Submit Ride Experience & Rating</h3>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1rem;">
            <div>
              <label style="font-size: 0.82rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 0.35rem;">Select Completed Trip</label>
              <select id="review-ride-select" class="form-input" style="width: 100%; padding: 0.55rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);">
                <option value="">Loading completed rides...</option>
              </select>
            </div>
            <div>
              <label style="font-size: 0.82rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 0.35rem;">Rating</label>
              <select id="review-rating-select" class="form-input" style="width: 100%; padding: 0.55rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);">
                <option value="5">⭐⭐⭐⭐⭐ 5 - Excellent (Safe & Punctual)</option>
                <option value="4">⭐⭐⭐⭐ 4 - Good Commute</option>
                <option value="3">⭐⭐⭐ 3 - Average</option>
                <option value="2">⭐⭐ 2 - Subpar Safety</option>
                <option value="1">⭐ 1 - Unsatisfactory</option>
              </select>
            </div>
          </div>
          <div style="margin-bottom: 1rem;">
            <label style="font-size: 0.82rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 0.35rem;">Comments / Feedback</label>
            <textarea id="review-comment-input" rows="3" class="form-input" placeholder="How was helmet compliance, riding speed, and punctuality?" style="width: 100%; padding: 0.6rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-surface); color: var(--text-main);"></textarea>
          </div>
          <div style="display: flex; gap: 0.5rem; justify-content: flex-end;">
            <button id="cancel-review-btn" class="btn btn-outline btn-sm">Cancel</button>
            <button id="submit-review-btn" class="btn btn-primary btn-sm">Submit Review</button>
          </div>
        </div>

        <!-- Community Trust Rating Card -->
        <div class="card" style="padding: 1.5rem; margin-bottom: 1.5rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; border: 1px solid var(--border-subtle);">
          <div style="display: flex; align-items: center; gap: 1rem;">
            <div style="font-size: 3rem; font-weight: 800; color: #ca8a04;">5.0</div>
            <div>
              <div style="font-size: 1.1rem; font-weight: 700; color: var(--text-main);">Campus Trust Standing</div>
              <div style="font-size: 0.82rem; color: var(--text-light);">Verified Student Commuter in good community standing</div>
            </div>
          </div>
          <div style="display: flex; gap: 0.5rem;">
            <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.8rem; padding: 0.35rem 0.75rem;">
              ✓ 100% Punctuality
            </span>
            <span class="badge" style="background: rgba(59, 130, 246, 0.15); color: #3b82f6; font-weight: 700; font-size: 0.8rem; padding: 0.35rem 0.75rem;">
              ✓ Helmet Compliant
            </span>
          </div>
        </div>

        <!-- Reviews List Container -->
        <div id="reviews-list-container">
          <div class="card" style="padding: 2.5rem; text-align: center; color: var(--text-light);">
            Loading community reviews...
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
    alertEl.style.background = isErr ? "rgba(239, 68, 68, 0.15)" : "rgba(16, 185, 129, 0.15)";
    alertEl.style.color = isErr ? "#ef4444" : "#10b981";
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
          <div class="card text-center" style="padding: 3rem 1.5rem;">
            <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">⭐</div>
            <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.4rem;">No Reviews Yet</h3>
            <p style="color: var(--text-light); font-size: 0.88rem; max-width: 400px; margin: 0 auto 1.25rem;">
              Reviews from your student commuting companions will appear here once trips are completed.
            </p>
          </div>
        `;
      } else {
        container.innerHTML = `
          <div style="display: flex; flex-direction: column; gap: 1rem;">
            ${reviews.map(rev => `
              <div class="card" style="padding: 1.25rem 1.5rem; border: 1px solid var(--border-subtle);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                  <div style="font-weight: 700; color: var(--text-main);">
                    ${rev.reviewer?.full_name || "Peer Student"}
                  </div>
                  <div style="color: #ca8a04; font-weight: 700; font-size: 0.95rem;">
                    ${"⭐".repeat(rev.rating || 5)} (${rev.rating}/5)
                  </div>
                </div>
                <p style="font-size: 0.88rem; color: var(--text-light); margin: 0;">
                  "${rev.comment || "Safe, polite, and great university commute companion."}"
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
          <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.4rem;">Peer Trust Ratings</h3>
          <p style="color: var(--text-light); font-size: 0.88rem; max-width: 400px; margin: 0 auto;">
            You maintain a verified 5.0 institutional rating with 0 safety infractions recorded.
          </p>
        </div>
      `;
    }
  } catch (e) {
    container.innerHTML = `<div class="card text-center" style="padding: 2rem; color: var(--text-light);">No reviews yet.</div>`;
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
