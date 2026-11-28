import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { FaFilePdf, FaArrowRight, FaShieldAlt, FaCheckCircle, FaChartLine, FaExternalLinkAlt } from "react-icons/fa";

const AUDITED_YEARS = [
  { year: "2013–14", href: "https://drive.google.com/file/d/1dRT8fkKgxHhPdiiiHmz8DA0ZSUYWTDDi/view?usp=drivesdk" },
  { year: "2014–15", href: "https://drive.google.com/file/d/1D1Ak2S__z4yrZQ4ctR0qczBHdJtBcGkm/view?usp=drivesdk" },
  { year: "2015–16", href: "https://drive.google.com/file/d/1JxbRRc3v-LAy-iBeDVO11nPuYmedy_76/view?usp=drivesdk" },
  { year: "2016–17", href: "https://drive.google.com/file/d/1A75HkUwGyTAUzS2IrtJgv3zByw6OyrKK/view?usp=drivesdk" },
  { year: "2017–18", href: "https://drive.google.com/file/d/1JlFCdN7dGRLAK3NXZa1WlaRV6PBRjSaJ/view?usp=drivesdk" },
  { year: "2018–19", href: "https://drive.google.com/file/d/1u_ewjd6MUhARR_g35PRCQQX12TpmZd_F/view?usp=drivesdk" },
  { year: "2019–20", href: "https://drive.google.com/file/d/1ogaIch6vpZXL7SDGRYokdm0ARdzif5Od/view?usp=drivesdk" },
  { year: "2020–21", href: "https://drive.google.com/file/d/1osL_PaieAjLxLPK9lX52aNj4Gk51jgBg/view?usp=drivesdk" },
  { year: "2021–22", href: "https://drive.google.com/file/d/1FolHQb41PjtJDbbJxDK4tz8xgEgh2744/view?usp=drivesdk" },
  { year: "2022–23", href: "https://drive.google.com/file/d/19aC8NZ0q0-yjUxhOgJLzQFES7IIrh4tq/view?usp=drivesdk" },
  { year: "2023–24", href: "https://drive.google.com/file/d/18U4BtmY2N7nBC7mVUZ__UEzit1Lx2kUA/view?usp=drivesdk" },
  { year: "2024–25", href: "https://drive.google.com/file/d/1CymtYEy3BiUOpUn-enpIqyrsMbqunkRm/view?usp=drivesdk" },
  { year: "2025–26", href: "https://drive.google.com/file/d/1tftxk1SfpHwMSifNUhnxeenw7dfizjDW/view?usp=drivesdk" },
];

const STATS = [
  { value: "13", label: "Audited financial years", sub: "2013–14 से 2025–26 तक" },
  { value: "5", label: "Statutory registrations", sub: "12AB · CSR-1 · NGO Darpan · PAN · Society" },
  { value: "10+", label: "Years of field service", sub: "Registered 30 December 2013" },
  { value: "100%", label: "Reports on public record", sub: "हर वर्ष की रिपोर्ट उपलब्ध" },
];

