import { getUser, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";

/**
 * Phase 4: Unified Authenticated Student & Rider Mobility Dashboard
 */
export function renderDashboardPage() {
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

  const completionPct = (user && user.profile_completion_percentage) || 60;
  const isRider = Boolean(user && user.is_rider);
  const isRiderPending = Boolean(user && user.rider_verification_status === "pending");

  return `
    <div class="dashboard-page" style="padding: 2.5rem 0 5rem;">
      <div class="container" style="max-width: 1140px;">
        
        <!-- Top Welcome Header -->
        <div class="dashboard-header-card card" style="padding: 2rem 2.5rem; margin-bottom: 2rem; background: linear-gradient(135deg, var(--card-bg) 0%, rgba(22, 163, 74, 0.08) 100%); border-left: 5px solid var(--primary);">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1.5rem;">
            <div>
              <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                <span class="badge badge-primary">${user?.university_name || "Daffodil International University"}</span>
                ${isRider ? `<span class="badge" style="background: rgba(37, 99, 235, 0.15); color: #2563eb; font-weight: 600;">🏍️ ${t("dash_verified_rider")}</span>` : `<span class="badge" style="background: rgba(100, 116, 139, 0.15); color: var(--text-light);">🎓 ${t("dash_verified_student")}</span>`}
              </div>
              <h1 style="font-size: 2rem; font-weight: 800; margin-bottom: 0.35rem; color: var(--text-main);">
                ${t("dash_welcome_back")}, <span style="color: var(--primary);">${user?.full_name || "Student"}</span>!
              </h1>
              <p style="color: var(--text-light); font-size: 0.95rem; margin: 0;">
                ${t("dash_subtitle")}
              </p>
            </div>

            <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
              <a href="#/find-ride" class="btn btn-primary" style="display: inline-flex; align-items: center; gap: 0.5rem;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <span>${t("dash_btn_find_ride")}</span>
              </a>
              <a href="#/offer-ride" class="btn btn-outline" style="display: inline-flex; align-items: center; gap: 0.5rem;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 5v14"></path>
                  <path d="M5 12h14"></path>
                </svg>
                <span>${t("dash_btn_offer_ride")}</span>
              </a>
            </div>
          </div>

          <!-- Profile Completion Bar -->
          <div style="margin-top: 1.75rem; padding-top: 1.5rem; border-top: 1px solid var(--border-subtle);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
              <div style="font-size: 0.88rem; font-weight: 600; color: var(--text-main);">
                ${t("dash_profile_completion")}: <strong style="color: var(--primary);">${completionPct}%</strong>
              </div>
              <a href="#/profile" style="font-size: 0.85rem; font-weight: 600; color: var(--primary); text-decoration: none;">
                ${t("dash_complete_profile")} &rarr;
              </a>
            </div>
            <div style="width: 100%; height: 8px; background: var(--border-subtle); border-radius: 999px; overflow: hidden;">
              <div style="width: ${completionPct}%; height: 100%; background: var(--primary); border-radius: 999px; transition: width 0.4s ease;"></div>
            </div>
          </div>
        </div>

        <!-- Metric Summary Cards -->
        <div class="grid grid-4" style="gap: 1.25rem; margin-bottom: 2rem;">
          <div class="card" style="padding: 1.5rem; display: flex; align-items: center; gap: 1rem;">
            <div style="width: 52px; height: 52px; border-radius: 12px; background: rgba(22, 163, 74, 0.12); color: var(--primary); display: flex; align-items: center; justify-content: center; font-size: 1.5rem;">
              🏍️
            </div>
            <div>
              <div style="font-size: 0.82rem; color: var(--text-light); text-transform: uppercase; font-weight: 700;">${t("dash_stat_rides_offered")}</div>
              <div style="font-size: 1.6rem; font-weight: 800; color: var(--text-main);" id="dash-rides-offered-count">--</div>
            </div>
          </div>

          <div class="card" style="padding: 1.5rem; display: flex; align-items: center; gap: 1rem;">
            <div style="width: 52px; height: 52px; border-radius: 12px; background: rgba(37, 99, 235, 0.12); color: #2563eb; display: flex; align-items: center; justify-content: center; font-size: 1.5rem;">
              🎒
            </div>
            <div>
              <div style="font-size: 0.82rem; color: var(--text-light); text-transform: uppercase; font-weight: 700;">${t("dash_stat_trips_taken")}</div>
              <div style="font-size: 1.6rem; font-weight: 800; color: var(--text-main);" id="dash-trips-taken-count">--</div>
            </div>
          </div>

          <div class="card" style="padding: 1.5rem; display: flex; align-items: center; gap: 1rem;">
            <div style="width: 52px; height: 52px; border-radius: 12px; background: rgba(234, 179, 8, 0.15); color: #ca8a04; display: flex; align-items: center; justify-content: center; font-size: 1.5rem;">
              ⭐
            </div>
            <div>
              <div style="font-size: 0.82rem; color: var(--text-light); text-transform: uppercase; font-weight: 700;">${t("dash_stat_community_rating")}</div>
              <div style="font-size: 1.6rem; font-weight: 800; color: var(--text-main);">${user?.rating_avg ? user.rating_avg.toFixed(1) : "5.0"} <span style="font-size: 0.9rem; font-weight: 500; color: var(--text-light);">(${user?.rating_count || 0})</span></div>
            </div>
          </div>

          <div class="card" style="padding: 1.5rem; display: flex; align-items: center; gap: 1rem;">
            <div style="width: 52px; height: 52px; border-radius: 12px; background: rgba(147, 51, 234, 0.12); color: #9333ea; display: flex; align-items: center; justify-content: center; font-size: 1.5rem;">
              🛡️
            </div>
            <div>
              <div style="font-size: 0.82rem; color: var(--text-light); text-transform: uppercase; font-weight: 700;">${t("dash_stat_safety_status")}</div>
              <div style="font-size: 1.1rem; font-weight: 800; color: #16a34a;">${t("dash_status_verified")}</div>
            </div>
          </div>
        </div>

        <!-- Main Content Area: 2 Columns -->
        <div class="grid grid-3" style="gap: 2rem;">
          
          <!-- Left 2 Cols: Quick Actions & Live Rides Feed -->
          <div style="grid-column: span 2;">
            
            <!-- Quick Feature Actions Grid -->
            <div class="grid grid-2" style="gap: 1.25rem; margin-bottom: 2rem;">
              <a href="#/find-ride" class="card" style="padding: 1.75rem; text-decoration: none; border: 1px solid var(--border-subtle); transition: all 0.25s ease;">
                <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 0.75rem;">
                  <div style="width: 44px; height: 44px; border-radius: 10px; background: rgba(22, 163, 74, 0.12); display: flex; align-items: center; justify-content: center; color: var(--primary);">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="11" cy="11" r="8"></circle>
                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                  </div>
                  <div>
                    <h3 style="font-size: 1.15rem; font-weight: 700; color: var(--text-main); margin: 0;">${t("nav_find_ride")}</h3>
                    <span style="font-size: 0.82rem; color: var(--text-light);">${t("dash_browse_campus_corridors")}</span>
                  </div>
                </div>
                <p style="font-size: 0.88rem; color: var(--text-light); margin: 0;">
                  ${t("dash_find_ride_desc")}
                </p>
              </a>

              <a href="#/offer-ride" class="card" style="padding: 1.75rem; text-decoration: none; border: 1px solid var(--border-subtle); transition: all 0.25s ease;">
                <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 0.75rem;">
                  <div style="width: 44px; height: 44px; border-radius: 10px; background: rgba(37, 99, 235, 0.12); display: flex; align-items: center; justify-content: center; color: #2563eb;">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="6" cy="17" r="4"></circle>
                      <circle cx="18" cy="17" r="4"></circle>
                      <path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path>
                    </svg>
                  </div>
                  <div>
                    <h3 style="font-size: 1.15rem; font-weight: 700; color: var(--text-main); margin: 0;">${t("nav_offer_ride")}</h3>
                    <span style="font-size: 0.82rem; color: var(--text-light);">${t("dash_share_fuel_costs")}</span>
                  </div>
                </div>
                <p style="font-size: 0.88rem; color: var(--text-light); margin: 0;">
                  ${t("dash_offer_ride_desc")}
                </p>
              </a>

              <a href="#/my-rides" class="card" style="padding: 1.75rem; text-decoration: none; border: 1px solid var(--border-subtle); transition: all 0.25s ease;">
                <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 0.75rem;">
                  <div style="width: 44px; height: 44px; border-radius: 10px; background: rgba(147, 51, 234, 0.12); display: flex; align-items: center; justify-content: center; color: #9333ea;">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                      <line x1="16" y1="2" x2="16" y2="6"></line>
                      <line x1="8" y1="2" x2="8" y2="6"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                  </div>
                  <div>
                    <h3 style="font-size: 1.15rem; font-weight: 700; color: var(--text-main); margin: 0;">${t("nav_my_rides")}</h3>
                    <span style="font-size: 0.82rem; color: var(--text-light);">${t("dash_manage_active_bookings")}</span>
                  </div>
                </div>
                <p style="font-size: 0.88rem; color: var(--text-light); margin: 0;">
                  ${t("dash_my_rides_desc")}
                </p>
              </a>

              <a href="${isRider ? '#/my-motorcycles' : '#/become-a-rider'}" class="card" style="padding: 1.75rem; text-decoration: none; border: 1px solid var(--border-subtle); transition: all 0.25s ease;">
                <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 0.75rem;">
                  <div style="width: 44px; height: 44px; border-radius: 10px; background: rgba(234, 179, 8, 0.15); display: flex; align-items: center; justify-content: center; color: #ca8a04;">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                    </svg>
                  </div>
                  <div>
                    <h3 style="font-size: 1.15rem; font-weight: 700; color: var(--text-main); margin: 0;">${isRider ? t("nav_my_motorcycles") : t("nav_become_rider")}</h3>
                    <span style="font-size: 0.82rem; color: var(--text-light);">${isRider ? t("dash_manage_vehicles") : t("dash_brta_license_vetting")}</span>
                  </div>
                </div>
                <p style="font-size: 0.88rem; color: var(--text-light); margin: 0;">
                  ${isRider ? t("dash_motorcycles_desc") : t("dash_become_rider_desc")}
                </p>
              </a>
            </div>

            <!-- Active Scheduled Corridor Rides Feed -->
            <div class="card" style="padding: 2rem;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 0.75rem;">
                <div>
                  <h2 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 0.25rem; color: var(--text-main);">
                    ${t("dash_active_rides_title")}
                  </h2>
                  <p style="font-size: 0.85rem; color: var(--text-light); margin: 0;">
                    ${t("dash_active_rides_desc")}
                  </p>
                </div>
                <a href="#/find-ride" class="btn btn-outline btn-sm">${t("dash_view_all_rides")} &rarr;</a>
              </div>

              <div id="dash-rides-container">
                <div style="text-align: center; padding: 2.5rem 1rem; color: var(--text-light);">
                  <div class="spinner" style="margin: 0 auto 1rem;"></div>
                  <p>${t("dash_loading_rides")}</p>
                </div>
              </div>
            </div>

          </div>

          <!-- Right 1 Col: Campus Corridors & Safety Policy -->
          <div>
            
            <!-- Campus Corridors Widget -->
            <div class="card" style="padding: 1.75rem; margin-bottom: 1.5rem;">
              <h3 style="font-size: 1.05rem; font-weight: 700; margin-bottom: 1rem; color: var(--text-main); display: flex; align-items: center; gap: 0.5rem;">
                <span>📍</span> ${t("dash_popular_corridors")}
              </h3>
              <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.75rem;">
                <li style="padding: 0.75rem 1rem; background: var(--bg-surface); border-radius: 8px; border: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center;">
                  <div>
                    <strong style="font-size: 0.9rem; color: var(--text-main);">Mirpur 10 &harr; DIU Ashulia</strong>
                    <div style="font-size: 0.75rem; color: var(--text-light);">${t("dash_approx_time")}: 30-40 mins</div>
                  </div>
                  <a href="#/find-ride?corridor=Mirpur" class="btn btn-sm btn-outline" style="padding: 0.35rem 0.65rem; font-size: 0.75rem;">${t("dash_find")}</a>
                </li>
                <li style="padding: 0.75rem 1rem; background: var(--bg-surface); border-radius: 8px; border: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center;">
                  <div>
                    <strong style="font-size: 0.9rem; color: var(--text-main);">Dhanmondi &harr; DIU Ashulia</strong>
                    <div style="font-size: 0.75rem; color: var(--text-light);">${t("dash_approx_time")}: 45-55 mins</div>
                  </div>
                  <a href="#/find-ride?corridor=Dhanmondi" class="btn btn-sm btn-outline" style="padding: 0.35rem 0.65rem; font-size: 0.75rem;">${t("dash_find")}</a>
                </li>
                <li style="padding: 0.75rem 1rem; background: var(--bg-surface); border-radius: 8px; border: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center;">
                  <div>
                    <strong style="font-size: 0.9rem; color: var(--text-main);">Uttara &harr; DIU Ashulia</strong>
                    <div style="font-size: 0.75rem; color: var(--text-light);">${t("dash_approx_time")}: 25-35 mins</div>
                  </div>
                  <a href="#/find-ride?corridor=Uttara" class="btn btn-sm btn-outline" style="padding: 0.35rem 0.65rem; font-size: 0.75rem;">${t("dash_find")}</a>
                </li>
              </ul>
            </div>

            <!-- Campus Safety Reminder Card -->
            <div class="card" style="padding: 1.75rem; background: var(--card-bg); border-top: 4px solid #16a34a;">
              <h3 style="font-size: 1.05rem; font-weight: 700; margin-bottom: 0.75rem; color: var(--text-main); display: flex; align-items: center; gap: 0.5rem;">
                <span>🛡️</span> ${t("dash_safety_pledge_title")}
              </h3>
              <p style="font-size: 0.85rem; color: var(--text-light); margin-bottom: 1rem; line-height: 1.5;">
                ${t("dash_safety_pledge_desc")}
              </p>
              <ul style="font-size: 0.82rem; color: var(--text-main); margin: 0 0 1rem 1.25rem; padding: 0; line-height: 1.6;">
                <li><strong>${t("dash_rule_1_title")}:</strong> ${t("dash_rule_1_desc")}</li>
                <li><strong>${t("dash_rule_2_title")}:</strong> ${t("dash_rule_2_desc")}</li>
                <li><strong>${t("dash_rule_3_title")}:</strong> ${t("dash_rule_3_desc")}</li>
              </ul>
              <a href="#/safety" style="font-size: 0.82rem; font-weight: 600; color: var(--primary); text-decoration: none;">
                ${t("dash_read_safety_charter")} &rarr;
              </a>
            </div>

          </div>

        </div>

      </div>
    </div>
  `;
}

export function initDashboardEvents() {
  if (!isAuthenticated()) return;

  // 1. Fetch live rides count and summary
  fetchWithAuth("/api/v1/my-rides")
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (!data) return;
      const offered = document.getElementById("dash-rides-offered-count");
      const taken = document.getElementById("dash-trips-taken-count");
      if (offered) offered.textContent = (data.offered_rides || []).length;
      if (taken) taken.textContent = (data.passenger_requests || []).filter(r => r.status === "accepted").length;
    })
    .catch((err) => console.error("Error loading my-rides counts:", err));

  // 2. Fetch sample active rides
  fetchWithAuth("/api/v1/rides?limit=5")
    .then((res) => (res.ok ? res.json() : []))
    .then((rides) => {
      const container = document.getElementById("dash-rides-container");
      if (!container) return;

      if (!rides || rides.length === 0) {
        container.innerHTML = `
          <div style="text-align: center; padding: 2.5rem 1rem; color: var(--text-light); border: 1px dashed var(--border-subtle); border-radius: 8px;">
            <p style="margin-bottom: 1rem;">${t("dash_no_rides_currently")}</p>
            <a href="#/offer-ride" class="btn btn-primary btn-sm">${t("dash_btn_be_first_rider")}</a>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 1rem;">
          ${rides.map(r => `
            <div style="padding: 1.25rem; background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: 10px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
              <div>
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
                  <span class="badge badge-primary" style="font-size: 0.75rem;">${r.corridor}</span>
                  <span style="font-size: 0.8rem; color: var(--text-light);">• ${new Date(r.departure_time).toLocaleDateString()} ${new Date(r.departure_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
                <div style="font-weight: 700; font-size: 0.98rem; color: var(--text-main);">
                  ${r.origin} &rarr; ${r.destination}
                </div>
                <div style="font-size: 0.82rem; color: var(--text-light); margin-top: 0.25rem;">
                  🏍️ ${r.rider?.full_name || "Verified Student"} • ${r.motorcycle ? `${r.motorcycle.brand} ${r.motorcycle.model}` : "Motorcycle"} • ⭐ ${r.rider?.rating_avg ? r.rider.rating_avg.toFixed(1) : "5.0"}
                </div>
              </div>
              <div style="text-align: right; display: flex; align-items: center; gap: 1rem;">
                <div>
                  <div style="font-size: 1.15rem; font-weight: 800; color: var(--primary);">৳${r.contribution_bdt}</div>
                  <div style="font-size: 0.72rem; color: var(--text-light);">${t("dash_fuel_share")}</div>
                </div>
                <a href="#/rides/${r.id}" class="btn btn-primary btn-sm" style="padding: 0.45rem 0.85rem;">
                  ${t("dash_btn_view_join")}
                </a>
              </div>
            </div>
          `).join("")}
        </div>
      `;
    })
    .catch((err) => {
      console.error("Error loading rides:", err);
      const container = document.getElementById("dash-rides-container");
      if (container) {
        container.innerHTML = `<p style="color: var(--danger);">${t("dash_failed_load_rides")}</p>`;
      }
    });
}
