import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  FaShieldAlt, FaBuilding, FaCompass, FaFileAlt, FaAward, FaQuoteLeft,
  FaArrowRight, FaUsers, FaGraduationCap, FaHeart, FaLeaf, FaHandsHelping, FaCheckCircle,
} from "react-icons/fa";

const METRICS = [
  { icon: FaShieldAlt, value: "Since 2013", label: "Registered Society (MP Act)", sub: "10+ Years Dedicated Service" },
  { icon: FaBuilding, value: "Rewa, MP", label: "Registered Head Office", sub: "W.No 1, Dadar, Rewa 486446" },
  { icon: FaCompass, value: "PAN India", label: "Constitutional Outreach", sub: "Community Direct Delivery" },
  { icon: FaFileAlt, value: "Audited Records", label: "Statutory Transparency", sub: "Open Annual Disclosure" },
];

const FOCUS = [
  { icon: FaUsers, label: "Children & Youth" },
  { icon: FaGraduationCap, label: "Education" },
  { icon: FaHeart, label: "Health & Wellbeing" },
  { icon: FaLeaf, label: "Sustainability" },
  { icon: FaHandsHelping, label: "Community Development" },
];

const FACTS = [
  "Registered under MP Society Registration Act",
  "12AB, CSR-1, NGO Darpan & PAN records on file",
  "Serving communities since 30 December 2013",
];

export default function InstitutionIntro() {
  return (
    <section id="institution" className="relative isolate scroll-mt-28 overflow-hidden bg-[#FAF9F5] px-5 py-20 md:px-8 md:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-[#176447]/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 bottom-0 h-[26rem] w-[26rem] rounded-full bg-[#F7A814]/10 blur-3xl" />

      <div className="container relative mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#12345A]/15 bg-white px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.24em] text-[#12345A] shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F7A814]" />
            <span className="font-hindi text-[11px] tracking-normal">संस्था परिचय</span>
            <span aria-hidden="true">·</span>
            The Institution
          </span>
          <h2 className="mt-5 font-serif text-3xl font-bold leading-tight tracking-tight text-[#12345A] sm:text-4xl md:text-5xl">
            A registered society, built on <span className="text-[#176447]">documented service</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl font-hindi text-sm leading-relaxed text-[#4A5A66] sm:text-base">
            पंजीकृत संस्था • संपूर्ण भारत में कार्यक्षेत्र — सेवा, समर्पण और समग्र विकास के संकल्प के साथ
            दिसंबर 2013 से सामुदायिक कार्य।
          </p>
        </motion.div>

        <div className="mt-14 grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14">
          <motion.figure
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <div className="overflow-hidden rounded-[2rem] border border-white shadow-[0_30px_60px_-30px_rgba(18,52,90,0.55)]">
              <img
                src="/images/real/education_girls.jpg"
                alt="Students supported by Swastik Srijan Foundation"
                loading="lazy"
                className="h-[320px] w-full object-cover object-[center_25%] sm:h-[420px] lg:h-[500px]"
              />
            </div>

            <div className="absolute left-4 top-4 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/95 px-4 py-3 shadow-xl backdrop-blur">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#12345A] text-amber-300">
                <FaAward />
              </span>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#176447]">Established</p>
                <p className="font-serif text-base font-bold text-[#12345A]">30 December 2013</p>
              </div>
            </div>

            <figcaption className="mt-4 text-center text-[11px] font-medium uppercase tracking-[0.14em] text-[#7A8794] lg:text-left">
              Real photograph from SSF field work
            </figcaption>
          </motion.figure>

          <div className="rounded-[1.75rem] border border-[#12345A]/10 bg-white p-6 shadow-[0_20px_50px_-30px_rgba(18,52,90,0.45)] sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#12345A] px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-white">
                Registered Society • Est. Dec 2013
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Active Status
              </span>
            </div>

            <h3 className="mt-5 font-serif text-2xl font-bold leading-snug text-[#12345A] sm:text-3xl">
              Swastik Srijan Foundation
            </h3>
            <p className="mt-1.5 text-sm font-semibold tracking-wide text-[#176447]">
              Empowering Lives. Building a Better Bharat.
            </p>

            <p className="mt-4 text-sm leading-relaxed text-[#4A5A66]">
              Operating with constitutional compliance under the MP Society Registration Act, with ground
              interventions dedicated to inclusive community progress since December 2013.
            </p>

            <p className="mt-3 rounded-xl border border-[#12345A]/10 bg-[#F4F7FA] px-4 py-3 font-hindi text-xs leading-relaxed text-[#33424E]">
              पंजीकृत संस्था • संपूर्ण भारत में कार्यक्षेत्र
              <br />
              <strong className="font-bold text-[#12345A]">सेवा • समर्पण • समग्र विकास</strong>
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#12345A] px-4 py-3 text-white">
              <span className="text-[10px] font-black uppercase tracking-[0.18em] text-white/70">Registration No.</span>
              <span className="font-mono text-xs font-bold tracking-wide sm:text-sm">05/22/03/11448/13</span>
            </div>

            <ul className="mt-5 space-y-2">
              {FACTS.map((fact) => (
                <li key={fact} className="flex items-start gap-2 text-xs leading-relaxed text-[#4A5A66]">
                  <FaCheckCircle className="mt-0.5 shrink-0 text-[#176447]" />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>

            <blockquote className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
              <FaQuoteLeft className="text-lg text-amber-500/60" />
              <p className="mt-1 font-serif text-base font-bold leading-snug text-[#12345A] sm:text-lg">
                “Serve with integrity. <span className="italic text-[#176447]">Act with compassion.”</span>
              </p>
              <p className="mt-2 font-hindi text-[11px] leading-relaxed text-[#5B6672]">
                ईमानदारी से सेवा, संवेदनशीलता के साथ कार्य और समाज के लिए स्थायी सकारात्मक परिवर्तन।
              </p>
            </blockquote>

            <Link
              to="/About"
              className="mt-6 inline-flex items-center gap-2 font-hindi text-xs font-bold text-[#12345A] transition hover:text-[#176447]"
            >
              संस्था के सिद्धांत एवं कार्यप्रणाली जानें <FaArrowRight className="text-[10px]" />
            </Link>
          </div>
        </div>

        <div className="mt-16">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {METRICS.map(({ icon: Icon, value, label, sub }, index) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                className="group relative overflow-hidden rounded-2xl border border-[#12345A]/10 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#F7A814]/60 hover:shadow-lg"
              >
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#12345A] via-[#176447] to-[#F7A814] opacity-70" />
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-serif text-xl font-bold text-[#12345A]">{value}</p>
                    <p className="mt-1 text-xs font-semibold text-[#33424E]">{label}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#7A8794]">{sub}</p>
                  </div>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F4F7FA] text-[#12345A] transition-colors duration-300 group-hover:bg-[#12345A] group-hover:text-amber-300">
                    <Icon />
                  </span>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border border-[#12345A]/10 bg-white px-5 py-6 shadow-sm">
            <h3 className="text-center font-serif text-lg font-bold text-[#12345A] sm:text-xl">
              Building a Stronger, Kinder and More Inclusive Society
            </h3>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {FOCUS.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex flex-col items-center gap-2 rounded-xl border border-[#12345A]/10 bg-[#F8FAFC] px-3 py-4 text-center transition-all duration-300 hover:border-[#F7A814]/50 hover:bg-amber-50/60"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#176447] shadow-sm">
                    <Icon />
                  </span>
                  <span className="text-[11px] font-semibold leading-snug text-[#33424E] sm:text-xs">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
