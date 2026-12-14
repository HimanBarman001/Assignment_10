import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  Clapperboard,
  Database,
  Eye,
  KeyRound,
  Layers,
  LayoutGrid,
  List,
  Loader2,
  Sparkles,
} from 'lucide-react';
import ApiKeyModal from './components/ApiKeyModal.jsx';
import FavoritesDrawer from './components/FavoritesDrawer.jsx';
import FavoritesView from './components/FavoritesView.jsx';
import {
  ErrorState,
  ResultsSkeletonGrid,
  WelcomeEmptyState,
} from './components/FeedbackStates.jsx';
import Header from './components/Header.jsx';
import HeroSpotlight from './components/HeroSpotlight.jsx';
import MovieCard from './components/MovieCard.jsx';
import MovieDetailsModal from './components/MovieDetailsModal.jsx';
import Pagination from './components/Pagination.jsx';
import SearchBar from './components/SearchBar.jsx';
import Toast from './components/Toast.jsx';
import {
  enrichMoviesWithDetails,
  getCachedMovieDetail,
  getEnvApiKey,
  getMovieDetails,
  searchMovies,
} from './services/omdbApi.js';
import {
  loadDataMode,
  loadDetailCache,
  loadFavorites,
  loadRecentSearches,
  loadStoredApiKey,
  pushRecentSearch,
  removeRecentSearch,
  saveDataMode,
  saveFavorites,
  saveStoredApiKey,
} from './services/storage.js';
import {
  formatErrorMessage,
  getPaginationMeta,
  validateYearInput,
} from './utils/movieHelpers.js';

function getInitialApiConfig() {
  const storedKey = loadStoredApiKey();
  const envKey = getEnvApiKey();
  const apiKey = storedKey || envKey || '';
  const storedMode = loadDataMode();

  if (storedMode === 'live' && apiKey) {
    return { apiKey, mode: 'live' };
  }
  if (storedMode === 'demo') {
    return { apiKey, mode: 'demo' };
  }
  return {
    apiKey,
    mode: apiKey ? 'live' : 'demo',
  };
}

