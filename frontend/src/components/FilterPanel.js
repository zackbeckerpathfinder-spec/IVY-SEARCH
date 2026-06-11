import React, { useState } from 'react';

const CONDITIONS = ['Deadstock', 'NWT', 'Like New', 'Excellent', 'Good', 'Fair', 'Worn'];
const ITEM_TYPES = ['Denim', 'Shirting', 'Knits', 'Outerwear', 'Blazers', 'Footwear', 'Accessories'];
const PLATFORMS = ['ebay', 'depop', 'poshmark', 'etsy', 'mercari'];
const PLATFORM_LABELS = {
  ebay: 'eBay', depop: 'Depop', poshmark: 'Poshmark', etsy: 'Etsy', mercari: 'Mercari'
};
const ALPHA_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
  { value: 'relevance', label: 'Relevance' },
  { value: 'condition', label: 'Best Condition' },
  { value: 'most_liked', label: 'Most Liked' }
];
const LIMIT_OPTIONS = [12, 24, 50];

export default function FilterPanel({ filters, sort, limit, onFilterChange, onSortChange, onLimitChange, platformStatus }) {
  const [open, setOpen] = useState(true);
  const [sizeMode, setSizeMode] = useState('alpha'); // 'alpha' | 'waist'

  function toggleArrayFilter(key, value) {
    const current = filters[key] || [];
    const updated = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    onFilterChange(key, updated);
  }

  function allPlatforms() {
    return PLATFORMS.every(p => filters.platform.includes(p));
  }

  function toggleAllPlatforms() {
    onFilterChange('platform', allPlatforms() ? [] : [...PLATFORMS]);
  }

  const activeCount = [
    filters.brand,
    filters.condition?.length,
    filters.type?.length,
    !allPlatforms() && filters.platform?.length,
    filters.priceMin || filters.priceMax,
    filters.sizeWaist || filters.sizeInseam || filters.sizeAlpha,
    filters.showAll
  ].filter(Boolean).length;

  return (
    <aside className={`filter-panel ${open ? 'open' : 'collapsed'}`}>
      <div className="filter-header">
        <button
          className="filter-toggle"
          onClick={() => setOpen(o => !o)}
          aria-expanded={open}
        >
          <span>Filters</span>
          {activeCount > 0 && <span className="filter-badge">{activeCount}</span>}
          <svg className={`chevron ${open ? 'up' : 'down'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        {activeCount > 0 && (
          <button className="clear-filters-btn" onClick={() => {
            onFilterChange('brand', '');
            onFilterChange('condition', []);
            onFilterChange('type', []);
            onFilterChange('platform', [...PLATFORMS]);
            onFilterChange('priceMin', '');
            onFilterChange('priceMax', '');
            onFilterChange('sizeWaist', '');
            onFilterChange('sizeInseam', '');
            onFilterChange('sizeAlpha', '');
            onFilterChange('showAll', false);
          }}>
            Clear all
          </button>
        )}
      </div>

      {open && (
        <div className="filter-body">
          {/* Brand */}
          <section className="filter-section">
            <label className="filter-label" htmlFor="brand-input">Brand</label>
            <div className="brand-input-wrap">
              <input
                id="brand-input"
                type="text"
                className="filter-brand-input"
                placeholder="e.g. Iron Heart, Brooks Bros"
                value={filters.brand}
                onChange={e => onFilterChange('brand', e.target.value)}
              />
              {filters.brand && (
                <button className="clear-field-btn" onClick={() => onFilterChange('brand', '')} aria-label="Clear brand">×</button>
              )}
            </div>
            <label className="show-all-toggle">
              <input
                type="checkbox"
                checked={filters.showAll}
                onChange={e => onFilterChange('showAll', e.target.checked)}
              />
              <span>Show all brands</span>
            </label>
          </section>

          {/* Condition */}
          <section className="filter-section">
            <span className="filter-label">Condition</span>
            <div className="checkbox-grid">
              {CONDITIONS.map(c => (
                <label key={c} className={`checkbox-label ${filters.condition?.includes(c) ? 'checked' : ''}`}>
                  <input
                    type="checkbox"
                    checked={filters.condition?.includes(c) || false}
                    onChange={() => toggleArrayFilter('condition', c)}
                  />
                  <span>{c}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Item Type */}
          <section className="filter-section">
            <span className="filter-label">Item Type</span>
            <div className="checkbox-grid">
              {ITEM_TYPES.map(t => (
                <label key={t} className={`checkbox-label ${filters.type?.includes(t) ? 'checked' : ''}`}>
                  <input
                    type="checkbox"
                    checked={filters.type?.includes(t) || false}
                    onChange={() => toggleArrayFilter('type', t)}
                  />
                  <span>{t}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Price Range */}
          <section className="filter-section">
            <span className="filter-label">Price Range</span>
            <div className="price-range-row">
              <div className="price-input-wrap">
                <span className="price-symbol">$</span>
                <input
                  type="number"
                  className="price-input"
                  placeholder="Min"
                  min="0"
                  value={filters.priceMin}
                  onChange={e => onFilterChange('priceMin', e.target.value)}
                />
              </div>
              <span className="price-dash">–</span>
              <div className="price-input-wrap">
                <span className="price-symbol">$</span>
                <input
                  type="number"
                  className="price-input"
                  placeholder="Max"
                  min="0"
                  value={filters.priceMax}
                  onChange={e => onFilterChange('priceMax', e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* Size */}
          <section className="filter-section">
            <span className="filter-label">Size</span>
            <div className="size-mode-tabs">
              <button
                className={`size-tab ${sizeMode === 'alpha' ? 'active' : ''}`}
                onClick={() => setSizeMode('alpha')}
              >
                Alpha (XS–XXL)
              </button>
              <button
                className={`size-tab ${sizeMode === 'waist' ? 'active' : ''}`}
                onClick={() => setSizeMode('waist')}
              >
                Waist / Inseam
              </button>
            </div>

            {sizeMode === 'alpha' ? (
              <div className="alpha-size-grid">
                {ALPHA_SIZES.map(s => (
                  <button
                    key={s}
                    className={`size-chip ${filters.sizeAlpha === s ? 'active' : ''}`}
                    onClick={() => onFilterChange('sizeAlpha', filters.sizeAlpha === s ? '' : s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            ) : (
              <div className="waist-inseam-row">
                <div className="waist-input-wrap">
                  <label className="sub-label">Waist</label>
                  <input
                    type="number"
                    className="size-input"
                    placeholder="32"
                    min="28" max="50"
                    value={filters.sizeWaist}
                    onChange={e => onFilterChange('sizeWaist', e.target.value)}
                  />
                </div>
                <span className="price-dash">×</span>
                <div className="waist-input-wrap">
                  <label className="sub-label">Inseam</label>
                  <input
                    type="number"
                    className="size-input"
                    placeholder="32"
                    min="28" max="40"
                    value={filters.sizeInseam}
                    onChange={e => onFilterChange('sizeInseam', e.target.value)}
                  />
                </div>
              </div>
            )}
          </section>

          {/* Platform */}
          <section className="filter-section">
            <div className="filter-label-row">
              <span className="filter-label">Platforms</span>
              <button className="select-all-btn" onClick={toggleAllPlatforms}>
                {allPlatforms() ? 'Deselect all' : 'Select all'}
              </button>
            </div>
            <div className="platform-list">
              {PLATFORMS.map(p => {
                const isConfigured = platformStatus?.[p]?.configured !== false;
                const hasError = platformStatus?.[p]?.success === false;
                return (
                  <label key={p} className={`platform-label ${filters.platform?.includes(p) ? 'checked' : ''} ${hasError ? 'error' : ''}`}>
                    <input
                      type="checkbox"
                      checked={filters.platform?.includes(p) || false}
                      onChange={() => toggleArrayFilter('platform', p)}
                    />
                    <span className={`platform-dot ${p}`} />
                    <span>{PLATFORM_LABELS[p]}</span>
                    {hasError && <span className="platform-err-badge" title={platformStatus[p].error}>!</span>}
                    {!isConfigured && <span className="platform-unconfigured"> (setup required)</span>}
                  </label>
                );
              })}
            </div>
          </section>

          {/* Sort & Limit */}
          <section className="filter-section filter-row">
            <div className="select-wrap">
              <label className="filter-label" htmlFor="sort-select">Sort</label>
              <select
                id="sort-select"
                className="filter-select"
                value={sort}
                onChange={e => onSortChange(e.target.value)}
              >
                {SORT_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div className="select-wrap">
              <label className="filter-label" htmlFor="limit-select">Per page</label>
              <select
                id="limit-select"
                className="filter-select"
                value={limit}
                onChange={e => onLimitChange(parseInt(e.target.value, 10))}
              >
                {LIMIT_OPTIONS.map(l => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
          </section>
        </div>
      )}
    </aside>
  );
}
