import { t } from "../utils/i18n.js";

/**
 * Modern Luminous Sky Blue Home Page
 * Matches brand icon #38b6ff:
 * - Floating capsule pill navbar
 * - Luminous sky-blue aura gradient
 * - "Move Smarter with the Future of Ride Sharing" headline & subtext
 */
export function renderHomePage() {
  return `
    <div class="home-clean-wrapper">
      <section class="home-hero-clean" aria-label="Campus Mobility Intro">
        <div class="container" style="max-width: 860px; margin: 0 auto; padding: 0 1.25rem;">
          <h1 class="home-hero-title">
            ${t("home_hero_title")}
          </h1>
          <p class="home-hero-subtitle">
            ${t("home_hero_subtitle")}
          </p>
        </div>
      </section>
    </div>
  `;
}

export function initHomePageEvents() {
  // Navigation driven through Topbar and Footer
}
