import { ArrowUpRight, EyeOff, Flame, Heart, Star } from 'lucide-react';
import PosterImage from './PosterImage.jsx';
import { cleanField, parseRatings } from '../utils/movieHelpers.js';

export default function HeroSpotlight({
  movie,
  isFavorite,
  onInspect,
  onToggleFavorite,
  onDismiss,
}) {
  if (!movie) return null;

  const ratings = parseRatings(movie);
  const plot = cleanField(movie.Plot);
  const director = cleanField(movie.Director);
  const genre = cleanField(movie.Genre);
  const runtime = cleanField(movie.Runtime);

  return (
    <section
      aria-label="Featured film spotlight"
      className="relative overflow-hidden rounded-2xl border border-[#2B333D] bg-[#1C222B] text-[#F5F2EB] shadow-md"
    >
      <div className="grid items-center gap-6 p-5 sm:p-7 lg:grid-cols-[1fr_184px] lg:gap-10">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-[#C83E2B] px-2.5 py-0.5 font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-white">
                Featured Selection
              </span>
              <span className="rounded border border-white/15 bg-white/10 px-2.5 py-0.5 font-mono-tabular text-[11px] uppercase text-[#E6E0D3]">
                {cleanField(movie.Type, 'movie')} • {cleanField(movie.Year, '—')}
              </span>
              {runtime && (
                <span className="font-mono-tabular text-xs text-[#B6B0A4]">
                  {runtime}
                </span>
              )}
            </div>

            {onDismiss && (
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Hide featured spotlight"
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-[#B6B0A4] transition-colors hover:bg-white/10 hover:text-white"
              >
                <EyeOff className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Hide</span>
              </button>
            )}
          </div>

          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#FAF7F0] sm:text-4xl">
              {movie.Title}
            </h2>
            {(genre || director) && (
              <p className="mt-1.5 text-xs text-[#C8C2B6] sm:text-sm">
                {[genre, director ? `Directed by ${director}` : null]
                  .filter(Boolean)
                  .join(' • ')}
              </p>
            )}
          </div>

          {plot && (
            <p className="line-clamp-2 max-w-2xl text-sm leading-relaxed text-[#E3DDD0]">
              {plot}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
            {ratings.imdb.display && (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#DEC48C]/35 bg-[#2A251B] px-3 py-1.5">
                <Star className="h-3.5 w-3.5 fill-[#F0B429] text-[#F0B429]" />
                <span className="font-mono-tabular text-xs font-semibold text-[#FAF7F0]">
                  {ratings.imdb.display}
                </span>
                <span className="text-[11px] text-[#D8CEBC]">IMDb</span>
              </div>
            )}

            {ratings.rottenTomatoes.display && (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5B6AE]/30 bg-[#2C1E1C] px-3 py-1.5">
                <Flame className="h-3.5 w-3.5 text-[#E86A58]" />
                <span className="font-mono-tabular text-xs font-semibold text-[#FAF7F0]">
                  {ratings.rottenTomatoes.display}
                </span>
                <span className="text-[11px] text-[#E6C5BF]">Rotten Tomatoes</span>
              </div>
            )}

            {ratings.metacritic.display && (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#72B696]/35 bg-[#1B2B24] px-3 py-1.5">
                <span className="font-mono-tabular text-xs font-bold text-[#7FD3AA]">
                  {ratings.metacritic.display}
                </span>
                <span className="text-[11px] text-[#B7DEC9]">Metascore</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onInspect(movie)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#F5F2EB] px-4 py-2.5 text-xs font-semibold text-[#161513] transition-colors hover:bg-white"
            >
              <span>Inspect Film Details</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(movie)}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors ${
                isFavorite
                  ? 'border-[#C83E2B] bg-[#C83E2B] text-white hover:bg-[#B03423]'
                  : 'border-white/25 bg-white/10 text-[#FAF7F0] hover:border-[#C83E2B] hover:bg-[#C83E2B]'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
              <span>{isFavorite ? 'Saved in Favorites' : 'Add to Favorites'}</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onInspect(movie)}
          aria-label={`Open spotlight details for ${movie.Title}`}
          className="group hidden aspect-[2/3] w-full overflow-hidden rounded-xl border border-white/20 bg-[#F5F2EB] p-1 shadow-lg transition-transform duration-300 hover:scale-[1.02] lg:block"
        >
          <PosterImage
            poster={movie.Poster}
            title={movie.Title}
            year={movie.Year}
            type={movie.Type}
            imdbID={movie.imdbID}
            className="h-full w-full rounded-lg"
          />
        </button>
      </div>
    </section>
  );
}
