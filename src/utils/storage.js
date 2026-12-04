const WISHLIST_KEY = 'lapcompare_wishlist_v1';
const RECENT_KEY = 'lapcompare_recent_v1';
const THEME_KEY = 'lapcompare_theme_v1';

export function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function loadWishlist() {
  const data = readStorage(WISHLIST_KEY, []);
  return Array.isArray(data) ? data : [];
}

export function saveWishlist(ids) {
  writeStorage(WISHLIST_KEY, ids);
}

export function loadRecentComparisons() {
  const data = readStorage(RECENT_KEY, []);
  return Array.isArray(data) ? data : [];
}

export function saveRecentComparisons(entries) {
  writeStorage(RECENT_KEY, entries);
}

export function loadSavedTheme() {
  try {
    const val = window.localStorage.getItem(THEME_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

export function saveTheme(theme) {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
}
