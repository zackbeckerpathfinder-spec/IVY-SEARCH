const Fuse = require('fuse.js');
const brandsData = require('../data/brands.json');

const whitelist = brandsData.whitelist;
const excludeKeywords = brandsData.excludeKeywords;

// Build flat alias lookup for fast matching
const aliasMap = new Map();
whitelist.forEach(brand => {
  brand.aliases.forEach(alias => {
    aliasMap.set(alias.toLowerCase(), brand.canonical);
  });
  aliasMap.set(brand.canonical.toLowerCase(), brand.canonical);
});

// Fuse.js for fuzzy brand matching on user queries
const fuseOptions = {
  keys: ['canonical', 'aliases'],
  threshold: 0.35,
  includeScore: true
};
const fuse = new Fuse(whitelist, fuseOptions);

function resolveUserBrand(input) {
  if (!input || !input.trim()) return null;
  const lower = input.toLowerCase().trim();

  // Exact alias match first
  if (aliasMap.has(lower)) {
    return aliasMap.get(lower);
  }

  // Fuzzy search
  const results = fuse.search(lower);
  if (results.length > 0 && results[0].score < 0.4) {
    return results[0].item.canonical;
  }

  return null;
}

function extractBrandFromText(text) {
  if (!text) return null;
  const lower = text.toLowerCase();

  // Check exclude keywords first
  for (const kw of excludeKeywords) {
    if (lower.includes(kw)) return null;
  }

  // Try to match known aliases in the text
  for (const [alias, canonical] of aliasMap.entries()) {
    // Word boundary check
    const regex = new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (regex.test(lower)) {
      return canonical;
    }
  }

  return null;
}

function isWhitelistedBrand(text, showAll = false) {
  if (showAll) return true;
  const brand = extractBrandFromText(text);
  return brand !== null;
}

function isExcluded(text) {
  if (!text) return false;
  const lower = text.toLowerCase();
  return excludeKeywords.some(kw => lower.includes(kw));
}

function filterListings(listings, options = {}) {
  const { showAll = false, userBrand = null } = options;

  return listings.filter(listing => {
    // Never show explicitly excluded brands
    if (isExcluded(`${listing.title} ${listing.brand || ''}`)) return false;
    if (showAll) return true;

    // If user specified a brand, filter to that canonical brand
    if (userBrand) {
      const canonical = resolveUserBrand(userBrand);
      const listingBrand = extractBrandFromText(`${listing.title} ${listing.brand || ''} ${listing.description || ''}`);
      return listingBrand === canonical;
    }

    // Otherwise require listing to be from a whitelisted brand
    return isWhitelistedBrand(`${listing.title} ${listing.brand || ''} ${listing.description || ''}`);
  });
}

function getBrandSuggestions(query) {
  if (!query || query.length < 2) return [];
  const results = fuse.search(query);
  return results.slice(0, 6).map(r => ({
    canonical: r.item.canonical,
    category: r.item.category,
    score: r.score
  }));
}

module.exports = {
  resolveUserBrand,
  extractBrandFromText,
  isWhitelistedBrand,
  filterListings,
  getBrandSuggestions,
  whitelist
};
