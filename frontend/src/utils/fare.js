/**
 * Shared campus fare calculation utilities.
 * Formula: ৳8/km road distance, fixed at ৳50 minimum when distance * 8 < ৳50.
 */

export const BASE_FARE_BDT = 50;
export const PER_KM_RATE_BDT = 8;

export function calculateDistanceFareBreakdown(distanceKm, etaMinutes = null) {
  const cleanKm = Math.max(0, Number(distanceKm) || 0);
  const rawContribution = Math.round(cleanKm * PER_KM_RATE_BDT);
  const suggestedFare = Math.max(BASE_FARE_BDT, rawContribution);

  const platformFee = Number((suggestedFare * 0.05).toFixed(2));
  const riderEarnings = Number((suggestedFare - platformFee).toFixed(2));
  const commercialAlt = Math.max(60, Math.round(cleanKm * 15));
  const studentSavings = Math.max(0, commercialAlt - suggestedFare);
  const estimatedEta =
    etaMinutes != null && Number.isFinite(Number(etaMinutes))
      ? Math.max(1, Math.round(Number(etaMinutes)))
      : Math.max(5, Math.round(cleanKm * 3.2));

  return {
    distanceKm: Number(cleanKm.toFixed(1)),
    suggestedFare,
    platformFee,
    riderEarnings,
    commercialAlt,
    studentSavings,
    etaMinutes: estimatedEta,
  };
}

/**
 * Fallback road distance estimation (Haversine * 1.3 urban road factor)
 * if routing API is temporarily unreachable.
 */
export function computeRoadHaversineKm(coordA, coordB) {
  if (!Array.isArray(coordA) || !Array.isArray(coordB) || coordA.length < 2 || coordB.length < 2) {
    return null;
  }
  const toRad = (deg) => (deg * Math.PI) / 180;
  const [lng1, lat1] = coordA;
  const [lng2, lat2] = coordB;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.max(0.5, Number((R * c * 1.3).toFixed(1)));
}
