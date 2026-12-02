import "@lottiefiles/dotlottie-wc";
import { initRouter } from "./router.js";
import { initTheme } from "./utils/theme.js";
import { initLang } from "./utils/i18n.js";
import { initGlobalBranding } from "./utils/branding.js";
import { modernConfirm, modernPrompt, modernAlert } from "./utils/modalDialog.js";

window.modernConfirm = modernConfirm;
window.modernPrompt = modernPrompt;
window.modernAlert = modernAlert;

// Initialize application on DOM ready
document.addEventListener("DOMContentLoaded", () => {
  initGlobalBranding();
  initTheme();
  initLang();
  initRouter();
});

