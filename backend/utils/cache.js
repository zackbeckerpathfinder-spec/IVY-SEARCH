const NodeCache = require('node-cache');

const cache = new NodeCache({
  stdTTL: 600, // 10 minutes
  checkperiod: 120,
  useClones: false
});

function getCacheKey(query, filters) {
  const normalized = {
    q: (query || '').toLowerCase().trim(),
    brand: (filters.brand || '').toLowerCase().trim(),
    condition: (filters.condition || '').toLowerCase(),
    type: (filters.type || '').toLowerCase(),
    platform: (filters.platform || '').toLowerCase(),
    sort: filters.sort || 'newest',
    priceMin: filters.priceMin || '',
    priceMax: filters.priceMax || '',
    size: (filters.size || '').toLowerCase()
  };
  return JSON.stringify(normalized);
}

function get(key) {
  return cache.get(key);
}

function set(key, value, ttl) {
  return cache.set(key, value, ttl || 600);
}

function del(key) {
  return cache.del(key);
}

function getStats() {
  return cache.getStats();
}

module.exports = { getCacheKey, get, set, del, getStats };