export default function App() {
  const initialConfig = useMemo(() => getInitialApiConfig(), []);

  const [apiKey, setApiKey] = useState(initialConfig.apiKey);
  const [dataMode, setDataMode] = useState(initialConfig.mode);
  const [activeTab, setActiveTab] = useState('explore');
  const [isApiModalOpen, setIsApiModalOpen] = useState(false);

  // Layout & UI state
  const [showSpotlight, setShowSpotlight] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [pageSort, setPageSort] = useState('default');

  // Search & Pagination state
  const [queryInput, setQueryInput] = useState(
    initialConfig.mode === 'live' ? 'Dune' : '*',
  );
  const [activeQuery, setActiveQuery] = useState(
    initialConfig.mode === 'live' ? 'Dune' : '*',
  );
  const [typeFilter, setTypeFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [results, setResults] = useState([]);
  const [totalResults, setTotalResults] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Detail cache & enrichment map
  const [detailMap, setDetailMap] = useState(() => loadDetailCache());
  const [isEnrichingPage, setIsEnrichingPage] = useState(false);

  // Movie Details modal & active selection
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(null);
  const [navigationList, setNavigationList] = useState([]);

  // Favorites & Recent Searches
  const [favorites, setFavorites] = useState(() => loadFavorites());
  const [recentSearches, setRecentSearches] = useState(() => loadRecentSearches());
  const [toast, setToast] = useState(null);

  const searchAbortRef = useRef(null);
  const detailAbortRef = useRef(null);
  const enrichAbortRef = useRef(null);
  const toastTimerRef = useRef(null);
  const resultsTopRef = useRef(null);

  const showToast = useCallback((message, tone = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, tone });
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  const favoriteIds = useMemo(
    () => new Set(favorites.map((item) => item.imdbID)),
    [favorites],
  );

  const runSearch = useCallback(
    async ({
      query,
      page = 1,
      type = typeFilter,
      year = yearFilter,
      modeOverride,
      keyOverride,
      recordHistory = true,
      scrollToResults = false,
    }) => {
      const targetMode = modeOverride ?? dataMode;
      const targetKey = keyOverride ?? apiKey;
      const trimmed = String(query ?? '').trim();

      const yearCheck = validateYearInput(year);
      if (!yearCheck.valid) return;

      if (targetMode === 'live' && !trimmed) {
        setResults([]);
        setTotalResults(0);
        setSearchError(null);
        setHasSearched(false);
        return;
      }

      searchAbortRef.current?.abort();
      enrichAbortRef.current?.abort();
      setIsEnrichingPage(false);

      const controller = new AbortController();
      searchAbortRef.current = controller;

      setIsSearching(true);
      setSearchError(null);
      setHasSearched(true);
      setActiveQuery(trimmed || '*');
      setCurrentPage(page);

      try {
        const data = await searchMovies({
          query: trimmed || '*',
          page,
          type,
          year: yearCheck.value,
          apiKey: targetKey,
          mode: targetMode,
          signal: controller.signal,
        });

        setResults(data.items);
        setTotalResults(data.totalResults);

        if (data.directMatch) {
          setDetailMap((prev) => ({
            ...prev,
            [data.directMatch.imdbID]: data.directMatch,
          }));
        }

        if (recordHistory && trimmed && trimmed !== '*') {
          setRecentSearches(pushRecentSearch(trimmed));
        }

        if (scrollToResults && resultsTopRef.current) {
          resultsTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
        setResults([]);
        setTotalResults(0);
        setSearchError(formatErrorMessage(err));
      } finally {
        if (searchAbortRef.current === controller) {
          setIsSearching(false);
        }
      }
    },
    [apiKey, dataMode, typeFilter, yearFilter],
  );

  // Initial catalog load on mount
  useEffect(() => {
    const timerId = window.setTimeout(() => {
      runSearch({
        query: initialConfig.mode === 'live' ? 'Dune' : '*',
        page: 1,
        type: '',
        year: '',
        modeOverride: initialConfig.mode,
        keyOverride: initialConfig.apiKey,
        recordHistory: false,
      });
    }, 0);

    return () => {
      window.clearTimeout(timerId);
      searchAbortRef.current?.abort();
      detailAbortRef.current?.abort();
      enrichAbortRef.current?.abort();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadMovieDetails = useCallback(
    async (movie, contextItems) => {
      if (!movie?.imdbID) return;

      if (Array.isArray(contextItems) && contextItems.length > 0) {
        setNavigationList(contextItems);
      }

      const cached = detailMap[movie.imdbID] || getCachedMovieDetail(movie.imdbID);
      const initialView = cached ? { ...movie, ...cached } : movie;
      setSelectedMovie(initialView);
      setDetailError(null);

      const hasFullInfo = Boolean(
        initialView.Plot &&
          initialView.Plot !== 'N/A' &&
          Array.isArray(initialView.Ratings),
      );
      if (hasFullInfo && (dataMode === 'demo' || cached)) {
        setDetailLoading(false);
        return;
      }

      detailAbortRef.current?.abort();
      const controller = new AbortController();
      detailAbortRef.current = controller;
      setDetailLoading(true);

      try {
        const full = await getMovieDetails({
          imdbID: movie.imdbID,
          apiKey,
          mode: dataMode,
          plot: 'full',
          signal: controller.signal,
        });

        setDetailMap((prev) => ({ ...prev, [full.imdbID]: full }));
        setSelectedMovie(full);

        setFavorites((prev) =>
          prev.some((item) => item.imdbID === full.imdbID)
            ? prev.map((item) =>
                item.imdbID === full.imdbID
                  ? { ...full, _favoritedAt: item._favoritedAt }
                  : item,
              )
            : prev,
        );
      } catch (err) {
        if (err?.name === 'AbortError') return;
        setDetailError(formatErrorMessage(err));
      } finally {
        if (detailAbortRef.current === controller) {
          setDetailLoading(false);
        }
      }
    },
    [apiKey, dataMode, detailMap],
  );

  const handleToggleFavorite = useCallback(
    async (movie) => {
      if (!movie?.imdbID) return;

      const exists = favoriteIds.has(movie.imdbID);
      if (exists) {
        setFavorites((prev) => prev.filter((item) => item.imdbID !== movie.imdbID));
        showToast(`Removed "${movie.Title}" from Favorites`, 'info');
        return;
      }

      const cached = detailMap[movie.imdbID] || getCachedMovieDetail(movie.imdbID);
      const merged = { ...(cached || {}), ...movie, _favoritedAt: Date.now() };
      setFavorites((prev) => [merged, ...prev]);
      showToast(`Added "${movie.Title}" to Favorites`, 'favorite');

      if (dataMode === 'live' && apiKey && !merged.Plot) {
        try {
          const full = await getMovieDetails({
            imdbID: movie.imdbID,
            apiKey,
            mode: 'live',
            plot: 'full',
          });
          setDetailMap((prev) => ({ ...prev, [full.imdbID]: full }));
          setFavorites((prev) =>
            prev.map((item) =>
              item.imdbID === full.imdbID
                ? { ...full, _favoritedAt: item._favoritedAt }
                : item,
            ),
          );
        } catch {
          // Keep summary favorite intact if background enrichment fails.
        }
      }
    },
    [apiKey, dataMode, detailMap, favoriteIds, showToast],
  );

  const handleEnrichCurrentPage = useCallback(async () => {
    if (results.length === 0 || isEnrichingPage) return;

    enrichAbortRef.current?.abort();
    const controller = new AbortController();
    enrichAbortRef.current = controller;
    setIsEnrichingPage(true);

    try {
      await enrichMoviesWithDetails({
        items: results,
        apiKey,
        mode: dataMode,
        signal: controller.signal,
        concurrency: 4,
        onMovieLoaded: (detail) => {
          setDetailMap((prev) => ({ ...prev, [detail.imdbID]: detail }));
        },
      });
      showToast('Loaded ratings and details for current page');
    } finally {
      if (enrichAbortRef.current === controller) {
        setIsEnrichingPage(false);
      }
    }
  }, [apiKey, dataMode, isEnrichingPage, results, showToast]);

  const handleSaveApiConfig = useCallback(
    ({ apiKey: nextKey, mode: nextMode }) => {
      saveStoredApiKey(nextKey);
      saveDataMode(nextMode);
      setApiKey(nextKey);
      setDataMode(nextMode);

      const defaultQuery =
        nextMode === 'live'
          ? queryInput === '*' || !queryInput.trim()
            ? 'Dune'
            : queryInput
          : queryInput || '*';

      setQueryInput(defaultQuery);
      runSearch({
        query: defaultQuery,
        page: 1,
        type: typeFilter,
        year: yearFilter,
        modeOverride: nextMode,
        keyOverride: nextKey,
        recordHistory: false,
      });

      showToast(
        nextMode === 'live'
          ? 'Connected to Live OMDb API'
          : 'Switched to Sample Archive Mode',
      );
    },
    [queryInput, runSearch, showToast, typeFilter, yearFilter],
  );

  const handleTypeChange = (nextType) => {
    setTypeFilter(nextType);
    if (hasSearched) {
      runSearch({
        query: queryInput || activeQuery,
        page: 1,
        type: nextType,
        year: yearFilter,
        recordHistory: false,
      });
    }
  };

  const handleYearChange = (nextYear) => {
    setYearFilter(nextYear);
    if (hasSearched && (nextYear === '' || validateYearInput(nextYear).valid)) {
      runSearch({
        query: queryInput || activeQuery,
        page: 1,
        type: typeFilter,
        year: nextYear,
        recordHistory: false,
      });
    }
  };

  const handleResetFilters = () => {
    setTypeFilter('');
    setYearFilter('');
    const targetQuery = queryInput.trim() || (dataMode === 'demo' ? '*' : 'Dune');
    setQueryInput(targetQuery);
    runSearch({
      query: targetQuery,
      page: 1,
      type: '',
      year: '',
      recordHistory: false,
    });
  };

  const handleQuickSearch = (term) => {
    setActiveTab('explore');
    setQueryInput(term);
    runSearch({
      query: term,
      page: 1,
      type: typeFilter,
      year: yearFilter,
      recordHistory: term !== '*',
    });
  };

  const displayedResults = useMemo(() => {
    if (pageSort === 'default') return results;
    const copy = [...results];
    if (pageSort === 'year-desc') {
      copy.sort((a, b) => (Number.parseInt(b.Year, 10) || 0) - (Number.parseInt(a.Year, 10) || 0));
    } else if (pageSort === 'year-asc') {
      copy.sort((a, b) => (Number.parseInt(a.Year, 10) || 0) - (Number.parseInt(b.Year, 10) || 0));
    } else if (pageSort === 'title') {
      copy.sort((a, b) => (a.Title || '').localeCompare(b.Title || ''));
    }
    return copy;
  }, [results, pageSort]);

  const spotlightMovie = useMemo(() => {
    if (!showSpotlight || results.length === 0) return null;
    const first = results[0];
    return detailMap[first.imdbID] ? { ...first, ...detailMap[first.imdbID] } : first;
  }, [showSpotlight, results, detailMap]);

  const selectedIndex = useMemo(() => {
    if (!selectedMovie || navigationList.length === 0) return -1;
    return navigationList.findIndex((item) => item.imdbID === selectedMovie.imdbID);
  }, [navigationList, selectedMovie]);

  const paginationMeta = getPaginationMeta(totalResults, currentPage);
  const allCurrentPageEnriched =
    results.length > 0 &&
    results.every((item) => Boolean(detailMap[item.imdbID]?.imdbRating || item.imdbRating));

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        favoritesCount={favorites.length}
        dataMode={dataMode}
        apiKey={apiKey}
        onOpenApiModal={() => setIsApiModalOpen(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {activeTab === 'explore' ? (
          <>
            {/* Editorial Header + Mode Badge */}
            <section className="flex flex-col justify-between gap-4 border-b border-[#DAD2C3] pb-5 md:flex-row md:items-end">
              <div>
                <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C83E2B]">
                  OMDb Film Index • Assignment 10
                </p>
                <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-[#161513] sm:text-4xl">
                  Discover Cinema, Ratings &amp; Curated Favorites
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!showSpotlight && results.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowSpotlight(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DAD2C3] bg-[#FFFDF9] px-3 py-2 text-xs font-medium text-[#5C5850] transition-colors hover:border-[#161513] hover:text-[#161513]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Show Spotlight</span>
                  </button>
                )}

                {dataMode === 'demo' && (
                  <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#DAD2C3] bg-[#FFFDF9] px-3.5 py-2 text-xs text-[#161513]">
                    <Sparkles className="h-4 w-4 shrink-0 text-[#C83E2B]" />
                    <span>
                      <strong>Sample Archive</strong> (26 titles)
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsApiModalOpen(true)}
                      className="inline-flex items-center gap-1 font-semibold text-[#C83E2B] underline-offset-2 hover:underline"
                    >
                      <KeyRound className="h-3 w-3" />
                      Connect OMDb Key
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* Featured Spotlight Banner */}
            {!isSearching && !searchError && spotlightMovie && (
              <HeroSpotlight
                movie={spotlightMovie}
                isFavorite={favoriteIds.has(spotlightMovie.imdbID)}
                onInspect={(item) => loadMovieDetails(item, displayedResults)}
                onToggleFavorite={handleToggleFavorite}
                onDismiss={() => setShowSpotlight(false)}
              />
            )}

            <SearchBar
              query={queryInput}
              onQueryChange={setQueryInput}
              typeFilter={typeFilter}
              onTypeFilterChange={handleTypeChange}
              yearFilter={yearFilter}
              onYearFilterChange={handleYearChange}
              onSearchSubmit={() =>
                runSearch({
                  query: queryInput,
                  page: 1,
                  type: typeFilter,
                  year: yearFilter,
                })
              }
              onQuickSearch={handleQuickSearch}
              onResetFilters={handleResetFilters}
              recentSearches={recentSearches}
              onRemoveRecent={(term) => setRecentSearches(removeRecentSearch(term))}
              dataMode={dataMode}
              isLoading={isSearching}
            />

            {/* Persistent Quick-Select Favorites Bar */}
            <FavoritesDrawer
              favorites={favorites}
              selectedMovieId={selectedMovie?.imdbID}
              onSelectFavorite={(fav) => loadMovieDetails(fav, favorites)}
              onRemoveFavorite={handleToggleFavorite}
              onOpenFavoritesTab={() => setActiveTab('favorites')}
            />

            {/* Results Section */}
            <section ref={resultsTopRef} id="results-section" className="space-y-4">
              {hasSearched && !isSearching && !searchError && results.length > 0 && (
                <div className="paper-card flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C5850]">
                    <Database className="h-4 w-4 text-[#C83E2B]" />
                    <span>
                      {activeQuery === '*' ? (
                        <>
                          Showing <strong className="text-[#161513]">Sample Archive</strong>
                        </>
                      ) : (
                        <>
                          Results for{' '}
                          <strong className="text-[#161513]">“{activeQuery}”</strong>
                        </>
                      )}
                      {typeFilter && (
                        <span className="ml-1.5 rounded border border-[#DAD2C3] bg-[#F5F2EB] px-1.5 py-0.5 uppercase text-[#161513]">
                          {typeFilter}
                        </span>
                      )}
                      {yearFilter && (
                        <span className="ml-1.5 rounded border border-[#DAD2C3] bg-[#F5F2EB] px-1.5 py-0.5 font-mono-tabular text-[#161513]">
                          {yearFilter}
                        </span>
                      )}
                    </span>
                    <span className="hidden sm:inline">•</span>
                    <span className="font-mono-tabular font-semibold text-[#161513]">
                      {paginationMeta.totalCount.toLocaleString()} total matches
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#DAD2C3] bg-[#F5F2EB] px-2.5 py-1.5 text-xs text-[#5C5850]">
                      <ArrowUpDown className="h-3.5 w-3.5 text-[#C83E2B]" />
                      <select
                        value={pageSort}
                        onChange={(e) => setPageSort(e.target.value)}
                        aria-label="Sort results on current page"
                        className="bg-transparent font-semibold text-[#161513] focus:outline-none"
                      >
                        <option value="default" className="bg-[#FFFDF9]">
                          OMDb Order
                        </option>
                        <option value="year-desc" className="bg-[#FFFDF9]">
                          Year (Newest)
                        </option>
                        <option value="year-asc" className="bg-[#FFFDF9]">
                          Year (Oldest)
                        </option>
                        <option value="title" className="bg-[#FFFDF9]">
                          Title (A–Z)
                        </option>
                      </select>
                    </label>

                    <div className="flex items-center rounded-lg border border-[#DAD2C3] bg-[#F5F2EB] p-0.5">
                      <button
                        type="button"
                        onClick={() => setViewMode('grid')}
                        aria-label="Grid view"
                        className={`rounded-md p-1.5 transition-colors ${
                          viewMode === 'grid'
                            ? 'bg-[#161513] text-[#FAF8F5]'
                            : 'text-[#5C5850] hover:text-[#161513]'
                        }`}
                      >
                        <LayoutGrid className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('list')}
                        aria-label="List view"
                        className={`rounded-md p-1.5 transition-colors ${
                          viewMode === 'list'
                            ? 'bg-[#161513] text-[#FAF8F5]'
                            : 'text-[#5C5850] hover:text-[#161513]'
                        }`}
                      >
                        <List className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {dataMode === 'live' && !allCurrentPageEnriched && (
                      <button
                        type="button"
                        onClick={handleEnrichCurrentPage}
                        disabled={isEnrichingPage}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#C83E2B] bg-[#C83E2B]/10 px-3 py-1.5 text-xs font-semibold text-[#C83E2B] transition-colors hover:bg-[#C83E2B] hover:text-white disabled:opacity-60"
                      >
                        {isEnrichingPage ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Layers className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {isEnrichingPage
                            ? 'Loading Ratings…'
                            : 'Load Ratings on Cards'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {isSearching ? (
                <ResultsSkeletonGrid count={10} />
              ) : searchError ? (
                <ErrorState
                  error={searchError}
                  dataMode={dataMode}
                  onRetry={() =>
                    runSearch({
                      query: activeQuery,
                      page: currentPage,
                      type: typeFilter,
                      year: yearFilter,
                      recordHistory: false,
                    })
                  }
                  onOpenApiModal={() => setIsApiModalOpen(true)}
                  onResetFilters={handleResetFilters}
                  onSwitchToDemo={() =>
                    handleSaveApiConfig({ apiKey, mode: 'demo' })
                  }
                />
              ) : !hasSearched ? (
                <WelcomeEmptyState onQuickSearch={handleQuickSearch} />
              ) : (
                <>
                  {viewMode === 'list' ? (
                    <div className="space-y-3">
                      {displayedResults.map((movie) => (
                        <MovieCard
                          key={movie.imdbID}
                          movie={movie}
                          enrichedMovie={detailMap[movie.imdbID]}
                          isFavorite={favoriteIds.has(movie.imdbID)}
                          isSelected={selectedMovie?.imdbID === movie.imdbID}
                          variant="list"
                          onSelect={(item) => loadMovieDetails(item, displayedResults)}
                          onToggleFavorite={handleToggleFavorite}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                      {displayedResults.map((movie) => (
                        <MovieCard
                          key={movie.imdbID}
                          movie={movie}
                          enrichedMovie={detailMap[movie.imdbID]}
                          isFavorite={favoriteIds.has(movie.imdbID)}
                          isSelected={selectedMovie?.imdbID === movie.imdbID}
                          onSelect={(item) => loadMovieDetails(item, displayedResults)}
                          onToggleFavorite={handleToggleFavorite}
                        />
                      ))}
                    </div>
                  )}

                  <Pagination
                    currentPage={currentPage}
                    totalResults={totalResults}
                    isLoading={isSearching}
                    onPageChange={(nextPage) =>
                      runSearch({
                        query: activeQuery,
                        page: nextPage,
                        type: typeFilter,
                        year: yearFilter,
                        recordHistory: false,
                        scrollToResults: true,
                      })
                    }
                  />
                </>
              )}
            </section>
          </>
        ) : (
          <FavoritesView
            favorites={favorites}
            selectedMovieId={selectedMovie?.imdbID}
            onSelectFavorite={(fav, list) => loadMovieDetails(fav, list)}
            onToggleFavorite={handleToggleFavorite}
            onClearAllFavorites={() => {
              setFavorites([]);
              showToast('Cleared all favorites', 'info');
            }}
            onGoExplore={() => setActiveTab('explore')}
          />
        )}
      </main>

      <footer className="mt-14 border-t border-[#DAD2C3] bg-[#EBE5D8] py-6 text-xs text-[#5C5850]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Clapperboard className="h-4 w-4 text-[#C83E2B]" />
            <span>
              <strong className="text-[#161513]">CineVault</strong> — Built for Assignment 10 with the{' '}
              <a
                href="https://www.omdbapi.com/"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#C83E2B] hover:underline"
              >
                OMDb API
              </a>
            </span>
          </div>
          <p className="font-mono-tabular text-[#5C5850]">
            Search • Details • Ratings • Posters • Pagination • Favorites
          </p>
        </div>
      </footer>

      <MovieDetailsModal
        movie={selectedMovie}
        isLoading={detailLoading}
        error={detailError}
        isFavorite={Boolean(selectedMovie && favoriteIds.has(selectedMovie.imdbID))}
        onToggleFavorite={handleToggleFavorite}
        onClose={() => {
          detailAbortRef.current?.abort();
          setSelectedMovie(null);
          setDetailError(null);
        }}
        onRetry={() => selectedMovie && loadMovieDetails(selectedMovie, navigationList)}
        canNavigatePrev={selectedIndex > 0}
        canNavigateNext={selectedIndex >= 0 && selectedIndex < navigationList.length - 1}
        onNavigatePrev={() => {
          if (selectedIndex > 0) {
            loadMovieDetails(navigationList[selectedIndex - 1], navigationList);
          }
        }}
        onNavigateNext={() => {
          if (selectedIndex >= 0 && selectedIndex < navigationList.length - 1) {
            loadMovieDetails(navigationList[selectedIndex + 1], navigationList);
          }
        }}
      />

      <ApiKeyModal
        isOpen={isApiModalOpen}
        onClose={() => setIsApiModalOpen(false)}
        apiKey={apiKey}
        dataMode={dataMode}
        onSaveConfig={handleSaveApiConfig}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
