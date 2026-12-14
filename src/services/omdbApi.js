import { SAMPLE_CATALOG } from '../data/sampleCatalog.js';
import { OMDB_PAGE_SIZE, isImdbId } from '../utils/movieHelpers.js';
import { loadDetailCache, saveDetailToCache } from './storage.js';

export const OMDB_BASE_URL = 'https://www.omdbapi.com/';

const memoryDetailCache = new Map();

export function getEnvApiKey() {
  try {
    return (typeof import.meta !== 'undefined' && import.meta.env?.VITE_OMDB_API_KEY) || '';
  } catch {
    return '';
  }
}

export function getCachedMovieDetail(imdbID) {
  if (!imdbID) return null;
  if (memoryDetailCache.has(imdbID)) {
    return memoryDetailCache.get(imdbID);
  }
  const stored = loadDetailCache();
  if (stored[imdbID]) {
    memoryDetailCache.set(imdbID, stored[imdbID]);
    return stored[imdbID];
  }
  return null;
}

function cacheMovieDetail(movie) {
  if (!movie?.imdbID) return;
  memoryDetailCache.set(movie.imdbID, movie);
  saveDetailToCache(movie);
}

function matchesYear(movieYear, targetYear) {
  if (!targetYear) return true;
  return String(movieYear || '').includes(String(targetYear).trim());
}

function searchSampleCatalog({ query, page = 1, type = '', year = '' }) {
  const normalized = String(query || '').trim().toLowerCase();

  if (isImdbId(normalized)) {
    const match = SAMPLE_CATALOG.find(
      (item) => item.imdbID.toLowerCase() === normalized,
    );
    if (!match) {
      throw new Error('Incorrect IMDb ID.');
    }
    return {
      items: [match],
      totalResults: 1,
      page: 1,
      sourceMode: 'demo',
      directMatch: match,
    };
  }

  const browseAll = !normalized || normalized === '*' || normalized === 'all';
  const filtered = SAMPLE_CATALOG.filter((item) => {
    if (type && item.Type !== type) return false;
    if (!matchesYear(item.Year, year)) return false;
    if (browseAll) return true;
    const haystack = `${item.Title} ${item.Genre} ${item.Director} ${item.Actors}`.toLowerCase();
    return haystack.includes(normalized);
  });

  if (filtered.length === 0) {
    throw new Error('Movie not found!');
  }

  const start = (page - 1) * OMDB_PAGE_SIZE;
  const items = filtered.slice(start, start + OMDB_PAGE_SIZE);

  if (items.length === 0) {
    throw new Error('Movie not found!');
  }

  return {
    items,
    totalResults: filtered.length,
    page,
    sourceMode: 'demo',
    directMatch: null,
  };
}

/**
 * Search movies, series, or episodes via live OMDb API or offline sample catalog.
 */
