/**
 * Calculates the distance between two coordinates in kilometers using the Haversine formula.
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lon1 - Longitude of point 1
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lon2 - Longitude of point 2
 * @returns {number} Distance in kilometers
 */
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

/**
 * Calculates delivery fee based on distance.
 * Rules:
 * 0–2 KM = ₹20
 * 2–5 KM = ₹40
 * 5–8 KM = ₹60
 * 8–12 KM = ₹80
 * Above 12 KM = ₹100
 */
const calculateDeliveryFee = (distance) => {
  if (distance <= 2) return 20;
  if (distance <= 5) return 40;
  if (distance <= 8) return 60;
  if (distance <= 12) return 80;
  return 100;
};

module.exports = { calculateDistance, calculateDeliveryFee };
