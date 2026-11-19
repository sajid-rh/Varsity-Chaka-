import { getUser, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";

/**
 * Phase 6: Authoritative Smart Matching System & Advanced Ride Search
 * Displays dynamic Match Score (0-100), Road-Network Detour,
 * Departure Time Compatibility, Verified Rider Badges, and Natural Match Reasons.
 */
export function renderFindRidePage() {
  const todayStr = new Date().toISOString().split("T")[0];

  return `
    <div class="find-ride-page" style="padding: 2rem 0 5rem;">
      <div class="container" style="max-width: 1180px; margin: 0 auto; padding: 0 1rem;">
        
        <!-- HEADER BANNER -->
        <div class="card" style="padding: 2rem 2.25rem; margin-bottom: 1.75rem; background: linear-gradient(135deg, var(--card-bg, #fff) 0%, rgba(16, 185, 129, 0.08) 100%); border-left: 5px solid #10b981; border-radius: 1rem; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);">
          <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem; flex-wrap: wrap;">
            <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 800; font-size: 0.78rem; padding: 0.28rem 0.75rem; border-radius: 9999px;">
              🧠 ${t("find_badge_matching")}
            </span>
            <span class="badge" style="background: rgba(99, 102, 241, 0.12); color: #6366f1; font-weight: 800; font-size: 0.78rem; padding: 0.28rem 0.75rem; border-radius: 9999px;">
              🛡️ Verified University Members Only
            </span>
            <span class="badge" style="background: rgba(245, 158, 11, 0.12); color: #d97706; font-weight: 800; font-size: 0.78rem; padding: 0.28rem 0.75rem; border-radius: 9999px;">
              📍 GIS Road-Network Detour Engine
            </span>
          </div>
          <h1 style="font-size: 1.95rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.35rem; line-height: 1.25;">
            ${t("find_page_title")}
          </h1>
          <p style="color: var(--text-light); font-size: 0.94rem; margin: 0; line-height: 1.5; max-width: 720px;">
            ${t("find_page_desc")}
          </p>
        </div>

        <!-- SEARCH & ADVANCED FILTER BAR -->
        <div class="card" style="padding: 1.75rem; margin-bottom: 1.75rem; border-radius: 1rem; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04); background: var(--bg-card);">
          <form id="find-filters-form">
            <!-- Row 1: Locations, Schedule, Corridor -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 1rem; align-items: flex-end; margin-bottom: 1.25rem;">
              
              <!-- Pickup Location -->
              <div>
                <label class="form-label" style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem; display: block;">
                  📍 ${t("find_filter_origin")}
                </label>
                <input type="text" id="find-origin" class="form-input" placeholder="${t("find_placeholder_origin")}" style="padding: 0.65rem 0.85rem; font-size: 0.88rem; width: 100%; border-radius: 0.5rem;">
              </div>

              <!-- Destination Location -->
              <div>
                <label class="form-label" style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem; display: block;">
                  🏛️ ${t("find_filter_dest")}
                </label>
                <input type="text" id="find-dest" class="form-input" placeholder="${t("find_placeholder_dest")}" style="padding: 0.65rem 0.85rem; font-size: 0.88rem; width: 100%; border-radius: 0.5rem;">
              </div>

              <!-- Travel Corridor -->
              <div>
                <label class="form-label" style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem; display: block;">
                  🗺️ ${t("find_filter_corridor")}
                </label>
                <select id="find-corridor" class="form-input" style="padding: 0.65rem 0.85rem; font-size: 0.88rem; width: 100%; border-radius: 0.5rem;">
                  <option value="">${t("find_all_corridors")}</option>
                  <option value="Mirpur">Mirpur ⇄ Ashulia</option>
                  <option value="Dhanmondi">Dhanmondi ⇄ Ashulia</option>
                  <option value="Uttara">Uttara ⇄ Ashulia</option>
                  <option value="Mohakhali">Mohakhali ⇄ Ashulia / Merul Badda</option>
                  <option value="Gazipur">Gazipur ⇄ Ashulia</option>
                  <option value="Savar">Savar / Baipayl ⇄ Ashulia</option>
                  <option value="Bashundhara">Bashundhara ⇄ Campus</option>
                  <option value="Farmgate">Farmgate ⇄ DU TSC</option>
                </select>
              </div>

              <!-- Preferred Date -->
              <div>
                <label class="form-label" style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem; display: block;">
                  📅 ${t("find_filter_date")}
                </label>
                <input type="date" id="find-date" class="form-input" min="${todayStr}" style="padding: 0.65rem 0.85rem; font-size: 0.88rem; width: 100%; border-radius: 0.5rem;">
              </div>

              <!-- Preferred Time -->
              <div>
                <label class="form-label" style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem; display: block;">
                  ⏰ ${t("find_filter_time")}
                </label>
                <input type="time" id="find-time" class="form-input" style="padding: 0.65rem 0.85rem; font-size: 0.88rem; width: 100%; border-radius: 0.5rem;">
              </div>

            </div>

            <!-- Row 2: Sort By, Min Match Score, Max Cost, Actions -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 1rem; align-items: flex-end; padding-top: 0.75rem; border-top: 1px dashed var(--border-subtle);">
              
              <!-- Sort By Dropdown -->
              <div>
                <label class="form-label" style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem; display: block;">
                  ⚡ ${t("find_sort_label")}
                </label>
                <select id="find-sort-by" class="form-input" style="padding: 0.65rem 0.85rem; font-size: 0.88rem; width: 100%; border-radius: 0.5rem;">
                  <option value="match_score">${t("find_sort_score")}</option>
                  <option value="detour">${t("find_sort_detour")}</option>
                  <option value="departure_time">${t("find_sort_time")}</option>
                  <option value="cost">${t("find_sort_cost")}</option>
                </select>
              </div>

              <!-- Min Score Filter -->
              <div>
                <label class="form-label" style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem; display: block;">
                  🎯 ${t("find_min_score_label")}
                </label>
                <select id="find-min-score" class="form-input" style="padding: 0.65rem 0.85rem; font-size: 0.88rem; width: 100%; border-radius: 0.5rem;">
                  <option value="">${t("find_min_score_all")}</option>
                  <option value="50">${t("find_min_score_fair")}</option>
                  <option value="68">${t("find_min_score_good")}</option>
                  <option value="82">${t("find_min_score_excellent")}</option>
                </select>
              </div>

              <!-- Max Fuel Contribution Slider -->
              <div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;">
                  <label class="form-label" style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin: 0;">
                    ⛽ ${t("find_filter_max_cost")}
                  </label>
                  <span id="max-cost-val" style="font-weight: 800; font-size: 0.85rem; color: #10b981;">৳150</span>
                </div>
                <input type="range" id="find-max-cost" min="30" max="250" step="10" value="150" style="width: 100%; accent-color: #10b981; cursor: pointer;">
              </div>

              <!-- Search & Reset Actions -->
              <div style="display: flex; gap: 0.5rem;">
                <button type="submit" class="btn btn-primary" style="flex: 1; min-height: 42px; padding: 0.65rem 1rem; font-weight: 800; font-size: 0.9rem; border-radius: 0.5rem; background: linear-gradient(135deg, #10b981, #0f766e); border: none; cursor: pointer;">
                  🔍 ${t("find_btn_search")}
                </button>
                <button type="button" id="find-reset-btn" class="btn btn-outline" style="min-height: 42px; padding: 0.65rem 0.85rem; border-radius: 0.5rem;" title="${t("find_btn_reset")}">
                  ✕
                </button>
              </div>

            </div>
          </form>
        </div>

        <!-- MODE SWITCHER TABS: SMART MATCH VS ALL RIDES -->
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.5rem;">
          <div style="display: inline-flex; background: var(--bg-subtle, #f1f5f9); padding: 0.3rem; border-radius: 0.65rem; border: 1px solid var(--border-subtle);">
            <button id="mode-smart-btn" class="mode-toggle-btn active" style="padding: 0.55rem 1.35rem; font-size: 0.88rem; font-weight: 800; border: none; border-radius: 0.5rem; cursor: pointer; transition: all 0.2s; background: #10b981; color: #ffffff; box-shadow: 0 2px 8px rgba(16, 185, 129, 0.3);">
              ${t("find_mode_smart")}
            </button>
            <button id="mode-all-btn" class="mode-toggle-btn" style="padding: 0.55rem 1.35rem; font-size: 0.88rem; font-weight: 700; border: none; border-radius: 0.5rem; cursor: pointer; transition: all 0.2s; background: transparent; color: var(--text-light);">
              ${t("find_mode_all")}
            </button>
          </div>

          <div id="results-count-badge" style="font-size: 0.88rem; color: var(--text-light);">
            <!-- Dynamically populated count -->
          </div>
        </div>

        <!-- Global Alert Box -->
        <div id="find-alert" style="display: none; padding: 0.9rem 1.25rem; border-radius: 0.65rem; margin-bottom: 1.5rem; font-size: 0.9rem; font-weight: 600;"></div>

        <!-- AVAILABLE RIDES FEED -->
        <div id="find-rides-feed">
          <div style="text-align: center; padding: 3rem; color: var(--text-light);">
            <div class="spinner" style="margin: 0 auto 1rem;"></div>
            <p>${t("find_searching_rides")}</p>
          </div>
        </div>

      </div>
    </div>

    <!-- QUICK RIDE REQUEST MODAL -->
    <div id="quick-request-modal" style="display: none; position: fixed; inset: 0; background: rgba(0, 0, 0, 0.65); z-index: 1000; align-items: center; justify-content: center; padding: 1rem;">
      <div class="card" style="width: 100%; max-width: 480px; padding: 2rem; border-radius: 1rem; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2); background: var(--bg-card); position: relative;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
          <h2 style="font-size: 1.25rem; font-weight: 800; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;">
            <span>🏍️</span>
            <span>${t("find_quick_modal_title")}</span>
          </h2>
          <button id="quick-modal-close" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; color: var(--text-light); line-height: 1;">&times;</button>
        </div>

        <div id="quick-modal-ride-info" style="background: var(--bg-subtle, #f8fafc); padding: 0.85rem 1rem; border-radius: 0.5rem; margin-bottom: 1.25rem; border: 1px solid var(--border-subtle); font-size: 0.85rem;">
          <!-- Dynamically inserted ride summary -->
        </div>

        <div id="quick-modal-alert" style="display: none; padding: 0.75rem 1rem; border-radius: 0.5rem; margin-bottom: 1rem; font-size: 0.85rem;"></div>

        <form id="quick-request-form">
          <input type="hidden" id="quick-modal-ride-id">
          
          <div style="margin-bottom: 1.25rem;">
            <label class="form-label" style="font-size: 0.85rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem; display: block;">
              📍 ${t("details_lbl_pickup_spot")} *
            </label>
            <input type="text" id="quick-pickup-spot" class="form-input" placeholder="${t("details_placeholder_pickup")}" required style="width: 100%; border-radius: 0.5rem; padding: 0.65rem 0.85rem; font-size: 0.88rem;">
            <span style="color: var(--text-light); font-size: 0.75rem; margin-top: 0.25rem; display: block;">${t("find_quick_modal_pickup_hint")}</span>
          </div>

          <div style="margin-bottom: 1.5rem;">
            <label class="form-label" style="font-size: 0.85rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem; display: block;">
              💬 ${t("details_lbl_note_to_rider")}
            </label>
            <textarea id="quick-note" class="form-input" rows="2" placeholder="${t("details_placeholder_note")}" style="width: 100%; border-radius: 0.5rem; padding: 0.65rem 0.85rem; font-size: 0.88rem;"></textarea>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 0.75rem;">
            <button type="button" id="quick-modal-cancel" class="btn btn-outline" style="padding: 0.6rem 1.25rem; font-weight: 700; border-radius: 0.5rem;">
              ${t("btn_cancel")}
            </button>
            <button type="submit" id="quick-modal-submit" class="btn btn-primary" style="padding: 0.65rem 1.5rem; font-weight: 700; border-radius: 0.5rem; background: linear-gradient(135deg, #10b981, #0f766e); border: none;">
              ${t("details_btn_confirm_request")} &rarr;
            </button>
          </div>
        </form>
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
  const globalAlert = document.getElementById("find-alert");
  const countBadge = document.getElementById("results-count-badge");

  const modeSmartBtn = document.getElementById("mode-smart-btn");
  const modeAllBtn = document.getElementById("mode-all-btn");

  let currentMode = "smart";

  const showGlobalAlert = (msg, isErr = false) => {
    if (!globalAlert) return;
    globalAlert.style.display = "block";
    globalAlert.style.background = isErr ? "rgba(239, 68, 68, 0.12)" : "rgba(16, 185, 129, 0.12)";
    globalAlert.style.color = isErr ? "#ef4444" : "#10b981";
    globalAlert.style.border = `1.5px solid ${isErr ? "rgba(239, 68, 68, 0.3)" : "rgba(16, 185, 129, 0.3)"}`;
    globalAlert.textContent = msg;
    window.scrollTo({ top: 80, behavior: "smooth" });
  };

  if (costSlider && costVal) {
    costSlider.addEventListener("input", () => {
      costVal.textContent = `৳${costSlider.value}`;
    });
  }

  // Prepopulate corridor from URL hash
  const hash = window.location.hash;
  const queryStr = hash.includes("?") ? hash.split("?")[1] : "";
  const urlParams = new URLSearchParams(queryStr);
  if (urlParams.has("corridor")) {
    const sel = document.getElementById("find-corridor");
    if (sel) sel.value = urlParams.get("corridor");
  }

  const currentUser = getUser();

  const setMode = (mode) => {
    currentMode = mode;
    if (mode === "smart") {
      modeSmartBtn.classList.add("active");
      modeSmartBtn.style.background = "#10b981";
      modeSmartBtn.style.color = "#ffffff";
      modeSmartBtn.style.boxShadow = "0 2px 8px rgba(16, 185, 129, 0.3)";

      modeAllBtn.classList.remove("active");
      modeAllBtn.style.background = "transparent";
      modeAllBtn.style.color = "var(--text-light)";
      modeAllBtn.style.boxShadow = "none";
    } else {
      modeAllBtn.classList.add("active");
      modeAllBtn.style.background = "#10b981";
      modeAllBtn.style.color = "#ffffff";
      modeAllBtn.style.boxShadow = "0 2px 8px rgba(16, 185, 129, 0.3)";

      modeSmartBtn.classList.remove("active");
      modeSmartBtn.style.background = "transparent";
      modeSmartBtn.style.color = "var(--text-light)";
      modeSmartBtn.style.boxShadow = "none";
    }
    fetchRides();
  };

  modeSmartBtn?.addEventListener("click", () => setMode("smart"));
  modeAllBtn?.addEventListener("click", () => setMode("all"));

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
    const destination = document.getElementById("find-dest")?.value.trim() || "";
    const dateVal = document.getElementById("find-date")?.value || "";
    const timeVal = document.getElementById("find-time")?.value || "";
    const maxCost = document.getElementById("find-max-cost")?.value || "";
    const sortBy = document.getElementById("find-sort-by")?.value || "match_score";
    const minScore = document.getElementById("find-min-score")?.value || "";

    const params = new URLSearchParams();
    if (origin) {
      params.append(currentMode === "smart" ? "pickup" : "origin", origin);
    }
    if (destination) params.append("destination", destination);
    if (dateVal) params.append("preferred_date", dateVal);
    if (corridor) params.append("corridor", corridor);
    if (maxCost) params.append("max_contribution", maxCost);

    if (currentMode === "smart") {
      if (timeVal) params.append("preferred_time", timeVal);
      if (sortBy) params.append("sort_by", sortBy);
      if (minScore) params.append("min_match_score", minScore);
    }

    const endpoint = currentMode === "smart" ? `/api/v1/rides/matches?${params.toString()}` : `/api/v1/rides?${params.toString()}`;

    try {
      const res = await fetchWithAuth(endpoint);
      const rides = await res.json();

      if (!rides || rides.length === 0) {
        if (countBadge) countBadge.textContent = "0 rides found";
        feed.innerHTML = `
          <div class="card" style="padding: 3.5rem 1.5rem; text-align: center; border-radius: 1rem; background: var(--bg-card); box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);">
            <div style="font-size: 3rem; margin-bottom: 1rem;">🔍</div>
            <h3 style="font-size: 1.3rem; font-weight: 800; color: var(--text-main); margin-bottom: 0.5rem;">
              ${t("find_no_rides_title")}
            </h3>
            <p style="color: var(--text-light); max-width: 480px; margin: 0 auto 1.5rem; line-height: 1.5; font-size: 0.92rem;">
              ${t("find_no_rides_desc")}
            </p>
            <div style="display: flex; justify-content: center; gap: 1rem; flex-wrap: wrap;">
              <a href="#/offer-ride" class="btn btn-primary" style="padding: 0.65rem 1.5rem; font-weight: 700;">
                ➕ ${t("dash_btn_offer_ride")}
              </a>
              <button id="find-empty-reset" class="btn btn-outline" style="padding: 0.65rem 1.25rem; font-weight: 700;">
                ${t("find_clear_filters")}
              </button>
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

      if (countBadge) {
        countBadge.innerHTML = currentMode === "smart"
          ? `<strong style="color: #10b981;">${rides.length} Smart Matches</strong> ranked with detour analysis`
          : `<strong style="color: var(--text-main);">${rides.length} Available Rides</strong> in schedule`;
      }

      feed.innerHTML = `
        <div class="grid grid-2" style="gap: 1.5rem;">
          ${rides.map((r) => {
            const isOwnRide = Boolean(currentUser && currentUser.id === r.rider_id);
            const isFull = r.available_seats < 1 || r.status !== "active";
            const depDate = new Date(r.departure_time);
            const isBest = Boolean(currentMode === "smart" && r.is_best_match);

            const matchScore = typeof r.match_score === "number" ? r.match_score : null;
            const matchLevel = r.match_level || (matchScore >= 82 ? t("match_level_excellent") : matchScore >= 68 ? t("match_level_good") : matchScore >= 50 ? t("match_level_fair") : t("match_level_possible"));
            const badgeBg = r.match_badge_color || (matchScore >= 82 ? "#10b981" : matchScore >= 68 ? "#3b82f6" : matchScore >= 50 ? "#f59e0b" : "#94a3b8");

            const detourKm = typeof r.detour_km === "number" ? r.detour_km : null;
            const detourMins = typeof r.detour_minutes === "number" ? r.detour_minutes : null;

            return `
              <div class="card ride-card ${isBest ? "best-match-card" : ""}" style="padding: 1.75rem; border: ${isBest ? "2px solid #10b981" : "1px solid var(--border-subtle)"}; border-radius: 1rem; background: var(--bg-card); display: flex; flex-direction: column; justify-content: space-between; box-shadow: ${isBest ? "0 6px 20px rgba(16, 185, 129, 0.12)" : "0 4px 16px rgba(0, 0, 0, 0.04)"}; position: relative; transition: transform 0.2s, box-shadow 0.2s;">
                
                ${
                  isBest
                    ? `
                      <div style="position: absolute; top: -12px; right: 20px; background: linear-gradient(135deg, #10b981, #059669); color: #fff; font-size: 0.76rem; font-weight: 800; padding: 0.25rem 0.85rem; border-radius: 9999px; box-shadow: 0 4px 10px rgba(16, 185, 129, 0.35); display: flex; align-items: center; gap: 0.35rem; letter-spacing: 0.3px;">
                        <span>${t("find_best_match_badge")}</span>
                      </div>
                    `
                    : ""
                }

                <div>
                  <!-- TOP CORRIDOR & MATCH BADGE / FUEL PRICE -->
                  <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem; flex-wrap: wrap; gap: 0.5rem;">
                    <div style="display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap;">
                      <span class="badge" style="background: rgba(16, 185, 129, 0.12); color: #10b981; font-weight: 800; font-size: 0.8rem; padding: 0.3rem 0.65rem; border-radius: 6px;">
                        ${r.corridor}
                      </span>

                      ${
                        currentMode === "smart" && matchScore !== null
                          ? `
                            <span class="badge" style="background: ${badgeBg}18; color: ${badgeBg}; font-weight: 800; font-size: 0.78rem; padding: 0.28rem 0.65rem; border-radius: 6px; border: 1px solid ${badgeBg}33; display: inline-flex; align-items: center; gap: 0.3rem;">
                              <span>⚡</span> <span>${matchScore}% Match • ${matchLevel}</span>
                            </span>
                          `
                          : ""
                      }

                      ${
                        currentMode === "smart" && detourKm !== null
                          ? `
                            <span class="badge" style="background: ${detourKm <= 1.0 ? "rgba(16, 185, 129, 0.12)" : "rgba(59, 130, 246, 0.12)"}; color: ${detourKm <= 1.0 ? "#10b981" : "#3b82f6"}; font-weight: 700; font-size: 0.76rem; padding: 0.25rem 0.55rem; border-radius: 6px;">
                              🚗 ${detourKm <= 0.2 ? t("find_direct_route_pill") : `+${detourKm.toFixed(1)} km detour (${detourMins || 2}m)`}
                            </span>
                          `
                          : ""
                      }

                      ${
                        isFull
                          ? `<span class="badge" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; font-weight: 700; font-size: 0.75rem; padding: 0.25rem 0.5rem; border-radius: 6px;">Seat Booked</span>`
                          : `<span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 0.75rem; padding: 0.25rem 0.5rem; border-radius: 6px;">${r.available_seats} Seat Available</span>`
                      }
                    </div>

                    <div style="text-align: right;">
                      <div style="font-size: 1.35rem; font-weight: 800; color: #10b981; line-height: 1;">
                        ৳${r.contribution_bdt}
                      </div>
                      <div style="font-size: 0.72rem; color: var(--text-light); margin-top: 0.15rem;">${t("dash_fuel_share")}</div>
                    </div>
                  </div>

                  <!-- ROUTE: ORIGIN -> DESTINATION -->
                  <div style="margin-bottom: 1rem; background: var(--bg-subtle, #f8fafc); padding: 0.85rem 1rem; border-radius: 0.65rem; border: 1px solid var(--border-subtle);">
                    <div style="display: flex; align-items: center; gap: 0.65rem; margin-bottom: 0.5rem;">
                      <span style="font-size: 0.85rem; color: #10b981;">🟢</span>
                      <div style="min-width: 0; flex: 1;">
                        <span style="font-size: 0.72rem; color: var(--text-light); display: block; line-height: 1;">${t("details_pickup_origin")}</span>
                        <strong style="font-size: 0.95rem; color: var(--text-main); line-height: 1.3;">${r.origin}</strong>
                      </div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 0.65rem;">
                      <span style="font-size: 0.85rem; color: #ef4444;">🔴</span>
                      <div style="min-width: 0; flex: 1;">
                        <span style="font-size: 0.72rem; color: var(--text-light); display: block; line-height: 1;">${t("details_dropoff_dest")}</span>
                        <strong style="font-size: 0.95rem; color: var(--text-main); line-height: 1.3;">${r.destination}</strong>
                      </div>
                    </div>
                  </div>

                  <!-- TRIP SPECIFICATIONS -->
                  <div style="display: flex; flex-direction: column; gap: 0.35rem; font-size: 0.84rem; margin-bottom: 1rem;">
                    <div style="display: flex; justify-content: space-between;">
                      <span style="color: var(--text-light);">📅 ${t("find_card_date_time")}:</span>
                      <strong style="color: var(--text-main);">${depDate.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })} • ${depDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                      <span style="color: var(--text-light);">🏍️ ${t("find_card_motorcycle")}:</span>
                      <strong style="color: var(--text-main);">${r.motorcycle ? `${r.motorcycle.brand} ${r.motorcycle.model} (${r.motorcycle.license_plate})` : "Verified Motorcycle"}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                      <span style="color: var(--text-light);">🪖 ${t("find_card_helmet")}:</span>
                      <strong style="color: ${r.helmet_provided ? "#10b981" : "var(--text-light)"};">
                        ${r.helmet_provided ? `✓ ${t("find_helmet_provided")}` : t("find_bring_helmet")}
                      </strong>
                    </div>
                  </div>

                  <!-- SMART MATCH REASONS EXPLANATION (PHASE 6) -->
                  ${
                    currentMode === "smart" && r.match_reasons && r.match_reasons.length > 0
                      ? `
                        <div style="margin-bottom: 1rem; padding: 0.75rem 0.85rem; border-radius: 8px; background: rgba(16, 185, 129, 0.05); border: 1px dashed rgba(16, 185, 129, 0.25);">
                          <div style="font-size: 0.76rem; font-weight: 800; color: #10b981; margin-bottom: 0.35rem; display: flex; align-items: center; gap: 0.35rem;">
                            <span>💡</span> <span>${t("find_why_match_title")}</span>
                          </div>
                          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.78rem; color: var(--text-main);">
                            ${r.match_reasons.map(reason => `
                              <li style="display: flex; align-items: flex-start; gap: 0.35rem; line-height: 1.35;">
                                <span style="color: #10b981; font-weight: 800;">✓</span>
                                <span>${reason}</span>
                              </li>
                            `).join("")}
                          </ul>
                        </div>
                      `
                      : ""
                  }

                  <!-- RIDER PROFILE SUMMARY WITH BLOCK ACTION -->
                  <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; margin-bottom: 1.25rem; padding-top: 0.75rem; border-top: 1px dashed var(--border-subtle);">
                    <div style="display: flex; align-items: center; gap: 0.75rem; min-width: 0; flex: 1;">
                      <div style="width: 40px; height: 40px; border-radius: 50%; overflow: hidden; background: linear-gradient(135deg, #059669, #0d9488); color: #fff; font-weight: 800; display: flex; align-items: center; justify-content: center; font-size: 1rem; flex-shrink: 0;">
                        ${r.rider?.profile_photo ? `<img src="${r.rider.profile_photo}" style="width: 100%; height: 100%; object-fit: cover;">` : (r.rider?.full_name ? r.rider.full_name.charAt(0).toUpperCase() : "R")}
                      </div>
                      <div style="min-width: 0; flex: 1;">
                        <div style="font-weight: 700; font-size: 0.9rem; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: flex; align-items: center; gap: 0.35rem;">
                          <span>${r.rider?.full_name || "Verified Student Rider"}</span>
                          <span title="BRTA Vetted & Enrolled Student" style="font-size: 0.8rem; color: #10b981;">🛡️</span>
                        </div>
                        <div style="font-size: 0.75rem; color: var(--text-light);">
                          ⭐ ${r.rider?.rating_avg ? r.rider.rating_avg.toFixed(1) : "5.0"} (${r.rider?.rating_count || 0}) • ${r.rider?.department || "Campus Student"}
                        </div>
                      </div>
                    </div>

                    ${
                      !isOwnRide && currentUser
                        ? `
                          <button class="block-commuter-btn" data-rider-id="${r.rider_id}" data-rider-name="${r.rider?.full_name || 'Rider'}" style="background: none; border: 1px solid var(--border-subtle); border-radius: 6px; padding: 0.3rem 0.55rem; color: var(--text-light); font-size: 0.74rem; cursor: pointer; transition: all 0.2s;" title="${t("find_block_user_btn")}">
                            🚫 Block
                          </button>
                        `
                        : ""
                    }
                  </div>
                </div>

                <!-- CARD ACTIONS: VIEW DETAILS & DIRECT QUICK REQUEST -->
                <div style="display: flex; gap: 0.65rem; align-items: center;">
                  <a href="#/rides/${r.id}" class="btn btn-outline" style="flex: 1; text-align: center; padding: 0.65rem 0.75rem; font-weight: 700; font-size: 0.86rem; border-radius: 0.5rem; text-decoration: none;">
                    ${t("find_btn_view_details")}
                  </a>

                  ${
                    isOwnRide
                      ? `<span style="font-size: 0.8rem; color: #10b981; font-weight: 700; padding: 0.65rem 0.85rem; background: rgba(16, 185, 129, 0.1); border-radius: 0.5rem; text-align: center; flex: 1;">Your Offer</span>`
                      : isFull
                      ? `<button class="btn btn-disabled" disabled style="flex: 1; padding: 0.65rem 0.75rem; font-weight: 700; font-size: 0.86rem; border-radius: 0.5rem;">Booked</button>`
                      : `
                        <button class="btn btn-primary open-quick-req-btn" data-ride-id="${r.id}" data-corridor="${r.corridor}" data-rider="${r.rider?.full_name || 'Rider'}" data-cost="${r.contribution_bdt}" data-time="${depDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}" style="flex: 1; padding: 0.65rem 0.75rem; font-weight: 700; font-size: 0.86rem; border-radius: 0.5rem; background: linear-gradient(135deg, #10b981, #0f766e); border: none; cursor: pointer;">
                          ${t("find_btn_quick_request")} &rarr;
                        </button>
                      `
                  }
                </div>

              </div>
            `;
          }).join("")}
        </div>
      `;

      // Wireup Block Commuter Action Buttons
      const blockBtns = document.querySelectorAll(".block-commuter-btn");
      blockBtns.forEach((bBtn) => {
        bBtn.addEventListener("click", async () => {
          const riderId = bBtn.getAttribute("data-rider-id");
          const riderName = bBtn.getAttribute("data-rider-name");
          if (!riderId) return;

          const confirmed = confirm(`${t("find_block_user_confirm")}\n\nRider: ${riderName}`);
          if (!confirmed) return;

          try {
            const bRes = await fetchWithAuth(`/api/v1/users/blocks/${riderId}`, {
              method: "POST",
              body: JSON.stringify({ reason: "User excluded from Smart Matching" }),
            });
            if (bRes.ok) {
              showGlobalAlert(t("find_block_user_success"));
              fetchRides();
            } else {
              const errData = await bRes.json();
              alert(errData.detail || "Failed to block user.");
            }
          } catch (err) {
            alert("Network error blocking user.");
          }
        });
      });

      // Quick Request Modal Wireup
      const modal = document.getElementById("quick-request-modal");
      const quickBtns = document.querySelectorAll(".open-quick-req-btn");
      const modalInfo = document.getElementById("quick-modal-ride-info");
      const modalRideId = document.getElementById("quick-modal-ride-id");
      const modalAlert = document.getElementById("quick-modal-alert");
      const quickForm = document.getElementById("quick-request-form");

      quickBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          if (!isAuthenticated()) {
            window.location.hash = "#/login";
            return;
          }

          const rideId = btn.getAttribute("data-ride-id");
          const corridor = btn.getAttribute("data-corridor");
          const rider = btn.getAttribute("data-rider");
          const cost = btn.getAttribute("data-cost");
          const time = btn.getAttribute("data-time");

          if (modalRideId) modalRideId.value = rideId;
          if (modalInfo) {
            modalInfo.innerHTML = `
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.25rem;">
                <strong style="color: var(--text-main);">${corridor}</strong>
                <span style="font-weight: 800; color: #10b981;">৳${cost}</span>
              </div>
              <div style="color: var(--text-light); font-size: 0.78rem;">
                Rider: ${rider} • Departure: ${time}
              </div>
            `;
          }
          if (modalAlert) modalAlert.style.display = "none";
          if (quickForm) quickForm.reset();
          if (modal) modal.style.display = "flex";
        });
      });
    } catch (err) {
      feed.innerHTML = `<p style="color: #ef4444; text-align: center; padding: 2rem;">${t("find_failed_load")}</p>`;
    }
  };

  // Quick Modal close handlers
  const modal = document.getElementById("quick-request-modal");
  const closeBtn = document.getElementById("quick-modal-close");
  const cancelBtn = document.getElementById("quick-modal-cancel");
  const quickForm = document.getElementById("quick-request-form");
  const modalAlert = document.getElementById("quick-modal-alert");

  const closeModal = () => {
    if (modal) modal.style.display = "none";
    if (quickForm) quickForm.reset();
  };
  closeBtn?.addEventListener("click", closeModal);
  cancelBtn?.addEventListener("click", closeModal);

  quickForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const rideId = document.getElementById("quick-modal-ride-id")?.value;
    const pickup = document.getElementById("quick-pickup-spot")?.value.trim();
    const note = document.getElementById("quick-note")?.value.trim();
    const submitBtn = document.getElementById("quick-modal-submit");

    if (!rideId || !pickup) return;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Submitting...";
    }

    try {
      const res = await fetchWithAuth(`/api/v1/rides/${rideId}/request`, {
        method: "POST",
        body: JSON.stringify({
          pickup_point: pickup,
          note: note || null,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        if (modalAlert) {
          modalAlert.style.display = "block";
          modalAlert.style.background = "rgba(16, 185, 129, 0.12)";
          modalAlert.style.color = "#10b981";
          modalAlert.textContent = t("details_request_sent_success");
        }
        setTimeout(() => {
          closeModal();
          showGlobalAlert(t("details_request_sent_success"));
          window.location.hash = "#/my-rides";
        }, 1200);
      } else {
        if (modalAlert) {
          modalAlert.style.display = "block";
          modalAlert.style.background = "rgba(239, 68, 68, 0.12)";
          modalAlert.style.color = "#ef4444";
          modalAlert.textContent = data.detail || t("details_request_failed");
        }
      }
    } catch (err) {
      if (modalAlert) {
        modalAlert.style.display = "block";
        modalAlert.style.background = "rgba(239, 68, 68, 0.12)";
        modalAlert.style.color = "#ef4444";
        modalAlert.textContent = t("details_request_failed");
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = `${t("details_btn_confirm_request")} →`;
      }
    }
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    fetchRides();
  });

  document.getElementById("find-sort-by")?.addEventListener("change", () => {
    fetchRides();
  });

  document.getElementById("find-min-score")?.addEventListener("change", () => {
    fetchRides();
  });

  resetBtn?.addEventListener("click", () => {
    form?.reset();
    if (costVal) costVal.textContent = "৳150";
    fetchRides();
  });

  fetchRides();
}
