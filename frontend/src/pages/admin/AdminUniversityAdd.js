import { renderAdminLayout, initAdminLayoutEvents } from "../../components/AdminLayout.js";
import { fetchWithAuth } from "../../utils/auth.js";
import { showAdminToast } from "../../utils/adminToast.js";

/**
 * Modern Full-Page Add University Tenant & Campus Admin Form
 * Route: #/admin/universities/add & #/admin/universities/new
 */
export function renderAdminUniversityAddPage() {
  const content = `
    <!-- Top Centered Header & Navigation Bar -->
    <div style="max-width: 860px; margin: 0 auto 1.5rem auto; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 1rem;">
      <!-- Left: Back Button -->
      <div style="justify-self: start;">
        <a
          href="#/admin/universities"
          id="back-to-unis-btn"
          class="btn btn-outline btn-sm"
          style="display: inline-flex; align-items: center; gap: 0.45rem; font-size: 0.82rem; font-weight: 700; padding: 0.5rem 0.95rem; border-radius: 8px; background: #ffffff; color: #000000; border: 1.5px solid #000000; text-decoration: none; transition: all 0.2s ease; box-shadow: 0 1px 2px rgba(0,0,0,0.04);"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          <span style="color: #000000;">Back to Directory</span>
        </a>
      </div>

      <!-- Center: Title and Subtitle (Perfect Center Alignment) -->
      <div style="text-align: center; justify-self: center;">
        <h1 style="font-size: 1.35rem; font-weight: 900; color: #000000; margin: 0; line-height: 1.2; letter-spacing: -0.02em;">
          Add University Tenant
        </h1>
        <p style="font-size: 0.8rem; color: #000000; margin: 0.25rem 0 0 0; line-height: 1.35; font-weight: 600;">
          Create a new university campus partition and university administrator login.
        </p>
      </div>

      <!-- Right: Reset Form Button -->
      <div style="justify-self: end;">
        <button
          id="add-uni-reset-btn"
          type="button"
          class="btn btn-outline btn-sm"
          style="display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.82rem; font-weight: 700; padding: 0.5rem 0.95rem; border-radius: 8px; background: #ffffff; color: #000000; border: 1.5px solid #000000; cursor: pointer; transition: all 0.2s ease; box-shadow: 0 1px 2px rgba(0,0,0,0.04);"
          title="Reset Form"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
          </svg>
          <span style="color: #000000;">Reset Form</span>
        </button>
      </div>
    </div>

    <!-- Centered Clean Form Card -->
    <div style="max-width: 860px; margin: 0 auto 3rem auto; background: #ffffff; border: 1.5px solid #000000; border-radius: 16px; padding: 2.25rem 2.5rem; box-shadow: 0 8px 30px rgba(0, 0, 0, 0.04); box-sizing: border-box;">
      
      <!-- Error Feedback Banner -->
      <div
        id="add-uni-error-banner"
        role="alert"
        style="display: none; padding: 0.85rem 1.15rem; background: #fef2f2; border: 1.5px solid #000000; border-left: 5px solid #ef4444; border-radius: 10px; color: #000000; font-size: 0.84rem; font-weight: 700; margin-bottom: 1.5rem;"
      >
        <div style="display: flex; align-items: center; gap: 0.6rem;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2.5" style="flex-shrink: 0;">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <span id="add-uni-error-text" style="color: #000000;">Failed to onboard university.</span>
        </div>
      </div>

      <!-- Success Feedback Box -->
      <div
        id="add-uni-success-box"
        style="display: none; padding: 1.5rem 1.75rem; background: #f0fdf4; border: 1.5px solid #000000; border-left: 5px solid #16a34a; border-radius: 12px; margin-bottom: 2rem;"
      >
        <div style="display: flex; align-items: flex-start; gap: 0.9rem;">
          <span style="display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; border-radius: 50%; background: #dcfce7; color: #16a34a; flex-shrink: 0;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </span>
          <div style="flex: 1; min-width: 0;">
            <h4 style="font-size: 1.05rem; font-weight: 900; color: #000000; margin: 0 0 0.3rem 0;">
              University & Administrator Created Successfully!
            </h4>
            <p id="success-uni-summary" style="font-size: 0.85rem; color: #000000; margin: 0 0 1rem 0; line-height: 1.45; font-weight: 600;">
              The new university tenant partition is active and ready for login.
            </p>

            <!-- Created Admin Credentials Card -->
            <div style="background: #ffffff; border: 1.5px solid #000000; border-radius: 10px; padding: 1rem 1.25rem; margin-bottom: 1rem;">
              <div style="font-size: 0.74rem; font-weight: 900; color: #000000; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.6rem;">
                Administrator Login Credentials
              </div>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.85rem; font-size: 0.84rem;">
                <div>
                  <span style="color: #000000; display: block; font-size: 0.74rem; font-weight: 700;">Username:</span>
                  <strong id="success-display-username" style="color: #000000; font-family: monospace; font-size: 0.92rem;">-</strong>
                </div>
                <div>
                  <span style="color: #000000; display: block; font-size: 0.74rem; font-weight: 700;">Email:</span>
                  <strong id="success-display-email" style="color: #000000; font-family: monospace; font-size: 0.88rem;">-</strong>
                </div>
                <div>
                  <span style="color: #000000; display: block; font-size: 0.74rem; font-weight: 700;">Password:</span>
                  <strong id="success-display-password" style="color: #000000; font-family: monospace; font-size: 0.92rem;">-</strong>
                </div>
                <div>
                  <span style="color: #000000; display: block; font-size: 0.74rem; font-weight: 700;">Status:</span>
                  <span class="badge" style="background: #000000; color: #ffffff; font-size: 0.75rem; font-weight: 800; padding: 0.2rem 0.6rem; border-radius: 6px;">Active & Ready</span>
                </div>
              </div>
            </div>

            <!-- Action buttons -->
            <div style="display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap;">
              <a
                href="#/login?admin=1"
                class="btn btn-primary btn-sm"
                style="display: inline-flex; align-items: center; gap: 0.45rem; font-size: 0.84rem; font-weight: 800; padding: 0.55rem 1.25rem; border-radius: 8px; text-decoration: none; background: #000000; color: #ffffff;"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/></svg>
                <span>Login as this University Admin</span>
              </a>
              <a
                href="#/admin/universities"
                class="btn btn-outline btn-sm"
                style="display: inline-flex; align-items: center; gap: 0.45rem; font-size: 0.84rem; font-weight: 700; padding: 0.55rem 1.25rem; border-radius: 8px; text-decoration: none; color: #000000; border: 1.5px solid #000000;"
              >
                <span>Go to Universities Directory</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- MAIN FORM WITH AUTOCOMPLETE OFF TO PREVENT BROWSER POPULATING TAREK CREDENTIALS -->
      <form id="add-uni-form" autocomplete="off" novalidate>

        <!-- Dummy hidden inputs to trap aggressive browser autofill -->
        <input type="text" style="display:none" name="fakeusernameremembered"/>
        <input type="password" style="display:none" name="fakepasswordremembered"/>

        <!-- SECTION 1: UNIVERSITY DETAILS -->
        <div style="margin-bottom: 2.25rem;">
          <div style="display: flex; align-items: center; gap: 0.65rem; margin-bottom: 1.35rem; padding-bottom: 0.65rem; border-bottom: 1.5px solid #000000;">
            <div style="width: 32px; height: 32px; border-radius: 8px; background: #000000; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 0.95rem; font-weight: 800;">
              🏛️
            </div>
            <div>
              <h2 style="font-size: 1.05rem; font-weight: 900; color: #000000; margin: 0; letter-spacing: -0.01em;">
                University Details
              </h2>
              <p style="font-size: 0.76rem; color: #000000; margin: 0.15rem 0 0 0; font-weight: 600;">
                Official higher education institution name, system code, and institutional domain.
              </p>
            </div>
          </div>

          <!-- University Name (Full Width) -->
          <div class="form-group" style="margin-bottom: 1.25rem;">
            <label for="new-uni-name" style="display: block; font-size: 0.86rem; font-weight: 900; color: #000000; margin-bottom: 0.45rem;">
              University Full Name <span style="color: #ef4444;">*</span>
            </label>
            <input
              type="text"
              id="new-uni-name"
              class="form-control"
              placeholder="Daffodil International University"
              autocomplete="off"
              style="width: 100%; padding: 0.7rem 1rem; font-size: 0.9rem; font-weight: 700; border: 1.5px solid #000000; border-radius: 10px; background: #ffffff; color: #000000; box-sizing: border-box;"
              required
            />
            <div style="font-size: 0.74rem; color: #000000; margin-top: 0.35rem; font-weight: 600;">
              The official full name of the university campus.
            </div>
          </div>

          <!-- Short Code (Slug) & Institutional Domain (2 Columns) -->
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.25rem; margin-bottom: 1.25rem;">
            <!-- Short Code / Slug -->
            <div class="form-group">
              <label for="new-uni-slug" style="display: block; font-size: 0.86rem; font-weight: 900; color: #000000; margin-bottom: 0.45rem;">
                University Short Code (Slug) <span style="color: #ef4444;">*</span>
              </label>
              <input
                type="text"
                id="new-uni-slug"
                class="form-control"
                placeholder="diu"
                autocomplete="off"
                style="width: 100%; padding: 0.7rem 1rem; font-size: 0.9rem; font-family: monospace; font-weight: 800; border: 1.5px solid #000000; border-radius: 10px; background: #ffffff; color: #000000; box-sizing: border-box;"
                required
              />
              <div style="font-size: 0.74rem; color: #000000; margin-top: 0.35rem; font-weight: 600;">
                Unique lowercase identifier (diu, bracu, ju).
              </div>
            </div>

            <!-- Institutional Domain -->
            <div class="form-group">
              <label for="new-uni-domain" style="display: block; font-size: 0.86rem; font-weight: 900; color: #000000; margin-bottom: 0.45rem;">
                Institutional Email Domain <span style="color: #ef4444;">*</span>
              </label>
              <div style="position: relative;">
                <span style="position: absolute; left: 0.85rem; top: 50%; transform: translateY(-50%); font-weight: 900; color: #000000; font-size: 0.9rem;">@</span>
                <input
                  type="text"
                  id="new-uni-domain"
                  class="form-control"
                  placeholder="diu.edu.bd"
                  autocomplete="off"
                  style="width: 100%; padding: 0.7rem 1rem 0.7rem 2.2rem; font-size: 0.9rem; font-family: monospace; font-weight: 800; border: 1.5px solid #000000; border-radius: 10px; background: #ffffff; color: #000000; box-sizing: border-box;"
                  required
                />
              </div>
              <div style="font-size: 0.74rem; color: #000000; margin-top: 0.35rem; font-weight: 600;">
                Students register with institutional emails ending in this domain.
              </div>
            </div>
          </div>

          <!-- Campus Location & Status (2 Columns) -->
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.25rem;">
            <!-- Campus Location -->
            <div class="form-group">
              <label for="new-uni-city" style="display: block; font-size: 0.86rem; font-weight: 900; color: #000000; margin-bottom: 0.45rem;">
                Campus City / Location
              </label>
              <input
                type="text"
                id="new-uni-city"
                class="form-control"
                placeholder="Daffodil Smart City, Ashulia, Dhaka"
                autocomplete="off"
                style="width: 100%; padding: 0.7rem 1rem; font-size: 0.9rem; font-weight: 700; border: 1.5px solid #000000; border-radius: 10px; background: #ffffff; color: #000000; box-sizing: border-box;"
              />
            </div>

            <!-- Status -->
            <div class="form-group">
              <label for="new-uni-status" style="display: block; font-size: 0.86rem; font-weight: 900; color: #000000; margin-bottom: 0.45rem;">
                Tenant Status
              </label>
              <select
                id="new-uni-status"
                class="form-control"
                style="width: 100%; padding: 0.7rem 1rem; font-size: 0.9rem; font-weight: 800; border: 1.5px solid #000000; border-radius: 10px; background: #ffffff; color: #000000; box-sizing: border-box;"
              >
                <option value="true" selected>Active — Open for campus riders and passengers</option>
                <option value="false">Inactive — Paused</option>
              </select>
            </div>
          </div>
        </div>

        <!-- SECTION 2: UNIVERSITY ADMIN LOGIN CREDENTIALS -->
        <div style="background: #ffffff; border: 1.5px solid #000000; border-radius: 14px; padding: 1.75rem 1.85rem; margin-bottom: 2.25rem;">
          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1.35rem; padding-bottom: 0.65rem; border-bottom: 1.5px dashed #000000;">
            <div style="display: flex; align-items: center; gap: 0.65rem;">
              <div style="width: 32px; height: 32px; border-radius: 8px; background: #000000; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 0.95rem;">
                🔑
              </div>
              <div>
                <h2 style="font-size: 1.05rem; font-weight: 900; color: #000000; margin: 0; letter-spacing: -0.01em;">
                  University Admin Login
                </h2>
                <p style="font-size: 0.76rem; color: #000000; margin: 0.15rem 0 0 0; font-weight: 600;">
                  Set up the credentials so the university administrator can log in immediately.
                </p>
              </div>
            </div>
            <span class="badge" style="background: #000000; color: #ffffff; border: 1px solid #000000; font-weight: 900; font-size: 0.72rem; padding: 0.25rem 0.65rem; border-radius: 9999px;">
              Direct Login Access
            </span>
          </div>

          <!-- Admin Name & Official Email (2 Columns) -->
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.25rem; margin-bottom: 1.25rem;">
            <!-- Admin Full Name -->
            <div class="form-group">
              <label for="new-uni-admin-name" style="display: block; font-size: 0.86rem; font-weight: 900; color: #000000; margin-bottom: 0.45rem;">
                Admin Full Name <span style="color: #ef4444;">*</span>
              </label>
              <input
                type="text"
                id="new-uni-admin-name"
                class="form-control"
                placeholder="Md Tarek Rahaman"
                autocomplete="off"
                style="width: 100%; padding: 0.7rem 1rem; font-size: 0.9rem; font-weight: 700; border: 1.5px solid #000000; border-radius: 10px; background: #ffffff; color: #000000; box-sizing: border-box;"
                required
              />
            </div>

            <!-- Admin Email -->
            <div class="form-group">
              <label for="new-uni-admin-email" style="display: block; font-size: 0.86rem; font-weight: 900; color: #000000; margin-bottom: 0.45rem;">
                Admin Institutional Email <span style="color: #ef4444;">*</span>
              </label>
              <input
                type="email"
                id="new-uni-admin-email"
                class="form-control"
                placeholder="admin@diu.edu.bd"
                autocomplete="off"
                style="width: 100%; padding: 0.7rem 1rem; font-size: 0.9rem; font-family: monospace; font-weight: 800; border: 1.5px solid #000000; border-radius: 10px; background: #ffffff; color: #000000; box-sizing: border-box;"
                required
              />
              <div id="admin-email-domain-hint" style="font-size: 0.74rem; color: #000000; margin-top: 0.35rem; font-weight: 600;">
                Must match university domain entered above.
              </div>
            </div>
          </div>

          <!-- USERNAME & PASSWORD FOR DIRECT LOGIN (2 Columns) -->
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.25rem;">
            <!-- Login Username -->
            <div class="form-group">
              <label for="new-uni-admin-username" style="display: block; font-size: 0.86rem; font-weight: 900; color: #000000; margin-bottom: 0.45rem;">
                Admin Login Username <span style="color: #ef4444;">*</span>
              </label>
              <div style="position: relative;">
                <span style="position: absolute; left: 0.85rem; top: 50%; transform: translateY(-50%); color: #000000;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="2.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                </span>
                <input
                  type="text"
                  id="new-uni-admin-username"
                  name="uni_new_admin_username_field"
                  class="form-control"
                  placeholder="diuadmin"
                  autocomplete="new-password"
                  value=""
                  style="width: 100%; padding: 0.7rem 1rem 0.7rem 2.3rem; font-size: 0.9rem; font-family: monospace; font-weight: 800; border: 1.5px solid #000000; border-radius: 10px; background: #ffffff; color: #000000; box-sizing: border-box;"
                  required
                />
              </div>
              <div style="font-size: 0.74rem; color: #000000; margin-top: 0.35rem; font-weight: 600;">
                Username to log in with at the login page.
              </div>
            </div>

            <!-- Login Password -->
            <div class="form-group">
              <label for="new-uni-admin-password" style="display: block; font-size: 0.86rem; font-weight: 900; color: #000000; margin-bottom: 0.45rem;">
                Admin Login Password <span style="color: #ef4444;">*</span>
              </label>
              <div style="position: relative;">
                <span style="position: absolute; left: 0.85rem; top: 50%; transform: translateY(-50%); color: #000000;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                </span>
                <input
                  type="password"
                  id="new-uni-admin-password"
                  name="uni_new_admin_password_field"
                  class="form-control"
                  placeholder="Enter secure password"
                  autocomplete="new-password"
                  value=""
                  style="width: 100%; padding: 0.7rem 2.6rem 0.7rem 2.3rem; font-size: 0.9rem; font-family: monospace; font-weight: 800; border: 1.5px solid #000000; border-radius: 10px; background: #ffffff; color: #000000; box-sizing: border-box;"
                  required
                />
                <button
                  type="button"
                  id="toggle-pw-visibility-btn"
                  style="position: absolute; right: 0.75rem; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: #000000; padding: 0.2rem; display: flex; align-items: center;"
                  title="Show/Hide Password"
                >
                  <svg id="eye-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                </button>
              </div>
              <div style="font-size: 0.74rem; color: #000000; margin-top: 0.35rem; font-weight: 600;">
                Minimum 6 characters. Can be used immediately to log in.
              </div>
            </div>
          </div>
        </div>

        <!-- Form Actions Bar -->
        <div style="display: flex; align-items: center; justify-content: flex-end; gap: 1rem; padding-top: 1.25rem; border-top: 1.5px solid #000000;">
          <a
            href="#/admin/universities"
            id="form-cancel-btn"
            class="btn btn-outline"
            style="font-weight: 800; padding: 0.65rem 1.5rem; font-size: 0.88rem; border-radius: 10px; color: #000000; background: #ffffff; border: 1.5px solid #000000; text-decoration: none; transition: all 0.2s;"
          >
            Cancel
          </a>
          <button
            type="submit"
            id="submit-uni-btn"
            class="btn btn-primary"
            style="display: inline-flex; align-items: center; gap: 0.55rem; font-weight: 900; padding: 0.65rem 1.85rem; font-size: 0.9rem; border-radius: 10px; background: #000000; color: #ffffff; border: none; box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25); cursor: pointer; transition: transform 0.15s, box-shadow 0.15s;"
          >
            <svg id="submit-uni-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 5v14M5 12h14"></path>
            </svg>
            <span id="submit-uni-label" style="color: #ffffff;">Create University & Admin</span>
          </button>
        </div>
      </form>
    </div>
  `;

  return renderAdminLayout("unis", content, "Add University Tenant");
}

