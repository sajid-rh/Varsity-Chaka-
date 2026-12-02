import { t } from "../utils/i18n.js";
import { getBrandLogoUrl, getBrandName, getBrandMarkUrl } from "../utils/branding.js";
import { isAuthenticated, isAdmin } from "../utils/auth.js";

/**
 * Premium Varsity Chaka Global Footer Component
 * 4-column structured layout with Platform description, Platform Links,
 * Community Links, Legal & Safety, Social Links, and Official Student Credits.
 */
export function renderFooter() {
  const brandHref = isAuthenticated() && !isAdmin() ? "#/dashboard" : "#/";
  return `
    <footer class="footer premium-footer" role="contentinfo">
      <div class="container">
        <div class="footer-top-grid">
          <!-- Col 1: Brand & Identity -->
          <div class="footer-col-brand">
            <a href="${brandHref}" class="brand-logo footer-brand-logo">
              <div class="brand-icon" style="background: var(--bg-card); border: 1.5px solid var(--border-color); padding: 4px; border-radius: 9px; display: flex; align-items: center; justify-content: center; box-shadow: 0 1px 4px rgba(0,0,0,0.06); width: 38px; height: 38px; flex-shrink: 0;">
                <img
                  src="${getBrandMarkUrl()}"
                  alt="${getBrandName()}"
                  class="brand-dynamic-logo-img footer-brand-logo-img"
                  data-brand-logo-img="true"
                  style="max-height: 100%; max-width: 100%; width: auto; height: auto; object-fit: contain;"
                  onerror="this.src='/images/varsity-chaka-mark.svg'"
                />
              </div>
              <div class="brand-text">Varsity<span style="color: var(--primary);">Chaka</span></div>
            </a>
            <p class="footer-platform-desc">
              ${t("footer_about_text")}
            </p>
            <div class="footer-social-links" aria-label="Social links">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" class="footer-social-icon" aria-label="Facebook">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" class="footer-social-icon" aria-label="LinkedIn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
              </a>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" class="footer-social-icon" aria-label="GitHub">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
              </a>
            </div>
            <div style="margin-top: 1rem;">
              <span class="badge" style="background-color: rgba(13, 148, 136, 0.2); color: #2dd4bf; border: 1px solid rgba(45, 212, 191, 0.3); font-size: 0.78rem;">
                ${t("network_pilot_tag")}: DIU Pilot
              </span>
            </div>
          </div>

          <!-- Col 2: Platform Links -->
          <div class="footer-col-links">
            <h4 class="footer-title">${t("footer_col_platform")}</h4>
            <ul class="footer-links">
              <li><a href="#/">${t("nav_home")}</a></li>
              <li><a href="#/find-ride">${t("footer_link_find")}</a></li>
              <li><a href="#/offer-ride">${t("footer_link_offer")}</a></li>
              <li><a href="#/how-it-works">${t("footer_link_how")}</a></li>
              <li><a href="#/about">${t("nav_about")}</a></li>
            </ul>
          </div>

          <!-- Col 3: Community Links -->
          <div class="footer-col-links">
            <h4 class="footer-title">${t("footer_col_community")}</h4>
            <ul class="footer-links">
              <li><a href="#/universities">${t("footer_link_universities")}</a></li>
              <li><a href="#/safety">${t("footer_link_safety")}</a></li>
              <li><a href="#/faq">${t("footer_link_faq")}</a></li>
              <li><a href="#/contact">${t("footer_link_contact")}</a></li>
              <li><a href="#/universities#request">${t("network_btn_request")}</a></li>
            </ul>
          </div>

          <!-- Col 4: Legal & Trust -->
          <div class="footer-col-links">
            <h4 class="footer-title">${t("footer_col_legal")}</h4>
            <ul class="footer-links">
              <li><a href="#/safety">${t("footer_link_guidelines")}</a></li>
              <li><a href="#/safety">${t("footer_link_terms")}</a></li>
              <li><a href="#/safety">${t("footer_link_privacy")}</a></li>
            </ul>
            <p style="font-size: 0.8rem; line-height: 1.5; color: #94a3b8; margin-top: 1rem;">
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
              ${t("footer_developed_by")} <a href="https://daffodilvarsity.edu.bd/" target="_blank" rel="noopener noreferrer" class="footer-diu-link" title="Daffodil International University (Official Website)">DIU</a> ${t("footer_student")}
            </div>
          </div>
        </div>
      </div>
    </footer>
  `;
}
