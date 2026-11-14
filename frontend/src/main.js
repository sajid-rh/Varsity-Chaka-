import { initRouter } from "./router.js";
import { initTheme } from "./utils/theme.js";
import { initLang } from "./utils/i18n.js";

// Initialize application on DOM ready
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initLang();
  initRouter();
});

