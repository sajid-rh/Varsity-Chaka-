import { setAuth, isAuthenticated, getUser, getRoleRedirectPath } from "../utils/auth.js";

/**
 * Premium Compact Split-Screen Authentication View
 * - Left: Varsity Chaka branding with the existing motorcycle background image
 * - Right: Balanced, full-width authentication panel with Log In & Multi-Step Sign Up
 */
export function renderLoginPage(initialTab = "login") {
  return `
    <div class="auth-page-container">
      <div class="auth-split-card">
        
        <!-- LEFT SIDE: Existing Motorcycle Image & Brand Experience -->
        <div class="auth-visual-panel">
          <div class="auth-visual-overlay"></div>

          <div class="auth-visual-content">
            <!-- Top Branding -->
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <a href="#/" class="auth-visual-brand" aria-label="Varsity Chaka Home">
                <div class="brand-icon" style="width: 36px; height: 36px; background: rgba(13, 148, 136, 0.4); border: 1px solid rgba(45, 212, 191, 0.4);">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2dd4bf" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="6" cy="17" r="4"></circle>
                    <circle cx="18" cy="17" r="4"></circle>
                    <path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path>
                    <path d="M7 11h8"></path>
                    <path d="M16 6h3"></path>
                  </svg>
                </div>
                <div class="auth-visual-brand-text">Varsity<span>Chaka</span></div>
              </a>
              <span class="badge" style="background: rgba(15, 23, 42, 0.65); color: #2dd4bf; border: 1px solid rgba(45, 212, 191, 0.3); font-size: 0.75rem; padding: 0.25rem 0.6rem;">
                DIU Launch Tenant
              </span>
            </div>

            <!-- Headline & Minimal Copy -->
            <div style="margin-top: auto;">
              <h2 class="auth-visual-headline">
                Ride Smarter.<br />
                <span>Travel Together.</span>
              </h2>
              <p class="auth-visual-subtitle">
                Connect with verified university students and make your daily campus commute safer, simpler, and more affordable.
              </p>
            </div>
          </div>
        </div>

        <!-- RIGHT SIDE: Modern & Balanced Authentication Panel -->
        <div class="auth-form-panel">
          <div class="auth-form-container">
          
          <!-- Topbar with Back to Home -->
          <div class="auth-form-topbar">
            <a href="#/" class="auth-back-link" title="Return to public homepage">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              <span>Back to Home</span>
            </a>
            <span style="font-size: 0.78rem; color: var(--text-light); font-weight: 600;">Verified Campus Network</span>
          </div>

          <!-- Modern Tab Switcher -->
          <div class="auth-tabs" role="tablist" aria-label="Authentication Mode">
            <button 
              type="button" 
              id="tab-login-btn" 
              class="auth-tab ${initialTab === "login" ? "active" : ""}" 
              role="tab" 
              aria-selected="${initialTab === "login" ? "true" : "false"}"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
              <span>Log In</span>
            </button>
            <button 
              type="button" 
              id="tab-signup-btn" 
              class="auth-tab ${initialTab === "signup" ? "active" : ""}" 
              role="tab" 
              aria-selected="${initialTab === "signup" ? "true" : "false"}"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <line x1="19" y1="8" x2="19" y2="14"></line>
                <line x1="22" y1="11" x2="16" y2="11"></line>
              </svg>
              <span>Sign Up</span>
            </button>
          </div>

          <!-- Alert / Error Feedback Box -->
          <div id="auth-alert" class="form-feedback error" style="display: none; padding: 0.55rem 0.85rem; border-radius: var(--radius-sm); margin-bottom: 0.75rem; background-color: var(--danger-bg); border: 1px solid rgba(239, 68, 68, 0.2); font-size: 0.82rem; width: 100%; line-height: 1.4;"></div>

          <!-- ============================================== -->
          <!-- LOG IN SECTION                                  -->
          <!-- ============================================== -->
          <div id="auth-login-section" style="${initialTab === "login" ? "display: block;" : "display: none;"}">
            <div class="auth-form-header">
              <h1 class="auth-form-title">Welcome Back</h1>
              <p class="auth-form-subtitle">Sign in to continue to Varsity Chaka.</p>
            </div>

            <form id="login-form" novalidate style="width: 100%;">
              <!-- Identifier -->
              <div class="auth-field">
                <label class="form-label" for="login-ident">Username or University Email</label>
                <input 
                  type="text" 
                  id="login-ident" 
                  class="form-control" 
                  placeholder="your.name@diu.edu.bd or username" 
                  autocomplete="username" 
                  required 
                />
                <div class="form-feedback error" id="login-ident-error" style="display: none; margin-top: 0.25rem; font-size: 0.8rem;"></div>
              </div>

              <!-- Password -->
              <div class="auth-field">
                <label class="form-label" for="login-password">Password</label>
                <div class="auth-input-wrapper">
                  <input 
                    type="password" 
                    id="login-password" 
                    class="form-control" 
                    placeholder="Enter your password" 
                    autocomplete="current-password"
                    style="padding-right: 2.5rem;" 
                    required 
                  />
                  <button 
                    type="button" 
                    id="toggle-login-pass-btn" 
                    class="auth-password-toggle"
                    aria-label="Toggle password visibility" 
                    title="Toggle password visibility"
                  >
                    <svg class="eye-open" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                    <svg class="eye-closed" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display: none;">
                      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path>
                      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"></path>
                      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"></path>
                      <line x1="2" y1="2" x2="22" y2="22"></line>
                    </svg>
                  </button>
                </div>
                <div class="form-feedback error" id="login-password-error" style="display: none; margin-top: 0.25rem; font-size: 0.8rem;"></div>
              </div>

              <!-- Options: Remember me & Forgot Password -->
              <div class="auth-options-row">
                <label style="display: inline-flex; align-items: center; gap: 0.45rem; cursor: pointer; color: var(--text-muted); user-select: none;">
                  <input type="checkbox" id="login-remember" style="accent-color: var(--primary); width: 15px; height: 15px; cursor: pointer;" checked />
                  <span>Remember me</span>
                </label>
                <a href="javascript:void(0)" id="login-forgot-link" class="auth-forgot-link">
                  Forgot password?
                </a>
              </div>

              <!-- Submit Button -->
              <button type="submit" id="login-submit-btn" class="btn btn-primary auth-submit-btn">
                <span>Log In &rarr;</span>
              </button>
            </form>

            <!-- Verification helper if unverified -->
            <div id="unverified-helper" style="display: none; margin-top: 1rem; padding: 0.75rem 0.85rem; background-color: var(--accent-light); border-radius: var(--radius-sm); font-size: 0.82rem; color: #92400e; width: 100%;">
              <div style="font-weight: 600;">University email not verified yet?</div>
              <a id="unverified-link" href="#/verify-email" style="font-weight: 700; color: #b45309; text-decoration: underline; margin-top: 0.2rem; display: inline-block;">
                Complete verification with 6-digit code &rarr;
              </a>
            </div>
          </div>

          <!-- ============================================== -->
          <!-- SIGN UP SECTION (COMPACT MULTI-STEP FLOW)       -->
          <!-- ============================================== -->
          <div id="auth-signup-section" style="${initialTab === "signup" ? "display: block;" : "display: none;"}">
            
            <!-- Step Indicator -->
            <div class="signup-step-bar">
              <div class="signup-step-item active" id="step-node-1">
                <div class="signup-step-dot">1</div>
                <span class="signup-step-label">Account</span>
              </div>
              <div class="signup-step-item" id="step-node-2">
                <div class="signup-step-dot">2</div>
                <span class="signup-step-label">Student ID</span>
              </div>
              <div class="signup-step-item" id="step-node-3">
                <div class="signup-step-dot">3</div>
                <span class="signup-step-label">Security</span>
              </div>
            </div>

            <!-- STEP 1: Personal & University Info -->
            <div id="signup-step-1" class="signup-step-pane">
              <div class="auth-form-header">
                <h2 class="auth-form-title" style="font-size: 1.55rem;">Account Information</h2>
                <p class="auth-form-subtitle">Enter your student name and authorized university email.</p>
              </div>

              <div class="auth-field">
                <label class="form-label" for="reg-name">Full Name <span style="color: var(--danger);">*</span></label>
                <input type="text" id="reg-name" class="form-control" placeholder="e.g. Tanvir Ahmed" required />
                <div class="form-feedback error" id="reg-name-error" style="display: none; margin-top: 0.25rem; font-size: 0.8rem;"></div>
              </div>

              <div class="auth-field">
                <label class="form-label" for="reg-username">Username <span style="font-size: 0.78rem; color: var(--text-light);">(Optional)</span></label>
                <input type="text" id="reg-username" class="form-control" placeholder="e.g. tanvir_cse" />
                <div class="form-feedback error" id="reg-username-error" style="display: none; margin-top: 0.25rem; font-size: 0.8rem;"></div>
              </div>

              <div class="auth-field">
                <label class="form-label" for="reg-university">Select University <span style="color: var(--danger);">*</span></label>
                <select id="reg-university" class="form-control" required>
                  <option value="" disabled selected>Loading universities...</option>
                </select>
                <div id="reg-domain-hint" style="font-size: 0.78rem; color: var(--primary); font-weight: 600; margin-top: 0.25rem;"></div>
                <div class="form-feedback error" id="reg-uni-error" style="display: none; margin-top: 0.25rem; font-size: 0.8rem;"></div>
              </div>

              <div class="auth-field">
                <label class="form-label" for="reg-email">Institutional Email Address <span style="color: var(--danger);">*</span></label>
                <input type="email" id="reg-email" class="form-control" placeholder="your.name@diu.edu.bd" required />
                <div class="form-feedback error" id="reg-email-error" style="display: none; margin-top: 0.25rem; font-size: 0.8rem;"></div>
              </div>

              <div class="auth-step-actions">
                <button type="button" id="btn-to-step-2" class="btn btn-primary auth-submit-btn">
                  <span>Continue to Student Verification &rarr;</span>
                </button>
              </div>
            </div>

            <!-- STEP 2: Student Identity Verification -->
            <div id="signup-step-2" class="signup-step-pane" style="display: none;">
              <div class="auth-form-header">
                <h2 class="auth-form-title" style="font-size: 1.55rem;">Student Verification</h2>
                <p class="auth-form-subtitle">Provide your campus details for community safety.</p>
              </div>

              <div class="auth-field">
                <label class="form-label" for="reg-student-id">Student ID / University ID <span style="color: var(--danger);">*</span></label>
                <input type="text" id="reg-student-id" class="form-control" placeholder="e.g. 201-15-1234" required />
                <div class="form-feedback error" id="reg-student-id-error" style="display: none; margin-top: 0.25rem; font-size: 0.8rem;"></div>
              </div>

              <div class="auth-field">
                <label class="form-label" for="reg-dept">Academic Department <span style="font-size: 0.78rem; color: var(--text-light);">(Optional)</span></label>
                <input type="text" id="reg-dept" class="form-control" placeholder="e.g. CSE, SWE, EEE, BBA" />
              </div>

              <!-- Student ID Card Upload UI Area -->
              <div class="auth-field">
                <label class="form-label">University ID Card Verification</label>
                <div class="auth-upload-card" id="reg-upload-card">
                  <div class="auth-upload-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="3" y="4" width="18" height="16" rx="2"></rect>
                      <circle cx="9" cy="10" r="2"></circle>
                      <line x1="15" y1="8" x2="17" y2="8"></line>
                      <line x1="15" y1="12" x2="17" y2="12"></line>
                      <line x1="7" y1="16" x2="17" y2="16"></line>
                    </svg>
                  </div>
                  <div style="font-size: 0.85rem; font-weight: 700; color: var(--text-main);" id="upload-status-title">
                    Upload Student ID Card Photo
                  </div>
                  <div style="font-size: 0.75rem; color: var(--text-light); margin-top: 0.2rem;">
                    Supported: JPG, PNG, PDF (Up to 5MB)
                  </div>
                  <div style="margin-top: 0.4rem; font-size: 0.72rem; color: #0284c7; background: #f0f9ff; display: inline-block; padding: 0.15rem 0.5rem; border-radius: var(--radius-full); border: 1px solid #bae6fd;">
                    Status: Pending Verification
                  </div>
                  <input type="file" id="reg-id-card-input" accept="image/*,.pdf" style="display: none;" />
                </div>
              </div>

              <!-- Unified Account Transparency Notice -->
              <div style="padding: 0.65rem 0.8rem; background-color: #f0fdfa; border: 1px solid #ccfbf1; border-radius: var(--radius-sm); font-size: 0.78rem; color: #0f766e; margin-bottom: 0.85rem; line-height: 1.45;">
                <strong>Single Unified Account:</strong> Your account provides Verified Passenger access by default. Once your university email is confirmed, you can activate Rider Mode anytime from your dashboard without creating a second account.
              </div>

              <div class="auth-step-actions">
                <button type="button" id="btn-back-to-step-1" class="btn btn-outline" style="flex: 0.4; font-size: 0.9rem;">
                  &larr; Back
                </button>
                <button type="button" id="btn-to-step-3" class="btn btn-primary auth-submit-btn" style="flex: 0.6;">
                  <span>Continue to Security &rarr;</span>
                </button>
              </div>
            </div>

            <!-- STEP 3: Security & Consent -->
            <div id="signup-step-3" class="signup-step-pane" style="display: none;">
              <div class="auth-form-header">
                <h2 class="auth-form-title" style="font-size: 1.55rem;">Account Security</h2>
                <p class="auth-form-subtitle">Set your password and agree to the campus safety charter.</p>
              </div>

              <form id="signup-form" novalidate style="width: 100%;">
                <div class="auth-field">
                  <label class="form-label" for="reg-password">Password <span style="color: var(--danger);">*</span></label>
                  <div class="auth-input-wrapper">
                    <input 
                      type="password" 
                      id="reg-password" 
                      class="form-control" 
                      placeholder="At least 8 characters" 
                      autocomplete="new-password"
                      style="padding-right: 2.5rem;" 
                      required 
                    />
                    <button 
                      type="button" 
                      id="toggle-reg-pass-btn" 
                      class="auth-password-toggle"
                      aria-label="Toggle password visibility"
                    >
                      <svg class="eye-open" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                      </svg>
                      <svg class="eye-closed" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display: none;">
                        <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path>
                        <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"></path>
                        <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"></path>
                        <line x1="2" y1="2" x2="22" y2="22"></line>
                      </svg>
                    </button>
                  </div>
                  <div class="form-feedback error" id="reg-password-error" style="display: none; margin-top: 0.25rem; font-size: 0.8rem;"></div>
                </div>

                <div class="auth-field">
                  <label class="form-label" for="reg-confirm-password">Confirm Password <span style="color: var(--danger);">*</span></label>
                  <input 
                    type="password" 
                    id="reg-confirm-password" 
                    class="form-control" 
                    placeholder="Re-type your password" 
                    autocomplete="new-password"
                    required 
                  />
                  <div class="form-feedback error" id="reg-confirm-error" style="display: none; margin-top: 0.25rem; font-size: 0.8rem;"></div>
                </div>

                <!-- Terms and Safety Charter Checkbox -->
                <div style="margin-top: 0.85rem; margin-bottom: 1.15rem;">
                  <label style="display: flex; align-items: flex-start; gap: 0.5rem; cursor: pointer; color: var(--text-muted); font-size: 0.82rem; line-height: 1.45;">
                    <input type="checkbox" id="reg-terms" style="accent-color: var(--primary); width: 16px; height: 16px; margin-top: 2px; cursor: pointer;" required checked />
                    <span>I agree to the Varsity Chaka <strong>Terms of Service</strong> and <strong>Campus Safety Charter</strong> for verified university ride-sharing.</span>
                  </label>
                  <div class="form-feedback error" id="reg-terms-error" style="display: none; margin-top: 0.25rem; font-size: 0.8rem;"></div>
                </div>

                <div class="auth-step-actions">
                  <button type="button" id="btn-back-to-step-2" class="btn btn-outline" style="flex: 0.4; font-size: 0.9rem;">
                    &larr; Back
                  </button>
                  <button type="submit" id="reg-submit-btn" class="btn btn-primary auth-submit-btn" style="flex: 0.6;">
                    <span>Create Account &rarr;</span>
                  </button>
                </div>
              </form>
            </div>

          </div>

          </div>

        </div>

      </div>
    </div>
  `;
}

