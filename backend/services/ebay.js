const axios = require('axios');
const logger = require('../utils/logger');

const EBAY_API_BASE = 'https://api.ebay.com/buy/browse/v1';
const EBAY_APP_ID = process.env.EBAY_APP_ID;
const EBAY_CLIENT_SECRET = process.env.EBAY_CLIENT_SECRET;

let accessToken = null;
let tokenExpiry = null;

const CONDITION_MAP = {
  'deadstock': '1000',         // New
  'nwt': '1000',               // New with tags
  'like new': '1500',          // New other
  'excellent': '2000',         // Certified refurbished (closest)
  'good': '3000',              // Used
  'fair': '4000',              // Very good used
  'worn': '6000'               // For parts
};

const CLOTHING_CATEGORY_ID = '11450'; // Men's Clothing
const SHOES_CATEGORY_ID = '93427';    // Men's Shoes
const ACCESSORIES_CATEGORY_ID = '15724'; // Men's Accessories

async function getAccessToken() {
  if (accessToken && tokenExpiry && Date.now() < tokenExpiry) {
    return accessToken;
  }

  if (!EBAY_APP_ID || !EBAY_CLIENT_SECRET) {
    throw new Error('eBay API credentials not configured');
  }

  try {
    const credentials = Buffer.from(`${EBAY_APP_ID}:${EBAY_CLIENT_SECRET}`).toString('base64');
    const response = await axios.post(
      'https://api.ebay.com/identity/v1/oauth2/token',
      'grant_type=client_credentials&scope=https%3A%2F%2Fapi.ebay.com%2Foauth%2Fapi_scope',
      {
        headers: {
          'Authorization': `Basic ${credentials}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        timeout: 10000
      }
    );

    accessToken = response.data.access_token;
    tokenExpiry = Date.now() + (response.data.expires_in * 1000) - 60000;
    return accessToken;
  } catch (err) {
    logger.error('eBay token fetch failed', { error: err.message });
    throw new Error('eBay authentication failed');
  }
}

function buildEbayQuery(params) {
  const { q, brand, type, condition, priceMin, priceMax, size, sort, limit = 24 } = params;

  // Build search query
  let queryParts = [];
  if (q) queryParts.push(q);
  if (brand) queryParts.push(brand);
  if (type) queryParts.push(type);
  const query = queryParts.join(' ') || 'vintage menswear';

  const searchParams = new URLSearchParams();
  searchParams.append('q', query);
  searchParams.append('category_ids', CLOTHING_CATEGORY_ID);
  searchParams.append('limit', Math.min(limit, 50));

  // Sort
  const sortMap = {
    'newest': 'newlyListed',
    'price_asc': 'price',
    'price_desc': '-price',
    'relevance': 'bestMatch'
  };
  if (sort && sortMap[sort]) {
    searchParams.append('sort', sortMap[sort]);
  }

  // Filter string
  const filters = [];

  if (condition && CONDITION_MAP[condition.toLowerCase()]) {
    filters.push(`conditionIds:{${CONDITION_MAP[condition.toLowerCase()]}}`);
  }

  if (priceMin || priceMax) {
    const min = priceMin || '0';
    const max = priceMax || '10000';
    filters.push(`price:[${min}..${max}],priceCurrency:USD`);
  }

  if (filters.length > 0) {
    searchParams.append('filter', filters.join(','));
  }

  return searchParams.toString();
}

function normalizeEbayListing(item) {
  return {
    id: `ebay-${item.itemId}`,
    platform: 'ebay',
    title: item.title || '',
    brand: item.brand || null,
    price: item.price ? parseFloat(item.price.value) : null,
    currency: item.price ? item.price.currency : 'USD',
    condition: item.condition || null,
    conditionId: item.conditionId || null,
    size: extractSize(item.title, item.shortDescription),
    image: item.image ? item.image.imageUrl : (item.thumbnailImages?.[0]?.imageUrl || null),
    url: item.itemWebUrl || item.itemAffiliateWebUrl || null,
    seller: {
      username: item.seller?.username || null,
      feedbackScore: item.seller?.feedbackScore || null,
      feedbackPercentage: item.seller?.feedbackPercentage || null
    },
    location: item.itemLocation?.city || null,
    description: item.shortDescription || null,
    listedAt: item.itemCreationDate || null,
    watchers: item.watchCount || null
  };
}

function extractSize(title, description) {
  const text = `${title || ''} ${description || ''}`;

  // Waist/inseam pattern: 32x32, 32W x 34L
  const waistInseam = text.match(/\b(\d{2})[Ww]?\s*[xX×]\s*(\d{2})[Ll]?\b/);
  if (waistInseam) return { waist: parseInt(waistInseam[1]), inseam: parseInt(waistInseam[2]) };

  // Alpha size
  const alpha = text.match(/\b(XS|S|M|L|XL|XXL|XXXL|2XL|3XL)\b/i);
  if (alpha) return { alpha: alpha[1].toUpperCase() };

  // Numeric shirt size
  const numeric = text.match(/\bsize\s*(\d{2}(?:\.\d)?)\b/i);
  if (numeric) return { numeric: numeric[1] };

  return null;
}

async function search(params) {
  const startTime = Date.now();
  try {
    const token = await getAccessToken();
    const queryString = buildEbayQuery(params);

    const response = await axios.get(
      `${EBAY_API_BASE}/item_summary/search?${queryString}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-EBAY-C-MARKETPLACE-ID': 'EBAY_US',
          'Content-Type': 'application/json'
        },
        timeout: 12000
      }
    );

    const items = response.data.itemSummaries || [];
    const normalized = items.map(normalizeEbayListing);

    logger.info('eBay search completed', {
      query: params.q,
      results: normalized.length,
      ms: Date.now() - startTime
    });

    return { platform: 'ebay', listings: normalized, success: true };
  } catch (err) {
    logger.error('eBay search failed', { error: err.message, params });
    return {
      platform: 'ebay',
      listings: [],
      success: false,
      error: err.message
    };
  }
}

module.exports = { search };
