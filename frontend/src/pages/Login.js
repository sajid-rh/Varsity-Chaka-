import { setAuth, isAuthenticated, getUser, getRoleRedirectPath } from "../utils/auth.js";

/**
 * Premium Compact Split-Screen Authentication View
 * - Left: Varsity Chaka branding with the existing motorcycle background image
 * - Right: Compact tabbed authentication panel (Log In | Sign Up)
 */
export function renderLoginPage(initialTab = "login") {
  return `
    <div class="auth-page-container">
      <div class="auth-split-card">
        
        <!-- LEFT SIDE: Simple & Focused Brand/Motorcycle Experience -->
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

        <!-- RIGHT SIDE: Compact Tabbed Authentication Panel -->
        <div class="auth-form-panel">
          
          <!-- Topbar with Back to Home -->
          <div class="auth-form-topbar">
            <a href="#/" class="auth-back-link" title="Return to public homepage">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              <span>Back to Home</span>
            </a>
            <span style="font-size: 0.78rem; color: var(--text-light); font-weight: 600;">Safe Campus Commuting</span>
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

          <!-- Alert / Info Box -->
          <div id="auth-alert" class="form-feedback error" style="display: none; padding: 0.75rem 0.9rem; border-radius: var(--radius-sm); margin-bottom: 1rem; background-color: var(--danger-bg); border: 1px solid rgba(239, 68, 68, 0.2); font-size: 0.85rem;"></div>

          <!-- ============================================== -->
          <!-- LOG IN SECTION                                  -->
          <!-- ============================================== -->
          <div id="auth-login-section" style="${initialTab === "login" ? "display: block;" : "display: none;"}">
            <div class="auth-form-header">
              <h1 class="auth-form-title">Welcome Back</h1>
              <p class="auth-form-subtitle">Sign in to continue to Varsity Chaka.</p>
            </div>

            <form id="login-form" novalidate>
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
            <div id="unverified-helper" style="display: none; margin-top: 1rem; padding: 0.75rem 0.85rem; background-color: var(--accent-light); border-radius: var(--radius-sm); font-size: 0.82rem; color: #92400e;">
              <div style="font-weight: 600;">Email not verified yet?</div>
              <a id="unverified-link" href="#/verify-email" style="font-weight: 700; color: #b45309; text-decoration: underline; margin-top: 0.2rem; display: inline-block;">
                Complete verification with code &rarr;
              </a>
            </div>

            <!-- Dev Quick Fill Helper -->
            <div class="auth-dev-helper">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;">
                <span style="font-weight: 700; color: var(--text-muted);">Quick-Fill Credentials (Dev):</span>
              </div>
              <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
                <button type="button" id="quick-admin-btn" class="btn btn-outline btn-sm" style="font-size: 0.75rem; padding: 0.25rem 0.55rem;">
                  Admin (tarek)
                </button>
                <button type="button" id="quick-student-btn" class="btn btn-outline btn-sm" style="font-size: 0.75rem; padding: 0.25rem 0.55rem;">
                  Student Demo
                </button>
              </div>
            </div>
          </div>

          <!-- ============================================== -->
          <!-- SIGN UP SECTION                                 -->
          <!-- ============================================== -->
          <div id="auth-signup-section" style="${initialTab === "signup" ? "display: block;" : "display: none;"}">
            <div class="auth-form-header">
              <h1 class="auth-form-title">Create Account</h1>
              <p class="auth-form-subtitle">Join verified university students for safe cost-sharing commutes.</p>
            </div>

            <form id="signup-form" novalidate>
              <!-- Full Name -->
              <div class="auth-field">
                <label class="form-label" for="reg-name">Full Name <span style="color: var(--danger);">*</span></label>
                <input type="text" id="reg-name" class="form-control" placeholder="e.g. Tanvir Ahmed" required />
                <div class="form-feedback error" id="reg-name-error" style="display: none; margin-top: 0.25rem; font-size: 0.8rem;"></div>
              </div>

              <!-- University Selector -->
              <div class="auth-field">
                <label class="form-label" for="reg-university">Select University <span style="color: var(--danger);">*</span></label>
                <select id="reg-university" class="form-control" required>
                  <option value="" disabled selected>Loading universities...</option>
                </select>
                <div id="reg-domain-hint" style="font-size: 0.78rem; color: var(--text-muted); margin-top: 0.25rem;"></div>
                <div class="form-feedback error" id="reg-uni-error" style="display: none; margin-top: 0.25rem; font-size: 0.8rem;"></div>
              </div>

              <!-- Institutional Email -->
              <div class="auth-field">
                <label class="form-label" for="reg-email">Institutional Email Address <span style="color: var(--danger);">*</span></label>
                <input type="email" id="reg-email" class="form-control" placeholder="your.name@diu.edu.bd" required />
                <div class="form-feedback error" id="reg-email-error" style="display: none; margin-top: 0.25rem; font-size: 0.8rem;"></div>
              </div>

              <!-- Password & Confirm Password (Grid) -->
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
                <div class="auth-field">
                  <label class="form-label" for="reg-password">Password <span style="color: var(--danger);">*</span></label>
                  <input type="password" id="reg-password" class="form-control" placeholder="At least 8 chars" required />
                  <div class="form-feedback error" id="reg-password-error" style="display: none; margin-top: 0.25rem; font-size: 0.8rem;"></div>
                </div>
                <div class="auth-field">
                  <label class="form-label" for="reg-confirm-password">Confirm Password <span style="color: var(--danger);">*</span></label>
                  <input type="password" id="reg-confirm-password" class="form-control" placeholder="Re-type password" required />
                  <div class="form-feedback error" id="reg-confirm-error" style="display: none; margin-top: 0.25rem; font-size: 0.8rem;"></div>
                </div>
              </div>

              <!-- Submit Button -->
              <button type="submit" id="reg-submit-btn" class="btn btn-primary auth-submit-btn" style="margin-top: 0.5rem;">
                <span>Sign Up &rarr;</span>
              </button>
            </form>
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

  // Determine tab from URL if present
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
          <strong>Password Reset:</strong> For verified student privacy, credentials are tied to institutional identity. Please contact DIU campus administration or email <strong>support@varsitychaka.com</strong> to reset your login credentials.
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

  // Toggle Password Visibility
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

  // Quick-fill buttons
  const quickAdmin = document.getElementById("quick-admin-btn");
  if (quickAdmin && loginIdent && loginPass) {
    quickAdmin.addEventListener("click", () => {
      loginIdent.value = "tarek";
      loginPass.value = "tarek12345";
      clearFormErrors();
    });
  }

  const quickStudent = document.getElementById("quick-student-btn");
  if (quickStudent && loginIdent && loginPass) {
    quickStudent.addEventListener("click", () => {
      loginIdent.value = "student.lifecycle@diu.edu.bd";
      loginPass.value = "SecurePassword123!";
      clearFormErrors();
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
          const errorMsg = data.error?.message || data.detail || "Authentication failed. Please check credentials.";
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
  // SIGN UP (REGISTRATION) FORM LOGIC
  // ==========================================
  const signupForm = document.getElementById("signup-form");
  const regName = document.getElementById("reg-name");
  const regUni = document.getElementById("reg-university");
  const domainHint = document.getElementById("reg-domain-hint");
  const regEmail = document.getElementById("reg-email");
  const regPass = document.getElementById("reg-password");
  const regConfirm = document.getElementById("reg-confirm-password");
  const regSubmit = document.getElementById("reg-submit-btn");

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
      domainHint.innerHTML = `Authorized domain: <strong>@${domain}</strong>`;
    }
  }

  if (regUni) {
    regUni.addEventListener("change", () => {
      const selected = regUni.options[regUni.selectedIndex];
      const domain = selected.getAttribute("data-domain");
      updateDomainHint(domain);
    });
  }

  if (signupForm) {
    signupForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearFormErrors();

      const name = regName.value.trim();
      const uniId = parseInt(regUni.value, 10);
      const email = regEmail.value.trim().toLowerCase();
      const password = regPass.value;
      const confirmPassword = regConfirm.value;

      let hasError = false;

      if (!name || name.length < 2) {
        showFieldError("reg-name-error", "Please enter your full name (minimum 2 characters).");
        hasError = true;
      }

      if (!uniId) {
        showFieldError("reg-uni-error", "Please select your university.");
        hasError = true;
      }

      const selectedOption = regUni.options[regUni.selectedIndex];
      const expectedDomain = selectedOption ? selectedOption.getAttribute("data-domain") : "";

      if (!email || !email.includes("@")) {
        showFieldError("reg-email-error", "Please enter a valid institutional email.");
        hasError = true;
      } else if (expectedDomain && !email.endsWith("@" + expectedDomain) && !email.endsWith("." + expectedDomain)) {
        showFieldError("reg-email-error", `Email must match your university domain (@${expectedDomain}).`);
        hasError = true;
      }

      if (!password || password.length < 8) {
        showFieldError("reg-password-error", "Password must be at least 8 characters long.");
        hasError = true;
      }

      if (password !== confirmPassword) {
        showFieldError("reg-confirm-error", "Passwords do not match.");
        hasError = true;
      }

      if (hasError) return;

      if (regSubmit) {
        regSubmit.disabled = true;
        regSubmit.innerHTML = `<span>Registering...</span>`;
      }

      try {
        const response = await fetch("/api/v1/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            full_name: name,
            university_id: uniId,
            email: email,
            student_id: null,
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
          alertBox.textContent = "Unable to connect to the server. Please check backend status.";
          alertBox.style.display = "block";
        }
      } finally {
        if (regSubmit) {
          regSubmit.disabled = false;
          regSubmit.innerHTML = `<span>Sign Up &rarr;</span>`;
        }
      }
    });
  }
}
