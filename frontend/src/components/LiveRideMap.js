import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { fetchWithAuth } from "../utils/auth.js";

// Canonical Dhaka campus & landmark coordinates
export const DHAKA_COORDINATES = {
  "diu ashulia": [23.8769, 90.3204],
  "diu smart city": [23.8778, 90.3218],
  "diu knowledge tower": [23.8769, 90.3204],
  "knowledge tower": [23.8769, 90.3204],
  "diu main campus": [23.8778, 90.3218],
  "ashulia": [23.882, 90.321],
  "dhanmondi 27": [23.7533, 90.377],
  "dhanmondi 32": [23.7516, 90.3776],
  "dhanmondi": [23.7465, 90.376],
  "mirpur 10": [23.8071, 90.3686],
  "mirpur 1": [23.7956, 90.3537],
  "mirpur 2": [23.804, 90.358],
  "mirpur 12": [23.825, 90.3645],
  "mirpur dohs": [23.834, 90.365],
  "mirpur": [23.8071, 90.3686],
  "farmgate": [23.7561, 90.3872],
  "karwan bazar": [23.7515, 90.393],
  "shahbagh": [23.738, 90.3955],
  "uttara sector 7": [23.8683, 90.398],
  "uttara": [23.872, 90.396],
  "airport": [23.8517, 90.408],
  "mohakhali": [23.7776, 90.4034],
  "banani": [23.7937, 90.4043],
  "gulshan 1": [23.7808, 90.4168],
  "gulshan 2": [23.7925, 90.415],
  "kuril": [23.8193, 90.4208],
  "bashundhara": [23.8151, 90.4256],
  "nsu": [23.8151, 90.4256],
  "iub": [23.816, 90.426],
  "aiub": [23.8222, 90.4268],
  "bracu": [23.7725, 90.4255],
  "du": [23.7317, 90.3958],
  "du tsc": [23.7317, 90.3958],
  "buet": [23.7265, 90.392],
  "savar": [23.8442, 90.2583],
  "baipayl": [23.9475, 90.2858],
  "nabinagar": [23.9142, 90.255],
  "gabtoli": [23.7847, 90.3444],
  "gazipur": [23.998, 90.42],
};

export function resolveCoordinates(placeName) {
  if (!placeName) return [23.7771, 90.3994]; // Dhaka Central fallback
  const normalized = placeName.toLowerCase().trim();
  for (const [key, coords] of Object.entries(DHAKA_COORDINATES)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return coords;
    }
  }
  // Default to Ashulia DIU if mentions Ashulia or DIU
  if (normalized.includes("ashulia") || normalized.includes("diu")) {
    return [23.8769, 90.3204];
  }
  return [23.7771, 90.3994];
}

export class LiveRideMap {
  constructor({ containerId, origin, destination, rideId, rideStatus }) {
    this.containerId = containerId;
    this.origin = origin;
    this.destination = destination;
    this.rideId = rideId;
    this.rideStatus = rideStatus || "active";
    this.map = null;
    this.riderMarker = null;
    this.riderPopup = null;
    this.originMarker = null;
    this.destMarker = null;
    this.pollInterval = null;
    this.watchId = null;

    this.init();
  }