export async function searchMovies({
  query,
  page = 1,
  type = '',
  year = '',
  apiKey = '',
  mode = 'live',
  signal,
  fetchImpl = globalThis.fetch,
}) {
  const trimmedQuery = String(query || '').trim();

  if (mode === 'demo') {
    return searchSampleCatalog({ query: trimmedQuery, page, type, year });
  }

  const activeKey = String(apiKey || '').trim();
  if (!activeKey) {
    throw new Error('No API key provided.');
  }

  if (!trimmedQuery) {
    throw new Error('Enter a movie title, keyword, or IMDb ID to search.');
  }

  // Allow direct IMDb ID lookup (e.g. tt0468569) from the main search bar.
  if (isImdbId(trimmedQuery)) {
    const detail = await getMovieDetails({
      imdbID: trimmedQuery,
      apiKey: activeKey,
      mode: 'live',
      plot: 'full',
      signal,
      fetchImpl,
    });
    return {
      items: [detail],
      totalResults: 1,
      page: 1,
      sourceMode: 'live',
      directMatch: detail,
    };
  }

  const params = new URLSearchParams({
    apikey: activeKey,
    s: trimmedQuery,
    page: String(page),
  });
  if (type) params.set('type', type);
  if (year) params.set('y', String(year).trim());

  const response = await fetchImpl(`${OMDB_BASE_URL}?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error(`OMDb responded with HTTP ${response.status}`);
  }

  const data = await response.json();
  if (data.Response !== 'True') {
    throw new Error(data.Error || 'Movie not found!');
  }

  return {
    items: Array.isArray(data.Search) ? data.Search : [],
    totalResults: Number.parseInt(data.totalResults, 10) || 0,
    page,
    sourceMode: 'live',
    directMatch: null,
  };
}

/**
 * Fetch full OMDb details (plot, ratings, runtime, awards, cast) by IMDb ID.
 */
export async function getMovieDetails({
  imdbID,
  apiKey = '',
  mode = 'live',
  plot = 'full',
  signal,
  bypassCache = false,
  fetchImpl = globalThis.fetch,
}) {
  const id = String(imdbID || '').trim();
  if (!id) {
    throw new Error('Incorrect IMDb ID.');
  }

  if (mode === 'demo') {
    const match = SAMPLE_CATALOG.find(
      (item) => item.imdbID.toLowerCase() === id.toLowerCase(),
    );
    if (!match) {
      throw new Error('Incorrect IMDb ID.');
    }
    return match;
  }

  if (!bypassCache) {
    const cached = getCachedMovieDetail(id);
    if (cached && (plot !== 'full' || cached.Plot)) {
      return cached;
    }
  }

  const activeKey = String(apiKey || '').trim();
  if (!activeKey) {
    throw new Error('No API key provided.');
  }

  const params = new URLSearchParams({
    apikey: activeKey,
    i: id,
    plot,
  });

  const response = await fetchImpl(`${OMDB_BASE_URL}?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error(`OMDb responded with HTTP ${response.status}`);
  }

  const data = await response.json();
  if (data.Response !== 'True') {
    throw new Error(data.Error || 'Movie not found!');
  }

  cacheMovieDetail(data);
  return data;
}

/**
 * Hydrate full details (ratings, runtime, genre) for a page of search results using bounded concurrency.
 */
export async function enrichMoviesWithDetails({
  items,
  apiKey,
  mode = 'live',
  signal,
  concurrency = 4,
  onMovieLoaded,
  fetchImpl = globalThis.fetch,
}) {
  if (!Array.isArray(items) || items.length === 0) return {};

  const results = {};
  const queue = [...items];

  async function worker() {
    while (queue.length > 0) {
      if (signal?.aborted) return;
      const item = queue.shift();
      if (!item?.imdbID) continue;
      try {
        const detail = await getMovieDetails({
          imdbID: item.imdbID,
          apiKey,
          mode,
          plot: 'full',
          signal,
          fetchImpl,
        });
        results[item.imdbID] = detail;
        onMovieLoaded?.(detail);
      } catch (err) {
        if (err?.name === 'AbortError') return;
        // Skip individual card failures gracefully without breaking page enrichment.
      }
    }
  }

  const workers = Array.from(
    { length: Math.min(concurrency, queue.length) },
    () => worker(),
  );
  await Promise.all(workers);
  return results;
}

/**
 * Validate an OMDb API key by running a single lightweight lookup.
 */
export async function validateOmdbKey(apiKey, fetchImpl = globalThis.fetch) {
  const trimmed = String(apiKey || '').trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter an OMDb API key.' };
  }

  try {
    const params = new URLSearchParams({
      apikey: trimmed,
      i: 'tt0111161',
      plot: 'short',
    });
    const response = await fetchImpl(`${OMDB_BASE_URL}?${params.toString()}`);
    const data = await response.json();
    if (data.Response === 'True') {
      return { valid: true };
    }
    return { valid: false, error: data.Error || 'Invalid API key!' };
  } catch (err) {
    return {
      valid: false,
      error: err?.message || 'Network error while verifying API key.',
    };
  }
}
