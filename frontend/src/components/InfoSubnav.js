import { t } from "../utils/i18n.js";

/**
 * Top Sub-Navigation Capsule for the Informational Suite:
 * About | How It Works | Safety | FAQ
 */
export function renderInfoSubnav(activeTab = "about") {
  const tabs = [
    { id: "about", label: t("nav_about"), href: "#/about" },
    { id: "how-it-works", label: t("nav_how_it_works"), href: "#/how-it-works" },
    { id: "safety", label: t("nav_safety"), href: "#/safety" },
    { id: "faq", label: t("nav_faq"), href: "#/faq" },
  ];

  return `
    <div class="info-subnav-container" style="display: flex; justify-content: center; margin-bottom: 2rem;">
      <nav class="nav-capsule-switcher info-subnav-switcher" aria-label="About Suite Navigation" style="box-shadow: 0 2px 10px rgba(0,0,0,0.04); max-width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch;">
        ${tabs
          .map(
            (tab) => `
          <a href="${tab.href}" class="nav-capsule-item ${activeTab === tab.id ? "active" : ""}">
            ${tab.label}
          </a>
        `
          )
          .join("")}
      </nav>
    </div>
  `;
}
