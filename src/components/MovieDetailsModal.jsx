import { useEffect, useState } from 'react';
import {
  Award,
  Building2,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  DollarSign,
  ExternalLink,
  Flame,
  Globe,
  Heart,
  Maximize2,
  RefreshCw,
  Star,
  Tv,
  Users,
  X,
} from 'lucide-react';
import PosterImage from './PosterImage.jsx';
import {
  cleanField,
  normalizePosterUrl,
  parseRatings,
  splitListField,
} from '../utils/movieHelpers.js';

function RatingTile({
  title,
  valueDisplay,
  subtitle,
  percent,
  cardClass,
  accentClass,
  barTrackClass,
  barClass,
  icon,
}) {
  return (
    <div className={`flex flex-col justify-between rounded-xl border p-3.5 ${cardClass}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C5850]">
          {title}
        </span>
        {icon}
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-2">
        <span className={`font-mono-tabular text-2xl font-bold ${accentClass}`}>
          {valueDisplay || 'N/A'}
        </span>
        {subtitle && (
          <span className="truncate font-mono-tabular text-[11px] text-[#5C5850]">
            {subtitle}
          </span>
        )}
      </div>
      <div className={`mt-2.5 h-1.5 w-full overflow-hidden rounded-full ${barTrackClass}`}>
        <div
          className={`h-full rounded-full transition-all duration-500 ${barClass}`}
          style={{ width: `${percent ?? 0}%` }}
        />
      </div>
    </div>
  );
}

function MovieDetailsDialog({
  movie,
  isLoading,
  error,
  isFavorite,
  onToggleFavorite,
  onClose,
  onRetry,
  canNavigatePrev,
  canNavigateNext,
  onNavigatePrev,
  onNavigateNext,
}) {
  const [posterZoomed, setPosterZoomed] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        if (posterZoomed) setPosterZoomed(false);
        else onClose();
      } else if (!posterZoomed && event.key === 'ArrowLeft' && canNavigatePrev) {
        onNavigatePrev?.();
      } else if (!posterZoomed && event.key === 'ArrowRight' && canNavigateNext) {
        onNavigateNext?.();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [posterZoomed, onClose, canNavigatePrev, canNavigateNext, onNavigatePrev, onNavigateNext]);

  const ratings = parseRatings(movie);
  const genres = splitListField(movie.Genre);
  const actors = splitListField(movie.Actors);
  const posterUrl = normalizePosterUrl(movie.Poster);
  const rated = cleanField(movie.Rated);
  const runtime = cleanField(movie.Runtime);
  const released = cleanField(movie.Released);
  const plot = cleanField(movie.Plot);
  const director = cleanField(movie.Director);
  const writer = cleanField(movie.Writer);
  const awards = cleanField(movie.Awards);
  const boxOffice = cleanField(movie.BoxOffice);
  const production = cleanField(movie.Production);
  const language = cleanField(movie.Language);
  const country = cleanField(movie.Country);
  const totalSeasons = cleanField(movie.totalSeasons);

  const metaColors = {
    favorable: { text: 'text-[#256B4E]', bar: 'bg-[#256B4E]', label: 'Universal Acclaim' },
    mixed: { text: 'text-[#9E6307]', bar: 'bg-[#9E6307]', label: 'Mixed / Average' },
    unfavorable: { text: 'text-[#C83E2B]', bar: 'bg-[#C83E2B]', label: 'Unfavorable' },
  };
  const metaStyle = ratings.metacritic.tier
    ? metaColors[ratings.metacritic.tier]
    : { text: 'text-[#5C5850]', bar: 'bg-[#CEC5B4]', label: 'Unscored' };

  const rtColors = {
    certified: { text: 'text-[#C83E2B]', bar: 'bg-[#C83E2B]', label: 'Certified Fresh' },
    fresh: { text: 'text-[#256B4E]', bar: 'bg-[#256B4E]', label: 'Fresh' },
    rotten: { text: 'text-[#9E6307]', bar: 'bg-[#9E6307]', label: 'Rotten' },
  };
  const rtStyle = ratings.rottenTomatoes.status
    ? rtColors[ratings.rottenTomatoes.status]
    : { text: 'text-[#5C5850]', bar: 'bg-[#CEC5B4]', label: 'Unscored' };

  async function handleCopyId() {
    try {
      await navigator.clipboard.writeText(movie.imdbID);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="movie-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#161513]/65 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-[#CEC5B4] bg-[#FFFDF9] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#DAD2C3] bg-[#F5F2EB]/95 px-5 py-3.5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-2">
            <span className="rounded bg-[#161513] px-2.5 py-0.5 font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#FAF8F5]">
              {movie.Type || 'movie'}
            </span>
            <button
              type="button"
              onClick={handleCopyId}
              className="inline-flex items-center gap-1.5 rounded border border-[#CEC5B4] bg-[#FFFDF9] px-2.5 py-0.5 font-mono-tabular text-[11px] text-[#5C5850] transition-colors hover:border-[#161513] hover:text-[#161513]"
              title="Copy IMDb ID"
            >
              <span>{movie.imdbID}</span>
              {copiedId ? (
                <Check className="h-3 w-3 text-[#256B4E]" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {(canNavigatePrev || canNavigateNext) && (
              <div className="flex items-center gap-1 rounded-lg border border-[#DAD2C3] bg-[#FFFDF9] p-0.5">
                <button
                  type="button"
                  onClick={onNavigatePrev}
                  disabled={!canNavigatePrev}
                  aria-label="Previous movie"
                  className="rounded p-1.5 text-[#5C5850] transition-colors hover:bg-[#EBE5D8] hover:text-[#161513] disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onNavigateNext}
                  disabled={!canNavigateNext}
                  aria-label="Next movie"
                  className="rounded p-1.5 text-[#5C5850] transition-colors hover:bg-[#EBE5D8] hover:text-[#161513] disabled:opacity-35"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close movie details"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#CEC5B4] bg-[#FFFDF9] text-[#161513] transition-colors hover:bg-[#EBE5D8]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative grid gap-8 p-5 sm:p-8 lg:grid-cols-[290px_1fr]">
          {/* Left column: Poster & Primary Actions */}
          <div className="flex flex-col gap-3.5">
            <div className="group relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-[#DAD2C3] shadow-md">
              <PosterImage
                poster={movie.Poster}
                title={movie.Title}
                year={movie.Year}
                type={movie.Type}
                imdbID={movie.imdbID}
                className="h-full w-full"
              />
              {posterUrl && (
                <button
                  type="button"
                  onClick={() => setPosterZoomed(true)}
                  aria-label="Enlarge poster"
                  className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-md border border-white/20 bg-[#161513]/85 px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-[#C83E2B]"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Expand Poster</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => onToggleFavorite(movie)}
              className={`flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold transition-colors ${
                isFavorite
                  ? 'border-[#C83E2B] bg-[#C83E2B]/10 text-[#C83E2B] hover:bg-[#C83E2B]/15'
                  : 'border-[#C83E2B] bg-[#C83E2B] text-white hover:bg-[#B03423]'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-[#C83E2B] text-[#C83E2B]' : ''}`} />
              <span>{isFavorite ? 'Saved in Favorites' : 'Add to Favorites'}</span>
            </button>

            <a
              href={`https://www.imdb.com/title/${movie.imdbID}/`}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#DAD2C3] bg-[#F5F2EB] px-4 py-2.5 text-xs font-semibold text-[#161513] transition-colors hover:border-[#161513]"
            >
              <span>View on IMDb</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Right column: Title, Ratings, Plot, Credits */}
          <div className="space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C5850]">
                <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-[#161513]">
                  <Calendar className="h-3.5 w-3.5 text-[#C83E2B]" />
                  {cleanField(movie.Year, '—')}
                </span>
                {rated && (
                  <span className="rounded border border-[#CEC5B4] bg-[#F5F2EB] px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-[#161513]">
                    {rated}
                  </span>
                )}
                {runtime && (
                  <span className="inline-flex items-center gap-1 font-mono-tabular">
                    <Clock className="h-3.5 w-3.5 text-[#5C5850]" />
                    {runtime}
                  </span>
                )}
                {totalSeasons && (
                  <span className="inline-flex items-center gap-1 font-mono-tabular">
                    <Tv className="h-3.5 w-3.5 text-[#5C5850]" />
                    {totalSeasons} Seasons
                  </span>
                )}
                {released && <span>• Released {released}</span>}
              </div>

              <h2
                id="movie-detail-title"
                className="font-display mt-3 text-3xl font-bold leading-tight text-[#161513] sm:text-4xl"
              >
                {movie.Title}
              </h2>

              {genres.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {genres.map((genre) => (
                    <span
                      key={genre}
                      className="rounded-md border border-[#DAD2C3] bg-[#F5F2EB] px-2.5 py-1 text-xs font-medium text-[#161513]"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {error && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C83E2B]/40 bg-[#C83E2B]/8 p-4 text-xs text-[#161513]">
                <div>
                  <p className="font-semibold text-[#C83E2B]">{error.title}</p>
                  <p className="mt-0.5 text-[#5C5850]">{error.description}</p>
                </div>
                {onRetry && (
                  <button
                    type="button"
                    onClick={onRetry}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DAD2C3] bg-[#FFFDF9] px-3 py-1.5 font-medium hover:border-[#161513]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Retry
                  </button>
                )}
              </div>
            )}

            {/* Ratings Dashboard */}
            <section aria-label="Movie Ratings">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#5C5850]">
                Critical &amp; Audience Ratings
              </h3>
              {isLoading ? (
                <div className="grid gap-3 sm:grid-cols-3">
                  {[1, 2, 3].map((slot) => (
                    <div
                      key={slot}
                      className="skeleton-shimmer h-24 rounded-xl border border-[#DAD2C3]"
                    />
                  ))}
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-3">
                  <RatingTile
                    title="IMDb"
                    valueDisplay={ratings.imdb.display ? `${ratings.imdb.display}/10` : null}
                    subtitle={ratings.imdb.votes ? `${ratings.imdb.votes} votes` : 'No votes'}
                    percent={ratings.imdb.percent}
                    cardClass="border-[#DEC48C] bg-[#FBF3DF]"
                    accentClass={ratings.imdb.display ? 'text-[#9A5B06]' : 'text-[#5C5850]'}
                    barTrackClass="bg-[#EBD9AF]"
                    barClass="bg-[#B87D14]"
                    icon={<Star className="h-4 w-4 fill-[#B87D14] text-[#B87D14]" />}
                  />
                  <RatingTile
                    title="Rotten Tomatoes"
                    valueDisplay={ratings.rottenTomatoes.display}
                    subtitle={rtStyle.label}
                    percent={ratings.rottenTomatoes.score}
                    cardClass="border-[#E5B6AE] bg-[#FBECE9]"
                    accentClass={rtStyle.text}
                    barTrackClass="bg-[#F0D2CC]"
                    barClass={rtStyle.bar}
                    icon={<Flame className={`h-4 w-4 ${rtStyle.text}`} />}
                  />
                  <RatingTile
                    title="Metacritic"
                    valueDisplay={
                      ratings.metacritic.display ? `${ratings.metacritic.display}/100` : null
                    }
                    subtitle={metaStyle.label}
                    percent={ratings.metacritic.score}
                    cardClass="border-[#B4D6C4] bg-[#E9F4EE]"
                    accentClass={metaStyle.text}
                    barTrackClass="bg-[#CBE3D6]"
                    barClass={metaStyle.bar}
                    icon={
                      <span className="rounded bg-[#1F5E43] px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-white">
                        MC
                      </span>
                    }
                  />
                </div>
              )}

              {!isLoading &&
                ratings.allSources.some(
                  (s) =>
                    s.rawSource !== 'Internet Movie Database' &&
                    s.rawSource !== 'Rotten Tomatoes' &&
                    s.rawSource !== 'Metacritic',
                ) && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {ratings.allSources
                      .filter(
                        (s) =>
                          s.rawSource !== 'Internet Movie Database' &&
                          s.rawSource !== 'Rotten Tomatoes' &&
                          s.rawSource !== 'Metacritic',
                      )
                      .map((extra) => (
                        <span
                          key={extra.rawSource}
                          className="rounded-md border border-[#DAD2C3] bg-[#F5F2EB] px-3 py-1 text-xs text-[#5C5850]"
                        >
                          {extra.source}:{' '}
                          <strong className="font-mono-tabular text-[#161513]">
                            {extra.value}
                          </strong>
                        </span>
                      ))}
                  </div>
                )}
            </section>

            {/* Plot Synopsis */}
            <section>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#5C5850]">
                Synopsis
              </h3>
              {isLoading ? (
                <div className="space-y-2">
                  <div className="skeleton-shimmer h-4 w-full rounded" />
                  <div className="skeleton-shimmer h-4 w-11/12 rounded" />
                  <div className="skeleton-shimmer h-4 w-3/4 rounded" />
                </div>
              ) : (
                <p className="text-sm leading-relaxed text-[#2C2A26] sm:text-[15px]">
                  {plot || 'No full synopsis has been archived on OMDb for this release.'}
                </p>
              )}
            </section>

            {/* Awards */}
            {awards && (
              <div className="flex items-start gap-3 rounded-xl border border-[#D8C59E] bg-[#FBF6E8] p-4">
                <Award className="mt-0.5 h-5 w-5 shrink-0 text-[#9E6307]" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#9E6307]">
                    Awards &amp; Recognition
                  </p>
                  <p className="mt-0.5 text-sm text-[#161513]">{awards}</p>
                </div>
              </div>
            )}

            {/* Credits & Production Details */}
            {!isLoading && (
              <section className="grid gap-4 rounded-xl border border-[#DAD2C3] bg-[#F5F2EB] p-4 sm:grid-cols-2">
                {director && (
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C5850]">
                      Director
                    </span>
                    <p className="mt-1 text-sm font-semibold text-[#161513]">{director}</p>
                  </div>
                )}

                {writer && (
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C5850]">
                      Writers
                    </span>
                    <p className="mt-1 text-sm text-[#2C2A26]">{writer}</p>
                  </div>
                )}

                {actors.length > 0 && (
                  <div className="sm:col-span-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5C5850]">
                      <Users className="h-3.5 w-3.5 text-[#C83E2B]" />
                      Cast
                    </span>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {actors.map((actor) => (
                        <span
                          key={actor}
                          className="rounded-md border border-[#DAD2C3] bg-[#FFFDF9] px-2.5 py-1 text-xs font-medium text-[#161513]"
                        >
                          {actor}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {(language || country) && (
                  <div className="flex items-start gap-2">
                    <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#5C5850]" />
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C5850]">
                        Origin &amp; Language
                      </span>
                      <p className="mt-0.5 text-xs text-[#2C2A26]">
                        {[country, language].filter(Boolean).join(' • ')}
                      </p>
                    </div>
                  </div>
                )}

                {(boxOffice || production) && (
                  <div className="flex items-start gap-2">
                    {boxOffice ? (
                      <DollarSign className="mt-0.5 h-4 w-4 shrink-0 text-[#256B4E]" />
                    ) : (
                      <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5C5850]" />
                    )}
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C5850]">
                        {boxOffice ? 'Box Office & Studio' : 'Production'}
                      </span>
                      <p className="mt-0.5 text-xs text-[#2C2A26]">
                        {[boxOffice, production].filter(Boolean).join(' • ')}
                      </p>
                    </div>
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </div>

      {/* Poster Lightbox (darkroom viewer) */}
      {posterZoomed && posterUrl && (
        <div
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-3 bg-[#161513]/95 p-4 backdrop-blur-sm"
          onClick={() => setPosterZoomed(false)}
        >
          <button
            type="button"
            onClick={() => setPosterZoomed(false)}
            aria-label="Close enlarged poster"
            className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white hover:bg-[#C83E2B]"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={posterUrl}
            alt={`${movie.Title} enlarged poster`}
            className="max-h-[84vh] max-w-full rounded-xl border border-white/15 object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          <p className="font-mono-tabular text-xs text-[#E5E0D5]">
            {movie.Title} ({movie.Year}) • {movie.imdbID}
          </p>
        </div>
      )}
    </div>
  );
}

export default function MovieDetailsModal(props) {
  if (!props.movie) return null;
  return <MovieDetailsDialog key={props.movie.imdbID} {...props} />;
}
