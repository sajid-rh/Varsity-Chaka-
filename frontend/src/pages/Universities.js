/**
 * Universities Page View
 * Fetches dynamic universities from backend API (/api/v1/universities)
 */
export function renderUniversitiesPage() {
  return `
    <!-- HEADER -->
    <section class="section section-muted" style="padding-top: 4rem; padding-bottom: 3.5rem;">
      <div class="container text-center" style="max-width: 800px;">
        <span class="badge badge-primary">Campus Coverage</span>
        <h1 style="margin: 1rem 0 1.25rem 0;">Supported Universities</h1>
        <p style="font-size: 1.15rem;">
          Varsity Chaka operates on a secure multi-tenant architecture. Explore active campus networks and see how upcoming universities can join.
        </p>
      </div>
    </section>

    <!-- LIVE TENANTS CONTAINER -->
    <section class="section">
      <div class="container">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h2 style="font-size: 1.75rem;">Active Campus Tenants</h2>
            <p style="font-size: 0.95rem;">Live university tenants currently configured in the database engine.</p>
          </div>
          <div id="uni-status-indicator" class="badge badge-live">
            <span class="pulse-dot"></span>
            <span>Checking Database...</span>
          </div>
        </div>

        <!-- Dynamic University Cards Grid -->
        <div id="universities-grid" class="grid grid-2">
          <!-- DIU Default Card (pre-rendered fallback while API loads) -->
          <div class="card" style="border: 2px solid var(--primary); position: relative; overflow: hidden;">
            <div style="position: absolute; top: 1.25rem; right: 1.25rem;">
              <span class="badge badge-live">Active Launch Tenant</span>
            </div>

            <div style="display: flex; align-items: center; gap: 1.25rem; margin-bottom: 1.5rem;">
              <div style="width: 58px; height: 58px; border-radius: var(--radius-md); background: #16a34a; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 800; font-size: 1.25rem;">
                DIU
              </div>
              <div>
                <h3 style="font-size: 1.35rem; margin-bottom: 0.2rem;">Daffodil International University</h3>
                <div style="font-size: 0.85rem; color: var(--text-muted);">Tenant Slug: <code>diu</code> &bull; Domain: <code>@diu.edu.bd</code></div>
              </div>
            </div>

            <p style="font-size: 0.95rem; margin-bottom: 1.25rem;">
              Primary pilot deployment serving the major daily commute corridor between Dhaka metropolitan centers and the Daffodil Smart City campus at Ashulia.
            </p>

            <div style="background-color: var(--bg-subtle); padding: 1rem; border-radius: var(--radius-md); margin-bottom: 1.5rem;">
              <div style="font-weight: 700; font-size: 0.85rem; color: var(--text-main); margin-bottom: 0.5rem;">Key Campus Corridors:</div>
              <ul style="font-size: 0.85rem; color: var(--text-muted); padding-left: 1.2rem; display: flex; flex-direction: column; gap: 0.25rem;">
                <li>Mirpur (10, 1, 2) &harr; Daffodil Smart City (Ashulia)</li>
                <li>Uttara / Abdullahpur &harr; DSC Ashulia Campus</li>
                <li>Dhanmondi / Shukrabad &harr; DSC Ashulia Campus</li>
                <li>Gazipur / Chandra &harr; DSC Ashulia Campus</li>
              </ul>
            </div>

            <div style="display: flex; gap: 0.75rem; align-items: center;">
              <a href="#/register" class="btn btn-primary btn-sm">Sign Up with @diu.edu.bd</a>
              <a href="#/contact" class="btn btn-outline btn-sm">Campus Support</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- EXPANSION ROADMAP & REQUEST FORM -->
    <section class="section section-muted" id="request">
      <div class="container" style="max-width: 820px;">
        <div class="card" style="padding: 3rem;">
          <div class="text-center" style="margin-bottom: 2rem;">
            <span class="badge badge-accent">Multi-Tenant Scalability</span>
            <h2 style="margin: 0.75rem 0 0.5rem 0;">Want Varsity Chaka at Your University?</h2>
            <p style="font-size: 0.95rem;">
              Our database and API architecture is pre-configured to onboard new universities with isolated tenant domains (e.g. BRACU, NSU, AIUB, UIU, IUB, AUST).
            </p>
          </div>

          <form id="uni-request-form" style="display: flex; flex-direction: column; gap: 1.25rem;">
            <div class="grid grid-2">
              <div>
                <label class="form-label" for="req-uni-name">University Name</label>
                <input type="text" id="req-uni-name" class="form-control" placeholder="e.g. North South University" required />
              </div>
              <div>
                <label class="form-label" for="req-uni-domain">Student Email Domain</label>
                <input type="text" id="req-uni-domain" class="form-control" placeholder="e.g. @northsouth.edu" required />
              </div>
            </div>

            <div>
              <label class="form-label" for="req-uni-contact">Your Campus Email</label>
              <input type="email" id="req-uni-contact" class="form-control" placeholder="your.name@university.edu" required />
            </div>

            <div style="text-align: center; margin-top: 0.5rem;">
              <button type="submit" class="btn btn-secondary">Submit Campus Expansion Request</button>
            </div>
            <div id="req-feedback" class="form-feedback" style="display: none; text-align: center;"></div>
          </form>
        </div>
      </div>
    </section>
  `;
}

