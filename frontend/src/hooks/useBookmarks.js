import { useState, useCallback } from 'react';

const STORAGE_KEY = 'ivysearch_bookmarks';

function loadBookmarks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveBookmarks(bookmarks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
  } catch {
    // Storage quota exceeded or unavailable
  }
}

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState(loadBookmarks);

  const addBookmark = useCallback((searchState) => {
    const bookmark = {
      id: Date.now().toString(),
      label: searchState.query || searchState.filters.brand || 'Search',
      query: searchState.query,
      filters: searchState.filters,
      sort: searchState.sort,
      limit: searchState.limit,
      savedAt: new Date().toISOString()
    };

    setBookmarks(prev => {
      const updated = [bookmark, ...prev.slice(0, 19)]; // max 20 saved
      saveBookmarks(updated);
      return updated;
    });

    return bookmark;
  }, []);

  const removeBookmark = useCallback((id) => {
    setBookmarks(prev => {
      const updated = prev.filter(b => b.id !== id);
      saveBookmarks(updated);
      return updated;
    });
  }, []);

  const clearAll = useCallback(() => {
    setBookmarks([]);
    saveBookmarks([]);
  }, []);

  return { bookmarks, addBookmark, removeBookmark, clearAll };
}
