const axios = require('axios');
const logger = require('../utils/logger');

const APIFY_TOKEN = process.env.APIFY_TOKEN;
const APIFY_DEPOP_ACTOR = process.env.APIFY_DEPOP_ACTOR || 'apify/depop-scraper';

function normalizeDepopListing(item) {
  const price = item.price || item.priceAmount || null;
  return {
    id: `depop-${item.id || item.slug || Math.random().toString(36).substr(2, 9)}`,
    platform: 'depop',
    title: item.description || item.title || '',
    brand: item.brand || null,
    price: price ? parseFloat(String(price).replace(/[^0-9.]/g, '')) : null,
    currency: 'USD',
    condition: normalizeDepopCondition(item.condition),
    size: item.size ? { alpha: item.size } : null,
    image: item.pictures?.[0] || item.image || item.thumbnail || null,
    url: item.url || (item.slug ? `https://www.depop.com/products/${item.slug}/` : null),
    seller: {
      username: item.seller?.username || item.sellerUsername || null,
      feedbackScore: null,
      feedbackPercentage: null
    },
    location: item.location || null,
    description: item.description || null,
    listedAt: item.published || null,
    likes: item.likesCount || null
  };
}

function normalizeDepopCondition(condition) {
  if (!condition) return null;
  const lower = condition.toLowerCase();
  if (lower.includes('new') && lower.includes('tag')) return 'NWT';
  if (lower.includes('new')) return 'New';
  if (lower.includes('excellent') || lower.includes('great')) return 'Excellent';
  if (lower.includes('good')) return 'Good';
  if (lower.includes('fair') || lower.includes('okay')) return 'Fair';
  if (lower.includes('worn') || lower.includes('play')) return 'Worn';
  return condition;
}

async function search(params) {
  const startTime = Date.now();

  if (!APIFY_TOKEN) {
    logger.warn('Apify token not configured, skipping Depop');
    return { platform: 'depop', listings: [], success: false, error: 'Apify not configured' };
  }

  try {
    const { q, brand, type, limit = 24 } = params;
    const searchQuery = [q, brand, type].filter(Boolean).join(' ') || 'vintage menswear';

    // Start Apify actor run
    const runResponse = await axios.post(
      `https://api.apify.com/v2/acts/${APIFY_DEPOP_ACTOR}/run-sync-get-dataset-items`,
      {
        searchQuery,
        maxItems: Math.min(limit, 48),
        country: 'US'
      },
      {
        params: { token: APIFY_TOKEN },
        timeout: 30000,
        headers: { 'Content-Type': 'application/json' }
      }
    );

    const items = Array.isArray(runResponse.data) ? runResponse.data : (runResponse.data?.items || []);
    const normalized = items.map(normalizeDepopListing);

    logger.info('Depop search completed', {
      query: searchQuery,
      results: normalized.length,
      ms: Date.now() - startTime
    });

    return { platform: 'depop', listings: normalized, success: true };
  } catch (err) {
    logger.error('Depop search failed', { error: err.message });
    return { platform: 'depop', listings: [], success: false, error: err.message };
  }
}

module.exports = { search };
