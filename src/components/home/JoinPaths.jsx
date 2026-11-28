import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  FaUsers, FaHandsHelping, FaHeart, FaHandshake, FaArrowRight, FaSignInAlt,
  FaIdCard, FaCertificate, FaUserPlus, FaCheckCircle, FaWhatsapp, FaEnvelope, FaLaptop,
} from "react-icons/fa";

const PATHS = [
  {
    title: "MEMBER",
    hi: "सदस्य बनें",
    text: "संस्था की दीर्घकालिक सेवा यात्रा और सामाजिक संकल्प का अभिन्न हिस्सा बनें।",
    path: "/JoinUs?role=member",
    icon: FaUsers,
  },
  {
    title: "VOLUNTEER",
    hi: "स्वयंसेवक बनें",
    text: "अपने समय, कौशल और सेवा-भावना से जमीनी अभियानों को मजबूती दें।",
    path: "/JoinUs?role=volunteer",
    icon: FaHandsHelping,
  },
  {
    title: "SUPPORTER / DONOR",
    hi: "सहयोगकर्ता / दानदाता",
    text: "पारदर्शी सहयोग से बच्चों की शिक्षा व स्वास्थ्य को आगे बढ़ाएं। 80G कर-लाभ केवल वैध अंतिम स्वीकृति लागू होने पर ही उपलब्ध होगा।",
    path: "/Donate",
    icon: FaHeart,
  },
];

const SHORT_CARDS = [
  { title: "Member & Volunteer", sub: "Join our social mission" },
  { title: "Donor & Collaborator", sub: "Support meaningful change" },
  { title: "Internship & Digital Volunteer", sub: "Contribute your skills" },
  { title: "Digital ID Card & Certificate", sub: "For eligible participants" },
];

const STEPS = [
  { icon: FaUserPlus, title: "Register", text: "Signup form bharo — naam, email, mobile." },
  { icon: FaCheckCircle, title: "Verify", text: "Email/OTP se profile verify hoti hai." },
  { icon: FaLaptop, title: "Dashboard", text: "Member portal me apni activity dekho." },
  { icon: FaIdCard, title: "Download", text: "Eligible hone par ID card + certificate." },
];

