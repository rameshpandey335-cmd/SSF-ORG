import { useState } from "react";
import { motion as Motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import {
  FaSeedling, FaHeartbeat, FaAppleAlt, FaHandsHelping, FaGraduationCap,
  FaTint, FaFemale, FaShieldAlt, FaLaptop, FaUsers, FaBookOpen,
  FaLeaf, FaMicrochip, FaHandshake, FaArrowRight
} from "react-icons/fa";

const milestones = [
  { year: "2013", title: "Foundation & Commitment", hi: "स्थापना और संकल्प", focus: "Foundation", desc: "The Foundation was registered with a clear vision of inclusive and sustainable development.", icon: FaSeedling },
  { year: "2014", title: "Nurturing Well-being", hi: "स्वास्थ्य एवं कल्याण", focus: "Health & well-being", desc: "Community health awareness and mental well-being initiatives were introduced.", icon: FaHeartbeat },
  { year: "2015", title: "Expanding Early Initiatives", hi: "प्रारंभिक पहलों का विस्तार", focus: "Nutrition", desc: "Nutrition and preventive support for vulnerable populations were strengthened.", icon: FaAppleAlt },
  { year: "2016", title: "Rural Empowerment", hi: "ग्रामीण सशक्तिकरण", focus: "Rural empowerment", desc: "Grassroots development programmes were strengthened through community participation and appropriate technology.", icon: FaHandsHelping },
  { year: "2017", title: "Education Focus", hi: "शिक्षा पर विशेष ध्यान", focus: "Education", desc: "Education support initiatives were launched for underprivileged children.", icon: FaGraduationCap },
  { year: "2018", title: "Promoting Health and Hygiene", hi: "स्वास्थ्य एवं स्वच्छता", focus: "Health & hygiene", desc: "Health camps, hygiene awareness drives and sanitation programmes were conducted.", icon: FaTint },
  { year: "2019", title: "Women's Empowerment", hi: "महिला सशक्तिकरण", focus: "Livelihoods", desc: "Skill development and livelihood programmes were initiated for rural women.", icon: FaFemale },
  { year: "2020", title: "Resilience in Crisis", hi: "संकट में सामुदायिक सहयोग", focus: "Emergency relief", desc: "Emergency relief and community support were provided during the COVID-19 crisis.", icon: FaShieldAlt },
  { year: "2021", title: "Sustaining Momentum", hi: "प्रयासों को निरंतर गति", focus: "Digital learning", desc: "Digital learning and digital platforms were strengthened in response to changing conditions.", icon: FaLaptop },
  { year: "2022", title: "Strengthening Communities", hi: "समुदायों को सशक्त बनाना", focus: "Resilience", desc: "Disaster-relief efforts and long-term resilience-building initiatives were reinforced.", icon: FaUsers },
  { year: "2023", title: "SSF Learning Hub", hi: "एसएसएफ लर्निंग हब", focus: "Learning hub", desc: "The SSF Learning Hub was established to support structured learning, mentorship and career guidance.", icon: FaBookOpen },
  { year: "2024", title: "Integrating Learning & Environment", hi: "शिक्षा और पर्यावरण का समन्वय", focus: "Environment", desc: "Holistic programmes brought together environmental education, sustainability practices and nature awareness.", icon: FaLeaf },
  { year: "2025", title: "Technology Integration", hi: "तकनीक का समावेश", focus: "Technology", desc: "Programmes expanded through digital tools, data-driven planning and local leadership.", icon: FaMicrochip },
  { year: "2026+", title: "Continuing the Mission", hi: "मिशन की निरंतरता", focus: "Partnerships", desc: "Expanding impact through partnerships, innovation and sustainable community development.", icon: FaHandshake },
];

const focusTags = ["Education", "Health & Well-being", "Rural Empowerment", "Environment", "Technology"];
const TOTAL = milestones.length;

export default function ImpactTimeline({ showHeader = true, showCta = true, variant = "timeline" }) {
  const isGrid = variant === "grid";
  const [showAllMilestones, setShowAllMilestones] = useState(false);

  return (
    <section
      id={showHeader ? "institutional-record" : undefined}
      className={
        showHeader
          ? "relative isolate scroll-mt-28 overflow-hidden border-t border-[#E7EBEF] bg-[linear-gradient(180deg,#FFFFFF_0%,#FBFAF6_52%,#F6F8F4_100%)] px-5 py-20 sm:px-8 sm:py-24 lg:px-12"
          : "relative isolate overflow-hidden"
      }
    >
      <div className="mx-auto max-w-7xl">
        {showHeader && (
          <div className="mx-auto max-w-3xl text-center">
            <div className="flex items-center justify-center gap-3">
              <span className="font-serif text-[13px] font-bold text-[#D5B66A]">2013 — 2026+</span>
              <span className="h-px w-8 bg-[#D5B66A]" aria-hidden="true" />
              <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#176447]">
                Year-by-year record · वार्षिक अभिलेख
              </p>
            </div>
            <h2 className="mt-4 font-serif text-[2rem] font-bold leading-[1.12] tracking-[-0.01em] text-[#12345A] sm:text-4xl lg:text-[2.85rem]">
              Our growth <span className="text-[#176447]">over the years</span>
            </h2>
            <p className="font-hindi mt-2 text-[15px] font-semibold text-[#8A96A0]">वर्षों की हमारी प्रगति</p>
            <p className="mx-auto mt-5 text-[15.5px] leading-8 text-[#53616C]">
              The year-by-year record of the Foundation’s work, shaped by community participation, learning, care and a
              continuing commitment to inclusive development.
            </p>
            <ul className="mt-6 flex flex-wrap justify-center gap-2">
              {focusTags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-[#E3E9E3] bg-white px-3 py-1.5 text-[11.5px] font-bold text-[#53616C] shadow-[0_1px_2px_rgba(9,37,65,0.05)]"
                >
                  {tag}
                </li>
              ))}
            </ul>
          </div>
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
                  className={`group flex h-full flex-col rounded-2xl border border-[#E7EBEF] bg-white p-4 shadow-[0_16px_40px_-34px_rgba(9,37,65,0.5)] transition duration-300 hover:-translate-y-0.5 hover:border-[#CFE0D8] hover:shadow-[0_24px_55px_-34px_rgba(9,37,65,0.5)] ${index >= 6 && !showAllMilestones ? "max-xl:hidden" : ""}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E7F2EC] text-[13px] text-[#176447] ring-1 ring-inset ring-[#176447]/15">
                      <Icon aria-hidden="true" />
                    </span>
                    <span className="font-serif text-lg font-bold leading-none text-[#12345A]">{item.year}</span>
                  </div>
                  <h3 className="mt-3 text-[15px] font-extrabold leading-snug text-[#12345A]">{item.title}</h3>
                  <p className="font-hindi mt-0.5 text-[13px] font-semibold text-[#176447]">{item.hi}</p>
                  <p className="mt-1.5 text-[13px] leading-6 text-[#64727D]">{item.desc}</p>
                  <span className="mt-3 inline-flex w-fit rounded-full bg-[#F6F5F0] px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.12em] text-[#8A7A4A]">
                    {item.focus}
                  </span>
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
              Show all 14 milestones <FaArrowRight className="text-[11px]" aria-hidden="true" />
            </button>
          </div>
        )}

        {!isGrid && (
          <ol className="relative mx-auto mt-14 max-w-5xl">
            <span
              aria-hidden="true"
              className="absolute bottom-5 left-[6px] top-5 w-px bg-gradient-to-b from-[#D5B66A] via-[#176447]/45 to-[#176447]/10 sm:left-[7px]"
            />
            {milestones.map((item, index) => {
              const Icon = item.icon;
              return (
                <Motion.li
                  key={item.year}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4 }}
                  className="group relative pl-6 sm:pl-12"
                >
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-7 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#FBFAF6] ring-1 ring-[#176447]/35 transition duration-200 group-hover:ring-[#176447] sm:h-4 sm:w-4"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#176447] transition duration-200 group-hover:scale-125" />
                  </span>
                  <div className="grid items-start gap-3 border-b border-[#E9EEE9] py-5 transition-colors duration-300 group-hover:border-[#CFE0D8] sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-10">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 sm:block">
                      <p className="font-serif text-[1.55rem] font-bold leading-none tracking-tight text-[#12345A] transition duration-200 group-hover:text-[#176447] sm:text-[1.85rem]">
                        {item.year}
                      </p>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#B3BDC4] sm:mt-2">
                        {String(index + 1).padStart(2, "0")} / {TOTAL}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E7F2EC] text-[14px] text-[#176447] ring-1 ring-inset ring-[#176447]/15">
                          <Icon aria-hidden="true" />
                        </span>
                        <h3 className="pt-0.5 text-[16.5px] font-extrabold leading-snug tracking-tight text-[#12345A] sm:text-[17.5px]">
                          {item.title}
                        </h3>
                      </div>
                      <p className="font-hindi mt-1.5 text-[13.5px] font-semibold text-[#176447]">{item.hi}</p>
                      <p className="mt-2 max-w-2xl text-[14.5px] leading-7 text-[#64727D]">{item.desc}</p>
                    </div>
                  </div>
                </Motion.li>
              );
            })}
          </ol>
        )}

        <div className="mx-auto mt-12 max-w-3xl rounded-3xl border border-[#E7EBEF] bg-white p-6 text-center shadow-[0_22px_55px_-45px_rgba(9,37,65,0.55)] sm:p-7">
          <p className="text-[13.5px] leading-7 text-[#64727D]">
            This timeline reflects the Foundation's growth journey and focus areas as presented in its institutional
            record. It does not represent audited annual outcome figures.
          </p>
          <p className="font-hindi mt-2.5 text-[13px] leading-7 text-[#64727D]">
            यह समयरेखा संस्था के विकास-क्रम और कार्यक्षेत्रों का परिचय है; इसे प्रत्येक वर्ष के प्रमाणित परिणामों या
            लाभार्थियों के आँकड़ों के रूप में न समझें।
          </p>
          {showCta && (
            <Link
              to="/Media"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#176447] px-6 py-3 text-[12px] font-extrabold uppercase tracking-[0.12em] text-white shadow-[0_16px_35px_-18px_rgba(23,100,71,0.7)] transition hover:bg-[#12345A]"
            >
              Explore Our Work <FaArrowRight className="text-[11px]" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
