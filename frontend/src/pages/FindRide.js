import { getUser, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";
import { showToast } from "../utils/toast.js";

/**
 * Phase 6: Authoritative Smart Matching System & Advanced Ride Search
 * Displays dynamic Match Score (0-100), Road-Network Detour,
 * Departure Time Compatibility, Verified Rider Badges, and Natural Match Reasons.
 */
export function renderFindRidePage() {
  const todayStr = new Date().toISOString().split("T")[0];

  return `
    <style>
      .ride-search-card {
        background: var(--bg-card);
        border-radius: 20px;
        border: 1px solid #eef2f6;
        box-shadow: 0 10px 30px -5px rgba(0, 0, 0, 0.04), 0 4px 12px -2px rgba(0, 0, 0, 0.02);
        padding: 32px 34px 28px 34px;
        margin-bottom: 2rem;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      }
      .ride-search-row-1 {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 16px;
        align-items: flex-start;
      }
      .ride-search-divider {
        height: 1px;
        background: #f1f5f9;
        margin: 26px 0 24px 0;
        width: 100%;
      }
      .ride-search-row-2 {
        display: grid;
        grid-template-columns: minmax(170px, 1.15fr) minmax(140px, 0.95fr) minmax(200px, 1.45fr) auto auto;
        gap: 16px;
        align-items: flex-end;
      }
      .ride-filter-field {
        display: flex;
        flex-direction: column;
      }
      .ride-filter-label {
        display: block;
        font-size: 13px;
        font-weight: 600;
        color: var(--text-main);
        margin-bottom: 8px;
        letter-spacing: -0.01em;
      }
      .ride-filter-input-wrap {
        position: relative;
        width: 100%;
      }
      .ride-filter-control {
        width: 100%;
        height: 46px;
        padding: 0 36px 0 14px;
        background: var(--bg-card);
        border: 1px solid var(--border-subtle);
        border-radius: 10px;
        font-size: 14px;
        font-weight: 500;
        color: var(--text-main);
        outline: none;
        transition: border-color 0.18s ease, box-shadow 0.18s ease;
        box-sizing: border-box;
        font-family: inherit;
      }
      .ride-filter-control::placeholder {
        color: #94a3b8;
        font-weight: 400;
      }
      .ride-filter-control:hover {
        border-color: #cbd5e1;
      }
      .ride-filter-control:focus {
        border-color: #55B4F0;
        box-shadow: 0 0 0 3px rgba(85, 180, 240, 0.18);
      }
      select.ride-filter-control {
        appearance: none;
        -webkit-appearance: none;
        cursor: pointer;
      }
      /* Eliminate browser default datalist black triangle to keep only one modern dropdown arrow */
      input[list].ride-filter-control::-webkit-calendar-picker-indicator,
      input[list].ride-filter-control::-webkit-list-button {
        display: none !important;
        opacity: 0 !important;
        -webkit-appearance: none !important;
      }
      .ride-filter-icon {
        position: absolute;
        right: 13px;
        top: 50%;
        transform: translateY(-50%);
        pointer-events: none;
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--text-muted);
        transition: color 0.15s ease, transform 0.15s ease;
      }
      .ride-filter-input-wrap.has-datalist .ride-filter-icon {
        pointer-events: auto;
        cursor: pointer;
      }
      .ride-filter-input-wrap.has-datalist .ride-filter-icon:hover {
        color: #0f172a;
        transform: translateY(-50%) scale(1.15);
      }
      input[type="date"].ride-filter-control,
      input[type="time"].ride-filter-control {
        padding-right: 36px;
      }
      input[type="date"].ride-filter-control::-webkit-calendar-picker-indicator,
      input[type="time"].ride-filter-control::-webkit-calendar-picker-indicator {
        opacity: 0;
        position: absolute;
        right: 0;
        top: 0;
        width: 100%;
        height: 100%;
        cursor: pointer;
      }
      .ride-filter-range {
        -webkit-appearance: none;
        appearance: none;
        width: 100%;
        height: 6px;
        border-radius: 999px;
        outline: none;
        cursor: pointer;
        background: linear-gradient(to right, #55B4F0 0%, #55B4F0 31.8%, #e2e8f0 31.8%, #e2e8f0 100%);
        border: none;
        margin: 0;
        padding: 0;
      }
      .ride-filter-range::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: var(--bg-card);
        border: 2px solid #55B4F0;
        box-shadow: 0 2px 6px rgba(85, 180, 240, 0.4);
        cursor: pointer;
        transition: transform 0.15s ease;
      }
      .ride-filter-range::-webkit-slider-thumb:hover {
        transform: scale(1.15);
      }
      .ride-filter-range::-moz-range-thumb {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: var(--bg-card);
        border: 2px solid #55B4F0;
        box-shadow: 0 2px 6px rgba(85, 180, 240, 0.4);
        cursor: pointer;
      }
      .ride-search-submit-btn {
        height: 46px;
        padding: 0 28px;
        background: #55B4F0;
        color: #ffffff;
        font-size: 14px;
        font-weight: 600;
        border-radius: 10px;
        border: none;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 14px rgba(85, 180, 240, 0.35);
        transition: all 0.2s ease;
        white-space: nowrap;
        font-family: inherit;
      }
      .ride-search-submit-btn:hover {
        background: #41a4e2;
        box-shadow: 0 6px 18px rgba(85, 180, 240, 0.45);
        transform: translateY(-1px);
      }
      .ride-search-submit-btn:active {
        transform: translateY(0);
      }
      .ride-search-reset-btn {
        width: 46px;
        height: 46px;
        min-width: 46px;
        border-radius: 10px;
        border: 1.5px solid #55B4F0;
        background: var(--bg-card);
        color: #55B4F0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.2s ease;
        padding: 0;
      }
      .ride-search-reset-btn:hover {
        background: rgba(85, 180, 240, 0.08);
        border-color: #41a4e2;
        color: #41a4e2;
      }
      @media (max-width: 1100px) {
        .ride-search-row-1 {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
        .ride-search-row-2 {
          grid-template-columns: 1fr 1fr;
        }
        .ride-search-row-2 > div:nth-child(3) {
          grid-column: span 2;
        }
      }
      @media (max-width: 640px) {
        .ride-search-card {
          padding: 20px 18px;
          border-radius: 16px;
        }
        .ride-search-row-1 {
          grid-template-columns: 1fr;
        }
        .ride-search-row-2 {
          grid-template-columns: 1fr;
        }
        .ride-search-row-2 > div:nth-child(3) {
          grid-column: span 1;
        }
        .ride-search-submit-btn {
          width: 100%;
        }
      }
    </style>

    <div class="find-ride-page" style="padding: 2rem 0 5rem;">
      <div class="container" style="max-width: 1180px; margin: 0 auto; padding: 0 1rem;">
        
        <!-- REDESIGNED MINIMALIST RIDE SEARCH FILTER CARD -->
        <div class="ride-search-card">
          <form id="find-filters-form">
            
            <!-- First Row – Main Search Filters (5 horizontal fields) -->
            <div class="ride-search-row-1">
              
              <!-- 1. Pickup Location -->
              <div class="ride-filter-field">
                <label for="find-origin" class="ride-filter-label">
                  Pickup Location
                </label>
                <div class="ride-filter-input-wrap has-datalist">
                  <input
                    type="text"
                    id="find-origin"
                    class="ride-filter-control"
                    placeholder="Gazipur"
                    list="popular-pickups"
                    autocomplete="off"
                  />
                  <datalist id="popular-pickups">
                    <option value="Gazipur"></option>
                    <option value="Mirpur 10"></option>
                    <option value="Dhanmondi 27"></option>
                    <option value="Uttara Sector 7"></option>
                    <option value="Mohakhali"></option>
                    <option value="Savar Thana Stand"></option>
                  </datalist>
                  <div class="ride-filter-icon" title="Choose popular pickup location">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                  </div>
                </div>
              </div>

              <!-- 2. Destination Campus -->
              <div class="ride-filter-field">
                <label for="find-dest" class="ride-filter-label">
                  Destination Campus
                </label>
                <div class="ride-filter-input-wrap has-datalist">
                  <input
                    type="text"
                    id="find-dest"
                    class="ride-filter-control"
                    placeholder="DIU Smart City, Ashulia"
                    list="popular-destinations"
                    autocomplete="off"
                  />
                  <datalist id="popular-destinations">
                    <option value="DIU Smart City, Ashulia"></option>
                    <option value="DIU Knowledge Tower"></option>
                    <option value="DSC Gate 1"></option>
                    <option value="BRACU Merul Badda"></option>
                    <option value="NSU Bashundhara"></option>
                    <option value="DU TSC"></option>
                  </datalist>
                  <div class="ride-filter-icon" title="Choose destination campus">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                  </div>
                </div>
              </div>

              <!-- 3. Filter Corridor -->
              <div class="ride-filter-field">
                <label for="find-corridor" class="ride-filter-label">
                  Filter Corridor
                </label>
                <div class="ride-filter-input-wrap">
                  <select id="find-corridor" class="ride-filter-control">
                    <option value="">All Corridors</option>
                    <option value="Gazipur" selected>Gazipur ⇄ Ashulia</option>
                    <option value="Mirpur">Mirpur ⇄ Ashulia</option>
                    <option value="Dhanmondi">Dhanmondi ⇄ Ashulia</option>
                    <option value="Uttara">Uttara ⇄ Ashulia</option>
                    <option value="Mohakhali">Mohakhali ⇄ Ashulia / Merul Badda</option>
                    <option value="Savar">Savar / Baipayl ⇄ Ashulia</option>
                    <option value="Bashundhara">Bashundhara ⇄ Campus</option>
                    <option value="Farmgate">Farmgate ⇄ DU TSC</option>
                  </select>
                  <div class="ride-filter-icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                  </div>
                </div>
              </div>

              <!-- 4. Departure Date -->
              <div class="ride-filter-field">
                <label for="find-date" class="ride-filter-label">
                  Departure Date
                </label>
                <div class="ride-filter-input-wrap">
                  <input
                    type="date"
                    id="find-date"
                    class="ride-filter-control"
                    min="${todayStr}"
                  />
                  <div class="ride-filter-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                  </div>
                </div>
              </div>

              <!-- 5. Preferred Time -->
              <div class="ride-filter-field">
                <label for="find-time" class="ride-filter-label">
                  Preferred Time
                </label>
                <div class="ride-filter-input-wrap">
                  <input
                    type="time"
                    id="find-time"
                    class="ride-filter-control"
                  />
                  <div class="ride-filter-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                  </div>
                </div>
              </div>

            </div>

            <!-- Subtle Horizontal Divider -->
            <div class="ride-search-divider"></div>

            <!-- Second Row – Additional Filters -->
            <div class="ride-search-row-2">
              
              <!-- 1. Sort By -->
              <div class="ride-filter-field">
                <label for="find-sort-by" class="ride-filter-label">
                  Sort By
                </label>
                <div class="ride-filter-input-wrap">
                  <select id="find-sort-by" class="ride-filter-control">
                    <option value="match_score" selected>Highest Match Score</option>
                    <option value="detour">Lowest Detour Distance</option>
                    <option value="departure_time">Earliest Departure</option>
                    <option value="cost">Lowest Fuel Share</option>
                  </select>
                  <div class="ride-filter-icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                  </div>
                </div>
              </div>

              <!-- 2. Min Score -->
              <div class="ride-filter-field">
                <label for="find-min-score" class="ride-filter-label">
                  Min Score
                </label>
                <div class="ride-filter-input-wrap">
                  <select id="find-min-score" class="ride-filter-control">
                    <option value="" selected>All (0%+)</option>
                    <option value="50">Fair (50%+)</option>
                    <option value="68">Good (68%+)</option>
                    <option value="82">Excellent (82%+)</option>
                  </select>
                  <div class="ride-filter-icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                  </div>
                </div>
              </div>

              <!-- 3. Max Fuel Share Slider -->
              <div class="ride-filter-field">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                  <label for="find-max-cost" class="ride-filter-label" style="margin: 0;">
                    Max Fuel Share
                  </label>
                  <span id="max-cost-val" style="font-size: 13px; font-weight: 700; color: #55B4F0;">৳100</span>
                </div>
                <div style="height: 46px; display: flex; align-items: center;">
                  <input
                    type="range"
                    id="find-max-cost"
                    min="30"
                    max="250"
                    step="10"
                    value="100"
                    class="ride-filter-range"
                  />
                </div>
              </div>

              <!-- 4. Search Rides Button -->
              <div>
                <button type="submit" id="find-search-btn" class="ride-search-submit-btn">
                  Search Rides
                </button>
              </div>

              <!-- 5. Reset Button -->
              <div>
                <button type="button" id="find-reset-btn" class="ride-search-reset-btn" title="Reset Filters">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
              </div>

            </div>
          </form>
        </div>

        <!-- MODE SWITCHER TABS: SMART MATCH VS ALL RIDES -->
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.5rem;">
          <div style="display: inline-flex; background: var(--bg-card); padding: 0.3rem; border-radius: 12px; border: 1px solid #eef2f6; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);">
            <button id="mode-smart-btn" class="mode-toggle-btn active" style="padding: 0.55rem 1.35rem; font-size: 0.88rem; font-weight: 700; border: none; border-radius: 9px; cursor: pointer; transition: all 0.2s; background: #55B4F0; color: #ffffff; box-shadow: 0 2px 8px rgba(85, 180, 240, 0.35);">
              ${t("find_mode_smart")}
            </button>
            <button id="mode-all-btn" class="mode-toggle-btn" style="padding: 0.55rem 1.35rem; font-size: 0.88rem; font-weight: 600; border: none; border-radius: 9px; cursor: pointer; transition: all 0.2s; background: transparent; color: var(--text-muted);">
              ${t("find_mode_all")}
            </button>
          </div>

          <div id="results-count-badge" style="font-size: 0.88rem; color: var(--text-muted); font-weight: 500;">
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
              ${t("details_lbl_pickup_spot")} *
            </label>
            <input type="text" id="quick-pickup-spot" class="form-input" placeholder="${t("details_placeholder_pickup")}" required style="width: 100%; border-radius: 0.5rem; padding: 0.65rem 0.85rem; font-size: 0.88rem;">
            <span style="color: var(--text-light); font-size: 0.75rem; margin-top: 0.25rem; display: block;">${t("find_quick_modal_pickup_hint")}</span>
          </div>

          <div style="margin-bottom: 1.5rem;">
            <label class="form-label" style="font-size: 0.85rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem; display: block;">
              ${t("details_lbl_note_to_rider")}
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

  const updateSliderTrack = () => {
    if (!costSlider) return;
    const min = parseFloat(costSlider.min) || 30;
    const max = parseFloat(costSlider.max) || 250;
    const val = parseFloat(costSlider.value) || 100;
    const pct = ((val - min) / (max - min)) * 100;
    costSlider.style.background = `linear-gradient(to right, #55B4F0 0%, #55B4F0 ${pct}%, #e2e8f0 ${pct}%, #e2e8f0 100%)`;
  };

  // Connect datalist dropdown chevron icons to open the suggestions picker on click
  const setupDatalistPicker = (inputId) => {
    const input = document.getElementById(inputId);
    if (!input) return;
    const wrap = input.closest(".ride-filter-input-wrap");
    const icon = wrap ? wrap.querySelector(".ride-filter-icon") : null;

    const triggerPicker = () => {
      input.focus();
      if (typeof input.showPicker === "function") {
        try {
          input.showPicker();
        } catch (err) {}
      }
    };

    if (icon) {
      icon.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        triggerPicker();
      });
    }

    input.addEventListener("click", () => {
      triggerPicker();
    });
  };

  setupDatalistPicker("find-origin");
  setupDatalistPicker("find-dest");

  if (costSlider && costVal) {
    updateSliderTrack();
    costSlider.addEventListener("input", () => {
      costVal.textContent = `৳${costSlider.value}`;
      updateSliderTrack();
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
  if (urlParams.has("origin")) {
    const originInp = document.getElementById("find-origin");
    if (originInp) originInp.value = urlParams.get("origin");
  }
  if (urlParams.has("dest") || urlParams.has("destination")) {
    const destInp = document.getElementById("find-dest");
    if (destInp) destInp.value = urlParams.get("dest") || urlParams.get("destination");
  }
  if (urlParams.has("date")) {
    const dateInp = document.getElementById("find-date");
    if (dateInp) dateInp.value = urlParams.get("date");
  }

  const currentUser = getUser();

  const setMode = (mode) => {
    currentMode = mode;
    if (mode === "smart") {
      modeSmartBtn.classList.add("active");
      modeSmartBtn.style.background = "#55B4F0";
      modeSmartBtn.style.color = "#ffffff";
      modeSmartBtn.style.boxShadow = "0 2px 8px rgba(85, 180, 240, 0.35)";

      modeAllBtn.classList.remove("active");
      modeAllBtn.style.background = "transparent";
      modeAllBtn.style.color = "#64748b";
      modeAllBtn.style.boxShadow = "none";
    } else {
      modeAllBtn.classList.add("active");
      modeAllBtn.style.background = "#55B4F0";
      modeAllBtn.style.color = "#ffffff";
      modeAllBtn.style.boxShadow = "0 2px 8px rgba(85, 180, 240, 0.35)";

      modeSmartBtn.classList.remove("active");
      modeSmartBtn.style.background = "transparent";
      modeSmartBtn.style.color = "#64748b";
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
            
            <h3 style="font-size: 1.3rem; font-weight: 800; color: var(--text-main); margin-bottom: 0.5rem;">
              ${t("find_no_rides_title")}
            </h3>
            <p style="color: var(--text-light); max-width: 480px; margin: 0 auto 1.5rem; line-height: 1.5; font-size: 0.92rem;">
              There are currently no active rides matching your search. Check back soon or try clearing your filters.
            </p>
            <div style="display: flex; justify-content: center; gap: 1rem; flex-wrap: wrap;">
              <button id="find-empty-reset" class="btn btn-outline" style="padding: 0.65rem 1.5rem; font-weight: 700; border-color: #55B4F0; color: #0284c7;">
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
              <div class="card ride-card ${isBest ? "best-match-card" : ""}" style="padding: 20px; border: 1px solid ${isBest ? "#16A36A" : "#E2EAF2"}; border-radius: 12px; background: var(--bg-card); display: flex; flex-direction: column; justify-content: space-between; box-shadow: ${isBest ? "0 4px 14px rgba(22, 163, 106, 0.08)" : "0 1px 3px rgba(0, 0, 0, 0.02)"}; position: relative; transition: transform 0.2s, box-shadow 0.2s;">
                
                ${
                  isBest
                    ? `
                      <div style="position: absolute; top: -10px; right: 16px; background: #16A36A; color: #FFFFFF; font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 6px; box-shadow: 0 2px 6px rgba(22, 163, 106, 0.25); display: flex; align-items: center; gap: 4px; letter-spacing: 0.3px;">
                        <span>${t("find_best_match_badge")}</span>
                      </div>
                    `
                    : ""
                }

                <div>
                  <!-- TOP CORRIDOR & MATCH BADGE / FUEL PRICE -->
                  <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; flex-wrap: wrap; gap: 0.5rem;">
                    <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                      <span class="meta-tag" style="font-size: 11px; font-weight: 600;">
                        ${r.corridor}
                      </span>

                      ${
                        currentMode === "smart" && matchScore !== null
                          ? `
                            <span style="font-size: 11px; font-weight: 600; color: #0284c7; border: 1px solid rgba(2, 132, 199, 0.25); border-radius: 4px; padding: 2px 6px;">
                              ${matchScore}% Match • ${matchLevel}
                            </span>
                          `
                          : ""
                      }

                      ${
                        currentMode === "smart" && detourKm !== null
                          ? `
                            <span style="font-size: 11px; font-weight: 500; color: var(--text-muted); display: inline-flex; align-items: center; gap: 3px;">
                              ${detourKm <= 0.2 ? t("find_direct_route_pill") : `+${detourKm.toFixed(1)} km detour`}
                            </span>
                          `
                          : ""
                      }

                      ${
                        isFull
                          ? `<span style="display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 600; color: #DC2626;"><span style="width: 5px; height: 5px; border-radius: 50%; background: #DC2626;"></span>Seat Booked</span>`
                          : `<span style="display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 600; color: #16A34A;"><span style="width: 5px; height: 5px; border-radius: 50%; background: #16A34A;"></span>${r.available_seats} Seat Available</span>`
                      }
                    </div>

                    <div style="text-align: right;">
                      <div style="font-size: 20px; font-weight: 700; color: #16A36A; line-height: 1;">
                        ৳${r.contribution_bdt}
                      </div>
                      <div style="font-size: 11px; color: #94A3B8; margin-top: 2px;">${t("dash_fuel_share")}</div>
                    </div>
                  </div>

                  <!-- ROUTE: ORIGIN -> DESTINATION -->
                  <div style="margin-bottom: 12px; background: var(--bg-subtle); padding: 12px 14px; border-radius: 8px; border: 1px solid var(--border-subtle);">
                    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                      <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #16A36A; flex-shrink: 0;"></span>
                      <div style="min-width: 0; flex: 1;">
                        <span style="font-size: 11px; color: var(--text-muted); display: block; line-height: 1;">${t("details_pickup_origin")}</span>
                        <strong style="font-size: 13px; font-weight: 600; color: var(--text-main); line-height: 1.3;">${r.origin}</strong>
                      </div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #EF4444; flex-shrink: 0;"></span>
                      <div style="min-width: 0; flex: 1;">
                        <span style="font-size: 11px; color: var(--text-muted); display: block; line-height: 1;">${t("details_dropoff_dest")}</span>
                        <strong style="font-size: 13px; font-weight: 600; color: var(--text-main); line-height: 1.3;">${r.destination}</strong>
                      </div>
                    </div>
                  </div>

                  <!-- TRIP SPECIFICATIONS -->
                  <div style="display: flex; flex-direction: column; gap: 5px; font-size: 13px; margin-bottom: 12px;">
                    <div style="display: flex; justify-content: space-between;">
                      <span style="color: var(--text-muted);">${t("find_card_date_time")}:</span>
                      <strong style="color: var(--text-main); font-weight: 600;">${depDate.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })} • ${depDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                      <span style="color: var(--text-muted);">${t("find_card_motorcycle")}:</span>
                      <strong style="color: var(--text-main); font-weight: 600;">${r.motorcycle ? `${r.motorcycle.brand} ${r.motorcycle.model} (${r.motorcycle.license_plate})` : "Verified Motorcycle"}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                      <span style="color: var(--text-muted);">${t("find_card_helmet")}:</span>
                      <strong style="color: ${r.helmet_provided ? "#16A36A" : "#64748B"}; font-weight: 600;">
                        ${r.helmet_provided ? `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="vertical-align: -1px; margin-right: 3px;"><polyline points="20 6 9 17 4 12"/></svg>${t("find_helmet_provided")}` : t("find_bring_helmet")}
                      </strong>
                    </div>
                  </div>

                  <!-- SMART MATCH REASONS EXPLANATION (PHASE 6) -->
                  ${
                    currentMode === "smart" && r.match_reasons && r.match_reasons.length > 0
                      ? `
                        <div style="margin-bottom: 12px; padding: 10px 12px; border-radius: 8px; background: rgba(22, 163, 106, 0.05); border: 1px dashed rgba(22, 163, 106, 0.25);">
                          <div style="font-size: 11px; font-weight: 600; color: #16A36A; margin-bottom: 4px; display: flex; align-items: center; gap: 4px;">
                             <span>${t("find_why_match_title")}</span>
                          </div>
                          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 3px; font-size: 12px; color: var(--text-main);">
                            ${r.match_reasons.map(reason => `
                              <li style="display: flex; align-items: flex-start; gap: 5px; line-height: 1.35;">
                                <span style="color: #16A36A; display: inline-flex; margin-top: 2px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="vertical-align: -1px; margin-right: 3px;"><polyline points="20 6 9 17 4 12"/></svg></span>
                                <span>${reason}</span>
                              </li>
                            `).join("")}
                          </ul>
                        </div>
                      `
                      : ""
                  }

                  <!-- RIDER PROFILE SUMMARY WITH BLOCK ACTION -->
                  <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; padding-top: 10px; border-top: 1px solid var(--border-subtle);">
                    <div style="display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1;">
                      <div style="width: 36px; height: 36px; border-radius: 50%; overflow: hidden; background: #55B4F0; color: #FFFFFF; font-weight: 700; display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0;">
                        ${r.rider?.profile_photo ? `<img src="${r.rider.profile_photo}" style="width: 100%; height: 100%; object-fit: cover;">` : (r.rider?.full_name ? r.rider.full_name.charAt(0).toUpperCase() : "R")}
                      </div>
                      <div style="min-width: 0; flex: 1;">
                        <div style="font-weight: 600; font-size: 13px; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: flex; align-items: center; gap: 4px;">
                          <span>${r.rider?.full_name || "Verified Student Rider"}</span>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#16A36A" stroke-width="2.5" title="BRTA Vetted & Enrolled Student"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                        </div>
                        <div style="font-size: 12px; color: var(--text-muted); display: flex; align-items: center; gap: 3px;">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                          ${r.rider?.rating_avg ? r.rider.rating_avg.toFixed(1) : "5.0"} (${r.rider?.rating_count || 0}) • ${r.rider?.department || "Campus Student"}
                        </div>
                      </div>
                    </div>

                    ${
                      !isOwnRide && currentUser
                        ? `
                          <button class="block-commuter-btn" data-rider-id="${r.rider_id}" data-rider-name="${r.rider?.full_name || 'Rider'}" style="background: none; border: 1px solid var(--border-subtle); border-radius: 6px; padding: 4px 8px; color: var(--text-muted); font-size: 11px; font-weight: 500; cursor: pointer; transition: all 0.2s;" title="${t("find_block_user_btn")}">
                            Block
                          </button>
                        `
                        : ""
                    }
                  </div>
                </div>

                <!-- CARD ACTIONS: VIEW DETAILS & DIRECT QUICK REQUEST -->
                <div style="display: flex; gap: 8px; align-items: center;">
                  <a href="#/rides/${r.id}" style="flex: 1; text-align: center; padding: 8px 12px; font-weight: 600; font-size: 13px; border-radius: 8px; text-decoration: none; background: var(--bg-card); color: var(--text-main); border: 1px solid var(--border-subtle); transition: background 0.15s ease;" onmouseover="this.style.background='#F8FAFC'" onmouseout="this.style.background='#FFFFFF'">
                    ${t("find_btn_view_details")}
                  </a>

                  ${
                    isOwnRide
                      ? `<span style="font-size: 12px; color: #16A36A; font-weight: 600; padding: 8px 12px; background: rgba(22, 163, 106, 0.1); border-radius: 8px; text-align: center; flex: 1;">Your Offer</span>`
                      : isFull
                      ? `<button class="btn btn-disabled" disabled style="flex: 1; padding: 8px 12px; font-weight: 600; font-size: 13px; border-radius: 8px; background: #F1F5F9; color: #94A3B8; border: none;">Booked</button>`
                      : `
                        <button class="open-quick-req-btn" data-ride-id="${r.id}" data-corridor="${r.corridor}" data-rider="${r.rider?.full_name || 'Rider'}" data-cost="${r.contribution_bdt}" data-time="${depDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}" style="flex: 1; padding: 8px 12px; font-weight: 600; font-size: 13px; border-radius: 8px; background: #55B4F0; color: #FFFFFF; border: none; cursor: pointer; transition: background 0.15s ease;" onmouseover="this.style.background='#339FE5'" onmouseout="this.style.background='#55B4F0'">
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
              showToast(t("find_block_user_success") || "User blocked successfully.", "success");
              showGlobalAlert(t("find_block_user_success"));
              fetchRides();
            } else {
              const errData = await bRes.json();
              showToast(errData.detail || "Failed to block user.", "error");
            }
          } catch (err) {
            showToast("Network error blocking user.", "error");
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
    if (costSlider) {
      costSlider.value = 100;
      updateSliderTrack();
    }
    if (costVal) costVal.textContent = "৳100";
    fetchRides();
  });

  fetchRides();
}
