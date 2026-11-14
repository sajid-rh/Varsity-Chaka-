import { t } from "../utils/i18n.js";

/**
 * Premium Varsity Chaka Footer Component
 * Enhanced with bilingual support, responsive layout, and contrast in both themes.
 * Includes subtle "Design & Developed by DIU Student" credit linked to official DIU portal.
 */
export function renderFooter() {
  return `
    <footer class="footer" role="contentinfo">
      <div class="container">
        <div class="footer-top">
          <!-- Col 1: Brand & Identity -->
          <div class="footer-brand">
            <div class="brand-logo" style="color: #fff; margin-bottom: 0.5rem;">
              <div class="brand-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="6" cy="17" r="4"></circle>
                  <circle cx="18" cy="17" r="4"></circle>
                  <path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path>
                  <path d="M7 11h8"></path>
                </svg>
              </div>
              <div class="brand-text">Varsity<span style="color: #2dd4bf;">Chaka</span></div>
            </div>
            <p>
              ${t("footer_desc")}
            </p>
            <div style="margin-top: 1.25rem;">
              <span class="badge" style="background-color: rgba(13, 148, 136, 0.2); color: #2dd4bf; border: 1px solid rgba(45, 212, 191, 0.3);">
                ${t("footer_tenant")}
              </span>
            </div>
          </div>

          <!-- Col 2: Platform Links -->
          <div>
            <h4 class="footer-title">${t("footer_platform")}</h4>
            <ul class="footer-links">
              <li><a href="#/">${t("nav_home")}</a></li>
              <li><a href="#/about">${t("nav_about")}</a></li>
              <li><a href="#/how-it-works">${t("nav_how_it_works")}</a></li>
              <li><a href="#/safety">${t("nav_safety")}</a></li>
              <li><a href="#/universities">${t("nav_universities")}</a></li>
            </ul>
          </div>

          <!-- Col 3: Student Community -->
          <div>
            <h4 class="footer-title">${t("footer_community")}</h4>
            <ul class="footer-links">
              <li><a href="#/faq">${t("nav_faq")}</a></li>
              <li><a href="#/contact">${t("nav_contact")}</a></li>
              <li><a href="#/universities#request">${t("diu_btn_request")}</a></li>
              <li><a href="#/safety">${t("slide1_cta2")}</a></li>
            </ul>
          </div>

          <!-- Col 4: Principles & Compliance -->
          <div>
            <h4 class="footer-title">${t("footer_principles")}</h4>
            <p style="font-size: 0.88rem; line-height: 1.6; margin-bottom: 0.75rem;">
              ${t("footer_principles_p1")}
            </p>
            <p style="font-size: 0.82rem; color: #94a3b8;">
              ${t("footer_principles_p2")}
            </p>
          </div>
        </div>

        <div class="footer-bottom">
          <div class="footer-copyright-group">
            <div class="footer-copyright-text">
              &copy; ${new Date().getFullYear()} ${t("footer_copyright")}
            </div>
            <div class="footer-credit">
              Design & Developed by <a href="https://daffodilvarsity.edu.bd/" target="_blank" rel="noopener noreferrer" class="footer-diu-link" title="Visit Daffodil International University (DIU)">DIU</a> Student
            </div>
          </div>
          <div class="footer-bottom-meta">
            <span>DIU Smart City, Ashulia</span>
            <span>&bull;</span>
            <span>DIU Dhanmondi Campus</span>
            <span>&bull;</span>
            <span style="color: #2dd4bf;">FastAPI & SQLite / MySQL Ready</span>
          </div>
        </div>
      </div>
    </footer>
  `;
}
