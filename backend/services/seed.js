// Seed data for testing without live API credentials
// Covers all platforms with realistic listings

const SEED_LISTINGS = [
  // eBay listings
  {
    id: 'ebay-seed-001',
    platform: 'ebay',
    title: 'Vintage Brooks Brothers Golden Fleece Tweed Blazer 42R Navy Herringbone',
    brand: 'Brooks Brothers',
    price: 145.00,
    currency: 'USD',
    condition: 'Good',
    size: { alpha: 'L', numeric: '42' },
    image: 'https://placehold.co/400x500/8B7355/FFFFFF?text=Brooks+Brothers+Blazer',
    url: 'https://www.ebay.com',
    seller: { username: 'vintage_ivy_league', feedbackScore: 2847, feedbackPercentage: '99.2' },
    location: 'New Haven, CT',
    description: 'Classic Brooks Brothers Golden Fleece tweed blazer in excellent vintage condition. 3/2 roll lapel.',
    listedAt: new Date(Date.now() - 86400000).toISOString(),
    watchers: 12
  },
  {
    id: 'ebay-seed-002',
    platform: 'ebay',
    title: 'Iron Heart 634s-142OD 21oz Selvedge Denim W30 L34 - Raw Unwashed',
    brand: 'Iron Heart',
    price: 380.00,
    currency: 'USD',
    condition: 'Like New',
    size: { waist: 30, inseam: 34 },
    image: 'https://placehold.co/400x500/1a1a2e/FFFFFF?text=Iron+Heart+Denim',
    url: 'https://www.ebay.com',
    seller: { username: 'raw_denim_collector', feedbackScore: 891, feedbackPercentage: '100' },
    location: 'Portland, OR',
    description: '21oz raw selvedge denim from Iron Heart. Worn twice, essentially new. Incredible construction.',
    listedAt: new Date(Date.now() - 43200000).toISOString(),
    watchers: 34
  },
  {
    id: 'ebay-seed-003',
    platform: 'ebay',
    title: 'L.L. Bean Chamois Shirt Long Sleeve Plaid Large - Vintage Made in USA',
    brand: 'L.L. Bean',
    price: 48.00,
    currency: 'USD',
    condition: 'Excellent',
    size: { alpha: 'L' },
    image: 'https://placehold.co/400x500/8B4513/FFFFFF?text=LL+Bean+Chamois',
    url: 'https://www.ebay.com',
    seller: { username: 'maine_vintage', feedbackScore: 445, feedbackPercentage: '98.7' },
    location: 'Freeport, ME',
    description: 'Vintage L.L. Bean chamois cloth shirt, Made in USA tag. Classic plaid in red/green.',
    listedAt: new Date(Date.now() - 172800000).toISOString(),
    watchers: 8
  },
  {
    id: 'ebay-seed-004',
    platform: 'ebay',
    title: 'Filson Mackinaw Wool Cruiser Jacket 38 Tan/Green - Made in USA',
    brand: 'Filson',
    price: 225.00,
    currency: 'USD',
    condition: 'Good',
    size: { numeric: '38' },
    image: 'https://placehold.co/400x500/556B2F/FFFFFF?text=Filson+Cruiser',
    url: 'https://www.ebay.com',
    seller: { username: 'pacific_nw_goods', feedbackScore: 1203, feedbackPercentage: '99.8' },
    location: 'Seattle, WA',
    description: 'Classic Filson Mackinaw Cruiser in excellent used condition. Heavy wool construction.',
    listedAt: new Date(Date.now() - 259200000).toISOString(),
    watchers: 21
  },
  {
    id: 'ebay-seed-005',
    platform: 'ebay',
    title: 'Red Wing 875 Moc Toe Boots Size 10.5 D - Made in USA Vibram Sole',
    brand: 'Red Wing',
    price: 195.00,
    currency: 'USD',
    condition: 'Good',
    size: { numeric: '10.5' },
    image: 'https://placehold.co/400x500/8B4513/FFFFFF?text=Red+Wing+875',
    url: 'https://www.ebay.com',
    seller: { username: 'heritage_boots', feedbackScore: 678, feedbackPercentage: '99.5' },
    location: 'Red Wing, MN',
    description: 'Classic Red Wing 875 moc toe in Oro-iginal leather. Great patina, resoled with Vibram.',
    listedAt: new Date(Date.now() - 345600000).toISOString(),
    watchers: 29
  },
  {
    id: 'ebay-seed-006',
    platform: 'ebay',
    title: 'Polo Ralph Lauren RRL Heavy Twill Work Shirt XL Navy Vintage Wash',
    brand: 'Ralph Lauren',
    price: 89.00,
    currency: 'USD',
    condition: 'Excellent',
    size: { alpha: 'XL' },
    image: 'https://placehold.co/400x500/003087/FFFFFF?text=RRL+Work+Shirt',
    url: 'https://www.ebay.com',
    seller: { username: 'rrl_collector', feedbackScore: 2109, feedbackPercentage: '99.1' },
    location: 'New York, NY',
    description: 'Ralph Lauren RRL heavy cotton twill work shirt. Beautiful vintage wash finish.',
    listedAt: new Date(Date.now() - 21600000).toISOString(),
    watchers: 17
  },
  // Depop listings
  {
    id: 'depop-seed-001',
    platform: 'depop',
    title: 'Vintage Barbour Bedale Wax Jacket C38 Navy - Classic Fit',
    brand: 'Barbour',
    price: 165.00,
    currency: 'USD',
    condition: 'Good',
    size: { alpha: 'M', numeric: 'C38' },
    image: 'https://placehold.co/400x500/003366/FFFFFF?text=Barbour+Bedale',
    url: 'https://www.depop.com',
    seller: { username: 'brit_heritage', feedbackScore: null, feedbackPercentage: null },
    location: 'Brooklyn, NY',
    description: 'Barbour Bedale wax jacket in navy. Classic wax cotton with tartan lining.',
    listedAt: new Date(Date.now() - 86400000).toISOString(),
    likes: 45
  },
  {
    id: 'depop-seed-002',
    platform: 'depop',
    title: 'Engineered Garments Bedford Jacket M Olive Ripstop - FW22',
    brand: 'Engineered Garments',
    price: 245.00,
    currency: 'USD',
    condition: 'Excellent',
    size: { alpha: 'M' },
    image: 'https://placehold.co/400x500/556B2F/FFFFFF?text=EG+Bedford',
    url: 'https://www.depop.com',
    seller: { username: 'nepenthes_fan', feedbackScore: null, feedbackPercentage: null },
    location: 'Los Angeles, CA',
    description: 'Engineered Garments Bedford jacket in olive ripstop. Perfect condition, worn once.',
    listedAt: new Date(Date.now() - 129600000).toISOString(),
    likes: 67
  },
  {
    id: 'depop-seed-003',
    platform: 'depop',
    title: 'Kapital 5G Sashiko Boro Ring Indigo Hoodie S - Japan Made',
    brand: 'Kapital',
    price: 320.00,
    currency: 'USD',
    condition: 'Good',
    size: { alpha: 'S' },
    image: 'https://placehold.co/400x500/1a237e/FFFFFF?text=Kapital+Sashiko',
    url: 'https://www.depop.com',
    seller: { username: 'japanese_workwear', feedbackScore: null, feedbackPercentage: null },
    location: 'San Francisco, CA',
    description: 'Kapital Ring Of Fortune sashiko indigo hoodie. Beautiful boro-style patchwork.',
    listedAt: new Date(Date.now() - 43200000).toISOString(),
    likes: 89
  },
  // Poshmark listings
  {
    id: 'poshmark-seed-001',
    platform: 'poshmark',
    title: 'J. Press Sack Suit 42R Gray Herringbone - Original 3/2 Roll Vintage',
    brand: 'J. Press',
    price: 195.00,
    currency: 'USD',
    condition: 'Good',
    size: { alpha: 'XL', numeric: '42' },
    image: 'https://placehold.co/400x500/808080/FFFFFF?text=J+Press+Suit',
    url: 'https://poshmark.com',
    seller: { username: 'new_haven_ivy', feedbackScore: 234, feedbackPercentage: null },
    location: null,
    description: 'J. Press sack suit in gray herringbone. Classic natural shoulder construction.',
    listedAt: new Date(Date.now() - 216000000).toISOString(),
    likes: 23
  },
  {
    id: 'poshmark-seed-002',
    platform: 'poshmark',
    title: 'Levi\'s Vintage Clothing LVC 501xx 1947 Raw Denim 32x34 Cone Mills',
    brand: "Levi's Vintage Clothing",
    price: 185.00,
    currency: 'USD',
    condition: 'Like New',
    size: { waist: 32, inseam: 34 },
    image: 'https://placehold.co/400x500/3F51B5/FFFFFF?text=LVC+501xx',
    url: 'https://poshmark.com',
    seller: { username: 'raw_denim_usa', feedbackScore: 445, feedbackPercentage: null },
    location: null,
    description: 'Levi\'s Vintage Clothing 1947 501xx in raw Cone Mills selvedge. Worn twice.',
    listedAt: new Date(Date.now() - 302400000).toISOString(),
    likes: 56
  },
  // Etsy listings
  {
    id: 'etsy-seed-001',
    platform: 'etsy',
    title: 'Vintage Pendleton Board Shirt L Red/Black Plaid 100% Wool - 1970s',
    brand: 'Pendleton',
    price: 68.00,
    currency: 'USD',
    condition: 'Good',
    size: { alpha: 'L' },
    image: 'https://placehold.co/400x500/8B0000/FFFFFF?text=Pendleton+Wool',
    url: 'https://www.etsy.com',
    seller: { username: 'pacific_vintage_shop', feedbackScore: 1847, feedbackPercentage: null },
    location: 'Portland, OR',
    description: 'Authentic 1970s Pendleton board shirt in classic red/black plaid. 100% wool.',
    listedAt: new Date(Date.now() - 388800000).toISOString(),
    likes: 34
  },
  {
    id: 'etsy-seed-002',
    platform: 'etsy',
    title: 'Vintage Alden 990 Tasman Long Wing Blucher 10.5D Rare - 1980s USA',
    brand: 'Alden',
    price: 485.00,
    currency: 'USD',
    condition: 'Good',
    size: { numeric: '10.5' },
    image: 'https://placehold.co/400x500/8B4513/FFFFFF?text=Alden+990',
    url: 'https://www.etsy.com',
    seller: { username: 'boston_vintage', feedbackScore: 892, feedbackPercentage: null },
    location: 'Boston, MA',
    description: 'Rare Alden 990 Tasman longwing in tan suede. New England last, 1980s production.',
    listedAt: new Date(Date.now() - 475200000).toISOString(),
    likes: 12
  },
  // Mercari listings
  {
    id: 'mercari-seed-001',
    platform: 'mercari',
    title: 'BEAMS PLUS Stripe Oxford BD Shirt M - Japanese Brand Ivy Style',
    brand: 'BEAMS PLUS',
    price: 78.00,
    currency: 'USD',
    condition: 'Excellent',
    size: { alpha: 'M' },
    image: 'https://placehold.co/400x500/F5F5DC/333333?text=BEAMS+PLUS+Oxford',
    url: 'https://www.mercari.com',
    seller: { username: 'beams_collector', feedbackScore: 127, feedbackPercentage: null },
    location: null,
    description: 'BEAMS PLUS striped oxford button-down shirt. Classic Japanese take on Ivy style.',
    listedAt: new Date(Date.now() - 561600000).toISOString(),
    likes: 19
  },
  {
    id: 'mercari-seed-002',
    platform: 'mercari',
    title: 'Real McCoys Type A-2 Horsehide Flight Jacket 40 - Made in Japan',
    brand: "The Real McCoy's",
    price: 890.00,
    currency: 'USD',
    condition: 'Good',
    size: { numeric: '40' },
    image: 'https://placehold.co/400x500/4A4A4A/FFFFFF?text=Real+McCoys+A2',
    url: 'https://www.mercari.com',
    seller: { username: 'mij_repro_fan', feedbackScore: 89, feedbackPercentage: null },
    location: null,
    description: "Real McCoy's Type A-2 horsehide leather flight jacket. Beautiful patina, authentic reproduction.",
    listedAt: new Date(Date.now() - 648000000).toISOString(),
    likes: 41
  }
];

