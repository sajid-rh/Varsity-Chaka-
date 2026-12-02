/**
 * Varsity Chaka — Global Iridescent Liquid Click & Focus UI
 * Replicates the LiquidCheckout iridescent glass rim + click water ripple
 * across interactive controls in both Passenger and Rider dashboards.
 */

const TARGET_SELECTOR = [
  "button",
  "a[href]",
  'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="range"])',
  "select",
  "textarea",
  '[role="tab"]',
  '[role="button"]',
  '[role="menuitem"]',
  ".user-nav-link",
  ".user-dropdown-link",
  ".notif-item-card",
  ".booking-filter-btn",
  ".vc-box-tab",
  ".dm-conv-item",
  ".offer-safety-card",
  ".mode-pill-btn",
  ".vc-bell-notif-item",
].join(",");

const FOCUSABLE_INPUT_SELECTOR =
  'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]), select, textarea';

const EXCLUSION_SELECTOR =
  '.nimbus-pay, .leaflet-container, .mapboxgl-map, [data-no-liquid="true"], [disabled], [aria-disabled="true"]';

function ensureOverlayHalo(id) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement("div");
    el.id = id;
    el.className = "vc-liquid-halo";
    el.setAttribute("aria-hidden", "true");
    document.body.appendChild(el);
  }
  return el;
}

function getTargetBorderRadius(el, rect) {
  try {
    const cs = window.getComputedStyle(el);
    const tl = parseFloat(cs.borderTopLeftRadius) || 0;
    const tr = parseFloat(cs.borderTopRightRadius) || 0;
    const br = parseFloat(cs.borderBottomRightRadius) || 0;
    const bl = parseFloat(cs.borderBottomLeftRadius) || 0;
    const maxCorner = Math.max(tl, tr, br, bl);
    if (maxCorner >= Math.min(rect.width, rect.height) * 0.45) {
      return "9999px";
    }
    if (maxCorner > 0) {
      return `${Math.round(tl + 3)}px ${Math.round(tr + 3)}px ${Math.round(br + 3)}px ${Math.round(bl + 3)}px`;
    }
  } catch {
    // fallback below
  }
  return "12px";
}

function positionHaloAround(halo, target) {
  if (!target || !document.body.contains(target)) {
    halo.classList.remove("is-visible");
    return false;
  }
  const rect = target.getBoundingClientRect();
  if (
    rect.width < 12 ||
    rect.height < 12 ||
    rect.bottom < 0 ||
    rect.top > window.innerHeight ||
    rect.right < 0 ||
    rect.left > window.innerWidth
  ) {
    halo.classList.remove("is-visible");
    return false;
  }

  const isMenuRow = target.classList.contains("user-dropdown-link") || target.getAttribute("role") === "menuitem";
  const padX = isMenuRow ? -4 : 3;
  const padY = isMenuRow ? -1 : 3;
  halo.style.top = `${Math.round(rect.top - padY)}px`;
  halo.style.left = `${Math.round(rect.left - padX)}px`;
  halo.style.width = `${Math.round(rect.width + padX * 2)}px`;
  halo.style.height = `${Math.round(rect.height + padY * 2)}px`;
  halo.style.borderRadius = isMenuRow ? "10px" : getTargetBorderRadius(target, rect);
  return true;
}

function spawnLiquidRipple(target, clientX, clientY) {
  const rect = target.getBoundingClientRect();
  if (rect.width < 12 || rect.height < 12) return;

  const layer = document.createElement("div");
  layer.className = "vc-liquid-ripple-layer";
  layer.setAttribute("aria-hidden", "true");
  layer.style.top = `${Math.round(rect.top)}px`;
  layer.style.left = `${Math.round(rect.left)}px`;
  layer.style.width = `${Math.round(rect.width)}px`;
  layer.style.height = `${Math.round(rect.height)}px`;
  try {
    layer.style.borderRadius = window.getComputedStyle(target).borderRadius || "10px";
  } catch {
    layer.style.borderRadius = "10px";
  }

  const rx = typeof clientX === "number" && clientX > 0 ? clientX - rect.left : rect.width / 2;
  const ry = typeof clientY === "number" && clientY > 0 ? clientY - rect.top : rect.height / 2;
  const maxDist = Math.hypot(Math.max(rx, rect.width - rx), Math.max(ry, rect.height - ry));
  const diameter = Math.max(44, Math.ceil(maxDist * 2.2));

  const drop = document.createElement("span");
  drop.className = "vc-liquid-ripple-drop";
  drop.style.width = `${diameter}px`;
  drop.style.height = `${diameter}px`;
  drop.style.left = `${Math.round(rx - diameter / 2)}px`;
  drop.style.top = `${Math.round(ry - diameter / 2)}px`;

  layer.appendChild(drop);
  document.body.appendChild(layer);

  window.setTimeout(() => {
    layer.remove();
  }, 640);
}

function resolveDashboardTarget(node, selector) {
  if (!(node instanceof Element)) return null;
  const shell = node.closest(".user-layout-shell");
  if (!shell) return null;
  if (node.closest(EXCLUSION_SELECTOR)) return null;
  const target = node.closest(selector);
  if (!target || target.matches(EXCLUSION_SELECTOR)) return null;
  return target;
}

