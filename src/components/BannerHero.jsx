import { motion } from "framer-motion";

// Playfair Display has no Devanagari glyphs, so Hindi headlines use the
// Devanagari serif that ships with the site.
const DEVANAGARI = /[\u0900-\u097F]/;

const fadeInUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};

/**
 * Hero for pages whose visual is a wide, self-contained banner (artwork with its
 * own logo and slogan). The banner is shown whole, edge to edge, under the page
 * headline — cropping it to fill a full-height hero cut the artwork's own text.
 *
 * @param {string} image - Banner image (imported asset or public path)
 * @param {string} imageAlt - Alternative text for the banner
 * @param {string} eyebrow - Small line above the headline
 * @param {string} title - Page headline
 * @param {string} subtitle - Supporting line in English
 * @param {string} hindiSubtitle - Hindi supporting line
 * @param {React.ReactNode} children - Call to action row
 */
export default function BannerHero({
  image,
  imageAlt,
  eyebrow,
  title,
  subtitle,
  hindiSubtitle,
  children,
}) {
  return (
    <section className="ssf-hero-offset relative overflow-hidden bg-[#0B2740] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 -top-16 h-72 w-72 rounded-full bg-[#176447]/30 blur-3xl" />
        <div className="absolute -right-16 top-0 h-80 w-80 rounded-full bg-[#F7A814]/10 blur-3xl" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#08203a] to-transparent" />
      </div>

      <motion.div
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.12 } } }}
        className="relative mx-auto max-w-5xl px-6 pb-10 pt-12 text-center md:pt-16"
      >
        {eyebrow && (
          <motion.p variants={fadeInUp} className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.3em] text-[#F7A814] md:text-xs">
            {eyebrow}
          </motion.p>
        )}
        <motion.h1
          variants={fadeInUp}
          className={`${DEVANAGARI.test(title) ? "font-hindi" : "font-serif"} text-3xl font-black leading-tight tracking-tight md:text-5xl`}
        >
          {title}
        </motion.h1>
        {subtitle && (
          <motion.p variants={fadeInUp} className="mx-auto mt-4 max-w-3xl text-base leading-relaxed text-[#EAF0F6] md:text-lg">
            {subtitle}
          </motion.p>
        )}
        {hindiSubtitle && (
          <motion.p variants={fadeInUp} className="font-hindi mx-auto mt-2 max-w-3xl text-sm leading-relaxed text-[#F7A814]/90 md:text-base">
            {hindiSubtitle}
          </motion.p>
        )}
        {children && (
          <motion.div variants={fadeInUp} className="mt-7 flex flex-wrap justify-center gap-3">
            {children}
          </motion.div>
        )}
      </motion.div>

      <div className="relative mx-auto max-w-7xl px-3 md:px-6">
        <img
          src={image}
          alt={imageAlt}
          className="block w-full rounded-t-2xl border border-b-0 border-white/15 object-contain shadow-[0_-24px_60px_-32px_rgba(0,0,0,0.85)] md:rounded-t-3xl"
          fetchPriority="high"
          decoding="async"
        />
      </div>
    </section>
  );
}