export async function initUniversitiesEvents() {
  const grid = document.getElementById("universities-grid");
  const indicator = document.getElementById("uni-status-indicator");
  const form = document.getElementById("uni-request-form");
  const feedback = document.getElementById("req-feedback");

  // Attempt to fetch universities dynamically from the backend
  try {
    const res = await fetch("/api/v1/universities");
    if (res.ok) {
      const universities = await res.json();
      if (indicator) {
        indicator.innerHTML = `<span class="pulse-dot"></span><span>${universities.length} Tenant${universities.length > 1 ? "s" : ""} Online</span>`;
        indicator.className = "badge badge-live";
      }

      if (grid && universities.length > 0) {
        grid.innerHTML = universities
          .map(
            (u) => `
            <div class="card" style="border: 2px solid ${u.primary_color || "var(--primary)"}; position: relative; overflow: hidden;">
              <div style="position: absolute; top: 1.25rem; right: 1.25rem;">
                <span class="badge badge-live">${u.is_active ? "Active Launch Tenant" : "Upcoming"}</span>
              </div>

              <div style="display: flex; align-items: center; gap: 1.25rem; margin-bottom: 1.5rem;">
                <div style="width: 58px; height: 58px; border-radius: var(--radius-md); background: ${u.primary_color || "#16a34a"}; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 800; font-size: 1.25rem;">
                  ${u.slug.toUpperCase()}
                </div>
                <div>
                  <h3 style="font-size: 1.35rem; margin-bottom: 0.2rem;">${u.name}</h3>
                  <div style="font-size: 0.85rem; color: var(--text-muted);">
                    Tenant Slug: <code>${u.slug}</code> &bull; Domain: <code>@${u.email_domain}</code>
                  </div>
                </div>
              </div>

              <p style="font-size: 0.95rem; margin-bottom: 1.25rem;">
                Configured university tenant in Varsity Chaka. Verified students with <strong>@${u.email_domain}</strong> accounts are eligible for peer ride-sharing and cost-sharing.
              </p>

              <div style="background-color: var(--bg-subtle); padding: 1rem; border-radius: var(--radius-md); margin-bottom: 1.5rem;">
                <div style="font-weight: 700; font-size: 0.85rem; color: var(--text-main); margin-bottom: 0.5rem;">Key Campus Corridors:</div>
                <ul style="font-size: 0.85rem; color: var(--text-muted); padding-left: 1.2rem; display: flex; flex-direction: column; gap: 0.25rem;">
                  <li>Mirpur (10, 1, 2) &harr; Daffodil Smart City (Ashulia)</li>
                  <li>Uttara / Abdullahpur &harr; DSC Ashulia Campus</li>
                  <li>Dhanmondi / Shukrabad &harr; DSC Ashulia Campus</li>
                  <li>Gazipur / Chandra &harr; DSC Ashulia Campus</li>
                </ul>
              </div>

              <div style="display: flex; gap: 0.75rem; align-items: center;">
                <a href="#/register" class="btn btn-primary btn-sm">Sign Up with @${u.email_domain}</a>
                <a href="#/contact" class="btn btn-outline btn-sm">Campus Support</a>
              </div>
            </div>
          `
          )
          .join("");

        // Rebind phase 2 modals for dynamically rendered buttons
        document.querySelectorAll("[data-open-phase2-modal]").forEach((el) => {
          el.addEventListener("click", (e) => {
            e.preventDefault();
            const modal = document.getElementById("phase2-modal");
            if (modal) modal.classList.add("active");
          });
        });
      }
    }
  } catch (err) {
    if (indicator) {
      indicator.innerHTML = `<span>Standalone Preview</span>`;
      indicator.className = "badge";
    }
  }

  // Handle University Request Form
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const uniName = document.getElementById("req-uni-name").value.trim();
      if (feedback) {
        feedback.textContent = `Thank you! Your request for "${uniName}" has been logged. We will evaluate student density and campus routes.`;
        feedback.className = "form-feedback success";
        feedback.style.display = "block";
      }
      form.reset();
    });
  }
}

