/**
 * ==========================================================================
 * Campus Ride-Hailing Interactive Map Module (rideMap.js)
 * Stack: Mapbox GL JS, Vanilla JS ES Modules
 * Style: mapbox://styles/mapbox/streets-v12
 * Center: [90.32, 23.88] (Savar / Ashulia, Dhaka)
 * ==========================================================================
 */

import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import "./rideMap.css";
import { getAppMode } from "../utils/auth.js";
import { computeRoadHaversineKm } from "../utils/fare.js";
import {
  DEFAULT_CAMPUS_POINTS,
  geocodePlaceName,
  getSimulationState,
  subscribeSimulation,
  startOrResumeSimulation,
  pauseSimulationRun,
  resetSimulationRun,
  clearSimulationRun,
  syncGlobalTripLifecycle,
} from "../utils/tripSimulation.js";

export { DEFAULT_CAMPUS_POINTS };

// Module-level state variables
let mapInstance = null;
let pickupMarker = null;
let dropoffMarker = null;
let driverMarker = null;
let currentRouteGeojson = null;
let geocodeDebounceTimer = null;
let activeInputTarget = null; // "pickup" or "dropoff"
let unsubscribeSimFn = null;
let renderedSimTripKey = null;

// Location state [lng, lat]
let selectedPickup = null;
let selectedDropoff = null;
let lastRouteMetrics = null;

function syncDashboardLocationInputs(origin, destination) {
  const fieldPairs = [
    ["offer-origin", origin],
    ["offer-destination", destination],
    ["find-origin", origin],
    ["find-dest", destination],
  ];
  for (const [id, val] of fieldPairs) {
    const el = document.getElementById(id);
    if (el && el.value !== val) {
      el.value = val;
    }
  }
}

function emitRouteSelectionEvent() {
  const origin = document.getElementById("ride-pickup-input")?.value?.trim() || "";
  const destination = document.getElementById("ride-dropoff-input")?.value?.trim() || "";
  syncDashboardLocationInputs(origin, destination);

  window.dispatchEvent(
    new CustomEvent("varsitychaka:route-updated", {
      detail: {
        origin,
        destination,
        distanceKm: lastRouteMetrics?.distanceKm ?? null,
        durationMins: lastRouteMetrics?.durationMins ?? null,
        hasCoordinates: Boolean(selectedPickup && selectedDropoff),
      },
    })
  );
}

/**
 * Returns HTML string for the Map Card container & controls
 */
export function renderRideMapComponent() {
  const isRiderMode = getAppMode() === "rider";
  return `
    <div class="ride-map-card ${isRiderMode ? 'mode-rider' : ''}" id="ride-map-card-root">
      
      <!-- Header -->
      <div class="ride-map-header">
        <div class="ride-map-title-wrap">
          <h3 style="margin: 0;">
            <span class="ride-map-pulse-dot"></span>
            Campus Ride Navigator
          </h3>
        </div>
      </div>

      <!-- Controls: Pickup & Drop-off Inputs (unified card style) -->
      <div class="ride-map-unified-card">
        <!-- Left: vertical connector line with circles -->
        <div class="ride-map-connector" aria-hidden="true">
          <div class="ride-map-connector-dot ride-map-connector-dot--pickup"></div>
          <div class="ride-map-connector-line"></div>
          <div class="ride-map-connector-dot ride-map-connector-dot--dropoff"></div>
        </div>

        <!-- Right: input rows -->
        <div class="ride-map-rows">
          <!-- Pickup Row -->
          <div class="ride-map-row">
            <div class="ride-map-row-inner">
              <label class="ride-map-row-label ride-map-row-label--pickup" for="ride-pickup-input">Pickup Location</label>
              <div class="ride-map-input-wrapper">
                <input
                  type="text"
                  id="ride-pickup-input"
                  class="ride-map-input"
                  placeholder=""
                  autocomplete="off"
                />
                <ul id="ride-pickup-suggestions" class="ride-map-suggestions-dropdown" style="display: none;"></ul>
              </div>
            </div>
            <div class="ride-map-row-actions">
              <button type="button" id="ride-pickup-clear" class="ride-map-action-btn ride-map-clear-btn" title="Clear Pickup" style="display: none;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
              <button type="button" id="ride-pickup-locate" class="ride-map-action-btn ride-map-locate-btn" title="Use my location">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="8" stroke-dasharray="2 0" opacity="0.3"/></svg>
              </button>
            </div>
          </div>

          <!-- Divider & Reverse Swap Button -->
          <div class="ride-map-row-divider">
            <button
              type="button"
              id="ride-swap-locations-btn"
              class="ride-map-swap-btn"
              title="Swap pickup and drop-off locations"
              aria-label="Swap pickup and drop-off locations"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m7 15 5 5 5-5"></path>
                <path d="m7 9 5-5 5 5"></path>
              </svg>
            </button>
          </div>

          <!-- Drop-off Row -->
          <div class="ride-map-row">
            <div class="ride-map-row-inner">
              <label class="ride-map-row-label ride-map-row-label--dropoff" for="ride-dropoff-input">Drop-off Destination</label>
              <div class="ride-map-input-wrapper">
                <input
                  type="text"
                  id="ride-dropoff-input"
                  class="ride-map-input"
                  placeholder=""
                  autocomplete="off"
                />
                <ul id="ride-dropoff-suggestions" class="ride-map-suggestions-dropdown" style="display: none;"></ul>
              </div>
            </div>
            <div class="ride-map-row-actions">
              <button type="button" id="ride-dropoff-clear" class="ride-map-action-btn ride-map-clear-btn" title="Clear Drop-off" style="display: none;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
              <button type="button" id="ride-dropoff-locate" class="ride-map-action-btn ride-map-locate-btn" title="Pin drop-off location on map">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Notice / Error Banner -->
      <div id="ride-map-notice-banner" class="ride-map-notice"></div>

      <!-- Route Metrics & Driver Controls Bar (Shown when route exists) -->
      <div id="ride-map-metrics-bar" class="ride-map-route-metrics ${isRiderMode ? 'mode-rider' : ''}">
        <div style="display: flex; align-items: center; gap: 24px; flex-wrap: wrap;">
          <div class="ride-map-metric-pill">
            <div>
              <div id="ride-metric-distance" class="ride-map-metric-val">-- km</div>
              <div class="ride-map-metric-label">Route Distance</div>
            </div>
          </div>

          <div class="ride-map-metric-pill">
            <div>
              <div id="ride-metric-duration" class="ride-map-metric-val">-- mins</div>
              <div class="ride-map-metric-label">Estimated Commute</div>
            </div>
          </div>
        </div>

        <!-- Simulation Actions -->
        <div style="display: flex; align-items: center; gap: 8px;">
          <button type="button" id="ride-sim-toggle-btn" class="ride-map-sim-btn ${isRiderMode ? 'rider-sim-btn' : ''}" style="${isRiderMode ? 'background: #f97316 !important; box-shadow: 0 2px 10px rgba(249, 115, 22, 0.35) !important;' : ''}">
            <svg id="ride-sim-icon" width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            <span id="ride-sim-label">Simulate Driver</span>
          </button>
          <button type="button" id="ride-sim-reset-btn" class="ride-map-sim-btn secondary" title="Reset Simulation">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>
            Reset
          </button>
        </div>
      </div>

      <!-- Map Viewport -->
      <div class="ride-map-viewport-container">
        <div id="ride-mapbox-canvas" class="ride-map-canvas"></div>

        <!-- Missing Token Warning Overlay -->
        <div id="ride-map-token-warning" class="ride-map-fallback-banner" style="display: none;">
          <div class="ride-map-fallback-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
          </div>
          <h4 class="ride-map-fallback-title">Mapbox Access Token Required</h4>
          <p class="ride-map-fallback-desc">
            To display real-time vector maps, routing directions, and live geocoding, please supply your Mapbox public token.
          </p>
          <div class="ride-map-fallback-code">VITE_MAPBOX_TOKEN=pk.eyJ1...</div>
          <p style="font-size: 11.5px; color: var(--text-muted); margin: 0;">
            Add this line to your <code>frontend/.env</code> or <code>.env.local</code> file and restart the Vite development server.
          </p>
        </div>
      </div>

    </div>
  `;
}

