const axios = require('axios');
const logger = require('../utils/logger');

const ETSY_API_KEY = process.env.ETSY_API_KEY;
const ETSY_API_BASE = 'https://openapi.etsy.com/v3/application';

function normalizeEtsyListing(item) {
  const price = item.price?.amount ? item.price.amount / item.price.divisor : null;
  const mainImage = item.images?.[0];

  return {
    id: `etsy-${item.listing_id}`,
    platform: 'etsy',
    title: item.title || '',
    brand: extractBrandFromEtsy(item),
    price: price ? parseFloat(price.toFixed(2)) : null,
    currency: item.price?.currency_code || 'USD',
    condition: 'Used', // Etsy vintage is typically used
    size: null,
    image: mainImage?.url_570xN || mainImage?.url_fullxfull || null,
    url: item.url || `https://www.etsy.com/listing/${item.listing_id}`,
    seller: {
      username: item.shop?.shop_name || null,
      feedbackScore: item.shop?.transaction_sold_count || null,
      feedbackPercentage: null
    },
    location: item.shop?.location || null,
    description: item.description ? item.description.substring(0, 300) : null,
    listedAt: item.creation_timestamp ? new Date(item.creation_timestamp * 1000).toISOString() : null,
    likes: item.num_favorers || null
  };
}

function extractBrandFromEtsy(item) {
  const text = `${item.title} ${item.description || ''}`.toLowerCase();
  const brandRegex = /\b(ralph lauren|polo|brooks brothers|iron heart|filson|barbour|pendleton|ll bean|l\.l\. bean)\b/i;
  const match = text.match(brandRegex);
  return match ? match[0] : null;
}

async function search(params) {
  const startTime = Date.now();

  if (!ETSY_API_KEY) {
    logger.warn('Etsy API key not configured, skipping Etsy');
    return { platform: 'etsy', listings: [], success: false, error: 'Etsy API not configured' };
  }

  try {
    const { q, brand, type, priceMin, priceMax, sort, limit = 24 } = params;
    const keywords = [q, brand, type, 'vintage'].filter(Boolean).join(' ');

    const sortMap = {
      'newest': 'created',
      'price_asc': 'price',
      'price_desc': 'price',
      'relevance': 'score'
    };

    const searchParams = {
      keywords,
      limit: Math.min(limit, 50),
      sort_on: sortMap[sort] || 'score',
      sort_order: sort === 'price_asc' ? 'ascending' : 'descending',
      taxonomy_id: 1922, // Men's clothing
      min_price: priceMin || undefined,
      max_price: priceMax || undefined
    };

    const response = await axios.get(`${ETSY_API_BASE}/listings/active`, {
      params: searchParams,
      headers: {
        'x-api-key': ETSY_API_KEY,
        'Accept': 'application/json'
      },
      timeout: 12000
    });

    const items = response.data.results || [];
    const normalized = items.map(normalizeEtsyListing);

    logger.info('Etsy search completed', {
      query: keywords,
      results: normalized.length,
      ms: Date.now() - startTime
    });

    return { platform: 'etsy', listings: normalized, success: true };
  } catch (err) {
    logger.error('Etsy search failed', { error: err.message });
    return { platform: 'etsy', listings: [], success: false, error: err.message };
  }
}

module.exports = { search };
