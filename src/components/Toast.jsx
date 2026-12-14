import { CheckCircle2, Heart, Info, X } from 'lucide-react';

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-5 bottom-5 z-50 flex max-w-sm items-center gap-3 rounded-xl border border-[#32302B] bg-[#161513] px-4 py-3 text-xs text-[#FAF8F5] shadow-xl"
    >
      {toast.tone === 'favorite' ? (
        <Heart className="h-4 w-4 shrink-0 fill-[#C83E2B] text-[#C83E2B]" />
      ) : toast.tone === 'info' ? (
        <Info className="h-4 w-4 shrink-0 text-[#F0B429]" />
      ) : (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4ADE80]" />
      )}
      <span className="flex-1 leading-snug">{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="rounded p-1 text-[#A1A1AA] hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
