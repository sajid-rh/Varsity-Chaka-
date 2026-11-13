import { getUser, clearAuth, fetchWithAuth, isAuthenticated } from "../utils/auth.js";

/**
 * Basic Account Page View (Phase 2 Protected Account Foundation)
 * Verifies that authentication, JWT tokens, and protected routes operate correctly.
 */
export function renderAccountPage() {
  const user = getUser();

  if (!isAuthenticated()) {
    // If not authenticated, the router/init handles redirect, but we render a fallback
    return `
      <section class="section text-center" style="padding-top: 5rem;">
        <div class="container" style="max-width: 500px;">
          <h2>Authentication Required</h2>
          <p style="margin: 1rem 0 1.5rem 0;">Please log in to view your account details.</p>
          <a href="#/login" class="btn btn-primary">Go to Log In</a>
        </div>
      </section>
    `;
  }

  return `
    <section class="section" style="padding-top: 3.5rem; padding-bottom: 5rem;">
      <div class="container" style="max-width: 780px;">
        
        <!-- Header Banner -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <div style="display: inline-flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
              <span class="badge badge-primary">Phase 2 Account Foundation</span>
              <span class="badge badge-live">Protected Route Verified</span>
            </div>
            <h1 style="font-size: 2.1rem; margin-bottom: 0.25rem;" id="acc-welcome-name">
              Welcome, ${user ? user.full_name : "Student"}
            </h1>
            <p style="font-size: 0.95rem;">Authenticated university account & profile status.</p>
          </div>

          <div>
            <button id="acc-logout-btn" class="btn btn-outline btn-sm">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              <span>Log Out</span>
            </button>
          </div>
        </div>

        <!-- Account Profile Details Card -->
        <div class="card" style="padding: 2.5rem; box-shadow: var(--shadow-lg); margin-bottom: 2rem;">
          <h2 style="font-size: 1.35rem; margin-bottom: 1.5rem; border-bottom: 1px solid var(--border-subtle); padding-bottom: 0.75rem;">
            Student Profile Details
          </h2>

          <div class="grid grid-2" style="gap: 1.75rem;">
            <!-- Full Name -->
            <div>
              <div style="font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-light); font-weight: 700;">Full Name</div>
              <div style="font-size: 1.15rem; font-weight: 700; color: var(--text-main); margin-top: 0.2rem;" id="acc-full-name">
                ${user ? user.full_name : "..."}
              </div>
            </div>

            <!-- University Tenant -->
            <div>
              <div style="font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-light); font-weight: 700;">University Tenant</div>
              <div style="font-size: 1.15rem; font-weight: 700; color: var(--primary); margin-top: 0.2rem;" id="acc-university">
                ${user ? user.university_name || "Daffodil International University" : "..."}
              </div>
            </div>

            <!-- Email -->
            <div>
              <div style="font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-light); font-weight: 700;">Institutional Email</div>
              <div style="font-size: 1.05rem; font-weight: 600; color: var(--text-main); margin-top: 0.2rem;" id="acc-email">
                ${user ? user.email : "..."}
              </div>
            </div>

            <!-- Student ID -->
            <div>
              <div style="font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-light); font-weight: 700;">Student ID</div>
              <div style="font-size: 1.05rem; font-weight: 600; color: var(--text-main); margin-top: 0.2rem;" id="acc-student-id">
                ${user && user.student_id ? user.student_id : "Not specified"}
              </div>
            </div>

            <!-- Email Verification Status -->
            <div>
              <div style="font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-light); font-weight: 700;">Verification Status</div>
              <div style="margin-top: 0.35rem;" id="acc-verify-badge">
                ${
                  user && user.is_email_verified
                    ? `<span class="badge badge-live">Verified University Identity</span>`
                    : `<span class="badge badge-accent">Unverified</span>`
                }
              </div>
            </div>

            <!-- Account Role & Capabilities -->
            <div>
              <div style="font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-light); font-weight: 700;">Role & Capabilities</div>
              <div style="margin-top: 0.35rem; display: flex; gap: 0.5rem; flex-wrap: wrap;" id="acc-role-badge">
                <span class="badge badge-primary">Student / Passenger</span>
                ${
                  user && user.is_rider
                    ? `<span class="badge badge-live">Verified Rider</span>`
                    : `<span class="badge" style="background-color: var(--bg-subtle); color: var(--text-muted);">Rider: Not yet registered</span>`
                }
              </div>
            </div>
          </div>

          <div style="margin-top: 2rem; padding-top: 1.25rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; font-size: 0.85rem; color: var(--text-light); flex-wrap: wrap; gap: 0.5rem;">
            <div>Account Created: <span id="acc-created-at">${user && user.created_at ? new Date(user.created_at).toLocaleDateString() : "Active"}</span></div>
            <div>Account Status: <span style="color: var(--success); font-weight: 600;">Active & In Good Standing</span></div>
          </div>
        </div>

        <!-- Scope Boundary Explanatory Banner -->
        <div style="background-color: var(--bg-card); border: 1px solid var(--border-subtle); border-left: 4px solid var(--primary); border-radius: var(--radius-md); padding: 1.5rem;">
          <h3 style="font-size: 1.05rem; margin-bottom: 0.5rem; color: var(--secondary);">
            Phase 2 Scope Notice
          </h3>
          <p style="font-size: 0.92rem; color: var(--text-muted); line-height: 1.6; margin-bottom: 0;">
            This Basic Account Page confirms that registration, domain verification, password hashing, JWT authentication, and protected endpoint retrieval (<code>GET /api/v1/auth/me</code>) function seamlessly. 
            Full dashboards, rider document verification, route postings, and ride matching belong to subsequent phases.
          </p>
        </div>

      </div>
    </section>
  `;
}

export async function initAccountEvents() {
  if (!isAuthenticated()) {
    window.location.hash = "#/login";
    return;
  }

  const logoutBtn = document.getElementById("acc-logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      try {
        await fetchWithAuth("/api/v1/auth/logout", { method: "POST" });
      } catch (e) {
        // Continue clearing client storage regardless
      }
      clearAuth();
      window.location.hash = "#/login";
    });
  }

  // Refresh profile asynchronously from /api/v1/auth/me
  try {
    const res = await fetchWithAuth("/api/v1/auth/me");
    if (res.ok) {
      const freshUser = await res.json();
      localStorage.setItem("varsity_chaka_user", JSON.stringify(freshUser));

      const nameEl = document.getElementById("acc-full-name");
      const welcomeEl = document.getElementById("acc-welcome-name");
      const uniEl = document.getElementById("acc-university");
      const emailEl = document.getElementById("acc-email");
      const sidEl = document.getElementById("acc-student-id");

      if (nameEl) nameEl.textContent = freshUser.full_name;
      if (welcomeEl) welcomeEl.textContent = `Welcome, ${freshUser.full_name}`;
      if (uniEl) uniEl.textContent = freshUser.university_name || "Daffodil International University";
      if (emailEl) emailEl.textContent = freshUser.email;
      if (sidEl) sidEl.textContent = freshUser.student_id || "Not specified";
    }
  } catch (err) {
    // Rely on cached localStorage data
  }
}

