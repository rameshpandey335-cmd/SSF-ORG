import { useEffect } from 'react';
import recover from '../utils/chunkReloadGuard';

const STALE_BUILD = /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk .* failed/i;

export default function RouteErrorFallback({ error, reset }) {
  const message = String(error?.message || error || '');
  const staleBuild = STALE_BUILD.test(message);
  const showDebug = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('debug');

  useEffect(() => { if (staleBuild) recover(message); }, [staleBuild, message]);

  return (
    <div className="grid min-h-[60vh] place-items-center px-4 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-3xl">🔄</p>
        <h1 className="mt-3 text-xl font-black text-[#12345A]">
          {staleBuild ? 'नई फ़ाइलें आ गई हैं' : 'कुछ गड़बड़ हो गई'}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {staleBuild
            ? 'साइट का नया संस्करण आ गया है, इसलिए यह पेज दोबारा लोड करना होगा। नीचे बटन दबाएँ — आपका काम सुरक्षित है।'
            : 'यह पेज खुल नहीं सका। पेज दोबारा लोड करें; दिक्कत बनी रहे तो कृपया बताएँ।'}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-xl bg-[#176447] px-5 py-2.5 text-sm font-black text-white"
          >
            पेज दोबारा लोड करें
          </button>
          {!staleBuild && (
            <button
              type="button"
              onClick={() => reset?.()}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-black text-[#12345A]"
            >
              फिर कोशिश करें
            </button>
          )}
        </div>
        {showDebug && message && (
          <pre className="mt-4 max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-100 p-3 text-left text-[11px] leading-5 text-slate-700">
            {message}
          </pre>
        )}
      </div>
    </div>
  );
}
