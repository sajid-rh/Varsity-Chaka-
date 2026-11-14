import { getUser, setAuth, fetchWithAuth, isAuthenticated } from "../utils/auth.js";
import { t } from "../utils/i18n.js";

/**
 * Phase 4: User Profile & Verification Management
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

  const userInitial = user && user.full_name
    ? user.full_name.charAt(0).toUpperCase()
    : "U";

  return `
    <div class="profile-page" style="padding: 3rem 0 5rem;">
      <div class="container" style="max-width: 960px;">

        <!-- Profile Hero Banner -->
        <div class="card" style="padding: 2.5rem; margin-bottom: 2rem; position: relative; overflow: hidden; background: linear-gradient(135deg, var(--card-bg) 0%, rgba(22, 163, 74, 0.06) 100%);">
          <div style="display: flex; align-items: center; gap: 2rem; flex-wrap: wrap;">
            
            <!-- Avatar Display -->
            <div style="position: relative;">
              <div id="profile-avatar-display" style="width: 90px; height: 90px; border-radius: 50%; background: var(--primary); color: #fff; font-size: 2.2rem; font-weight: 800; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 14px rgba(22, 163, 74, 0.3); border: 4px solid var(--card-bg);">
                ${user?.profile_photo ? `<img src="${user.profile_photo}" alt="Avatar" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">` : userInitial}
              </div>
            </div>

            <!-- User Bio / Badges -->
            <div style="flex: 1; min-width: 250px;">
              <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem; flex-wrap: wrap;">
                <h1 style="font-size: 1.8rem; font-weight: 800; margin: 0; color: var(--text-main);">
                  ${user?.full_name || "Student User"}
                </h1>
                ${user?.is_email_verified ? `<span class="badge badge-primary">✓ ${t("profile_badge_email_verified")}</span>` : `<span class="badge" style="background: rgba(239, 68, 68, 0.1); color: #ef4444;">${t("profile_badge_unverified")}</span>`}
                ${isRider ? `<span class="badge" style="background: rgba(37, 99, 235, 0.12); color: #2563eb;">🏍️ ${t("profile_badge_rider")}</span>` : ""}
              </div>
              
              <div style="font-size: 0.95rem; color: var(--text-light); margin-bottom: 0.5rem;">
                ${user?.department ? `${user.department} • ` : ""}Daffodil International University
              </div>

              <div style="display: flex; align-items: center; gap: 1.5rem; font-size: 0.85rem; color: var(--text-light); flex-wrap: wrap;">
                <span>📧 ${user?.email || "N/A"}</span>
                ${user?.student_id ? `<span>🎓 ID: ${user.student_id}</span>` : ""}
                <span>⭐ ${user?.rating_avg ? user.rating_avg.toFixed(1) : "5.0"} (${user?.rating_count || 0} ${t("profile_ratings")})</span>
              </div>
            </div>

            <!-- Header Quick Action -->
            <div>
              <a href="#/dashboard" class="btn btn-outline btn-sm">
                &larr; ${t("profile_btn_back_dashboard")}
              </a>
            </div>
          </div>

          <!-- Profile Completion Widget -->
          <div style="margin-top: 1.75rem; padding-top: 1.25rem; border-top: 1px solid var(--border-subtle);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem;">
              <span style="font-size: 0.88rem; font-weight: 600; color: var(--text-main);">
                ${t("dash_profile_completion")}: <strong>${completionPct}%</strong>
              </span>
              <span style="font-size: 0.8rem; color: var(--text-light);">
                ${completionPct >= 100 ? t("profile_all_set") : t("profile_completion_hint")}
              </span>
            </div>
            <div style="width: 100%; height: 7px; background: var(--border-subtle); border-radius: 999px; overflow: hidden;">
              <div style="width: ${completionPct}%; height: 100%; background: var(--primary); border-radius: 999px;"></div>
            </div>
          </div>
        </div>

        <!-- Alert Notification Box -->
        <div id="profile-alert" style="display: none; padding: 1rem 1.25rem; border-radius: 8px; margin-bottom: 1.5rem; font-size: 0.92rem;"></div>

        <!-- Grid of Profile Cards -->
        <div class="grid grid-3" style="gap: 2rem;">
          
          <!-- Left 2 Cols: Personal & Academic Info Form -->
          <div style="grid-column: span 2;">
            <div class="card" style="padding: 2.5rem;">
              <h2 style="font-size: 1.35rem; font-weight: 700; margin-bottom: 1.5rem; color: var(--text-main); border-bottom: 1px solid var(--border-subtle); padding-bottom: 0.75rem;">
                ${t("profile_personal_title")}
              </h2>

              <form id="profile-info-form">
                <div class="grid grid-2" style="gap: 1.25rem; margin-bottom: 1.25rem;">
                  <div>
                    <label class="form-label">${t("profile_lbl_fullname")} *</label>
                    <input type="text" id="prof-fullname" class="form-input" value="${user?.full_name || ''}" required>
                  </div>
                  <div>
                    <label class="form-label">${t("profile_lbl_student_id")}</label>
                    <input type="text" id="prof-studentid" class="form-input" value="${user?.student_id || ''}" placeholder="e.g. 201-15-1234">
                  </div>
                </div>

                <div class="grid grid-2" style="gap: 1.25rem; margin-bottom: 1.25rem;">
                  <div>
                    <label class="form-label">${t("profile_lbl_department")}</label>
                    <input type="text" id="prof-dept" class="form-input" value="${user?.department || ''}" placeholder="e.g. Computer Science & Engineering">
                  </div>
                  <div>
                    <label class="form-label">${t("profile_lbl_batch")}</label>
                    <input type="text" id="prof-batch" class="form-input" value="${user?.batch || ''}" placeholder="e.g. 58th Batch">
                  </div>
                </div>

                <div class="grid grid-2" style="gap: 1.25rem; margin-bottom: 1.25rem;">
                  <div>
                    <label class="form-label">${t("profile_lbl_phone")} *</label>
                    <input type="tel" id="prof-phone" class="form-input" value="${user?.phone || ''}" placeholder="e.g. 017XXXXXXXX">
                  </div>
                  <div>
                    <label class="form-label">${t("profile_lbl_gender")}</label>
                    <select id="prof-gender" class="form-input">
                      <option value="" ${!user?.gender ? 'selected' : ''}>${t("profile_opt_select_gender")}</option>
                      <option value="male" ${user?.gender === 'male' ? 'selected' : ''}>${t("profile_opt_male")}</option>
                      <option value="female" ${user?.gender === 'female' ? 'selected' : ''}>${t("profile_opt_female")}</option>
                      <option value="other" ${user?.gender === 'other' ? 'selected' : ''}>${t("profile_opt_other")}</option>
                    </select>
                  </div>
                </div>

                <div style="margin-bottom: 1.5rem;">
                  <label class="form-label">${t("profile_lbl_bio")}</label>
                  <textarea id="prof-bio" class="form-input" rows="3" placeholder="${t("profile_bio_placeholder")}">${user?.bio || ''}</textarea>
                </div>

                <!-- Emergency Contact Section -->
                <h3 style="font-size: 1.1rem; font-weight: 700; margin: 1.5rem 0 1rem; color: var(--text-main); display: flex; align-items: center; gap: 0.5rem;">
                  <span>🚨</span> ${t("profile_emergency_title")}
                </h3>
                <p style="font-size: 0.85rem; color: var(--text-light); margin-bottom: 1rem;">
                  ${t("profile_emergency_desc")}
                </p>

                <div class="grid grid-2" style="gap: 1.25rem; margin-bottom: 1.75rem;">
                  <div>
                    <label class="form-label">${t("profile_emergency_name")}</label>
                    <input type="text" id="prof-emg-name" class="form-input" value="${user?.emergency_contact_name || ''}" placeholder="e.g. Father / Guardian">
                  </div>
                  <div>
                    <label class="form-label">${t("profile_emergency_phone")}</label>
                    <input type="tel" id="prof-emg-phone" class="form-input" value="${user?.emergency_contact_phone || ''}" placeholder="e.g. 018XXXXXXXX">
                  </div>
                </div>

                <div style="display: flex; justify-content: flex-end;">
                  <button type="submit" id="prof-save-btn" class="btn btn-primary">
                    ${t("profile_btn_save_changes")}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <!-- Right 1 Col: Rider Status & Security -->
          <div>
            
            <!-- Rider Status Card -->
            <div class="card" style="padding: 1.75rem; margin-bottom: 1.5rem;">
              <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 0.75rem; color: var(--text-main); display: flex; align-items: center; gap: 0.5rem;">
                <span>🏍️</span> ${t("profile_rider_title")}
              </h3>
              
              <div style="padding: 1rem; border-radius: 8px; background: var(--bg-surface); border: 1px solid var(--border-subtle); margin-bottom: 1rem;">
                <div style="font-size: 0.82rem; color: var(--text-light); margin-bottom: 0.25rem;">${t("profile_vetting_status")}:</div>
                <div style="font-weight: 700; font-size: 0.95rem;">
                  ${
                    isRider
                      ? `<span style="color: #16a34a;">✓ ${t("profile_rider_approved")}</span>`
                      : riderStatus === "pending"
                      ? `<span style="color: #ca8a04;">⏳ ${t("profile_rider_pending")}</span>`
                      : `<span style="color: var(--text-light);">${t("profile_rider_not_applied")}</span>`
                  }
                </div>
              </div>

              ${
                isRider
                  ? `
                    <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                      <a href="#/offer-ride" class="btn btn-primary btn-sm" style="text-align: center;">${t("dash_btn_offer_ride")}</a>
                      <a href="#/my-motorcycles" class="btn btn-outline btn-sm" style="text-align: center;">${t("nav_my_motorcycles")}</a>
                    </div>
                  `
                  : `
                    <p style="font-size: 0.85rem; color: var(--text-light); margin-bottom: 1rem;">
                      ${t("profile_rider_prompt")}
                    </p>
                    <a href="#/become-a-rider" class="btn btn-primary btn-sm" style="width: 100%; text-align: center;">
                      ${t("profile_btn_apply_rider")} &rarr;
                    </a>
                  `
              }
            </div>

            <!-- Change Password Card -->
            <div class="card" style="padding: 1.75rem;">
              <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 1rem; color: var(--text-main); display: flex; align-items: center; gap: 0.5rem;">
                <span>🔒</span> ${t("profile_password_title")}
              </h3>

              <form id="profile-pwd-form">
                <div style="margin-bottom: 1rem;">
                  <label class="form-label">${t("profile_current_pwd")}</label>
                  <input type="password" id="prof-curr-pwd" class="form-input" required>
                </div>
                <div style="margin-bottom: 1.25rem;">
                  <label class="form-label">${t("profile_new_pwd")}</label>
                  <input type="password" id="prof-new-pwd" class="form-input" minlength="8" required>
                </div>
                <button type="submit" id="prof-change-pwd-btn" class="btn btn-outline btn-sm" style="width: 100%;">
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
    alertBox.style.background = isError ? "rgba(239, 68, 68, 0.15)" : "rgba(22, 163, 74, 0.15)";
    alertBox.style.color = isError ? "#ef4444" : "#16a34a";
    alertBox.style.border = `1px solid ${isError ? "#ef4444" : "#16a34a"}`;
    alertBox.textContent = msg;
    window.scrollTo({ top: 100, behavior: "smooth" });
  };

  // 1. Save Profile Information
  const infoForm = document.getElementById("profile-info-form");
  if (infoForm) {
    infoForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const saveBtn = document.getElementById("prof-save-btn");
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
          saveBtn.textContent = t("profile_btn_save_changes");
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
        if (btn) btn.disabled = false;
      }
    });
  }
}

