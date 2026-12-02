/**
 * Theme Manager for Light and Dark Modes
 * Supports persistence via localStorage and automatic HTML attribute syncing
 */

const THEME_STORAGE_KEY = "varsity_theme";

export function getTheme() {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === "dark" || saved === "light") {
    return saved;
  }
  // Check system preference
  if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

export function setTheme(theme) {
  const current = theme === "dark" ? "dark" : "light";

  // Prevent transition lag / mismatched background flicker during theme switch
  const disableTransitions = document.createElement("style");
  disableTransitions.appendChild(
    document.createTextNode(
      "*, *::before, *::after { -webkit-transition: none !important; -moz-transition: none !important; -o-transition: none !important; -ms-transition: none !important; transition: none !important; }"
    )
  );
  document.head.appendChild(disableTransitions);

  document.documentElement.setAttribute("data-theme", current);
  if (current === "dark") {
    document.documentElement.classList.add("dark");
    if (document.body) document.body.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
    if (document.body) document.body.classList.remove("dark");
  }
  localStorage.setItem(THEME_STORAGE_KEY, current);
  window.dispatchEvent(new CustomEvent("themeChanged", { detail: { theme: current } }));

  // Force reflow and cleanly restore normal transitions on the next frame
  window.getComputedStyle(disableTransitions).opacity;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (disableTransitions.parentNode) {
        disableTransitions.parentNode.removeChild(disableTransitions);
      }
    });
  });

  return current;
}

export function toggleTheme() {
  const current = getTheme();
  const next = current === "dark" ? "light" : "dark";
  return setTheme(next);
}

export function initTheme() {
  try {
    const rawParams = window.location.search || (window.location.hash.includes("?") ? window.location.hash.split("?")[1] : "");
    const urlParams = new URLSearchParams(rawParams);
    const themeParam = urlParams.get("theme");
    if (themeParam === "dark" || themeParam === "light") {
      setTheme(themeParam);
    }
  } catch (e) {}
  const initial = getTheme();
  document.documentElement.setAttribute("data-theme", initial);
}

