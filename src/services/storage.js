const KEYS = {
  FAVORITES: 'cinevault.favorites.v1',
  API_KEY: 'cinevault.omdb.apikey.v1',
  DATA_MODE: 'cinevault.omdb.mode.v1',
  RECENT_SEARCHES: 'cinevault.recentSearches.v1',
  DETAIL_CACHE: 'cinevault.detailCache.v1',
};

const MAX_RECENT_SEARCHES = 8;
const MAX_CACHED_DETAILS = 120;

function getStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function readJson(key, fallback) {
  const storage = getStorage();
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

export function loadFavorites() {
  const list = readJson(KEYS.FAVORITES, []);
  return Array.isArray(list) ? list : [];
}

export function saveFavorites(favorites) {
  writeJson(KEYS.FAVORITES, favorites);
}

export function loadStoredApiKey() {
  const storage = getStorage();
  if (!storage) return '';
  try {
    return storage.getItem(KEYS.API_KEY) || '';
  } catch {
    return '';
  }
}

export function saveStoredApiKey(apiKey) {
  const storage = getStorage();
  if (!storage) return;
  try {
    const trimmed = String(apiKey || '').trim();
    if (trimmed) {
      storage.setItem(KEYS.API_KEY, trimmed);
    } else {
      storage.removeItem(KEYS.API_KEY);
    }
  } catch {
    // Ignore storage failures.
  }
}

export function loadDataMode() {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const mode = storage.getItem(KEYS.DATA_MODE);
    return mode === 'live' || mode === 'demo' ? mode : null;
  } catch {
    return null;
  }
}

export function saveDataMode(mode) {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(KEYS.DATA_MODE, mode);
  } catch {
    // Ignore storage failures.
  }
}

export function loadRecentSearches() {
  const list = readJson(KEYS.RECENT_SEARCHES, []);
  return Array.isArray(list) ? list : [];
}

export function pushRecentSearch(term) {
  const cleaned = String(term || '').trim();
  if (!cleaned) return loadRecentSearches();
  const existing = loadRecentSearches().filter(
    (item) => item.toLowerCase() !== cleaned.toLowerCase(),
  );
  const updated = [cleaned, ...existing].slice(0, MAX_RECENT_SEARCHES);
  writeJson(KEYS.RECENT_SEARCHES, updated);
  return updated;
}

export function removeRecentSearch(term) {
  const updated = loadRecentSearches().filter(
    (item) => item.toLowerCase() !== String(term).toLowerCase(),
  );
  writeJson(KEYS.RECENT_SEARCHES, updated);
  return updated;
}

export function loadDetailCache() {
  const cached = readJson(KEYS.DETAIL_CACHE, {});
  return cached && typeof cached === 'object' ? cached : {};
}

export function saveDetailToCache(movie) {
  if (!movie?.imdbID) return;
  const cache = loadDetailCache();
  cache[movie.imdbID] = {
    ...movie,
    _cachedAt: Date.now(),
  };

  const entries = Object.entries(cache);
  if (entries.length > MAX_CACHED_DETAILS) {
    entries.sort((a, b) => (b[1]._cachedAt || 0) - (a[1]._cachedAt || 0));
    writeJson(KEYS.DETAIL_CACHE, Object.fromEntries(entries.slice(0, MAX_CACHED_DETAILS)));
  } else {
    writeJson(KEYS.DETAIL_CACHE, cache);
  }
}