/**
 * Initializes the Ride Map in the target container
 * @param {string|HTMLElement} containerOrSelector 
 */
export function initRideMap(containerOrSelector) {
  // Always clean up any existing instance first
  destroyRideMap();

  const token = import.meta.env.VITE_MAPBOX_TOKEN;
  const tokenWarningEl = document.getElementById("ride-map-token-warning");

  if (!token || token.trim() === "" || token.includes("your_token_here")) {
    if (tokenWarningEl) {
      tokenWarningEl.style.display = "flex";
    }
    showNotice("Mapbox token missing. Please configure VITE_MAPBOX_TOKEN in your .env file.", "error");
    initInputEvents(); // Still wire inputs so user can see quick-picks
    return;
  }

  if (tokenWarningEl) {
    tokenWarningEl.style.display = "none";
  }

  try {
    mapboxgl.accessToken = token.trim();

    mapInstance = new mapboxgl.Map({
      container: "ride-mapbox-canvas",
      style: "mapbox://styles/mapbox/streets-v12",
      center: [90.32, 23.88], // Savar/Ashulia, Dhaka
      zoom: 12,
      attributionControl: true,
    });

    // Add navigation controls (zoom in/out, compass)
    mapInstance.addControl(new mapboxgl.NavigationControl({ showCompass: true }), "top-right");

    mapInstance.on("load", () => {
      // Map loaded successfully
      mapInstance.resize();

      // If route geojson was restored or selected before load, draw it right away
      if (currentRouteGeojson?.coordinates?.length) {
        drawRouteOnMap(currentRouteGeojson);
      } else if (selectedPickup && selectedDropoff) {
        calculateAndRenderRoute();
      }
    });

    mapInstance.on("error", (e) => {
      console.warn("Mapbox GL event warning/error:", e);
      if (e?.error?.status === 401 || e?.error?.message?.includes("Forbidden") || e?.error?.message?.includes("Unauthorized")) {
        if (tokenWarningEl) tokenWarningEl.style.display = "flex";
        showNotice("Invalid Mapbox Token (401 Unauthorized). Please check your VITE_MAPBOX_TOKEN.", "error");
      }
    });

  } catch (err) {
    console.error("Failed to initialize Mapbox instance:", err);
    if (tokenWarningEl) {
      tokenWarningEl.style.display = "flex";
    }
    showNotice("Unable to initialize Mapbox: " + (err.message || "Unknown error"), "error");
  }

  const restoreSimIntoMap = (sim) => {
    if (!sim || !sim.coords?.length || !mapInstance) return;
    renderedSimTripKey = sim.tripKey;
    selectedPickup = sim.pickupCoords || sim.coords[0];
    selectedDropoff = sim.dropoffCoords || sim.coords[sim.coords.length - 1];
    currentRouteGeojson = { type: "LineString", coordinates: sim.coords };

    const pickupInput = document.getElementById("ride-pickup-input");
    const dropoffInput = document.getElementById("ride-dropoff-input");
    const pickupClear = document.getElementById("ride-pickup-clear");
    const dropoffClear = document.getElementById("ride-dropoff-clear");
    if (pickupInput && sim.origin) pickupInput.value = sim.origin;
    if (dropoffInput && sim.destination) dropoffInput.value = sim.destination;
    if (pickupClear) pickupClear.style.display = sim.origin ? "flex" : "none";
    if (dropoffClear) dropoffClear.style.display = sim.destination ? "flex" : "none";

    updatePickupMarker(selectedPickup, sim.origin || "Pickup");
    updateDropoffMarker(selectedDropoff, sim.destination || "Drop-off");
    emitRouteSelectionEvent();

    const distEl = document.getElementById("ride-metric-distance");
    const durEl = document.getElementById("ride-metric-duration");
    const metricsBar = document.getElementById("ride-map-metrics-bar");
    if (sim.distanceKm != null && distEl) distEl.textContent = `${Number(sim.distanceKm).toFixed(1)} km`;
    if (sim.durationMins != null && durEl) durEl.textContent = `${sim.durationMins} mins`;
    if (metricsBar && (sim.distanceKm != null || sim.durationMins != null)) metricsBar.classList.add("visible");

    if (mapInstance.isStyleLoaded()) {
      drawRouteOnMap(currentRouteGeojson);
    }
    const idx = Math.max(0, Math.min(sim.currentStep || 0, sim.coords.length - 1));
    const pt = sim.coords[idx];
    if (pt) {
      updateDriverPosition(pt[1], pt[0]);
    }
  };

  // Wire interactive input events & simulation controls
  initInputEvents();
  initSimulationControls();

  // Restore active persistent simulation seamlessly without restarting it
  const existingSim = getSimulationState();
  if (existingSim && existingSim.coords?.length) {
    restoreSimIntoMap(existingSim);
    updateSimToggleButtonUI(existingSim);
  } else {
    renderedSimTripKey = null;
    if (getAppMode() === "rider") {
      if (!selectedPickup && DEFAULT_CAMPUS_POINTS[0]) {
        setPickupLocation(DEFAULT_CAMPUS_POINTS[0].coordinates, DEFAULT_CAMPUS_POINTS[0].name);
      }
      if (!selectedDropoff) {
        setDropoffLocation([90.3984, 23.8759], "Uttara, Dhaka");
      }
    } else {
      emitRouteSelectionEvent();
    }
  }

  // Subscribe UI marker/controls to global simulation engine (never stops background sim on unmount)
  if (unsubscribeSimFn) {
    unsubscribeSimFn();
    unsubscribeSimFn = null;
  }
  unsubscribeSimFn = subscribeSimulation({
    onTick: (pt, sim) => {
      if (!mapInstance || !pt) return;
      if (sim?.tripKey && sim.tripKey !== renderedSimTripKey) {
        restoreSimIntoMap(sim);
      }
      updateDriverPosition(pt[1], pt[0]);
    },
    onStateChange: (sim) => {
      if (!mapInstance) return;
      if (sim?.tripKey && sim.tripKey !== renderedSimTripKey && sim.coords?.length) {
        restoreSimIntoMap(sim);
      }
      updateSimToggleButtonUI(sim);
    },
  });

  // Trigger a background trip lifecycle check when map initializes
  syncGlobalTripLifecycle();
}

