import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FaExternalLinkAlt, FaPlay, FaRegCalendarAlt, FaTimes, FaYoutube } from "react-icons/fa";

const FOUNDER_VIDEOS = [
  {
    id: "xy3yHxioYO8",
    title: "सच्ची कहानी | मेरी ज़ुबानी",
    subtitle: "एक ऐसी कहानी, जो आपको खुद से जोड़ देगी।",
    subtitleLang: "hi",
    published: "2026-02-09",
    url: "https://youtu.be/xy3yHxioYO8",
    thumbnail: "https://i.ytimg.com/vi/xy3yHxioYO8/hqdefault.jpg",
  },
  {
    id: "QNGiXqitqhY",
    title: "एक समर्थ भारत की ओर",
    subtitle: "जाति नहीं, विवेक से।",
    subtitleLang: "hi",
    published: "2026-02-01",
    url: "https://youtu.be/QNGiXqitqhY",
    thumbnail: "https://i.ytimg.com/vi/QNGiXqitqhY/maxresdefault.jpg",
  },
  {
    id: "ZwKNNoo9AmY",
    title: "न्याय मतलब संतुलन!",
    subtitle: "Justice Needs Balance",
    subtitleLang: "en",
    published: "2026-02-01",
    url: "https://youtu.be/ZwKNNoo9AmY",
    thumbnail: "https://i.ytimg.com/vi/ZwKNNoo9AmY/maxresdefault.jpg",
  },
];

const DATE_FORMAT = new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric", timeZone: "UTC" });

const formatPublished = (isoDate) => DATE_FORMAT.format(new Date(`${isoDate}T00:00:00Z`));

const videoSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "A Voice of Thought — reflections by Mr. Ramesh Pandey",
  itemListElement: FOUNDER_VIDEOS.map((video, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": "VideoObject",
      name: video.title,
      description: video.subtitle,
      thumbnailUrl: video.thumbnail,
      uploadDate: video.published,
      contentUrl: video.url,
      embedUrl: `https://www.youtube-nocookie.com/embed/${video.id}`,
      publisher: {
        "@type": "Organization",
        name: "Swastik Srijan Foundation Samiti (SSF)",
        url: "https://swastiksrijan.org/",
      },
    },
  })),
};

