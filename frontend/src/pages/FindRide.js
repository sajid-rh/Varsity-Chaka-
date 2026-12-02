import { getUser, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";
import { modernConfirm } from "../utils/modalDialog.js";
import { showToast } from "../utils/toast.js";
import { initModernCalendarPicker } from "../components/common/ModernCalendarPicker.js";
import { BASE_FARE_BDT, calculateDistanceFareBreakdown } from "../utils/fare.js";
import {
  renderRideMapComponent,
  initRideMap,
  destroyRideMap,
  prefillRideMapLocations,
} from "../components/rideMap.js";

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
        grid-template-columns: minmax(140px, 1.05fr) minmax(120px, 0.85fr) minmax(150px, 1.05fr) auto;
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
      #find-origin,
      #find-dest {
        font-size: 12.5px;
        padding-right: 14px;
      }
      #find-origin::placeholder,
      #find-dest::placeholder {
        font-size: 12px;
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
      @media (max-width: 1100px) {
        .ride-search-row-1 {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
        .ride-search-row-2 {
          grid-template-columns: 1fr 1fr;
        }
        .ride-search-row-2 > div:nth-child(3) {
          grid-column: span 1;
        }
        .ride-search-row-2 > div:nth-child(4) {
          grid-column: span 2;
        }
        .ride-search-submit-btn {
          width: 100%;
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
      .find-ride-split-layout {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: 20px;
        align-items: stretch;
        margin-bottom: 2rem;
      }
      .find-ride-split-layout .ride-search-card {
        margin-bottom: 0;
        height: 100%;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
      }
      .find-ride-split-layout #find-filters-form {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
      }
      .find-ride-split-layout .ride-search-divider {
        margin: 18px 0;
      }
      .find-ride-split-layout .ride-search-row-1 {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .find-ride-split-layout .ride-search-row-2 {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .find-ride-split-layout .ride-search-row-2 > div:last-child {
        grid-column: 1 / -1;
        justify-self: start;
      }
      .find-ride-map-pane {
        min-width: 0;
        display: flex;
        flex-direction: column;
      }
      .find-ride-map-pane .ride-map-card {
        margin-top: 0 !important;
        margin-bottom: 0 !important;
        flex: 1;
        height: 100%;
        box-sizing: border-box;
      }
      .find-ride-map-pane .ride-map-viewport-container {
        flex: 1;
        min-height: 290px;
      }
      @media (max-width: 1024px) {
        .find-ride-split-layout {
          grid-template-columns: 1fr;
        }
      }
    </style>

    <div class="find-ride-page" style="padding: 2rem 0 5rem;">
      <div class="container" style="max-width: 1260px; margin: 0 auto; padding: 0 1rem;">
        
        <div class="find-ride-split-layout">
        <!-- REDESIGNED MINIMALIST RIDE SEARCH FILTER CARD -->
        <div class="ride-search-card">
          <form id="find-filters-form">
            <input type="hidden" id="find-origin" />
            <input type="hidden" id="find-dest" />

            <!-- First Row – Calculated Fare & Schedule -->
            <div class="ride-search-row-1">
              
              <!-- Fare Display (Driven by Map Pickup & Drop-off) -->
              <div class="ride-filter-field" style="grid-column: 1 / -1;">
                <label class="ride-filter-label" style="font-weight: 800;">
                  <strong>Fare</strong>
                </label>
                <div id="find-calculated-fare-slot">
                  <div style="border: 1px solid var(--border-subtle); border-radius: 12px; padding: 13px 15px; background: var(--bg-card); box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04); color: var(--text-muted); font-size: 13px; display: flex; align-items: center; gap: 11px;">
                    <span style="width: 32px; height: 32px; border-radius: 9px; background: rgba(56, 182, 255, 0.12); color: #0284c7; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                    </span>
                    <span>Select Pickup and Drop-off on the map to view fare.</span>
                  </div>
                </div>
              </div>

              <!-- 3. Modern Departure Schedule (Date & Preferred Time) -->
              <div class="ride-filter-field" style="grid-column: span 2;">
                <div id="find-schedule-picker-container" style="position: relative;">
                  <input
                    type="date"
                    id="find-date"
                    class="ride-filter-control"
                    min="${todayStr}"
                    style="position: absolute; opacity: 0; pointer-events: none;"
                  />
                  <input
                    type="time"
                    id="find-time"
                    class="ride-filter-control"
                    style="position: absolute; opacity: 0; pointer-events: none;"
                  />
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
                    <option value="" selected>All (0)</option>
                    <option value="50">Fair (50)</option>
                    <option value="68">Good (68)</option>
                    <option value="82">Excellent (82)</option>
                  </select>
                  <div class="ride-filter-icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                  </div>
                </div>
              </div>

              <!-- 3. Fuel Fare-Sharing Contribution (BDT) -->
              <div class="ride-filter-field">
                <label for="find-offered-fare" class="ride-filter-label">
                  Fuel Fare-Sharing Contribution (BDT)
                </label>
                <div class="ride-filter-input-wrap">
                  <input
                    type="number"
                    id="find-offered-fare"
                    class="ride-filter-control"
                    min="50"
                    step="1"
                    value="50"
                    placeholder="50"
                    style="padding-right: 12px; font-weight: 700;"
                  />
                </div>
                <div id="find-offered-fare-hint" style="font-size: 11px; color: var(--text-muted); margin-top: 5px; font-weight: 500; line-height: 1.35;">
                  Base minimum: ৳50 (you can only raise this fare)
                </div>
              </div>

              <!-- 4. Search Rides Button -->
              <div>
                <button type="submit" id="find-search-btn" class="ride-search-submit-btn">
                  Search Rides
                </button>
              </div>

            </div>
          </form>
        </div>

        <!-- CAMPUS RIDE-HAILING NAVIGATOR MAP BESIDE FIND A RIDE -->
        <div class="find-ride-map-pane">
          ${renderRideMapComponent()}
        </div>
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
    <div id="quick-request-modal" style="display: none; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.48); backdrop-filter: blur(4px); z-index: 1000; align-items: center; justify-content: center; padding: 16px;">
      <div class="card" style="width: 100%; max-width: 440px; padding: 24px; border-radius: 16px; border: 1px solid var(--border-subtle); box-shadow: 0 20px 44px rgba(15, 23, 42, 0.18); background: var(--bg-card); position: relative;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
          <h2 style="font-size: 18px; font-weight: 700; color: var(--text-main); margin: 0; line-height: 1.25;">
            Request Seat
          </h2>
          <button type="button" id="quick-modal-close" aria-label="Close" style="width: 30px; height: 30px; border-radius: 8px; background: var(--bg-subtle); border: 1px solid var(--border-subtle); font-size: 18px; cursor: pointer; color: var(--text-muted); line-height: 1; display: inline-flex; align-items: center; justify-content: center;">&times;</button>
        </div>

        <div id="quick-modal-ride-info" style="background: var(--bg-subtle); padding: 12px 14px; border-radius: 12px; margin-bottom: 16px; border: 1px solid var(--border-subtle); font-size: 13px;">
          <!-- Dynamically inserted ride summary -->
        </div>

        <div id="quick-modal-alert" style="display: none; padding: 10px 12px; border-radius: 10px; margin-bottom: 14px; font-size: 13px;"></div>

        <form id="quick-request-form">
          <input type="hidden" id="quick-modal-ride-id">
          
          <div style="margin-bottom: 14px;">
            <label for="quick-pickup-spot" class="form-label" style="font-size: 13px; font-weight: 600; color: var(--text-main); margin-bottom: 6px; display: block;">
              Pickup Location *
            </label>
            <input type="text" id="quick-pickup-spot" class="form-input" placeholder="Enter pickup spot" required style="width: 100%; height: 42px; border-radius: 10px; padding: 0 12px; font-size: 13.5px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); box-sizing: border-box;">
          </div>

          <div style="margin-bottom: 14px;">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px;">
              <label for="quick-offered-fare" class="form-label" style="font-size: 13px; font-weight: 600; color: var(--text-main); margin: 0;">
                Fare Offer (BDT) *
              </label>
              <span id="quick-offered-fare-hint" style="color: var(--text-muted); font-size: 11.5px; font-weight: 600; font-variant-numeric: tabular-nums;">Min ৳50</span>
            </div>
            <input type="number" id="quick-offered-fare" class="form-input" min="50" step="1" required style="width: 100%; height: 42px; border-radius: 10px; padding: 0 12px; font-size: 14px; font-weight: 700; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-variant-numeric: tabular-nums; box-sizing: border-box;">
          </div>

          <div style="margin-bottom: 18px;">
            <label for="quick-note" class="form-label" style="font-size: 13px; font-weight: 600; color: var(--text-main); margin-bottom: 6px; display: block;">
              Note (optional)
            </label>
            <textarea id="quick-note" class="form-input" rows="2" placeholder="Pickup note for the rider" style="width: 100%; border-radius: 10px; padding: 10px 12px; font-size: 13.5px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); resize: vertical; box-sizing: border-box;"></textarea>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 10px;">
            <button type="button" id="quick-modal-cancel" class="btn btn-outline" style="height: 40px; padding: 0 16px; font-size: 13px; font-weight: 600; border-radius: 10px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main);">
              ${t("btn_cancel")}
            </button>
            <button type="submit" id="quick-modal-submit" class="btn btn-primary" style="height: 40px; padding: 0 18px; font-size: 13px; font-weight: 600; border-radius: 10px; background: #0284c7; border: none; color: #ffffff;">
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

  // Prepopulate origin/destination from URL hash
  const hash = window.location.hash;
  const queryStr = hash.includes("?") ? hash.split("?")[1] : "";
  const urlParams = new URLSearchParams(queryStr);
  const urlOrigin = urlParams.get("origin") || "";
  const urlDest = urlParams.get("dest") || urlParams.get("destination") || "";
  if (urlOrigin) {
    const originInp = document.getElementById("find-origin");
    if (originInp) originInp.value = urlOrigin;
  }
  if (urlDest) {
    const destInp = document.getElementById("find-dest");
    if (destInp) destInp.value = urlDest;
  }

  // Initialize Campus Ride-Hailing Navigator Map beside Find a Ride
  destroyRideMap();
  initRideMap("#ride-mapbox-canvas");
  if (urlOrigin || urlDest) {
    prefillRideMapLocations(urlOrigin, urlDest);
  }

  // Distance-based Calculated Fare + Passenger Fuel Fare-Sharing Contribution Enforcement
  const calcSlot = document.getElementById("find-calculated-fare-slot");
  const offeredFareInput = document.getElementById("find-offered-fare");
  const offeredFareHint = document.getElementById("find-offered-fare-hint");
  let currentSuggestedFare = BASE_FARE_BDT;
  let fareDebounceTimer = null;
  let lastSyncedRouteKey = "";

  const setSuggestedFareFloor = (suggested, origin = "", destination = "", breakdown = null) => {
    const floored = Math.max(BASE_FARE_BDT, Number(suggested) || BASE_FARE_BDT);
    currentSuggestedFare = floored;

    if (offeredFareInput) {
      offeredFareInput.min = String(floored);
      offeredFareInput.value = String(floored);
    }
    if (offeredFareHint) {
      offeredFareHint.textContent = breakdown
        ? `Suggested: ৳${floored} — you can only raise this amount (min ৳${floored})`
        : `Base minimum: ৳${floored} (you can only raise this fare)`;
      offeredFareHint.style.color = breakdown ? "#0284c7" : "var(--text-muted)";
    }

    if (calcSlot) {
      if (!breakdown || !origin || !destination) {
        calcSlot.innerHTML = `
          <div style="border: 1px solid var(--border-subtle); border-radius: 12px; padding: 13px 15px; background: var(--bg-card); box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04); color: var(--text-muted); font-size: 13px; display: flex; align-items: center; gap: 11px;">
            <span style="width: 32px; height: 32px; border-radius: 9px; background: rgba(56, 182, 255, 0.12); color: #0284c7; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            </span>
            <span>Select Pickup and Drop-off on the map to view fare.</span>
          </div>
        `;
      } else {
        calcSlot.innerHTML = `
          <div style="border: 1px solid var(--border-subtle); border-radius: 12px; padding: 12px 15px; background: var(--bg-card); box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04); display: flex; justify-content: space-between; align-items: center; gap: 14px;">
            <div style="min-width: 0; flex: 1; display: flex; align-items: center; gap: 11px;">
              <span style="width: 34px; height: 34px; border-radius: 10px; background: rgba(56, 182, 255, 0.12); color: #0284c7; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              </span>
              <div style="min-width: 0; flex: 1;">
                <div style="display: flex; align-items: flex-start; gap: 7px; font-size: 13px; font-weight: 600; color: var(--text-main); line-height: 1.35; word-break: break-word;">
                  <span style="width: 7px; height: 7px; border-radius: 50%; background: #10b981; margin-top: 5px; flex-shrink: 0;"></span>
                  <span>${origin}</span>
                </div>
                <div style="display: flex; align-items: flex-start; gap: 7px; font-size: 13px; font-weight: 600; color: var(--text-main); line-height: 1.35; margin-top: 3px; word-break: break-word;">
                  <span style="width: 7px; height: 7px; border-radius: 50%; background: #ef4444; margin-top: 5px; flex-shrink: 0;"></span>
                  <span>${destination}</span>
                </div>
                <div style="font-size: 12px; color: var(--text-muted); margin-top: 5px;">
                  ${breakdown.distanceKm} km • ~${breakdown.etaMinutes} mins
                </div>
              </div>
            </div>
            <div style="flex-shrink: 0; background: var(--bg-subtle, #f8fafc); border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 10px; padding: 7px 14px; text-align: center;">
              <div style="font-size: 20px; font-weight: 800; color: var(--text-main, #0f172a); line-height: 1.1; font-variant-numeric: tabular-nums;">৳${floored}</div>
            </div>
          </div>
        `;
      }
    }
  };

  const clampOfferedFareToSuggested = (notifyIfClamped = false) => {
    if (!offeredFareInput) return;
    const raw = offeredFareInput.value.trim();
    const parsed = parseInt(raw, 10);
    if (!Number.isFinite(parsed) || parsed < currentSuggestedFare) {
      offeredFareInput.value = String(currentSuggestedFare);
      if (notifyIfClamped && raw !== "") {
        showToast(`Fare cannot go below suggested fare (৳${currentSuggestedFare}). You can only raise it.`, "info");
      }
    }
  };

  if (offeredFareInput) {
    offeredFareInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        const cur = parseInt(offeredFareInput.value, 10);
        if (!Number.isFinite(cur) || cur <= currentSuggestedFare) {
          e.preventDefault();
        }
      }
    });
    offeredFareInput.addEventListener("input", () => {
      const val = parseInt(offeredFareInput.value, 10);
      if (offeredFareInput.value !== "" && (!Number.isFinite(val) || val < currentSuggestedFare)) {
        offeredFareInput.setCustomValidity(`Minimum suggested fare is ৳${currentSuggestedFare}`);
        offeredFareInput.style.borderColor = "#ef4444";
      } else {
        offeredFareInput.setCustomValidity("");
        offeredFareInput.style.borderColor = "";
      }
    });
    offeredFareInput.addEventListener("change", () => {
      offeredFareInput.setCustomValidity("");
      offeredFareInput.style.borderColor = "";
      clampOfferedFareToSuggested(true);
    });
    offeredFareInput.addEventListener("blur", () => {
      offeredFareInput.setCustomValidity("");
      offeredFareInput.style.borderColor = "";
      clampOfferedFareToSuggested(true);
    });
  }

  const updateFindFareFromRoute = async (detail = {}) => {
    const origin = (detail.origin ?? document.getElementById("find-origin")?.value ?? "").trim();
    const destination = (detail.destination ?? document.getElementById("find-dest")?.value ?? "").trim();

    const findOriginEl = document.getElementById("find-origin");
    const findDestEl = document.getElementById("find-dest");
    if (findOriginEl) findOriginEl.value = origin;
    if (findDestEl) findDestEl.value = destination;

    if (!origin || !destination || origin.length < 2 || destination.length < 2) {
      setSuggestedFareFloor(BASE_FARE_BDT, origin, destination, null);
    } else if (detail.distanceKm != null) {
      const breakdown = calculateDistanceFareBreakdown(detail.distanceKm, detail.durationMins);
      setSuggestedFareFloor(breakdown.suggestedFare, origin, destination, breakdown);
    } else {
      try {
        const res = await fetchWithAuth(
          `/api/v1/rides/estimate-cost?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`
        );
        if (res.ok) {
          const est = await res.json();
          const suggested = Math.max(BASE_FARE_BDT, Number(est.suggested_contribution_bdt) || BASE_FARE_BDT);
          setSuggestedFareFloor(suggested, origin, destination, {
            distanceKm: est.distance_km ?? 0,
            etaMinutes: est.eta_minutes ?? 15,
            suggestedFare: suggested,
          });
        }
      } catch (e) {
        // ignore network hiccup
      }
    }

    const nextKey = `${origin}|${destination}`;
    if (nextKey !== lastSyncedRouteKey) {
      lastSyncedRouteKey = nextKey;
      fetchRides();
    }
  };

  if (window.__vcFindRouteListener) {
    window.removeEventListener("varsitychaka:route-updated", window.__vcFindRouteListener);
  }
  window.__vcFindRouteListener = (e) => {
    if (!document.getElementById("find-filters-form")) return;
    const detail = e?.detail || {};
    clearTimeout(fareDebounceTimer);
    if (detail.distanceKm != null || !detail.origin || !detail.destination) {
      updateFindFareFromRoute(detail);
    } else {
      fareDebounceTimer = setTimeout(() => updateFindFareFromRoute(detail), 350);
    }
  };
  window.addEventListener("varsitychaka:route-updated", window.__vcFindRouteListener);

  const todayStr = new Date().toISOString().split("T")[0];
  initModernCalendarPicker({
    containerId: "find-schedule-picker-container",
    dateInputId: "find-date",
    timeInputId: "find-time",
    theme: "passenger",
    label: "Departure Schedule",
    minDate: todayStr,
    onSelect: () => {
      fetchRides();
    },
  });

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

  async function fetchRides() {
    if (!feed) return;
    feed.innerHTML = `
      <div style="text-align: center; padding: 3rem; color: var(--text-light);">
        <div class="spinner" style="margin: 0 auto 1rem;"></div>
        <p>${t("find_searching_rides")}</p>
      </div>
    `;

    const origin = document.getElementById("find-origin")?.value.trim() || "";
    const destination = document.getElementById("find-dest")?.value.trim() || "";
    const dateVal = document.getElementById("find-date")?.value || "";
    const timeVal = document.getElementById("find-time")?.value || "";
    const sortBy = document.getElementById("find-sort-by")?.value || "match_score";
    const minScore = document.getElementById("find-min-score")?.value || "";

    const params = new URLSearchParams();
    if (origin) {
      params.append(currentMode === "smart" ? "pickup" : "origin", origin);
    }
    if (destination) params.append("destination", destination);
    if (dateVal) params.append("preferred_date", dateVal);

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
          <div class="card" style="max-width: 420px; margin: 1.5rem auto; padding: 1.5rem 1.35rem; text-align: center; border-radius: 14px; background: var(--bg-card); border: 1px solid var(--border-subtle); box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);">
            <h3 style="font-size: 1.05rem; font-weight: 700; color: var(--text-main); margin: 0 0 0.35rem;">
              ${t("find_no_rides_title")}
            </h3>
            <p style="color: var(--text-light); margin: 0 auto 1rem; line-height: 1.45; font-size: 0.84rem;">
              There are currently no active rides matching your search. Check back soon or try clearing your filters.
            </p>
            <div style="display: flex; justify-content: center;">
              <button id="find-empty-reset" class="btn btn-outline" style="padding: 0.45rem 1.1rem; font-size: 0.82rem; font-weight: 600; border-radius: 8px; border-color: #55B4F0; color: #0284c7;">
                ${t("find_clear_filters")}
              </button>
            </div>
          </div>
        `;
        document.getElementById("find-empty-reset")?.addEventListener("click", () => {
          form?.reset();
          if (offeredFareInput) {
            offeredFareInput.min = String(currentSuggestedFare);
            offeredFareInput.value = String(currentSuggestedFare);
          }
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
                      <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #55B4F0; flex-shrink: 0;"></span>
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

          const confirmed = await modernConfirm(`${t("find_block_user_confirm")}\n\nRider: ${riderName}`, "Block Rider");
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
              <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 4px;">
                <strong style="color: var(--text-main); line-height: 1.35;">${corridor}</strong>
                <span style="font-weight: 700; color: var(--text-main, #0f172a); background: var(--bg-subtle, #f8fafc); border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 8px; padding: 3px 9px; font-variant-numeric: tabular-nums; flex-shrink: 0;">৳${cost}</span>
              </div>
              <div style="color: var(--text-muted); font-size: 12px;">
                Rider: ${rider} • Departure: ${time}
              </div>
            `;
          }
          if (modalAlert) modalAlert.style.display = "none";
          if (quickForm) quickForm.reset();
          const offerInput = document.getElementById("quick-offered-fare");
          const offerHint = document.getElementById("quick-offered-fare-hint");
          const searchOfferRaw = document.getElementById("find-offered-fare")?.value;
          const minCost = Math.max(currentSuggestedFare, parseInt(cost, 10) || BASE_FARE_BDT, BASE_FARE_BDT);
          const searchOffer = searchOfferRaw ? parseInt(searchOfferRaw, 10) : 0;
          if (offerInput) {
            offerInput.min = String(minCost);
            offerInput.value = String(searchOffer >= minCost ? searchOffer : minCost);
            offerInput.onchange = () => {
              const v = parseInt(offerInput.value, 10);
              if (!Number.isFinite(v) || v < minCost) {
                offerInput.value = String(minCost);
              }
            };
          }
          if (offerHint) {
            offerHint.textContent = `Min ৳${minCost}`;
          }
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
    const offerInput = document.getElementById("quick-offered-fare");
    const minReqFare = Math.max(BASE_FARE_BDT, parseInt(offerInput?.min || "50", 10) || BASE_FARE_BDT);
    const offeredRaw = offerInput?.value;
    let offeredFare = offeredRaw ? parseInt(offeredRaw, 10) : minReqFare;
    if (!Number.isFinite(offeredFare) || offeredFare < minReqFare) {
      offeredFare = minReqFare;
      if (offerInput) offerInput.value = String(minReqFare);
    }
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
          ...(offeredFare ? { offered_fare_bdt: offeredFare } : {}),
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
    clampOfferedFareToSuggested(true);
    fetchRides();
  });

  document.getElementById("find-sort-by")?.addEventListener("change", () => {
    fetchRides();
  });

  document.getElementById("find-min-score")?.addEventListener("change", () => {
    fetchRides();
  });

  fetchRides();
}
