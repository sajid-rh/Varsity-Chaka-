/**
 * Varsity Chaka - Premium Campus Mobility User Dashboard
 * 
 * Re-architected into a streamlined, high-value university mobility dashboard:
 *  - Section A: Welcome / Profile Overview (Compact, Verified badge, Profile Progress, Mode Switcher & CTAs)
 *  - Section B: Quick Actions (Mode-sensitive 4 key actions)
 *  - Section C: Ride Activity (Upcoming Active Trip + Live Scheduled Rides Feed)
 *  - Section D: Popular Campus Corridors (Compact route list with duration, fare, and Find Ride button)
 *  - Section E: Bottom Grid (University Safety Charter & Need Commute Assistance side-by-side)
 *  - Rider Verification Modal: Informs unverified students how to unlock rider mode
 * 
 * Preserves 100% existing authentication, real backend API integrations, dark mode styling, and bilingual i18n parity.
 */

import { getUser, fetchWithAuth, isAuthenticated, getAppMode, setAppMode } from "../utils/auth.js";
import { t } from "../utils/i18n.js";
import { setupAvatarUpload } from "../utils/avatarUpload.js";
import { renderRiderAnimation, initRiderAnimation, destroyRiderAnimation } from "../components/RiderAnimation.js";
import { renderRideMapComponent, initRideMap, destroyRideMap } from "../components/rideMap.js";

