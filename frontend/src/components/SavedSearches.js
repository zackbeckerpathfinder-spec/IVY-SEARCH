import React, { useState } from 'react';

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function summarizeFilters(filters) {
  const parts = [];
  if (filters.condition?.length) parts.push(filters.condition.join(', '));
  if (filters.type?.length) parts.push(filters.type.join(', '));
  if (filters.priceMin || filters.priceMax) {
    parts.push(`$${filters.priceMin || '0'}–${filters.priceMax ? '$' + filters.priceMax : '∞'}`);
  }
  const allPlatforms = ['ebay', 'depop', 'poshmark', 'etsy', 'mercari'];
  if (filters.platform?.length && filters.platform.length < allPlatforms.length) {
    parts.push(filters.platform.join(', '));
  }
  return parts.join(' · ') || null;
}

export default function SavedSearches({ bookmarks, onLoad, onDelete, onClear }) {
  const [open, setOpen] = useState(false);

  if (bookmarks.length === 0 && !open) {
    return (
      <div className="saved-searches-empty">
        <span className="saved-hint">Save searches to revisit later</span>
      </div>
    );
  }

  return (
    <div className={`saved-searches ${open ? 'open' : ''}`}>
      <button
        className="saved-toggle"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
        </svg>
        <span>Saved Searches</span>
        {bookmarks.length > 0 && <span className="saved-count">{bookmarks.length}</span>}
        <svg className={`chevron ${open ? 'up' : 'down'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="saved-list">
          {bookmarks.length === 0 ? (
            <p className="saved-empty-msg">No saved searches yet.</p>
          ) : (
            <>
              {bookmarks.map(b => {
                const filterSummary = summarizeFilters(b.filters);
                return (
                  <div key={b.id} className="saved-item">
                    <button className="saved-item-load" onClick={() => onLoad(b)}>
                      <span className="saved-item-label">
                        {b.label}
                        {b.filters.brand && b.filters.brand !== b.label && (
                          <span className="saved-brand-tag">{b.filters.brand}</span>
                        )}
                      </span>
                      {filterSummary && (
                        <span className="saved-item-filters">{filterSummary}</span>
                      )}
                      <span className="saved-item-date">{formatDate(b.savedAt)}</span>
                    </button>
                    <button
                      className="saved-item-delete"
                      onClick={() => onDelete(b.id)}
                      aria-label={`Delete saved search: ${b.label}`}
                    >
                      ×
                    </button>
                  </div>
                );
              })}
              {bookmarks.length > 1 && (
                <button className="saved-clear-all" onClick={onClear}>
                  Clear all saved searches
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