export async function initLoginEvents(initialTab = "login") {
  // If already authenticated, redirect to authorized destination immediately
  if (isAuthenticated()) {
    const user = getUser();
    const dest = getRoleRedirectPath(user);
    window.location.hash = dest;
    return;
  }

  // Determine initial tab from URL or argument
  const hash = window.location.hash;
  let activeTab = initialTab;
  if (hash.includes("tab=signup") || hash.startsWith("#/register")) {
    activeTab = "signup";
  }

  const tabLoginBtn = document.getElementById("tab-login-btn");
  const tabSignupBtn = document.getElementById("tab-signup-btn");
  const loginSection = document.getElementById("auth-login-section");
  const signupSection = document.getElementById("auth-signup-section");
  const alertBox = document.getElementById("auth-alert");

  function switchTab(tab) {
    activeTab = tab;
    if (alertBox) alertBox.style.display = "none";

    if (tab === "signup") {
      tabSignupBtn.classList.add("active");
      tabSignupBtn.setAttribute("aria-selected", "true");
      tabLoginBtn.classList.remove("active");
      tabLoginBtn.setAttribute("aria-selected", "false");
      loginSection.style.display = "none";
      signupSection.style.display = "block";
      loadUniversities();
    } else {
      tabLoginBtn.classList.add("active");
      tabLoginBtn.setAttribute("aria-selected", "true");
      tabSignupBtn.classList.remove("active");
      tabSignupBtn.setAttribute("aria-selected", "false");
      signupSection.style.display = "none";
      loginSection.style.display = "block";
    }
  }

  if (tabLoginBtn && tabSignupBtn) {
    tabLoginBtn.addEventListener("click", () => switchTab("login"));
    tabSignupBtn.addEventListener("click", () => switchTab("signup"));
  }

  // Set initial tab state
  switchTab(activeTab);

  // Forgot password handler
  const forgotLink = document.getElementById("login-forgot-link");
  if (forgotLink) {
    forgotLink.addEventListener("click", (e) => {
      e.preventDefault();
      if (alertBox) {
        alertBox.className = "form-feedback";
        alertBox.style.display = "block";
        alertBox.style.backgroundColor = "var(--info-bg)";
        alertBox.style.borderColor = "rgba(2, 132, 199, 0.3)";
        alertBox.style.color = "#0369a1";
        alertBox.innerHTML = `
          <strong>Password Reset:</strong> To protect university student identity, password resets are processed via institutional verification. Please contact DIU campus administration or email <strong>support@varsitychaka.com</strong>.
        `;
      }
    });
  }

  // ==========================================
  // LOG IN FORM LOGIC
  // ==========================================
  const loginForm = document.getElementById("login-form");
  const loginIdent = document.getElementById("login-ident");
  const loginPass = document.getElementById("login-password");
  const loginRemember = document.getElementById("login-remember");
  const loginSubmit = document.getElementById("login-submit-btn");
  const toggleLoginPass = document.getElementById("toggle-login-pass-btn");
  const unverifiedBox = document.getElementById("unverified-helper");
  const unverifiedLink = document.getElementById("unverified-link");

  // Pre-fill email or username from query/session
  const urlParams = new URLSearchParams(window.location.hash.split("?")[1]);
  const prefill = urlParams.get("email") || urlParams.get("username") || sessionStorage.getItem("verify_email");
  if (prefill && loginIdent) {
    loginIdent.value = prefill;
  }

  // Toggle Login Password Visibility
  if (toggleLoginPass && loginPass) {
    toggleLoginPass.addEventListener("click", () => {
      const isPass = loginPass.type === "password";
      loginPass.type = isPass ? "text" : "password";
      const eyeOpen = toggleLoginPass.querySelector(".eye-open");
      const eyeClosed = toggleLoginPass.querySelector(".eye-closed");
      if (eyeOpen && eyeClosed) {
        eyeOpen.style.display = isPass ? "none" : "block";
        eyeClosed.style.display = isPass ? "block" : "none";
      }
    });
  }

  function clearFormErrors() {
    document.querySelectorAll(".form-feedback.error").forEach((el) => {
      el.style.display = "none";
      el.textContent = "";
    });
    if (alertBox) alertBox.style.display = "none";
    if (unverifiedBox) unverifiedBox.style.display = "none";
  }

  function showFieldError(id, msg) {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = msg;
      el.style.display = "block";
    }
  }

  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearFormErrors();

      const usernameOrEmail = loginIdent.value.trim();
      const password = loginPass.value;
      const rememberMe = loginRemember ? loginRemember.checked : true;

      let hasError = false;

      if (!usernameOrEmail) {
        showFieldError("login-ident-error", "Please enter your username or university email.");
        hasError = true;
      }

      if (!password) {
        showFieldError("login-password-error", "Please enter your password.");
        hasError = true;
      }

      if (hasError) return;

      if (loginSubmit) {
        loginSubmit.disabled = true;
        loginSubmit.innerHTML = `<span>Signing In...</span>`;
      }

      try {
        const response = await fetch("/api/v1/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username_or_email: usernameOrEmail,
            password: password,
            remember_me: rememberMe,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          const errorMsg = data.error?.message || data.detail || "Authentication failed. Please verify credentials.";
          if (alertBox) {
            alertBox.className = "form-feedback error";
            alertBox.style.backgroundColor = "var(--danger-bg)";
            alertBox.style.borderColor = "rgba(239, 68, 68, 0.2)";
            alertBox.style.color = "var(--danger)";
            alertBox.textContent = errorMsg;
            alertBox.style.display = "block";
          }

          if (
            errorMsg.toLowerCase().includes("not been verified") ||
            errorMsg.toLowerCase().includes("unverified")
          ) {
            if (unverifiedBox && unverifiedLink) {
              unverifiedLink.href = `#/verify-email?email=${encodeURIComponent(usernameOrEmail)}`;
              unverifiedBox.style.display = "block";
            }
          }
        } else {
          // Persist session and perform role-based redirect
          setAuth(data.access_token, data.user, rememberMe);
          const targetRoute = getRoleRedirectPath(data.user);
          window.location.hash = targetRoute;
        }
      } catch (err) {
        if (alertBox) {
          alertBox.className = "form-feedback error";
          alertBox.textContent = "Unable to connect to authentication server. Please check backend status.";
          alertBox.style.display = "block";
        }
      } finally {
        if (loginSubmit) {
          loginSubmit.disabled = false;
          loginSubmit.innerHTML = `<span>Log In &rarr;</span>`;
        }
      }
    });
  }

  // ==========================================
  // MULTI-STEP SIGN UP LOGIC
  // ==========================================
  const step1 = document.getElementById("signup-step-1");
  const step2 = document.getElementById("signup-step-2");
  const step3 = document.getElementById("signup-step-3");

  const node1 = document.getElementById("step-node-1");
  const node2 = document.getElementById("step-node-2");
  const node3 = document.getElementById("step-node-3");

  const btnToStep2 = document.getElementById("btn-to-step-2");
  const btnBackToStep1 = document.getElementById("btn-back-to-step-1");
  const btnToStep3 = document.getElementById("btn-to-step-3");
  const btnBackToStep2 = document.getElementById("btn-back-to-step-2");

  const regName = document.getElementById("reg-name");
  const regUsername = document.getElementById("reg-username");
  const regUni = document.getElementById("reg-university");
  const domainHint = document.getElementById("reg-domain-hint");
  const regEmail = document.getElementById("reg-email");
  const regStudentId = document.getElementById("reg-student-id");
  const regPass = document.getElementById("reg-password");
  const regConfirm = document.getElementById("reg-confirm-password");
  const toggleRegPass = document.getElementById("toggle-reg-pass-btn");
  const regTerms = document.getElementById("reg-terms");
  const signupForm = document.getElementById("signup-form");
  const regSubmit = document.getElementById("reg-submit-btn");

  const uploadCard = document.getElementById("reg-upload-card");
  const uploadInput = document.getElementById("reg-id-card-input");
  const uploadTitle = document.getElementById("upload-status-title");

  let universitiesLoaded = false;

  async function loadUniversities() {
    if (universitiesLoaded || !regUni) return;
    try {
      const res = await fetch("/api/v1/universities/");
      if (res.ok) {
        const universities = await res.json();
        regUni.innerHTML = universities
          .map(
            (u) =>
              `<option value="${u.id}" data-domain="${u.email_domain}">${u.name} (@${u.email_domain})</option>`
          )
          .join("");

        const diu = universities.find((u) => u.slug === "diu");
        if (diu) {
          regUni.value = diu.id;
          updateDomainHint(diu.email_domain);
        }
        universitiesLoaded = true;
      }
    } catch (e) {
      regUni.innerHTML = `<option value="1" data-domain="diu.edu.bd">Daffodil International University (@diu.edu.bd)</option>`;
      updateDomainHint("diu.edu.bd");
      universitiesLoaded = true;
    }
  }

  function updateDomainHint(domain) {
    if (domainHint && domain) {
      domainHint.innerHTML = `Authorized institutional domain: <strong>@${domain}</strong>`;
    }
  }

  if (regUni) {
    regUni.addEventListener("change", () => {
      const selected = regUni.options[regUni.selectedIndex];
      const domain = selected.getAttribute("data-domain");
      updateDomainHint(domain);
    });
  }

  // Toggle Registration Password Visibility
  if (toggleRegPass && regPass) {
    toggleRegPass.addEventListener("click", () => {
      const isPass = regPass.type === "password";
      regPass.type = isPass ? "text" : "password";
      const eyeOpen = toggleRegPass.querySelector(".eye-open");
      const eyeClosed = toggleRegPass.querySelector(".eye-closed");
      if (eyeOpen && eyeClosed) {
        eyeOpen.style.display = isPass ? "none" : "block";
        eyeClosed.style.display = isPass ? "block" : "none";
      }
    });
  }

  // ID Card upload UI simulation
  if (uploadCard && uploadInput) {
    uploadCard.addEventListener("click", () => uploadInput.click());
    uploadInput.addEventListener("change", () => {
      if (uploadInput.files && uploadInput.files[0]) {
        const file = uploadInput.files[0];
        if (uploadTitle) {
          uploadTitle.innerHTML = `Selected: <strong>${file.name}</strong> (${(file.size / 1024).toFixed(1)} KB)`;
        }
      }
    });
  }

  function goToStep(stepNum) {
    clearFormErrors();
    [step1, step2, step3].forEach((pane, idx) => {
      if (pane) pane.style.display = idx + 1 === stepNum ? "block" : "none";
    });

    [node1, node2, node3].forEach((node, idx) => {
      if (!node) return;
      node.classList.remove("active", "completed");
      if (idx + 1 === stepNum) {
        node.classList.add("active");
      } else if (idx + 1 < stepNum) {
        node.classList.add("completed");
      }
    });
  }

  // Step 1 Validation & Next
  if (btnToStep2) {
    btnToStep2.addEventListener("click", () => {
      clearFormErrors();
      const name = regName ? regName.value.trim() : "";
      const uniId = regUni ? parseInt(regUni.value, 10) : null;
      const email = regEmail ? regEmail.value.trim().toLowerCase() : "";

      let hasError = false;

      if (!name || name.length < 2) {
        showFieldError("reg-name-error", "Please enter your full name (minimum 2 characters).");
        hasError = true;
      }

      if (!uniId) {
        showFieldError("reg-uni-error", "Please select your university.");
        hasError = true;
      }

      const selectedOption = regUni ? regUni.options[regUni.selectedIndex] : null;
      const expectedDomain = selectedOption ? selectedOption.getAttribute("data-domain") : "";

      if (!email || !email.includes("@")) {
        showFieldError("reg-email-error", "Please enter a valid institutional email.");
        hasError = true;
      } else if (expectedDomain && !email.endsWith("@" + expectedDomain) && !email.endsWith("." + expectedDomain)) {
        showFieldError("reg-email-error", `Email must match your university domain (@${expectedDomain}).`);
        hasError = true;
      }

      if (!hasError) {
        goToStep(2);
      }
    });
  }

  // Step 2 Navigation & Validation
  if (btnBackToStep1) {
    btnBackToStep1.addEventListener("click", () => goToStep(1));
  }

  if (btnToStep3) {
    btnToStep3.addEventListener("click", () => {
      clearFormErrors();
      const studentId = regStudentId ? regStudentId.value.trim() : "";

      let hasError = false;
      if (!studentId || studentId.length < 3) {
        showFieldError("reg-student-id-error", "Please enter your official Student ID / University ID number.");
        hasError = true;
      }

      if (!hasError) {
        goToStep(3);
      }
    });
  }

  if (btnBackToStep2) {
    btnBackToStep2.addEventListener("click", () => goToStep(2));
  }

  // Step 3 Submission
  if (signupForm) {
    signupForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearFormErrors();

      const name = regName.value.trim();
      const username = regUsername && regUsername.value.trim() ? regUsername.value.trim() : null;
      const uniId = parseInt(regUni.value, 10);
      const email = regEmail.value.trim().toLowerCase();
      const studentId = regStudentId.value.trim();
      const password = regPass.value;
      const confirmPassword = regConfirm.value;
      const termsAccepted = regTerms ? regTerms.checked : true;

      let hasError = false;

      if (!password || password.length < 8) {
        showFieldError("reg-password-error", "Password must be at least 8 characters long.");
        hasError = true;
      }

      if (password !== confirmPassword) {
        showFieldError("reg-confirm-error", "Passwords do not match.");
        hasError = true;
      }

      if (!termsAccepted) {
        showFieldError("reg-terms-error", "You must agree to the Terms of Service and Safety Charter.");
        hasError = true;
      }

      if (hasError) return;

      if (regSubmit) {
        regSubmit.disabled = true;
        regSubmit.innerHTML = `<span>Creating Account...</span>`;
      }

      try {
        const response = await fetch("/api/v1/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            full_name: name,
            username: username,
            university_id: uniId,
            email: email,
            student_id: studentId || null,
            password: password,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          const errorMsg = data.error?.message || data.detail || "Registration failed. Please check your inputs.";
          if (alertBox) {
            alertBox.className = "form-feedback error";
            alertBox.style.backgroundColor = "var(--danger-bg)";
            alertBox.style.borderColor = "rgba(239, 68, 68, 0.2)";
            alertBox.style.color = "var(--danger)";
            alertBox.textContent = errorMsg;
            alertBox.style.display = "block";
          }
        } else {
          if (data.dev_verification_code) {
            sessionStorage.setItem("last_dev_code", data.dev_verification_code);
          }
          sessionStorage.setItem("verify_email", email);
          window.location.hash = `#/verify-email?email=${encodeURIComponent(email)}`;
        }
      } catch (err) {
        if (alertBox) {
          alertBox.className = "form-feedback error";
          alertBox.textContent = "Unable to connect to registration server. Please check backend status.";
          alertBox.style.display = "block";
        }
      } finally {
        if (regSubmit) {
          regSubmit.disabled = false;
          regSubmit.innerHTML = `<span>Create Account &rarr;</span>`;
        }
      }
    });
  }
}
