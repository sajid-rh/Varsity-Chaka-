/**
 * Varsity Chaka — Central Global Branding Engine
 * 
 * Provides a single source of truth for platform branding:
 * - Central platform logo (controlled by Super Admin)
 * - Platform name & primary theme color
 * - Synchronizes across Public Navbar, Admin Sidebar, Uni Admin, Student/Rider/Passenger Portals, Login, Sign Up, Footer
 * - Persists in localStorage & sessionStorage (survives refreshes & multi-tab navigation)
 * - Dynamic live event broadcasting (varsity:branding-updated)
 */

export const DEFAULT_BRANDING = {
  platform_name: "Varsity Chaka",
  platform_logo_url: "/images/varsity-chaka-logo.svg",
  primary_color: "#38b6ff",
  tagline: "University Motorcycle Ride-Sharing Platform",
};

const STORAGE_KEY_LOGO = "varsity_platform_logo_url";
const STORAGE_KEY_NAME = "varsity_platform_name";
const STORAGE_KEY_COLOR = "varsity_primary_color";

// In-memory cache for ultra-fast sync access
let currentBranding = {
  platform_name:
    localStorage.getItem(STORAGE_KEY_NAME) ||
    sessionStorage.getItem("platform_name") ||
    DEFAULT_BRANDING.platform_name,
  platform_logo_url:
    localStorage.getItem(STORAGE_KEY_LOGO) ||
    sessionStorage.getItem("platform_logo_url") ||
    DEFAULT_BRANDING.platform_logo_url,
  primary_color:
    localStorage.getItem(STORAGE_KEY_COLOR) ||
    sessionStorage.getItem("primary_color") ||
    DEFAULT_BRANDING.primary_color,
};

export function getBrandLogoUrl() {
  return currentBranding.platform_logo_url || DEFAULT_BRANDING.platform_logo_url;
}

export function getBrandMarkUrl() {
  return "/images/varsity-chaka-mark.svg";
}

export function getBrandName() {
  return currentBranding.platform_name || DEFAULT_BRANDING.platform_name;
}

export function getBrandColor() {
  return currentBranding.primary_color || DEFAULT_BRANDING.primary_color;
}

export function getPlatformBranding() {
  return { ...currentBranding };
}

/**
 * Update cached branding in memory, localStorage, and sessionStorage
 */
export function setCachedBranding(data) {
  if (!data) return;
  const newLogo = data.platform_logo_url || currentBranding.platform_logo_url || DEFAULT_BRANDING.platform_logo_url;
  const newName = data.platform_name || currentBranding.platform_name || DEFAULT_BRANDING.platform_name;
  const newColor = data.primary_color || currentBranding.primary_color || DEFAULT_BRANDING.primary_color;

  currentBranding = {
    ...currentBranding,
    ...data,
    platform_logo_url: newLogo,
    platform_name: newName,
    primary_color: newColor,
  };

  try {
    localStorage.setItem(STORAGE_KEY_LOGO, newLogo);
    localStorage.setItem(STORAGE_KEY_NAME, newName);
    localStorage.setItem(STORAGE_KEY_COLOR, newColor);

    sessionStorage.setItem("platform_logo_url", newLogo);
    sessionStorage.setItem("platform_name", newName);
  } catch (e) {
    // ignore quota/storage errors
  }
}

/**
 * Synchronize all branding DOM elements across the active page
 */
export function updateDomBranding(branding) {
  const data = branding || currentBranding;
  const logoUrl = data.platform_logo_url || DEFAULT_BRANDING.platform_logo_url;
  const name = data.platform_name || DEFAULT_BRANDING.platform_name;

  // 1. Update all dynamic logo images
  const logoImgs = document.querySelectorAll("img.brand-dynamic-logo-img, [data-brand-logo-img]");
  logoImgs.forEach((img) => {
    if (img instanceof HTMLImageElement && img.src !== logoUrl) {
      img.src = logoUrl;
      img.alt = name;
    }
  });

  // 2. Update brand name text elements if present
  const nameElements = document.querySelectorAll("[data-brand-name]");
  nameElements.forEach((el) => {
    // Keep custom inner HTML styling if it has spans (e.g. Varsity<span>Chaka</span>)
    if (el.getAttribute("data-brand-name") === "plain") {
      el.textContent = name;
    }
  });
}

/**
 * Fetch latest platform branding from the backend API
 */
export async function fetchPlatformBranding() {
  try {
    const res = await fetch("/api/v1/platform/branding");
    if (res.ok) {
      const data = await res.json();
      setCachedBranding(data);
      updateDomBranding(data);
      return data;
    }
  } catch (err) {
    console.warn("Could not fetch remote platform branding:", err);
  }
  return currentBranding;
}

/**
 * Initialize global branding system on application launch
 */
export function initGlobalBranding() {
  // Sync DOM immediately with cached values to eliminate layout shifts
  updateDomBranding(currentBranding);

  // Listen for broadcast update events (e.g. from Super Admin saving new logo)
  window.addEventListener("varsity:branding-updated", (e) => {
    if (e.detail) {
      setCachedBranding(e.detail);
      updateDomBranding(e.detail);
    }
  });

  // Cross-tab synchronization via storage events
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY_LOGO || e.key === STORAGE_KEY_NAME) {
      currentBranding.platform_logo_url = localStorage.getItem(STORAGE_KEY_LOGO) || DEFAULT_BRANDING.platform_logo_url;
      currentBranding.platform_name = localStorage.getItem(STORAGE_KEY_NAME) || DEFAULT_BRANDING.platform_name;
      updateDomBranding(currentBranding);
    }
  });

  // Re-verify against database in background
  fetchPlatformBranding();
}

/**
 * Helper to render dynamic brand logo HTML for Vanilla JS components
 * (Navbar, AdminLayout, UniAdminLayout, UserLayout, Footer)
 */
export function renderBrandLogoHtml({
  size = "md",
  className = "",
  showText = true,
  universityLogo = null,
  universityName = null,
  href = "#/",
} = {}) {
  const logoUrl = getBrandLogoUrl();
  const name = getBrandName();

  let imgHeight = "32px";
  let imgMaxWidth = "120px";

  switch (size) {
    case "sm":
      imgHeight = "24px";
      imgMaxWidth = "80px";
      break;
    case "md":
      imgHeight = "32px";
      imgMaxWidth = "120px";
      break;
    case "lg":
      imgHeight = "40px";
      imgMaxWidth = "150px";
      break;
  }

  const logoImgTag = `
    <img
      src="${logoUrl}"
      alt="${name}"
      class="brand-dynamic-logo-img ${className}"
      data-brand-logo-img="true"
      style="height: ${imgHeight}; max-width: ${imgMaxWidth}; width: auto; object-fit: contain; vertical-align: middle;"
      onerror="this.src='/images/varsity-chaka-logo.svg'"
    />
  `;

  return logoImgTag;
}
