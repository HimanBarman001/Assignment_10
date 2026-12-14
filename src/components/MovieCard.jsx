import { ArrowUpRight, Flame, Heart, Star } from 'lucide-react';
import PosterImage from './PosterImage.jsx';
import { cleanField, parseRatings } from '../utils/movieHelpers.js';

const TYPE_STYLES = {
  movie: {
    bar: 'bg-[#C83E2B]',
    badge: 'bg-[#C83E2B] text-white',
    link: 'text-[#C83E2B]',
    tint: 'group-hover:bg-[#F5EDE8]',
  },
  series: {
    bar: 'bg-[#244C74]',
    badge: 'bg-[#244C74] text-white',
    link: 'text-[#244C74]',
    tint: 'group-hover:bg-[#EAEFF4]',
  },
  episode: {
    bar: 'bg-[#256B4E]',
    badge: 'bg-[#256B4E] text-white',
    link: 'text-[#256B4E]',
    tint: 'group-hover:bg-[#EAF2EE]',
  },
};

export default function MovieCard({
  movie,
  enrichedMovie,
  isFavorite,
  isSelected,
  onSelect,
  onToggleFavorite,
  variant = 'grid',
}) {
  const merged = enrichedMovie ? { ...movie, ...enrichedMovie } : movie;
  const ratings = parseRatings(merged);
  const genre = cleanField(merged.Genre);
  const runtime = cleanField(merged.Runtime);
  const plot = cleanField(merged.Plot);
  const director = cleanField(merged.Director);
  const typeLabel = cleanField(merged.Type, 'movie').toLowerCase();
  const accent = TYPE_STYLES[typeLabel] || TYPE_STYLES.movie;

  if (variant === 'list') {
    return (
      <article
        className={`group flex flex-col gap-4 overflow-hidden rounded-xl border border-[#CFC5B2] bg-[#FAF7F0] p-3.5 shadow-[0_2px_10px_rgba(22,21,19,0.05)] transition-all duration-200 hover:border-[#161513] hover:bg-[#FFFDF9] hover:shadow-md sm:flex-row sm:items-center sm:p-4 ${
          isSelected ? 'border-[#C83E2B] ring-2 ring-[#C83E2B]/25' : ''
        }`}
      >
        <button
          type="button"
          onClick={() => onSelect(merged)}
          aria-label={`Open details for ${merged.Title}`}
          className="h-44 w-28 shrink-0 overflow-hidden rounded-lg border border-[#CFC5B2] bg-[#FFFDF9] p-1 sm:h-36 sm:w-24"
        >
          <PosterImage
            poster={merged.Poster}
            title={merged.Title}
            year={merged.Year}
            type={typeLabel}
            imdbID={merged.imdbID}
            className="h-full w-full rounded"
            imgClassName="transition-transform duration-300 group-hover:scale-105"
            showMetaOnFallback={false}
          />
        </button>

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span
                className={`rounded px-2 py-0.5 font-mono-tabular font-semibold uppercase ${accent.badge}`}
              >
                {typeLabel}
              </span>
              <span className="rounded border border-[#D4CAB8] bg-[#EDE6D6] px-2 py-0.5 font-mono-tabular font-semibold text-[#161513]">
                {cleanField(merged.Year, '—')}
              </span>
              {runtime && (
                <span className="font-mono-tabular text-[#5C5850]">{runtime}</span>
              )}
              <span className="font-mono-tabular text-[#78736A]">{merged.imdbID}</span>
            </div>

            <button
              type="button"
              onClick={() => onSelect(merged)}
              className="mt-1.5 text-left focus:outline-none"
            >
              <h3 className="font-display text-xl font-bold text-[#161513] transition-colors group-hover:text-[#C83E2B]">
                {merged.Title}
              </h3>
            </button>

            {(genre || director) && (
              <p className="mt-0.5 text-xs text-[#5C5850]">
                {[genre, director ? `Dir. ${director}` : null].filter(Boolean).join(' • ')}
              </p>
            )}

            {plot && (
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#3A3731]">
                {plot}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DED6C6] pt-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {ratings.imdb.display && (
                <span className="inline-flex items-center gap-1 rounded-md border border-[#DEC48C] bg-[#FBF3DF] px-2.5 py-1 font-mono-tabular text-xs font-semibold text-[#9A5B06]">
                  <Star className="h-3 w-3 fill-[#B87D14] text-[#B87D14]" />
                  {ratings.imdb.display}
                </span>
              )}
              {ratings.rottenTomatoes.display && (
                <span className="inline-flex items-center gap-1 rounded-md border border-[#E5B6AE] bg-[#FBECE9] px-2.5 py-1 font-mono-tabular text-xs font-semibold text-[#B83221]">
                  <Flame className="h-3 w-3 text-[#C83E2B]" />
                  {ratings.rottenTomatoes.display}
                </span>
              )}
              {ratings.metacritic.display && (
                <span className="inline-flex items-center gap-1 rounded-md border border-[#B4D6C4] bg-[#E9F4EE] px-2.5 py-1 font-mono-tabular text-xs font-semibold text-[#1F5E43]">
                  MC {ratings.metacritic.display}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleFavorite(merged)}
                aria-label={
                  isFavorite
                    ? `Remove ${merged.Title} from favorites`
                    : `Add ${merged.Title} to favorites`
                }
                aria-pressed={isFavorite}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  isFavorite
                    ? 'border-[#C83E2B] bg-[#C83E2B] text-white'
                    : 'border-[#CFC5B2] bg-[#FFFDF9] text-[#5C5850] hover:border-[#C83E2B] hover:text-[#C83E2B]'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} />
                <span>{isFavorite ? 'Saved' : 'Favorite'}</span>
              </button>

              <button
                type="button"
                onClick={() => onSelect(merged)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#161513] px-3 py-1.5 text-xs font-semibold text-[#FAF8F5] transition-colors hover:bg-[#C83E2B]"
              >
                <span>Details</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-xl border border-[#CFC5B2] bg-[#FFFDF9] shadow-[0_3px_10px_rgba(22,21,19,0.06)] transition-all duration-200 hover:-translate-y-1 hover:border-[#161513] hover:shadow-[0_14px_26px_-10px_rgba(22,21,19,0.18)] ${
        isSelected ? 'border-[#C83E2B] ring-2 ring-[#C83E2B]/30' : ''
      }`}
    >
      {/* Top format color bar */}
      <div className={`h-1 w-full ${accent.bar}`} />

      {/* Framed matboard poster area */}
      <div className="relative bg-[#F7F3EA] p-2">
        <div className="relative aspect-[2/3] w-full overflow-hidden rounded-lg border border-[#D4CAB8] bg-[#EBE5D8]">
          <button
            type="button"
            onClick={() => onSelect(merged)}
            aria-label={`Open details for ${merged.Title}`}
            className="block h-full w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C83E2B]"
          >
            <PosterImage
              poster={merged.Poster}
              title={merged.Title}
              year={merged.Year}
              type={typeLabel}
              imdbID={merged.imdbID}
              className="h-full w-full"
              imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
              showMetaOnFallback
            />
          </button>

          <div className="pointer-events-none absolute top-2 left-2 flex flex-wrap items-center gap-1">
            <span
              className={`rounded px-2 py-0.5 font-mono-tabular text-[10px] font-semibold uppercase tracking-wider shadow-sm ${accent.badge}`}
            >
              {typeLabel}
            </span>
            <span className="rounded border border-[#CFC5B2] bg-[#FAF6EC]/95 px-2 py-0.5 font-mono-tabular text-[10px] font-semibold text-[#161513] shadow-sm">
              {cleanField(merged.Year, '—')}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleFavorite(merged)}
            aria-label={
              isFavorite
                ? `Remove ${merged.Title} from favorites`
                : `Add ${merged.Title} to favorites`
            }
            aria-pressed={isFavorite}
            className={`absolute top-2 right-2 z-20 flex h-8 w-8 items-center justify-center rounded-full border shadow-sm transition-colors ${
              isFavorite
                ? 'border-[#C83E2B] bg-[#C83E2B] text-white hover:bg-[#B03423]'
                : 'border-[#CFC5B2] bg-[#FFFDF9]/95 text-[#161513] hover:border-[#C83E2B] hover:text-[#C83E2B]'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>

          {ratings.imdb.display && (
            <div className="pointer-events-none absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md border border-white/15 bg-[#161513]/90 px-2 py-1 text-[#FAF8F5] shadow-sm">
              <Star className="h-3 w-3 fill-[#F0B429] text-[#F0B429]" />
              <span className="font-mono-tabular text-xs font-semibold">
                {ratings.imdb.display}
              </span>
              {ratings.rottenTomatoes.display && (
                <span className="border-l border-white/20 pl-1.5 font-mono-tabular text-[11px] text-[#E5E0D5]">
                  {ratings.rottenTomatoes.display}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Warm tinted metadata footer */}
      <button
        type="button"
        onClick={() => onSelect(merged)}
        aria-label={`View details for ${merged.Title}`}
        className={`flex flex-1 flex-col justify-between border-t border-[#DED6C6] bg-[#EFE8D9] p-3.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C83E2B] ${accent.tint}`}
      >
        <div>
          <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-[#161513] transition-colors group-hover:text-[#C83E2B]">
            {merged.Title}
          </h3>
          {genre && (
            <p className="mt-1 line-clamp-1 text-xs text-[#5C5850]">{genre}</p>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-[#D6CCB9] pt-2 text-xs">
          <span className="font-mono-tabular text-[11px] text-[#5C5850]">
            {runtime ? `${runtime} • ${merged.imdbID}` : merged.imdbID}
          </span>
          <span className={`inline-flex items-center gap-0.5 font-semibold ${accent.link}`}>
            Details
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </button>
    </article>
  );
}