  init() {
    const el = document.getElementById(this.containerId);
    if (!el) return;

    if (this.map) {
      try {
        this.map.remove();
      } catch (e) {}
      this.map = null;
    }
    el.innerHTML = "";

    const token = import.meta.env.VITE_MAPBOX_TOKEN;
    if (!token || token.trim() === "" || token.includes("your_token_here")) {
      el.innerHTML = `
        <div style="height: 100%; min-height: 280px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: var(--bg-subtle, #f8fafc); color: var(--text-muted); font-size: 13px; padding: 1.5rem; text-align: center; border-radius: 12px; border: 1px solid var(--border-subtle);">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2" style="margin-bottom: 8px;"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          <p style="margin: 0 0 6px; font-weight: 700; color: var(--text-main);">Mapbox Access Token Required</p>
          <p style="margin: 0; font-size: 12px;">Please configure VITE_MAPBOX_TOKEN in your frontend/.env.local file.</p>
        </div>
      `;
      return;
    }

    mapboxgl.accessToken = token.trim();

    const startCoords = resolveCoordinates(this.origin); // [lat, lng]
    const endCoords = resolveCoordinates(this.destination); // [lat, lng]

    const startLngLat = [startCoords[1], startCoords[0]];
    const endLngLat = [endCoords[1], endCoords[0]];

    const midLng = (startLngLat[0] + endLngLat[0]) / 2;
    const midLat = (startLngLat[1] + endLngLat[1]) / 2;

    try {
      this.map = new mapboxgl.Map({
        container: this.containerId,
        style: "mapbox://styles/mapbox/streets-v12",
        center: [midLng, midLat],
        zoom: 12,
        attributionControl: true,
      });

      this.map.addControl(new mapboxgl.NavigationControl({ showCompass: true }), "top-right");

      // Origin Icon (Emerald Pin)
      const originEl = document.createElement("div");
      originEl.className = "custom-map-pin origin-pin";
      originEl.innerHTML = `
        <div style="background: #10b981; color: white; border-radius: 50%; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; font-size: 16px; box-shadow: 0 4px 10px rgba(16, 185, 129, 0.4); border: 2px solid #ffffff; cursor: pointer;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
        </div>
      `;
      this.originMarker = new mapboxgl.Marker({ element: originEl, anchor: "bottom" })
        .setLngLat(startLngLat)
        .setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(`<b>Pickup Origin</b><br>${this.origin}`))
        .addTo(this.map);

      // Destination Icon (Crimson Pin)
      const destEl = document.createElement("div");
      destEl.className = "custom-map-pin dest-pin";
      destEl.innerHTML = `
        <div style="background: #ef4444; color: white; border-radius: 50%; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; font-size: 16px; box-shadow: 0 4px 10px rgba(239, 68, 68, 0.4); border: 2px solid #ffffff; cursor: pointer;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 10h16M2 10l10-7 10 7M6 10v10M10 10v10M14 10v10M18 10v10M2 20h20"/></svg>
        </div>
      `;
      this.destMarker = new mapboxgl.Marker({ element: destEl, anchor: "bottom" })
        .setLngLat(endLngLat)
        .setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(`<b>Destination</b><br>${this.destination}`))
        .addTo(this.map);

      // Rider Marker (Motorcycle Icon)
      const riderEl = document.createElement("div");
      riderEl.className = "custom-rider-pin";
      riderEl.innerHTML = `
        <div style="position: relative; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; cursor: pointer;">
          <div style="position: absolute; width: 36px; height: 36px; border-radius: 50%; background: rgba(59, 130, 246, 0.25);"></div>
          <div style="background: #2563eb; color: white; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; font-size: 16px; border: 2px solid #ffffff; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.4); z-index: 2;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/></svg>
          </div>
        </div>
      `;
      this.riderPopup = new mapboxgl.Popup({ offset: 25 }).setHTML(`<b>Rider Telemetry</b><br>Initial pickup node`);
      this.riderMarker = new mapboxgl.Marker({ element: riderEl, anchor: "center" })
        .setLngLat(startLngLat)
        .setPopup(this.riderPopup)
        .addTo(this.map);