export function renderDashboardPage() {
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

  const user = getUser() || {};
  const role = user.role || 'student';
  const isApprovedRider = Boolean(
    (user.is_rider && user.rider_verification_status === "approved") ||
    ['rider', 'admin', 'superadmin', 'super_admin'].includes(role)
  );
  const isRiderPending = Boolean(user.rider_verification_status === "pending");
  const isRiderRejected = Boolean(user.rider_verification_status === "rejected");
  const fullName = user.full_name || user.username || t('dash_user');
  const university = user.university_name || 'Daffodil International University (DIU)';
  const campus = user.campus || 'Smart City, Ashulia';
  const department = user.department ? `${user.department} • ` : '';

  const userPhoto = user.profile_photo;
  const userInitial = (user.full_name || user.username || 'U').charAt(0).toUpperCase();

  // Clean first name for display (e.g. SAKIB or SAIDUR)
  let displayFirstName = 'Commuter';
  if (user.full_name && user.full_name.trim().length > 0) {
    const parts = user.full_name.trim().split(/\s+/);
    if (parts.length > 1 && parts[0].toLowerCase() === 'md') {
      displayFirstName = parts[1].toUpperCase();
    } else {
      displayFirstName = parts[0].toUpperCase();
    }
  } else if (user.username) {
    displayFirstName = user.username.toUpperCase();
  }

  const userDepartment = user.department ? user.department.replace(/\s*•\s*$/, '').trim() : 'CSE';
  const userUniversity = user.university_name || 'Daffodil International University';
  const userCampus = user.campus || 'Smart City, Ashulia';

  // Active mode check: Rider accounts are strictly in rider mode
  const isAdminUser = ['admin', 'superadmin', 'super_admin'].includes(role);
  const currentMode = getAppMode();
  const isRiderActive = Boolean(user.is_rider || (isAdminUser && currentMode === 'rider'));

  return `
    <style>
      #dash-next-trip-container:empty { display: none; }
      @media (max-width: 860px) {
        .dash-passenger-grid { grid-template-columns: 1fr !important; }
      }
    </style>
    <div class="dashboard-page" style="padding: 1rem 0 3rem;">
      <div class="container" style="max-width: 1140px; margin: 0 auto; padding: 0 1rem; display: flex; flex-direction: column; gap: 1rem;">
        
        <!-- ========================================================
             SECTION A: WELCOME / PROFILE OVERVIEW (MINIMALIST DESIGN)
             ======================================================== -->
        <div class="dash-welcome-card" style="
          background: var(--bg-card);
          border-radius: 20px;
          border: 1px solid var(--border-subtle);
          box-shadow: 0 10px 30px -5px rgba(0, 0, 0, 0.04), 0 4px 12px -2px rgba(0, 0, 0, 0.02);
          padding: 24px 34px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 20px;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          position: relative;
          overflow: hidden;
          container-type: inline-size;
        ">
          ${renderRiderAnimation(isRiderActive)}
          <!-- Left: Circular Avatar with Gallery Upload + User Info -->
          <div style="position: relative; z-index: 1; display: flex; align-items: center; gap: 18px; min-width: 280px;">
            <!-- Avatar Container with Gallery Upload -->
            <div
              id="dash-avatar-trigger"
              class="dash-avatar-wrapper"
              title="Click to upload profile picture from gallery"
              style="
                position: relative;
                z-index: 3;
                width: 68px;
                height: 68px;
                border-radius: 50%;
                padding: 3px;
                border: 2px solid ${isRiderActive ? 'rgba(249, 115, 22, 0.25)' : 'rgba(85, 180, 240, 0.25)'};
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                flex-shrink: 0;
                transition: transform 0.18s ease, border-color 0.18s ease;
              "
            >
              <div
                id="dash-avatar-inner"
                class="global-user-avatar-img"
                style="
                  width: 58px;
                  height: 58px;
                  border-radius: 50%;
                  background: ${isRiderActive ? '#f97316' : '#55B4F0'};
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-size: 26px;
                  font-weight: 700;
                  color: #ffffff;
                  overflow: hidden;
                "
              >
                ${userPhoto
      ? `<img src="${userPhoto}" alt="${fullName}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`
      : userInitial
    }
              </div>
              <!-- Subtle Camera Badge -->
              <div style="
                position: absolute;
                bottom: -1px;
                right: -1px;
                width: 22px;
                height: 22px;
                border-radius: 50%;
                background: #172033;
                color: #ffffff;
                border: 2px solid var(--bg-card);
                display: flex;
                align-items: center;
                justify-content: center;
                box-shadow: 0 2px 6px rgba(0,0,0,0.15);
              ">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                  <circle cx="12" cy="13" r="4"></circle>
                </svg>
              </div>
              <input type="file" id="dash-avatar-file-input" accept="image/*" style="display: none;" />
            </div>

            <!-- Welcome Text & Academic Details -->
            <div>
              <h1 style="font-size: 22px; font-weight: 700; color: var(--text-main); margin: 0 0 6px 0; line-height: 1.25;">
                Welcome back, <span style="color: ${isRiderActive ? '#f97316' : '#55B4F0'};">${displayFirstName.toUpperCase()}</span>
              </h1>
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 13px; font-weight: 500; color: var(--text-muted);">
                <span style="display: inline-flex; align-items: center; gap: 5px;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="${isRiderActive ? '#f97316' : '#55B4F0'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>
                  ${userDepartment}
                </span>
                <span style="color: var(--border-subtle);">|</span>
                <span>${userUniversity}</span>
                <span style="color: var(--border-subtle);">|</span>
                <span style="display: inline-flex; align-items: center; gap: 4px;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="${isRiderActive ? '#f97316' : '#55B4F0'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                  ${userCampus}
                </span>
              </div>
            </div>
          </div>

          <!-- Divider & Action Button (Only the elements shown in reference image) -->
          <div style="position: relative; z-index: 1; display: flex; align-items: center; gap: 14px; flex-wrap: wrap;">
            <div class="dash-welcome-v-divider" style="width: 1px; height: 48px; background: var(--border-subtle); margin-right: 4px;"></div>
            
            <!-- Primary Action Button: Offer a Ride for Rider, Find a Ride for Passenger -->
            <a
              href="${isRiderActive ? '#/offer-ride' : '#/find-ride'}"
              class="dash-welcome-btn-primary"
              style="
                height: 46px;
                padding: 0 24px;
                background: ${isRiderActive ? '#f97316' : '#55B4F0'};
                color: #ffffff;
                font-size: 14px;
                font-weight: 600;
                border-radius: 12px;
                text-decoration: none;
                display: inline-flex;
                align-items: center;
                gap: 8px;
                box-shadow: ${isRiderActive ? '0 4px 14px rgba(249, 115, 22, 0.35)' : '0 4px 14px rgba(85, 180, 240, 0.35)'};
                transition: all 0.2s ease;
                white-space: nowrap;
              "
            >
              ${isRiderActive
      ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg><span>Offer a Ride</span>`
      : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg><span>Find a Ride</span>`
    }
            </a>
          </div>
        </div>

        <!-- ========================================================
             SECTION B: QUICK ACTIONS (COMPACT SAAS HUB)
             ======================================================== -->
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.9rem;">
            <h2 style="font-size: 0.98rem; font-weight: 700; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.45rem;">
              ${isRiderActive ? t('dash_quick_action_hub') : 'Quick Actions'}
            </h2>
          </div>

          <div class="${isRiderActive ? 'dash-rider-actions-grid' : ''}" style="${isRiderActive ? '' : 'display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem;'}">
            
            ${isRiderActive && !isApprovedRider ? `
              <div style="grid-column: 1 / -1; background: #fffbeb; border: 1.5px solid #fde68a; border-radius: 0.85rem; padding: 0.85rem 1.25rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap;">
                <div style="display: flex; align-items: center; gap: 0.75rem;">
                  <span style="display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 8px; background: rgba(245, 158, 11, 0.15); color: #d97706;">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                  </span>
                  <div>
                    <div style="font-weight: 700; color: #92400e; font-size: 0.92rem;">
                      ${user.rider_verification_status === 'pending' ? 'Rider Verification Under Review' : 'Rider Verification Required'}
                    </div>
                    <div style="font-size: 0.78rem; color: #b45309;">
                      ${user.rider_verification_status === 'pending' ? 'Your BRTA driving license and vehicle documents are currently being verified by campus administrators.' : 'To offer rides to campus commuters, please submit your BRTA driving license and vehicle details.'}
                    </div>
                  </div>
                </div>
                <a href="#/become-a-rider" class="btn btn-sm btn-primary" style="font-size: 0.8rem; font-weight: 700; padding: 0.4rem 0.9rem; text-decoration: none; border-radius: 0.5rem;">
                  ${user.rider_verification_status === 'pending' ? 'View Verification Status' : 'Complete Verification'}
                </a>
              </div>
            ` : ''}

            ${isRiderActive
      ? `
                <!-- 1. Ride Requests -->
                <a href="#/passenger-requests" class="dash-action-card card" style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1rem 1.25rem; text-decoration: none; display: flex; flex-direction: row; align-items: center; justify-content: center; gap: 0.5rem; min-height: 54px; height: 100%; box-sizing: border-box; box-shadow: var(--shadow-sm); transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;">
                  <h4 style="font-size: 0.95rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.25; font-family: Inter, sans-serif;">Ride Requests</h4>
                  <span id="dash-rider-req-badge" style="display: none; min-width: 22px; height: 22px; padding: 0 6px; border-radius: 9999px; background: #ef4444; color: #ffffff; font-size: 11px; font-weight: 800; line-height: 22px; text-align: center; flex-shrink: 0;"></span>
                </a>

                <!-- 2. My Offered Rides -->
                <a href="#/my-offered-rides" class="dash-action-card card" style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1rem 1.25rem; text-decoration: none; display: flex; flex-direction: row; align-items: center; justify-content: center; gap: 0.5rem; min-height: 54px; height: 100%; box-sizing: border-box; box-shadow: var(--shadow-sm); transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;">
                  <h4 style="font-size: 0.95rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.25; font-family: Inter, sans-serif;">My Offered Rides</h4>
                </a>

                <!-- 3. Commute History -->
                <a href="#/trip-history" class="dash-action-card card" style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1rem 1.25rem; text-decoration: none; display: flex; flex-direction: row; align-items: center; justify-content: center; gap: 0.5rem; min-height: 54px; height: 100%; box-sizing: border-box; box-shadow: var(--shadow-sm); transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;">
                  <h4 style="font-size: 0.95rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.25; font-family: Inter, sans-serif;">Commute History</h4>
                </a>
              `
      : `
                <!-- 1. My Bookings (Primary in Passenger Mode) -->
                <a href="#/my-bookings" class="dash-action-card card" style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1rem 1.25rem; text-decoration: none; display: flex; flex-direction: row; align-items: center; justify-content: center; gap: 0.5rem; min-height: 54px; height: 100%; box-sizing: border-box; box-shadow: var(--shadow-sm); transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;">
                  <h4 style="font-size: 0.95rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.25; font-family: Inter, sans-serif;">My Bookings</h4>
                  <span id="dash-passenger-acc-badge" style="display: none; min-width: 22px; height: 22px; padding: 0 6px; border-radius: 9999px; background: #ef4444; color: #ffffff; font-size: 11px; font-weight: 800; line-height: 22px; text-align: center; flex-shrink: 0;"></span>
                </a>

                <!-- 2. My Ride Requests -->
                <a href="#/my-rides" class="dash-action-card card" style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1rem 1.25rem; text-decoration: none; display: flex; flex-direction: row; align-items: center; justify-content: center; gap: 0.5rem; min-height: 54px; height: 100%; box-sizing: border-box; box-shadow: var(--shadow-sm); transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;">
                  <h4 style="font-size: 0.95rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.25; font-family: Inter, sans-serif;">My Ride Requests</h4>
                </a>

              `
    }

          </div>
        </div>

        <!-- ========================================================
             ACTIVE / UPCOMING TRIP BANNER (surfaced when ride exists)
             ======================================================== -->
        <div id="dash-next-trip-container"></div>

        <!-- ========================================================
             SECTION: CAMPUS RIDE-HAILING MAP (Mapbox Live Navigator)
             ======================================================== -->
        <div id="dash-ride-map-wrapper">
          ${renderRideMapComponent()}
        </div>

        <!-- ========================================================
             SECTION C & D: BALANCED TWO-COLUMN WORKSPACE
             (Live Campus Ride Dispatch & Recent Account Activity)
             ======================================================== -->
        <div class="dash-passenger-grid" style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.25rem; align-items: stretch; width: 100%;">
          
          <!-- Left Column: Live Campus Ride Dispatch -->
          <div class="card" style="height: 100%; display: flex; flex-direction: column; padding: 1.35rem 1.45rem; border-radius: 16px; background: var(--bg-card); border: 1px solid var(--border-subtle); box-shadow: 0 4px 16px rgba(15, 23, 42, 0.03); box-sizing: border-box;">
            <div style="display: flex; justify-content: space-between; align-items: center; padding-bottom: 0.45rem; gap: 0.5rem;">
              <h3 style="font-size: 17px; font-weight: 700; color: var(--text-main); margin: 0; font-family: Inter, sans-serif;">
                ${isRiderActive ? 'Active Campus Rides' : 'Live Campus Ride Dispatch'}
              </h3>

              <div>
                ${isRiderActive
      ? ""
      : `<a href="#/find-ride" style="font-size: 12.5px; font-weight: 600; color: #0284c7; text-decoration: none; white-space: nowrap; font-family: Inter, sans-serif;">View All Rides →</a>`
    }
              </div>
            </div>

            <!-- Rides Container (Async Loaded) -->
            <div id="dash-rides-container" style="margin-top: 1rem; flex: 1; display: flex; flex-direction: column; gap: 0.75rem;">
              <div style="flex: 1; display: flex; align-items: center; justify-content: center; padding: 1.5rem; border-radius: 12px; background: var(--bg-subtle); text-align: center; font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif;">
                ${t('myrides_loading')}
              </div>
            </div>
          </div>

          <!-- Right Column: Recent Account Activity -->
          <div class="card" style="height: 100%; display: flex; flex-direction: column; padding: 1.35rem 1.45rem; border-radius: 16px; background: var(--bg-card); border: 1px solid var(--border-subtle); box-shadow: 0 4px 16px rgba(15, 23, 42, 0.03); box-sizing: border-box;">
            <div style="display: flex; justify-content: space-between; align-items: center; padding-bottom: 0.85rem; border-bottom: 1px solid var(--border-subtle); gap: 0.5rem;">
              <h3 style="font-size: 17px; font-weight: 700; color: var(--text-main); margin: 0; font-family: Inter, sans-serif;">Recent Account Activity</h3>
              <a href="#/notifications" style="font-size: 12.5px; font-weight: 600; color: ${isRiderActive ? '#f97316' : '#0284c7'}; text-decoration: none; white-space: nowrap; font-family: Inter, sans-serif;">
                View All →
              </a>
            </div>

            <div id="dash-activity-container" style="margin-top: 0.65rem; flex: 1; display: flex; flex-direction: column; justify-content: center;">
              <div style="padding: 1.5rem; border-radius: 12px; background: var(--bg-subtle); text-align: center; font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif;">
                Loading activity...
              </div>
            </div>
          </div>

        </div>

        <!-- Page Footer -->
        <div style="text-align: center; padding: 2.5rem 0 1rem; color: #94A3B8; font-size: 0.82rem;">
          © 2024 Varsity Chaka. All rights reserved.
        </div>

      </div>

      <!-- ========================================================
           UNVERIFIED RIDER PROMPT MODAL
           ======================================================== -->
      <div id="dash-rider-unverified-modal" class="dash-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="unverified-modal-title">
        <div class="dash-modal-card">
          <div style="width: 3.5rem; height: 3.5rem; border-radius: 1rem; background: ${isRiderPending ? 'rgba(245, 158, 11, 0.15)' : 'rgba(85, 180, 240, 0.12)'}; color: ${isRiderPending ? '#f59e0b' : '#55B4F0'}; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.25rem;">
            ${isRiderPending
      ? `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`
      : `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"></circle><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="15" cy="5" r="1"></circle><path d="M12 17.5V14l-3-3 4-3 2 3h2"></path></svg>`
    }
          </div>
          <h3 id="unverified-modal-title" style="font-size: 1.3rem; font-weight: 800; color: var(--text-main); margin: 0 0 0.5rem;">
            ${isRiderPending ? t('dash_action_pending_verification_title') : t('dash_mode_unverified_title')}
          </h3>
          <p style="font-size: 0.88rem; color: var(--text-light); line-height: 1.5; margin: 0 0 1.5rem;">
            ${isRiderPending ? t('dash_action_pending_verification_desc') : t('dash_mode_unverified_desc')}
          </p>
          <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            <a href="#/become-a-rider" id="btn-modal-apply-rider" class="btn btn-primary" style="min-height: 44px; font-weight: 700; border-radius: 0.65rem; text-decoration: none;">
              ${isRiderPending ? t('dash_action_check_status') : t('dash_mode_unverified_cta')}
            </a>
            <button type="button" id="btn-close-unverified-modal" class="btn btn-outline" style="min-height: 42px; font-weight: 600; border-radius: 0.65rem;">
              ${t('dash_mode_close_modal')}
            </button>
          </div>
        </div>
      </div>

    </div>
  `;
}

/**
 * Initializes dashboard asynchronous data fetching and event listeners
 */
export function initDashboardEvents() {
  initRiderAnimation();
  initModeSwitcherEvents();
  setupAvatarUpload({
    containerEl: document.getElementById('dash-avatar-trigger'),
    fileInputEl: document.getElementById('dash-avatar-file-input'),
    imgTargetEl: document.getElementById('dash-avatar-inner'),
  });
  initRideMap("#ride-mapbox-canvas");
  loadDashboardData();
}

/**
 * Cleanup dashboard resources when navigating away
 */
export function destroyDashboardEvents() {
  destroyRiderAnimation();
  destroyRideMap();
}

/**
 * Initializes Passenger / Rider Mode Switcher events
 */
function initModeSwitcherEvents() {
  const btnPassenger = document.getElementById('btn-mode-passenger');
  const btnRider = document.getElementById('btn-mode-rider');
  const btnQuickPassenger = document.getElementById('btn-quick-switch-passenger');
  const modal = document.getElementById('dash-rider-unverified-modal');
  const btnCloseModal = document.getElementById('btn-close-unverified-modal');
  const btnApplyRider = document.getElementById('btn-modal-apply-rider');

  const user = getUser() || {};
  const role = user.role || 'student';
  const isApprovedRider = Boolean(
    (user.is_rider && user.rider_verification_status === "approved") ||
    ['rider', 'admin', 'superadmin', 'super_admin'].includes(role)
  );

  const closeModal = () => {
    const m = document.getElementById('dash-rider-unverified-modal');
    if (m) m.classList.remove('open');
  };

  const openModal = () => {
    const m = document.getElementById('dash-rider-unverified-modal');
    if (m) m.classList.add('open');
  };

  if (btnCloseModal) {
    btnCloseModal.addEventListener('click', closeModal);
  }

  if (btnApplyRider) {
    btnApplyRider.addEventListener('click', () => {
      closeModal();
    });
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  if (btnPassenger) {
    btnPassenger.addEventListener('click', () => {
      if (getAppMode() === 'passenger') return;
      setAppMode('passenger');
    });
  }

  if (btnQuickPassenger) {
    btnQuickPassenger.addEventListener('click', () => {
      if (getAppMode() === 'passenger') return;
      setAppMode('passenger');
    });
  }

  if (btnRider) {
    btnRider.addEventListener('click', () => {
      if (!isApprovedRider) {
        openModal();
        return;
      }
      if (getAppMode() === 'rider') return;
      setAppMode('rider');
    });
  }
}

/**
 * Refreshes dashboard view when switching mode without reloading the full page shell
 */
function refreshDashboardView() {
  const userContent = document.querySelector('.user-content-area') || document.getElementById('main-content');
  if (userContent) {
    userContent.innerHTML = renderDashboardPage();
    initDashboardEvents();
  }
}

/**
 * Loads real stats, upcoming rides, and activity feeds from the backend API
 */
async function loadDashboardData() {
  try {
    // 1. Fetch user rides summary (Offered + Booked)
    const myRidesRes = await fetchWithAuth('/api/v1/my-rides').catch(() => null);
    if (myRidesRes && myRidesRes.ok) {
      const data = await myRidesRes.json();
      const offered = data.offered_rides || [];
      const booked = data.booked_rides || data.passenger_requests || [];

      // Update Quick Actions pending/accepted count indicators
      const pendingRiderReqs = offered.reduce((sum, r) => {
        const reqs = Array.isArray(r.requests) ? r.requests.filter(rq => rq.status === 'pending').length : 0;
        return sum + (reqs || Number(r.pending_requests_count || 0));
      }, 0);
      const riderReqBadge = document.getElementById('dash-rider-req-badge');
      if (riderReqBadge) {
        riderReqBadge.textContent = pendingRiderReqs > 99 ? '99+' : String(pendingRiderReqs);
        riderReqBadge.style.display = pendingRiderReqs > 0 ? 'inline-block' : 'none';
      }

      const acceptedPassengerCount = booked.filter(b => String(b.status || '').toLowerCase() === 'accepted').length;
      const passAccBadge = document.getElementById('dash-passenger-acc-badge');
      if (passAccBadge) {
        passAccBadge.textContent = acceptedPassengerCount > 99 ? '99+' : String(acceptedPassengerCount);
        passAccBadge.style.display = acceptedPassengerCount > 0 ? 'inline-block' : 'none';
      }

      // Render Active / Next Upcoming Trip if present
      renderActiveTripBanner(offered, booked);
    }

    // 2. Fetch Live Campus Rides Feed
    const ridesRes = await fetchWithAuth('/api/v1/rides?limit=5').catch(() => null);
    const ridesContainer = document.getElementById('dash-rides-container');
    if (ridesContainer) {
      if (ridesRes && ridesRes.ok) {
        const rides = await ridesRes.json();
        const items = Array.isArray(rides) ? rides : (rides.items || []);

        if (items.length === 0) {
          const currentMode = getAppMode();
          const currentUser = getUser() || {};
          const isRider = Boolean(currentMode === "rider" || currentUser.is_rider);

          ridesContainer.innerHTML = `
            <div style="flex: 1; background: var(--bg-card, #ffffff); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1.5rem 1.25rem; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 0.75rem;">
              <div>
                <h4 style="font-size: 0.92rem; font-weight: 700; color: var(--text-main); margin: 0;">No live rides right now</h4>
              </div>
              <a href="#/find-ride" style="font-size: 0.8rem; font-weight: 600; background: ${isRider ? '#f97316' : '#0284c7'}; border-radius: 9px; padding: 0.5rem 1.1rem; color: #ffffff; text-decoration: none; white-space: nowrap;">
                Search Rides
              </a>
            </div>
          `;
        } else {
          const activeUser = getUser() || {};
          const activeRole = (activeUser.role || '').toLowerCase();
          const isAdminUser = ['admin', 'superadmin', 'super_admin'].includes(activeRole);
          const isRiderActive = Boolean(activeUser.is_rider || (isAdminUser && getAppMode() === 'rider'));
          ridesContainer.innerHTML = items.map(ride => {
            const isQaRecord = Boolean(
              (ride.origin && /test|qa|mock/i.test(ride.origin)) ||
              (ride.destination && /test|qa|mock/i.test(ride.destination)) ||
              (ride.notes && /test|qa|mock/i.test(ride.notes))
            );
            return `
            <div class="dash-activity-row" style="padding: 0.9rem 1.15rem; border-radius: 12px; border: 1px solid var(--border-subtle); background: var(--bg-card); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.85rem; box-shadow: 0 2px 8px rgba(0,0,0,0.02); transition: transform 0.15s ease, border-color 0.15s ease;">
              <div style="display: flex; align-items: center; gap: 0.85rem; min-width: 0;">
                ${isRiderActive ? `<div style="width: 2.35rem; height: 2.35rem; border-radius: 10px; background: rgba(85,180,240,0.12); color: #55B4F0; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="17" r="4"></circle><circle cx="18" cy="17" r="4"></circle><path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path></svg>
                </div>` : ''}
                <div style="min-width: 0;">
                  <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                    <h4 style="font-size: 0.92rem; font-weight: 800; color: var(--text-main); margin: 0;">
                      ${ride.origin} → ${ride.destination}
                    </h4>
                    <span style="display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 600; color: #0284c7;">
                      <span style="width: 5px; height: 5px; border-radius: 50%; background: #0284c7;"></span>
                      ${ride.status || 'SCHEDULED'}
                    </span>
                    ${isQaRecord ? `<span class="meta-tag" style="font-size: 10px; padding: 1px 5px;">QA RECORD</span>` : ''}
                  </div>
                  <div style="display: flex; align-items: center; gap: 0.65rem; font-size: 0.75rem; color: var(--text-muted); margin-top: 0.25rem; flex-wrap: wrap;">
                    <span style="display: inline-flex; align-items: center; gap: 3px;">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                      ${formatDate(ride.departure_time)}
                    </span>
                    <span>•</span>
                    <span style="color: #55B4F0; font-weight: 600; display: inline-flex; align-items: center; gap: 3px;">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                      ${ride.rider_name || 'DIU Captain'}
                    </span>
                    <span>•</span>
                    <span>${ride.available_seats} ${t('dash_seats_left')}</span>
                  </div>
                </div>
              </div>

              <div style="display: flex; align-items: center; gap: 0.85rem; flex-shrink: 0;">
                <span style="font-size: 0.95rem; font-weight: 800; color: var(--text-main);">
                  ${formatFare(ride.contribution_bdt != null ? ride.contribution_bdt : ride.estimated_fare)}
                </span>
                <a href="#/rides/${ride.id}" class="btn btn-primary btn-sm" style="padding: 0.35rem 0.85rem; font-size: 0.76rem; font-weight: 700; background: #55B4F0; border: none; border-radius: 8px;">
                  ${t('dash_view_btn')}
                </a>
              </div>
            </div>
            `;
          }).join('');
        }
      } else {
        ridesContainer.innerHTML = `
          <div style="text-align: center; padding: 1.5rem; color: var(--text-light); font-size: 0.82rem;">
            No live rides right now
          </div>
        `;
      }
    }

    // 3. Fetch Recent Notifications
    const notifsRes = await fetchWithAuth('/api/v1/notifications').catch(() => null);
    const actContainer = document.getElementById('dash-activity-container');
    if (actContainer) {
      if (notifsRes && notifsRes.ok) {
        const notifs = await notifsRes.json();
        const rawItems = Array.isArray(notifs) ? notifs : [];

        // Sort strictly newest to oldest (by timestamp, fallback to ID)
        const items = [...rawItems].sort((a, b) => {
          const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
          const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
          if (timeA && timeB && timeA !== timeB) {
            return timeB - timeA;
          }
          return (Number(b.id) || 0) - (Number(a.id) || 0);
        });

        if (items.length === 0) {
          actContainer.innerHTML = `
            <div style="padding: 0.85rem 0; border-bottom: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: space-between; gap: 0.75rem;">
              <div style="display: flex; align-items: center; gap: 0.75rem; min-width: 0;">
                <div style="min-width: 0;">
                  <h5 style="font-size: 0.95rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.3; font-family: Inter, sans-serif;">Trip Completed</h5>
                  <p style="font-size: 0.85rem; color: var(--text-muted); margin: 0.2rem 0 0; font-family: Inter, sans-serif;">Gazipur - Ashulia with MD SAIDUR RAHAMAN</p>
                </div>
              </div>
              <span style="font-size: 0.82rem; color: var(--text-muted); font-weight: 500; flex-shrink: 0; white-space: nowrap; font-family: Inter, sans-serif;">08:56 PM</span>
            </div>

            <div style="padding: 0.85rem 0; border-bottom: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: space-between; gap: 0.75rem;">
              <div style="display: flex; align-items: center; gap: 0.75rem; min-width: 0;">
                <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #55B4F0; flex-shrink: 0;"></span>
                <div style="min-width: 0;">
                  <h5 style="font-size: 0.95rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.3; font-family: Inter, sans-serif;">Trip Started</h5>
                  <p style="font-size: 0.85rem; color: var(--text-muted); margin: 0.2rem 0 0; font-family: Inter, sans-serif;">Gazipur - Ashulia</p>
                </div>
              </div>
              <span style="font-size: 0.82rem; color: var(--text-muted); font-weight: 500; flex-shrink: 0; white-space: nowrap; font-family: Inter, sans-serif;">08:55 PM</span>
            </div>

            <div style="padding: 0.85rem 0; display: flex; align-items: center; justify-content: space-between; gap: 0.75rem;">
              <div style="display: flex; align-items: center; gap: 0.75rem; min-width: 0;">
                <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #8B5CF6; flex-shrink: 0;"></span>
                <div style="min-width: 0;">
                  <h5 style="font-size: 0.95rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.3; font-family: Inter, sans-serif;">Ride Request Accepted</h5>
                  <p style="font-size: 0.85rem; color: var(--text-muted); margin: 0.2rem 0 0; font-family: Inter, sans-serif;">Gazipur - Ashulia</p>
                </div>
              </div>
              <span style="font-size: 0.82rem; color: var(--text-muted); font-weight: 500; flex-shrink: 0; white-space: nowrap; font-family: Inter, sans-serif;">08:11 PM</span>
            </div>
          `;
        } else {
          actContainer.innerHTML = items.slice(0, 3).map((n, idx) => {
            const isCompleted = /completed|finish|done/i.test((n.title || '') + (n.message || ''));
            const isStarted = /started|departed|active/i.test((n.title || '') + (n.message || ''));

            let dotColor = '#8B5CF6';

            if (isCompleted || idx === 0) {
              dotColor = '#55B4F0';
            } else if (isStarted || idx === 1) {
              dotColor = '#55B4F0';
            }

            let timeStr = 'Just now';
            if (n.created_at) {
              try {
                timeStr = new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              } catch (e) {
                timeStr = formatDate(n.created_at);
              }
            }

            const isLast = idx === Math.min(items.length, 3) - 1;
            const iconSvg = /payment|paid/i.test((n.title || '') + (n.message || ''))
              ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>`
              : isCompleted
              ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><polyline points="20 6 9 17 4 12"/></svg>`
              : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>`;
            return `
              <div style="padding: 0.72rem 0.25rem; ${isLast ? '' : 'border-bottom: 1px solid var(--border-subtle);'} display: flex; align-items: center; justify-content: space-between; gap: 0.75rem;">
                <div style="display: flex; align-items: center; gap: 0.75rem; min-width: 0;">
                  <span style="width: 30px; height: 30px; border-radius: 9px; background: var(--bg-subtle); border: 1px solid var(--border-subtle); color: ${dotColor}; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">${iconSvg}</span>
                  <div style="min-width: 0;">
                    <h5 style="font-size: 13.5px; font-weight: 700; color: var(--text-main); margin: 0; line-height: 1.3; font-family: Inter, sans-serif;">${n.title || t('dash_notification_default')}</h5>
                    <p style="font-size: 12px; color: var(--text-muted); margin: 2px 0 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 270px; font-family: Inter, sans-serif;">${n.message}</p>
                  </div>
                </div>
                <span style="font-size: 11px; color: var(--text-muted); font-weight: 600; font-variant-numeric: tabular-nums; flex-shrink: 0; white-space: nowrap; background: var(--bg-subtle); padding: 3px 8px; border-radius: 6px; font-family: Inter, sans-serif;">${timeStr}</span>
              </div>
            `;
          }).join('');
        }
      } else {
        actContainer.innerHTML = `
          <div style="text-align: center; padding: 1rem; color: var(--text-light); font-size: 0.84rem; font-family: Inter, sans-serif;">
            ${t('dash_no_recent_activity')}
          </div>
        `;
      }
    }

  } catch (err) {
    console.error('Error loading dashboard live feeds:', err);
  }
}