/**
 * Tears down the map DOM markers/listeners ONLY — background simulation continues running!
 */
export function destroyRideMap() {
  if (unsubscribeSimFn) {
    unsubscribeSimFn();
    unsubscribeSimFn = null;
  }
  renderedSimTripKey = null;

  if (pickupMarker) {
    try { pickupMarker.remove(); } catch (e) {}
    pickupMarker = null;
  }

  if (dropoffMarker) {
    try { dropoffMarker.remove(); } catch (e) {}
    dropoffMarker = null;
  }

  if (driverMarker) {
    try { driverMarker.remove(); } catch (e) {}
    driverMarker = null;
  }

  if (mapInstance) {
    try {
      mapInstance.remove();
    } catch (e) {
      console.error("Error removing map instance:", e);
    }
    mapInstance = null;
  }

  currentRouteGeojson = null;
  selectedPickup = null;
  selectedDropoff = null;
  lastRouteMetrics = null;
  if (geocodeDebounceTimer) {
    clearTimeout(geocodeDebounceTimer);
    geocodeDebounceTimer = null;
  }
}

/**
 * Sets the pickup location programmatically
 */
export function setPickupLocation(coordinates, name = "") {
  selectedPickup = coordinates;
  lastRouteMetrics = null;
  const inputEl = document.getElementById("ride-pickup-input");
  const clearBtn = document.getElementById("ride-pickup-clear");

  if (inputEl) {
    inputEl.value = name || `${coordinates[1].toFixed(4)}, ${coordinates[0].toFixed(4)}`;
  }
  if (clearBtn) {
    clearBtn.style.display = inputEl && inputEl.value ? "flex" : "none";
  }

  updatePickupMarker(coordinates, name);
  emitRouteSelectionEvent();

  if (selectedPickup && selectedDropoff && mapInstance) {
    calculateAndRenderRoute();
  }
}

