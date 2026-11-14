import { initRouter } from "./router.js";
import { initTheme } from "./utils/theme.js";

// Initialize application on DOM ready
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initRouter();
});

