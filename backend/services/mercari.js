const axios = require('axios');
const logger = require('../utils/logger');

const APIFY_TOKEN = process.env.APIFY_TOKEN;
const APIFY_MERCARI_ACTOR = process.env.APIFY_MERCARI_ACTOR || 'apify/mercari-scraper';

function normalizeMercariListing(item) {
  return {
    id: `mercari-${item.id || Math.random().toString(36).substr(2, 9)}`,
    platform: 'mercari',
    title: item.name || item.title || '',
    brand: item.brand?.name || item.brand || null,
    price: item.price ? parseFloat(item.price) : null,
    currency: 'USD',
    condition: normalizeMercariCondition(item.condition || item.itemCondition),
    size: item.itemSize ? { alpha: item.itemSize } : null,
    image: item.thumbnails?.[0] || item.photo?.thumbnail || item.image || null,
    url: item.productUrl || (item.id ? `https://www.mercari.com/us/item/${item.id}/` : null),
    seller: {
      username: item.seller?.name || null,
      feedbackScore: item.seller?.numSellRatings || null,
      feedbackPercentage: null
    },
    location: null,
    description: item.description ? item.description.substring(0, 300) : null,
    listedAt: item.created || null,
    likes: item.likeCount || null
  };
}

function normalizeMercariCondition(condition) {
  if (!condition) return null;
  const lower = String(condition).toLowerCase();
  if (lower.includes('new') && lower.includes('tag')) return 'NWT';
  if (lower.includes('new') || lower === '1') return 'New';
  if (lower.includes('like new') || lower === '2') return 'Like New';
  if (lower.includes('good') || lower === '3') return 'Good';
  if (lower.includes('fair') || lower === '4') return 'Fair';
  if (lower.includes('poor') || lower === '5') return 'Worn';
  return condition;
}

async function search(params) {
  const startTime = Date.now();

  if (!APIFY_TOKEN) {
    logger.warn('Apify token not configured, skipping Mercari');
    return { platform: 'mercari', listings: [], success: false, error: 'Apify not configured' };
  }

  try {
    const { q, brand, type, limit = 24 } = params;
    const searchQuery = [q, brand, type].filter(Boolean).join(' ') || 'vintage menswear';

    const runResponse = await axios.post(
      `https://api.apify.com/v2/acts/${APIFY_MERCARI_ACTOR}/run-sync-get-dataset-items`,
      {
        searchQuery,
        maxItems: Math.min(limit, 48),
        category: 'mens'
      },
      {
        params: { token: APIFY_TOKEN },
        timeout: 30000,
        headers: { 'Content-Type': 'application/json' }
      }
    );

    const items = Array.isArray(runResponse.data) ? runResponse.data : (runResponse.data?.items || []);
    const normalized = items.map(normalizeMercariListing);

    logger.info('Mercari search completed', {
      query: searchQuery,
      results: normalized.length,
      ms: Date.now() - startTime
    });

    return { platform: 'mercari', listings: normalized, success: true };
  } catch (err) {
    logger.error('Mercari search failed', { error: err.message });
    return { platform: 'mercari', listings: [], success: false, error: err.message };
  }
}

module.exports = { search };
