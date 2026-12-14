import { useState } from 'react';
import { Film } from 'lucide-react';
import { normalizePosterUrl } from '../utils/movieHelpers.js';

export default function PosterImage({
  poster,
  title,
  year,
  type,
  imdbID,
  className = '',
  imgClassName = '',
  showMetaOnFallback = true,
}) {
  const normalizedUrl = normalizePosterUrl(poster);
  const [loadedUrl, setLoadedUrl] = useState(null);
  const [erroredUrl, setErroredUrl] = useState(null);

  const isError = !normalizedUrl || erroredUrl === normalizedUrl;
  const isLoaded = Boolean(normalizedUrl && loadedUrl === normalizedUrl);

  if (isError) {
    return (
      <div
        className={`relative flex flex-col justify-between overflow-hidden bg-[#EBE5D8] p-4 text-[#161513] ${className}`}
      >
        <div className="flex items-center justify-between border-b border-[#CEC5B4] pb-2 font-mono-tabular text-[10px] uppercase tracking-widest text-[#5C5850]">
          <span>{type || 'FILM'}</span>
          <span>{year || 'N/A'}</span>
        </div>

        <div className="my-auto flex flex-col items-center text-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#CEC5B4] bg-[#FFFDF9] text-[#C83E2B]">
            <Film className="h-5 w-5" />
          </div>
          {showMetaOnFallback && (
            <p className="font-display line-clamp-3 text-base font-semibold leading-snug text-[#161513]">
              {title || 'Untitled Release'}
            </p>
          )}
          <span className="mt-2 text-[11px] uppercase tracking-wider text-[#5C5850]">
            Poster Unavailable
          </span>
        </div>

        <div className="border-t border-[#CEC5B4] pt-2 text-center font-mono-tabular text-[10px] text-[#5C5850]">
          {imdbID || 'OMDb Archive'}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#EBE5D8] ${className}`}>
      {!isLoaded && <div className="skeleton-shimmer absolute inset-0" />}
      <img
        src={normalizedUrl}
        alt={`${title || 'Movie'} poster`}
        loading="lazy"
        onLoad={() => setLoadedUrl(normalizedUrl)}
        onError={() => setErroredUrl(normalizedUrl)}
        className={`h-full w-full object-cover transition-opacity duration-300 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        } ${imgClassName}`}
      />
    </div>
  );
}
