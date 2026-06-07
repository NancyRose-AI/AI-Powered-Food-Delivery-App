const https = require('https');

/**
 * Haversine distance between two {lat,lng} points, returns km.
 */
const haversineKm = (a, b) => {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      sinLng * sinLng;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};

/**
 * Geocode an address string to { lat, lng } using Google Maps Geocoding API.
 * Returns null if it fails (caller should use fallback coordinates).
 */
const geocodeAddress = (address) => {
  return new Promise((resolve) => {
    const key = process.env.GOOGLE_MAPS_API_KEY;
    if (!key || !address) return resolve(null);

    const encoded = encodeURIComponent(address);
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encoded}&key=${key}`;

    https
      .get(url, (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            const json = JSON.parse(data);
            if (json.status === 'OK' && json.results?.[0]) {
              const { lat, lng } = json.results[0].geometry.location;
              console.log(`[Geocode] "${address}" → (${lat}, ${lng})`);
              resolve({ lat, lng });
            } else {
              console.warn(`[Geocode] status=${json.status} for "${address}"`);
              resolve(null);
            }
          } catch {
            resolve(null);
          }
        });
      })
      .on('error', (err) => {
        console.error('[Geocode] request error:', err.message);
        resolve(null);
      });
  });
};

module.exports = { geocodeAddress, haversineKm };
