const express = require('express');
const router = express.Router();
const ebay = require('../services/ebay');
const depop = require('../services/depop');
const poshmark = require('../services/poshmark');
const etsy = require('../services/etsy');
const mercari = require('../services/mercari');
const { getSeedListings } = require('../services/seed');
const { filterListings, resolveUserBrand, getBrandSuggestions, whitelist } = require('../utils/brandFilter');
const cache = require('../utils/cache');
const logger = require('../utils/logger');

const PLATFORM_MAP = {
  ebay: ebay.search,
  depop: depop.search,
  poshmark: poshmark.search,
  etsy: etsy.search,
  mercari: mercari.search
};

const ALL_PLATFORMS = Object.keys(PLATFORM_MAP);

function deduplicateListings(listings) {
  const seen = new Set();
  return listings.filter(listing => {
    // Deduplicate by normalized title+price
    const key = `${listing.title.toLowerCase().replace(/\s+/g, ' ').trim()}-${listing.price}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function sortListings(listings, sort) {
  const sorted = [...listings];
  switch (sort) {
    case 'price_asc':
      return sorted.sort((a, b) => (a.price || Infinity) - (b.price || Infinity));
    case 'price_desc':
      return sorted.sort((a, b) => (b.price || 0) - (a.price || 0));
    case 'newest':
      return sorted.sort((a, b) => new Date(b.listedAt || 0) - new Date(a.listedAt || 0));
    case 'condition':
      const condOrder = ['Deadstock', 'NWT', 'New', 'Like New', 'Excellent', 'Good', 'Fair', 'Worn'];
      return sorted.sort((a, b) => {
        const ai = condOrder.findIndex(c => (a.condition || '').includes(c));
        const bi = condOrder.findIndex(c => (b.condition || '').includes(c));
        return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
      });
    case 'most_liked':
      return sorted.sort((a, b) => (b.likes || b.watchers || 0) - (a.likes || a.watchers || 0));
    default: // relevance — preserve API order
      return sorted;
  }
}

// Main search endpoint
router.get('/', async (req, res) => {
  const startTime = Date.now();
  const {
    q = '',
    brand = '',
    condition = '',
    type = '',
    platform = '',
    sort = 'newest',
    limit = '24',
    priceMin = '',
    priceMax = '',
    size = '',
    showAll = 'false',
    seed = 'false'
  } = req.query;

  const limitNum = Math.min(parseInt(limit, 10) || 24, 100);
  const showAllBrands = showAll === 'true';
  const useSeed = seed === 'true' || process.env.USE_SEED_DATA === 'true';

  // Determine which platforms to search
  const requestedPlatforms = platform
    ? platform.split(',').map(p => p.trim().toLowerCase()).filter(p => ALL_PLATFORMS.includes(p))
    : ALL_PLATFORMS;

  const params = { q, brand, condition, type, priceMin, priceMax, size, sort, limit: limitNum };

  // Check cache
  const cacheKey = cache.getCacheKey(q, { brand, condition, type, platform, sort, priceMin, priceMax, size });
  const cached = cache.get(cacheKey);
  if (cached && !useSeed) {
    logger.info('Cache hit', { q, ms: 0 });
    return res.json({ ...cached, cached: true });
  }

  // Seed mode: use static data
  if (useSeed) {
    const seedListings = getSeedListings({ ...params, platform, showAll: showAllBrands });
    const filtered = filterListings(seedListings, {
      showAll: showAllBrands,
      userBrand: brand || null
    });
    return res.json({
      results: filtered,
      total: filtered.length,
      platforms: { ebay: { success: true }, depop: { success: true }, poshmark: { success: true }, etsy: { success: true }, mercari: { success: true } },
      seed: true,
      ms: Date.now() - startTime
    });
  }

  // Resolve user brand query for smarter searching
  const resolvedBrand = brand ? (resolveUserBrand(brand) || brand) : '';
  const searchParams = { ...params, brand: resolvedBrand };

  // Fan out to all requested platforms simultaneously
  const platformPromises = requestedPlatforms.map(p =>
    PLATFORM_MAP[p](searchParams).catch(err => ({
      platform: p,
      listings: [],
      success: false,
      error: err.message
    }))
  );

  const results = await Promise.allSettled(platformPromises);
  const platformResults = {};
  let allListings = [];

  results.forEach(result => {
    const data = result.status === 'fulfilled' ? result.value : { platform: 'unknown', listings: [], success: false };
    platformResults[data.platform] = { success: data.success, error: data.error || null, count: data.listings.length };
    allListings = allListings.concat(data.listings || []);
  });

  // Apply brand whitelist filtering
  const filtered = filterListings(allListings, {
    showAll: showAllBrands,
    userBrand: brand || null
  });

  // Deduplicate and sort
  const deduped = deduplicateListings(filtered);
  const sorted = sortListings(deduped, sort);
  const paginated = sorted.slice(0, limitNum);

  const response = {
    results: paginated,
    total: deduped.length,
    platforms: platformResults,
    cached: false,
    ms: Date.now() - startTime
  };

  // Cache successful response
  if (paginated.length > 0) {
    cache.set(cacheKey, response);
  }

  logger.info('Search completed', {
    q, brand, platforms: requestedPlatforms,
    total: deduped.length,
    returned: paginated.length,
    ms: response.ms
  });

  res.json(response);
});

// Brand suggestions endpoint
router.get('/brands', (req, res) => {
  const { q = '' } = req.query;
  if (!q || q.length < 2) {
    return res.json({ suggestions: whitelist.map(b => ({ canonical: b.canonical, category: b.category })) });
  }
  const suggestions = getBrandSuggestions(q);
  res.json({ suggestions });
});

// Platform health status
router.get('/status', (req, res) => {
  res.json({
    platforms: {
      ebay: { configured: !!(process.env.EBAY_APP_ID && process.env.EBAY_CLIENT_SECRET) },
      depop: { configured: !!process.env.APIFY_TOKEN },
      poshmark: { configured: !!process.env.APIFY_TOKEN },
      etsy: { configured: !!process.env.ETSY_API_KEY },
      mercari: { configured: !!process.env.APIFY_TOKEN }
    },
    cache: cache.getStats(),
    seedMode: process.env.USE_SEED_DATA === 'true'
  });
});

module.exports = router;
