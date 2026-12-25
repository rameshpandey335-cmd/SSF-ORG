import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaArrowLeft, FaArrowRight, FaExpand, FaPause, FaPlay, FaTimes } from "react-icons/fa";
import { pledges } from "../data/pledges";

const AUTOPLAY_MS = 4200;

function usePerView() {
  const [perView, setPerView] = useState(1);
  useEffect(() => {
    const compute = () => {
      const w = window.innerWidth;
      setPerView(w >= 1024 ? 3 : w >= 640 ? 2 : 1);
    };
    compute();
    window.addEventListener("resize", compute);
    return () => window.removeEventListener("resize", compute);
  }, []);
  return perView;
}

export default function PledgeCarousel() {
  const perView = usePerView();
  const maxIndex = Math.max(0, pledges.length - perView);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const closeRef = useRef(null);

  const go = useCallback((next) => {
    const target = next < 0 ? maxIndex : next;
    setIndex(target > maxIndex ? 0 : target);
  }, [maxIndex]);

  const view = Math.min(index, maxIndex);

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (paused || lightbox !== null || reduced) return undefined;
    const timer = window.setInterval(() => {
      setIndex((current) => (current >= maxIndex ? 0 : current + 1));
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [paused, lightbox, maxIndex]);

  useEffect(() => {
    if (lightbox === null) return undefined;
    closeRef.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") setLightbox(null);
      if (event.key === "ArrowRight") setLightbox((i) => (i + 1) % pledges.length);
      if (event.key === "ArrowLeft") setLightbox((i) => (i - 1 + pledges.length) % pledges.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  const slideWidth = useMemo(() => 100 / perView, [perView]);
  const active = lightbox === null ? null : pledges[lightbox];

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="overflow-hidden rounded-2xl">
        <div
          className="flex transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${view * slideWidth}%)` }}
        >
          {pledges.map((item, i) => (
            <div key={item.id} className="shrink-0 px-1.5" style={{ width: `${slideWidth}%` }}>
              <button
                type="button"
                onClick={() => setLightbox(i)}
                aria-label={`Open certificate: ${item.title}`}
                className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-[#E5E8E5] bg-white text-left shadow-[0_18px_45px_-32px_rgba(9,37,65,0.45)] transition hover:-translate-y-1 hover:border-[#CBD9D0] hover:shadow-[0_26px_60px_-30px_rgba(9,37,65,0.5)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176447]"
              >
                <span className="relative block w-full overflow-hidden bg-[#F6F7F4]">
                  <img
                    src={item.src}
                    alt={`${item.title} certificate issued to Swastik Srijan Foundation — ${item.issuer}, ${item.date}`}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-contain p-2 transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <span className="absolute right-2 top-2 inline-flex items-center gap-1.5 rounded-full bg-[#071D34]/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
                    <FaExpand className="text-[9px]" aria-hidden="true" /> View
                  </span>
                </span>
                <span className="flex flex-1 flex-col px-4 py-3.5">
                  <span className="text-[13.5px] font-extrabold leading-snug text-[#12345A]">{item.title}</span>
                  <span lang="hi" className="mt-0.5 text-[12px] font-semibold text-[#176447]">{item.hindi}</span>
                  <span className="mt-2 text-[11.5px] font-semibold leading-5 text-[#8A96A0]">{item.issuer}</span>
                  <span className="mt-auto flex items-center justify-between pt-2.5">
                    <span className="text-[11px] font-bold text-[#64727D]">{item.date}</span>
                    <span className="rounded-full bg-[#F4F8F5] px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#176447]">
                      {item.focus}
                    </span>
                  </span>
                </span>
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Resume automatic slideshow" : "Pause automatic slideshow"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DCE3E8] bg-white text-[#12345A] transition hover:border-[#176447] hover:text-[#176447]"
          >
            {paused ? <FaPlay className="text-[10px]" aria-hidden="true" /> : <FaPause className="text-[10px]" aria-hidden="true" />}
          </button>
          <p className="text-[11.5px] font-semibold text-[#8A96A0]" aria-live="polite">
            {view + 1}–{Math.min(view + perView, pledges.length)} of {pledges.length} commitments
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="mr-1 hidden items-center gap-1.5 sm:flex" aria-hidden="true">
            {Array.from({ length: maxIndex + 1 }).map((_, dot) => (
              <button
                key={dot}
                type="button"
                tabIndex={-1}
                onClick={() => go(dot)}
                className={`h-1.5 rounded-full transition-all ${dot === view ? "w-5 bg-[#176447]" : "w-1.5 bg-[#C9D3D9] hover:bg-[#8A96A0]"}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(view - 1)}
            aria-label="Previous commitments"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DCE3E8] bg-white text-[#12345A] transition hover:border-[#176447] hover:text-[#176447]"
          >
            <FaArrowLeft className="text-[11px]" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => go(view + 1)}
            aria-label="Next commitments"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DCE3E8] bg-white text-[#12345A] transition hover:border-[#176447] hover:text-[#176447]"
          >
            <FaArrowRight className="text-[11px]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {active && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${active.title} certificate`}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#04121F]/85 p-4 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
        >
          <div className="relative w-full max-w-4xl" onClick={(event) => event.stopPropagation()}>
            <button
              ref={closeRef}
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close certificate"
              className="absolute -top-12 right-0 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white hover:text-[#092541]"
            >
              <FaTimes aria-hidden="true" />
            </button>
            <img
              src={active.src}
              alt={`${active.title} certificate — ${active.issuer}, ${active.date}`}
              className="max-h-[78vh] w-full rounded-xl bg-white object-contain shadow-2xl"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/95 px-4 py-3">
              <div className="min-w-0">
                <p className="text-[13.5px] font-extrabold text-[#12345A]">{active.title}</p>
                <p className="mt-0.5 text-[11.5px] font-semibold text-[#64727D]">{active.issuer} · {active.date}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLightbox((i) => (i - 1 + pledges.length) % pledges.length)}
                  aria-label="Previous certificate"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DCE3E8] text-[#12345A] transition hover:border-[#176447] hover:text-[#176447]"
                >
                  <FaArrowLeft className="text-[11px]" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightbox((i) => (i + 1) % pledges.length)}
                  aria-label="Next certificate"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DCE3E8] text-[#12345A] transition hover:border-[#176447] hover:text-[#176447]"
                >
                  <FaArrowRight className="text-[11px]" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
