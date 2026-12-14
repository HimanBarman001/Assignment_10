import { Bookmark, Clapperboard, KeyRound, Search, Sparkles } from 'lucide-react';
import { maskApiKey } from '../utils/movieHelpers.js';

export default function Header({
  activeTab,
  onTabChange,
  favoritesCount,
  dataMode,
  apiKey,
  onOpenApiModal,
}) {
  const isLive = dataMode === 'live' && Boolean(apiKey);

  return (
    <header className="sticky top-0 z-40 border-b border-[#DAD2C3] bg-[#F5F2EB]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onTabChange('explore')}
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#161513] text-[#FAF8F5] transition-transform duration-200 group-hover:scale-105">
            <Clapperboard className="h-5 w-5 text-[#C83E2B]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-xl font-bold tracking-tight text-[#161513]">
                CineVault
              </span>
              <span className="hidden rounded border border-[#DAD2C3] bg-[#EBE5D8] px-1.5 py-0.5 font-mono-tabular text-[10px] font-medium uppercase tracking-wider text-[#5C5850] sm:inline-block">
                OMDb
              </span>
            </div>
            <p className="text-xs text-[#5C5850]">
              Film Index &amp; Screening Archive
            </p>
          </div>
        </button>

        <nav
          aria-label="Primary navigation"
          className="order-3 flex w-full items-center justify-center gap-1 rounded-xl border border-[#DAD2C3] bg-[#EBE5D8] p-1 sm:order-2 sm:w-auto"
        >
          <button
            type="button"
            onClick={() => onTabChange('explore')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors sm:flex-initial ${
              activeTab === 'explore'
                ? 'bg-[#161513] text-[#FAF8F5] shadow-sm'
                : 'text-[#5C5850] hover:text-[#161513]'
            }`}
          >
            <Search className="h-4 w-4" />
            <span>Explore</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('favorites')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors sm:flex-initial ${
              activeTab === 'favorites'
                ? 'bg-[#161513] text-[#FAF8F5] shadow-sm'
                : 'text-[#5C5850] hover:text-[#161513]'
            }`}
          >
            <Bookmark className="h-4 w-4" />
            <span>Favorites</span>
            <span
              className={`rounded-full px-2 py-0.5 font-mono-tabular text-xs font-semibold ${
                activeTab === 'favorites'
                  ? 'bg-[#C83E2B] text-white'
                  : 'bg-[#C83E2B]/15 text-[#C83E2B]'
              }`}
            >
              {favoritesCount}
            </span>
          </button>
        </nav>

        <div className="order-2 flex items-center gap-2 sm:order-3">
          <button
            type="button"
            onClick={onOpenApiModal}
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
              isLive
                ? 'border-[#256B4E]/35 bg-[#ECF6F1] text-[#256B4E] hover:bg-[#e0f0e8]'
                : 'border-[#DAD2C3] bg-[#FFFDF9] text-[#161513] hover:border-[#161513]'
            }`}
            title="Configure OMDb API Key or switch between Live and Sample Archive mode"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isLive ? 'bg-[#256B4E]' : 'bg-[#C83E2B]'
              }`}
            />
            {isLive ? (
              <>
                <KeyRound className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Live OMDb</span>
                <span className="font-mono-tabular opacity-85">{maskApiKey(apiKey)}</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5 text-[#C83E2B]" />
                <span>Sample Archive</span>
                <span className="hidden rounded bg-[#EBE5D8] px-1.5 py-0.5 text-[10px] font-semibold text-[#5C5850] sm:inline">
                  Connect Key
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
