import { getUser, setAuth, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";
import { setupAvatarUpload } from "../utils/avatarUpload.js";

/**
 * Phase 4: User Profile & Verification Management
 * Modern SaaS mobility layout redesigned for Varsity Chaka Student Dashboard.
 */
export function renderProfilePage() {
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
  const riderStatus = (user && user.rider_verification_status) || "unverified";
  const university = user?.university_name || "Daffodil International University (DIU)";

  const userInitial = user && user.full_name
    ? user.full_name.charAt(0).toUpperCase()
    : "U";

  return `
    <div class="profile-management-page" style="background: var(--bg-subtle); min-height: 100vh; padding: 2rem 2.5rem 3.5rem; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;">
      <div style="max-width: 1080px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.5rem;">

        <!-- Compact Left-Aligned Header -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; color: var(--text-main); margin: 0 0 0.35rem; line-height: 1.2;">
              ${t("profile_title") || "My Profile & Verification"}
            </h1>
            <p style="font-size: 14px; color: var(--text-muted); margin: 0;">
              Manage your personal student details, emergency contacts, and account security.
            </p>
          </div>
        </div>

        <!-- ========================================================
             A. PROFILE HERO CARD
             ======================================================== -->
        <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 20px 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.02); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1.5rem;">
          
          <div style="display: flex; align-items: center; gap: 1.25rem; flex-wrap: wrap; min-width: 280px;">
            <!-- Avatar with Gallery Upload -->
            <div id="profile-avatar-wrapper" style="position: relative; flex-shrink: 0; cursor: pointer;" title="Click to upload profile picture from gallery">
              <input type="file" id="profile-avatar-file-input" accept="image/*" style="display: none;" />
              <div id="profile-avatar-display" class="global-user-avatar-img" style="width: 68px; height: 68px; border-radius: 50%; background: #55B4F0; color: #FFFFFF; font-size: 26px; font-weight: 700; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 8px rgba(85, 180, 240, 0.25); overflow: hidden;">
                ${user?.profile_photo ? `<img src="${user.profile_photo}" alt="Avatar" style="width: 100%; height: 100%; object-fit: cover;">` : userInitial}
              </div>
              <div style="position: absolute; bottom: -1px; right: -1px; width: 22px; height: 22px; border-radius: 50%; background: #172B4D; color: #FFFFFF; border: 2px solid #FFFFFF; display: flex; align-items: center; justify-content: center;">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
              </div>
            </div>

            <!-- User Info & Status Badges -->
            <div style="display: flex; flex-direction: column; gap: 0.25rem;">
              <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                <h2 style="font-size: 18px; font-weight: 700; margin: 0; color: var(--text-main); line-height: 1.25;">
                  ${user?.full_name || "Student User"}
                </h2>
                ${user?.is_email_verified
                  ? `<span style="display: inline-flex; align-items: center; gap: 3px; padding: 2px 7px; border-radius: 4px; font-size: 11px; font-weight: 600; background: rgba(22, 163, 106, 0.1); color: #16A36A;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg> ${t("profile_badge_email_verified")}</span>`
                  : `<span style="display: inline-flex; align-items: center; gap: 3px; padding: 2px 7px; border-radius: 4px; font-size: 11px; font-weight: 600; background: rgba(239, 68, 68, 0.1); color: #EF4444;">! ${t("profile_badge_unverified")}</span>`
                }
                ${isRider ? `<span style="display: inline-flex; align-items: center; gap: 3px; padding: 2px 7px; border-radius: 4px; font-size: 11px; font-weight: 600; background: rgba(85, 180, 240, 0.1); color: #0284c7;">${t("profile_badge_rider")}</span>` : ""}
              </div>
              
              <div style="font-size: 13px; color: var(--text-muted); display: flex; align-items: center; gap: 0.35rem; flex-wrap: wrap;">
                <span>${user?.department ? `${user.department} • ` : ""}${university}</span>
              </div>

              <div style="display: flex; align-items: center; gap: 1rem; font-size: 12px; color: #94A3B8; flex-wrap: wrap; margin-top: 2px;">
                <span>${user?.email || "N/A"}</span>
                ${user?.student_id ? `<span>ID: <strong style="color: var(--text-main);">${user.student_id}</strong></span>` : ""}
                <span style="color: #F59E0B; font-weight: 600; display: flex; align-items: center; gap: 3px;">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                  ${user?.rating_avg ? user.rating_avg.toFixed(1) : "5.0"} (${user?.rating_count || 0} ${t("profile_ratings")})
                </span>
              </div>
            </div>
          </div>

          <!-- Profile Completion Widget -->
          <div style="min-width: 200px; padding: 12px 16px; border-radius: 10px; background: var(--bg-subtle); border: 1px solid var(--border-subtle); display: flex; flex-direction: column; gap: 4px;">
            <div style="display: flex; justify-content: space-between; align-items: center; font-size: 12px;">
              <span style="font-weight: 600; color: var(--text-main);">${t("dash_profile_completion")}</span>
              <strong style="color: #16A36A; font-size: 13px; font-weight: 700;">${completionPct}%</strong>
            </div>
            <div style="width: 100%; height: 6px; background: #E2EAF2; border-radius: 999px; overflow: hidden;">
              <div style="width: ${completionPct}%; height: 100%; background: #16A36A; border-radius: 999px; transition: width 0.4s ease;"></div>
            </div>
            <span style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">
              ${completionPct >= 100 ? t("profile_all_set") : t("profile_completion_subtitle")}
            </span>
          </div>

        </div>

        <!-- Alert Notification Box -->
        <div id="profile-alert" style="display: none; padding: 10px 16px; border-radius: 8px; font-size: 13px; font-weight: 500;"></div>

        <!-- ========================================================
             TWO COLUMN WORKSPACE: FORMS & VERIFICATION SIDEBAR
             ======================================================== -->
        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem;" class="dash-two-col-layout">
          
          <!-- LEFT 2 COLS: PERSONAL, ACADEMIC & EMERGENCY CONTACT -->
          <div style="display: flex; flex-direction: column; gap: 1.5rem;">
            
            <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
              <form id="profile-info-form" style="display: flex; flex-direction: column; gap: 1.5rem;">
                
                <!-- B. Personal & Academic Section -->
                <div>
                  <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    <h2 style="font-size: 16px; font-weight: 600; color: var(--text-main); margin: 0;">
                      ${t("profile_personal_title")}
                    </h2>
                  </div>
                  <p style="font-size: 13px; color: var(--text-muted); margin: 0 0 16px;">
                    ${t("profile_academic_sec_desc")}
                  </p>

                  <div style="display: flex; flex-direction: column; gap: 1rem;">
                    
                    <!-- Full Name & Student ID -->
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                      <div>
                        <label style="display: block; font-size: 13px; font-weight: 600; color: var(--text-main); margin-bottom: 6px;">
                          ${t("profile_lbl_fullname")} <span style="color: #EF4444;">*</span>
                        </label>
                        <input type="text" id="prof-fullname" value="${user?.full_name || ''}" required autocomplete="name" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
                      </div>

                      <div>
                        <label style="display: block; font-size: 13px; font-weight: 600; color: var(--text-main); margin-bottom: 6px;">
                          ${t("profile_lbl_student_id")}
                        </label>
                        <input type="text" id="prof-studentid" value="${user?.student_id || ''}" placeholder="e.g. 201-15-1234" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
                      </div>
                    </div>

                    <!-- Department & Batch -->
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                      <div>
                        <label style="display: block; font-size: 13px; font-weight: 600; color: var(--text-main); margin-bottom: 6px;">
                          ${t("profile_lbl_department")}
                        </label>
                        <input type="text" id="prof-dept" value="${user?.department || ''}" placeholder="e.g. Computer Science & Engineering" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
                      </div>

                      <div>
                        <label style="display: block; font-size: 13px; font-weight: 600; color: var(--text-main); margin-bottom: 6px;">
                          ${t("profile_lbl_batch")}
                        </label>
                        <input type="text" id="prof-batch" value="${user?.batch || ''}" placeholder="e.g. 58th Batch" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
                      </div>
                    </div>

                    <!-- Phone & Gender -->
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                      <div>
                        <label style="display: block; font-size: 13px; font-weight: 600; color: var(--text-main); margin-bottom: 6px;">
                          ${t("profile_lbl_phone")} <span style="color: #EF4444;">*</span>
                        </label>
                        <input type="tel" id="prof-phone" value="${user?.phone || ''}" placeholder="e.g. 017XXXXXXXX" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
                      </div>

                      <div>
                        <label style="display: block; font-size: 13px; font-weight: 600; color: var(--text-main); margin-bottom: 6px;">
                          ${t("profile_lbl_gender")}
                        </label>
                        <select id="prof-gender" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
                          <option value="" ${!user?.gender ? 'selected' : ''}>${t("profile_opt_select_gender")}</option>
                          <option value="male" ${user?.gender === 'male' ? 'selected' : ''}>${t("profile_opt_male")}</option>
                          <option value="female" ${user?.gender === 'female' ? 'selected' : ''}>${t("profile_opt_female")}</option>
                          <option value="other" ${user?.gender === 'other' ? 'selected' : ''}>${t("profile_opt_other")}</option>
                        </select>
                      </div>
                    </div>

                    <!-- Bio / Commute Notes -->
                    <div>
                      <label style="display: block; font-size: 13px; font-weight: 600; color: var(--text-main); margin-bottom: 6px;">
                        ${t("profile_lbl_bio")}
                      </label>
                      <textarea id="prof-bio" rows="3" placeholder="${t("profile_bio_placeholder")}" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; font-family: inherit; resize: vertical; box-sizing: border-box;">${user?.bio || ''}</textarea>
                    </div>

                  </div>
                </div>

                <!-- C. Campus Emergency Contact Section -->
                <div style="border-top: 1px solid var(--border-subtle); padding-top: 1.25rem;">
                  <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>
                    <h3 style="font-size: 16px; font-weight: 600; color: var(--text-main); margin: 0;">
                      ${t("profile_emergency_title")}
                    </h3>
                  </div>
                  <p style="font-size: 13px; color: var(--text-muted); margin: 0 0 14px;">
                    ${t("profile_emergency_desc")}
                  </p>

                  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                    <div>
                      <label style="display: block; font-size: 13px; font-weight: 600; color: var(--text-main); margin-bottom: 6px;">
                        ${t("profile_emergency_name")}
                      </label>
                      <input type="text" id="prof-emg-name" value="${user?.emergency_contact_name || ''}" placeholder="e.g. Father / Guardian" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
                    </div>

                    <div>
                      <label style="display: block; font-size: 13px; font-weight: 600; color: var(--text-main); margin-bottom: 6px;">
                        ${t("profile_emergency_phone")}
                      </label>
                      <input type="tel" id="prof-emg-phone" value="${user?.emergency_contact_phone || ''}" placeholder="e.g. 018XXXXXXXX" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
                    </div>
                  </div>
                </div>

                <!-- F. Save Action Area -->
                <div style="display: flex; justify-content: flex-end; align-items: center; border-top: 1px solid var(--border-subtle); padding-top: 1.25rem;">
                  <button type="submit" id="prof-save-btn" style="padding: 10px 22px; font-size: 14px; font-weight: 600; border-radius: 9px; background: #55B4F0; color: #FFFFFF; border: none; cursor: pointer; transition: background 0.15s ease;" onmouseover="this.style.background='#339FE5'" onmouseout="this.style.background='#55B4F0'">
                    ${t("profile_btn_save_changes")}
                  </button>
                </div>

              </form>
            </div>

          </div>

          <!-- RIGHT 1 COL: RIDER VERIFICATION & SECURITY CARDS -->
          <div style="display: flex; flex-direction: column; gap: 1.5rem;">
            
            <!-- D. Rider Verification Sidebar Card -->
            <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="2"><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/></svg>
                <h3 style="font-size: 15px; font-weight: 600; color: var(--text-main); margin: 0;">
                  ${t("profile_rider_title")}
                </h3>
              </div>
              
              <div style="padding: 12px 14px; border-radius: 8px; background: var(--bg-subtle); border: 1px solid var(--border-subtle); margin-bottom: 14px;">
                <div style="font-size: 12px; font-weight: 600; color: var(--text-muted); margin-bottom: 4px;">
                  ${t("profile_vetting_status")}:
                </div>
                <div style="font-weight: 600; font-size: 13px;">
                  ${
                    isRider
                      ? `<span style="color: #16A36A; display: inline-flex; align-items: center; gap: 4px;"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg> ${t("profile_rider_approved")}</span>`
                      : riderStatus === "pending"
                      ? `<span style="color: #F59E0B; display: inline-flex; align-items: center; gap: 4px;"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> ${t("profile_rider_pending")}</span>`
                      : `<span style="color: var(--text-muted);">${t("profile_rider_not_applied")}</span>`
                  }
                </div>
              </div>

              ${
                isRider
                  ? `
                    <div style="display: flex; flex-direction: column; gap: 8px;">
                      <a href="#/offer-ride" style="display: block; text-align: center; padding: 8px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; background: #55B4F0; color: #FFFFFF; text-decoration: none; transition: background 0.15s ease;" onmouseover="this.style.background='#339FE5'" onmouseout="this.style.background='#55B4F0'">
                        ${t("dash_btn_offer_ride")}
                      </a>
                      <a href="#/my-motorcycles" style="display: block; text-align: center; padding: 8px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; background: var(--bg-card); color: var(--text-main); border: 1px solid var(--border-subtle); text-decoration: none; transition: background 0.15s ease;" onmouseover="this.style.background='#F8FAFC'" onmouseout="this.style.background='#FFFFFF'">
                        ${t("nav_my_motorcycles")}
                      </a>
                    </div>
                  `
                  : `
                    <p style="font-size: 13px; color: var(--text-muted); margin: 0 0 14px; line-height: 1.45;">
                      ${t("profile_rider_prompt")}
                    </p>
                    <a href="#/become-a-rider" style="display: block; text-align: center; padding: 8px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; background: #55B4F0; color: #FFFFFF; text-decoration: none; transition: background 0.15s ease;" onmouseover="this.style.background='#339FE5'" onmouseout="this.style.background='#55B4F0'">
                      ${t("profile_btn_apply_rider")} &rarr;
                    </a>
                  `
              }
            </div>

            <!-- E. Security & Password Card -->
            <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="2"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                <h3 style="font-size: 15px; font-weight: 600; color: var(--text-main); margin: 0;">
                  ${t("profile_password_title")}
                </h3>
              </div>
              <p style="font-size: 12px; color: var(--text-muted); margin: 0 0 14px;">
                ${t("profile_password_sec_desc")}
              </p>

              <form id="profile-pwd-form" style="display: flex; flex-direction: column; gap: 10px;">
                <div>
                  <label style="display: block; font-size: 12px; font-weight: 600; color: var(--text-muted); margin-bottom: 4px;">
                    ${t("profile_current_pwd")}
                  </label>
                  <input type="password" id="prof-curr-pwd" required autocomplete="current-password" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
                </div>

                <div>
                  <label style="display: block; font-size: 12px; font-weight: 600; color: var(--text-muted); margin-bottom: 4px;">
                    ${t("profile_new_pwd")}
                  </label>
                  <input type="password" id="prof-new-pwd" minlength="8" required autocomplete="new-password" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
                  <span style="font-size: 11px; color: #94A3B8; margin-top: 3px; display: block;">${t("profile_pwd_hint")}</span>
                </div>

                <button type="submit" id="prof-change-pwd-btn" style="padding: 8px 14px; border-radius: 8px; font-weight: 600; font-size: 13px; margin-top: 4px; background: var(--bg-card); color: var(--text-main); border: 1px solid var(--border-subtle); cursor: pointer; transition: background 0.15s ease;" onmouseover="this.style.background='#F8FAFC'" onmouseout="this.style.background='#FFFFFF'">
                  ${t("profile_btn_change_pwd")}
                </button>
              </form>
            </div>

          </div>

        </div>

      </div>
    </div>
  `;
}

export function initProfileEvents() {
  if (!isAuthenticated()) return;

  // Profile avatar gallery upload
  setupAvatarUpload({
    containerEl: document.getElementById("profile-avatar-wrapper"),
    fileInputEl: document.getElementById("profile-avatar-file-input"),
    imgTargetEl: document.getElementById("profile-avatar-display"),
  });

  const alertBox = document.getElementById("profile-alert");
  const showAlert = (msg, isError = false) => {
    if (!alertBox) return;
    alertBox.style.display = "block";
    alertBox.style.background = isError ? "rgba(239, 68, 68, 0.1)" : "rgba(22, 163, 106, 0.1)";
    alertBox.style.color = isError ? "#EF4444" : "#16A36A";
    alertBox.style.border = `1px solid ${isError ? "#EF4444" : "#16A36A"}`;
    alertBox.textContent = msg;
    window.scrollTo({ top: 80, behavior: "smooth" });
  };

  // 1. Save Profile Information
  const infoForm = document.getElementById("profile-info-form");
  if (infoForm) {
    infoForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const saveBtn = document.getElementById("prof-save-btn");
      const originalText = saveBtn ? saveBtn.textContent : t("profile_btn_save_changes");
      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = t("saving");
      }

      const payload = {
        full_name: document.getElementById("prof-fullname").value.trim(),
        phone: document.getElementById("prof-phone").value.trim(),
        department: document.getElementById("prof-dept").value.trim(),
        batch: document.getElementById("prof-batch").value.trim(),
        bio: document.getElementById("prof-bio").value.trim(),
        gender: document.getElementById("prof-gender").value,
        emergency_contact_name: document.getElementById("prof-emg-name").value.trim(),
        emergency_contact_phone: document.getElementById("prof-emg-phone").value.trim(),
      };

      try {
        const res = await fetchWithAuth("/api/v1/users/profile", {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (res.ok) {
          setAuth(null, data);
          showAlert(t("profile_updated_success"));
        } else {
          showAlert(data.detail || t("profile_update_failed"), true);
        }
      } catch (err) {
        showAlert(t("profile_update_failed"), true);
      } finally {
        if (saveBtn) {
          saveBtn.disabled = false;
          saveBtn.textContent = originalText;
        }
      }
    });
  }

  // 2. Change Password
  const pwdForm = document.getElementById("profile-pwd-form");
  if (pwdForm) {
    pwdForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const currPwd = document.getElementById("prof-curr-pwd").value;
      const newPwd = document.getElementById("prof-new-pwd").value;
      const btn = document.getElementById("prof-change-pwd-btn");
      const originalText = btn ? btn.textContent : t("profile_btn_change_pwd");
      if (btn) btn.disabled = true;

      try {
        const res = await fetchWithAuth("/api/v1/users/change-password", {
          method: "POST",
          body: JSON.stringify({ current_password: currPwd, new_password: newPwd }),
        });
        const data = await res.json();
        if (res.ok) {
          showAlert(t("profile_password_changed"));
          pwdForm.reset();
        } else {
          showAlert(data.detail || t("profile_password_failed"), true);
        }
      } catch (err) {
        showAlert(t("profile_password_failed"), true);
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.textContent = originalText;
        }
      }
    });
  }
}
