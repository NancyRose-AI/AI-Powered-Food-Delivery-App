const RECOMMENDATION_URL = process.env.RECOMMENDATION_SERVICE_URL || 'http://localhost:8000';

const fetchJson = async (path, timeoutMs = 5000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${RECOMMENDATION_URL}${path}`, { signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
};

const getPersonalized = (userId, limit = 10) =>
  fetchJson(`/api/v1/recommendations/personalized/${userId}?limit=${limit}`);

const getTrending = (limit = 10) => fetchJson(`/api/v1/recommendations/trending?limit=${limit}`);

const getCollaborative = (userId, limit = 8) =>
  fetchJson(`/api/v1/recommendations/collaborative/${userId}?limit=${limit}`);

const getUserBehavior = (userId) => fetchJson(`/api/v1/analytics/behavior/${userId}`);

const getPlatformInsights = () => fetchJson('/api/v1/analytics/insights');

const isAvailable = async () => {
  try {
    const res = await fetch(`${RECOMMENDATION_URL}/health`, { signal: AbortSignal.timeout(2000) });
    return res.ok;
  } catch {
    return false;
  }
};

module.exports = {
  getPersonalized,
  getTrending,
  getCollaborative,
  getUserBehavior,
  getPlatformInsights,
  isAvailable
};