      this.map.on("load", async () => {
        if (!this.map) return;
        this.map.resize();

        // Fit bounds comfortably
        const bounds = new mapboxgl.LngLatBounds();
        bounds.extend(startLngLat);
        bounds.extend(endLngLat);
        this.map.fitBounds(bounds, { padding: 50, maxZoom: 14 });

        // Fetch driving directions from Mapbox Directions API
        let routeCoords = [startLngLat, endLngLat];
        try {
          const dirUrl = `https://api.mapbox.com/directions/v5/mapbox/driving/${startLngLat[0]},${startLngLat[1]};${endLngLat[0]},${endLngLat[1]}?geometries=geojson&overview=full&access_token=${token.trim()}`;
          const dirRes = await fetch(dirUrl);
          if (dirRes.ok) {
            const dirData = await dirRes.json();
            if (dirData.routes && dirData.routes.length > 0) {
              routeCoords = dirData.routes[0].geometry.coordinates;
            }
          }
        } catch (e) {
          // fallback to direct line
        }

        if (this.map && this.map.isStyleLoaded()) {
          this.addRouteLayer(routeCoords);
        } else if (this.map) {
          this.map.once("style.load", () => this.addRouteLayer(routeCoords));
        }
      });
    } catch (err) {
      console.warn("[LiveRideMap] Failed to initialize Mapbox instance:", err);
    }
  }

  addRouteLayer(coordinates) {
    if (!this.map || this.map.getSource("corridor-route")) return;
    this.map.addSource("corridor-route", {
      type: "geojson",
      data: {
        type: "Feature",
        properties: {},
        geometry: {
          type: "LineString",
          coordinates,
        },
      },
    });

    this.map.addLayer({
      id: "corridor-route-layer",
      type: "line",
      source: "corridor-route",
      layout: {
        "line-join": "round",
        "line-cap": "round",
      },
      paint: {
        "line-color": "#55B4F0",
        "line-width": 4.5,
        "line-opacity": 0.85,
      },
    });
  }

  updateRiderPosition(lat, lng, speed = 0, heading = 0, timestamp = null) {
    if (!this.map || !this.riderMarker) return;
    this.riderMarker.setLngLat([lng, lat]);

    const timeStr = timestamp ? new Date(timestamp).toLocaleTimeString() : "Live";
    const speedStr = speed ? `${Math.round(speed)} km/h` : "Stationary / In-Transit";

    if (this.riderPopup) {
      this.riderPopup.setHTML(`
        <div style="font-family: inherit; font-size: 0.85rem;">
          <strong style="color: #2563eb;">Rider Position</strong><br>
          Speed: <b>${speedStr}</b><br>
          Updated: <span>${timeStr}</span>
        </div>
      `);
    }
  }

  // Passenger Live Telemetry Poller
  startTracking(intervalMs = 5000, onUpdate = null) {
    if (!this.rideId) return;
    this.stopTracking();

    const fetchLocation = async () => {
      try {
        const res = await fetchWithAuth(`/api/v1/rides/${this.rideId}/location`);
        if (res.ok) {
          const loc = await res.json();
          this.updateRiderPosition(
            loc.latitude,
            loc.longitude,
            loc.speed_kmh,
            loc.heading_deg,
            loc.recorded_at
          );
          if (onUpdate) onUpdate(loc);
        }
      } catch (err) {
        // Quietly retry on transient network error
      }
    };

    fetchLocation();
    this.pollInterval = setInterval(fetchLocation, intervalMs);
  }

  stopTracking() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
  }

  // Rider GPS Broadcaster
  startBroadcasting(onSuccess = null, onError = null) {
    if (!navigator.geolocation) {
      if (onError) onError("Geolocation is not supported by your browser.");
      return;
    }
    this.stopBroadcasting();

    this.watchId = navigator.geolocation.watchPosition(
      async (pos) => {
        const payload = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          speed_kmh: pos.coords.speed ? pos.coords.speed * 3.6 : 0.0,
          heading_deg: pos.coords.heading || 0.0,
        };
        try {
          const res = await fetchWithAuth(`/api/v1/rides/${this.rideId}/location`, {
            method: "POST",
            body: JSON.stringify(payload),
          });
          if (res.ok) {
            this.updateRiderPosition(payload.latitude, payload.longitude, payload.speed_kmh, payload.heading_deg);
            if (onSuccess) onSuccess(payload);
          } else {
            const err = await res.json();
            if (onError) onError(err.detail || "Broadcast rejected.");
          }
        } catch (e) {
          if (onError) onError("Failed to broadcast GPS coordinates.");
        }
      },
      (err) => {
        if (onError) onError(err.message || "GPS permission denied.");
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );
  }

  stopBroadcasting() {
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
  }

  destroy() {
    this.stopTracking();
    this.stopBroadcasting();
    if (this.map) {
      try {
        this.map.remove();
      } catch (e) {}
      this.map = null;
    }
  }
}

/**
 * Renders a shared Mapbox GL network map for Super Admin and University Admin dashboards,
 * plotting campus hubs, transit endpoints, and active mobility corridors.
 */