export default function JoinPaths({ onLogin }) {
  return (
    <section id="get-involved" className="relative isolate scroll-mt-28 overflow-hidden bg-gradient-to-br from-[#051424] via-[#0A2340] to-[#0D345B] px-5 py-20 text-white md:px-8 md:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-[#F7A814]/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 bottom-10 h-96 w-96 rounded-full bg-[#176447]/15 blur-3xl" />

      <div className="container relative mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-white/[0.08] px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.24em] text-amber-300">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            Get Involved
            <span aria-hidden="true" className="font-hindi tracking-normal">· जुड़िए</span>
          </span>
          <h2 className="mt-5 font-serif text-3xl font-bold leading-tight sm:text-4xl md:text-5xl">
            Be Part of the Journey
          </h2>
          <p className="mx-auto mt-4 max-w-2xl font-hindi text-sm leading-relaxed text-slate-300 sm:text-base">
            आज Swastik Srijan Foundation से जुड़िए। हर नागरिक, पेशेवर और संस्था के लिए सहयोग का एक सार्थक
            मार्ग है — अपनी भूमिका चुनिए।
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PATHS.map(({ title, hi, text, path, icon: Icon }, index) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
            >
              <Link
                to={path}
                className="group flex h-full flex-col justify-between rounded-3xl border border-white/15 bg-white/[0.06] p-7 shadow-xl backdrop-blur-md transition-all duration-300 hover:-translate-y-2 hover:border-amber-400 hover:bg-white/[0.12]"
              >
                <div>
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/15 text-2xl text-amber-300 transition-colors group-hover:bg-amber-400 group-hover:text-[#12345A]">
                    <Icon />
                  </span>
                  <h3 className="mt-6 text-xl font-bold tracking-tight text-white">{title}</h3>
                  <p className="mt-1 font-hindi text-xs font-semibold text-amber-300">{hi}</p>
                  <p className="mt-4 font-hindi text-sm leading-relaxed text-slate-300">{text}</p>
                </div>
                <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-4 text-xs font-black uppercase tracking-wider text-amber-300 group-hover:text-white">
                  <span>Join / Explore</span>
                  <FaArrowRight className="transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <Link
          to="/PartnerWithUs"
          className="group mt-5 flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/12 bg-white/[0.04] px-6 py-5 backdrop-blur transition-all duration-300 hover:border-amber-300/60 hover:bg-white/[0.08] sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-amber-300">
              <FaHandshake />
            </span>
            <div>
              <p className="text-sm font-bold uppercase tracking-wide">Partner <span className="font-hindi tracking-normal">· साझेदार बनें</span></p>
              <p className="mt-1 font-hindi text-xs leading-relaxed text-slate-300">
                आपकी संस्था / कंपनी / ट्रस्ट SSF के साथ CSR व विकास योजनाओं में सहयोग कर सकती है।
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-300 group-hover:text-white">
            Partner With Us <FaArrowRight className="text-[10px]" />
          </span>
        </Link>

        <div className="mt-14 grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10">
          <div className="relative overflow-hidden rounded-3xl border border-amber-300/25 bg-gradient-to-br from-[#0B2A48] via-[#0E355D] to-[#12405F] p-6 shadow-2xl">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,rgba(247,168,20,0.22),transparent_55%)]" />

            <div className="relative">
              <div className="rounded-2xl border border-white/20 bg-white/95 p-4 text-[#12345A] shadow-xl">
                <div className="flex items-center justify-between border-b border-[#12345A]/10 pb-3">
                  <div>
                    <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#176447]">Swastik Srijan Foundation</p>
                    <p className="mt-0.5 font-serif text-sm font-bold">Digital Identity Card</p>
                  </div>
                  <FaIdCard className="text-xl text-[#12345A]/40" />
                </div>

                <div className="mt-3 flex gap-3">
                  <div className="flex h-16 w-14 shrink-0 items-center justify-center rounded-lg bg-[#12345A] text-2xl text-amber-300">
                    <FaUsers />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9px] font-bold uppercase tracking-widest text-[#7A8794]">Member Name</p>
                    <p className="truncate text-sm font-bold">Your Full Name</p>
                    <p className="mt-1 text-[9px] font-bold uppercase tracking-widest text-[#7A8794]">Role</p>
                    <p className="text-[11px] font-semibold text-[#176447]">Member / Volunteer</p>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#12345A]/10 pt-3 text-[9px]">
                  <div>
                    <p className="font-bold uppercase tracking-widest text-[#7A8794]">Member ID</p>
                    <p className="font-mono text-[11px] font-bold">SSF-2026-00000</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold uppercase tracking-widest text-[#7A8794]">Valid Till</p>
                    <p className="font-mono text-[11px] font-bold">31 Dec 2026</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.07] px-4 py-3">
                <FaCertificate className="text-lg text-amber-300" />
                <p className="text-[11px] leading-relaxed text-slate-200">
                  Participation / service certificate bhi isi portal se download hota hai — eligible
                  members & volunteers ke liye.
                </p>
              </div>

              <ul className="mt-4 space-y-2 rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-3">
                {[
                  "Digital ID card (PDF download)",
                  "Participation / service certificate (PDF)",
                  "Secure member dashboard access",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-300">
                    <FaCheckCircle className="mt-0.5 shrink-0 text-emerald-400" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <h3 className="font-serif text-xl font-bold sm:text-2xl">
              Account, ID Card aur Certificate — ek hi jagah
            </h3>
            <p className="mt-2 font-hindi text-sm leading-relaxed text-slate-300">
              Verified account banane ke baad member portal me apni profile, activity aur documents
              manage kar sakte hain.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {STEPS.map(({ icon: Icon, title, text }, index) => (
                <div key={title} className="rounded-2xl border border-white/12 bg-white/[0.05] p-4">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-400/20 text-[11px] font-black text-amber-300">
                      {index + 1}
                    </span>
                    <Icon className="text-sm text-amber-300" />
                    <p className="text-xs font-bold uppercase tracking-wide">{title}</p>
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-slate-300">{text}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              {SHORT_CARDS.map(({ title, sub }) => (
                <div key={title} className="rounded-lg border border-sky-200/25 bg-white/[0.06] px-3 py-2">
                  <span className="block text-[11px] font-bold text-white">{title}</span>
                  <span className="mt-0.5 block text-[10px] text-slate-300">{sub}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link
                to="/Signup"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-5 py-2.5 text-xs font-black text-[#12345A] shadow-md transition hover:brightness-110"
              >
                <FaUserPlus /> Join SSF
              </Link>
              <button
                type="button"
                onClick={() => onLogin?.()}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
              >
                <FaSignInAlt /> Login
              </button>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <a
                href="https://wa.me/919718346691?text=New%20Signup%0AName%3A%20%0AEmail%3A%20%0APhone%3A%20"
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-emerald-400/60 bg-emerald-500/10 px-3 py-2 text-[11px] font-bold text-white transition hover:bg-emerald-500/20"
              >
                <FaWhatsapp /> WhatsApp
              </a>
              <a
                href="mailto:info@swastiksrijan.org?subject=New%20signup%20alert&body=New%20login%2Fsignup%20activity%20on%20website."
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-sky-400/60 bg-sky-500/10 px-3 py-2 text-[11px] font-bold text-white transition hover:bg-sky-500/20"
              >
                <FaEnvelope /> Email
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
