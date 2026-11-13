/**
 * Register Page View
 * Multi-University Student Registration with Domain Validation
 */
export function renderRegisterPage() {
  return `
    <section class="section" style="padding-top: 3.5rem; padding-bottom: 5rem;">
      <div class="container" style="max-width: 580px;">
        <div class="card" style="padding: 2.75rem 2.5rem; box-shadow: var(--shadow-xl);">
          
          <div class="text-center" style="margin-bottom: 2rem;">
            <div style="display: inline-flex; align-items: center; justify-content: center; width: 48px; height: 48px; border-radius: var(--radius-md); background: var(--primary-light); color: var(--primary); margin-bottom: 1rem;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <line x1="19" y1="8" x2="19" y2="14"></line>
                <line x1="22" y1="11" x2="16" y2="11"></line>
              </svg>
            </div>
            <h1 style="font-size: 1.85rem; margin-bottom: 0.5rem;">Join Varsity Chaka</h1>
            <p style="font-size: 0.95rem;">Exclusively for verified university students and campus personnel.</p>
          </div>

          <!-- Alert message box -->
          <div id="register-alert" class="form-feedback error" style="display: none; padding: 0.75rem 1rem; border-radius: var(--radius-sm); margin-bottom: 1.5rem; background-color: var(--danger-bg); border: 1px solid rgba(239, 68, 68, 0.2);"></div>

          <form id="register-form" novalidate>
            <!-- Full Name -->
            <div class="form-group">
              <label class="form-label" for="reg-name">Full Name <span style="color: var(--danger);">*</span></label>
              <input type="text" id="reg-name" class="form-control" placeholder="e.g. Tanvir Ahmed" required />
              <div class="form-feedback error" id="reg-name-error" style="display: none;"></div>
            </div>

            <!-- University Selector -->
            <div class="form-group">
              <label class="form-label" for="reg-university">Select Your University <span style="color: var(--danger);">*</span></label>
              <select id="reg-university" class="form-control" required>
                <option value="" disabled selected>Loading universities...</option>
              </select>
              <div id="reg-domain-hint" style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.35rem;"></div>
              <div class="form-feedback error" id="reg-uni-error" style="display: none;"></div>
            </div>

            <!-- Institutional Email -->
            <div class="form-group">
              <label class="form-label" for="reg-email">Institutional Email Address <span style="color: var(--danger);">*</span></label>
              <input type="email" id="reg-email" class="form-control" placeholder="your.name@diu.edu.bd" required />
              <div class="form-feedback error" id="reg-email-error" style="display: none;"></div>
            </div>

            <!-- Student ID (Optional) -->
            <div class="form-group">
              <label class="form-label" for="reg-student-id">Student ID / Faculty ID <span style="font-size: 0.8rem; color: var(--text-light);">(Optional)</span></label>
              <input type="text" id="reg-student-id" class="form-control" placeholder="e.g. 201-15-1234" />
            </div>

            <!-- Password -->
            <div class="form-group">
              <label class="form-label" for="reg-password">Password <span style="color: var(--danger);">*</span></label>
              <input type="password" id="reg-password" class="form-control" placeholder="At least 8 characters" required />
              <div class="form-feedback error" id="reg-password-error" style="display: none;"></div>
            </div>

            <!-- Confirm Password -->
            <div class="form-group">
              <label class="form-label" for="reg-confirm-password">Confirm Password <span style="color: var(--danger);">*</span></label>
              <input type="password" id="reg-confirm-password" class="form-control" placeholder="Re-type your password" required />
              <div class="form-feedback error" id="reg-confirm-error" style="display: none;"></div>
            </div>

            <button type="submit" id="reg-submit-btn" class="btn btn-primary btn-lg" style="width: 100%; margin-top: 1rem;">
              <span>Create Account</span>
            </button>
          </form>

          <div style="margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid var(--border-subtle); text-align: center; font-size: 0.92rem; color: var(--text-muted);">
            Already have a verified account? <a href="#/login" style="font-weight: 600;">Log In here</a>
          </div>

        </div>
      </div>
    </section>
  `;
}

