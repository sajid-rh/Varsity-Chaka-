import { getUser, setAuth, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";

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
    <div class="profile-management-page" style="padding: 1.5rem 0 3.5rem;">
      <div class="container" style="max-width: 1040px; margin: 0 auto; padding: 0 1rem; display: flex; flex-direction: column; gap: 1.5rem;">

        <!-- ========================================================
             A. PROFILE HERO CARD
             ======================================================== -->
        <div class="card" style="padding: 1.75rem 2rem; border-radius: 1rem; background: var(--bg-card); border: 1px solid var(--border-subtle); box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1.5rem;">
          
          <div style="display: flex; align-items: center; gap: 1.35rem; flex-wrap: wrap; min-width: 280px;">
            <!-- Large Avatar -->
            <div style="position: relative; flex-shrink: 0;">
              <div id="profile-avatar-display" style="width: 4.75rem; height: 4.75rem; border-radius: 1.15rem; background: linear-gradient(135deg, #10b981, #0d9488); color: #fff; font-size: 2.15rem; font-weight: 800; display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 18px rgba(16, 185, 129, 0.35);">
                ${user?.profile_photo ? `<img src="${user.profile_photo}" alt="Avatar" style="width: 100%; height: 100%; object-fit: cover; border-radius: 1.15rem;">` : userInitial}
              </div>
            </div>

            <!-- User Info & Status Badges -->
            <div style="display: flex; flex-direction: column; gap: 0.3rem;">
              <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                <h1 style="font-size: 1.6rem; font-weight: 800; margin: 0; color: var(--text-main); line-height: 1.25;">
                  ${user?.full_name || "Student User"}
                </h1>
                ${user?.is_email_verified
                  ? `<span class="badge" style="background: rgba(16, 185, 129, 0.12); color: #10b981; font-weight: 700; font-size: 0.72rem; padding: 0.25rem 0.6rem; border-radius: 9999px;">✓ ${t("profile_badge_email_verified")}</span>`
                  : `<span class="badge" style="background: rgba(239, 68, 68, 0.1); color: #ef4444; font-weight: 700; font-size: 0.72rem; padding: 0.25rem 0.6rem; border-radius: 9999px;">! ${t("profile_badge_unverified")}</span>`
                }
                ${isRider ? `<span class="badge" style="background: rgba(37, 99, 235, 0.12); color: #2563eb; font-weight: 700; font-size: 0.72rem; padding: 0.25rem 0.6rem; border-radius: 9999px;">🏍️ ${t("profile_badge_rider")}</span>` : ""}
              </div>
              
              <div style="font-size: 0.88rem; color: var(--text-light); display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap;">
                <span>🏛️ ${user?.department ? `${user.department} • ` : ""}${university}</span>
              </div>

              <div style="display: flex; align-items: center; gap: 1rem; font-size: 0.8rem; color: var(--text-light); flex-wrap: wrap; margin-top: 0.15rem;">
                <span>📧 ${user?.email || "N/A"}</span>
                ${user?.student_id ? `<span>🎓 ID: <strong>${user.student_id}</strong></span>` : ""}
                <span style="color: #10b981; font-weight: 700;">⭐ ${user?.rating_avg ? user.rating_avg.toFixed(1) : "5.0"} (${user?.rating_count || 0} ${t("profile_ratings")})</span>
              </div>
            </div>
          </div>

          <!-- Profile Completion Meter Widget -->
          <div style="min-width: 220px; padding: 1.15rem 1.35rem; border-radius: 0.85rem; background: var(--bg-surface); border: 1.5px solid var(--border-subtle); display: flex; flex-direction: column; gap: 0.45rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.82rem;">
              <span style="font-weight: 800; color: var(--text-main);">${t("dash_profile_completion")}</span>
              <strong style="color: #10b981; font-size: 0.95rem; font-weight: 800;">${completionPct}%</strong>
            </div>
            <div style="width: 100%; height: 8px; background: rgba(0,0,0,0.08); border-radius: 999px; overflow: hidden;">
              <div style="width: ${completionPct}%; height: 100%; background: linear-gradient(90deg, #10b981, #0d9488); border-radius: 999px; transition: width 0.4s ease;"></div>
            </div>
            <span style="font-size: 0.72rem; color: var(--text-light); line-height: 1.3;">
              ${completionPct >= 100 ? t("profile_all_set") : t("profile_completion_subtitle")}
            </span>
          </div>

        </div>

        <!-- Alert Notification Box -->
        <div id="profile-alert" style="display: none; padding: 0.9rem 1.25rem; border-radius: 0.65rem; font-size: 0.88rem; font-weight: 600;"></div>

        <!-- ========================================================
             TWO COLUMN WORKSPACE: FORMS & VERIFICATION SIDEBAR
             ======================================================== -->
        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem;" class="dash-two-col-layout">
          
          <!-- LEFT 2 COLS: PERSONAL, ACADEMIC & EMERGENCY CONTACT -->
          <div style="display: flex; flex-direction: column; gap: 1.5rem;">
            
            <div class="card" style="padding: 2rem; border-radius: 1rem; background: var(--bg-card); box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);">
              <form id="profile-info-form" style="display: flex; flex-direction: column; gap: 1.75rem;">
                
                <!-- B. Personal & Academic Section -->
                <div>
                  <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
                    <span style="font-size: 1.15rem;">👤</span>
                    <h2 style="font-size: 1.2rem; font-weight: 800; color: var(--text-main); margin: 0;">
                      ${t("profile_personal_title")}
                    </h2>
                  </div>
                  <p style="font-size: 0.82rem; color: var(--text-light); margin: 0 0 1.25rem; line-height: 1.4;">
                    ${t("profile_academic_sec_desc")}
                  </p>

                  <div style="display: flex; flex-direction: column; gap: 1.25rem;">
                    
                    <!-- Full Name & Student ID -->
                    <div class="offer-grid-two">
                      <div class="offer-field-group">
                        <label class="offer-label" for="prof-fullname">
                          <span>${t("profile_lbl_fullname")}</span>
                          <span style="color: #ef4444;">*</span>
                        </label>
                        <input type="text" id="prof-fullname" class="offer-input" value="${user?.full_name || ''}" required autocomplete="name">
                      </div>

                      <div class="offer-field-group">
                        <label class="offer-label" for="prof-studentid">
                          <span>${t("profile_lbl_student_id")}</span>
                        </label>
                        <input type="text" id="prof-studentid" class="offer-input" value="${user?.student_id || ''}" placeholder="e.g. 201-15-1234">
                      </div>
                    </div>

                    <!-- Department & Batch -->
                    <div class="offer-grid-two">
                      <div class="offer-field-group">
                        <label class="offer-label" for="prof-dept">
                          <span>${t("profile_lbl_department")}</span>
                        </label>
                        <input type="text" id="prof-dept" class="offer-input" value="${user?.department || ''}" placeholder="e.g. Computer Science & Engineering">
                      </div>

                      <div class="offer-field-group">
                        <label class="offer-label" for="prof-batch">
                          <span>${t("profile_lbl_batch")}</span>
                        </label>
                        <input type="text" id="prof-batch" class="offer-input" value="${user?.batch || ''}" placeholder="e.g. 58th Batch">
                      </div>
                    </div>

                    <!-- Phone & Gender -->
                    <div class="offer-grid-two">
                      <div class="offer-field-group">
                        <label class="offer-label" for="prof-phone">
                          <span>${t("profile_lbl_phone")}</span>
                          <span style="color: #ef4444;">*</span>
                        </label>
                        <input type="tel" id="prof-phone" class="offer-input" value="${user?.phone || ''}" placeholder="e.g. 017XXXXXXXX">
                      </div>

                      <div class="offer-field-group">
                        <label class="offer-label" for="prof-gender">
                          <span>${t("profile_lbl_gender")}</span>
                        </label>
                        <select id="prof-gender" class="offer-select">
                          <option value="" ${!user?.gender ? 'selected' : ''}>${t("profile_opt_select_gender")}</option>
                          <option value="male" ${user?.gender === 'male' ? 'selected' : ''}>${t("profile_opt_male")}</option>
                          <option value="female" ${user?.gender === 'female' ? 'selected' : ''}>${t("profile_opt_female")}</option>
                          <option value="other" ${user?.gender === 'other' ? 'selected' : ''}>${t("profile_opt_other")}</option>
                        </select>
                      </div>
                    </div>

                    <!-- Bio / Commute Notes -->
                    <div class="offer-field-group">
                      <label class="offer-label" for="prof-bio">
                        <span>${t("profile_lbl_bio")}</span>
                      </label>
                      <textarea id="prof-bio" class="offer-textarea" rows="3" placeholder="${t("profile_bio_placeholder")}">${user?.bio || ''}</textarea>
                    </div>

                  </div>
                </div>

                <!-- C. Campus Emergency Contact Section -->
                <div style="border-top: 1px solid var(--border-subtle); padding-top: 1.5rem;">
                  <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
                    <span style="font-size: 1.15rem;">🚨</span>
                    <h3 style="font-size: 1.15rem; font-weight: 800; color: var(--text-main); margin: 0;">
                      ${t("profile_emergency_title")}
                    </h3>
                  </div>
                  <p style="font-size: 0.82rem; color: var(--text-light); margin: 0 0 1.25rem; line-height: 1.4;">
                    ${t("profile_emergency_desc")}
                  </p>

                  <div class="offer-grid-two">
                    <div class="offer-field-group">
                      <label class="offer-label" for="prof-emg-name">
                        <span>${t("profile_emergency_name")}</span>
                      </label>
                      <input type="text" id="prof-emg-name" class="offer-input" value="${user?.emergency_contact_name || ''}" placeholder="e.g. Father / Guardian">
                    </div>

                    <div class="offer-field-group">
                      <label class="offer-label" for="prof-emg-phone">
                        <span>${t("profile_emergency_phone")}</span>
                      </label>
                      <input type="tel" id="prof-emg-phone" class="offer-input" value="${user?.emergency_contact_phone || ''}" placeholder="e.g. 018XXXXXXXX">
                    </div>
                  </div>
                </div>

                <!-- F. Save Action Area -->
                <div style="display: flex; justify-content: flex-end; align-items: center; border-top: 1px solid var(--border-subtle); padding-top: 1.5rem; margin-top: 0.5rem;">
                  <button type="submit" id="prof-save-btn" class="btn btn-primary" style="min-height: 44px; padding: 0.75rem 2.25rem; font-size: 0.92rem; font-weight: 700; border-radius: 0.65rem; background: linear-gradient(135deg, #10b981 0%, #0f766e 100%); border: none; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.35); cursor: pointer;">
                    ${t("profile_btn_save_changes")}
                  </button>
                </div>

              </form>
            </div>

          </div>

          <!-- RIGHT 1 COL: RIDER VERIFICATION & SECURITY CARDS -->
          <div style="display: flex; flex-direction: column; gap: 1.5rem;">
            
            <!-- D. Rider Verification Sidebar Card -->
            <div class="card" style="padding: 1.75rem; border-radius: 1rem; background: var(--bg-card); box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);">
              <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.75rem;">
                <span style="font-size: 1.25rem;">🏍️</span>
                <h3 style="font-size: 1.1rem; font-weight: 800; color: var(--text-main); margin: 0;">
                  ${t("profile_rider_title")}
                </h3>
              </div>
              
              <div style="padding: 1rem 1.15rem; border-radius: 0.75rem; background: var(--bg-surface); border: 1px solid var(--border-subtle); margin-bottom: 1.15rem;">
                <div style="font-size: 0.78rem; font-weight: 600; color: var(--text-light); margin-bottom: 0.3rem;">
                  ${t("profile_vetting_status")}:
                </div>
                <div style="font-weight: 800; font-size: 0.92rem;">
                  ${
                    isRider
                      ? `<span style="color: #10b981; display: inline-flex; align-items: center; gap: 0.35rem;">✓ ${t("profile_rider_approved")}</span>`
                      : riderStatus === "pending"
                      ? `<span style="color: #f59e0b; display: inline-flex; align-items: center; gap: 0.35rem;">⏳ ${t("profile_rider_pending")}</span>`
                      : `<span style="color: var(--text-light);">${t("profile_rider_not_applied")}</span>`
                  }
                </div>
              </div>

              ${
                isRider
                  ? `
                    <div style="display: flex; flex-direction: column; gap: 0.65rem;">
                      <a href="#/offer-ride" class="btn btn-primary" style="width: 100%; min-height: 42px; border-radius: 0.65rem; font-size: 0.88rem; font-weight: 700; text-align: center; justify-content: center; text-decoration: none;">
                        ${t("dash_btn_offer_ride")}
                      </a>
                      <a href="#/my-motorcycles" class="btn btn-outline" style="width: 100%; min-height: 42px; border-radius: 0.65rem; font-size: 0.88rem; font-weight: 700; text-align: center; justify-content: center; text-decoration: none;">
                        ${t("nav_my_motorcycles")}
                      </a>
                    </div>
                  `
                  : `
                    <p style="font-size: 0.82rem; color: var(--text-light); margin: 0 0 1.25rem; line-height: 1.45;">
                      ${t("profile_rider_prompt")}
                    </p>
                    <a href="#/become-a-rider" class="btn btn-primary" style="width: 100%; min-height: 44px; border-radius: 0.65rem; font-size: 0.88rem; font-weight: 700; text-align: center; justify-content: center; text-decoration: none;">
                      ${t("profile_btn_apply_rider")} &rarr;
                    </a>
                  `
              }
            </div>

            <!-- E. Security & Password Card -->
            <div class="card" style="padding: 1.75rem; border-radius: 1rem; background: var(--bg-card); box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);">
              <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
                <span style="font-size: 1.25rem;">🔒</span>
                <h3 style="font-size: 1.1rem; font-weight: 800; color: var(--text-main); margin: 0;">
                  ${t("profile_password_title")}
                </h3>
              </div>
              <p style="font-size: 0.78rem; color: var(--text-light); margin: 0 0 1.25rem; line-height: 1.35;">
                ${t("profile_password_sec_desc")}
              </p>

              <form id="profile-pwd-form" style="display: flex; flex-direction: column; gap: 1rem;">
                <div class="offer-field-group">
                  <label class="offer-label" for="prof-curr-pwd">
                    <span>${t("profile_current_pwd")}</span>
                  </label>
                  <input type="password" id="prof-curr-pwd" class="offer-input" required autocomplete="current-password">
                </div>

                <div class="offer-field-group">
                  <label class="offer-label" for="prof-new-pwd">
                    <span>${t("profile_new_pwd")}</span>
                  </label>
                  <input type="password" id="prof-new-pwd" class="offer-input" minlength="8" required autocomplete="new-password">
                  <span class="offer-helper">${t("profile_pwd_hint")}</span>
                </div>

                <button type="submit" id="prof-change-pwd-btn" class="btn btn-outline" style="min-height: 44px; width: 100%; border-radius: 0.65rem; font-weight: 700; font-size: 0.88rem; margin-top: 0.35rem;">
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

  const alertBox = document.getElementById("profile-alert");
  const showAlert = (msg, isError = false) => {
    if (!alertBox) return;
    alertBox.style.display = "block";
    alertBox.style.background = isError ? "rgba(239, 68, 68, 0.12)" : "rgba(16, 185, 129, 0.12)";
    alertBox.style.color = isError ? "#ef4444" : "#10b981";
    alertBox.style.border = `1.5px solid ${isError ? "rgba(239, 68, 68, 0.3)" : "rgba(16, 185, 129, 0.3)"}`;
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
