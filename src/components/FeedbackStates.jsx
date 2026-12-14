import { AlertTriangle, Film, KeyRound, RefreshCw, SearchX, Sparkles } from 'lucide-react';

export function ResultsSkeletonGrid({ count = 10 }) {
  return (
    <div
      aria-label="Loading search results"
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
    >
      {Array.from({ length: count }, (_, idx) => (
        <div
          key={idx}
          className="paper-card overflow-hidden rounded-xl"
        >
          <div className="skeleton-shimmer aspect-[2/3] w-full" />
          <div className="space-y-2.5 p-4">
            <div className="skeleton-shimmer h-4 w-4/5 rounded" />
            <div className="skeleton-shimmer h-3 w-1/2 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorState({
  error,
  onRetry,
  onOpenApiModal,
  onSwitchToDemo,
  onResetFilters,
  dataMode,
}) {
  if (!error) return null;

  const isNotFound = error.code === 'NOT_FOUND' || error.code === 'TOO_MANY_RESULTS';
  const isKeyIssue = error.code === 'INVALID_KEY' || error.code === 'MISSING_KEY' || error.code === 'RATE_LIMIT';

  return (
    <section
      role="alert"
      className="paper-card mx-auto max-w-2xl rounded-2xl p-8 text-center"
    >
      <div
        className={`mx-auto flex h-14 w-14 items-center justify-center rounded-xl border ${
          isNotFound
            ? 'border-[#D8C59E] bg-[#FBF6E8] text-[#9E6307]'
            : 'border-[#C83E2B]/30 bg-[#C83E2B]/10 text-[#C83E2B]'
        }`}
      >
        {isNotFound ? <SearchX className="h-6 w-6" /> : <AlertTriangle className="h-6 w-6" />}
      </div>

      <h3 className="font-display mt-4 text-xl font-bold text-[#161513]">
        {error.title}
      </h3>
      <p className="mt-2 text-sm text-[#5C5850]">{error.description}</p>
      {error.suggestion && (
        <p className="mt-2 text-xs text-[#3A3731]">{error.suggestion}</p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        {!isKeyIssue && onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#C83E2B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#B03423]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry Search
          </button>
        )}

        {onResetFilters && isNotFound && (
          <button
            type="button"
            onClick={onResetFilters}
            className="rounded-lg border border-[#DAD2C3] bg-[#F5F2EB] px-4 py-2.5 text-xs font-medium text-[#161513] hover:border-[#161513]"
          >
            Clear Filters
          </button>
        )}

        {isKeyIssue && (
          <button
            type="button"
            onClick={onOpenApiModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#C83E2B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#B03423]"
          >
            <KeyRound className="h-3.5 w-3.5" />
            Configure OMDb Key
          </button>
        )}

        {dataMode !== 'demo' && onSwitchToDemo && (
          <button
            type="button"
            onClick={onSwitchToDemo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DAD2C3] bg-[#F5F2EB] px-4 py-2.5 text-xs font-medium text-[#161513] hover:border-[#161513]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#C83E2B]" />
            Use Sample Archive
          </button>
        )}
      </div>
    </section>
  );
}

export function WelcomeEmptyState({ onQuickSearch }) {
  return (
    <section className="paper-card mx-auto max-w-2xl rounded-2xl p-10 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl border border-[#DAD2C3] bg-[#F5F2EB] text-[#C83E2B]">
        <Film className="h-6 w-6" />
      </div>
      <h3 className="font-display mt-4 text-2xl font-bold text-[#161513]">
        Start Exploring the Cinema Archive
      </h3>
      <p className="mt-2 text-sm text-[#5C5850]">
        Search any movie, TV series, episode, or IMDb ID above to inspect ratings, high-res posters, plot synopses, and build your Favorites list.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {['Dune', 'The Dark Knight', 'Blade Runner', 'Parasite'].map((title) => (
          <button
            key={title}
            type="button"
            onClick={() => onQuickSearch(title)}
            className="rounded-lg border border-[#DAD2C3] bg-[#F5F2EB] px-4 py-2 text-xs font-medium text-[#161513] transition-colors hover:border-[#C83E2B] hover:bg-[#C83E2B] hover:text-white"
          >
            Search “{title}”
          </button>
        ))}
      </div>
    </section>
  );
}
