import React from 'react';
import ResultCard from './ResultCard';
import LoadingSkeleton from './LoadingSkeleton';

const EMPTY_SUGGESTIONS = [
  'Try a broader keyword (e.g. just "oxford" instead of "oxford shirt blue")',
  'Expand your platform selection to include more marketplaces',
  'Remove condition or type filters to see more results',
  'Try alternate brand spellings or abbreviations',
  'Toggle "Show all brands" to see non-whitelisted items'
];

export default function ResultsGrid({ results, loading, error, hasSearched, total, limit, platformStatus, lastMs }) {
  if (loading) return <LoadingSkeleton count={limit || 12} />;

  if (error) {
    return (
      <div className="results-error">
        <div className="error-icon">⚠</div>
        <h3>Search failed</h3>
        <p>{error}</p>
        <p className="error-hint">Check your connection or try again in a moment.</p>
      </div>
    );
  }

  if (!hasSearched) {
    return (
      <div className="results-empty welcome">
        <div className="welcome-text">
          <h2>Find what endures.</h2>
          <p>Search vintage Ivy Style and Japanese workwear across eBay, Depop, Poshmark, Etsy, and Mercari.</p>
          <ul className="welcome-hints">
            <li>Type a brand: <em>Iron Heart</em>, <em>Brooks Brothers</em>, <em>Filson</em></li>
            <li>Or an item: <em>selvedge jeans</em>, <em>chamois shirt</em>, <em>moc toe boots</em></li>
            <li>Filter by condition, size, price — share exact searches via URL</li>
          </ul>
        </div>
      </div>
    );
  }

  // Platform status notices
  const failedPlatforms = Object.entries(platformStatus || {})
    .filter(([, s]) => s.success === false)
    .map(([p]) => p);

  if (results.length === 0) {
    return (
      <div className="results-empty">
        {failedPlatforms.length > 0 && (
          <div className="platform-warning">
            <strong>Some platforms unavailable:</strong> {failedPlatforms.join(', ')}
          </div>
        )}
        <div className="no-results-icon">◈</div>
        <h3>No results found</h3>
        <p>Try adjusting your search:</p>
        <ul className="suggestions-list">
          {EMPTY_SUGGESTIONS.map((s, i) => <li key={i}>{s}</li>)}
        </ul>
      </div>
    );
  }

  return (
    <div className="results-section">
      <div className="results-meta">
        <span className="results-count">
          {total > results.length ? `${results.length} of ${total}` : total} result{total !== 1 ? 's' : ''}
        </span>
        {lastMs != null && (
          <span className="results-timing">{lastMs}ms</span>
        )}
        {failedPlatforms.length > 0 && (
          <span className="platform-warning-inline" title={`Failed: ${failedPlatforms.join(', ')}`}>
            ⚠ {failedPlatforms.join(', ')} unavailable
          </span>
        )}
      </div>

      <div className="results-grid">
        {results.map(listing => (
          <ResultCard key={listing.id} listing={listing} />
        ))}
      </div>
    </div>
  );
}
