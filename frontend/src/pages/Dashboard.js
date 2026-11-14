/**
 * Varsity Chaka - Modern SaaS User Dashboard
 * 
 * Re-architected into a high-value university mobility command center.
 * Features:
 *  - SaaS Hero Welcome with Profile Completion progress & Quick Action shortcuts
 *  - 4 Dynamic Mobility Metric Stat Cards (Offered, Taken, Community Rating, Institutional Vetting)
 *  - Rapid Action Launchpad (Find Ride, Offer Ride, Active Trips, Fleet Registry)
 *  - Active / Next Confirmed Trip Banner (one-touch navigation to active rides)
 *  - Live Scheduled Campus Mobility Feed with real-time status badges & seat counts
 *  - Live Activity & Security Notifications stream
 *  - Popular Campus Corridors quick-filter chips
 *  - Institutional Safety Charter widget
 * 
 * Preserves 100% existing authentication, real backend API integrations, dark mode styling, and bilingual i18n parity.
 */

import { getUser, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";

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
  const isRiderOrAdmin = ['rider', 'admin', 'superadmin', 'super_admin'].includes(role);
  const fullName = user.full_name || user.username || t('dash_user');
  const university = user.university_name || 'Daffodil International University (DIU)';
  const campus = user.campus || 'Smart City, Ashulia';
  const department = user.department ? `${user.department} • ` : '';

  // Determine profile completion score
  let completionPoints = 40; // baseline for registered account
  if (user.phone) completionPoints += 20;
  if (user.student_id) completionPoints += 20;
  if (user.is_verified) completionPoints += 20;

  return `
    <div class="dashboard-page" style="padding: 2rem 0 4rem;">
      <div class="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8" style="max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 2rem;">
        
        <!-- ==========================================
             ROW 1: SAAS MOBILITY HERO COMMAND BANNER
             ========================================== -->
        <div class="dash-hero relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10 shadow-xl border border-white/10 text-white" style="position: relative; overflow: hidden; border-radius: 1.5rem; padding: 2rem; color: #fff;">
          <div class="dash-hero-glow"></div>
          
          <div class="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6" style="position: relative; z-index: 2; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1.5rem;">
            <!-- Left: Avatar, Name & Institutional Vetting -->
            <div class="flex items-start sm:items-center gap-5" style="display: flex; align-items: center; gap: 1.25rem;">
              <div class="relative flex-shrink-0" style="position: relative;">
                <div class="dash-avatar-ring w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white/15 backdrop-blur-md p-1 shadow-inner flex items-center justify-center border border-white/20" style="width: 5rem; height: 5rem; border-radius: 1.25rem; display: flex; align-items: center; justify-content: center;">
                  <div class="w-full h-full rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white text-2xl sm:text-3xl font-extrabold shadow-md" style="width: 100%; height: 100%; border-radius: 1rem; display: flex; align-items: center; justify-content: center; font-size: 2rem; font-weight: 800; background: linear-gradient(135deg, #059669, #0d9488);">
                    ${fullName.charAt(0).toUpperCase()}
                  </div>
                </div>
                <span class="absolute -bottom-1 -right-1 w-6 h-6 rounded-full ${user.is_verified ? 'bg-emerald-400 border-2 border-slate-900 text-slate-900' : 'bg-amber-400 border-2 border-slate-900 text-slate-900'} flex items-center justify-center text-xs font-black shadow" style="position: absolute; bottom: -4px; right: -4px; width: 1.5rem; height: 1.5rem; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 0.75rem; background: ${user.is_verified ? '#10b981' : '#f59e0b'}; color: #0f172a;" title="${user.is_verified ? 'Verified Member' : 'Pending Verification'}">
                  ${user.is_verified ? '✓' : '!'}
                </span>
              </div>

              <div class="space-y-1.5" style="display: flex; flex-direction: column; gap: 0.35rem;">
                <div class="flex flex-wrap items-center gap-2.5" style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                  <span class="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-white/20 text-white border border-white/20 backdrop-blur-sm" style="padding: 0.15rem 0.65rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 700; background: rgba(255,255,255,0.2);">
                    ${t(`dash_role_${role}`) || role.toUpperCase()}
                  </span>
                  ${user.is_verified 
                    ? `<span style="display: inline-flex; align-items: center; gap: 0.25rem; padding: 0.15rem 0.65rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; background: rgba(16,185,129,0.25); color: #a7f3d0; border: 1px solid rgba(16,185,129,0.3);">
                        ✓ ${t('dash_verified_badge')}
                      </span>`
                    : `<span style="display: inline-flex; align-items: center; gap: 0.25rem; padding: 0.15rem 0.65rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; background: rgba(245,158,11,0.25); color: #fde68a; border: 1px solid rgba(245,158,11,0.3);">
                        ⚠ ${t('dash_pending_badge')}
                      </span>`
                  }
                </div>
                <h1 style="font-size: 1.85rem; font-weight: 800; color: #fff; margin: 0; line-height: 1.2;">
                  ${t('dash_greeting')}, <span style="color: #6ee7b7;">${fullName}</span>!
                </h1>
                <p style="font-size: 0.9rem; color: #e2e8f0; margin: 0; display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap;">
                  <span>🏫 ${department}${university}</span>
                  <span style="opacity: 0.5;">•</span>
                  <span style="color: #a7f3d0;">📍 ${campus}</span>
                </p>
              </div>
            </div>

            <!-- Right: High-Impact Launch Buttons -->
            <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
              <a href="#/find-ride" class="dash-btn-find" style="display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1.4rem; border-radius: 0.75rem; font-weight: 700; color: #fff; text-decoration: none; font-size: 0.95rem;">
                🔍 <span>${t('dash_btn_find_ride')}</span>
              </a>

              ${isRiderOrAdmin ? `
                <a href="#/offer-ride" class="dash-btn-offer" style="display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1.4rem; border-radius: 0.75rem; font-weight: 700; color: #fff; text-decoration: none; font-size: 0.95rem;">
                  ➕ <span>${t('dash_btn_offer_ride')}</span>
                </a>
              ` : `
                <a href="#/become-rider" class="dash-btn-offer" style="display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1.4rem; border-radius: 0.75rem; font-weight: 700; color: #fff; text-decoration: none; font-size: 0.95rem;">
                  🏍️ <span>${t('dash_btn_become_rider')}</span>
                </a>
              `}
            </div>
          </div>

          <!-- Bottom Sub-Bar: Profile Completion Tracker -->
          <div style="position: relative; z-index: 2; margin-top: 1.5rem; padding-top: 1.25rem; border-top: 1px solid rgba(255,255,255,0.15); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; font-size: 0.85rem; color: #e2e8f0;">
            <div style="display: flex; align-items: center; gap: 0.75rem;">
              <span style="font-weight: 600; color: #fff;">${t('dash_profile_completion')}:</span>
              <div style="width: 130px; background: rgba(255,255,255,0.2); border-radius: 9999px; height: 8px; overflow: hidden;">
                <div style="background: linear-gradient(90deg, #34d399, #2dd4bf); height: 100%; border-radius: 9999px; width: ${completionPoints}%;"></div>
              </div>
              <span style="font-weight: 800; color: #6ee7b7;">${completionPoints}%</span>
            </div>
            
            <div style="display: flex; align-items: center; gap: 0.75rem;">
              <a href="#/profile" style="color: #6ee7b7; text-decoration: underline; font-weight: 600;">
                ${completionPoints < 100 ? t('dash_complete_profile') : t('dash_edit_profile')} →
              </a>
              <span style="opacity: 0.4;">•</span>
              <span>${t('dash_safety_verified_label')}</span>
            </div>
          </div>
        </div>

        <!-- ==========================================
             ROW 2: USER MOBILITY KPI STATS GRID (4 Cards)
             ========================================== -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.25rem;">
          
          <!-- Card 1: Rides Offered / Shared -->
          <div class="dash-stat-card card" style="padding: 1.35rem; display: flex; align-items: center; gap: 1rem;">
            <div style="width: 3.25rem; height: 3.25rem; border-radius: 1rem; background: rgba(16,185,129,0.12); color: #10b981; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; flex-shrink: 0;">
              🏍️
            </div>
            <div style="min-width: 0; flex: 1;">
              <p style="font-size: 0.75rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.05em; margin: 0;">${t('dash_stat_rides_offered')}</p>
              <h3 id="stat-rides-offered" style="font-size: 1.65rem; font-weight: 900; color: var(--text-main); margin: 0.2rem 0 0;">
                <span style="color: var(--text-light); opacity: 0.6;">...</span>
              </h3>
              <p style="font-size: 0.75rem; color: #10b981; font-weight: 600; margin: 0.2rem 0 0;">
                ↑ ${isRiderOrAdmin ? t('dash_as_captain') : t('dash_rider_eligible')}
              </p>
            </div>
          </div>

          <!-- Card 2: Trips Taken (Passenger) -->
          <div class="dash-stat-card card" style="padding: 1.35rem; display: flex; align-items: center; gap: 1rem;">
            <div style="width: 3.25rem; height: 3.25rem; border-radius: 1rem; background: rgba(20,184,166,0.12); color: #14b8a6; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; flex-shrink: 0;">
              🎒
            </div>
            <div style="min-width: 0; flex: 1;">
              <p style="font-size: 0.75rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.05em; margin: 0;">${t('dash_stat_trips_taken')}</p>
              <h3 id="stat-trips-taken" style="font-size: 1.65rem; font-weight: 900; color: var(--text-main); margin: 0.2rem 0 0;">
                <span style="color: var(--text-light); opacity: 0.6;">...</span>
              </h3>
              <p style="font-size: 0.75rem; color: #14b8a6; font-weight: 600; margin: 0.2rem 0 0;">
                ${t('dash_commute_shared')}
              </p>
            </div>
          </div>

          <!-- Card 3: Community Trust Rating -->
          <div class="dash-stat-card card" style="padding: 1.35rem; display: flex; align-items: center; gap: 1rem;">
            <div style="width: 3.25rem; height: 3.25rem; border-radius: 1rem; background: rgba(245,158,11,0.12); color: #f59e0b; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; flex-shrink: 0;">
              ⭐
            </div>
            <div style="min-width: 0; flex: 1;">
              <p style="font-size: 0.75rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.05em; margin: 0;">${t('dash_stat_community_rating')}</p>
              <h3 id="stat-rating" style="font-size: 1.65rem; font-weight: 900; color: var(--text-main); margin: 0.2rem 0 0; display: flex; align-items: baseline; gap: 0.25rem;">
                <span>${user.rating ? Number(user.rating).toFixed(1) : '5.0'}</span>
                <span style="font-size: 0.8rem; font-weight: 600; color: var(--text-light);">/ 5.0</span>
              </h3>
              <p style="font-size: 0.75rem; color: #f59e0b; font-weight: 600; margin: 0.2rem 0 0;">
                ★ ★ ★ ★ ★ ${t('dash_trust_level')}
              </p>
            </div>
          </div>

          <!-- Card 4: Safety & Vetting Status -->
          <div class="dash-stat-card card" style="padding: 1.35rem; display: flex; align-items: center; gap: 1rem;">
            <div style="width: 3.25rem; height: 3.25rem; border-radius: 1rem; background: ${user.is_verified ? 'rgba(16,185,129,0.12)' : 'rgba(245,158,11,0.12)'}; color: ${user.is_verified ? '#10b981' : '#f59e0b'}; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; flex-shrink: 0;">
              🛡️
            </div>
            <div style="min-width: 0; flex: 1;">
              <p style="font-size: 0.75rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.05em; margin: 0;">${t('dash_stat_safety_status')}</p>
              <h3 style="font-size: 1.35rem; font-weight: 900; color: ${user.is_verified ? '#10b981' : '#f59e0b'}; margin: 0.2rem 0 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                ${user.is_verified ? t('dash_verified_status') : t('dash_pending_review')}
              </h3>
              <p style="font-size: 0.75rem; color: var(--text-light); font-weight: 500; margin: 0.2rem 0 0;">
                ${user.student_id ? `ID: ${user.student_id}` : t('dash_id_pending')}
              </p>
            </div>
          </div>

        </div>

        <!-- ==========================================
             ROW 3: QUICK ACTIONS COMMAND CENTER (4 Cards)
             ========================================== -->
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h2 style="font-size: 1.25rem; font-weight: 800; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;">
              <span style="width: 0.6rem; height: 0.6rem; border-radius: 50%; background: #10b981;"></span>
              ${t('dash_quick_action_hub')}
            </h2>
            <span style="font-size: 0.8rem; color: var(--text-light); font-weight: 600;">${t('dash_one_touch_dispatch')}</span>
          </div>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.25rem;">
            <!-- Action 1: Find a Ride -->
            <a href="#/find-ride" class="dash-action-card card" style="padding: 1.5rem; text-decoration: none; display: flex; flex-direction: column; justify-content: space-between;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <div style="width: 3rem; height: 3rem; border-radius: 0.75rem; background: rgba(16,185,129,0.12); color: #10b981; display: flex; align-items: center; justify-content: center; font-size: 1.35rem;">
                  🔍
                </div>
                <span class="badge" style="background: rgba(16,185,129,0.12); color: #10b981; font-weight: 700; font-size: 0.7rem;">${t('dash_action_passenger_badge')}</span>
              </div>
              <div style="margin-top: 1rem;">
                <h4 style="font-size: 1.05rem; font-weight: 800; color: var(--text-main); margin: 0;">${t('dash_action_find_title')}</h4>
                <p style="font-size: 0.8rem; color: var(--text-light); margin: 0.35rem 0 0;">${t('dash_action_find_desc')}</p>
              </div>
              <div style="margin-top: 1.25rem; padding-top: 0.75rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; font-weight: 700; color: #10b981;">
                <span>${t('dash_action_search_corridors')}</span>
                <span>→</span>
              </div>
            </a>

            <!-- Action 2: Offer a Ride / Register Bike -->
            ${isRiderOrAdmin ? `
              <a href="#/offer-ride" class="dash-action-card card" style="padding: 1.5rem; text-decoration: none; display: flex; flex-direction: column; justify-content: space-between;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <div style="width: 3rem; height: 3rem; border-radius: 0.75rem; background: rgba(245,158,11,0.12); color: #f59e0b; display: flex; align-items: center; justify-content: center; font-size: 1.35rem;">
                    ➕
                  </div>
                  <span class="badge" style="background: rgba(245,158,11,0.12); color: #f59e0b; font-weight: 700; font-size: 0.7rem;">${t('dash_action_rider_badge')}</span>
                </div>
                <div style="margin-top: 1rem;">
                  <h4 style="font-size: 1.05rem; font-weight: 800; color: var(--text-main); margin: 0;">${t('dash_action_offer_title')}</h4>
                  <p style="font-size: 0.8rem; color: var(--text-light); margin: 0.35rem 0 0;">${t('dash_action_offer_desc')}</p>
                </div>
                <div style="margin-top: 1.25rem; padding-top: 0.75rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; font-weight: 700; color: #f59e0b;">
                  <span>${t('dash_action_post_schedule')}</span>
                  <span>→</span>
                </div>
              </a>
            ` : `
              <a href="#/become-rider" class="dash-action-card card" style="padding: 1.5rem; text-decoration: none; display: flex; flex-direction: column; justify-content: space-between;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <div style="width: 3rem; height: 3rem; border-radius: 0.75rem; background: rgba(20,184,166,0.12); color: #14b8a6; display: flex; align-items: center; justify-content: center; font-size: 1.35rem;">
                    ⚡
                  </div>
                  <span class="badge" style="background: rgba(20,184,166,0.12); color: #14b8a6; font-weight: 700; font-size: 0.7rem;">${t('dash_action_earn_badge')}</span>
                </div>
                <div style="margin-top: 1rem;">
                  <h4 style="font-size: 1.05rem; font-weight: 800; color: var(--text-main); margin: 0;">${t('dash_action_become_title')}</h4>
                  <p style="font-size: 0.8rem; color: var(--text-light); margin: 0.35rem 0 0;">${t('dash_action_become_desc')}</p>
                </div>
                <div style="margin-top: 1.25rem; padding-top: 0.75rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; font-weight: 700; color: #14b8a6;">
                  <span>${t('dash_action_apply_now')}</span>
                  <span>→</span>
                </div>
              </a>
            `}

            <!-- Action 3: My Trips Management -->
            <a href="#/my-rides" class="dash-action-card card" style="padding: 1.5rem; text-decoration: none; display: flex; flex-direction: column; justify-content: space-between;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <div style="width: 3rem; height: 3rem; border-radius: 0.75rem; background: rgba(99,102,241,0.12); color: #6366f1; display: flex; align-items: center; justify-content: center; font-size: 1.35rem;">
                  📋
                </div>
                <span class="badge" style="background: rgba(99,102,241,0.12); color: #6366f1; font-weight: 700; font-size: 0.7rem;">${t('dash_action_history_badge')}</span>
              </div>
              <div style="margin-top: 1rem;">
                <h4 style="font-size: 1.05rem; font-weight: 800; color: var(--text-main); margin: 0;">${t('dash_action_my_rides_title')}</h4>
                <p style="font-size: 0.8rem; color: var(--text-light); margin: 0.35rem 0 0;">${t('dash_action_my_rides_desc')}</p>
              </div>
              <div style="margin-top: 1.25rem; padding-top: 0.75rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; font-weight: 700; color: #6366f1;">
                <span>${t('dash_action_view_trips')}</span>
                <span>→</span>
              </div>
            </a>

            <!-- Action 4: Fleet or Safety Charter -->
            ${isRiderOrAdmin ? `
              <a href="#/motorcycles" class="dash-action-card card" style="padding: 1.5rem; text-decoration: none; display: flex; flex-direction: column; justify-content: space-between;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <div style="width: 3rem; height: 3rem; border-radius: 0.75rem; background: rgba(14,165,233,0.12); color: #0ea5e9; display: flex; align-items: center; justify-content: center; font-size: 1.35rem;">
                    🛵
                  </div>
                  <span class="badge" style="background: rgba(14,165,233,0.12); color: #0ea5e9; font-weight: 700; font-size: 0.7rem;">${t('dash_action_fleet_badge')}</span>
                </div>
                <div style="margin-top: 1rem;">
                  <h4 style="font-size: 1.05rem; font-weight: 800; color: var(--text-main); margin: 0;">${t('dash_action_fleet_title')}</h4>
                  <p style="font-size: 0.8rem; color: var(--text-light); margin: 0.35rem 0 0;">${t('dash_action_fleet_desc')}</p>
                </div>
                <div style="margin-top: 1.25rem; padding-top: 0.75rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; font-weight: 700; color: #0ea5e9;">
                  <span>${t('dash_action_manage_fleet')}</span>
                  <span>→</span>
                </div>
              </a>
            ` : `
              <a href="#/safety" class="dash-action-card card" style="padding: 1.5rem; text-decoration: none; display: flex; flex-direction: column; justify-content: space-between;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <div style="width: 3rem; height: 3rem; border-radius: 0.75rem; background: rgba(168,85,247,0.12); color: #a855f7; display: flex; align-items: center; justify-content: center; font-size: 1.35rem;">
                    🛡️
                  </div>
                  <span class="badge" style="background: rgba(168,85,247,0.12); color: #a855f7; font-weight: 700; font-size: 0.7rem;">${t('dash_action_charter_badge')}</span>
                </div>
                <div style="margin-top: 1rem;">
                  <h4 style="font-size: 1.05rem; font-weight: 800; color: var(--text-main); margin: 0;">${t('dash_action_charter_title')}</h4>
                  <p style="font-size: 0.8rem; color: var(--text-light); margin: 0.35rem 0 0;">${t('dash_action_charter_desc')}</p>
                </div>
                <div style="margin-top: 1.25rem; padding-top: 0.75rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; font-weight: 700; color: #a855f7;">
                  <span>${t('dash_action_view_rules')}</span>
                  <span>→</span>
                </div>
              </a>
            `}
          </div>
        </div>

        <!-- ==========================================
             ROW 4: ACTIVE TRIP ALERT (DYNAMIC BANNER)
             ========================================== -->
        <div id="dash-next-trip-container"></div>

        <!-- ==========================================
             ROW 5: MAIN WORKSPACE TWO-COLUMN SPLIT
             ========================================== -->
        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 2rem;" class="dash-two-col-layout">
          
          <!-- LEFT 2 COLUMNS: LIVE DISPATCH & SCHEDULED RIDES -->
          <div style="display: flex; flex-direction: column; gap: 1.75rem;">
            
            <!-- Live Available Campus Rides -->
            <div class="card" style="padding: 1.75rem;">
              <div style="display: flex; justify-content: space-between; align-items: center; padding-bottom: 1.25rem; border-bottom: 1px solid var(--border-subtle); flex-wrap: wrap; gap: 0.5rem;">
                <div>
                  <h3 style="font-size: 1.15rem; font-weight: 800; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem;">
                    <span style="display: inline-block; width: 0.65rem; height: 0.65rem; border-radius: 50%; background: #10b981;"></span>
                    ${t('dash_live_rides_heading')}
                  </h3>
                  <p style="font-size: 0.8rem; color: var(--text-light); margin: 0.25rem 0 0;">${t('dash_live_rides_subheading')}</p>
                </div>

                <div>
                  <a href="#/find-ride" style="font-size: 0.85rem; font-weight: 700; color: #10b981; text-decoration: none;">
                    ${t('dash_view_all_rides')} →
                  </a>
                </div>
              </div>

              <!-- Rides Container (Async Loaded) -->
              <div id="dash-rides-container" style="margin-top: 1.25rem; display: flex; flex-direction: column; gap: 1rem;">
                <!-- Skeleton Loader -->
                <div style="padding: 1.25rem; border-radius: 1rem; background: var(--bg-subtle); opacity: 0.6; text-align: center;">
                  ${t('myrides_loading')}
                </div>
              </div>
            </div>

            <!-- Recent Notifications / Activity Feed -->
            <div class="card" style="padding: 1.75rem;">
              <div style="display: flex; justify-content: space-between; align-items: center; padding-bottom: 1rem; border-bottom: 1px solid var(--border-subtle);">
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                  <span>🔔</span>
                  <h3 style="font-size: 1.05rem; font-weight: 800; color: var(--text-main); margin: 0;">${t('dash_recent_activity_title')}</h3>
                </div>
                <a href="#/notifications" style="font-size: 0.8rem; font-weight: 600; color: var(--text-light); text-decoration: none;">
                  ${t('dash_all_alerts')} →
                </a>
              </div>

              <div id="dash-activity-container" style="margin-top: 1rem; display: flex; flex-direction: column; gap: 0.75rem;">
                <div style="padding: 1rem; border-radius: 0.75rem; background: var(--bg-subtle); opacity: 0.6; text-align: center; font-size: 0.85rem;">
                  ...
                </div>
              </div>
            </div>

          </div>

          <!-- RIGHT 1 COLUMN: CORRIDORS, SAFETY & CAMPUS DIRECTORY -->
          <div style="display: flex; flex-direction: column; gap: 1.75rem;">
            
            <!-- Widget 1: Popular Campus Corridors -->
            <div class="card" style="padding: 1.5rem;">
              <div style="padding-bottom: 0.75rem; border-bottom: 1px solid var(--border-subtle);">
                <h3 style="font-size: 0.85rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.4rem;">
                  🗺️ ${t('dash_popular_corridors_title')}
                </h3>
              </div>
              <p style="font-size: 0.78rem; color: var(--text-light); margin: 0.5rem 0 1rem;">${t('dash_corridors_subtext')}</p>

              <div style="display: flex; flex-direction: column; gap: 0.65rem;">
                <!-- Corridor 1: Mirpur 10 <-> DIU Smart City -->
                <a href="#/find-ride" class="dash-corridor-item" style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 1rem; border-radius: 0.75rem; border: 1px solid var(--border-subtle); text-decoration: none;">
                  <div style="min-width: 0;">
                    <p style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin: 0;">
                      Mirpur 10 ⇄ DIU Smart City
                    </p>
                    <p style="font-size: 0.72rem; color: var(--text-light); margin: 0.15rem 0 0;">Via Birulia Bridge • ~25 min</p>
                  </div>
                  <span style="font-size: 0.82rem; font-weight: 800; color: #10b981; margin-left: 0.5rem;">৳40-50</span>
                </a>

                <!-- Corridor 2: Uttara House Building <-> DIU Smart City -->
                <a href="#/find-ride" class="dash-corridor-item" style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 1rem; border-radius: 0.75rem; border: 1px solid var(--border-subtle); text-decoration: none;">
                  <div style="min-width: 0;">
                    <p style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin: 0;">
                      Uttara (Azampur) ⇄ DIU Smart City
                    </p>
                    <p style="font-size: 0.72rem; color: var(--text-light); margin: 0.15rem 0 0;">Via Abdullahpur - Ashulia • ~30 min</p>
                  </div>
                  <span style="font-size: 0.82rem; font-weight: 800; color: #10b981; margin-left: 0.5rem;">৳50-60</span>
                </a>

                <!-- Corridor 3: Dhanmondi 27 <-> DIU Smart City -->
                <a href="#/find-ride" class="dash-corridor-item" style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 1rem; border-radius: 0.75rem; border: 1px solid var(--border-subtle); text-decoration: none;">
                  <div style="min-width: 0;">
                    <p style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin: 0;">
                      Dhanmondi ⇄ DIU Smart City
                    </p>
                    <p style="font-size: 0.72rem; color: var(--text-light); margin: 0.15rem 0 0;">Via Gabtoli - Savar Link • ~45 min</p>
                  </div>
                  <span style="font-size: 0.82rem; font-weight: 800; color: #10b981; margin-left: 0.5rem;">৳70-90</span>
                </a>

                <!-- Corridor 4: Mohakhali / Banani <-> DIU Smart City -->
                <a href="#/find-ride" class="dash-corridor-item" style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 1rem; border-radius: 0.75rem; border: 1px solid var(--border-subtle); text-decoration: none;">
                  <div style="min-width: 0;">
                    <p style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); margin: 0;">
                      Mohakhali ⇄ DIU Smart City
                    </p>
                    <p style="font-size: 0.72rem; color: var(--text-light); margin: 0.15rem 0 0;">Via ECB Chattar - Mirpur DOHS</p>
                  </div>
                  <span style="font-size: 0.82rem; font-weight: 800; color: #10b981; margin-left: 0.5rem;">৳60-75</span>
                </a>
              </div>
            </div>

            <!-- Widget 2: Institutional Safety Charter -->
            <div class="card" style="padding: 1.5rem; background: linear-gradient(135deg, rgba(16,185,129,0.06), rgba(20,184,166,0.04)); border: 1px solid rgba(16,185,129,0.25);">
              <div style="display: flex; align-items: center; gap: 0.75rem;">
                <div style="width: 2.5rem; height: 2.5rem; border-radius: 0.75rem; background: #10b981; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 1.25rem;">
                  🛡️
                </div>
                <div>
                  <h4 style="font-size: 0.95rem; font-weight: 800; color: var(--text-main); margin: 0;">${t('dash_safety_charter_title')}</h4>
                  <p style="font-size: 0.75rem; color: var(--text-light); margin: 0.15rem 0 0;">${t('dash_safety_charter_subtitle')}</p>
                </div>
              </div>

              <ul style="margin: 1rem 0 0; padding-left: 0; list-style: none; display: flex; flex-direction: column; gap: 0.65rem; font-size: 0.78rem; color: var(--text-main);">
                <li style="display: flex; align-items: flex-start; gap: 0.4rem;">
                  <span style="color: #10b981; font-weight: 800;">✓</span>
                  <span><strong>${t('dash_safety_rule1_title')}:</strong> ${t('dash_safety_rule1_desc')}</span>
                </li>
                <li style="display: flex; align-items: flex-start; gap: 0.4rem;">
                  <span style="color: #10b981; font-weight: 800;">✓</span>
                  <span><strong>${t('dash_safety_rule2_title')}:</strong> ${t('dash_safety_rule2_desc')}</span>
                </li>
                <li style="display: flex; align-items: flex-start; gap: 0.4rem;">
                  <span style="color: #10b981; font-weight: 800;">✓</span>
                  <span><strong>${t('dash_safety_rule3_title')}:</strong> ${t('dash_safety_rule3_desc')}</span>
                </li>
                <li style="display: flex; align-items: flex-start; gap: 0.4rem;">
                  <span style="color: #10b981; font-weight: 800;">✓</span>
                  <span><strong>${t('dash_safety_rule4_title')}:</strong> ${t('dash_safety_rule4_desc')}</span>
                </li>
              </ul>

              <div style="margin-top: 1.25rem; padding-top: 0.75rem; border-top: 1px solid rgba(16,185,129,0.15); display: flex; justify-content: space-between; align-items: center; font-size: 0.75rem;">
                <span style="color: var(--text-light); font-weight: 600;">Campus Hotline:</span>
                <span style="font-weight: 800; color: #10b981;">DIU Security #999</span>
              </div>
            </div>

            <!-- Widget 3: Need Help / Captain Support -->
            <div class="card" style="padding: 1.5rem; text-align: center;">
              <div style="font-size: 2rem; margin-bottom: 0.5rem;">💬</div>
              <h4 style="font-size: 0.95rem; font-weight: 800; color: var(--text-main); margin: 0;">${t('dash_support_title')}</h4>
              <p style="font-size: 0.78rem; color: var(--text-light); margin: 0.35rem 0 1rem;">${t('dash_support_desc')}</p>
              <a href="#/contact" class="btn btn-outline btn-sm" style="width: 100%; display: block; text-align: center;">
                ${t('dash_support_btn')}
              </a>
            </div>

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
  loadDashboardData();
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
      const booked = data.booked_rides || [];

      const offeredEl = document.getElementById('stat-rides-offered');
      const takenEl = document.getElementById('stat-trips-taken');

      if (offeredEl) offeredEl.innerText = offered.length;
      if (takenEl) takenEl.innerText = booked.length;

      // Render Active / Next Upcoming Trip if present
      renderActiveTripBanner(offered, booked);
    } else {
      const offeredEl = document.getElementById('stat-rides-offered');
      const takenEl = document.getElementById('stat-trips-taken');
      if (offeredEl) offeredEl.innerText = '0';
      if (takenEl) takenEl.innerText = '0';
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
            <div style="text-align: center; padding: 2.5rem 1rem; border: 1px dashed var(--border-subtle); border-radius: 1rem;">
              <div style="font-size: 2rem; margin-bottom: 0.5rem; opacity: 0.6;">🏍️</div>
              <p style="font-size: 0.9rem; font-weight: 700; color: var(--text-main); margin: 0;">${t('dash_no_live_rides_title')}</p>
              <p style="font-size: 0.78rem; color: var(--text-light); margin: 0.25rem 0 1rem;">${t('dash_no_live_rides_sub')}</p>
              <a href="#/find-ride" class="btn btn-primary btn-sm">
                ${t('dash_explore_routes_btn')}
              </a>
            </div>
          `;
        } else {
          ridesContainer.innerHTML = items.map(ride => `
            <div class="dash-activity-row" style="padding: 1rem 1.25rem; border-radius: 1rem; border: 1px solid var(--border-subtle); background: var(--bg-subtle); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
              <div style="display: flex; align-items: center; gap: 1rem; min-width: 0;">
                <div style="width: 2.5rem; height: 2.5rem; border-radius: 0.75rem; background: rgba(16,185,129,0.12); color: #10b981; display: flex; align-items: center; justify-content: center; font-size: 1.25rem; flex-shrink: 0;">
                  🏍️
                </div>
                <div style="min-width: 0;">
                  <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                    <h4 style="font-size: 0.92rem; font-weight: 800; color: var(--text-main); margin: 0;">
                      ${ride.origin} → ${ride.destination}
                    </h4>
                    <span class="badge" style="background: rgba(16,185,129,0.12); color: #10b981; font-weight: 700; font-size: 0.68rem;">
                      ${ride.status || 'SCHEDULED'}
                    </span>
                  </div>
                  <div style="display: flex; align-items: center; gap: 0.75rem; font-size: 0.78rem; color: var(--text-light); margin-top: 0.25rem; flex-wrap: wrap;">
                    <span>⏰ ${formatDate(ride.departure_time)}</span>
                    <span>•</span>
                    <span style="color: #10b981; font-weight: 600;">👤 ${ride.rider_name || 'DIU Captain'}</span>
                    <span>•</span>
                    <span>${ride.available_seats} ${t('dash_seats_left')}</span>
                  </div>
                </div>
              </div>

              <div style="display: flex; align-items: center; gap: 1rem; flex-shrink: 0;">
                <span style="font-size: 1.1rem; font-weight: 900; color: var(--text-main);">
                  ৳${ride.estimated_fare || '0'}
                </span>
                <a href="#/rides/${ride.id}" class="btn btn-primary btn-sm" style="padding: 0.4rem 0.85rem; font-size: 0.8rem;">
                  ${t('dash_view_btn')}
                </a>
              </div>
            </div>
          `).join('');
        }
      } else {
        ridesContainer.innerHTML = `
          <div style="text-align: center; padding: 2rem; color: var(--text-light); font-size: 0.85rem;">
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
            <div style="text-align: center; padding: 1.5rem; color: var(--text-light); font-size: 0.82rem;">
              <p style="margin: 0;">${t('dash_no_recent_activity')}</p>
            </div>
          `;
        } else {
          actContainer.innerHTML = items.slice(0, 3).map(n => `
            <div style="padding: 0.85rem 1rem; border-radius: 0.75rem; background: var(--bg-subtle); border: 1px solid var(--border-subtle); display: flex; align-items: flex-start; gap: 0.75rem;">
              <span style="display: inline-block; width: 0.5rem; height: 0.5rem; border-radius: 50%; background: ${n.is_read ? 'var(--text-light)' : '#10b981'}; margin-top: 0.4rem; flex-shrink: 0;"></span>
              <div style="min-width: 0; flex: 1;">
                <h5 style="font-size: 0.82rem; font-weight: 800; color: var(--text-main); margin: 0;">${n.title || t('dash_notification_default')}</h5>
                <p style="font-size: 0.78rem; color: var(--text-light); margin: 0.2rem 0 0;">${n.message}</p>
                <span style="font-size: 0.7rem; color: var(--text-light); opacity: 0.7; margin-top: 0.35rem; display: block;">${formatDate(n.created_at)}</span>
              </div>
            </div>
          `).join('');
        }
      } else {
        actContainer.innerHTML = `
          <div style="text-align: center; padding: 1rem; color: var(--text-light); font-size: 0.8rem;">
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

  // Find active ride among offered or booked
  const activeOffered = offered.find(r => ['CONFIRMED', 'SCHEDULED', 'ACTIVE', 'IN_PROGRESS'].includes(r.status));
  const activeBooked = booked.find(b => ['ACCEPTED', 'CONFIRMED', 'IN_PROGRESS'].includes(b.status));

  if (!activeOffered && !activeBooked) {
    container.innerHTML = '';
    return;
  }

  const trip = activeOffered || (activeBooked ? activeBooked.ride : null);
  if (!trip) return;

  const isCaptain = !!activeOffered;

  container.innerHTML = `
    <div class="dash-active-trip-banner card" style="padding: 1.5rem; border: 1px solid rgba(16,185,129,0.3); background: linear-gradient(135deg, rgba(16,185,129,0.12), rgba(15,23,42,0.95)); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
      <div style="display: flex; align-items: center; gap: 1rem;">
        <div style="width: 3.25rem; height: 3.25rem; border-radius: 1rem; background: rgba(16,185,129,0.2); color: #10b981; display: flex; align-items: center; justify-content: center; font-size: 1.75rem; flex-shrink: 0;">
          ⚡
        </div>
        <div>
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <span class="badge" style="background: #10b981; color: #022c22; font-weight: 900; font-size: 0.7rem;">
              ${t('dash_upcoming_trip_badge')}
            </span>
            <span style="font-size: 0.78rem; color: #a7f3d0; font-weight: 700;">
              ${isCaptain ? t('dash_as_captain_mode') : t('dash_as_passenger_mode')}
            </span>
          </div>
          <h4 style="font-size: 1.15rem; font-weight: 900; color: #fff; margin: 0.25rem 0 0;">
            ${trip.origin} → ${trip.destination}
          </h4>
          <p style="font-size: 0.8rem; color: #cbd5e1; margin: 0.2rem 0 0; display: flex; gap: 0.75rem;">
            <span>⏰ ${formatDate(trip.departure_time)}</span>
            <span>•</span>
            <span>Fare: ৳${trip.estimated_fare || '0'}</span>
          </p>
        </div>
      </div>

      <div>
        <a href="#/rides/${trip.id}" class="btn btn-primary" style="padding: 0.65rem 1.25rem; font-weight: 800; font-size: 0.85rem;">
          ${t('dash_trip_cockpit_btn')} →
        </a>
      </div>
    </div>
  `;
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
