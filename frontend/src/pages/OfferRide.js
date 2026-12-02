import { getUser, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";
import { initModernCalendarPicker } from "../components/common/ModernCalendarPicker.js";
import { BASE_FARE_BDT, calculateDistanceFareBreakdown } from "../utils/fare.js";
import {
  renderRideMapComponent,
  initRideMap,
  destroyRideMap,
} from "../components/rideMap.js";
import {
  renderActiveTripsPage,
  initActiveTripsEvents,
} from "./rider/RiderDispatch.js";

/**
 * Phase 5: Offer a Ride (Strict 1:1 Motorcycle University Corridor Commuting)
 * Verified Rider Exclusive - Functional with motorcycle selection and route validation.
 */
export function renderOfferRidePage() {
  const user = getUser();
  if (!isAuthenticated()) {
    return `
      <section class="section text-center" style="padding: 5rem 1rem;">
        <div class="container" style="max-width: 500px;">
          <h2>${t("auth_required_title")}</h2>
          <p style="margin: 1rem 0 1.5rem;">${t("auth_required_desc")}</p>
          <a href="#/login" class="btn btn-primary">${t("nav_login")}</a>
        </div>
      </section>
    `;
  }

  // Gate check: Verified Rider requirement
  const isVerifiedRider = Boolean(user && user.is_rider && user.rider_verification_status === "approved");
  if (!isVerifiedRider) {
    return `
      <div class="offer-ride-page" style="padding: 2rem 0 4rem;">
        <div class="container" style="max-width: 800px; margin: 0 auto; padding: 0 1rem;">
          <div class="card" style="padding: 3rem 2rem; border-radius: 1rem; text-align: center; background: var(--bg-card); box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05); border-top: 5px solid #f59e0b;">
            <div style="width: 4rem; height: 4rem; border-radius: 50%; background: rgba(245, 158, 11, 0.15); color: #f59e0b; display: flex; align-items: center; justify-content: center; font-size: 2rem; margin: 0 auto 1.5rem;">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
            </div>
            <h2 style="font-size: 1.6rem; font-weight: 800; color: var(--text-main); margin-bottom: 0.75rem;">
              ${t("offer_not_verified_title")}
            </h2>
            <p style="color: var(--text-light); font-size: 0.95rem; line-height: 1.6; max-width: 540px; margin: 0 auto 2rem;">
              ${t("offer_not_verified_desc")}
            </p>
            <div style="display: flex; justify-content: center; gap: 1rem; flex-wrap: wrap;">
              <a href="#/become-a-rider" class="btn btn-primary" style="padding: 0.75rem 1.75rem; font-weight: 700;">
                ${t("offer_btn_become_rider")}
              </a>
              <a href="#/dashboard" class="btn btn-outline" style="padding: 0.75rem 1.5rem; font-weight: 700;">
                ${t("btn_back_dashboard") || "Return to Dashboard"}
              </a>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // Pre-fill tomorrow morning at 8:30 AM
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowDateStr = tomorrow.toISOString().split("T")[0];
  const todayDateStr = new Date().toISOString().split("T")[0];

  return `
    <style>
      .offer-ride-page {
        padding: 0.75rem 0 3.5rem;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      }
      .offer-ride-container {
        max-width: 1260px;
        margin: 0 auto;
        padding: 0 1rem;
        display: flex;
        flex-direction: column;
        gap: 1.25rem;
      }
      .offer-split-layout {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: 20px;
        align-items: stretch;
      }
      .offer-split-layout .offer-main-card {
        height: 100%;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
      }
      .offer-split-layout #offer-ride-form {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 20px;
      }
      .offer-map-pane {
        min-width: 0;
        display: flex;
        flex-direction: column;
      }
      .offer-map-pane .ride-map-card {
        margin-top: 0 !important;
        margin-bottom: 0 !important;
        flex: 1;
        height: 100%;
        box-sizing: border-box;
      }
      .offer-map-pane .ride-map-viewport-container {
        flex: 1;
        min-height: 360px;
      }
      @media (max-width: 1024px) {
        .offer-split-layout {
          grid-template-columns: 1fr;
        }
      }
      .offer-hero-card {
        background: var(--bg-card);
        border: 1px solid var(--border-subtle);
        border-radius: 18px;
        padding: 24px 28px;
        box-shadow: 0 4px 16px -2px rgba(0, 0, 0, 0.04);
      }
      .offer-hero-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px;
        margin-bottom: 12px;
      }
      .offer-hero-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 11px;
        font-weight: 700;
        color: #f97316;
        background: rgba(249, 115, 22, 0.12);
        border: 1px solid rgba(249, 115, 22, 0.25);
        padding: 3px 10px;
        border-radius: 6px;
        letter-spacing: 0.05em;
        text-transform: uppercase;
      }
      .offer-hero-status-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 11.5px;
        font-weight: 600;
        color: #10b981;
        background: rgba(16, 185, 129, 0.1);
        border: 1px solid rgba(16, 185, 129, 0.22);
        padding: 3px 10px;
        border-radius: 9999px;
      }
      .status-pulse-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #10b981;
        box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
      }
      .offer-hero-title {
        font-size: 24px;
        font-weight: 750;
        color: var(--text-main);
        margin: 0 0 6px 0;
        letter-spacing: -0.02em;
      }
      .offer-hero-subtitle {
        font-size: 13.5px;
        color: var(--text-muted);
        margin: 0;
        line-height: 1.5;
        max-width: 680px;
      }
      .offer-main-card {
        background: var(--bg-card);
        border: 1px solid var(--border-subtle);
        border-radius: 20px;
        padding: 28px 32px;
        box-shadow: 0 10px 30px -5px rgba(0, 0, 0, 0.04);
      }
      .offer-section-block {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .offer-section-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 2px;
      }
      .offer-section-icon {
        width: 32px;
        height: 32px;
        border-radius: 9px;
        background: rgba(249, 115, 22, 0.12);
        color: #f97316;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .offer-section-title {
        font-size: 15px;
        font-weight: 700;
        color: var(--text-main);
        letter-spacing: -0.01em;
      }
      .offer-section-desc {
        font-size: 12px;
        color: var(--text-muted);
        margin-top: 1px;
      }
      .offer-form-divider {
        height: 1px;
        background: var(--border-subtle);
        margin: 24px 0;
        opacity: 0.6;
      }
      .offer-field-group {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .offer-label {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 13px;
        font-weight: 600;
        color: var(--text-main);
        letter-spacing: -0.01em;
      }
      .offer-required-star {
        color: #ef4444;
        font-weight: 700;
      }
      .offer-control-wrap {
        position: relative;
        width: 100%;
      }
      .offer-input,
      .offer-select,
      .offer-textarea {
        width: 100%;
        box-sizing: border-box;
        font-family: inherit;
        font-size: 14px;
        font-weight: 500;
        color: var(--text-main);
        background: var(--bg-card);
        border: 1px solid var(--border-subtle);
        border-radius: 10px;
        padding: 0 14px;
        height: 46px;
        outline: none;
        transition: border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease;
      }
      .offer-input::placeholder,
      .offer-textarea::placeholder {
        color: #94a3b8;
        font-weight: 400;
      }
      .offer-input:hover,
      .offer-select:hover,
      .offer-textarea:hover {
        border-color: #cbd5e1;
      }
      .offer-input:focus,
      .offer-select:focus,
      .offer-textarea:focus {
        border-color: #f97316;
        box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.18);
      }
      .offer-select {
        cursor: pointer;
        padding-right: 28px;
      }
      .offer-input-wrap {
        position: relative;
        width: 100%;
      }
      .offer-input-wrap .offer-input {
        padding-right: 36px;
      }
      .place-dropdown-chevron {
        position: absolute;
        right: 13px;
        top: 50%;
        transform: translateY(-50%);
        cursor: pointer;
        display: flex;
        align-items: center;
        color: var(--text-muted);
        transition: color 0.15s ease, transform 0.15s ease;
      }
      .place-dropdown-chevron:hover {
        color: var(--text-main);
        transform: translateY(-50%) scale(1.1);
      }
      .offer-seats-row {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .offer-seats-input {
        max-width: 110px;
        text-align: center;
        font-weight: 700;
        font-size: 15px;
      }
      .offer-safety-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 8px 14px;
        border-radius: 8px;
        font-size: 12px;
        font-weight: 700;
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
        border: 1px solid rgba(16, 185, 129, 0.2);
      }
      .offer-currency-wrap {
        position: relative;
        width: 100%;
        display: flex;
        align-items: center;
      }
      .offer-currency-symbol {
        position: absolute;
        left: 14px;
        font-weight: 700;
        font-size: 16px;
        color: #f97316;
        pointer-events: none;
        user-select: none;
      }
      .offer-currency-input {
        padding-left: 32px !important;
        font-weight: 700;
        font-size: 15px;
      }
      .offer-safety-card {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 12px 14px;
        border-radius: 10px;
        background: var(--bg-card);
        border: 1.5px solid var(--border-subtle);
        cursor: pointer;
        transition: all 0.18s ease;
        user-select: none;
        min-height: 46px;
        box-sizing: border-box;
      }
      .offer-safety-card:hover {
        border-color: #f97316;
        background: rgba(249, 115, 22, 0.03);
      }
      .offer-safety-card input[type="checkbox"] {
        width: 18px;
        height: 18px;
        accent-color: #f97316;
        cursor: pointer;
        margin-top: 2px;
      }
      .offer-safety-card-title {
        font-size: 13.5px;
        font-weight: 700;
        color: var(--text-main);
      }
      .offer-safety-card-desc {
        font-size: 11.5px;
        color: var(--text-muted);
        margin-top: 2px;
        line-height: 1.35;
      }
      .offer-textarea {
        height: auto;
        min-height: 78px;
        padding: 10px 14px;
        resize: vertical;
        line-height: 1.45;
      }
      .offer-helper {
        font-size: 12px;
        color: var(--text-muted);
        line-height: 1.35;
      }
      .offer-footer-actions {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        padding-top: 24px;
        border-top: 1px solid var(--border-subtle);
        margin-top: 12px;
      }
      .offer-cancel-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 10px 20px;
        height: 44px;
        box-sizing: border-box;
        border-radius: 10px;
        font-size: 13.5px;
        font-weight: 600;
        color: var(--text-main);
        background: transparent;
        border: 1px solid var(--border-subtle);
        text-decoration: none;
        transition: all 0.16s ease;
      }
      .offer-cancel-btn:hover {
        background: var(--bg-subtle, rgba(255, 255, 255, 0.05));
        border-color: #cbd5e1;
      }
      .offer-submit-btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 0 28px;
        height: 44px;
        border-radius: 10px;
        font-size: 14px;
        font-weight: 600;
        color: #ffffff;
        background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
        border: none;
        cursor: pointer;
        box-shadow: 0 4px 14px rgba(249, 115, 22, 0.32);
        transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
      }
      .offer-submit-btn:hover {
        box-shadow: 0 6px 20px rgba(249, 115, 22, 0.42);
        transform: translateY(-1px);
      }
      .offer-submit-btn:active {
        transform: translateY(0);
      }
      .offer-submit-btn:disabled {
        opacity: 0.65;
        cursor: not-allowed;
        transform: none;
        box-shadow: none;
      }
      @media (max-width: 768px) {
        .offer-main-card {
          padding: 20px 18px;
        }
        .offer-footer-actions {
          flex-direction: column-reverse;
          align-items: stretch;
        }
        .offer-cancel-btn,
        .offer-submit-btn {
          width: 100%;
          justify-content: center;
        }
      }
    </style>

    <div class="offer-ride-page">
      <div class="offer-ride-container">
        
        <!-- Alert Notification Box -->
        <div id="offer-alert" style="display: none; padding: 0.9rem 1.25rem; border-radius: 0.65rem; font-size: 0.88rem; font-weight: 600;"></div>

        <!-- SIDE-BY-SIDE FORM & CAMPUS RIDE NAVIGATOR MAP -->
        <div class="offer-split-layout">
        <!-- MAIN FORM CARD -->
        <div class="offer-main-card">
          <form id="offer-ride-form" style="display: flex; flex-direction: column;">
            
            <!-- SECTION 1: CALCULATED ROUTE FARE -->
            <div class="offer-section-block">
              <input type="hidden" id="offer-motorcycle" value="">
              <input type="hidden" id="offer-origin" value="">
              <input type="hidden" id="offer-destination" value="">

              <div class="offer-field-group">
                <label class="offer-label" style="font-weight: 800;">
                  <strong>Fare</strong>
                </label>
                <div id="offer-calculated-fare-slot">
                  <div style="border: 1px solid var(--border-subtle); border-radius: 12px; padding: 14px 16px; background: var(--bg-card); box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04); color: var(--text-muted); font-size: 13px; display: flex; align-items: center; gap: 12px;">
                    <span style="width: 32px; height: 32px; border-radius: 9px; background: rgba(249, 115, 22, 0.1); color: #ea580c; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                    </span>
                    <span>Select Pickup and Drop-off on the map to view fare.</span>
                  </div>
                </div>
              </div>
            </div>


            <!-- SECTION 2: DEPARTURE SCHEDULE -->
            <div class="offer-section-block">
              <div class="offer-field-group">
                <div id="offer-schedule-picker-container" style="position: relative;">
                  <input type="date" id="offer-date" class="offer-input" min="${todayDateStr}" value="${tomorrowDateStr}" required style="position: absolute; opacity: 0; pointer-events: none;">
                  <input type="time" id="offer-time" class="offer-input" value="08:30" required style="position: absolute; opacity: 0; pointer-events: none;">
                </div>
              </div>
            </div>


            <!-- SECTION 3: FAIR FUEL CONTRIBUTION -->
            <div class="offer-section-block">
              <!-- Fixed 1:1 Safety Policy (1 Passenger Max per Motorcycle) -->
              <input type="hidden" id="offer-seats" value="1">

              <!-- Fuel Fare-Sharing Contribution -->
              <div class="offer-field-group">
                <label class="offer-label" for="offer-cost">
                  <span>${t("offer_lbl_contribution")} (BDT)</span>
                  <span class="offer-required-star">*</span>
                </label>
                <div class="offer-currency-wrap">
                  <span class="offer-currency-symbol">৳</span>
                  <input type="number" id="offer-cost" class="offer-input offer-currency-input" placeholder="50" min="50" value="50" required>
                </div>
              </div>

              <div id="offer-cost-estimate-card"></div>
            </div>


            <!-- SECTION 4: SAFETY COMMITMENT & NOTES -->
            <div class="offer-section-block">
              <div class="offer-grid-two" style="align-items: stretch;">
                <!-- Passenger Helmet Option -->
                <div class="offer-field-group" style="display: flex; flex-direction: column;">
                  <span class="offer-label offer-safety-spacer" aria-hidden="true">&nbsp;</span>
                  <label class="offer-safety-card" for="offer-helmet" style="flex: 1; box-sizing: border-box;">
                    <input type="checkbox" id="offer-helmet" checked>
                    <div style="min-width: 0; flex: 1;">
                      <div class="offer-safety-card-title">
                        ${t("offer_chk_provide_helmet")}
                      </div>
                    </div>
                  </label>
                </div>

                <!-- Rider Notes -->
                <div class="offer-field-group" style="display: flex; flex-direction: column;">
                  <label class="offer-label" for="offer-notes">
                    <span>${t("offer_lbl_notes")}</span>
                  </label>
                  <textarea id="offer-notes" class="offer-textarea" rows="2" style="flex: 1; box-sizing: border-box;" placeholder="${t("offer_placeholder_notes")}"></textarea>
                </div>
              </div>
            </div>

            <!-- FORM FOOTER ACTIONS -->
            <div class="offer-footer-actions">
              <a href="#/dashboard" class="offer-cancel-btn">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" x2="5" y1="12" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                <span>${t("offer_btn_cancel")}</span>
              </a>
              <button type="submit" id="offer-submit-btn" class="offer-submit-btn">
                <span>${t("offer_btn_publish_ride")}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </button>
            </div>

          </form>
        </div>

        <!-- LIVE CAMPUS RIDE-HAILING NAVIGATOR MAP (WITH ETA & DISTANCE) -->
        <div class="offer-map-pane">
          ${renderRideMapComponent()}
        </div>
        </div>

        <!-- ACTIVE TRIPS SECTION -->
        <div style="margin-top: 1.5rem;">
          ${renderActiveTripsPage()}
        </div>

      </div>
    </div>
  `;
}

export function initOfferRideEvents() {
  initActiveTripsEvents();
  const form = document.getElementById("offer-ride-form");
  if (!form) return;

  const todayDateStr = new Date().toISOString().split("T")[0];
  initModernCalendarPicker({
    containerId: "offer-schedule-picker-container",
    dateInputId: "offer-date",
    timeInputId: "offer-time",
    theme: "rider",
    label: t("offer_lbl_departure_time") || "Departure Schedule",
    minDate: todayDateStr,
  });

  const alertBox = document.getElementById("offer-alert");
  const showAlert = (msg, isError = false) => {
    if (!alertBox) return;
    alertBox.style.display = "block";
    alertBox.style.background = isError ? "rgba(239, 68, 68, 0.12)" : "rgba(16, 185, 129, 0.12)";
    alertBox.style.color = isError ? "#ef4444" : "#10b981";
    alertBox.style.border = `1.5px solid ${isError ? "rgba(239, 68, 68, 0.3)" : "rgba(16, 185, 129, 0.3)"}`;
    alertBox.textContent = msg;
    window.scrollTo({ top: 80, behavior: "smooth" });
  };

  // Load user's registered motorcycles (auto-select active bike silently)
  const motoSelect = document.getElementById("offer-motorcycle");
  fetchWithAuth("/api/v1/motorcycles")
    .then((res) => (res.ok ? res.json() : []))
    .then((bikes) => {
      if (!motoSelect) return;
      if (!bikes || bikes.length === 0) {
        motoSelect.value = "";
        return;
      }

      const activeBike = bikes.find((b) => b.is_active) || bikes[0];
      motoSelect.value = String(activeBike.id);
    })
    .catch(() => {});

  // Dynamic Distance-Based Fare & ETA Calculation
  const originInput = document.getElementById("offer-origin");
  const destInput = document.getElementById("offer-destination");
  const costInput = document.getElementById("offer-cost");
  const calculatedSlot = document.getElementById("offer-calculated-fare-slot");
  const estimateCard = document.getElementById("offer-cost-estimate-card");

  const renderWaitingFareSlot = () => {
    if (!calculatedSlot) return;
    calculatedSlot.innerHTML = `
      <div style="border: 1px solid var(--border-subtle); border-radius: 12px; padding: 14px 16px; background: var(--bg-card); box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04); color: var(--text-muted); font-size: 13px; display: flex; align-items: center; gap: 12px;">
        <span style="width: 32px; height: 32px; border-radius: 9px; background: rgba(249, 115, 22, 0.1); color: #ea580c; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
        </span>
        <span>Select Pickup and Drop-off on the map to view fare.</span>
      </div>
    `;
  };

  const applyFareDisplay = (origin, destination, breakdown) => {
    const suggested = Math.max(BASE_FARE_BDT, breakdown.suggestedFare);

    if (costInput) {
      costInput.min = String(BASE_FARE_BDT);
      costInput.removeAttribute("max");
      costInput.value = String(suggested);
    }

    if (calculatedSlot) {
      calculatedSlot.innerHTML = `
        <div style="border: 1px solid var(--border-subtle); border-radius: 12px; padding: 13px 15px; background: var(--bg-card); box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04); display: flex; justify-content: space-between; align-items: center; gap: 14px;">
          <div style="min-width: 0; flex: 1; display: flex; align-items: center; gap: 11px;">
            <span style="width: 34px; height: 34px; border-radius: 10px; background: rgba(249, 115, 22, 0.1); color: #ea580c; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">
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
            <div style="font-size: 20px; font-weight: 800; color: var(--text-main, #0f172a); line-height: 1.1; font-variant-numeric: tabular-nums;">৳${suggested}</div>
          </div>
        </div>
      `;
    }

    const feeBdt = Number(breakdown.platformFee).toFixed(2);
    const riderNet = Number(breakdown.riderEarnings).toFixed(2);
    if (estimateCard) {
      estimateCard.innerHTML = `
        <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; margin-top: 12px; box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04); overflow: hidden;">
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border-bottom: 1px solid var(--border-subtle); flex-wrap: wrap; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              <span style="font-weight: 700; font-size: 13.5px; color: var(--text-main);">Proposed Rate: <strong style="color: #ea580c; font-variant-numeric: tabular-nums;">৳${suggested}</strong></span>
            </div>
          </div>
          <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); background: var(--bg-subtle); border-bottom: 1px solid var(--border-subtle);">
            <div style="padding: 10px 14px; border-right: 1px solid var(--border-subtle);">
              <div style="font-size: 11px; color: var(--text-muted); font-weight: 500;">Rider Earnings (95%)</div>
              <div style="font-size: 13.5px; font-weight: 700; color: #16a34a; font-variant-numeric: tabular-nums; margin-top: 2px;">৳${riderNet}</div>
            </div>
            <div style="padding: 10px 14px;">
              <div style="font-size: 11px; color: var(--text-muted); font-weight: 500;">System Fee (5%)</div>
              <div style="font-size: 13.5px; font-weight: 600; color: var(--text-main); font-variant-numeric: tabular-nums; margin-top: 2px;">৳${feeBdt}</div>
            </div>
          </div>
          <div style="padding: 10px 16px; font-size: 12px; color: var(--text-muted); display: flex; align-items: center; gap: 6px; font-weight: 500;">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2.2" style="flex-shrink: 0;"><polyline points="20 6 9 17 4 12"/></svg>
            <span>Passenger saves <strong style="color: #0284c7;">~৳${breakdown.studentSavings}</strong> compared to commercial ride-hailing (~৳${breakdown.commercialAlt}).</span>
          </div>
        </div>
      `;
    }
  };

  let debounceTimer = null;
  const updateFareEstimate = async (routeDetail = null) => {
    const origin = (routeDetail?.origin ?? originInput?.value ?? "").trim();
    const destination = (routeDetail?.destination ?? destInput?.value ?? "").trim();

    if (originInput && originInput.value !== origin) originInput.value = origin;
    if (destInput && destInput.value !== destination) destInput.value = destination;

    if (!origin || !destination || origin.length < 2 || destination.length < 2) {
      renderWaitingFareSlot();
      if (estimateCard) estimateCard.innerHTML = "";
      if (costInput) {
        costInput.min = String(BASE_FARE_BDT);
        costInput.value = String(BASE_FARE_BDT);
      }
      return;
    }

    if (routeDetail?.distanceKm != null) {
      const breakdown = calculateDistanceFareBreakdown(
        routeDetail.distanceKm,
        routeDetail.durationMins
      );
      applyFareDisplay(origin, destination, breakdown);
      return;
    }

    try {
      const res = await fetchWithAuth(
        `/api/v1/rides/estimate-cost?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`
      );
      if (res.ok) {
        const est = await res.json();
        const suggested = Math.max(BASE_FARE_BDT, Number(est.suggested_contribution_bdt) || BASE_FARE_BDT);
        const fee = est.platform_maintenance_fee_bdt != null
          ? Number(est.platform_maintenance_fee_bdt)
          : Number((suggested * 0.05).toFixed(2));
        const riderNet = est.rider_earnings_bdt != null
          ? Number(est.rider_earnings_bdt)
          : Number((suggested - fee).toFixed(2));
        applyFareDisplay(origin, destination, {
          distanceKm: est.distance_km ?? 0,
          suggestedFare: suggested,
          platformFee: fee,
          riderEarnings: riderNet,
          commercialAlt: est.commercial_alternative_bdt ?? Math.max(60, suggested + 30),
          studentSavings: est.student_savings_bdt ?? 0,
          etaMinutes: est.eta_minutes ?? 15,
        });
      }
    } catch (e) {
      // silently handle
    }
  };

  if (costInput) {
    const clampMinBaseFare = () => {
      const parsed = parseInt(costInput.value, 10);
      if (!Number.isFinite(parsed) || parsed < BASE_FARE_BDT) {
        costInput.value = String(BASE_FARE_BDT);
      }
    };
    costInput.addEventListener("change", clampMinBaseFare);
    costInput.addEventListener("blur", clampMinBaseFare);
  }

  // Initialize Campus Ride-Hailing Navigator Map beside Offer a Ride
  destroyRideMap();
  initRideMap("#ride-mapbox-canvas");

  if (window.__vcOfferRouteListener) {
    window.removeEventListener("varsitychaka:route-updated", window.__vcOfferRouteListener);
  }
  window.__vcOfferRouteListener = (e) => {
    if (!document.getElementById("offer-ride-form")) return;
    const detail = e?.detail || {};
    clearTimeout(debounceTimer);
    if (detail.distanceKm != null || !detail.origin || !detail.destination) {
      updateFareEstimate(detail);
    } else {
      debounceTimer = setTimeout(() => updateFareEstimate(detail), 350);
    }
  };
  window.addEventListener("varsitychaka:route-updated", window.__vcOfferRouteListener);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const origin = (
      document.getElementById("offer-origin")?.value ||
      document.getElementById("ride-pickup-input")?.value ||
      ""
    ).trim();
    const destination = (
      document.getElementById("offer-destination")?.value ||
      document.getElementById("ride-dropoff-input")?.value ||
      ""
    ).trim();
    const dateVal = document.getElementById("offer-date").value;
    const timeVal = document.getElementById("offer-time").value;
    const seatsEl = document.getElementById("offer-seats");
    const seatsVal = seatsEl ? parseInt(seatsEl.value, 10) || 1 : 1;
    const motoVal = document.getElementById("offer-motorcycle").value;

    if (!origin || !destination) {
      showAlert("Please enter both Pickup and Drop-off locations on the map first.", true);
      return;
    }

    // Validation 1: Pickup and Destination cannot be the same
    if (origin.toLowerCase() === destination.toLowerCase()) {
      showAlert(t("offer_err_same_location") || "Pickup location and destination cannot be identical.", true);
      return;
    }

    // Validation 3: Departure Date and Time must be in the future
    const departureIso = new Date(`${dateVal}T${timeVal}:00`).toISOString();
    if (new Date(departureIso) <= new Date()) {
      showAlert(t("offer_err_past_datetime") || "Departure time must be in the future.", true);
      return;
    }

    const btn = document.getElementById("offer-submit-btn");
    const originalText = btn ? btn.textContent : t("offer_btn_publish_ride");
    if (btn) {
      btn.disabled = true;
      btn.textContent = t("publishing") || "Publishing...";
    }

    const parsedCost = parseInt(document.getElementById("offer-cost")?.value, 10);
    const finalContribution = Math.max(BASE_FARE_BDT, Number.isFinite(parsedCost) ? parsedCost : BASE_FARE_BDT);

    const payload = {
      corridor: `${origin} - ${destination}`,
      origin: origin,
      destination: destination,
      departure_time: departureIso,
      available_seats: seatsVal,
      contribution_bdt: finalContribution,
      helmet_provided: document.getElementById("offer-helmet").checked,
      notes: document.getElementById("offer-notes").value.trim() || null,
      motorcycle_id: motoVal ? parseInt(motoVal, 10) : null,
    };

    try {
      const res = await fetchWithAuth("/api/v1/rides", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        showAlert(t("offer_published_success"));
        setTimeout(() => {
          window.location.hash = "#/my-rides";
        }, 1200);
      } else {
        showAlert(data.detail || t("offer_publish_failed"), true);
      }
    } catch (err) {
      showAlert(t("offer_publish_failed"), true);
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = originalText;
      }
    }
  });
}
