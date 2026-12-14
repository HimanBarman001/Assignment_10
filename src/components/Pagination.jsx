import { useRef } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Info } from 'lucide-react';
import { buildPaginationRange, getPaginationMeta } from '../utils/movieHelpers.js';

export default function Pagination({
  currentPage,
  totalResults,
  onPageChange,
  isLoading,
}) {
  const meta = getPaginationMeta(totalResults, currentPage);
  const jumpInputRef = useRef(null);

  if (meta.totalCount === 0 || meta.reachablePages <= 1) {
    return null;
  }

  const pages = buildPaginationRange(meta.currentPage, meta.reachablePages);

  function handleJump(event) {
    event.preventDefault();
    const rawValue = jumpInputRef.current?.value ?? '';
    const target = Number.parseInt(rawValue, 10);
    if (!Number.isFinite(target)) return;
    const clamped = Math.max(1, Math.min(meta.reachablePages, target));
    if (clamped !== meta.currentPage) {
      onPageChange(clamped);
    }
  }

  return (
    <nav
      aria-label="Search results pagination"
      className="paper-card mt-8 flex flex-col gap-4 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="space-y-1 text-xs text-[#5C5850]">
        <p>
          Showing{' '}
          <span className="font-mono-tabular font-semibold text-[#161513]">
            {meta.startIndex}–{meta.endIndex}
          </span>{' '}
          of{' '}
          <span className="font-mono-tabular font-semibold text-[#161513]">
            {meta.totalCount.toLocaleString()}
          </span>{' '}
          results (Page{' '}
          <span className="font-mono-tabular font-semibold text-[#C83E2B]">
            {meta.currentPage}
          </span>{' '}
          of <span className="font-mono-tabular">{meta.reachablePages}</span>)
        </p>
        {meta.isCappedByOmdb && (
          <p className="inline-flex items-center gap-1.5 text-[11px] text-[#9E6307]">
            <Info className="h-3.5 w-3.5 shrink-0" />
            OMDb caps pagination at 100 pages (1,000 items). Add a year or longer title to narrow further.
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(1)}
          disabled={isLoading || meta.currentPage <= 1}
          aria-label="First page"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DAD2C3] bg-[#F5F2EB] text-[#5C5850] transition-colors hover:border-[#161513] hover:text-[#161513] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronsLeft className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => onPageChange(meta.currentPage - 1)}
          disabled={isLoading || meta.currentPage <= 1}
          aria-label="Previous page"
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#DAD2C3] bg-[#F5F2EB] px-2.5 text-xs font-medium text-[#5C5850] transition-colors hover:border-[#161513] hover:text-[#161513] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        <div className="flex items-center gap-1">
          {pages.map((entry) =>
            typeof entry === 'string' ? (
              <span
                key={entry}
                className="px-1.5 font-mono-tabular text-xs text-[#5C5850]"
              >
                …
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                onClick={() => onPageChange(entry)}
                disabled={isLoading}
                aria-current={entry === meta.currentPage ? 'page' : undefined}
                className={`h-9 min-w-[2.25rem] rounded-lg px-2 font-mono-tabular text-xs font-semibold transition-colors ${
                  entry === meta.currentPage
                    ? 'bg-[#161513] text-[#FAF8F5]'
                    : 'border border-[#DAD2C3] bg-[#F5F2EB] text-[#5C5850] hover:border-[#161513] hover:text-[#161513]'
                }`}
              >
                {entry}
              </button>
            ),
          )}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(meta.currentPage + 1)}
          disabled={isLoading || meta.currentPage >= meta.reachablePages}
          aria-label="Next page"
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#DAD2C3] bg-[#F5F2EB] px-2.5 text-xs font-medium text-[#5C5850] transition-colors hover:border-[#161513] hover:text-[#161513] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => onPageChange(meta.reachablePages)}
          disabled={isLoading || meta.currentPage >= meta.reachablePages}
          aria-label="Last page"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DAD2C3] bg-[#F5F2EB] text-[#5C5850] transition-colors hover:border-[#161513] hover:text-[#161513] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronsRight className="h-4 w-4" />
        </button>

        <form onSubmit={handleJump} className="ml-1 hidden items-center gap-1 md:flex">
          <input
            key={meta.currentPage}
            ref={jumpInputRef}
            type="number"
            min={1}
            max={meta.reachablePages}
            defaultValue={meta.currentPage}
            aria-label="Jump to page number"
            className="h-9 w-14 rounded-lg border border-[#DAD2C3] bg-[#F5F2EB] px-2 text-center font-mono-tabular text-xs text-[#161513] focus:border-[#161513] focus:bg-[#FFFDF9] focus:outline-none"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="h-9 rounded-lg border border-[#DAD2C3] bg-[#FFFDF9] px-2.5 text-xs font-semibold text-[#161513] transition-colors hover:border-[#161513]"
          >
            Go
          </button>
        </form>
      </div>
    </nav>
  );
}
