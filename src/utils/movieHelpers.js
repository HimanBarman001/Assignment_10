export const OMDB_PAGE_SIZE = 10;
export const OMDB_MAX_PAGES = 100;

/**
 * Check whether a string value from OMDb contains meaningful data (not "N/A" or empty).
 */
export function isAvailable(value) {
  if (value === undefined || value === null) return false;
  const trimmed = String(value).trim();
  return trimmed.length > 0 && trimmed.toUpperCase() !== 'N/A';
}

/**
 * Return cleaned OMDb text or a fallback value when unavailable.
 */
export function cleanField(value, fallback = null) {
  return isAvailable(value) ? String(value).trim() : fallback;
}

/**
 * Upgrade legacy http:// poster URLs from OMDb/IMDb CDNs to https:// when valid.
 */
export function normalizePosterUrl(poster) {
  if (!isAvailable(poster)) return null;
  const trimmed = String(poster).trim();
  if (trimmed.startsWith('http://')) {
    return `https://${trimmed.slice(7)}`;
  }
  return trimmed;
}

/**
 * Detect whether a user query is an IMDb ID such as tt0468569.
 */
export function isImdbId(query) {
  return /^tt\d{6,}$/i.test(String(query || '').trim());
}

/**
 * Split comma-separated OMDb credits/genres into clean arrays.
 */