export default function ProgressAudit() {
  return (
    <section id="audit-progress" className="relative isolate scroll-mt-28 overflow-hidden border-y border-[#E2E8EE] bg-gradient-to-b from-white via-[#F7FAFC] to-white px-5 py-20 md:px-8 md:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute right-0 top-16 h-80 w-80 rounded-full bg-[#F7A814]/8 blur-3xl" />

      <div className="container relative mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#12345A]/15 bg-white px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.24em] text-[#12345A] shadow-sm">
            <FaChartLine className="text-[#176447]" />
            <span className="font-hindi text-[11px] tracking-normal">प्रगति एवं पारदर्शिता</span>
            <span aria-hidden="true">·</span>
            2013 → 2026
          </span>
          <h2 className="mt-5 font-serif text-3xl font-bold leading-tight tracking-tight text-[#12345A] sm:text-4xl md:text-5xl">
            Thirteen audited years.
            <span className="block text-[#176447]">Every report kept public.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl font-hindi text-sm leading-relaxed text-[#4A5A66] sm:text-base">
            हर वित्तीय वर्ष का ऑडिटेड रिकॉर्ड संस्था के पास सुरक्षित है और नीचे दिए लिंक से देखा जा सकता है।
            नीचे का ग्राफ़ बताता है कि 2013 से अब तक कितने वर्षों का लेखा-परीक्षण रिकॉर्ड लगातार बना है।
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          <div className="rounded-[1.75rem] border border-[#12345A]/10 bg-white p-5 shadow-[0_24px_60px_-40px_rgba(18,52,90,0.6)] sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#7A8794]">Audit coverage</p>
                <p className="mt-1 font-serif text-lg font-bold text-[#12345A]">Annual audited reports <span className="font-hindi text-base">· वार्षिक ऑडिट</span></p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Complete
              </span>
            </div>

            <div className="mt-6 flex h-56 items-end gap-1.5 sm:gap-2.5">
              {AUDITED_YEARS.map((item, index) => (
                <div key={item.year} className="group relative flex h-full flex-1 flex-col justify-end">
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Audited report ${item.year}`}
                    className="relative block w-full rounded-t-md bg-gradient-to-t from-[#12345A] via-[#176447] to-[#F7A814] transition-all duration-300 hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#12345A]"
                    style={{ height: `${28 + (index / (AUDITED_YEARS.length - 1)) * 72}%` }}
                  >
                    <span className="pointer-events-none absolute -top-8 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-[#12345A] px-2 py-1 text-[10px] font-bold text-white group-hover:block">
                      {item.year} · Audited
                    </span>
                  </a>
                </div>
              ))}
            </div>

            <div className="mt-2 flex gap-1.5 border-t border-[#E2E8EE] pt-2 sm:gap-2.5">
              {AUDITED_YEARS.map((item) => (
                <span key={item.year} className="flex-1 text-center text-[8px] font-bold text-[#7A8794] sm:text-[10px]">
                  {item.year.slice(2, 4)}
                </span>
              ))}
            </div>

            <div className="mt-4 flex flex-col gap-1.5 rounded-xl bg-[#F4F7FA] px-4 py-3 text-[11px] leading-relaxed text-[#4A5A66]">
              <span className="font-hindi"><strong className="font-bold text-[#12345A]">कैसे पढ़ें:</strong> हर बार एक वित्तीय वर्ष = एक ऑडिटेड रिपोर्ट. बार पर क्लिक करके रिपोर्ट खोलें।</span>
              <span className="text-[#7A8794]">Bar height shows cumulative audited years on record — not beneficiary counts.</span>
            </div>
          </div>

          <div className="grid auto-rows-min content-between gap-4 sm:grid-cols-2">
            {STATS.map(({ value, label, sub }, index) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.45, delay: index * 0.07 }}
                className="flex flex-col rounded-2xl border border-[#12345A]/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <p className="font-serif text-3xl font-bold text-[#12345A]">{value}</p>
                <div className="mt-2">
                  <p className="text-xs font-bold text-[#33424E]">{label}</p>
                  <p className="mt-1 font-hindi text-[11px] leading-relaxed text-[#7A8794]">{sub}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mt-8 rounded-[1.75rem] border border-[#12345A]/10 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="font-serif text-xl font-bold text-[#12345A] sm:text-2xl">Annual audited reports</h3>
              <p className="mt-1 font-hindi text-xs text-[#7A8794]">वार्षिक ऑडिटेड रिपोर्ट — वर्ष चुनकर देखें</p>
            </div>
            <Link
              to="/Transparency"
              className="inline-flex items-center gap-2 rounded-full border border-[#12345A]/20 px-4 py-2 text-xs font-bold text-[#12345A] transition hover:border-[#F7A814] hover:bg-amber-50"
            >
              <FaShieldAlt /> Full transparency records <FaArrowRight className="text-[10px]" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {AUDITED_YEARS.map((item) => (
              <a
                key={item.year}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-2 rounded-xl border border-[#12345A]/10 bg-[#F8FAFC] px-3 py-2.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#F7A814]/60 hover:bg-amber-50/60"
              >
                <span className="flex items-center gap-2 text-xs font-bold text-[#12345A]">
                  <FaFilePdf className="text-[#B4232A]" /> {item.year}
                </span>
                <FaExternalLinkAlt className="text-[9px] text-[#7A8794] transition group-hover:text-[#12345A]" />
              </a>
            ))}
          </div>

          <div className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-[11px] leading-relaxed text-emerald-900">
            <FaCheckCircle className="mt-0.5 shrink-0" />
            <span className="font-hindi">
              रिपोर्ट Google Drive पर सुरक्षित हैं और नए टैब में खुलती हैं। पंजीकरण, 12AB, CSR-1, NGO Darpan और
              PAN रिकॉर्ड भी <Link to="/Transparency" className="font-bold underline underline-offset-2">Transparency</Link> पेज पर उपलब्ध हैं।
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