export function initLiquidClickUi() {
  if (window._vcLiquidClickUiInitialized) return;
  window._vcLiquidClickUiInitialized = true;

  let activeInput = null;
  let hoveredTarget = null;
  let clickHaloTimer = null;
  let rafSync = 0;

  const syncFocusHalo = () => {
    rafSync = 0;
    const focusHalo = ensureOverlayHalo("vc-liquid-focus-halo");
    if (!activeInput || !document.body.contains(activeInput) || !activeInput.closest(".user-layout-shell")) {
      focusHalo.classList.remove("is-visible");
      activeInput = null;
    } else if (positionHaloAround(focusHalo, activeInput)) {
      focusHalo.classList.add("is-visible");
    }

    const hoverHalo = document.getElementById("vc-liquid-hover-halo");
    if (hoverHalo) {
      if (
        !hoveredTarget ||
        !document.body.contains(hoveredTarget) ||
        !hoveredTarget.closest(".user-layout-shell") ||
        hoveredTarget.getClientRects().length === 0
      ) {
        hoverHalo.classList.remove("is-visible");
        hoveredTarget = null;
      } else if (positionHaloAround(hoverHalo, hoveredTarget)) {
        hoverHalo.classList.add("is-visible");
      }
    }
  };

  const scheduleSync = () => {
    if ((!activeInput && !hoveredTarget) || rafSync) return;
    rafSync = window.requestAnimationFrame(syncFocusHalo);
  };

  document.addEventListener(
    "pointerover",
    (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      const target = resolveDashboardTarget(e.target, TARGET_SELECTOR);
      const hoverHalo = ensureOverlayHalo("vc-liquid-hover-halo");
      hoverHalo.classList.add("vc-liquid-hover");
      if (!target || target === activeInput) {
        hoveredTarget = null;
        hoverHalo.classList.remove("is-visible");
        return;
      }
      hoveredTarget = target;
      if (positionHaloAround(hoverHalo, target)) {
        hoverHalo.classList.add("is-visible");
      }
    },
    { passive: true }
  );

  document.addEventListener("pointerleave", () => {
    hoveredTarget = null;
    document.getElementById("vc-liquid-hover-halo")?.classList.remove("is-visible");
  });

  document.addEventListener(
    "pointerdown",
    (e) => {
      if (e.button !== 0) return;
      const target = resolveDashboardTarget(e.target, TARGET_SELECTOR);
      if (!target) return;

      // Trigger smooth water ripple inside the clicked control
      spawnLiquidRipple(target, e.clientX, e.clientY);

      // Inputs keep their persistent focus halo via focusin; non-input clicks get a bright iridescent flash
      const isTextField = target.matches(FOCUSABLE_INPUT_SELECTOR);
      if (!isTextField) {
        const clickHalo = ensureOverlayHalo("vc-liquid-click-halo");
        if (positionHaloAround(clickHalo, target)) {
          clickHalo.classList.remove("is-pulsing");
          void clickHalo.offsetWidth;
          clickHalo.classList.add("is-visible", "is-pulsing");
          if (clickHaloTimer) window.clearTimeout(clickHaloTimer);
          clickHaloTimer = window.setTimeout(() => {
            clickHalo.classList.remove("is-visible", "is-pulsing");
          }, 680);
        }
      }
    },
    { passive: true }
  );

  document.addEventListener("focusin", (e) => {
    const inputTarget = resolveDashboardTarget(e.target, FOCUSABLE_INPUT_SELECTOR);
    if (!inputTarget) return;
    activeInput = inputTarget;
    if (hoveredTarget === inputTarget) {
      hoveredTarget = null;
      document.getElementById("vc-liquid-hover-halo")?.classList.remove("is-visible");
    }
    syncFocusHalo();
  });

  document.addEventListener("focusout", () => {
    window.setTimeout(() => {
      const next = document.activeElement;
      const nextInput = next instanceof Element ? resolveDashboardTarget(next, FOCUSABLE_INPUT_SELECTOR) : null;
      if (!nextInput) {
        activeInput = null;
        const focusHalo = document.getElementById("vc-liquid-focus-halo");
        if (focusHalo) focusHalo.classList.remove("is-visible");
      } else {
        activeInput = nextInput;
        syncFocusHalo();
      }
    }, 0);
  });

  window.addEventListener("scroll", scheduleSync, true);
  window.addEventListener("resize", scheduleSync, { passive: true });
  document.addEventListener("click", () => window.setTimeout(syncFocusHalo, 40), { passive: true });
  window.addEventListener("hashchange", () => {
    activeInput = null;
    hoveredTarget = null;
    if (clickHaloTimer) window.clearTimeout(clickHaloTimer);
    document.getElementById("vc-liquid-focus-halo")?.classList.remove("is-visible");
    document.getElementById("vc-liquid-hover-halo")?.classList.remove("is-visible");
    document.getElementById("vc-liquid-click-halo")?.classList.remove("is-visible", "is-pulsing");
  });
}