function VideoModal({ video, onClose }) {
  const closeRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll("button, a[href], iframe");
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    closeRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[130] flex items-start justify-center overflow-y-auto bg-[#05121F]/88 px-4 py-6 backdrop-blur-sm sm:items-center sm:py-10"
      role="dialog"
      aria-modal="true"
      aria-label={`Video player: ${video.title}`}
      onClick={onClose}
    >
      <div ref={panelRef} className="w-full max-w-4xl" onClick={(event) => event.stopPropagation()}>
        <div className="mb-3 flex items-start justify-between gap-4 text-white">
          <div className="min-w-0">
            <p lang="hi" className="font-hindi text-base font-bold leading-snug sm:text-lg">
              {video.title}
            </p>
            <p lang={video.subtitleLang} className="mt-1 text-xs text-white/65 sm:text-[13px]">
              {video.subtitle}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close video player"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white hover:text-[#12345A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <FaTimes />
          </button>
        </div>

        <div className="aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-black shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.id}?rel=0&modestbranding=1`}
            title={`${video.title} — Mr. Ramesh Pandey`}
            className="h-full w-full"
            allow="encrypted-media; picture-in-picture; web-share; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12px] text-white/55">This video plays on YouTube. Playback requires a network connection.</p>
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[12px] font-semibold text-white transition hover:bg-white/20"
          >
            <FaYoutube className="text-[15px]" aria-hidden="true" /> Open on YouTube
            <FaExternalLinkAlt className="text-[9px]" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function VoiceOfThought() {
  const [activeVideo, setActiveVideo] = useState(null);

  return (
    <section
      id="voice-of-thought"
      className="relative isolate overflow-hidden border-t border-[#D8E2EA] bg-[#EAF0F6] px-5 py-14 sm:px-8 md:py-20"
      aria-labelledby="voice-of-thought-heading"
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(videoSchema) }} />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 top-10 h-64 w-64 rounded-full border border-[#12345A]/[0.06]" />
        <div className="absolute -right-20 bottom-0 h-72 w-72 rounded-full border border-[#176447]/[0.08]" />
      </div>

      <div className="container mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <h2
            id="voice-of-thought-heading"
            className="font-serif text-3xl font-bold leading-tight tracking-tight text-[#12345A] sm:text-4xl"
          >
            A Voice of Thought
          </h2>
          <p lang="hi" className="font-hindi mt-2 text-[15px] font-semibold text-[#176447]">
            विचारों की अभिव्यक्ति
          </p>
          <div className="mx-auto mt-5 h-1 w-20 rounded-full bg-gradient-to-r from-[#176447] via-[#D5A43B] to-[#12345A]" />
          <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-7 text-[#52616A] sm:text-base">
            Ideas, experiences and social perspectives that encourage self-reflection, awareness and a more responsible society.
          </p>
        </div>

        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {FOUNDER_VIDEOS.map((video, index) => (
            <article
              key={video.id}
              className="group flex h-full flex-col overflow-hidden rounded-[1.4rem] border border-white bg-white shadow-[0_18px_45px_-30px_rgba(18,52,90,0.45)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_26px_60px_-32px_rgba(18,52,90,0.55)]"
            >
              <button
                type="button"
                onClick={() => setActiveVideo(video)}
                aria-label={`Play video ${index + 1}: ${video.title}`}
                className="relative block aspect-video w-full overflow-hidden bg-[#12345A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176447]"
              >
                <img
                  src={video.thumbnail}
                  alt={`Video thumbnail for ${video.title}`}
                  loading="lazy"
                  decoding="async"
                  width="1280"
                  height="720"
                  onError={(event) => {
                    const image = event.currentTarget;
                    if (image.dataset.fallbackApplied) return;
                    image.dataset.fallbackApplied = "true";
                    image.src = `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;
                  }}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#07192C]/70 via-[#07192C]/10 to-transparent" />
                <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-[#12345A] shadow-lg transition duration-300 group-hover:scale-105 group-hover:bg-[#E6530E] group-hover:text-white">
                    <FaPlay className="ml-0.5 text-lg" />
                  </span>
                </span>
                <span className="absolute left-3 top-3 rounded-full bg-[#07192C]/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/90 backdrop-blur">
                  Video {String(index + 1).padStart(2, "0")}
                </span>
              </button>

              <div className="flex flex-1 flex-col p-5">
                <h3 lang="hi" className="font-hindi text-lg font-bold leading-snug text-[#12345A]">
                  {video.title}
                </h3>
                <p lang={video.subtitleLang} className="font-hindi mt-1.5 text-[13px] font-semibold leading-relaxed text-[#176447]">
                  {video.subtitle}
                </p>
                <p className="mt-2.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#8A96A0]">
                  <FaRegCalendarAlt className="text-[10px] text-[#176447]" aria-hidden="true" />
                  Published {formatPublished(video.published)}
                </p>
                <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                  <button
                    type="button"
                    onClick={() => setActiveVideo(video)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#12345A] px-4 py-2 text-[12px] font-bold uppercase tracking-[0.1em] text-white transition hover:bg-[#176447] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176447]"
                  >
                    <FaPlay className="text-[10px]" aria-hidden="true" /> Watch
                  </button>
                  <a
                    href={video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#64727D] transition hover:text-[#E6530E]"
                  >
                    <FaYoutube className="text-[14px]" aria-hidden="true" /> YouTube
                    <FaExternalLinkAlt className="text-[9px]" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="mx-auto mt-8 max-w-3xl border-t border-[#C9D6E0]/70 pt-5 text-center text-[12.5px] leading-6 text-[#64727D]">
          These videos are personal reflections shared by Mr. Ramesh Pandey. They are not official programmes or activities of Swastik Srijan Foundation.
        </p>
      </div>

      {activeVideo && <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />}
    </section>
  );
}
