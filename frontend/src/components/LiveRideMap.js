import L from "leaflet";
import "leaflet/dist/leaflet.css";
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
    this.routeLine = null;
    this.pollInterval = null;
    this.watchId = null;

    this.init();
  }

  init() {
    const el = document.getElementById(this.containerId);
    if (!el) return;

    // Clear previous Leaflet instance if attached
    if (el._leaflet_id) {
      el._leaflet_id = null;
      el.innerHTML = "";
    }

    const startCoords = resolveCoordinates(this.origin);
    const endCoords = resolveCoordinates(this.destination);

    // Center map midway
    const midLat = (startCoords[0] + endCoords[0]) / 2;
    const midLng = (startCoords[1] + endCoords[1]) / 2;

    this.map = L.map(this.containerId, {
      zoomControl: true,
      attributionControl: false,
    }).setView([midLat, midLng], 12);

    // OpenStreetMap standard tile layer
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(this.map);

    // Origin Icon (Emerald Pin)
    const originIcon = L.divIcon({
      className: "custom-map-pin origin-pin",
      html: `
        <div style="background: #10b981; color: white; border-radius: 50%; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; font-size: 16px; box-shadow: 0 4px 10px rgba(16, 185, 129, 0.4); border: 2px solid #ffffff;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
        </div>
      `,
      iconSize: [34, 34],
      iconAnchor: [17, 34],
    });

    // Destination Icon (Crimson Destination)
    const destIcon = L.divIcon({
      className: "custom-map-pin dest-pin",
      html: `
        <div style="background: #ef4444; color: white; border-radius: 50%; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; font-size: 16px; box-shadow: 0 4px 10px rgba(239, 68, 68, 0.4); border: 2px solid #ffffff;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 10h16M2 10l10-7 10 7M6 10v10M10 10v10M14 10v10M18 10v10M2 20h20"/></svg>
        </div>
      `,
      iconSize: [34, 34],
      iconAnchor: [17, 34],
    });

    // Add markers
    const originMarker = L.marker(startCoords, { icon: originIcon }).addTo(this.map);
    originMarker.bindPopup(`<b>Pickup Origin</b><br>${this.origin}`);

    const destMarker = L.marker(endCoords, { icon: destIcon }).addTo(this.map);
    destMarker.bindPopup(`<b>Destination</b><br>${this.destination}`);

    // Draw route polyline
    this.routeLine = L.polyline([startCoords, endCoords], {
      color: "#0d9488",
      weight: 4,
      opacity: 0.8,
      dashArray: "8, 8",
    }).addTo(this.map);

    // Fit bounds so both points are comfortably visible
    const bounds = L.latLngBounds([startCoords, endCoords]);
    this.map.fitBounds(bounds, { padding: [50, 50] });

    // Rider Marker (Motorcycle)
    const riderIcon = L.divIcon({
      className: "custom-rider-pin",
      html: `
        <div style="position: relative; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center;">
          <div style="position: absolute; width: 36px; height: 36px; border-radius: 50%; background: rgba(59, 130, 246, 0.25); animation: pulse-ring 1.8s infinite;"></div>
          <div style="background: #2563eb; color: white; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; font-size: 16px; border: 2px solid #ffffff; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.4); z-index: 2;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/></svg>
          </div>
        </div>
      `,
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    });

    this.riderMarker = L.marker(startCoords, { icon: riderIcon }).addTo(this.map);
    this.riderMarker.bindPopup(`<b>Rider Telemetry</b><br>Initial pickup node`);

    // Invalidate map size after DOM settles
    setTimeout(() => {
      if (this.map) this.map.invalidateSize();
    }, 250);
  }

  updateRiderPosition(lat, lng, speed = 0, heading = 0, timestamp = null) {
    if (!this.map || !this.riderMarker) return;
    const newLatLng = [lat, lng];
    this.riderMarker.setLatLng(newLatLng);

    const timeStr = timestamp ? new Date(timestamp).toLocaleTimeString() : "Live";
    const speedStr = speed ? `${Math.round(speed)} km/h` : "Stationary / In-Transit";

    this.riderMarker.getPopup().setContent(`
      <div style="font-family: inherit; font-size: 0.85rem;">
        <strong style="color: #2563eb;">Rider Position</strong><br>
        Speed: <b>${speedStr}</b><br>
        Updated: <span>${timeStr}</span>
      </div>
    `);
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
      this.map.remove();
      this.map = null;
    }
  }
}
