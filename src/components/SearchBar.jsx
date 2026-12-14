import { useEffect, useRef } from 'react';
import { Calendar, Clock, Filter, Search, Sparkles, X } from 'lucide-react';
import { validateYearInput } from '../utils/movieHelpers.js';

const TYPE_OPTIONS = [
  { value: '', label: 'All Types' },
  { value: 'movie', label: 'Movies' },
  { value: 'series', label: 'Series' },
  { value: 'episode', label: 'Episodes' },
];

const QUICK_PICKS = [
  'Dune',
  'Batman',
  'Blade Runner',
  'Star Wars',
  'Spider-Man',
  'Breaking Bad',
  'tt0468569',
];

export default function SearchBar({
  query,
  onQueryChange,
  typeFilter,
  onTypeFilterChange,
  yearFilter,
  onYearFilterChange,
  onSearchSubmit,
  onQuickSearch,
  onResetFilters,
  recentSearches,
  onRemoveRecent,
  dataMode,
  isLoading,
}) {
  const inputRef = useRef(null);
  const yearCheck = validateYearInput(yearFilter);

  useEffect(() => {
    function handleShortcut(event) {
      if (
        event.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    if (!yearCheck.valid) return;
    onSearchSubmit();
  }

  return (
    <section className="paper-card rounded-2xl p-4 sm:p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1 rounded-xl border border-[#CEC5B4] bg-[#F5F2EB] transition-colors focus-within:border-[#161513] focus-within:bg-[#FFFDF9]">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[#5C5850]" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder='Search by title or IMDb ID (e.g. "Dune", "Batman", "tt0468569")...'
              aria-label="Search movies by title or IMDb ID"
              className="w-full rounded-xl bg-transparent py-3.5 pr-20 pl-12 text-sm text-[#161513] placeholder-[#78736A] focus:outline-none sm:text-base"
            />
            <div className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-1.5">
              {query && (
                <button
                  type="button"
                  onClick={() => onQueryChange('')}
                  aria-label="Clear search query"
                  className="rounded-md p-1 text-[#5C5850] transition-colors hover:bg-[#EBE5D8] hover:text-[#161513]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <kbd className="hidden rounded border border-[#CEC5B4] bg-[#FFFDF9] px-2 py-0.5 font-mono-tabular text-[11px] text-[#5C5850] sm:inline-block">
                /
              </kbd>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !yearCheck.valid}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C83E2B] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#B03423] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            <span>{isLoading ? 'Searching…' : 'Search OMDb'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EBE5D8] pt-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C5850]">
              <Filter className="h-3.5 w-3.5 text-[#C83E2B]" />
              Format:
            </span>
            <div
              role="group"
              aria-label="Filter by media type"
              className="flex flex-wrap items-center gap-1 rounded-lg border border-[#DAD2C3] bg-[#F5F2EB] p-1"
            >
              {TYPE_OPTIONS.map((option) => (
                <button
                  key={option.value || 'all'}
                  type="button"
                  onClick={() => onTypeFilterChange(option.value)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    typeFilter === option.value
                      ? 'bg-[#161513] text-[#FAF8F5]'
                      : 'text-[#5C5850] hover:text-[#161513]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex items-center">
              <Calendar className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#5C5850]" />
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={yearFilter}
                onChange={(e) => onYearFilterChange(e.target.value.replace(/[^\d]/g, ''))}
                placeholder="Year (e.g. 2023)"
                aria-label="Filter by release year"
                className={`w-36 rounded-lg border bg-[#F5F2EB] py-1.5 pr-7 pl-8 font-mono-tabular text-xs text-[#161513] placeholder-[#78736A] focus:bg-[#FFFDF9] focus:outline-none ${
                  yearCheck.valid
                    ? 'border-[#DAD2C3] focus:border-[#161513]'
                    : 'border-[#C83E2B]'
                }`}
              />
              {yearFilter && (
                <button
                  type="button"
                  onClick={() => onYearFilterChange('')}
                  aria-label="Clear year filter"
                  className="absolute right-2 text-[#5C5850] hover:text-[#161513]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {(typeFilter || yearFilter) && (
              <button
                type="button"
                onClick={onResetFilters}
                className="rounded-lg border border-[#DAD2C3] px-3 py-1.5 text-xs text-[#5C5850] transition-colors hover:border-[#161513] hover:text-[#161513]"
              >
                Reset Filters
              </button>
            )}

            {dataMode === 'demo' && (
              <button
                type="button"
                onClick={() => onQuickSearch('*')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DAD2C3] bg-[#F5F2EB] px-3 py-1.5 text-xs font-medium text-[#161513] transition-colors hover:border-[#C83E2B] hover:text-[#C83E2B]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#C83E2B]" />
                Browse All Sample Titles
              </button>
            )}
          </div>
        </div>

        {!yearCheck.valid && (
          <p className="text-xs font-medium text-[#C83E2B]">{yearCheck.error}</p>
        )}
      </form>

      <div className="mt-4 flex flex-col gap-2.5 border-t border-[#EBE5D8] pt-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-[#5C5850]">
            Quick Picks:
          </span>
          {QUICK_PICKS.map((pick) => (
            <button
              key={pick}
              type="button"
              onClick={() => onQuickSearch(pick)}
              className="rounded-md border border-[#DAD2C3] bg-[#F5F2EB] px-2.5 py-1 text-xs font-medium text-[#161513] transition-colors hover:border-[#C83E2B] hover:bg-[#C83E2B] hover:text-white"
            >
              {pick}
            </button>
          ))}
        </div>

        {recentSearches.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#5C5850]">
              <Clock className="h-3 w-3" />
              Recent:
            </span>
            {recentSearches.slice(0, 4).map((term) => (
              <span
                key={term}
                className="inline-flex items-center gap-1 rounded-md border border-[#DAD2C3] bg-[#FFFDF9] pl-2.5 pr-1 py-0.5 text-xs text-[#5C5850]"
              >
                <button
                  type="button"
                  onClick={() => onQuickSearch(term)}
                  className="hover:text-[#161513]"
                >
                  {term}
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveRecent(term)}
                  aria-label={`Remove ${term} from recent searches`}
                  className="rounded p-0.5 hover:bg-[#EBE5D8] hover:text-[#161513]"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
