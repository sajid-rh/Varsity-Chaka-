/**
 * Global Persistent Trip Simulation & Post-Trip Payment/Completion Coordinator.
 * Keeps map simulation progress running smoothly across route transitions,
 * triggers arrival dialogs globally on any page, routes passengers to Checkout,
 * alerts riders upon payment with a "Paid" button, and navigates riders to Complete Trip.
 */

import { fetchWithAuth, getAppMode, getUser, isAuthenticated } from "./auth.js";

export const DEFAULT_CAMPUS_POINTS = [
  {
    name: "Daffodil International University (Main Gate)",
    address: "Smart City, Ashulia, Savar",
    coordinates: [90.3204, 23.8767],
    category: "campus",
  },
  {
    name: "DIU Knowledge Tower & Admin Complex",
    address: "Ashulia Campus, Savar",
    coordinates: [90.3188, 23.8785],
    category: "campus",
  },
  {
    name: "Jahangirnagar University (Dairy Gate / Main Gate)",
    address: "Dhaka - Aricha Highway, Savar",
    coordinates: [90.2671, 23.8817],
    category: "campus",
  },
  {
    name: "Jahangirnagar University (Prantik Gate)",
    address: "Prantik Gate Road, Savar",
    coordinates: [90.2725, 23.8732],
    category: "campus",
  },
  {
    name: "Ashulia Bazar Bus Stand & Corridor Hub",
    address: "Ashulia, Savar",
    coordinates: [90.3340, 23.8960],
    category: "hub",
  },
  {
    name: "Savar Bus Stand / City Center",
    address: "Savar Bazar, Dhaka",
    coordinates: [90.2580, 23.8440],
    category: "hub",
  },
  {
    name: "Baipayl Intersection (EPZ Highway Hub)",
    address: "Baipayl, Ashulia, Savar",
    coordinates: [90.2745, 23.9312],
    category: "hub",
  },
];

const SIM_STORAGE_KEY = "vc_trip_sim_state_v1";
const STEP_MS = 180;

let simState = null;
let simTimer = null;
let syncPromise = null;
let globalInitDone = false;

const tickSubscribers = new Set();
const stateSubscribers = new Set();

