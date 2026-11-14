import { getUser, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";

/**
 * Phase 4: Find a Ride (Search & Filter Verified University Rides)
 */
export function renderFindRidePage() {
  return `
    <div class="find-ride-page" style="padding: 3rem 0 5rem;">
      <div class="container" style="max-width: 1140px;">
        
        <!-- Header Card -->
        <div class="card" style="padding: 2.25rem 2.5rem; margin-bottom: 2rem; background: linear-gradient(135deg, var(--card-bg) 0%, rgba(22, 163, 74, 0.08) 100%); border-left: 5px solid var(--primary);">
          <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
            <span class="badge badge-primary">🔍 ${t("find_badge_matching")}</span>
            <span class="badge badge-live">Verified University Members Only</span>
          </div>
          <h1 style="font-size: 2rem; font-weight: 800; color: var(--text-main); margin-bottom: 0.35rem;">
            ${t("find_page_title")}
          </h1>
          <p style="color: var(--text-light); font-size: 0.95rem; margin: 0;">
            ${t("find_page_desc")}
          </p>
        </div>

        <!-- Filter Bar Card -->
        <div class="card" style="padding: 1.75rem; margin-bottom: 2rem; box-shadow: var(--shadow-md);">
          <form id="find-filters-form">
            <div class="grid grid-4" style="gap: 1.25rem; align-items: flex-end;">
              
              <!-- Corridor Filter -->
              <div>
                <label class="form-label" style="font-size: 0.82rem; font-weight: 700;">${t("find_filter_corridor")}</label>
                <select id="find-corridor" class="form-input" style="padding: 0.65rem 0.85rem; font-size: 0.9rem;">
                  <option value="">${t("find_all_corridors")}</option>
                  <option value="Mirpur">Mirpur 10 &harr; Ashulia</option>
                  <option value="Dhanmondi">Dhanmondi &harr; Ashulia</option>
                  <option value="Uttara">Uttara &harr; Ashulia</option>
                  <option value="Mohakhali">Mohakhali &harr; Ashulia</option>
                  <option value="Gazipur">Gazipur &harr; Ashulia</option>
                  <option value="Savar">Savar / Baipayl &harr; Ashulia</option>
                </select>
              </div>

              <!-- Pickup Origin Filter -->
              <div>
                <label class="form-label" style="font-size: 0.82rem; font-weight: 700;">${t("find_filter_origin")}</label>
                <input type="text" id="find-origin" class="form-input" placeholder="${t("find_placeholder_origin")}" style="padding: 0.65rem 0.85rem; font-size: 0.9rem;">
              </div>

              <!-- Max Contribution Filter -->
              <div>
                <label class="form-label" style="font-size: 0.82rem; font-weight: 700;">${t("find_filter_max_cost")} (<span id="max-cost-val">৳150</span>)</label>
                <input type="range" id="find-max-cost" min="30" max="250" step="10" value="150" style="width: 100%; accent-color: var(--primary); margin-top: 0.5rem;">
              </div>

              <!-- Action Buttons -->
              <div style="display: flex; gap: 0.5rem;">
                <button type="submit" class="btn btn-primary" style="flex: 1; padding: 0.65rem 1rem;">
                  ${t("find_btn_search")}
                </button>
                <button type="button" id="find-reset-btn" class="btn btn-outline" style="padding: 0.65rem 1rem;" title="${t("find_btn_reset")}">
                  ✕
                </button>
              </div>

            </div>
          </form>
        </div>

        <!-- Available Rides Results Feed -->
        <div id="find-rides-feed">
          <div style="text-align: center; padding: 3rem; color: var(--text-light);">
            <div class="spinner" style="margin: 0 auto 1rem;"></div>
            <p>${t("find_searching_rides")}</p>
          </div>
        </div>

      </div>
    </div>
  `;
}

export function initFindRideEvents() {
  const feed = document.getElementById("find-rides-feed");
  const form = document.getElementById("find-filters-form");
  const costSlider = document.getElementById("find-max-cost");
  const costVal = document.getElementById("max-cost-val");
  const resetBtn = document.getElementById("find-reset-btn");

  if (costSlider && costVal) {
    costSlider.addEventListener("input", () => {
      costVal.textContent = `৳${costSlider.value}`;
    });
  }

  // Check URL query parameters for initial search
  const hash = window.location.hash;
  const queryStr = hash.includes("?") ? hash.split("?")[1] : "";
  const urlParams = new URLSearchParams(queryStr);
  if (urlParams.has("corridor")) {
    const sel = document.getElementById("find-corridor");
    if (sel) sel.value = urlParams.get("corridor");
  }

  const fetchRides = async () => {
    if (!feed) return;
    feed.innerHTML = `
      <div style="text-align: center; padding: 3rem; color: var(--text-light);">
        <div class="spinner" style="margin: 0 auto 1rem;"></div>
        <p>${t("find_searching_rides")}</p>
      </div>
    `;

    const corridor = document.getElementById("find-corridor")?.value || "";
    const origin = document.getElementById("find-origin")?.value.trim() || "";
    const maxCost = document.getElementById("find-max-cost")?.value || "";

    const params = new URLSearchParams();
    if (corridor) params.append("corridor", corridor);
    if (origin) params.append("origin", origin);
    if (maxCost) params.append("max_contribution", maxCost);

    try {
      const res = await fetchWithAuth(`/api/v1/rides?${params.toString()}`);
      const rides = await res.json();

      if (!rides || rides.length === 0) {
        feed.innerHTML = `
          <div class="card" style="padding: 3.5rem 1.5rem; text-align: center;">
            <div style="font-size: 3rem; margin-bottom: 1rem;">🔍</div>
            <h3 style="font-size: 1.3rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.5rem;">
              ${t("find_no_rides_title")}
            </h3>
            <p style="color: var(--text-light); max-width: 480px; margin: 0 auto 1.5rem; line-height: 1.5;">
              ${t("find_no_rides_desc")}
            </p>
            <div style="display: flex; justify-content: center; gap: 1rem;">
              <a href="#/offer-ride" class="btn btn-primary">${t("dash_btn_offer_ride")}</a>
              <button id="find-empty-reset" class="btn btn-outline">${t("find_clear_filters")}</button>
            </div>
          </div>
        `;
        document.getElementById("find-empty-reset")?.addEventListener("click", () => {
          form?.reset();
          if (costVal) costVal.textContent = "৳150";
          fetchRides();
        });
        return;
      }

      feed.innerHTML = `
        <div style="margin-bottom: 1rem; font-size: 0.9rem; color: var(--text-light);">
          ${t("find_available_count")}: <strong>${rides.length} ${t("find_scheduled_rides")}</strong>
        </div>

        <div class="grid grid-2" style="gap: 1.5rem;">
          ${rides.map(r => `
            <div class="card ride-card" style="padding: 1.75rem; border: 1px solid var(--border-subtle); display: flex; flex-direction: column; justify-content: space-between; transition: all 0.25s ease;">
              
              <!-- Top Corridor & Time Header -->
              <div>
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem; flex-wrap: wrap; gap: 0.5rem;">
                  <span class="badge badge-primary" style="font-size: 0.8rem; font-weight: 700;">
                    ${r.corridor}
                  </span>
                  <div style="text-align: right;">
                    <div style="font-size: 1.3rem; font-weight: 800; color: var(--primary);">
                      ৳${r.contribution_bdt}
                    </div>
                    <div style="font-size: 0.72rem; color: var(--text-light);">${t("dash_fuel_share")}</div>
                  </div>
                </div>

                <!-- Origin -> Destination -->
                <div style="margin-bottom: 1.25rem;">
                  <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.4rem;">
                    <span style="font-size: 0.85rem; color: #16a34a;">🟢</span>
                    <strong style="font-size: 1rem; color: var(--text-main);">${r.origin}</strong>
                  </div>
                  <div style="display: flex; align-items: center; gap: 0.75rem;">
                    <span style="font-size: 0.85rem; color: #ef4444;">🔴</span>
                    <strong style="font-size: 1rem; color: var(--text-main);">${r.destination}</strong>
                  </div>
                </div>

                <!-- Departure Time & Vehicle Details -->
                <div style="padding: 0.85rem 1rem; border-radius: 8px; background: var(--bg-surface); border: 1px solid var(--border-subtle); margin-bottom: 1.25rem; font-size: 0.85rem;">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 0.35rem;">
                    <span style="color: var(--text-light);">📅 ${t("find_card_date_time")}:</span>
                    <strong style="color: var(--text-main);">${new Date(r.departure_time).toLocaleDateString()} ${new Date(r.departure_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</strong>
                  </div>
                  <div style="display: flex; justify-content: space-between; margin-bottom: 0.35rem;">
                    <span style="color: var(--text-light);">🏍️ ${t("find_card_motorcycle")}:</span>
                    <strong style="color: var(--text-main);">${r.motorcycle ? `${r.motorcycle.brand} ${r.motorcycle.model}` : 'Motorcycle'} (${r.motorcycle ? r.motorcycle.color : 'Standard'})</strong>
                  </div>
                  <div style="display: flex; justify-content: space-between;">
                    <span style="color: var(--text-light);">🪖 ${t("find_card_helmet")}:</span>
                    <strong style="color: ${r.helmet_provided ? '#16a34a' : 'var(--text-light)'};">
                      ${r.helmet_provided ? t("find_helmet_provided") : t("find_bring_helmet")}
                    </strong>
                  </div>
                </div>

                <!-- Rider Brief Profile -->
                <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1.25rem;">
                  <div style="width: 40px; height: 40px; border-radius: 50%; background: var(--primary); color: #fff; font-weight: 800; display: flex; align-items: center; justify-content: center; font-size: 1.1rem;">
                    ${r.rider?.profile_photo ? `<img src="${r.rider.profile_photo}" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;">` : (r.rider?.full_name ? r.rider.full_name.charAt(0).toUpperCase() : 'R')}
                  </div>
                  <div>
                    <div style="font-weight: 700; font-size: 0.95rem; color: var(--text-main);">
                      ${r.rider?.full_name || "Verified Student"}
                    </div>
                    <div style="font-size: 0.78rem; color: var(--text-light);">
                      ⭐ ${r.rider?.rating_avg ? r.rider.rating_avg.toFixed(1) : "5.0"} (${r.rider?.rating_count || 0}) • DIU Student
                    </div>
                  </div>
                </div>
              </div>

              <!-- Card Action Button -->
              <a href="#/rides/${r.id}" class="btn btn-primary" style="width: 100%; text-align: center; padding: 0.65rem 1rem; font-weight: 700;">
                ${t("find_btn_view_details")} &rarr;
              </a>

            </div>
          `).join("")}
        </div>
      `;

    } catch (err) {
      feed.innerHTML = `<p style="color: var(--danger); text-align: center;">${t("find_failed_load")}</p>`;
    }
  };

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    fetchRides();
  });

  resetBtn?.addEventListener("click", () => {
    form?.reset();
    if (costVal) costVal.textContent = "৳150";
    fetchRides();
  });

  fetchRides();
}

