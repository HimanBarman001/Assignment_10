import { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Heart, Star, X } from 'lucide-react';
import PosterImage from './PosterImage.jsx';
import { parseRatings } from '../utils/movieHelpers.js';

export default function FavoritesDrawer({
  favorites,
  selectedMovieId,
  onSelectFavorite,
  onRemoveFavorite,
  onOpenFavoritesTab,
}) {
  const [expanded, setExpanded] = useState(true);

  if (favorites.length === 0) return null;

  return (
    <section
      aria-label="Quick select from favorites"
      className="paper-card rounded-2xl border-l-4 border-l-[#C83E2B] bg-[#FFFDF9] p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#C83E2B]/12 text-[#C83E2B]">
            <Heart className="h-3.5 w-3.5 fill-current" />
          </span>
          <span className="text-sm font-semibold text-[#161513]">
            Quick-Select Favorites
          </span>
          <span className="rounded-full bg-[#C83E2B]/12 px-2 py-0.5 font-mono-tabular text-xs font-semibold text-[#C83E2B]">
            {favorites.length}
          </span>
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-[#5C5850]" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#5C5850]" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenFavoritesTab}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#C83E2B] transition-colors hover:text-[#9E2E1F]"
        >
          <span>Manage All Favorites</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {expanded && (
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
          {favorites.map((fav) => {
            const ratings = parseRatings(fav);
            const isSelected = selectedMovieId === fav.imdbID;
            return (
              <div
                key={fav.imdbID}
                className={`group relative flex w-60 shrink-0 items-center gap-3 rounded-xl border p-2 transition-colors ${
                  isSelected
                    ? 'border-[#C83E2B] bg-[#FBECE9]'
                    : 'border-[#CFC5B2] bg-[#EFE8D9] hover:border-[#161513] hover:bg-[#FAF7F0]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectFavorite(fav)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left focus:outline-none"
                >
                  <div className="h-14 w-10 shrink-0 overflow-hidden rounded border border-[#CEC5B4]">
                    <PosterImage
                      poster={fav.Poster}
                      title={fav.Title}
                      year={fav.Year}
                      type={fav.Type}
                      imdbID={fav.imdbID}
                      className="h-full w-full"
                      showMetaOnFallback={false}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-[#161513] group-hover:text-[#C83E2B]">
                      {fav.Title}
                    </p>
                    <div className="mt-1 flex items-center gap-2 font-mono-tabular text-[11px] text-[#5C5850]">
                      <span>{fav.Year}</span>
                      {ratings.imdb.display && (
                        <span className="inline-flex items-center gap-0.5 font-semibold text-[#9E6307]">
                          <Star className="h-3 w-3 fill-[#B87D14] text-[#B87D14]" />
                          {ratings.imdb.display}
                        </span>
                      )}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onRemoveFavorite(fav)}
                  aria-label={`Remove ${fav.Title} from favorites`}
                  className="shrink-0 rounded-md p-1.5 text-[#5C5850] transition-colors hover:bg-[#EBE5D8] hover:text-[#C83E2B]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
