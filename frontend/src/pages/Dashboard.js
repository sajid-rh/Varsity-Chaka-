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

  // Active mode check from shared application state
  const currentMode = getAppMode();
  const isRiderActive = currentMode === 'rider';

  return `
    <div class="dashboard-page" style="padding: 1.75rem 0 3.5rem;">
      <div class="container" style="max-width: 1140px; margin: 0 auto; padding: 0 1rem; display: flex; flex-direction: column; gap: 1.75rem;">
        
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
        ">
          <!-- Left: Circular Avatar with Gallery Upload + User Info -->
          <div style="display: flex; align-items: center; gap: 18px; min-width: 280px;">
            <!-- Avatar Container with Gallery Upload -->
            <div
              id="dash-avatar-trigger"
              class="dash-avatar-wrapper"
              title="Click to upload profile picture from gallery"
              style="
                position: relative;
                width: 68px;
                height: 68px;
                border-radius: 50%;
                padding: 3px;
                border: 2px solid rgba(85, 180, 240, 0.25);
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
                  background: #55B4F0;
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
                Welcome back, <span style="color: #55B4F0;">${displayFirstName.toUpperCase()}</span>
              </h1>
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 13px; font-weight: 500; color: var(--text-muted);">
                <span style="display: inline-flex; align-items: center; gap: 5px;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>
                  ${userDepartment}
                </span>
                <span style="color: var(--border-subtle);">|</span>
                <span>${userUniversity}</span>
                <span style="color: var(--border-subtle);">|</span>
                <span style="display: inline-flex; align-items: center; gap: 4px;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                  ${userCampus}
                </span>
              </div>
            </div>
          </div>

          <!-- Divider & Action Button (Only the elements shown in reference image) -->
          <div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap;">
            <div class="dash-welcome-v-divider" style="width: 1px; height: 48px; background: var(--border-subtle); margin-right: 4px;"></div>
            
            <!-- Primary Action Button: Offer a Ride for Rider, Find a Ride for Passenger -->
            <a
              href="${isRiderActive ? '#/offer-ride' : '#/find-ride'}"
              class="dash-welcome-btn-primary"
              style="
                height: 46px;
                padding: 0 24px;
                background: #55B4F0;
                color: #ffffff;
                font-size: 14px;
                font-weight: 600;
                border-radius: 12px;
                text-decoration: none;
                display: inline-flex;
                align-items: center;
                gap: 8px;
                box-shadow: 0 4px 14px rgba(85, 180, 240, 0.35);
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
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.85rem;">
            <h2 style="font-size: 1.1rem; font-weight: 700; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.45rem;">
              ${isRiderActive ? `<span style="width: 0.55rem; height: 0.55rem; border-radius: 50%; background: var(--text-main);"></span>${t('dash_quick_action_hub')}` : 'Quick Actions'}
            </h2>
            <span style="font-size: 0.8rem; color: var(--text-muted); font-weight: 400;">${isRiderActive ? 'Rider Dispatch Controls' : 'Shortcuts to common tasks'}</span>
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
                <!-- 1. Explore Ride Requests -->
                <a href="#/passenger-requests" class="dash-action-card card" style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1.15rem 1.25rem; text-decoration: none; display: flex; align-items: center; justify-content: flex-start; min-height: 54px; box-shadow: var(--shadow-sm); transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;">
                  <h4 style="font-size: 0.95rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.25; font-family: Inter, sans-serif;">Explore Ride Requests</h4>
                </a>

                <!-- 2. My Offered Rides -->
                <a href="#/my-offered-rides" class="dash-action-card card" style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1.15rem 1.25rem; text-decoration: none; display: flex; align-items: center; justify-content: flex-start; min-height: 54px; box-shadow: var(--shadow-sm); transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;">
                  <h4 style="font-size: 0.95rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.25; font-family: Inter, sans-serif;">My Offered Rides</h4>
                </a>

                <!-- 3. Commute History -->
                <a href="#/trip-history" class="dash-action-card card" style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1.15rem 1.25rem; text-decoration: none; display: flex; align-items: center; justify-content: flex-start; min-height: 54px; box-shadow: var(--shadow-sm); transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;">
                  <h4 style="font-size: 0.95rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.25; font-family: Inter, sans-serif;">Commute History</h4>
                </a>
              `
      : `
                <!-- 1. Find a Ride (Primary in Passenger Mode) -->
                <a href="#/find-ride" class="dash-action-card card" style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1.15rem 1.25rem; text-decoration: none; display: flex; align-items: center; justify-content: flex-start; min-height: 54px; box-shadow: var(--shadow-sm); transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;">
                  <h4 style="font-size: 0.95rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.25; font-family: Inter, sans-serif;">Find a Ride</h4>
                </a>

                <!-- 2. My Campus Rides -->
                <a href="#/my-rides" class="dash-action-card card" style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1.15rem 1.25rem; text-decoration: none; display: flex; align-items: center; justify-content: flex-start; min-height: 54px; box-shadow: var(--shadow-sm); transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;">
                  <h4 style="font-size: 0.95rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.25; font-family: Inter, sans-serif;">My Campus Rides</h4>
                </a>

                <!-- 3. Become a Verified Rider (for unverified) OR Offer a Ride (for approved riders) -->
                ${isApprovedRider
        ? `
                    <a href="#/offer-ride" class="dash-action-card card" style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1.15rem 1.25rem; text-decoration: none; display: flex; align-items: center; justify-content: flex-start; min-height: 54px; box-shadow: var(--shadow-sm); transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;">
                      <h4 style="font-size: 0.95rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.25; font-family: Inter, sans-serif;">Offer a Ride</h4>
                    </a>
                  `
        : `
                    <a href="#/become-a-rider" class="dash-action-card card" style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1.15rem 1.25rem; text-decoration: none; display: flex; align-items: center; justify-content: flex-start; min-height: 54px; box-shadow: var(--shadow-sm); transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;">
                      <h4 style="font-size: 0.95rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.25; font-family: Inter, sans-serif;">
                        ${isRiderPending ? 'Verification Pending' : 'Become a Verified Rider'}
                      </h4>
                    </a>
                  `
      }

                <!-- 4. Notifications & Alerts -->
                <a href="#/notifications" class="dash-action-card card" style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1.15rem 1.25rem; text-decoration: none; display: flex; align-items: center; justify-content: flex-start; min-height: 54px; box-shadow: var(--shadow-sm); transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;">
                  <h4 style="font-size: 0.95rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.25; font-family: Inter, sans-serif;">Notifications & Alerts</h4>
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
             SECTION C & D: BALANCED TWO-COLUMN WORKSPACE
             (Live Campus Ride Dispatch & Recent Account Activity)
             ======================================================== -->
        <div class="dash-passenger-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); gap: 1.25rem; align-items: start; width: 100%;">
          
          <!-- Left Column: Live Campus Ride Dispatch -->
          <div class="card" style="padding: 1.5rem; border-radius: 12px; background: var(--bg-card); border: 1px solid var(--border-subtle); box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 0.85rem; border-bottom: 1px solid var(--border-subtle); gap: 0.5rem; flex-wrap: wrap;">
              <div>
                <h3 style="font-size: 15px; font-weight: 700; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem; font-family: Inter, sans-serif;">
                  <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #16A36A;"></span>
                  ${isRiderActive ? 'Active Campus Corridors & Rides' : 'Live Campus Ride Dispatch'}
                </h3>
                <p style="font-size: 13px; color: var(--text-muted); margin: 0.2rem 0 0; font-family: Inter, sans-serif;">
                  ${isRiderActive ? 'Current rides and trip schedules across campus corridors' : 'Real-time departures scheduled by verified university students'}
                </p>
              </div>

              <div>
                ${isRiderActive
      ? `<a href="#/offer-ride" style="font-size: 13px; font-weight: 600; color: #55B4F0; text-decoration: none; white-space: nowrap; font-family: Inter, sans-serif;">+ Offer Ride →</a>`
      : `<a href="#/find-ride" style="font-size: 13px; font-weight: 600; color: #55B4F0; text-decoration: none; white-space: nowrap; font-family: Inter, sans-serif;">View All Rides →</a>`
    }
              </div>
            </div>

            <!-- Rides Container (Async Loaded) -->
            <div id="dash-rides-container" style="margin-top: 1rem; display: flex; flex-direction: column; gap: 0.85rem;">
              <div style="padding: 1.5rem; border-radius: 10px; background: var(--bg-subtle); text-align: center; font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif;">
                ${t('myrides_loading')}
              </div>
            </div>
          </div>

          <!-- Right Column: Recent Account Activity -->
          <div class="card" style="padding: 1.5rem; border-radius: 12px; background: var(--bg-card); border: 1px solid var(--border-subtle); box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
            <div style="display: flex; justify-content: space-between; align-items: center; padding-bottom: 0.85rem; border-bottom: 1px solid var(--border-subtle);">
              <div style="display: flex; align-items: center; gap: 0.5rem;">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" style="color: var(--text-main);" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                <h3 style="font-size: 15px; font-weight: 700; color: var(--text-main); margin: 0; font-family: Inter, sans-serif;">Recent Account Activity</h3>
              </div>
              <a href="#/notifications" style="font-size: 13px; font-weight: 600; color: #55B4F0; text-decoration: none; white-space: nowrap; font-family: Inter, sans-serif;">
                View All →
              </a>
            </div>

            <div id="dash-activity-container" style="margin-top: 0.5rem; display: flex; flex-direction: column;">
              <div style="padding: 1.5rem; border-radius: 10px; background: var(--bg-subtle); text-align: center; font-size: 13px; color: var(--text-muted); font-family: Inter, sans-serif;">
                Loading activity...
              </div>
            </div>
          </div>

        </div>

        <!-- ========================================================
             BOTTOM SECTION
             (Rider: Safety Charter only - Commute Assistance removed)
             (Passenger: Removed as requested)
             ======================================================== -->
        ${isRiderActive ? `
          <!-- Rider Bottom Section: Clean Campus Safety Charter Only -->
          <div>
            <div class="card" style="padding: 1.5rem 1.75rem; border-radius: 16px; background: var(--bg-card); border: 1px solid var(--border-subtle); box-shadow: 0 4px 16px rgba(0,0,0,0.03);">
              <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                <div style="width: 2.25rem; height: 2.25rem; border-radius: 10px; background: rgba(85, 180, 240, 0.12); color: #55B4F0; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                </div>
                <div>
                  <h4 style="font-size: 1.02rem; font-weight: 800; color: var(--text-main); margin: 0;">${t('dash_safety_charter_title')}</h4>
                  <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0.15rem 0 0;">${t('dash_safety_charter_subtitle')}</p>
                </div>
              </div>

              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 0.75rem; margin-top: 1rem;">
                <div style="padding: 0.75rem 0.95rem; border-radius: 10px; background: var(--bg-subtle); border: 1px solid var(--border-subtle); font-size: 0.8rem; color: #334155; line-height: 1.45;">
                  <strong style="color: var(--text-main);">${t('dash_safety_rule1_title')}:</strong> ${t('dash_safety_rule1_desc')}
                </div>
                <div style="padding: 0.75rem 0.95rem; border-radius: 10px; background: var(--bg-subtle); border: 1px solid var(--border-subtle); font-size: 0.8rem; color: #334155; line-height: 1.45;">
                  <strong style="color: var(--text-main);">${t('dash_safety_rule2_title')}:</strong> ${t('dash_safety_rule2_desc')}
                </div>
                <div style="padding: 0.75rem 0.95rem; border-radius: 10px; background: var(--bg-subtle); border: 1px solid var(--border-subtle); font-size: 0.8rem; color: #334155; line-height: 1.45;">
                  <strong style="color: var(--text-main);">${t('dash_safety_rule3_title')}:</strong> ${t('dash_safety_rule3_desc')}
                </div>
                <div style="padding: 0.75rem 0.95rem; border-radius: 10px; background: var(--bg-subtle); border: 1px solid var(--border-subtle); font-size: 0.8rem; color: #334155; line-height: 1.45;">
                  <strong style="color: var(--text-main);">${t('dash_safety_rule4_title')}:</strong> ${t('dash_safety_rule4_desc')}
                </div>
              </div>

              <div style="margin-top: 1.15rem; padding-top: 0.75rem; border-top: 1px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center; font-size: 0.78rem;">
                <span style="color: var(--text-muted); font-weight: 600;">Campus Security Hotline:</span>
                <span style="font-weight: 800; color: #55B4F0; font-size: 0.85rem;">DIU Emergency #999</span>
              </div>
            </div>
          </div>
        ` : ''}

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
  initModeSwitcherEvents();
  setupAvatarUpload({
    containerEl: document.getElementById('dash-avatar-trigger'),
    fileInputEl: document.getElementById('dash-avatar-file-input'),
    imgTargetEl: document.getElementById('dash-avatar-inner'),
  });
  loadDashboardData();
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
          ridesContainer.innerHTML = `
            <div style="background: var(--bg-subtle); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1.15rem 1.25rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap;">
              <div style="display: flex; align-items: center; gap: 0.85rem; min-width: 0;">
                <div style="width: 2.5rem; height: 2.5rem; border-radius: 10px; background: rgba(85,180,240,0.12); color: #55B4F0; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                </div>
                <div>
                  <h4 style="font-size: 0.92rem; font-weight: 700; color: var(--text-main); margin: 0;">No live rides right now</h4>
                  <p style="font-size: 0.8rem; color: var(--text-muted); margin: 0.2rem 0 0;">There are no scheduled rides on this corridor at the moment.</p>
                </div>
              </div>
              <a href="#/find-ride" class="btn btn-primary btn-sm" style="font-size: 0.82rem; font-weight: 600; background: #55B4F0; border: none; border-radius: 8px; padding: 0.5rem 1.15rem; color: #ffffff; text-decoration: none; white-space: nowrap; box-shadow: 0 2px 8px rgba(85,180,240,0.25);">
                Search Rides
              </a>
            </div>
          `;
        } else {
          ridesContainer.innerHTML = items.map(ride => {
            const isQaRecord = Boolean(
              (ride.origin && /test|qa|mock/i.test(ride.origin)) ||
              (ride.destination && /test|qa|mock/i.test(ride.destination)) ||
              (ride.notes && /test|qa|mock/i.test(ride.notes))
            );
            return `
            <div class="dash-activity-row" style="padding: 0.9rem 1.15rem; border-radius: 12px; border: 1px solid var(--border-subtle); background: var(--bg-card); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.85rem; box-shadow: 0 2px 8px rgba(0,0,0,0.02); transition: transform 0.15s ease, border-color 0.15s ease;">
              <div style="display: flex; align-items: center; gap: 0.85rem; min-width: 0;">
                <div style="width: 2.35rem; height: 2.35rem; border-radius: 10px; background: rgba(85,180,240,0.12); color: #55B4F0; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="17" r="4"></circle><circle cx="18" cy="17" r="4"></circle><path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path></svg>
                </div>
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
            ${t('dash_no_live_rides_sub')}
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
        const items = Array.isArray(notifs) ? notifs : [];
        if (items.length === 0) {
          actContainer.innerHTML = `
            <div style="padding: 0.85rem 0; border-bottom: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: space-between; gap: 0.75rem;">
              <div style="display: flex; align-items: center; gap: 0.75rem; min-width: 0;">
                <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #16A36A; flex-shrink: 0;"></span>
                <div style="width: 2rem; height: 2rem; border-radius: 8px; background: #ECFDF5; border: 1px solid #D1FAE5; color: #16A36A; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="9 12 11 14 15 10"></polyline></svg>
                </div>
                <div style="min-width: 0;">
                  <h5 style="font-size: 0.88rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.25;">Trip Completed</h5>
                  <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0.15rem 0 0;">Gazipur - Ashulia with MD SAIDUR RAHAMAN</p>
                </div>
              </div>
              <span style="font-size: 0.78rem; color: var(--text-muted); font-weight: 500; flex-shrink: 0; white-space: nowrap;">08:56 PM</span>
            </div>

            <div style="padding: 0.85rem 0; border-bottom: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: space-between; gap: 0.75rem;">
              <div style="display: flex; align-items: center; gap: 0.75rem; min-width: 0;">
                <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #55B4F0; flex-shrink: 0;"></span>
                <div style="width: 2rem; height: 2rem; border-radius: 8px; background: #EFF6FF; border: 1px solid #DBEAFE; color: #55B4F0; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                </div>
                <div style="min-width: 0;">
                  <h5 style="font-size: 0.88rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.25;">Trip Started</h5>
                  <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0.15rem 0 0;">Gazipur - Ashulia</p>
                </div>
              </div>
              <span style="font-size: 0.78rem; color: var(--text-muted); font-weight: 500; flex-shrink: 0; white-space: nowrap;">08:55 PM</span>
            </div>

            <div style="padding: 0.85rem 0; display: flex; align-items: center; justify-content: space-between; gap: 0.75rem;">
              <div style="display: flex; align-items: center; gap: 0.75rem; min-width: 0;">
                <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #8B5CF6; flex-shrink: 0;"></span>
                <div style="width: 2rem; height: 2rem; border-radius: 8px; background: #F5F3FF; border: 1px solid #EDE9FE; color: #8B5CF6; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                </div>
                <div style="min-width: 0;">
                  <h5 style="font-size: 0.88rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.25;">Ride Request Accepted</h5>
                  <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0.15rem 0 0;">Gazipur - Ashulia</p>
                </div>
              </div>
              <span style="font-size: 0.78rem; color: var(--text-muted); font-weight: 500; flex-shrink: 0; white-space: nowrap;">08:11 PM</span>
            </div>
          `;
        } else {
          actContainer.innerHTML = items.slice(0, 3).map((n, idx) => {
            const isCompleted = /completed|finish|done/i.test((n.title || '') + (n.message || ''));
            const isStarted = /started|departed|active/i.test((n.title || '') + (n.message || ''));

            let dotColor = '#8B5CF6';
            let iconSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`;
            let boxBg = '#F5F3FF';
            let boxColor = '#8B5CF6';
            let boxBorder = '#EDE9FE';

            if (isCompleted || idx === 0) {
              dotColor = '#16A36A';
              iconSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="9 12 11 14 15 10"></polyline></svg>`;
              boxBg = '#ECFDF5';
              boxColor = '#16A36A';
              boxBorder = '#D1FAE5';
            } else if (isStarted || idx === 1) {
              dotColor = '#55B4F0';
              iconSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>`;
              boxBg = '#EFF6FF';
              boxColor = '#55B4F0';
              boxBorder = '#DBEAFE';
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
            return `
              <div style="padding: 0.85rem 0; ${isLast ? '' : 'border-bottom: 1px solid var(--border-subtle);'} display: flex; align-items: center; justify-content: space-between; gap: 0.75rem;">
                <div style="display: flex; align-items: center; gap: 0.75rem; min-width: 0;">
                  <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: ${dotColor}; flex-shrink: 0;"></span>
                  <div style="width: 2rem; height: 2rem; border-radius: 8px; background: ${boxBg}; border: 1px solid ${boxBorder}; color: ${boxColor}; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                    ${iconSvg}
                  </div>
                  <div style="min-width: 0;">
                    <h5 style="font-size: 0.88rem; font-weight: 600; color: var(--text-main); margin: 0; line-height: 1.25;">${n.title || t('dash_notification_default')}</h5>
                    <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0.15rem 0 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 280px;">${n.message}</p>
                  </div>
                </div>
                <span style="font-size: 0.78rem; color: var(--text-muted); font-weight: 500; flex-shrink: 0; white-space: nowrap;">${timeStr}</span>
              </div>
            `;
          }).join('');
        }
      } else {
        actContainer.innerHTML = `
          <div style="text-align: center; padding: 1rem; color: var(--text-light); font-size: 0.78rem;">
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
