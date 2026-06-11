const axios = require('axios');
const logger = require('../utils/logger');

const APIFY_TOKEN = process.env.APIFY_TOKEN;
const APIFY_POSHMARK_ACTOR = process.env.APIFY_POSHMARK_ACTOR || 'apify/poshmark-scraper';

function normalizePoshmarkListing(item) {
  const price = item.price || item.listingPrice || null;
  return {
    id: `poshmark-${item.id || item.listingId || Math.random().toString(36).substr(2, 9)}`,
    platform: 'poshmark',
    title: item.title || item.description || '',
    brand: item.brand || null,
    price: price ? parseFloat(String(price).replace(/[^0-9.]/g, '')) : null,
    currency: 'USD',
    condition: normalizePoshmarkCondition(item.condition),
    size: item.size ? { alpha: item.size } : null,
    image: item.coverShot?.url || item.image || item.thumbnail || null,
    url: item.url || (item.id ? `https://poshmark.com/listing/${item.id}` : null),
    seller: {
      username: item.seller?.username || item.sellerHandle || null,
      feedbackScore: null,
      feedbackPercentage: null
    },
    location: null,
    description: item.description || null,
    listedAt: item.publishedAt || item.createdAt || null,
    likes: item.likesCount || item.aggregates?.loves || null
  };
}

function normalizePoshmarkCondition(condition) {
  if (!condition) return null;
  const lower = condition.toLowerCase();
  if (lower.includes('nwt') || (lower.includes('new') && lower.includes('tag'))) return 'NWT';
  if (lower.includes('nwot') || lower.includes('new without')) return 'New';
  if (lower.includes('like new') || lower.includes('excellent')) return 'Excellent';
  if (lower.includes('good')) return 'Good';
  if (lower.includes('fair')) return 'Fair';
  return condition;
}

async function search(params) {
  const startTime = Date.now();

  if (!APIFY_TOKEN) {
    logger.warn('Apify token not configured, skipping Poshmark');
    return { platform: 'poshmark', listings: [], success: false, error: 'Apify not configured' };
  }

  try {
    const { q, brand, type, limit = 24 } = params;
    const searchQuery = [q, brand, type].filter(Boolean).join(' ') || 'vintage menswear';

    const runResponse = await axios.post(
      `https://api.apify.com/v2/acts/${APIFY_POSHMARK_ACTOR}/run-sync-get-dataset-items`,
      {
        searchQuery,
        maxItems: Math.min(limit, 48),
        department: 'Men'
      },
      {
        params: { token: APIFY_TOKEN },
        timeout: 30000,
        headers: { 'Content-Type': 'application/json' }
      }
    );

    const items = Array.isArray(runResponse.data) ? runResponse.data : (runResponse.data?.items || []);
    const normalized = items.map(normalizePoshmarkListing);

    logger.info('Poshmark search completed', {
      query: searchQuery,
      results: normalized.length,
      ms: Date.now() - startTime
    });

    return { platform: 'poshmark', listings: normalized, success: true };
  } catch (err) {
    logger.error('Poshmark search failed', { error: err.message });
    return { platform: 'poshmark', listings: [], success: false, error: err.message };
  }
}

module.exports = { search };