export function splitListField(value) {
  if (!isAvailable(value)) return [];
  return String(value)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * Validate release year input (empty or 4-digit year from 1888 onward).
 */
export function validateYearInput(year) {
  const trimmed = String(year || '').trim();
  if (!trimmed) return { valid: true, value: '' };
  if (!/^\d{4}$/.test(trimmed)) {
    return { valid: false, error: 'Enter a 4-digit year (e.g. 2014).' };
  }
  const numeric = Number(trimmed);
  const maxYear = new Date().getFullYear() + 2;
  if (numeric < 1888 || numeric > maxYear) {
    return { valid: false, error: `Year must be between 1888 and ${maxYear}.` };
  }
  return { valid: true, value: trimmed };
}

/**
 * Parse a rating string such as "8.8/10", "94%", or "84/100" into a 0-100 percentage.
 */
function parseRatingPercent(rawValue) {
  if (!isAvailable(rawValue)) return null;
  const text = String(rawValue).trim();
  if (text.endsWith('%')) {
    const pct = Number.parseFloat(text.slice(0, -1));
    return Number.isFinite(pct) ? Math.max(0, Math.min(100, pct)) : null;
  }
  if (text.includes('/')) {
    const [numStr, denStr] = text.split('/');
    const num = Number.parseFloat(numStr);
    const den = Number.parseFloat(denStr);
    if (Number.isFinite(num) && Number.isFinite(den) && den > 0) {
      return Math.max(0, Math.min(100, (num / den) * 100));
    }
  }
  const plain = Number.parseFloat(text);
  if (Number.isFinite(plain)) {
    return plain <= 10 ? plain * 10 : Math.min(100, plain);
  }
  return null;
}

const SOURCE_ALIASES = {
  'Internet Movie Database': 'IMDb',
  'Rotten Tomatoes': 'Rotten Tomatoes',
  Metacritic: 'Metacritic',
};

/**
 * Normalize OMDb ratings across IMDb, Rotten Tomatoes, Metacritic, and any extra sources.
 */
export function parseRatings(movie) {
  if (!movie) {
    return {
      imdb: { score: null, display: null, votes: null, percent: null },
      rottenTomatoes: { score: null, display: null, status: null },
      metacritic: { score: null, display: null, tier: null },
      allSources: [],
    };
  }

  const rawRatings = Array.isArray(movie.Ratings) ? movie.Ratings : [];
  const allSources = rawRatings
    .filter((entry) => entry && isAvailable(entry.Source) && isAvailable(entry.Value))
    .map((entry) => ({
      source: SOURCE_ALIASES[entry.Source] || entry.Source,
      rawSource: entry.Source,
      value: String(entry.Value).trim(),
      percent: parseRatingPercent(entry.Value),
    }));

  const imdbNum = isAvailable(movie.imdbRating) ? Number.parseFloat(movie.imdbRating) : Number.NaN;
  const imdbScore = Number.isFinite(imdbNum) ? imdbNum : null;
  const imdbVotes = cleanField(movie.imdbVotes);

  const rtEntry = allSources.find((item) => item.rawSource === 'Rotten Tomatoes');
  const rtScore = rtEntry && rtEntry.percent !== null ? Math.round(rtEntry.percent) : null;
  let rtStatus = null;
  if (rtScore !== null) {
    if (rtScore >= 75) rtStatus = 'certified';
    else if (rtScore >= 60) rtStatus = 'fresh';
    else rtStatus = 'rotten';
  }

  const metaFromField = isAvailable(movie.Metascore) ? Number.parseInt(movie.Metascore, 10) : Number.NaN;
  const metaEntry = allSources.find((item) => item.rawSource === 'Metacritic');
  const metaScore = Number.isFinite(metaFromField)
    ? metaFromField
    : metaEntry && metaEntry.percent !== null
      ? Math.round(metaEntry.percent)
      : null;

  let metaTier = null;
  if (metaScore !== null) {
    if (metaScore >= 61) metaTier = 'favorable';
    else if (metaScore >= 40) metaTier = 'mixed';
    else metaTier = 'unfavorable';
  }

  return {
    imdb: {
      score: imdbScore,
      display: imdbScore !== null ? imdbScore.toFixed(1) : null,
      votes: imdbVotes,
      percent: imdbScore !== null ? Math.round((imdbScore / 10) * 100) : null,
    },
    rottenTomatoes: {
      score: rtScore,
      display: rtScore !== null ? `${rtScore}%` : null,
      status: rtStatus,
    },
    metacritic: {
      score: metaScore,
      display: metaScore !== null ? String(metaScore) : null,
      tier: metaTier,
    },
    allSources,
  };
}

/**
 * Compute pagination metadata respecting OMDb's 10-per-page and 100-page ceiling.
 */
export function getPaginationMeta(totalResults, currentPage) {
  const totalCount = Math.max(0, Number.parseInt(totalResults, 10) || 0);
  const totalPages = Math.ceil(totalCount / OMDB_PAGE_SIZE);
  const reachablePages = Math.min(OMDB_MAX_PAGES, totalPages);
  const safePage = reachablePages > 0 ? Math.max(1, Math.min(currentPage, reachablePages)) : 1;
  const startIndex = totalCount === 0 ? 0 : (safePage - 1) * OMDB_PAGE_SIZE + 1;
  const endIndex = Math.min(totalCount, safePage * OMDB_PAGE_SIZE);

  return {
    totalCount,
    totalPages,
    reachablePages,
    currentPage: safePage,
    startIndex,
    endIndex,
    isCappedByOmdb: totalPages > OMDB_MAX_PAGES,
  };
}

/**
 * Build an ordered array of page numbers and 'ellipsis' markers for pagination UI.
 */
export function buildPaginationRange(currentPage, totalPages) {
  if (totalPages <= 1) return totalPages === 1 ? [1] : [];
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = [1];
  const leftSibling = Math.max(2, currentPage - 1);
  const rightSibling = Math.min(totalPages - 1, currentPage + 1);

  if (leftSibling > 2) {
    pages.push('ellipsis-left');
  } else {
    for (let page = 2; page < leftSibling; page += 1) pages.push(page);
  }

  for (let page = leftSibling; page <= rightSibling; page += 1) {
    pages.push(page);
  }

  if (rightSibling < totalPages - 1) {
    pages.push('ellipsis-right');
  } else {
    for (let page = rightSibling + 1; page < totalPages; page += 1) pages.push(page);
  }

  pages.push(totalPages);
  return pages;
}

const OMDB_ERROR_MAP = {
  'Invalid API key!': {
    code: 'INVALID_KEY',
    title: 'OMDb API key rejected',
    description: 'The active OMDb API key is invalid or not yet activated.',
    suggestion: 'Check your API key in Settings, verify activation email from OMDb, or explore in Sample Archive mode.',
  },
  'No API key provided.': {
    code: 'MISSING_KEY',
    title: 'OMDb API key required for live requests',
    description: 'Configure your personal OMDb key to query the live database.',
    suggestion: 'Get a free key at omdbapi.com/apikey.aspx or switch to Sample Archive mode.',
  },
  'Movie not found!': {
    code: 'NOT_FOUND',
    title: 'No matching titles found',
    description: 'OMDb could not find any movies, series, or episodes matching those filters.',
    suggestion: 'Check spelling, try a shorter title phrase, or clear the Year/Type filter.',
  },
  'Too many results.': {
    code: 'TOO_MANY_RESULTS',
    title: 'Search term is too broad',
    description: 'OMDb returned too many matches for a short or very common query.',
    suggestion: 'Add a few more characters (e.g. 3+ letters), a second word, or narrow by Year.',
  },
  'Request limit reached!': {
    code: 'RATE_LIMIT',
    title: 'Daily OMDb request limit reached',
    description: 'This API key has reached its daily OMDb quota.',
    suggestion: 'Switch to Sample Archive mode or enter another OMDb API key to continue browsing.',
  },
};

/**
 * Convert raw OMDb API or network errors into structured user-facing messages.
 */
export function formatErrorMessage(rawError) {
  const message = typeof rawError === 'string' ? rawError : rawError?.message || 'Unable to reach OMDb API.';
  if (OMDB_ERROR_MAP[message]) {
    return OMDB_ERROR_MAP[message];
  }
  if (/incorrect imdb id/i.test(message)) {
    return {
      code: 'BAD_ID',
      title: 'Invalid IMDb ID format',
      description: 'OMDb did not recognize that IMDb identifier.',
      suggestion: 'IMDb IDs start with "tt" followed by digits (for example, tt0468569).',
    };
  }
  return {
    code: 'NETWORK_ERROR',
    title: 'Could not load OMDb data',
    description: message,
    suggestion: 'Verify your internet connection and retry, or switch to Sample Archive mode.',
  };
}

/**
 * Mask an OMDb API key so only the first and last 2 characters are shown.
 */
export function maskApiKey(key) {
  const trimmed = String(key || '').trim();
  if (!trimmed) return 'Not configured';
  if (trimmed.length <= 4) return '••••';
  return `${trimmed.slice(0, 2)}${'•'.repeat(Math.max(4, trimmed.length - 4))}${trimmed.slice(-2)}`;
}
