import { initRouter } from "./router.js";
import { initTheme } from "./utils/theme.js";
import { initLang } from "./utils/i18n.js";
import { initGlobalBranding } from "./utils/branding.js";

// Initialize application on DOM ready
document.addEventListener("DOMContentLoaded", () => {
  initGlobalBranding();
  initTheme();
  initLang();
  initRouter();
});