/**
 * Sets the dropoff location programmatically
 */
export function setDropoffLocation(coordinates, name = "") {
  selectedDropoff = coordinates;
  lastRouteMetrics = null;
  const inputEl = document.getElementById("ride-dropoff-input");
  const clearBtn = document.getElementById("ride-dropoff-clear");

  if (inputEl) {
    inputEl.value = name || `${coordinates[1].toFixed(4)}, ${coordinates[0].toFixed(4)}`;
  }
  if (clearBtn) {
    clearBtn.style.display = inputEl && inputEl.value ? "flex" : "none";
  }

  updateDropoffMarker(coordinates, name);
  emitRouteSelectionEvent();

  if (selectedPickup && selectedDropoff && mapInstance) {
    calculateAndRenderRoute();
  }
}

/**
 * Pre-populates pickup & dropoff inputs (e.g. from URL params) and geocodes route on map.
 */
export async function prefillRideMapLocations(originName = "", dropoffName = "") {
  const pickupEl = document.getElementById("ride-pickup-input");
  const dropoffEl = document.getElementById("ride-dropoff-input");
  const pickupClear = document.getElementById("ride-pickup-clear");
  const dropoffClear = document.getElementById("ride-dropoff-clear");

  const cleanOrigin = String(originName || "").trim();
  const cleanDropoff = String(dropoffName || "").trim();
  if (!cleanOrigin && !cleanDropoff) return;

  if (pickupEl && cleanOrigin) {
    pickupEl.value = cleanOrigin;
    if (pickupClear) pickupClear.style.display = "flex";
  }
  if (dropoffEl && cleanDropoff) {
    dropoffEl.value = cleanDropoff;
    if (dropoffClear) dropoffClear.style.display = "flex";
  }

  emitRouteSelectionEvent();

  const [pRes, dRes] = await Promise.all([
    cleanOrigin ? geocodePlaceName(cleanOrigin) : Promise.resolve(null),
    cleanDropoff ? geocodePlaceName(cleanDropoff) : Promise.resolve(null),
  ]);

  if (pRes?.coordinates) setPickupLocation(pRes.coordinates, cleanOrigin);
  if (dRes?.coordinates) setDropoffLocation(dRes.coordinates, cleanDropoff);
}

/**
 * Updates or creates the pickup marker on the map
 */
function updatePickupMarker(coordinates, title = "Pickup") {
  if (!mapInstance) return;

  if (pickupMarker) {
    pickupMarker.setLngLat(coordinates);
  } else {
    const el = document.createElement("div");
    el.className = "mapbox-custom-marker ride-marker-pickup";
    el.innerHTML = "A";
    el.title = title || "Pickup Point";

    pickupMarker = new mapboxgl.Marker({ element: el, anchor: "center" })
      .setLngLat(coordinates)
      .addTo(mapInstance);
  }

  if (!selectedDropoff) {
    mapInstance.flyTo({ center: coordinates, zoom: 14 });
  }
}

/**
 * Updates or creates the drop-off marker on the map
 */
function updateDropoffMarker(coordinates, title = "Drop-off") {
  if (!mapInstance) return;

  if (dropoffMarker) {
    dropoffMarker.setLngLat(coordinates);
  } else {
    const el = document.createElement("div");
    el.className = "mapbox-custom-marker ride-marker-dropoff";
    el.textContent = "📍";
    el.title = title || "Drop-off Destination";

    dropoffMarker = new mapboxgl.Marker({ element: el, anchor: "bottom", offset: [0, 4] })
      .setLngLat(coordinates)
      .addTo(mapInstance);
  }

  if (!selectedPickup) {
    mapInstance.flyTo({ center: coordinates, zoom: 14 });
  }
}

/**
 * Exposes driver position update for live backend feed (WebSocket / Polling)
 * Accepts lat and lng (or lng, lat if flipped)
 */
export function updateDriverPosition(lat, lng) {
  let latitude = Number(lat);
  let longitude = Number(lng);

  // Auto-normalize if passed in reverse order (e.g. Bangladesh lat ~23.8, lng ~90.3)
  if (latitude > 50 && longitude < 50) {
    const tmp = latitude;
    latitude = longitude;
    longitude = tmp;
  }

  if (isNaN(latitude) || isNaN(longitude)) {
    console.warn("Invalid coordinates passed to updateDriverPosition:", lat, lng);
    return;
  }

  const coords = [longitude, latitude];

  if (!driverMarker && mapInstance) {
    const el = document.createElement("div");
    el.className = "mapbox-custom-marker ride-marker-driver";
    el.innerHTML = `
      <div class="ride-marker-driver-pulse"></div>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="18.5" cy="17.5" r="3.5"></circle>
        <circle cx="5.5" cy="17.5" r="3.5"></circle>
        <circle cx="15" cy="5" r="1"></circle>
        <path d="M12 17.5V14l-3-3 4-3 2 3h2"></path>
      </svg>
    `;
    el.title = "Live Rider / Driver";

    driverMarker = new mapboxgl.Marker({ element: el, anchor: "center" })
      .setLngLat(coords)
      .addTo(mapInstance);
  } else if (driverMarker) {
    driverMarker.setLngLat(coords);
  }
}