function getSeedListings(params = {}) {
  const { q, brand, type, condition, platform, priceMin, priceMax, sort, limit = 24, showAll } = params;

  let listings = [...SEED_LISTINGS];

  // Platform filter
  if (platform) {
    const platforms = platform.split(',').map(p => p.trim().toLowerCase());
    listings = listings.filter(l => platforms.includes(l.platform));
  }

  // Keyword search
  if (q) {
    const qLower = q.toLowerCase();
    listings = listings.filter(l =>
      l.title.toLowerCase().includes(qLower) ||
      (l.brand && l.brand.toLowerCase().includes(qLower)) ||
      (l.description && l.description.toLowerCase().includes(qLower))
    );
  }

  // Brand filter
  if (brand) {
    const brandLower = brand.toLowerCase();
    listings = listings.filter(l =>
      l.title.toLowerCase().includes(brandLower) ||
      (l.brand && l.brand.toLowerCase().includes(brandLower))
    );
  }

  // Type filter
  if (type) {
    const typeLower = type.toLowerCase();
    const typeKeywords = {
      denim: ['denim', 'jeans', 'selvedge'],
      shirting: ['shirt', 'oxford', 'broadcloth', 'chambray'],
      knits: ['sweater', 'knit', 'wool', 'cashmere'],
      outerwear: ['jacket', 'coat', 'parka', 'anorak'],
      blazers: ['blazer', 'sport coat', 'suit'],
      footwear: ['boot', 'shoe', 'loafer', 'sneaker'],
      accessories: ['belt', 'tie', 'cap', 'wallet']
    };
    const keywords = typeKeywords[typeLower] || [typeLower];
    listings = listings.filter(l =>
      keywords.some(kw => l.title.toLowerCase().includes(kw))
    );
  }

  // Condition filter
  if (condition) {
    const condLower = condition.toLowerCase();
    listings = listings.filter(l =>
      l.condition && l.condition.toLowerCase().includes(condLower)
    );
  }

  // Price filter
  if (priceMin) {
    listings = listings.filter(l => l.price && l.price >= parseFloat(priceMin));
  }
  if (priceMax) {
    listings = listings.filter(l => l.price && l.price <= parseFloat(priceMax));
  }

  // Sort
  if (sort === 'price_asc') {
    listings.sort((a, b) => (a.price || 0) - (b.price || 0));
  } else if (sort === 'price_desc') {
    listings.sort((a, b) => (b.price || 0) - (a.price || 0));
  } else if (sort === 'newest') {
    listings.sort((a, b) => new Date(b.listedAt || 0) - new Date(a.listedAt || 0));
  }

  return listings.slice(0, limit);
}

module.exports = { getSeedListings, SEED_LISTINGS };
