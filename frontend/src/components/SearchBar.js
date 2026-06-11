import React, { useState, useRef, useEffect } from 'react';

const ITEM_SUGGESTIONS = [
  'denim', 'selvedge jeans', 'oxford shirt', 'chamois shirt', 'flannel shirt',
  'tweed blazer', 'sport coat', 'chore coat', 'wax jacket', 'field jacket',
  'barn coat', 'peacoat', 'shetland sweater', 'cashmere', 'merino crewneck',
  'moc toe boots', 'boat shoes', 'loafers', 'penny loafers', 'chukka boots',
  'workshirt', 'duck canvas', 'flight jacket', 'ma-1', 'n-1', 'chambray'
];

export default function SearchBar({ query, onChange, onSearch, brandSuggestions, onBrandSuggest }) {
  const [focused, setFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  const filteredItems = query.length > 1
    ? ITEM_SUGGESTIONS.filter(s => s.includes(query.toLowerCase())).slice(0, 4)
    : [];

  const allSuggestions = [
    ...brandSuggestions.slice(0, 4).map(b => ({ label: b.canonical, type: 'brand', category: b.category })),
    ...filteredItems.map(s => ({ label: s, type: 'item' }))
  ];

  useEffect(() => {
    function handleClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function handleInput(e) {
    const val = e.target.value;
    onChange(val);
    setHighlightIdx(-1);
    setShowSuggestions(true);
    onBrandSuggest(val);
  }

  function handleKeyDown(e) {
    if (e.key === 'ArrowDown') {
      setHighlightIdx(i => Math.min(i + 1, allSuggestions.length - 1));
      e.preventDefault();
    } else if (e.key === 'ArrowUp') {
      setHighlightIdx(i => Math.max(i - 1, -1));
      e.preventDefault();
    } else if (e.key === 'Enter') {
      if (highlightIdx >= 0 && allSuggestions[highlightIdx]) {
        selectSuggestion(allSuggestions[highlightIdx].label);
      } else {
        setShowSuggestions(false);
        onSearch();
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  }

  function selectSuggestion(label) {
    onChange(label);
    setShowSuggestions(false);
    setHighlightIdx(-1);
    setTimeout(() => onSearch(label), 0);
  }

  function handleSubmit(e) {
    e.preventDefault();
    setShowSuggestions(false);
    onSearch();
  }

  return (
    <div ref={containerRef} className="search-bar-container">
      <form onSubmit={handleSubmit} className="search-form" role="search">
        <div className={`search-input-wrap ${focused ? 'focused' : ''}`}>
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            className="search-input"
            placeholder="Search by brand, item, keyword..."
            value={query}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            onFocus={() => { setFocused(true); setShowSuggestions(true); }}
            onBlur={() => setFocused(false)}
            autoComplete="off"
            spellCheck="false"
            aria-label="Search"
            aria-autocomplete="list"
          />
          {query && (
            <button
              type="button"
              className="clear-btn"
              onClick={() => { onChange(''); inputRef.current?.focus(); }}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <button type="submit" className="search-btn">
          Search
        </button>
      </form>

      {showSuggestions && allSuggestions.length > 0 && (
        <ul className="suggestions-dropdown" role="listbox">
          {allSuggestions.map((s, i) => (
            <li
              key={`${s.type}-${s.label}`}
              className={`suggestion-item ${i === highlightIdx ? 'highlighted' : ''}`}
              role="option"
              aria-selected={i === highlightIdx}
              onMouseDown={() => selectSuggestion(s.label)}
              onMouseEnter={() => setHighlightIdx(i)}
            >
              <span className={`suggestion-badge ${s.type}`}>
                {s.type === 'brand' ? (s.category || 'brand') : 'item'}
              </span>
              <span className="suggestion-label">{s.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
