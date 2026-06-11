import { useState, useCallback, useRef, useEffect } from 'react';
import { buildApiQuery } from '../utils/urlState';

const API_BASE = process.env.REACT_APP_API_URL || '/api';

const DEFAULT_FILTERS = {
  brand: '',
  condition: [],
  type: [],
  platform: ['ebay', 'depop', 'poshmark', 'etsy', 'mercari'],
  priceMin: '',
  priceMax: '',
  sizeWaist: '',
  sizeInseam: '',
  sizeAlpha: '',
  showAll: false
};

export function useSearch(initialState = {}) {
  const [query, setQuery] = useState(initialState.query || '');
  const [filters, setFilters] = useState({ ...DEFAULT_FILTERS, ...initialState.filters });
  const [sort, setSort] = useState(initialState.sort || 'newest');
  const [limit, setLimit] = useState(initialState.limit || 24);

  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [platformStatus, setPlatformStatus] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [lastMs, setLastMs] = useState(null);

  const [brandSuggestions, setBrandSuggestions] = useState([]);

  const abortRef = useRef(null);
  const debounceRef = useRef(null);

  const executeSearch = useCallback(async (q, f, s, l) => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    const state = { query: q, filters: f, sort: s, limit: l };
    const queryString = buildApiQuery(state);

    try {
      const res = await fetch(`${API_BASE}/search?${queryString}`, {
        signal: controller.signal
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `HTTP ${res.status}`);
      }

      const data = await res.json();
      setResults(data.results || []);
      setTotal(data.total || 0);
      setPlatformStatus(data.platforms || {});
      setLastMs(data.ms || null);
      setHasSearched(true);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message);
      setResults([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, []);

  const search = useCallback((q = query, f = filters, s = sort, l = limit) => {
    clearTimeout(debounceRef.current);
    executeSearch(q, f, s, l);
  }, [query, filters, sort, limit, executeSearch]);

  const debouncedSearch = useCallback((q, f, s, l) => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      executeSearch(q, f, s, l);
    }, 300);
  }, [executeSearch]);

  const updateQuery = useCallback((q) => {
    setQuery(q);
  }, []);

  const updateFilter = useCallback((key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const updateSort = useCallback((s) => {
    setSort(s);
  }, []);

  const updateLimit = useCallback((l) => {
    setLimit(l);
  }, []);

  const loadState = useCallback((state) => {
    setQuery(state.query || '');
    setFilters({ ...DEFAULT_FILTERS, ...state.filters });
    setSort(state.sort || 'newest');
    setLimit(state.limit || 24);
    executeSearch(state.query || '', { ...DEFAULT_FILTERS, ...state.filters }, state.sort || 'newest', state.limit || 24);
  }, [executeSearch]);

  // Brand autocomplete
  const fetchBrandSuggestions = useCallback(async (q) => {
    if (!q || q.length < 2) { setBrandSuggestions([]); return; }
    try {
      const res = await fetch(`${API_BASE}/search/brands?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setBrandSuggestions(data.suggestions || []);
    } catch {
      setBrandSuggestions([]);
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
      clearTimeout(debounceRef.current);
    };
  }, []);

  return {
    // State
    query, filters, sort, limit,
    results, total, platformStatus, loading, error, hasSearched, lastMs,
    brandSuggestions,
    // Actions
    updateQuery, updateFilter, updateSort, updateLimit,
    search, debouncedSearch, loadState, fetchBrandSuggestions,
    // Full state for bookmarking/URL
    searchState: { query, filters, sort, limit }
  };
}