export function renderCampusMapboxNetwork({
  containerId,
  existingMap = null,
  center = [90.375, 23.8103],
  zoom = 12,
  markers = [],
  corridors = [],
}) {
  if (existingMap) {
    try {
      existingMap.remove();
    } catch (e) {}
  }

  const el = document.getElementById(containerId);
  if (!el) return null;
  el.innerHTML = "";

  const token = import.meta.env.VITE_MAPBOX_TOKEN;
  if (!token || token.trim() === "" || token.includes("your_token_here")) {
    el.innerHTML = `
      <div style="height: 100%; min-height: 290px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: var(--bg-subtle, #f8fafc); color: var(--text-muted); font-size: 13px; padding: 1.5rem; text-align: center; border-radius: 12px; border: 1px solid var(--border-subtle);">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2" style="margin-bottom: 8px;"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        <p style="margin: 0 0 4px; font-weight: 700; color: var(--text-main);">Mapbox Access Token Required</p>
        <p style="margin: 0; font-size: 12px;">Configure <code>VITE_MAPBOX_TOKEN</code> in <code>frontend/.env.local</code> to load the Mapbox campus map.</p>
      </div>
    `;
    return null;
  }

  mapboxgl.accessToken = token.trim();

  try {
    const map = new mapboxgl.Map({
      container: containerId,
      style: "mapbox://styles/mapbox/streets-v12",
      center,
      zoom,
      attributionControl: true,
    });

    map.addControl(new mapboxgl.NavigationControl({ showCompass: true }), "top-right");

    const bounds = new mapboxgl.LngLatBounds();
    let hasBounds = false;

    const escapePopup = (val) =>
      String(val || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    markers.forEach((m) => {
      if (!Array.isArray(m.coords) || m.coords.length < 2) return;
      const lngLat = [m.coords[1], m.coords[0]];
      bounds.extend(lngLat);
      hasBounds = true;

      const pinEl = document.createElement("div");
      pinEl.className = "mapbox-custom-marker";
      pinEl.style.cssText = "display:flex;align-items:center;gap:4px;white-space:nowrap;cursor:pointer;";
      pinEl.innerHTML = `
        <div style="width:13px;height:13px;border-radius:50%;background:${escapePopup(m.color || "#0284c7")};border:2.5px solid #ffffff;box-shadow:0 2px 6px rgba(15,23,42,0.35);flex-shrink:0;"></div>
        <span style="background:rgba(255,255,255,0.95);color:#0f172a;font-size:10px;font-weight:700;padding:1px 6px;border-radius:9999px;border:1px solid #cbd5e1;box-shadow:0 1px 4px rgba(0,0,0,0.12);">${escapePopup(m.label || "")}</span>
      `;

      const popupHtml = m.popupHtml
        || `<strong style="color:#0f172a;">${escapePopup(m.title)}</strong>${m.subtitle ? `<br><span style="color:#0284c7;font-size:11px;font-weight:600;">${escapePopup(m.subtitle)}</span>` : ""}`;

      new mapboxgl.Marker({ element: pinEl, anchor: "left" })
        .setLngLat(lngLat)
        .setPopup(new mapboxgl.Popup({ offset: 18 }).setHTML(popupHtml))
        .addTo(map);
    });

    const lineFeatures = corridors
      .filter((c) => Array.isArray(c.start) && Array.isArray(c.end))
      .map((c) => {
        const p1 = [c.start[1], c.start[0]];
        const p2 = [c.end[1], c.end[0]];
        bounds.extend(p1);
        bounds.extend(p2);
        hasBounds = true;
        return {
          type: "Feature",
          properties: {
            title: c.title || "",
            subtitle: c.subtitle || "",
            color: c.color || "#10b981",
          },
          geometry: {
            type: "LineString",
            coordinates: [p1, p2],
          },
        };
      });

    map.on("load", () => {
      map.resize();

      if (lineFeatures.length > 0 && !map.getSource("campus-corridors")) {
        map.addSource("campus-corridors", {
          type: "geojson",
          data: {
            type: "FeatureCollection",
            features: lineFeatures,
          },
        });

        map.addLayer({
          id: "campus-corridors-layer",
          type: "line",
          source: "campus-corridors",
          layout: {
            "line-join": "round",
            "line-cap": "round",
          },
          paint: {
            "line-color": ["coalesce", ["get", "color"], "#10b981"],
            "line-width": 3.5,
            "line-dasharray": [2, 1.5],
            "line-opacity": 0.9,
          },
        });

        map.on("mouseenter", "campus-corridors-layer", () => {
          map.getCanvas().style.cursor = "pointer";
        });
        map.on("mouseleave", "campus-corridors-layer", () => {
          map.getCanvas().style.cursor = "";
        });
        map.on("click", "campus-corridors-layer", (e) => {
          const feature = e.features && e.features[0];
          if (!feature) return;
          const props = feature.properties || {};
          new mapboxgl.Popup({ offset: 12 })
            .setLngLat(e.lngLat)
            .setHTML(`<strong style="color:#0f172a;">${escapePopup(props.title)}</strong>${props.subtitle ? `<br><span style="color:#475569;font-size:12px;">${escapePopup(props.subtitle)}</span>` : ""}`)
            .addTo(map);
        });
      }

      if (hasBounds) {
        map.fitBounds(bounds, { padding: 48, maxZoom: 13.5 });
      }
    });

    setTimeout(() => {
      try {
        map.resize();
      } catch (e) {}
    }, 150);

    return map;
  } catch (err) {
    console.warn("[renderCampusMapboxNetwork] Failed to initialize Mapbox instance:", err);
    return null;
  }
}