/**
 * Calls Mapbox Directions API, draws the route line layer, fits bounds, and updates metrics
 */
async function calculateAndRenderRoute() {
  if (!selectedPickup || !selectedDropoff) return;

  const token = import.meta.env.VITE_MAPBOX_TOKEN;
  const metricsBar = document.getElementById("ride-map-metrics-bar");
  const distEl = document.getElementById("ride-metric-distance");
  const durEl = document.getElementById("ride-metric-duration");

  const applyFallbackRouteMetrics = () => {
    const fallbackKm = computeRoadHaversineKm(selectedPickup, selectedDropoff);
    if (fallbackKm != null) {
      const fallbackMins = Math.max(5, Math.round(fallbackKm * 3));
      lastRouteMetrics = { distanceKm: fallbackKm, durationMins: fallbackMins };
      if (distEl) distEl.textContent = `${fallbackKm.toFixed(1)} km`;
      if (durEl) durEl.textContent = `${fallbackMins} mins`;
      if (metricsBar) metricsBar.classList.add("visible");
      emitRouteSelectionEvent();
    }
  };

  if (!token) {
    applyFallbackRouteMetrics();
    return;
  }

  const pLng = selectedPickup[0];
  const pLat = selectedPickup[1];
  const dLng = selectedDropoff[0];
  const dLat = selectedDropoff[1];

  const directionsUrl = `https://api.mapbox.com/directions/v5/mapbox/driving/${pLng},${pLat};${dLng},${dLat}?geometries=geojson&overview=full&access_token=${token.trim()}`;

  try {
    const response = await fetch(directionsUrl);
    if (!response.ok) {
      throw new Error(`Directions API error (${response.status})`);
    }

    const data = await response.json();
    if (!data.routes || data.routes.length === 0) {
      showNotice("No drivable route found between selected points.", "error");
      applyFallbackRouteMetrics();
      return;
    }

    const route = data.routes[0];
    currentRouteGeojson = route.geometry;

    // Snap drop-off pin to the exact route finish line
    if (dropoffMarker && route.geometry?.coordinates?.length) {
      const routeEnd = route.geometry.coordinates[route.geometry.coordinates.length - 1];
      dropoffMarker.setLngLat(routeEnd);
    }

    // Distance & Duration
    const distanceKmNum = Number((route.distance / 1000).toFixed(1));
    const distanceKm = distanceKmNum.toFixed(1);
    const durationMin = Math.max(1, Math.round(route.duration / 60));

    lastRouteMetrics = { distanceKm: distanceKmNum, durationMins: durationMin };
    if (distEl) distEl.textContent = `${distanceKm} km`;
    if (durEl) durEl.textContent = `${durationMin} mins`;
    if (metricsBar) metricsBar.classList.add("visible");
    emitRouteSelectionEvent();

    // Draw route layer on Mapbox
    if (mapInstance && mapInstance.isStyleLoaded()) {
      drawRouteOnMap(route.geometry);
    } else if (mapInstance) {
      mapInstance.once("load", () => drawRouteOnMap(route.geometry));
    }

    // Initialize driver at current persistent sim position or pickup point
    const activeSim = getSimulationState();
    if (activeSim?.status === "running" && activeSim.coords?.length) {
      const pt = activeSim.coords[Math.max(0, Math.min(activeSim.currentStep || 0, activeSim.coords.length - 1))];
      if (pt) updateDriverPosition(pt[1], pt[0]);
    } else {
      updateDriverPosition(selectedPickup[1], selectedPickup[0]);
    }

  } catch (err) {
    console.error("Directions calculation failed:", err);
    showNotice("Unable to compute route: " + (err.message || "Network issue"), "error");
    applyFallbackRouteMetrics();
  }
}

/**
 * Draws or updates the route GeoJSON line layer
 */
function drawRouteOnMap(geometry) {
  if (!mapInstance) return;

  const sourceData = {
    type: "Feature",
    properties: {},
    geometry: geometry,
  };

  if (mapInstance.getSource("campus-route-source")) {
    mapInstance.getSource("campus-route-source").setData(sourceData);
  } else {
    mapInstance.addSource("campus-route-source", {
      type: "geojson",
      data: sourceData,
    });

    const isRiderRoute = getAppMode() === "rider";

    mapInstance.addLayer({
      id: "campus-route-casing",
      type: "line",
      source: "campus-route-source",
      layout: {
        "line-join": "round",
        "line-cap": "round",
      },
      paint: {
        "line-color": isRiderRoute ? "#ea580c" : "#0284c7",
        "line-width": 7,
        "line-opacity": 0.35,
      },
    });

    mapInstance.addLayer({
      id: "campus-route-line",
      type: "line",
      source: "campus-route-source",
      layout: {
        "line-join": "round",
        "line-cap": "round",
      },
      paint: {
        "line-color": isRiderRoute ? "#f97316" : "#38b6ff",
        "line-width": 4.5,
        "line-opacity": 0.95,
      },
    });
  }

  // Fit bounds to the route
  const coordinates = geometry.coordinates;
  if (coordinates && coordinates.length > 0) {
    const bounds = coordinates.reduce((b, coord) => {
      return b.extend(coord);
    }, new mapboxgl.LngLatBounds(coordinates[0], coordinates[0]));

    mapInstance.fitBounds(bounds, {
      padding: { top: 70, bottom: 70, left: 70, right: 70 },
      maxZoom: 15,
      duration: 1000,
    });
  }
}

