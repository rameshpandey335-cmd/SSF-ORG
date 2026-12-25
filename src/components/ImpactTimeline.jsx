import { useState } from "react";
import { motion as Motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import {
  FaSeedling, FaHeartbeat, FaAppleAlt, FaHandsHelping, FaGraduationCap,
  FaTint, FaFemale, FaShieldAlt, FaLaptop, FaUsers, FaBookOpen,
  FaLeaf, FaMicrochip, FaHandshake, FaArrowRight
} from "react-icons/fa";

const milestones = [
  { year: "2013", title: "Foundation & Commitment", hi: "स्थापना और संकल्प", desc: "The Foundation was registered with a clear vision of inclusive and sustainable development.", icon: FaSeedling, color: "amber" },
  { year: "2014", title: "Nurturing Well-being", hi: "स्वास्थ्य एवं कल्याण", desc: "Community health awareness and mental well-being initiatives were introduced.", icon: FaHeartbeat, color: "teal" },
  { year: "2015", title: "Expanding Early Initiatives", hi: "प्रारंभिक पहलों का विस्तार", desc: "Nutrition and preventive support for vulnerable populations were strengthened.", icon: FaAppleAlt, color: "green" },
  { year: "2016", title: "Rural Empowerment", hi: "ग्रामीण सशक्तिकरण", desc: "Grassroots development programmes were strengthened through community participation and appropriate technology.", icon: FaHandsHelping, color: "orange" },
  { year: "2017", title: "Education Focus", hi: "शिक्षा पर विशेष ध्यान", desc: "Education support initiatives were launched for underprivileged children.", icon: FaGraduationCap, color: "rose" },
  { year: "2018", title: "Promoting Health and Hygiene", hi: "स्वास्थ्य एवं स्वच्छता", desc: "Health camps, hygiene awareness drives and sanitation programmes were conducted.", icon: FaTint, color: "blue" },
  { year: "2019", title: "Women's Empowerment", hi: "महिला सशक्तिकरण", desc: "Skill development and livelihood programmes were initiated for rural women.", icon: FaFemale, color: "violet" },
  { year: "2020", title: "Resilience in Crisis", hi: "संकट में सामुदायिक सहयोग", desc: "Emergency relief and community support were provided during the COVID-19 crisis.", icon: FaShieldAlt, color: "cyan" },
  { year: "2021", title: "Sustaining Momentum", hi: "प्रयासों को निरंतर गति", desc: "Digital learning and digital platforms were strengthened in response to changing conditions.", icon: FaLaptop, color: "teal" },
  { year: "2022", title: "Strengthening Communities", hi: "समुदायों को सशक्त बनाना", desc: "Disaster-relief efforts and long-term resilience-building initiatives were reinforced.", icon: FaUsers, color: "green" },
  { year: "2023", title: "SSF Learning Hub", hi: "एसएसएफ लर्निंग हब", desc: "The SSF Learning Hub was established to support structured learning, mentorship and career guidance.", icon: FaBookOpen, color: "blue" },
  { year: "2024", title: "Integrating Learning & Environment", hi: "शिक्षा और पर्यावरण का समन्वय", desc: "Holistic programmes brought together environmental education, sustainability practices and nature awareness.", icon: FaLeaf, color: "green" },
  { year: "2025", title: "Technology Integration", hi: "तकनीक का समावेश", desc: "Programmes expanded through digital tools, data-driven planning and local leadership.", icon: FaMicrochip, color: "cyan" },
  { year: "2026+", title: "Continuing the Mission", hi: "मिशन की निरंतरता", desc: "Expanding impact through partnerships, innovation and sustainable community development.", icon: FaHandshake, color: "violet" },
];

const palettes = {
  amber: "border-amber-300 bg-amber-50 text-amber-700",
  teal: "border-teal-300 bg-teal-50 text-teal-700",
  green: "border-green-300 bg-green-50 text-green-700",
  orange: "border-orange-300 bg-orange-50 text-orange-700",
  rose: "border-rose-300 bg-rose-50 text-rose-700",
  blue: "border-sky-300 bg-sky-50 text-sky-700",
  violet: "border-violet-300 bg-violet-50 text-violet-700",
  cyan: "border-cyan-300 bg-cyan-50 text-cyan-700",
};

export default function ImpactTimeline({ showHeader = true, showCta = true, variant = "timeline" }) {
  const isGrid = variant === "grid";
  const [showAllMilestones, setShowAllMilestones] = useState(false);
  return (
    <section
      id={showHeader ? "institutional-record" : undefined}
      className={showHeader
        ? "relative isolate scroll-mt-28 overflow-hidden border-y border-slate-200 bg-gradient-to-b from-white via-slate-50 to-white py-16 md:py-24"
        : "relative isolate overflow-hidden"}
    >
      <div aria-hidden="true" className="pointer-events-none absolute -left-36 top-20 h-80 w-80 rounded-full bg-emerald-100/60 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-36 bottom-10 h-80 w-80 rounded-full bg-sky-100/70 blur-3xl" />
      <div className="container relative z-10 mx-auto max-w-6xl px-4">
        {showHeader && (
        <header className="mx-auto mb-14 max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-[10px] font-black uppercase tracking-[0.22em] text-emerald-800">2013 — 2026+ · Year-by-year record</span>
          <h2 className="mt-5 font-serif text-3xl font-bold leading-tight text-[#12345A] md:text-5xl">Our Growth Over the Years</h2>
          <p className="font-hindi mt-2 text-xl font-semibold text-[#176447] md:text-2xl">वर्षों की हमारी प्रगति</p>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-600 md:text-base">The year-by-year record of the Foundation’s work, shaped by community participation, learning, care and a continuing commitment to inclusive development.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {["Education", "Health & Well-being", "Rural Empowerment", "Environment", "Technology"].map((tag) => (
              <span key={tag} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm">{tag}</span>
            ))}
          </div>
        </header>
        )}

        {isGrid && (
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
            {milestones.map((item, index) => {
              const Icon = item.icon;
              return (
                <Motion.article
                  key={item.year}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35 }}
                  className={`flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_8px_28px_rgba(18,52,90,0.06)] transition hover:-translate-y-0.5 hover:shadow-lg ${index >= 6 && !showAllMilestones ? "max-xl:hidden" : ""}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-xl border text-[13px] ${palettes[item.color]}`}>
                      <Icon />
                    </span>
                    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-black tracking-wider ${palettes[item.color]}`}>
                      {item.year}
                    </span>
                  </div>
                  <h3 className="mt-3 text-[15px] font-bold leading-snug text-[#12345A]">{item.title}</h3>
                  <p className="font-hindi mt-0.5 text-[13px] font-semibold text-[#176447]">{item.hi}</p>
                  <p className="mt-1.5 text-[13px] leading-5 text-slate-600">{item.desc}</p>
                </Motion.article>
              );
            })}
          </div>
        )}

        {isGrid && !showAllMilestones && (
          <div className="mt-4 text-center xl:hidden">
            <button
              type="button"
              onClick={() => setShowAllMilestones(true)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#12345A]/20 bg-white px-5 py-2.5 text-[13px] font-bold text-[#12345A] shadow-sm transition hover:border-[#176447] hover:text-[#176447]"
            >
              Show all 14 milestones <FaArrowRight className="text-[11px]" />
            </button>
          </div>
        )}

        {!isGrid && (
        <div className="relative mx-auto max-w-4xl">
          <div aria-hidden="true" className="absolute bottom-6 left-[23px] top-6 w-px bg-gradient-to-b from-amber-300 via-emerald-400 to-violet-400 md:left-1/2 md:-translate-x-1/2" />
          <div className="space-y-4 md:space-y-4">
            {milestones.map((item, index) => {
              const Icon = item.icon;
              const right = index % 2 === 1;
              return (
                <Motion.article
                  key={item.year}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{ duration: 0.45, delay: 0.03 }}
                  className="relative grid grid-cols-[48px_minmax(0,1fr)] items-start gap-3 md:grid-cols-[minmax(0,1fr)_56px_minmax(0,1fr)] md:gap-5"
                >
                  <div className="relative z-10 col-start-1 flex h-12 w-12 items-center justify-center rounded-2xl border-4 border-white bg-[#12345A] text-lg text-white shadow-md md:col-start-2 md:row-start-1 md:mx-auto">
                    <Icon />
                  </div>
                  <div className={`col-start-2 min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_8px_28px_rgba(18,52,90,0.07)] transition hover:-translate-y-0.5 hover:shadow-lg md:row-start-1 md:p-5 ${right ? "md:col-start-3" : "md:col-start-1"}`}>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-black tracking-wider ${palettes[item.color]}`}>{item.year}</span>
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-300">{String(index + 1).padStart(2, "0")} / 14</span>
                    </div>
                    <h3 className="text-base font-bold leading-snug text-[#12345A] md:text-lg">{item.title}</h3>
                    <p className="font-hindi mt-1 text-sm font-semibold text-[#176447]">{item.hi}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{item.desc}</p>
                  </div>
                </Motion.article>
              );
            })}
          </div>
        </div>
        )}

        <div className={`mx-auto max-w-3xl rounded-3xl border border-emerald-100 bg-white/90 p-5 text-center shadow-sm md:p-6 ${isGrid ? "mt-6" : "mt-9"}`}>
          <p className="text-sm leading-6 text-slate-600">This timeline reflects the Foundation's growth journey and focus areas as presented in its institutional record. It does not represent audited annual outcome figures.</p>
          <p className="font-hindi mt-2 text-sm leading-6 text-slate-600">यह समयरेखा संस्था के विकास-क्रम और कार्यक्षेत्रों का परिचय है; इसे प्रत्येक वर्ष के प्रमाणित परिणामों या लाभार्थियों के आँकड़ों के रूप में न समझें।</p>
          {showCta && (
            <Link to="/Media" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#12345A] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-md transition hover:bg-[#176447]">
              Explore Our Work <FaArrowRight />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
