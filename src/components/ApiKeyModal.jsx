import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { validateOmdbKey } from '../services/omdbApi.js';

function ApiKeyModalDialog({ onClose, apiKey, dataMode, onSaveConfig }) {
  const [inputKey, setInputKey] = useState(apiKey || '');
  const [showKey, setShowKey] = useState(false);
  const [status, setStatus] = useState(null);
  const [isTesting, setIsTesting] = useState(false);

  async function handleConnectLive(event) {
    event.preventDefault();
    const trimmed = inputKey.trim();
    if (!trimmed) {
      setStatus({ type: 'error', message: 'Enter an OMDb API key before connecting.' });
      return;
    }

    setIsTesting(true);
    setStatus(null);
    const result = await validateOmdbKey(trimmed);
    setIsTesting(false);

    if (result.valid) {
      onSaveConfig({ apiKey: trimmed, mode: 'live' });
      setStatus({
        type: 'success',
        message: 'Verified! Switched to Live OMDb API mode.',
      });
      setTimeout(() => onClose(), 650);
    } else {
      setStatus({
        type: 'error',
        message: result.error || 'Could not validate this OMDb API key.',
      });
    }
  }

  function handleUseDemo() {
    onSaveConfig({ apiKey: inputKey.trim(), mode: 'demo' });
    onClose();
  }

  function handleClearKey() {
    setInputKey('');
    setStatus(null);
    onSaveConfig({ apiKey: '', mode: 'demo' });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#161513]/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[#CEC5B4] bg-[#FFFDF9] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#161513] text-[#FAF8F5]">
              <KeyRound className="h-5 w-5 text-[#C83E2B]" />
            </div>
            <div>
              <h2 id="api-modal-title" className="font-display text-xl font-bold text-[#161513]">
                OMDb API Configuration
              </h2>
              <p className="text-xs text-[#5C5850]">
                Current source:{' '}
                <strong className="text-[#161513]">
                  {dataMode === 'live' && apiKey ? 'Live OMDb API' : 'Sample Archive (Offline)'}
                </strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close API settings"
            className="rounded-lg border border-[#DAD2C3] bg-[#F5F2EB] p-2 text-[#5C5850] hover:text-[#161513]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleConnectLive} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="omdb-key-input"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#5C5850]"
            >
              Personal OMDb API Key
            </label>
            <div className="relative">
              <input
                id="omdb-key-input"
                type={showKey ? 'text' : 'password'}
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                placeholder="Paste your 8-character OMDb API key"
                className="w-full rounded-lg border border-[#CEC5B4] bg-[#F5F2EB] py-3 pr-11 pl-4 font-mono-tabular text-sm text-[#161513] placeholder-[#78736A] focus:border-[#161513] focus:bg-[#FFFDF9] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#5C5850] hover:text-[#161513]"
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {status && (
            <div
              className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
                status.type === 'success'
                  ? 'border-[#256B4E]/35 bg-[#ECF6F1] text-[#256B4E]'
                  : 'border-[#C83E2B]/40 bg-[#C83E2B]/10 text-[#161513]'
              }`}
            >
              {status.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#256B4E]" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C83E2B]" />
              )}
              <span>{status.message}</span>
            </div>
          )}

          <div className="rounded-xl border border-[#DAD2C3] bg-[#F5F2EB] p-3.5 text-xs text-[#5C5850]">
            <p className="font-semibold text-[#161513]">How to get a free OMDb API key:</p>
            <ol className="mt-1.5 list-inside list-decimal space-y-1">
              <li>Visit OMDb API and select the Free tier (1,000 daily requests).</li>
              <li>Activate the key via the confirmation link sent to your email.</li>
              <li>Paste it above and click Verify &amp; Connect (stored locally in your browser).</li>
            </ol>
            <a
              href="https://www.omdbapi.com/apikey.aspx"
              target="_blank"
              rel="noreferrer"
              className="mt-2.5 inline-flex items-center gap-1 font-semibold text-[#C83E2B] hover:underline"
            >
              <span>Request Free Key at omdbapi.com</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleUseDemo}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DAD2C3] bg-[#F5F2EB] px-3.5 py-2.5 text-xs font-medium text-[#161513] transition-colors hover:border-[#161513]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#C83E2B]" />
                Use Sample Archive
              </button>

              {apiKey && (
                <button
                  type="button"
                  onClick={handleClearKey}
                  aria-label="Clear saved API key"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#DAD2C3] px-3 py-2.5 text-xs text-[#5C5850] hover:border-[#C83E2B] hover:text-[#C83E2B]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={isTesting}
              className="inline-flex items-center gap-2 rounded-lg bg-[#C83E2B] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#B03423] disabled:opacity-60"
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>{isTesting ? 'Verifying…' : 'Verify & Connect'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ApiKeyModal(props) {
  if (!props.isOpen) return null;
  return <ApiKeyModalDialog key={props.apiKey || 'empty'} {...props} />;
}