function updateSimToggleButtonUI(sim) {
  const labelEl = document.getElementById("ride-sim-label");
  const iconEl = document.getElementById("ride-sim-icon");
  const toggleBtn = document.getElementById("ride-sim-toggle-btn");
  const playing = Boolean(sim && sim.status === "running");

  if (playing) {
    if (labelEl) labelEl.textContent = "Pause Driver";
    if (toggleBtn) toggleBtn.classList.add("active");
    if (iconEl) {
      iconEl.innerHTML = `<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>`;
    }
  } else {
    if (labelEl) labelEl.textContent = "Simulate Driver";
    if (toggleBtn) toggleBtn.classList.remove("active");
    if (iconEl) {
      iconEl.innerHTML = `<polygon points="5 3 19 12 5 21 5 3"/>`;
    }
  }
}

/**
 * Handles driver movement along the calculated route via the persistent global simulation engine
 */
function initSimulationControls() {
  const toggleBtn = document.getElementById("ride-sim-toggle-btn");
  const resetBtn = document.getElementById("ride-sim-reset-btn");

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const coords = currentRouteGeojson?.coordinates;
      if (!coords || coords.length === 0) {
        showNotice("Please select pickup and drop-off to generate a route before simulating.", "error");
        return;
      }

      const cur = getSimulationState();
      if (cur && cur.status === "running") {
        pauseSimulationRun();
      } else {
        const origin = document.getElementById("ride-pickup-input")?.value?.trim() || "Pickup";
        const destination = document.getElementById("ride-dropoff-input")?.value?.trim() || "Drop-off";
        const tripKey = cur && !cur.isManual ? cur.tripKey : `manual:${origin}->${destination}`;
        renderedSimTripKey = tripKey;
        startOrResumeSimulation({
          tripKey,
          roleContext: getAppMode() === "rider" ? "rider" : "passenger",
          origin,
          destination,
          pickupCoords: selectedPickup || coords[0],
          dropoffCoords: selectedDropoff || coords[coords.length - 1],
          coords,
          distanceKm: lastRouteMetrics?.distanceKm ?? null,
          durationMins: lastRouteMetrics?.durationMins ?? null,
          isManual: !(cur && !cur.isManual),
        });
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      const cur = getSimulationState();
      if (cur) {
        resetSimulationRun();
      } else if (selectedPickup) {
        updateDriverPosition(selectedPickup[1], selectedPickup[0]);
      }
      if (selectedPickup && mapInstance) {
        mapInstance.flyTo({ center: selectedPickup, zoom: 14 });
      }
    });
  }
}

export async function syncActiveTripSimulation() {
  return syncGlobalTripLifecycle();
}

/**
 * Initializes Geocoding search inputs, debounce handler, clear buttons, and campus quick-picks
 */
