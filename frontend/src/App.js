import React, { useEffect, useCallback, useRef } from 'react';
import SearchBar from './components/SearchBar';
import FilterPanel from './components/FilterPanel';
import ResultsGrid from './components/ResultsGrid';
import SavedSearches from './components/SavedSearches';
import { useSearch } from './hooks/useSearch';
import { useBookmarks } from './hooks/useBookmarks';
import { encodeSearchState, decodeSearchState } from './utils/urlState';
import './App.css';

export default function App() {
  const initialState = decodeSearchState(window.location.search);
  const search = useSearch(initialState);
  const { bookmarks, addBookmark, removeBookmark, clearAll } = useBookmarks();
  const [copied, setCopied] = React.useState(false);
  const isFirstRender = useRef(true);

  // Run initial search if URL has params
  useEffect(() => {
    if (initialState.query || Object.values(initialState.filters).some(v => v && (Array.isArray(v) ? v.length < 5 : v))) {
      search.search(initialState.query, initialState.filters, initialState.sort, initialState.limit);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync URL whenever search state changes (after first render)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const encoded = encodeSearchState(search.searchState);
    const newUrl = encoded ? `?${encoded}` : window.location.pathname;
    window.history.replaceState(null, '', newUrl);
  }, [search.searchState]);

  const handleSearch = useCallback((overrideQuery) => {
    const q = overrideQuery !== undefined ? overrideQuery : search.query;
    search.search(q, search.filters, search.sort, search.limit);
  }, [search]);

  const handleFilterChange = useCallback((key, value) => {
    search.updateFilter(key, value);
    // Trigger search immediately when filter changes (if we've already searched)
    if (search.hasSearched) {
      const newFilters = { ...search.filters, [key]: value };
      search.debouncedSearch(search.query, newFilters, search.sort, search.limit);
    }
  }, [search]);

  const handleSortChange = useCallback((s) => {
    search.updateSort(s);
    if (search.hasSearched) {
      search.search(search.query, search.filters, s, search.limit);
    }
  }, [search]);

  const handleLimitChange = useCallback((l) => {
    search.updateLimit(l);
    if (search.hasSearched) {
      search.search(search.query, search.filters, search.sort, l);
    }
  }, [search]);

  const handleSaveSearch = useCallback(() => {
    addBookmark(search.searchState);
  }, [search.searchState, addBookmark]);

  const handleLoadBookmark = useCallback((bookmark) => {
    search.loadState({
      query: bookmark.query,
      filters: bookmark.filters,
      sort: bookmark.sort,
      limit: bookmark.limit
    });
  }, [search]);

  const handleCopyLink = useCallback(() => {
    const encoded = encodeSearchState(search.searchState);
    const url = `${window.location.origin}${window.location.pathname}${encoded ? '?' + encoded : ''}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [search.searchState]);

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-inner">
          <div className="wordmark">
            <h1 className="logo">IVY SEARCH</h1>
            <span className="tagline">Vintage menswear. Quality goods.</span>
          </div>
          <div className="header-actions">
            <SavedSearches
              bookmarks={bookmarks}
              onLoad={handleLoadBookmark}
              onDelete={removeBookmark}
              onClear={clearAll}
            />
          </div>
        </div>
      </header>

      {/* Hero Search */}
      <div className="search-hero">
        <SearchBar
          query={search.query}
          onChange={search.updateQuery}
          onSearch={handleSearch}
          brandSuggestions={search.brandSuggestions}
          onBrandSuggest={search.fetchBrandSuggestions}
        />

        <div className="search-actions">
          {search.hasSearched && (
            <>
              <button
                className="action-btn save-btn"
                onClick={handleSaveSearch}
                title="Save this search"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                </svg>
                Save
              </button>
              <button
                className={`action-btn share-btn ${copied ? 'copied' : ''}`}
                onClick={handleCopyLink}
                title="Copy shareable link"
              >
                {copied ? (
                  <>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                    Copied!
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                    </svg>
                    Share
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Layout */}
      <div className="app-body">
        <FilterPanel
          filters={search.filters}
          sort={search.sort}
          limit={search.limit}
          onFilterChange={handleFilterChange}
          onSortChange={handleSortChange}
          onLimitChange={handleLimitChange}
          platformStatus={search.platformStatus}
        />

        <main className="results-main">
          <ResultsGrid
            results={search.results}
            loading={search.loading}
            error={search.error}
            hasSearched={search.hasSearched}
            total={search.total}
            limit={search.limit}
            platformStatus={search.platformStatus}
            lastMs={search.lastMs}
          />
        </main>
      </div>
    </div>
  );
}
