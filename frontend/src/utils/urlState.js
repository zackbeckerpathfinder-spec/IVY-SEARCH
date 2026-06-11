// Encode/decode full search state to/from URL params
// Keeps searches shareable and browser-history-friendly

export function encodeSearchState(state) {
  const params = new URLSearchParams();
  const { query, filters, sort, limit } = state;

  if (query) params.set('q', query);
  if (filters.brand) params.set('brand', filters.brand);
  if (filters.condition?.length) params.set('condition', filters.condition.join(','));
  if (filters.type?.length) params.set('type', filters.type.join(','));
  if (filters.platform?.length && filters.platform.length < 5) {
    params.set('platform', filters.platform.join(','));
  }
  if (filters.priceMin) params.set('priceMin', filters.priceMin);
  if (filters.priceMax) params.set('priceMax', filters.priceMax);
  if (filters.sizeWaist) params.set('waist', filters.sizeWaist);
  if (filters.sizeInseam) params.set('inseam', filters.sizeInseam);
  if (filters.sizeAlpha) params.set('size', filters.sizeAlpha);
  if (filters.showAll) params.set('showAll', 'true');
  if (sort && sort !== 'newest') params.set('sort', sort);
  if (limit && limit !== 24) params.set('limit', limit);

  return params.toString();
}

export function decodeSearchState(search) {
  const params = new URLSearchParams(search);

  const DEFAULT_PLATFORMS = ['ebay', 'depop', 'poshmark', 'etsy', 'mercari'];

  const platformParam = params.get('platform');
  const platforms = platformParam
    ? platformParam.split(',').filter(p => DEFAULT_PLATFORMS.includes(p))
    : DEFAULT_PLATFORMS;

  return {
    query: params.get('q') || '',
    filters: {
      brand: params.get('brand') || '',
      condition: params.get('condition') ? params.get('condition').split(',') : [],
      type: params.get('type') ? params.get('type').split(',') : [],
      platform: platforms,
      priceMin: params.get('priceMin') || '',
      priceMax: params.get('priceMax') || '',
      sizeWaist: params.get('waist') || '',
      sizeInseam: params.get('inseam') || '',
      sizeAlpha: params.get('size') || '',
      showAll: params.get('showAll') === 'true'
    },
    sort: params.get('sort') || 'newest',
    limit: parseInt(params.get('limit') || '24', 10)
  };
}

export function buildApiQuery(state) {
  const { query, filters, sort, limit } = state;
  const params = new URLSearchParams();

  if (query) params.set('q', query);
  if (filters.brand) params.set('brand', filters.brand);
  if (filters.condition?.length) params.set('condition', filters.condition.join(','));
  if (filters.type?.length) params.set('type', filters.type.join(','));
  if (filters.platform?.length) params.set('platform', filters.platform.join(','));
  if (filters.priceMin) params.set('priceMin', filters.priceMin);
  if (filters.priceMax) params.set('priceMax', filters.priceMax);
  if (filters.sizeWaist) params.set('sizeWaist', filters.sizeWaist);
  if (filters.sizeInseam) params.set('sizeInseam', filters.sizeInseam);
  if (filters.sizeAlpha) params.set('size', filters.sizeAlpha);
  if (filters.showAll) params.set('showAll', 'true');
  if (sort) params.set('sort', sort);
  if (limit) params.set('limit', limit);

  // Use seed data by default for development
  if (process.env.REACT_APP_USE_SEED === 'true' || !process.env.REACT_APP_API_URL) {
    params.set('seed', 'true');
  }

  return params.toString();
}