function initInputEvents() {
  const pickupInput = document.getElementById("ride-pickup-input");
  const dropoffInput = document.getElementById("ride-dropoff-input");
  const pickupClear = document.getElementById("ride-pickup-clear");
  const dropoffClear = document.getElementById("ride-dropoff-clear");
  const pickupSuggestions = document.getElementById("ride-pickup-suggestions");
  const dropoffSuggestions = document.getElementById("ride-dropoff-suggestions");

  // Track active input for quick-picks
  activeInputTarget = "pickup";

  if (pickupInput) {
    pickupInput.addEventListener("focus", () => {
      activeInputTarget = "pickup";
    });
    pickupInput.addEventListener("input", (e) => {
      const val = e.target.value.trim();
      selectedPickup = null;
      lastRouteMetrics = null;
      clearRouteLayer();
      if (pickupClear) pickupClear.style.display = val ? "flex" : "none";
      emitRouteSelectionEvent();
      handleGeocodeInput(val, "pickup", pickupSuggestions);
    });
  }

  if (dropoffInput) {
    dropoffInput.addEventListener("focus", () => {
      activeInputTarget = "dropoff";
    });
    dropoffInput.addEventListener("input", (e) => {
      const val = e.target.value.trim();
      selectedDropoff = null;
      lastRouteMetrics = null;
      clearRouteLayer();
      if (dropoffClear) dropoffClear.style.display = val ? "flex" : "none";
      emitRouteSelectionEvent();
      handleGeocodeInput(val, "dropoff", dropoffSuggestions);
    });
  }

  if (pickupClear) {
    pickupClear.addEventListener("click", () => {
      if (pickupInput) pickupInput.value = "";
      pickupClear.style.display = "none";
      selectedPickup = null;
      lastRouteMetrics = null;
      if (pickupMarker) {
        pickupMarker.remove();
        pickupMarker = null;
      }
      clearRouteLayer();
      emitRouteSelectionEvent();
    });
  }

  if (dropoffClear) {
    dropoffClear.addEventListener("click", () => {
      if (dropoffInput) dropoffInput.value = "";
      dropoffClear.style.display = "none";
      selectedDropoff = null;
      lastRouteMetrics = null;
      if (dropoffMarker) {
        dropoffMarker.remove();
        dropoffMarker = null;
      }
      clearRouteLayer();
      emitRouteSelectionEvent();
    });
  }

  const swapBtn = document.getElementById("ride-swap-locations-btn");
  if (swapBtn) {
    swapBtn.addEventListener("click", () => {
      const prevPickupCoords = selectedPickup;
      const prevDropoffCoords = selectedDropoff;
      const prevPickupText = pickupInput?.value?.trim() || "";
      const prevDropoffText = dropoffInput?.value?.trim() || "";

      lastRouteMetrics = null;
      clearRouteLayer();

      if (pickupInput) pickupInput.value = prevDropoffText;
      if (dropoffInput) dropoffInput.value = prevPickupText;
      if (pickupClear) pickupClear.style.display = prevDropoffText ? "flex" : "none";
      if (dropoffClear) dropoffClear.style.display = prevPickupText ? "flex" : "none";

      selectedPickup = prevDropoffCoords || null;
      selectedDropoff = prevPickupCoords || null;

      if (selectedPickup) {
        updatePickupMarker(selectedPickup, prevDropoffText || "Pickup Point");
      } else if (pickupMarker) {
        pickupMarker.remove();
        pickupMarker = null;
      }

      if (selectedDropoff) {
        updateDropoffMarker(selectedDropoff, prevPickupText || "Drop-off Point");
      } else if (dropoffMarker) {
        dropoffMarker.remove();
        dropoffMarker = null;
      }

      emitRouteSelectionEvent();

      if (selectedPickup && selectedDropoff && mapInstance) {
        calculateAndRenderRoute();
      }
    });
  }

  // Locate buttons: use browser geolocation for pickup, focus map for dropoff
  const pickupLocate = document.getElementById("ride-pickup-locate");
  const dropoffLocate = document.getElementById("ride-dropoff-locate");

  if (pickupLocate) {
    pickupLocate.addEventListener("click", () => {
      if (!navigator.geolocation) return;
      pickupLocate.style.opacity = "0.5";
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          pickupLocate.style.opacity = "";
          const coords = [pos.coords.longitude, pos.coords.latitude];
          setPickupLocation(coords, "My Location");
          if (mapInstance) mapInstance.flyTo({ center: coords, zoom: 15 });
        },
        () => { pickupLocate.style.opacity = ""; }
      );
    });
  }

  if (dropoffLocate) {
    let pinDropoffMode = false;
    const setPinMode = (active) => {
      pinDropoffMode = active;
      dropoffLocate.style.borderColor = active ? "#ef4444" : "";
      dropoffLocate.style.color = active ? "#ef4444" : "";
      dropoffLocate.style.background = active ? "rgba(239, 68, 68, 0.1)" : "";
      if (mapInstance) {
        mapInstance.getCanvas().style.cursor = active ? "crosshair" : "";
      }
    };

    dropoffLocate.addEventListener("click", () => {
      activeInputTarget = "dropoff";
      if (!pinDropoffMode) {
        setPinMode(true);
        showNotice("Click anywhere on the map to pin your drop-off location.", "info");
      } else {
        setPinMode(false);
        hideNotice();
      }
    });

    if (mapInstance) {
      mapInstance.on("click", async (e) => {
        if (!pinDropoffMode || !e?.lngLat) return;
        const coords = [e.lngLat.lng, e.lngLat.lat];
        setPinMode(false);
        hideNotice();
        let label = `Pinned (${coords[1].toFixed(4)}, ${coords[0].toFixed(4)})`;
        try {
          const revRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords[1]}&lon=${coords[0]}&zoom=16`);
          if (revRes.ok) {
            const revData = await revRes.json();
            if (revData?.name || revData?.display_name) {
              label = revData.name || revData.display_name.split(",").slice(0, 2).join(", ").trim();
            }
          }
        } catch (err) {
          // keep coordinate label
        }
        setDropoffLocation(coords, label);
      });
    }
  }

  // Quick Pick Chips
  const quickChips = document.querySelectorAll(".ride-map-quick-chip");
  quickChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const idx = parseInt(chip.getAttribute("data-idx"), 10);
      const point = DEFAULT_CAMPUS_POINTS[idx];
      if (!point) return;

      // Fill whichever input is empty or active
      if (!selectedPickup || activeInputTarget === "pickup") {
        setPickupLocation(point.coordinates, point.name);
        activeInputTarget = "dropoff";
        if (dropoffInput && !dropoffInput.value) {
          dropoffInput.focus();
        }
      } else {
        setDropoffLocation(point.coordinates, point.name);
      }
    });
  });

  // Close suggestions when clicking outside
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".ride-map-input-group")) {
      if (pickupSuggestions) pickupSuggestions.style.display = "none";
      if (dropoffSuggestions) dropoffSuggestions.style.display = "none";
    }
  });
}

function clearRouteLayer() {
  lastRouteMetrics = null;
  if (mapInstance && mapInstance.getSource("campus-route-source")) {
    mapInstance.getSource("campus-route-source").setData({
      type: "FeatureCollection",
      features: [],
    });
  }
  const metricsBar = document.getElementById("ride-map-metrics-bar");
  if (metricsBar) metricsBar.classList.remove("visible");
  pauseSimulationRun();
}

/**
 * Debounced Geocoding search combining local campus points with Mapbox Geocoding API
 */
function handleGeocodeInput(query, targetType, dropdownEl) {
  if (!dropdownEl) return;

  if (geocodeDebounceTimer) {
    clearTimeout(geocodeDebounceTimer);
  }

  if (!query || query.length < 2) {
    dropdownEl.style.display = "none";
    dropdownEl.innerHTML = "";
    return;
  }

  geocodeDebounceTimer = setTimeout(async () => {
    const lowerQuery = query.toLowerCase();

    // 1. Search locally in DEFAULT_CAMPUS_POINTS
    const localMatches = DEFAULT_CAMPUS_POINTS.filter((p) => {
      return (
        p.name.toLowerCase().includes(lowerQuery) ||
        p.address.toLowerCase().includes(lowerQuery)
      );
    }).map((p) => ({
      place_name: p.name,
      text: p.name,
      center: p.coordinates,
      isCampus: true,
      address: p.address,
    }));

    // 2. Fetch live web results in parallel from Mapbox & OpenStreetMap (Photon)
    const token = import.meta.env.VITE_MAPBOX_TOKEN;
    const fetchPromises = [];

    if (token) {
      const mapboxUrl = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?country=bd&bbox=88.01,20.74,92.68,26.64&access_token=${token.trim()}&autocomplete=true&limit=6`;
      fetchPromises.push(
        fetch(mapboxUrl)
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (!data || !Array.isArray(data.features)) return [];
            return data.features.map((f) => ({
              place_name: f.place_name,
              text: f.text,
              center: f.center,
              isCampus: false,
              address: f.context ? f.context.map((c) => c.text).join(", ") : (f.place_name || ""),
            }));
          })
          .catch(() => [])
      );
    }

    const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=6&bbox=88.01,20.74,92.68,26.64`;
    fetchPromises.push(
      fetch(photonUrl)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!data || !Array.isArray(data.features)) return [];
          return data.features.map((f) => {
            const props = f.properties || {};
            const primaryName = props.name || props.street || props.locality || props.city || "";
            const addrParts = [];
            if (props.street && props.street !== primaryName) addrParts.push(props.street);
            if (props.locality && props.locality !== primaryName) addrParts.push(props.locality);
            if (props.district) addrParts.push(props.district);
            if (props.city && props.city !== primaryName) addrParts.push(props.city);
            if (props.state) addrParts.push(props.state);
            addrParts.push("Bangladesh");

            return {
              place_name: primaryName || props.city || "Location",
              text: primaryName || props.city || "Location",
              center: f.geometry?.coordinates || null,
              isCampus: false,
              address: addrParts.join(", "),
            };
          });
        })
        .catch(() => [])
    );

    const [mapboxMatches = [], photonMatches = []] = await Promise.all(fetchPromises);

    // Combine web results first + local matches, deduplicated
    const rawResults = [...photonMatches, ...mapboxMatches, ...localMatches];
    const seen = new Set();
    const allResults = [];

    for (const item of rawResults) {
      if (!item.place_name || !item.center) continue;
      const key = item.place_name.toLowerCase().trim();
      if (!seen.has(key)) {
        seen.add(key);
        allResults.push(item);
      }
      if (allResults.length >= 8) break;
    }

    if (allResults.length === 0) {
      dropdownEl.innerHTML = `
        <li style="padding: 10px 14px; font-size: 12.5px; color: var(--text-muted); text-align: center;">
          No matching campus stops or locations found.
        </li>
      `;
      dropdownEl.style.display = "block";
      return;
    }

    dropdownEl.innerHTML = allResults
      .slice(0, 6)
      .map(
        (item, i) => `
        <li class="ride-map-suggestion-item" data-index="${i}">
          <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 5px; background: ${item.isCampus ? 'rgba(16, 185, 129, 0.12)' : 'var(--bg-subtle)'}; color: ${item.isCampus ? '#10b981' : 'var(--text-muted)'}; margin-top: 1px;">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>
          </span>
          <div style="flex: 1; min-width: 0;">
            <div class="ride-map-suggestion-item-main">
              ${item.text}
              ${item.isCampus ? '<span class="ride-map-badge-campus">Campus</span>' : ''}
            </div>
            ${item.address ? `<div class="ride-map-suggestion-item-sub">${item.address}</div>` : ''}
          </div>
        </li>
      `
      )
      .join("");

    dropdownEl.style.display = "block";

    // Bind click events on suggestions
    const suggestionItems = dropdownEl.querySelectorAll(".ride-map-suggestion-item");
    suggestionItems.forEach((li) => {
      li.addEventListener("click", () => {
        const idx = parseInt(li.getAttribute("data-index"), 10);
        const chosen = allResults[idx];
        if (!chosen) return;

        if (targetType === "pickup") {
          setPickupLocation(chosen.center, chosen.place_name);
        } else {
          setDropoffLocation(chosen.center, chosen.place_name);
        }

        dropdownEl.style.display = "none";
      });
    });
  }, 280);
}

/**
 * Displays user-friendly notice or error banner
 */
function showNotice(msg, type = "info") {
  const banner = document.getElementById("ride-map-notice-banner");
  if (!banner) return;

  banner.className = `ride-map-notice visible ${type}`;
  banner.innerHTML = `
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      ${type === "error"
        ? '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>'
        : '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>'}
    </svg>
    <span>${msg}</span>
  `;

  if (type === "info") {
    setTimeout(() => {
      if (banner.textContent.includes(msg)) {
        banner.classList.remove("visible");
      }
    }, 6000);
  }
}

function hideNotice() {
  const banner = document.getElementById("ride-map-notice-banner");
  if (!banner) return;
  banner.classList.remove("visible");
}