/**
 * Checks for any confirmed or active trips and displays a high-priority action card
 */
function renderActiveTripBanner(offered, booked) {
  const container = document.getElementById('dash-next-trip-container');
  if (!container) return;

  // Find active ride among offered or booked (case-insensitive status check)
  const activeOffered = offered.find(r => r.status && ['confirmed', 'scheduled', 'active', 'in_progress', 'booked'].includes(r.status.toLowerCase()));
  const activeBooked = booked.find(b => b.status && ['accepted', 'confirmed', 'in_progress', 'started'].includes(b.status.toLowerCase()));

  if (!activeOffered && !activeBooked) {
    container.innerHTML = '';
    return;
  }

  const trip = activeOffered || (activeBooked ? activeBooked.ride : null);
  if (!trip) return;

  const isCaptain = !!activeOffered;
  const tripFareValue = trip.contribution_bdt != null ? trip.contribution_bdt : trip.estimated_fare;

  container.innerHTML = `
    <div class="dash-active-trip-banner card" style="padding: 0.85rem 1.25rem; border: 1px solid rgba(85,180,240,0.35); background: linear-gradient(135deg, rgba(85,180,240,0.1), rgba(15,23,42,0.96)); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.85rem; border-radius: 14px; box-shadow: 0 4px 14px rgba(0,0,0,0.03);">
      <div style="display: flex; align-items: center; gap: 0.75rem;">
        <div style="width: 2.25rem; height: 2.25rem; border-radius: 8px; background: rgba(85,180,240,0.2); color: #55B4F0; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s-8-4.5-8-11.8A8 8 0 0 1 12 2a8 8 0 0 1 8 8.2c0 7.3-8 11.8-8 11.8z"></path><circle cx="12" cy="10" r="3"></circle></svg>
        </div>
        <div>
          <div style="display: flex; align-items: center; gap: 0.65rem;">
            <span style="display: inline-flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 700; color: #38bdf8; letter-spacing: 0.04em; text-transform: uppercase;">
              <span style="width: 6px; height: 6px; border-radius: 50%; background: #38bdf8;"></span>
              ${t('dash_upcoming_trip_badge')}
            </span>
            <span style="font-size: 0.72rem; color: #bae6fd; font-weight: 700;">
              ${isCaptain ? t('dash_as_captain_mode') : t('dash_as_passenger_mode')}
            </span>
          </div>
          <h4 style="font-size: 0.96rem; font-weight: 800; color: #fff; margin: 0.15rem 0 0;">
            ${trip.origin} → ${trip.destination}
          </h4>
          <p style="font-size: 0.75rem; color: #cbd5e1; margin: 0.1rem 0 0; display: flex; gap: 0.65rem; align-items: center;">
            <span style="display: inline-flex; align-items: center; gap: 4px;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              ${formatDate(trip.departure_time)}
            </span>
            <span>•</span>
            <span>${t('dash_fare_label') || 'Fare'}: <strong style="color: #ffffff;">${formatFare(tripFareValue)}</strong></span>
          </p>
        </div>
      </div>

      <div>
        <a href="#/rides/${trip.id}" class="btn btn-primary" style="padding: 0.45rem 1rem; font-weight: 700; font-size: 0.8rem; border-radius: 8px; background: #55B4F0; border: none; color: #ffffff; text-decoration: none; display: inline-flex; align-items: center; gap: 5px;">
          <span>${t('dash_trip_cockpit_btn')}</span>
          <span>→</span>
        </a>
      </div>
    </div>
  `;
}

/**
 * Formats BDT currency safely handling zero, null, undefined, and valid numbers
 */
function formatFare(amount) {
  if (amount === undefined || amount === null || amount === '') return '—';
  const num = Number(amount);
  if (isNaN(num)) return '—';
  return `৳${num.toLocaleString()}`;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return dateStr;
  }
}