export function initAdminUniversityAddEvents() {
  initAdminLayoutEvents();

  const form = document.getElementById("add-uni-form");
  const errorBanner = document.getElementById("add-uni-error-banner");
  const errorText = document.getElementById("add-uni-error-text");
  const successBox = document.getElementById("add-uni-success-box");
  const successSummary = document.getElementById("success-uni-summary");

  const successUsername = document.getElementById("success-display-username");
  const successEmail = document.getElementById("success-display-email");
  const successPassword = document.getElementById("success-display-password");

  const nameInput = document.getElementById("new-uni-name");
  const slugInput = document.getElementById("new-uni-slug");
  const domainInput = document.getElementById("new-uni-domain");
  const cityInput = document.getElementById("new-uni-city");
  const statusSelect = document.getElementById("new-uni-status");

  const adminNameInput = document.getElementById("new-uni-admin-name");
  const adminEmailInput = document.getElementById("new-uni-admin-email");
  const adminUsernameInput = document.getElementById("new-uni-admin-username");
  const adminPasswordInput = document.getElementById("new-uni-admin-password");

  const togglePwBtn = document.getElementById("toggle-pw-visibility-btn");
  const eyeIcon = document.getElementById("eye-icon");

  const submitBtn = document.getElementById("submit-uni-btn");
  const submitLabel = document.getElementById("submit-uni-label");
  const submitIcon = document.getElementById("submit-uni-icon");
  const resetBtn = document.getElementById("add-uni-reset-btn");

  // Clear any persistent browser autofill immediately on page load
  if (adminUsernameInput && !adminUsernameInput.dataset.manualEdit) {
    adminUsernameInput.value = "";
  }
  if (adminPasswordInput && !adminPasswordInput.dataset.manualEdit) {
    adminPasswordInput.value = "";
  }
  setTimeout(() => {
    if (adminUsernameInput && !adminUsernameInput.dataset.manualEdit && adminUsernameInput.value === "tarek") {
      adminUsernameInput.value = "";
    }
    if (adminPasswordInput && !adminPasswordInput.dataset.manualEdit && adminPasswordInput.value) {
      adminPasswordInput.value = "";
    }
  }, 100);

  // Show/Hide password toggle
  if (togglePwBtn && adminPasswordInput) {
    togglePwBtn.addEventListener("click", () => {
      const isPassword = adminPasswordInput.type === "password";
      adminPasswordInput.type = isPassword ? "text" : "password";
      if (eyeIcon) {
        eyeIcon.innerHTML = isPassword
          ? `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line>`
          : `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>`;
      }
    });
  }

  // Automatic suggestions only when user fills out the University Name
  if (nameInput && slugInput) {
    nameInput.addEventListener("input", () => {
      const rawName = nameInput.value.trim();
      if (!slugInput.dataset.manualEdit) {
        const words = rawName.split(/\s+/).filter(Boolean);
        if (words.length > 1) {
          const acronym = words.map((w) => w[0]).join("").toLowerCase();
          slugInput.value = acronym.replace(/[^a-z0-9]/g, "");
        } else if (words.length === 1) {
          slugInput.value = words[0].toLowerCase().slice(0, 10).replace(/[^a-z0-9]/g, "");
        }
        triggerSlugDerivedSync();
      }
    });
  }

  if (slugInput) {
    slugInput.addEventListener("input", () => {
      slugInput.dataset.manualEdit = "true";
      triggerSlugDerivedSync();
    });
  }

  function triggerSlugDerivedSync() {
    const slug = slugInput.value.trim().toLowerCase();
    if (slug) {
      if (domainInput && !domainInput.dataset.manualEdit) {
        domainInput.value = `${slug}.edu.bd`;
      }
      if (adminEmailInput && !adminEmailInput.dataset.manualEdit && domainInput) {
        adminEmailInput.value = `admin@${domainInput.value.trim().replace(/^@/, "")}`;
      }
    }
  }

  if (domainInput) {
    domainInput.addEventListener("input", () => {
      domainInput.dataset.manualEdit = "true";
      const cleanDom = domainInput.value.trim().replace(/^@/, "");
      if (adminEmailInput && !adminEmailInput.dataset.manualEdit) {
        adminEmailInput.value = `admin@${cleanDom}`;
      }
    });
  }

  if (adminUsernameInput) {
    adminUsernameInput.addEventListener("input", () => {
      adminUsernameInput.dataset.manualEdit = "true";
    });
  }

  if (adminPasswordInput) {
    adminPasswordInput.addEventListener("input", () => {
      adminPasswordInput.dataset.manualEdit = "true";
    });
  }

  if (adminEmailInput) {
    adminEmailInput.addEventListener("input", () => {
      adminEmailInput.dataset.manualEdit = "true";
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      form.reset();
      delete slugInput.dataset.manualEdit;
      delete domainInput.dataset.manualEdit;
      delete adminUsernameInput.dataset.manualEdit;
      delete adminPasswordInput.dataset.manualEdit;
      delete adminEmailInput.dataset.manualEdit;
      if (adminUsernameInput) adminUsernameInput.value = "";
      if (adminPasswordInput) adminPasswordInput.value = "";
      if (errorBanner) errorBanner.style.display = "none";
      if (successBox) successBox.style.display = "none";
      showAdminToast("Form cleared", "info");
    });
  }

  // Form submission handler
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (errorBanner) errorBanner.style.display = "none";

      const name = nameInput.value.trim();
      const slug = slugInput.value.trim().toLowerCase();
      let domain = domainInput.value.trim().toLowerCase().replace(/^@/, "");
      const isActive = statusSelect.value === "true";

      const adminName = adminNameInput.value.trim();
      const adminEmail = adminEmailInput.value.trim().toLowerCase();
      const adminUsername = adminUsernameInput.value.trim().toLowerCase();
      const adminPassword = adminPasswordInput.value.trim();

      // Validations
      if (!name || name.length < 2) {
        showError("Please enter the university full name (at least 2 characters).");
        nameInput.focus();
        return;
      }
      if (!slug || slug.length < 2) {
        showError("Please enter a valid short code / slug identifier (e.g. diu).");
        slugInput.focus();
        return;
      }
      if (!domain || !domain.includes(".")) {
        showError("Please enter a valid institutional domain (e.g. diu.edu.bd).");
        domainInput.focus();
        return;
      }
      if (!adminName || adminName.length < 2) {
        showError("Please enter the university administrator full name.");
        adminNameInput.focus();
        return;
      }
      if (!adminEmail || !adminEmail.includes("@")) {
        showError("Please enter a valid institutional email for the administrator.");
        adminEmailInput.focus();
        return;
      }
      if (!adminUsername || adminUsername.length < 3) {
        showError("Please enter an admin login username (at least 3 characters).");
        adminUsernameInput.focus();
        return;
      }
      if (!adminPassword || adminPassword.length < 6) {
        showError("Please enter an admin login password of at least 6 characters.");
        adminPasswordInput.focus();
        return;
      }

      // Check email domain match
      if (!adminEmail.endsWith("@" + domain) && !adminEmail.endsWith("." + domain)) {
        showError(`Administrator institutional email must match university domain '@${domain}'.`);
        adminEmailInput.focus();
        return;
      }

      // Set Loading State
      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = "Creating...";
      if (submitIcon) {
        submitIcon.innerHTML = `<circle cx="12" cy="12" r="10" stroke="#ffffff" stroke-width="3" fill="none" stroke-dasharray="31.4" stroke-dashoffset="10"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite"/></circle>`;
      }

      try {
        const payload = {
          name,
          slug,
          email_domain: domain,
          primary_color: "#38b6ff",
          is_active: isActive,
          initial_admin: {
            admin_full_name: adminName,
            admin_email: adminEmail,
            admin_username: adminUsername,
            admin_password: adminPassword,
            activation_method: "direct_credentials",
          },
        };

        const res = await fetchWithAuth("/api/v1/admin/universities", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (res.ok) {
          const created = await res.json();
          if (successBox) successBox.style.display = "block";
          if (successSummary) {
            successSummary.innerHTML = `<strong>${escapeHtml(created.name)}</strong> (Slug: <code>${escapeHtml(created.slug)}</code>, Domain: <code>@${escapeHtml(created.email_domain)}</code>) is now an active university partition in Varsity Chaka.`;
          }

          if (successUsername) successUsername.textContent = adminUsername;
          if (successEmail) successEmail.textContent = adminEmail;
          if (successPassword) successPassword.textContent = adminPassword;

          showAdminToast(`University '${created.name}' and Admin created successfully!`, "success");
          form.reset();
          if (adminUsernameInput) adminUsernameInput.value = "";
          if (adminPasswordInput) adminPasswordInput.value = "";
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          const errData = await res.json().catch(() => ({}));
          const msg =
            errData.detail ||
            errData.message ||
            (errData.error && errData.error.message) ||
            "Failed to onboard university.";
          showError(msg);
        }
      } catch (err) {
        showError(err.message || "Network error. Please ensure the backend server is reachable.");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = "Create University & Admin";
        if (submitIcon) {
          submitIcon.innerHTML = `<path d="M12 5v14M5 12h14"></path>`;
        }
      }
    });
  }

  function showError(msg) {
    if (errorBanner && errorText) {
      errorText.textContent = msg;
      errorBanner.style.display = "block";
      errorBanner.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    showAdminToast(msg, "error");
  }
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