function getCurrentUserKey() {
  const user = getUser();
  return user?.id != null ? String(user.id) : "anon";
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function arrivalDismissedKey(userKey, tripKey) {
  return `vc_arrival_dismissed_v1_${userKey}_${tripKey}`;
}

function isArrivalDismissed(userKey, tripKey) {
  if (!tripKey) return false;
  try {
    return sessionStorage.getItem(arrivalDismissedKey(userKey, tripKey)) === "1";
  } catch {
    return false;
  }
}

function markArrivalDismissed(userKey, tripKey) {
  if (!tripKey) return;
  try {
    sessionStorage.setItem(arrivalDismissedKey(userKey, tripKey), "1");
  } catch {}
}

function paidDialogDismissedKey(userKey, reqId, payStatus) {
  return `vc_paid_dialog_dismissed_v1_${userKey}_${reqId}_${payStatus}`;
}

function isPaidDialogDismissed(userKey, reqId, payStatus) {
  try {
    return sessionStorage.getItem(paidDialogDismissedKey(userKey, reqId, payStatus)) === "1";
  } catch {
    return false;
  }
}

function markPaidDialogDismissed(userKey, reqId, payStatus) {
  try {
    sessionStorage.setItem(paidDialogDismissedKey(userKey, reqId, payStatus), "1");
  } catch {}
}

function saveSimState() {
  if (!simState) {
    try {
      sessionStorage.removeItem(SIM_STORAGE_KEY);
    } catch {}
    return;
  }
  try {
    sessionStorage.setItem(SIM_STORAGE_KEY, JSON.stringify(simState));
  } catch {}
}

function loadSimState() {
  if (simState) return simState;
  try {
    const raw = sessionStorage.getItem(SIM_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const curUserKey = getCurrentUserKey();
    if (!parsed || parsed.userKey !== curUserKey || !Array.isArray(parsed.coords) || parsed.coords.length === 0) {
      return null;
    }
    simState = parsed;
    return simState;
  } catch {
    return null;
  }
}

function advanceElapsedProgress() {
  const s = loadSimState();
  if (!s || s.status !== "running" || !Array.isArray(s.coords) || s.coords.length === 0) {
    return s;
  }
  const lastIdx = s.coords.length - 1;
  const elapsedSteps = Math.max(0, Math.floor((Date.now() - (s.startedAtMs || Date.now())) / (s.stepMs || STEP_MS)));
  const nextStep = Math.min(lastIdx, (s.accumulatedSteps || 0) + elapsedSteps);
  s.currentStep = nextStep;
  if (nextStep >= lastIdx) {
    finishSimulationInternal();
  }
  return s;
}

function notifyTick() {
  if (!simState || !simState.coords?.length) return;
  const idx = Math.max(0, Math.min(simState.currentStep || 0, simState.coords.length - 1));
  const pt = simState.coords[idx];
  for (const fn of tickSubscribers) {
    try {
      fn(pt, simState);
    } catch (e) {}
  }
}

function notifyState() {
  for (const fn of stateSubscribers) {
    try {
      fn(simState);
    } catch (e) {}
  }
}

function stopTickerInterval() {
  if (simTimer) {
    clearInterval(simTimer);
    simTimer = null;
  }
}

function finishSimulationInternal() {
  if (!simState) return;
  stopTickerInterval();
  const lastIdx = Math.max(0, (simState.coords?.length || 1) - 1);
  simState.currentStep = lastIdx;
  simState.accumulatedSteps = lastIdx;
  simState.status = "arrived";
  saveSimState();
  notifyTick();
  notifyState();
  maybeShowArrivalDialog(simState);
}

function ensureTickerRunning() {
  const s = loadSimState();
  if (!s || s.status !== "running") {
    stopTickerInterval();
    return;
  }
  if (simTimer) return;
  simTimer = setInterval(() => {
    const state = loadSimState();
    if (!state || state.status !== "running") {
      stopTickerInterval();
      return;
    }
    const prevStep = state.currentStep;
    const lastIdx = Math.max(0, (state.coords?.length || 1) - 1);
    const elapsedSteps = Math.max(0, Math.floor((Date.now() - (state.startedAtMs || Date.now())) / (state.stepMs || STEP_MS)));
    const nextStep = Math.min(lastIdx, (state.accumulatedSteps || 0) + elapsedSteps);
    state.currentStep = nextStep;

    if (nextStep !== prevStep) {
      saveSimState();
      notifyTick();
    }
    if (nextStep >= lastIdx) {
      finishSimulationInternal();
    }
  }, STEP_MS);
}

export function getSimulationState() {
  const s = advanceElapsedProgress();
  if (s && s.status === "running") {
    ensureTickerRunning();
  }
  return s;
}

export function subscribeSimulation({ onTick, onStateChange } = {}) {
  if (typeof onTick === "function") tickSubscribers.add(onTick);
  if (typeof onStateChange === "function") stateSubscribers.add(onStateChange);
  const current = getSimulationState();
  if (current) {
    if (typeof onStateChange === "function") {
      try { onStateChange(current); } catch {}
    }
    if (typeof onTick === "function" && current.coords?.length) {
      const idx = Math.max(0, Math.min(current.currentStep || 0, current.coords.length - 1));
      try { onTick(current.coords[idx], current); } catch {}
    }
  }
  return () => {
    if (typeof onTick === "function") tickSubscribers.delete(onTick);
    if (typeof onStateChange === "function") stateSubscribers.delete(onStateChange);
  };
}

export function startOrResumeSimulation(config) {
  const userKey = getCurrentUserKey();
  const existing = loadSimState();

  if (existing && existing.tripKey === config.tripKey && existing.userKey === userKey) {
    if (existing.status === "running") {
      advanceElapsedProgress();
      ensureTickerRunning();
      return existing;
    }
    if (existing.status === "paused") {
      existing.status = "running";
      existing.startedAtMs = Date.now();
      saveSimState();
      ensureTickerRunning();
      notifyState();
      return existing;
    }
    if (existing.status === "arrived" && config.isManual) {
      existing.accumulatedSteps = 0;
      existing.currentStep = 0;
      existing.startedAtMs = Date.now();
      existing.status = "running";
      saveSimState();
      ensureTickerRunning();
      notifyTick();
      notifyState();
      return existing;
    }
    if (existing.status === "arrived") {
      maybeShowArrivalDialog(existing);
      return existing;
    }
  }

  const coords = Array.isArray(config.coords) && config.coords.length > 0 ? config.coords : [];
  if (coords.length === 0) return null;

  simState = {
    userKey,
    tripKey: config.tripKey,
    rideId: config.rideId || null,
    bookingId: config.bookingId || null,
    roleContext: config.roleContext || (getAppMode() === "rider" ? "rider" : "passenger"),
    corridor: config.corridor || "",
    origin: config.origin || "",
    destination: config.destination || "",
    pickupCoords: config.pickupCoords || coords[0],
    dropoffCoords: config.dropoffCoords || coords[coords.length - 1],
    coords,
    distanceKm: config.distanceKm ?? null,
    durationMins: config.durationMins ?? null,
    isManual: Boolean(config.isManual),
    status: "running",
    accumulatedSteps: 0,
    startedAtMs: Date.now(),
    currentStep: 0,
    stepMs: STEP_MS,
    bookingMeta: config.bookingMeta || null,
  };

  saveSimState();
  notifyTick();
  notifyState();
  ensureTickerRunning();
  return simState;
}

export function pauseSimulationRun() {
  const s = advanceElapsedProgress();
  if (!s) return;
  stopTickerInterval();
  if (s.status === "running") {
    s.accumulatedSteps = s.currentStep || 0;
    s.status = "paused";
    saveSimState();
    notifyState();
  }
}

export function resetSimulationRun() {
  const s = loadSimState();
  stopTickerInterval();
  if (!s) return;
  s.accumulatedSteps = 0;
  s.currentStep = 0;
  s.startedAtMs = Date.now();
  s.status = "paused";
  saveSimState();
  notifyTick();
  notifyState();
}

export function clearSimulationRun() {
  stopTickerInterval();
  simState = null;
  saveSimState();
  notifyState();
}

export async function geocodePlaceName(placeName) {
  const clean = String(placeName || "").trim();
  if (!clean) return null;

  const lower = clean.toLowerCase();
  const localMatch = DEFAULT_CAMPUS_POINTS.find(
    (p) => p.name.toLowerCase() === lower || p.name.toLowerCase().includes(lower) || lower.includes(p.name.toLowerCase().split(" (")[0])
  );
  if (localMatch) {
    return { coordinates: localMatch.coordinates, name: clean };
  }

  if (lower.includes("uttara")) {
    return { coordinates: [90.3984, 23.8759], name: clean };
  }

  const token = import.meta.env.VITE_MAPBOX_TOKEN?.trim();
  if (!token) return null;

  try {
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(clean)}.json?access_token=${encodeURIComponent(token)}&country=bd&limit=1`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const feat = data?.features?.[0];
    if (feat?.center?.length === 2) {
      return { coordinates: feat.center, name: clean };
    }
  } catch {}
  return null;
}

function buildFallbackCoords(pickupCoords, dropoffCoords, steps = 45) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    pts.push([
      pickupCoords[0] + (dropoffCoords[0] - pickupCoords[0]) * f,
      pickupCoords[1] + (dropoffCoords[1] - pickupCoords[1]) * f,
    ]);
  }
  return pts;
}

async function fetchDirectionsForSim(pickupCoords, dropoffCoords) {
  const token = import.meta.env.VITE_MAPBOX_TOKEN?.trim();
  if (token) {
    try {
      const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${pickupCoords[0]},${pickupCoords[1]};${dropoffCoords[0]},${dropoffCoords[1]}?geometries=geojson&overview=full&access_token=${token}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const route = data?.routes?.[0];
        if (route?.geometry?.coordinates?.length) {
          return {
            coords: route.geometry.coordinates,
            distanceKm: Number((route.distance / 1000).toFixed(1)),
            durationMins: Math.max(1, Math.round(route.duration / 60)),
          };
        }
      }
    } catch {}
  }
  return {
    coords: buildFallbackCoords(pickupCoords, dropoffCoords, 45),
    distanceKm: null,
    durationMins: null,
  };
}

function buildCheckoutHashFromBooking(meta, fallbackSim = null) {
  const params = new URLSearchParams({
    booking_id: String(meta.bookingId || ""),
    ride_id: String(meta.rideId || fallbackSim?.rideId || ""),
    amount: String(meta.paymentAmount || 50),
    rider_id: String(meta.riderId || ""),
    rider_name: meta.riderName || "Varsity Captain",
    rider_phone: meta.riderPhone || "",
    passenger_id: String(meta.passengerId || getUser()?.id || ""),
    origin: meta.origin || fallbackSim?.origin || "",
    destination: meta.destination || fallbackSim?.destination || "",
    corridor: meta.corridor || fallbackSim?.corridor || "",
    booking_status: meta.bookingStatus || "started",
    payment_status: meta.paymentStatus || "unpaid",
  });
  return `#/checkout?${params.toString()}`;
}

async function resolveLatestPassengerCheckoutHash(sim) {
  try {
    const res = await fetchWithAuth("/api/v1/my-rides");
    if (res.ok) {
      const data = await res.json();
      const booked = data.booked_rides || data.passenger_requests || [];
      const match =
        booked.find((b) => sim?.bookingId && String(b.id) === String(sim.bookingId)) ||
        booked.find((b) => sim?.rideId && String(b.ride_id || b.ride?.id) === String(sim.rideId)) ||
        booked.find((b) => ["started", "completed"].includes(String(b.status || "").toLowerCase()));
      if (match) {
        const matchStatus = String(match.status || "").toLowerCase();
        const arrivalNotified =
          (matchStatus === "started" && Boolean(match.destination_arrived)) ||
          matchStatus === "completed";
        if (!arrivalNotified || match.payment_status === "paid") {
          return null;
        }
        const ride = match.ride || {};
        const rider = ride.rider || match.rider || {};
        return buildCheckoutHashFromBooking(
          {
            bookingId: match.id,
            rideId: ride.id || match.ride_id || "",
            paymentAmount: match.payment_amount ?? match.offered_fare_bdt ?? ride.contribution_bdt ?? 50,
            riderId: ride.rider_id || rider.id || "",
            riderName: rider.full_name || "Varsity Captain",
            riderPhone: rider.phone || "",
            passengerId: match.passenger_id || getUser()?.id || "",
            origin: ride.origin || "",
            destination: ride.destination || "",
            corridor: ride.corridor || "",
            bookingStatus: match.status || "started",
            paymentStatus: match.payment_status || "unpaid",
          },
          sim
        );
      }
    }
  } catch {}
  return null;
}

export function maybeShowArrivalDialog(sim) {
  if (!sim || !isAuthenticated()) return;
  const userKey = getCurrentUserKey();
  if (sim.userKey && sim.userKey !== userKey) return;
  if (isArrivalDismissed(userKey, sim.tripKey)) return;
  if (document.getElementById("ride-arrival-dialog")) return;

  const isRider = sim.roleContext === "rider" || getAppMode() === "rider";
  const showPassengerPaymentActions = !isRider && !sim.isManual;
  const dropoffLabel =
    sim.destination ||
    sim.bookingMeta?.destination ||
    document.getElementById("ride-dropoff-input")?.value?.trim() ||
    "";
  const originLabel = sim.origin || sim.bookingMeta?.origin || "";
  const fareAmount = sim.bookingMeta?.paymentAmount;

  const overlay = document.createElement("div");
  overlay.id = "ride-arrival-dialog";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.style.cssText = [
    "position: fixed",
    "inset: 0",
    "z-index: 99999",
    "display: flex",
    "align-items: center",
    "justify-content: center",
    "padding: 16px",
    "background: rgba(15, 23, 42, 0.5)",
    "backdrop-filter: blur(6px)",
  ].join("; ");

  overlay.innerHTML = `
    <div style="width: 100%; max-width: 400px; background: var(--bg-card, #ffffff); color: var(--text-main, #0f172a); border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 16px; padding: 24px; box-shadow: 0 24px 48px -12px rgba(15, 23, 42, 0.22); text-align: left; font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif;">
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
        <div style="width: 36px; height: 36px; border-radius: 10px; background: rgba(16, 185, 129, 0.12); color: #10b981; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
        <div>
          <div style="font-size: 12px; font-weight: 600; color: var(--text-muted, #64748b); line-height: 1.2;">Trip Arrival</div>
          <h3 style="margin: 2px 0 0; font-size: 17px; font-weight: 700; color: var(--text-main, #0f172a); line-height: 1.3; letter-spacing: -0.015em;">You have arrived at the destination</h3>
        </div>
      </div>

      ${(dropoffLabel || fareAmount) ? `
        <div style="background: var(--bg-subtle, #f8fafc); border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 12px; padding: 12px 14px; margin: 14px 0 20px; display: flex; justify-content: space-between; align-items: center; gap: 12px;">
          <div style="min-width: 0; flex: 1;">
            ${dropoffLabel ? `<div style="font-size: 13.5px; font-weight: 600; color: var(--text-main, #0f172a); line-height: 1.35; word-break: break-word;">${escapeHtml(dropoffLabel)}</div>` : ""}
            ${originLabel && originLabel !== dropoffLabel ? `<div style="font-size: 12px; color: var(--text-muted, #64748b); margin-top: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">From ${escapeHtml(originLabel)}</div>` : ""}
          </div>
          ${showPassengerPaymentActions && fareAmount != null ? `
            <div style="flex-shrink: 0; background: var(--bg-card, #ffffff); border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 8px; padding: 5px 10px; font-size: 14px; font-weight: 700; color: var(--text-main, #0f172a); font-variant-numeric: tabular-nums;">৳${escapeHtml(String(fareAmount))}</div>
          ` : ""}
        </div>
      ` : `<div style="margin-bottom: 18px;"></div>`}

      ${showPassengerPaymentActions ? `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <button type="button" id="ride-arrival-cancel-btn" style="height: 42px; padding: 0 14px; border: 1px solid var(--border-subtle, #cbd5e1); border-radius: 10px; background: transparent; color: var(--text-main, #0f172a); font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: inherit;">Cancel</button>
          <button type="button" id="ride-arrival-pay-btn" style="height: 42px; padding: 0 14px; border: none; border-radius: 10px; background: #0284c7; color: #ffffff; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: inherit;">Pay Fuel Share</button>
        </div>
      ` : `
        <button type="button" id="ride-arrival-okay-btn" style="width: 100%; height: 42px; padding: 0 16px; border: none; border-radius: 10px; background: ${isRider ? "#f97316" : "#0284c7"}; color: #ffffff; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: inherit;">Okay</button>
      `}
    </div>
  `;

  document.body.appendChild(overlay);

  const payBtn = document.getElementById("ride-arrival-pay-btn");
  const cancelBtn = document.getElementById("ride-arrival-cancel-btn");
  if (payBtn || cancelBtn) {
    cancelBtn?.addEventListener("click", () => {
      markArrivalDismissed(userKey, sim.tripKey);
      overlay.remove();
    });
    payBtn?.addEventListener("click", async () => {
      payBtn.disabled = true;
      if (cancelBtn) cancelBtn.disabled = true;
      markArrivalDismissed(userKey, sim.tripKey);
      const targetCheckoutHash = await resolveLatestPassengerCheckoutHash(sim);
      overlay.remove();
      window.location.hash = targetCheckoutHash || "#/my-bookings";
    });
    (payBtn || cancelBtn)?.focus();
    return;
  }

  const okBtn = document.getElementById("ride-arrival-okay-btn");
  if (okBtn) {
    okBtn.addEventListener("click", async () => {
      okBtn.disabled = true;
      markArrivalDismissed(userKey, sim.tripKey);
      overlay.remove();

      if (isRider) {
        if (sim.bookingId && !sim.isManual) {
          fetchWithAuth(`/api/v1/ride-requests/${sim.bookingId}/arrive`, { method: "POST" }).catch(() => {});
        }
        syncGlobalTripLifecycle().catch(() => {});
      }
    });
    okBtn.focus();
  }
}

function showRiderPaymentReceivedDialog(ride, req) {
  if (!ride || !req || !isAuthenticated()) return;
  const userKey = getCurrentUserKey();
  const payStatus = String(req.payment_status || "");
  if (isPaidDialogDismissed(userKey, req.id, payStatus)) return;
  if (document.getElementById("ride-payment-dialog") || document.getElementById("ride-arrival-dialog")) return;

  const isDigitalPaid = payStatus === "paid";
  const passengerName = req.passenger?.full_name || "Your passenger";
  const amount = req.payment_amount ?? req.offered_fare_bdt ?? ride.contribution_bdt ?? 50;
  const rawMethod = String(req.payment_method || (isDigitalPaid ? "digital" : "cash")).toLowerCase();
  const methodLabel =
    rawMethod === "bkash"
      ? "bKash"
      : rawMethod === "bank_card"
      ? "Bank Card"
      : rawMethod === "cash"
      ? "Cash"
      : "Digital Payment";

  const overlay = document.createElement("div");
  overlay.id = "ride-payment-dialog";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.style.cssText = [
    "position: fixed",
    "inset: 0",
    "z-index: 99999",
    "display: flex",
    "align-items: center",
    "justify-content: center",
    "padding: 1rem",
    "background: rgba(15, 23, 42, 0.48)",
    "backdrop-filter: blur(4px)",
  ].join("; ");

  overlay.innerHTML = `
    <div style="width: 100%; max-width: 372px; background: var(--bg-card, #ffffff); color: var(--text-main, #0f172a); border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 16px; padding: 1.5rem 1.35rem 1.25rem; box-shadow: 0 20px 44px rgba(15, 23, 42, 0.22); text-align: center; font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif;">
      <div style="width: 46px; height: 46px; margin: 0 auto 0.85rem; border-radius: 50%; background: rgba(22, 163, 74, 0.14); color: #16a34a; display: flex; align-items: center; justify-content: center;">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
      </div>
      <h3 style="margin: 0 0 0.4rem; font-size: 1.06rem; font-weight: 700; color: var(--text-main, #0f172a);">
        ${isDigitalPaid ? "Fare Payment Received" : "Passenger Cash Payment Ready"}
      </h3>
      <p style="margin: 0 0 1.15rem; font-size: 0.85rem; color: var(--text-muted, #64748b); line-height: 1.45;">
        <strong style="color: var(--text-main);">${escapeHtml(passengerName)}</strong> ${isDigitalPaid ? "paid" : "selected"} <strong style="color: #16a34a;">৳${amount}</strong> via <strong>${escapeHtml(methodLabel)}</strong> for ${escapeHtml(ride.origin || "")} → ${escapeHtml(ride.destination || "")}.
      </p>
      <button type="button" id="ride-payment-paid-btn" style="width: 100%; padding: 0.7rem 1rem; border: none; border-radius: 10px; background: #16a34a; color: #ffffff; font-size: 0.92rem; font-weight: 700; cursor: pointer;">Paid</button>
    </div>
  `;

  document.body.appendChild(overlay);
  const paidBtn = document.getElementById("ride-payment-paid-btn");
  if (paidBtn) {
    paidBtn.addEventListener("click", () => {
      markPaidDialogDismissed(userKey, req.id, payStatus);
      const activeSim = loadSimState();
      if (activeSim && String(activeSim.rideId) === String(ride.id)) {
        markArrivalDismissed(userKey, activeSim.tripKey);
      }
      overlay.remove();
      window.location.hash = "#/active-trips";
      window.dispatchEvent(new CustomEvent("varsitychaka:payment-acknowledged", { detail: { rideId: ride.id, bookingId: req.id } }));
    });
    paidBtn.focus();
  }
}

function checkRiderPaymentDialogFromMyRides(data) {
  if (!data || !isAuthenticated()) return;
  const user = getUser() || {};
  const isRiderRole = getAppMode() === "rider" || Boolean(user.is_rider);
  if (!isRiderRole) return;

  const offered = data.offered_rides || [];
  for (const ride of offered) {
    const rideStatus = String(ride.status || "").toLowerCase();
    if (!["in_progress", "active", "booked"].includes(rideStatus)) continue;
    const reqs = Array.isArray(ride.requests) ? ride.requests : [];
    const paidReq = reqs.find((req) => {
      const st = String(req.status || "").toLowerCase();
      const ps = String(req.payment_status || "").toLowerCase();
      return ["started", "confirmed", "accepted"].includes(st) && ["paid", "awaiting_cash_confirmation"].includes(ps);
    });
    if (paidReq) {
      showRiderPaymentReceivedDialog(ride, paidReq);
      return;
    }
  }
}

export async function syncGlobalTripLifecycle(preloadedData = null) {
  if (!isAuthenticated()) return;
  if (syncPromise) return syncPromise;

  syncPromise = (async () => {
    try {
      let data = preloadedData;
      if (!data) {
        const res = await fetchWithAuth("/api/v1/my-rides");
        if (!res.ok) return;
        data = await res.json();
      }

      const userKey = getCurrentUserKey();
      const offered = data.offered_rides || [];
      const booked = data.booked_rides || data.passenger_requests || [];
      const isStartedStatus = (s) => ["in_progress", "started"].includes(String(s || "").toLowerCase());

      const activeOffered = offered.find((r) => isStartedStatus(r.status));
      const activeBooked = booked.find((b) => isStartedStatus(b.status) || isStartedStatus(b.ride?.status));

      const isRiderMode = getAppMode() === "rider";
      let activeEntry = null;
      let roleContext = isRiderMode ? "rider" : "passenger";
      if (isRiderMode && activeOffered) {
        activeEntry = activeOffered;
        roleContext = "rider";
      } else if (!isRiderMode && activeBooked) {
        activeEntry = activeBooked;
        roleContext = "passenger";
      } else if (activeOffered) {
        activeEntry = activeOffered;
        roleContext = "rider";
      } else if (activeBooked) {
        activeEntry = activeBooked;
        roleContext = "passenger";
      }

      const existing = loadSimState();
      if (!activeEntry) {
        if (existing && !existing.isManual) {
          clearSimulationRun();
        }
        checkRiderPaymentDialogFromMyRides(data);
        return;
      }

      const pickupLabel = activeEntry.pickup_location || activeEntry.origin || activeEntry.ride?.origin || "";
      const dropoffLabel = activeEntry.destination || activeEntry.ride?.destination || "";
      if (!pickupLabel || !dropoffLabel) {
        checkRiderPaymentDialogFromMyRides(data);
        return;
      }

      const rideObj = activeEntry.ride || activeEntry;
      const rideId = rideObj.id || activeEntry.ride_id || activeEntry.id;
      const primaryReq =
        roleContext === "passenger"
          ? activeEntry
          : (Array.isArray(rideObj.requests)
              ? rideObj.requests.find((rq) => ["started", "confirmed", "accepted"].includes(String(rq.status || "").toLowerCase()))
              : null);
      const bookingId = primaryReq?.id || null;
      const tripKey = `${rideId || "trip"}:${pickupLabel}->${dropoffLabel}`;

      const riderInfo = rideObj.rider || activeEntry.rider || {};
      const bookingMeta =
        roleContext === "passenger" && primaryReq
          ? {
              bookingId: primaryReq.id,
              rideId,
              paymentAmount:
                primaryReq.payment_amount ?? primaryReq.offered_fare_bdt ?? rideObj.contribution_bdt ?? 50,
              riderId: rideObj.rider_id || riderInfo.id || "",
              riderName: riderInfo.full_name || "Varsity Captain",
              riderPhone: riderInfo.phone || "",
              passengerId: primaryReq.passenger_id || getUser()?.id || "",
              origin: rideObj.origin || pickupLabel,
              destination: rideObj.destination || dropoffLabel,
              corridor: rideObj.corridor || "",
              bookingStatus: primaryReq.status || "started",
              paymentStatus: primaryReq.payment_status || "unpaid",
            }
          : null;

      const isPassengerArrivedPendingPay =
        roleContext === "passenger" &&
        primaryReq &&
        Boolean(primaryReq.destination_arrived) &&
        !["paid", "awaiting_cash_confirmation"].includes(String(primaryReq.payment_status || "").toLowerCase());

      if (existing && existing.tripKey === tripKey && existing.userKey === userKey) {
        existing.bookingId = bookingId || existing.bookingId;
        existing.roleContext = roleContext;
        if (bookingMeta) {
          existing.bookingMeta = bookingMeta;
        }
        if (isPassengerArrivedPendingPay && existing.status !== "arrived") {
          stopTickerInterval();
          const lastIdx = Math.max(0, (existing.coords?.length || 1) - 1);
          existing.currentStep = lastIdx;
          existing.accumulatedSteps = lastIdx;
          existing.status = "arrived";
          simState = existing;
          notifyState();
        }
        saveSimState();
        if (existing.status === "arrived") {
          maybeShowArrivalDialog(existing);
        }
        checkRiderPaymentDialogFromMyRides(data);
        return;
      }

      if (isArrivalDismissed(userKey, tripKey)) {
        checkRiderPaymentDialogFromMyRides(data);
        return;
      }

      if (isPassengerArrivedPendingPay) {
        stopTickerInterval();
        simState = {
          userKey,
          tripKey,
          rideId,
          bookingId,
          roleContext,
          corridor: rideObj.corridor || "",
          origin: rideObj.origin || pickupLabel,
          destination: rideObj.destination || dropoffLabel,
          pickupCoords: null,
          dropoffCoords: null,
          coords: [],
          distanceKm: null,
          durationMins: null,
          isManual: false,
          status: "arrived",
          accumulatedSteps: 0,
          currentStep: 0,
          startedAtMs: null,
          stepMs: STEP_MS,
          bookingMeta,
        };
        saveSimState();
        notifyState();
        maybeShowArrivalDialog(simState);
        checkRiderPaymentDialogFromMyRides(data);
        return;
      }

      const [pickupRes, dropoffRes] = await Promise.all([
        geocodePlaceName(pickupLabel),
        geocodePlaceName(dropoffLabel),
      ]);
      if (!pickupRes || !dropoffRes) {
        checkRiderPaymentDialogFromMyRides(data);
        return;
      }

      const routeData = await fetchDirectionsForSim(pickupRes.coordinates, dropoffRes.coordinates);
      if (!routeData?.coords?.length) {
        checkRiderPaymentDialogFromMyRides(data);
        return;
      }

      startOrResumeSimulation({
        tripKey,
        rideId,
        bookingId,
        roleContext,
        corridor: rideObj.corridor || "",
        origin: pickupRes.name,
        destination: dropoffRes.name,
        pickupCoords: pickupRes.coordinates,
        dropoffCoords: dropoffRes.coordinates,
        coords: routeData.coords,
        distanceKm: routeData.distanceKm,
        durationMins: routeData.durationMins,
        isManual: false,
        bookingMeta,
      });

      checkRiderPaymentDialogFromMyRides(data);
    } catch {
      // ignore background lifecycle errors
    } finally {
      syncPromise = null;
    }
  })();

  return syncPromise;
}

export function initGlobalTripSimulation() {
  if (globalInitDone) return;
  globalInitDone = true;

  // Resume persisted ticker immediately if a trip simulation was already running
  getSimulationState();

  window.addEventListener("varsitychaka:trip-started", () => {
    syncGlobalTripLifecycle();
  });
}
