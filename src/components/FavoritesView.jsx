import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Bookmark,
  Compass,
  Download,
  Heart,
  LayoutGrid,
  List,
  Search,
  Star,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import MovieCard from './MovieCard.jsx';
import { parseRatings } from '../utils/movieHelpers.js';

const SORT_OPTIONS = [
  { value: 'added', label: 'Recently Added' },
  { value: 'rating', label: 'Highest IMDb Rating' },
  { value: 'year', label: 'Newest Year' },
  { value: 'title', label: 'Title (A–Z)' },
];

const TYPE_FILTERS = [
  { value: '', label: 'All' },
  { value: 'movie', label: 'Movies' },
  { value: 'series', label: 'Series' },
  { value: 'episode', label: 'Episodes' },
];

export default function FavoritesView({
  favorites,
  selectedMovieId,
  onSelectFavorite,
  onToggleFavorite,
  onClearAllFavorites,
  onGoExplore,
}) {
  const [filterQuery, setFilterQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [sortBy, setSortBy] = useState('added');
  const [layoutMode, setLayoutMode] = useState('grid');
  const [confirmClear, setConfirmClear] = useState(false);

  const stats = useMemo(() => {
    const movies = favorites.filter((f) => f.Type === 'movie').length;
    const series = favorites.filter((f) => f.Type === 'series').length;
    const rated = favorites
      .map((f) => ({ item: f, score: parseRatings(f).imdb.score }))
      .filter((entry) => entry.score !== null);
    const avgRating =
      rated.length > 0
        ? (rated.reduce((sum, entry) => sum + entry.score, 0) / rated.length).toFixed(1)
        : null;
    const topPick =
      rated.length > 0
        ? rated.reduce((best, curr) => (curr.score > best.score ? curr : best)).item
        : null;

    return { total: favorites.length, movies, series, avgRating, topPick };
  }, [favorites]);

  const filteredFavorites = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    const list = favorites.filter((item) => {
      if (typeFilter && item.Type !== typeFilter) return false;
      if (!q) return true;
      const haystack = `${item.Title} ${item.Genre || ''} ${item.Director || ''} ${
        item.Actors || ''
      } ${item.Year || ''}`.toLowerCase();
      return haystack.includes(q);
    });

    const sorted = [...list];
    if (sortBy === 'rating') {
      sorted.sort((a, b) => {
        const ra = parseRatings(a).imdb.score ?? -1;
        const rb = parseRatings(b).imdb.score ?? -1;
        return rb - ra;
      });
    } else if (sortBy === 'year') {
      sorted.sort((a, b) => {
        const ya = Number.parseInt(a.Year, 10) || 0;
        const yb = Number.parseInt(b.Year, 10) || 0;
        return yb - ya;
      });
    } else if (sortBy === 'title') {
      sorted.sort((a, b) => (a.Title || '').localeCompare(b.Title || ''));
    } else {
      sorted.sort((a, b) => (b._favoritedAt || 0) - (a._favoritedAt || 0));
    }

    return sorted;
  }, [favorites, filterQuery, typeFilter, sortBy]);

  function handleExportJson() {
    const payload = JSON.stringify(favorites, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cinevault-favorites.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  if (favorites.length === 0) {
    return (
      <section className="paper-card mx-auto max-w-2xl rounded-2xl p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl border border-[#DAD2C3] bg-[#F5F2EB] text-[#C83E2B]">
          <Bookmark className="h-6 w-6" />
        </div>
        <h2 className="font-display mt-5 text-2xl font-bold text-[#161513]">
          Your Favorites Archive is Empty
        </h2>
        <p className="mt-2 text-sm text-[#5C5850]">
          Click the heart button on any movie card or inside Movie Details to curate your personal screening collection.
        </p>
        <button
          type="button"
          onClick={onGoExplore}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#161513] px-5 py-3 text-sm font-semibold text-[#FAF8F5] transition-colors hover:bg-[#C83E2B]"
        >
          <Compass className="h-4 w-4" />
          <span>Explore Movies</span>
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Stats */}
      <section className="paper-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <Heart className="h-5 w-5 fill-[#C83E2B] text-[#C83E2B]" />
              <h2 className="font-display text-2xl font-bold text-[#161513] sm:text-3xl">
                Curated Favorites
              </h2>
            </div>
            <p className="mt-1 text-sm text-[#5C5850]">
              Select any saved film or series to inspect full OMDb ratings, poster artwork, plot, and credits.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="rounded-xl border border-[#CFC5B2] bg-[#EFE8D9] px-3.5 py-2 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#5C5850]">
                Saved
              </p>
              <p className="font-mono-tabular text-lg font-bold text-[#161513]">
                {stats.total}
              </p>
            </div>
            <div className="rounded-xl border border-[#C2D0DF] bg-[#EBF0F5] px-3.5 py-2 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#244C74]">
                Films / Series
              </p>
              <p className="font-mono-tabular text-lg font-bold text-[#244C74]">
                {stats.movies} / {stats.series}
              </p>
            </div>
            <div className="rounded-xl border border-[#DEC48C] bg-[#FBF3DF] px-3.5 py-2 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9A5B06]">
                Avg IMDb
              </p>
              <p className="inline-flex items-center gap-1 font-mono-tabular text-lg font-bold text-[#9A5B06]">
                <Star className="h-3.5 w-3.5 fill-[#B87D14] text-[#B87D14]" />
                {stats.avgRating || '—'}
              </p>
            </div>
            {stats.topPick && (
              <button
                type="button"
                onClick={() => onSelectFavorite(stats.topPick, filteredFavorites)}
                className="hidden items-center gap-2 rounded-xl border border-[#E5B6AE] bg-[#FBECE9] px-3.5 py-2 text-left transition-colors hover:border-[#C83E2B] xl:flex"
              >
                <Trophy className="h-4 w-4 text-[#C83E2B]" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#C83E2B]">
                    Top Rated Pick
                  </p>
                  <p className="max-w-[140px] truncate text-xs font-semibold text-[#161513]">
                    {stats.topPick.Title}
                  </p>
                </div>
              </button>
            )}
          </div>
        </div>

        {/* Filter, Sort & View toolbar */}
        <div className="mt-5 flex flex-col gap-3 border-t border-[#EBE5D8] pt-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5C5850]" />
              <input
                type="search"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Filter favorites by title, director…"
                aria-label="Filter saved favorites"
                className="w-full rounded-lg border border-[#DAD2C3] bg-[#F5F2EB] py-2 pr-8 pl-9 text-xs text-[#161513] placeholder-[#78736A] focus:border-[#161513] focus:bg-[#FFFDF9] focus:outline-none"
              />
              {filterQuery && (
                <button
                  type="button"
                  onClick={() => setFilterQuery('')}
                  aria-label="Clear favorites filter"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#5C5850] hover:text-[#161513]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-[#DAD2C3] bg-[#F5F2EB] p-1">
              {TYPE_FILTERS.map((opt) => (
                <button
                  key={opt.value || 'all'}
                  type="button"
                  onClick={() => setTypeFilter(opt.value)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    typeFilter === opt.value
                      ? 'bg-[#161513] text-[#FAF8F5]'
                      : 'text-[#5C5850] hover:text-[#161513]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 rounded-lg border border-[#DAD2C3] bg-[#F5F2EB] px-3 py-1.5 text-xs text-[#5C5850]">
              <ArrowUpDown className="h-3.5 w-3.5 text-[#C83E2B]" />
              <span>Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent font-semibold text-[#161513] focus:outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-[#FFFDF9]">
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-center rounded-lg border border-[#DAD2C3] bg-[#F5F2EB] p-0.5">
              <button
                type="button"
                onClick={() => setLayoutMode('grid')}
                aria-label="Grid layout"
                className={`rounded-md p-1.5 transition-colors ${
                  layoutMode === 'grid'
                    ? 'bg-[#161513] text-[#FAF8F5]'
                    : 'text-[#5C5850] hover:text-[#161513]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('list')}
                aria-label="List layout"
                className={`rounded-md p-1.5 transition-colors ${
                  layoutMode === 'list'
                    ? 'bg-[#161513] text-[#FAF8F5]'
                    : 'text-[#5C5850] hover:text-[#161513]'
                }`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DAD2C3] bg-[#F5F2EB] px-3 py-1.5 text-xs font-medium text-[#161513] transition-colors hover:border-[#161513]"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>

            {confirmClear ? (
              <div className="flex items-center gap-1.5 rounded-lg border border-[#C83E2B] bg-[#C83E2B]/10 px-2.5 py-1 text-xs">
                <span className="font-medium text-[#161513]">Clear all?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAllFavorites();
                    setConfirmClear(false);
                  }}
                  className="rounded bg-[#C83E2B] px-2 py-0.5 font-semibold text-white"
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded px-1.5 py-0.5 text-[#5C5850] hover:text-[#161513]"
                >
                  No
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DAD2C3] px-3 py-1.5 text-xs text-[#5C5850] transition-colors hover:border-[#C83E2B] hover:text-[#C83E2B]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear All</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {filteredFavorites.length === 0 ? (
        <div className="paper-card rounded-2xl p-10 text-center">
          <p className="text-sm font-semibold text-[#161513]">
            No favorites match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilterQuery('');
              setTypeFilter('');
            }}
            className="mt-3 rounded-lg border border-[#DAD2C3] px-3 py-1.5 text-xs font-medium text-[#C83E2B] hover:border-[#C83E2B]"
          >
            Reset Favorites Filters
          </button>
        </div>
      ) : layoutMode === 'list' ? (
        <div className="space-y-3">
          {filteredFavorites.map((movie) => (
            <MovieCard
              key={movie.imdbID}
              movie={movie}
              enrichedMovie={movie}
              isFavorite
              isSelected={selectedMovieId === movie.imdbID}
              variant="list"
              onSelect={() => onSelectFavorite(movie, filteredFavorites)}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filteredFavorites.map((movie) => (
            <MovieCard
              key={movie.imdbID}
              movie={movie}
              enrichedMovie={movie}
              isFavorite
              isSelected={selectedMovieId === movie.imdbID}
              onSelect={() => onSelectFavorite(movie, filteredFavorites)}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
