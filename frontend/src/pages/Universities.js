import { t } from "../utils/i18n.js";
import { apiFetch } from "../utils/api.js";

/**
 * Universities Page View (Fully Bilingual)
 * Fetches dynamic universities from backend API (/api/v1/universities)
 */
export function renderUniversitiesPage() {
  return `
    <!-- HEADER -->
    <section class="section section-muted" style="padding-top: 4rem; padding-bottom: 3.5rem;">
      <div class="container text-center" style="max-width: 800px;">
        <span class="badge badge-primary">${t("uni_badge")}</span>
        <h1 style="margin: 1rem 0 1.25rem 0;">${t("uni_title")}</h1>
        <p style="font-size: 1.15rem;">
          ${t("uni_desc")}
        </p>
      </div>
    </section>

    <!-- LIVE TENANTS CONTAINER -->
    <section class="section">
      <div class="container">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h2 style="font-size: 1.75rem;">${t("uni_tenants_title")}</h2>
            <p style="font-size: 0.95rem;">${t("uni_tenants_desc")}</p>
          </div>
          <div id="uni-status-indicator" class="badge badge-live">
            <span class="pulse-dot"></span>
            <span>${t("uni_checking")}</span>
          </div>
        </div>

        <!-- Dynamic University Cards Grid -->
        <div id="universities-grid" class="grid grid-2">
          <!-- DIU Default Card (pre-rendered fallback while API loads) -->
          <div class="card" style="border: 2px solid var(--primary); position: relative; overflow: hidden;">
            <div style="position: absolute; top: 1.25rem; right: 1.25rem;">
              <span class="badge badge-live">${t("uni_active_badge")}</span>
            </div>

            <div style="display: flex; align-items: center; gap: 1.25rem; margin-bottom: 1.5rem;">
              <div style="width: 58px; height: 58px; border-radius: var(--radius-md); background: #16a34a; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 800; font-size: 1.25rem;">
                DIU
              </div>
              <div>
                <h3 style="font-size: 1.35rem; margin-bottom: 0.2rem;">Daffodil International University</h3>
                <div style="font-size: 0.85rem; color: var(--text-muted);">${t("uni_slug_label")} <code>diu</code> &bull; ${t("uni_domain_label")} <code>@diu.edu.bd</code></div>
              </div>
            </div>

            <p style="font-size: 0.95rem; margin-bottom: 1.25rem;">
              ${t("uni_diu_desc")}
            </p>

            <div style="background-color: var(--bg-subtle); padding: 1rem; border-radius: var(--radius-md); margin-bottom: 1.5rem;">
              <div style="font-weight: 700; font-size: 0.85rem; color: var(--text-main); margin-bottom: 0.5rem;">${t("uni_corridors_title")}</div>
              <ul style="font-size: 0.85rem; color: var(--text-muted); padding-left: 1.2rem; display: flex; flex-direction: column; gap: 0.25rem;">
                <li>${t("uni_corridor1")}</li>
                <li>${t("uni_corridor2")}</li>
                <li>${t("uni_corridor3")}</li>
                <li>${t("uni_corridor4")}</li>
              </ul>
            </div>

            <div style="display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap;">
              <a href="#/register" class="btn btn-primary btn-sm">${t("uni_btn_signup", { domain: "diu.edu.bd" })}</a>
              <a href="#/contact" class="btn btn-outline btn-sm">${t("uni_btn_support")}</a>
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
            <span class="badge badge-accent">${t("uni_req_badge")}</span>
            <h2 style="margin: 0.75rem 0 0.5rem 0;">${t("uni_req_title")}</h2>
            <p style="font-size: 0.95rem;">
              ${t("uni_req_desc")}
            </p>
          </div>

          <form id="uni-request-form" style="display: flex; flex-direction: column; gap: 1.25rem;">
            <div class="grid grid-2">
              <div>
                <label class="form-label" for="req-uni-name">${t("uni_req_name_label")}</label>
                <input type="text" id="req-uni-name" class="form-control" placeholder="${t("uni_req_name_ph")}" required />
              </div>
              <div>
                <label class="form-label" for="req-uni-domain">${t("uni_req_domain_label")}</label>
                <input type="text" id="req-uni-domain" class="form-control" placeholder="${t("uni_req_domain_ph")}" required />
              </div>
            </div>

            <div>
              <label class="form-label" for="req-uni-contact">${t("uni_req_email_label")}</label>
              <input type="email" id="req-uni-contact" class="form-control" placeholder="${t("uni_req_email_ph")}" required />
            </div>

            <div>
              <label class="form-label" for="req-uni-routes">${t("uni_req_corridors_label")}</label>
              <input type="text" id="req-uni-routes" class="form-control" placeholder="${t("uni_req_corridors_ph")}" />
            </div>

            <div>
              <label class="form-label" for="req-uni-commuters">${t("uni_req_commuters_label")}</label>
              <input type="text" id="req-uni-commuters" class="form-control" placeholder="${t("uni_req_commuters_ph")}" />
            </div>

            <div style="text-align: center; margin-top: 0.5rem;">
              <button type="submit" class="btn btn-secondary">${t("uni_req_btn")}</button>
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
    const res = await apiFetch("/api/v1/universities");
    if (res.ok && Array.isArray(res.data)) {
      const universities = res.data;
      if (indicator) {
        indicator.innerHTML = `<span class="pulse-dot"></span><span>${t("uni_tenants_online", { count: universities.length, plural: universities.length > 1 ? "s" : "" })}</span>`;
        indicator.className = "badge badge-live";
      }

      if (grid && universities.length > 0) {
        grid.innerHTML = universities
          .map(
            (u) => `
            <div class="card" style="border: 2px solid ${u.primary_color || "var(--primary)"}; position: relative; overflow: hidden;">
              <div style="position: absolute; top: 1.25rem; right: 1.25rem;">
                <span class="badge badge-live">${u.is_active ? t("uni_active_badge") : t("uni_upcoming_badge")}</span>
              </div>

              <div style="display: flex; align-items: center; gap: 1.25rem; margin-bottom: 1.5rem;">
                <div style="width: 58px; height: 58px; border-radius: var(--radius-md); background: ${u.primary_color || "#16a34a"}; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 800; font-size: 1.25rem;">
                  ${u.slug.toUpperCase()}
                </div>
                <div>
                  <h3 style="font-size: 1.35rem; margin-bottom: 0.2rem;">${u.name}</h3>
                  <div style="font-size: 0.85rem; color: var(--text-muted);">
                    ${t("uni_slug_label")} <code>${u.slug}</code> &bull; ${t("uni_domain_label")} <code>@${u.email_domain}</code>
                  </div>
                </div>
              </div>

              <p style="font-size: 0.95rem; margin-bottom: 1.25rem;">
                ${t("uni_tenant_dynamic_desc", { domain: u.email_domain })}
              </p>

              <div style="background-color: var(--bg-subtle); padding: 1rem; border-radius: var(--radius-md); margin-bottom: 1.5rem;">
                <div style="font-weight: 700; font-size: 0.85rem; color: var(--text-main); margin-bottom: 0.5rem;">${t("uni_corridors_title")}</div>
                <ul style="font-size: 0.85rem; color: var(--text-muted); padding-left: 1.2rem; display: flex; flex-direction: column; gap: 0.25rem;">
                  <li>${t("uni_corridor1")}</li>
                  <li>${t("uni_corridor2")}</li>
                  <li>${t("uni_corridor3")}</li>
                  <li>${t("uni_corridor4")}</li>
                </ul>
              </div>

              <div style="display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap;">
                <a href="#/register" class="btn btn-primary btn-sm">${t("uni_btn_signup", { domain: u.email_domain })}</a>
                <a href="#/contact" class="btn btn-outline btn-sm">${t("uni_btn_support")}</a>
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
      indicator.innerHTML = `<span>${t("modal_badge")}</span>`;
      indicator.className = "badge";
    }
  }

  // Handle University Request Form
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const uniName = document.getElementById("req-uni-name").value.trim();
      if (feedback) {
        feedback.textContent = t("uni_req_success", { uni: uniName });
        feedback.className = "form-feedback success";
        feedback.style.display = "block";
      }
      form.reset();
    });
  }
}