export async function initRegisterEvents() {
  const form = document.getElementById("register-form");
  const uniSelect = document.getElementById("reg-university");
  const domainHint = document.getElementById("reg-domain-hint");
  const alertBox = document.getElementById("register-alert");
  const submitBtn = document.getElementById("reg-submit-btn");

  let universities = [];

  // Fetch live universities
  try {
    const res = await fetch("/api/v1/universities/");
    if (res.ok) {
      universities = await res.json();
      if (uniSelect) {
        uniSelect.innerHTML = `
          <option value="" disabled selected>-- Choose your university --</option>
          ${universities
            .map(
              (u) =>
                `<option value="${u.id}" data-domain="${u.email_domain}">${u.name} (@${u.email_domain})</option>`
            )
            .join("")}
        `;
        // Pre-select DIU if available
        const diu = universities.find((u) => u.slug === "diu");
        if (diu) {
          uniSelect.value = diu.id;
          updateDomainHint(diu.email_domain);
        }
      }
    }
  } catch (e) {
    if (uniSelect) {
      uniSelect.innerHTML = `<option value="1" data-domain="diu.edu.bd">Daffodil International University (@diu.edu.bd)</option>`;
      updateDomainHint("diu.edu.bd");
    }
  }

  function updateDomainHint(domain) {
    if (domainHint && domain) {
      domainHint.innerHTML = `Required institutional email ending: <strong>@${domain}</strong>`;
    }
  }

  if (uniSelect) {
    uniSelect.addEventListener("change", () => {
      const selected = uniSelect.options[uniSelect.selectedIndex];
      const domain = selected.getAttribute("data-domain");
      updateDomainHint(domain);
    });
  }

  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Reset errors
    document.querySelectorAll(".form-feedback.error").forEach((el) => {
      el.style.display = "none";
      el.textContent = "";
    });
    if (alertBox) alertBox.style.display = "none";

    const name = document.getElementById("reg-name").value.trim();
    const uniId = parseInt(uniSelect.value, 10);
    const email = document.getElementById("reg-email").value.trim().toLowerCase();
    const studentId = document.getElementById("reg-student-id").value.trim();
    const password = document.getElementById("reg-password").value;
    const confirmPassword = document.getElementById("reg-confirm-password").value;

    let hasError = false;

    if (!name || name.length < 2) {
      showError("reg-name-error", "Please enter your full name (minimum 2 characters).");
      hasError = true;
    }

    if (!uniId) {
      showError("reg-uni-error", "Please select your university.");
      hasError = true;
    }

    const selectedOption = uniSelect.options[uniSelect.selectedIndex];
    const expectedDomain = selectedOption ? selectedOption.getAttribute("data-domain") : "";

    if (!email || !email.includes("@")) {
      showError("reg-email-error", "Please enter a valid institutional email.");
      hasError = true;
    } else if (expectedDomain && !email.endsWith("@" + expectedDomain) && !email.endsWith("." + expectedDomain)) {
      showError(
        "reg-email-error",
        `Email must belong to your selected university (@${expectedDomain}).`
      );
      hasError = true;
    }

    if (!password || password.length < 8) {
      showError("reg-password-error", "Password must be at least 8 characters long.");
      hasError = true;
    }

    if (password !== confirmPassword) {
      showError("reg-confirm-error", "Passwords do not match.");
      hasError = true;
    }

    if (hasError) return;

    // Submit registration to backend
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Registering...</span>`;
    }

    try {
      const response = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: name,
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
          alertBox.textContent = errorMsg;
          alertBox.style.display = "block";
        }
      } else {
        // Save dev verification code in sessionStorage if provided
        if (data.dev_verification_code) {
          sessionStorage.setItem("last_dev_code", data.dev_verification_code);
        }
        sessionStorage.setItem("verify_email", email);
        // Redirect to email verification page
        window.location.hash = `#/verify-email?email=${encodeURIComponent(email)}`;
      }
    } catch (err) {
      if (alertBox) {
        alertBox.textContent = "Unable to connect to the server. Please ensure the backend is running.";
        alertBox.style.display = "block";
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>Create Account</span>`;
      }
    }
  });

  function showError(id, msg) {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = msg;
      el.style.display = "block";
    }
  }
}

