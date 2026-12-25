import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion as Motion } from "framer-motion";
import {
  FaArrowRight, FaBookOpen, FaBuilding, FaFileAlt,
  FaHandshake, FaHeart, FaLeaf, FaUsers, FaLaptop,
  FaGraduationCap, FaShieldAlt, FaNewspaper, FaChartLine, FaSeedling,
  FaBullseye, FaHandsHelping, FaCompass, FaCheckCircle, FaAward,
  FaIdCard, FaCertificate, FaUserCircle, FaSignInAlt, FaQuoteLeft, FaPlay,
  FaTimes, FaSearchPlus, FaExternalLinkAlt
} from "react-icons/fa";
import ImpactTimeline from "../components/ImpactTimeline";
import VoiceOfThought from "../components/VoiceOfThought";
import EliteDonationCard from "../components/EliteDonationCard";
import AuthModal from "../components/AuthModal";
import OptimizedImage from "../components/OptimizedImage";
import { CONTACT_INFO } from "../config/contact";
import { annualReports, publicDocuments } from "../data/transparencyRecords";
import logoImg from "../assets/new-logo.webp";
import heroPhoto from "../assets/hero-srijan-2026-12.webp";
import eventPhoto from "../assets/impact-hero-2026-12.webp";

const values = [
  { 
    title: "Integrity", 
    hi: "ईमानदारी", 
    text: "Act responsibly, maintain transparent records, and communicate truthfully at every step.",
    tag: "Ethical Standard" 
  },
  { 
    title: "Dignity", 
    hi: "गरिमा", 
    text: "Respect every community member without bias, fostering self-worth and genuine equality.",
    tag: "Human First" 
  },
  { 
    title: "Inclusion", 
    hi: "समावेशिता", 
    text: "Encourage active grassroots participation, ensuring opportunities reach the last person.",
    tag: "Equal Opportunity" 
  },
  { 
    title: "Accountability", 
    hi: "जवाबदेही", 
    text: "Value transparency and responsible stewardship of all institutional and public resources.",
    tag: "Statutory Trust" 
  },
];

const focusAreas = [
  { 
    title: "Education & Learning", 
    hi: "शिक्षा एवं सीखना", 
    image: "/images/real/children-mat-session.webp", 
    icon: <FaBookOpen />, 
    path: "/OurInitiatives", 
    text: "Remedial learning, community study sessions, and academic assistance to lower rural dropout rates." 
  },
  { 
    title: "Skills & Livelihoods", 
    hi: "कौशल एवं आजीविका", 
    image: "/images/real/women_empowerment_tailoring.webp", 
    icon: <FaGraduationCap />, 
    path: "/SkillPrograms", 
    text: "Practical vocational training, tailoring, and micro-enterprise pathways to self-reliance." 
  },
  { 
    title: "Health & Well-being", 
    hi: "स्वास्थ्य एवं कल्याण", 
    image: "/images/real/vision-health-camp.webp", 
    icon: <FaHeart />, 
    path: "/OurInitiatives#health", 
    text: "Preventive health camps, vision screening drives, hygiene literacy, and maternal health guidance." 
  },
  { 
    title: "Women & Child Welfare", 
    hi: "महिला एवं बाल कल्याण", 
    image: "/images/real/women_community_meeting.webp", 
    icon: <FaUsers />, 
    path: "/OurInitiatives", 
    text: "Self-help group mobilization, women rights awareness, dignity, nutrition, and child safety." 
  },
  { 
    title: "Digital Learning", 
    hi: "डिजिटल शिक्षा", 
    image: "/images/real/computer-donation-clean-v2.webp", 
    icon: <FaLaptop />, 
    path: "/LearningHub", 
    text: "Modern computer literacy, responsible technology orientation, and digital learning assets." 
  },
  { 
    title: "Environment & Awareness", 
    hi: "पर्यावरण एवं जागरूकता", 
    image: "/images/real/tree_plantation.webp", 
    icon: <FaLeaf />, 
    path: "/OurInitiatives#awareness", 
    text: "Community tree afforestation drives, water conservation drives, and eco-responsibility rallies." 
  },
];

const proofItems = [
  { 
    title: "Registration & Legal Identity", 
    text: "Society registration details under MP Society Registration Act (Since Dec 2013).", 
    icon: <FaFileAlt />,
    meta: "Public Record Available" 
  },
  { 
    title: "Statutory Approvals", 
    text: "12AB, CSR-1, PAN and other institutional records are available for verification; 80G status is shown separately.", 
    icon: <FaShieldAlt />,
    meta: "Records available for review" 
  },
  { 
    title: "Financial & Statutory Records", 
    text: "Relevant financial and statutory records can be shared for institutional due diligence, subject to availability and applicable disclosure requirements.", 
    icon: <FaChartLine />,
    meta: "Due-diligence support" 
  },
];

const activityCards = [
  {
    image: "/images/real/children-learning-pledge.webp",
    alt: "Children raising their hands with books at a learning session",
    label: "Education",
    title: "Learning with the Community",
    hi: "समुदाय के साथ सीखना",
    text: "A selected photograph from a past community learning activity; future sessions depend on resources and local planning.",
    badge: "Past Activity",
    location: "Rewa, MP",
    link: "/Media"
  },
  {
    image: "/images/real/skills-participation-collage-2026-12.webp",
    alt: "Women at a community meeting, a tailoring session and a mushroom training session",
    label: "Women & Skills",
    title: "Skills, Confidence & Participation",
    hi: "कौशल, आत्मविश्वास एवं सहभागिता",
    text: "A selected photograph from a past skills-related community activity; future training depends on funding and implementation planning.",
    badge: "Past Activity",
    location: "Rewa, MP",
    link: "/Media"
  },
  {
    image: "/images/real/tree_plantation.webp",
    alt: "Tree plantation activity",
    label: "Environment",
    title: "Awareness Through Direct Action",
    hi: "प्रत्यक्ष कार्य से जागरूकता",
    text: "A selected photograph from a past environment-related activity; future drives depend on local coordination and available resources.",
    badge: "Past Activity",
    location: "Rewa, MP",
    link: "/Media"
  },
  {
    image: "/images/real/sonauri-training-2026-12.webp",
    alt: "Mushroom and vermicompost livelihood training with rural families in Sonauri, Rewa",
    label: "Skills & Livelihood",
    title: "Mushroom & Vermicompost Livelihood Training",
    hi: "मशरूम एवं गोबर आधारित स्वरोजगार प्रशिक्षण",
    text: "In Sonauri village, Rewa, rural families were trained and guided in mushroom cultivation and cow-dung-based vermicompost livelihood practices.",
    badge: "Recent Initiative",
    location: "Sonauri, Rewa",
    video: "https://youtu.be/cd6hy4qH8XU",
    link: "/Blog"
  },
  {
    image: "/images/real/ssf-nursery-rahat-2026-12.webp",
    alt: "Mango and other fruit saplings being planted at the Rahat nursery site, Rewa",
    label: "Environment",
    title: "Rahat & Sonauri Nursery Initiative",
    hi: "रहट एवं सोनौरी नर्सरी पहल",
    text: "In December 2026 (8–13 Dec), more than 50 mango and other fruit saplings were planted in Rahat, Rewa district. Nursery work has begun at two locations — Rahat and Sonauri — and sapling preparation is in progress.",
    badge: "Work in Progress",
    location: "Rahat & Sonauri, Rewa",
    date: "Dec 2026",
    link: "/OurInitiatives#environment"
  },
];

const pressItems = [
  {
    image: "/images/real/newspaper-clipping.webp",
    alt: "Star Samachar newspaper page reporting masks and sanitiser distribution by SSF in Dadar, Rewa",
    label: "Mask & Sanitiser Distribution",
    hi: "मास्क एवं सैनिटाइज़र वितरण",
    source: "Regional Media",
    kind: "Print clipping",
    caption: "Star Samachar report on masks, sanitiser and Covid-19 awareness work carried out in Dadar, Rewa."
  },
  {
    image: "/images/real/news_media_1.webp",
    alt: "Newspaper report on a computer set and printer handed to a government school in Rewa",
    label: "Computers for a Government School",
    hi: "स्कूल को कम्प्यूटर भेंट",
    source: "District News",
    kind: "Print clipping",
    caption: "Report on a computer set and printer handed to Government High School, Dadar, Rewa, for digital learning."
  },
  {
    image: "/images/real/online-food-support-clipping.webp",
    alt: "Newspaper report on ration arranged online for a migrant worker's family in Rewa",
    label: "Online Ration for a Migrant Family",
    hi: "प्रवासी परिवार को ऑनलाइन राहत",
    source: "Print Archives",
    kind: "Print clipping",
    caption: "Report on ration bought online and delivered to a migrant worker's family in Rewa during the Covid-19 period."
  },
];

const accountabilityCards = [
  { title: "Impact & Outcomes", hi: "प्रभाव एवं परिणाम", text: "Verified impact assessments, field reports, and project indicators.", path: "/Impact", icon: <FaBullseye />, tag: "Reports & outcomes", cta: "View impact records" },
  { title: "Stories & Activities", hi: "कहानियाँ एवं गतिविधियाँ", text: "Grassroot change narratives from children, families, and village groups.", path: "/Stories", icon: <FaHeart />, tag: "Field voices", cta: "Read field stories" },
  { title: "Service Journey", hi: "सेवा यात्रा", text: "Institutional chronology and governance milestones since December 2013.", path: "/Journey", icon: <FaCompass />, tag: "Since 2013", cta: "Trace the timeline" },
  { title: "Media & Updates", hi: "मीडिया एवं अपडेट", text: "Official announcements, photo galleries, and registered updates.", path: "/Media", icon: <FaLaptop />, tag: "Press & photos", cta: "Open media gallery" },
];

const ethicalCommitments = [
  "Field execution is checked before an activity is published as a programme indicator.",
  "Records are kept year-wise, from 2013–14 to the current financial year.",
  "Statutory papers are shared for institutional due diligence on request."
];

const auditedAccounts = publicDocuments.find((doc) => doc.title === "Audited Accounts");
const latestAnnualReport = annualReports[annualReports.length - 1];

// Field photographs for the auto-scrolling strip: 4:5 crops served from
// /images/glimpses so fifteen cards stay light. Labels sit on a small chip.
const communityPhotoStrip = [
  { src: "/images/glimpses/learning-children.jpg", title: "Children learning and playing together", alt: "Children gathered together during a community learning activity", label: "Learning" },
  { src: "/images/glimpses/outdoor-class.jpg", title: "Outdoor class with village children", alt: "Children sitting on mats during an outdoor class taken by a teacher", label: "Education" },
  { src: "/images/glimpses/children-raising-hands.jpg", title: "Children raising their hands", alt: "Children raising their hands enthusiastically at a community session", label: "Participation" },
  { src: "/images/glimpses/women-meeting.jpg", title: "Women at a community meeting", alt: "Women sitting together on a carpet during a village meeting", label: "Women's Group" },
  { src: "/images/glimpses/women-group-discussion.jpg", title: "Village women's group discussion", alt: "Women sitting in a group during a village awareness discussion", label: "Community Meeting" },
  { src: "/images/glimpses/health-centre-visit.jpg", title: "Community health centre visit", alt: "SSF worker outside a government health centre during a community visit", label: "Health Literacy" },
  { src: "/images/glimpses/community-hall-session.jpg", title: "Learning session in the community hall", alt: "Teacher guiding children during a session in a community hall", label: "Classroom" },
  { src: "/images/glimpses/tree-plantation.jpg", title: "Tree planting activity", alt: "Sapling being planted during an SSF environment activity", label: "Environment" },
  { src: "/images/glimpses/village-ground-play.jpg", title: "Children at play on the village ground", alt: "Children holding hands and playing on a village ground", label: "Ground Action" },
  { src: "/images/glimpses/stationery-distribution.jpg", title: "Educational stationery distribution", alt: "Children receiving educational stationery from SSF volunteers", label: "Stationery Support" },
  { src: "/images/glimpses/learning-hub-books.jpg", title: "Books and certificates at the Learning Hub", alt: "Children holding books and certificates in front of the SSF Learning Hub banner", label: "Learning Hub" },
  { src: "/images/glimpses/felicitation.jpg", title: "Felicitation at a community event", alt: "Guest being felicitated with a garland during an SSF community event", label: "Recognition" },
  { src: "/images/glimpses/education-meeting.jpg", title: "Community education meeting", alt: "Families sitting together at a village education meeting", label: "Community" },
  { src: "/images/glimpses/village-children.jpg", title: "Children from a village community", alt: "Group of village children standing together", label: "Children & Youth" },
  { src: "/images/glimpses/members-event.jpg", title: "SSF members at a community event", alt: "Swastik Srijan Foundation members at a community event", label: "Our Network" },
];


function HomeSymbolicPhotoBand({ items, className = "" }) {
  return (
    <div className={`grid grid-cols-2 gap-3 sm:gap-5 ${className}`}>
      {items.map((item) => (
        <figure key={item.label} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="aspect-[4/3] overflow-hidden bg-slate-100">
            <img
              src={item.src}
              alt={item.alt}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
          <figcaption className="flex flex-col gap-1.5 px-3 py-2.5">
            <span className="font-hindi text-[13px] font-semibold leading-snug text-[#12345A]">{item.label}</span>
            <span className="w-fit rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">प्रतीकात्मक चित्र</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export default function Home() {
  const [loginOpen, setLoginOpen] = useState(false);
  const [authMode, setAuthMode] = useState("signup");
  const [openPress, setOpenPress] = useState(null);

  useEffect(() => {
    if (!openPress) return;
    const onKey = (event) => {
      if (event.key === "Escape") setOpenPress(null);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [openPress]);

  return (
    <main className="w-full overflow-hidden bg-[#FAF9F5] font-sans text-[#26343D] antialiased selection:bg-[#F59E0B]/30">
      
      {/* ================= HERO SECTION ================= */}
      <section className="ssf-hero-offset relative isolate flex min-h-[680px] items-center overflow-hidden bg-[#12345A] pb-20 text-white sm:min-h-[720px] sm:pb-20 md:min-h-[780px] md:pb-[10rem]">
        
        {/* Visual backdrop: children in an SSF learning session. On phones the
            banner sits as a band that fades into the hero, so the copy stays on
            top of the photograph instead of over one heavily cropped face. */}
        <div className="absolute inset-x-0 top-0 -z-20 h-[660px] md:inset-0 md:h-full">
          <img
            src={heroPhoto}
            alt="Children sitting with books and a teacher in a Swastik Srijan Foundation learning session"
            className="h-full w-full object-cover object-center [mask-image:linear-gradient(to_bottom,black_55%,transparent_100%)] md:[mask-image:none]"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </div>
        
        {/* Multi-layered Architectural Gradients */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#04121F]/95 via-[#06192C]/72 to-[#0B2E4E]/35 md:from-[#04121F]/93 md:via-[#06192C]/58 md:to-[#0B2E4E]/12" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_25%,rgba(245,158,11,0.10),transparent_48%),linear-gradient(0deg,#07192C_0%,transparent_60%)]" />
        <div className="absolute inset-0 -z-10 bg-[#04121F]/45 md:hidden" />
        
        {/* Soft Ambient Vector Circles */}
        <div className="pointer-events-none absolute -right-48 -top-36 -z-10 h-[500px] w-[500px] rounded-full border border-amber-400/20 shadow-[0_0_90px_rgba(245,158,11,0.06)] md:h-[720px] md:w-[720px]" />
        <div className="pointer-events-none absolute -right-20 -bottom-24 -z-10 h-72 w-72 rounded-full border border-white/5" />

        <div className="container mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 md:px-10 lg:grid-cols-[minmax(0,1.25fr)_26rem] lg:gap-8">

          
          <Motion.div 
            initial={{ opacity: 0, y: 22 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.65, ease: "easeOut" }} 
            className="max-w-4xl"
          >
            {/* Trust Micro-Tag */}
            <div className="mt-2 flex flex-wrap items-center gap-2 sm:gap-2.5">
              <div className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-amber-400/35 bg-white/[0.07] px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-300 shadow-xl backdrop-blur-md sm:gap-2.5 sm:px-4 sm:py-2 sm:text-[13px] sm:tracking-[0.18em]">
                <FaSeedling className="shrink-0 text-amber-400 text-[13px] sm:text-[15px]" />
                <span>Registered Society · Dedicated Since 2013</span>
              </div>

              {/* Mobile/tablet only — desktop pe ye badge right column me hai */}
              <span className="mt-2 inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-white/[0.08] px-3.5 py-2 text-[12px] font-bold uppercase tracking-wider text-amber-300 shadow-xl backdrop-blur-md sm:px-4 sm:text-[13px] lg:hidden">
                <FaShieldAlt className="shrink-0 text-amber-400" /> Statutory Transparency
              </span>
            </div>

            <p className="mt-5 text-base font-semibold tracking-wide text-slate-300 sm:text-lg md:text-xl">
              Swastik Srijan Foundation Samiti
            </p>

            <p className="mt-1.5 font-hindi text-base font-medium text-amber-200/90 sm:text-lg md:text-xl">
              सहयोग <span className="px-1 text-amber-400">•</span> कौशल <span className="px-1 text-amber-400">•</span> जागरूकता <span className="px-1 text-amber-400">•</span> सृजन
            </p>

            {/* Impact Headline */}
            <h1 className="mt-6 font-serif text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl lg:text-[4.75rem] lg:leading-[1.08]">
              Creating Change. <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-amber-300 via-amber-200 to-yellow-400 bg-clip-text text-transparent">
                Inspiring Lives.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg md:text-xl md:leading-relaxed">
              Advancing inclusive grassroots development across Rewa, Madhya Pradesh & India through quality education, rural skill incubation, preventive health, and statutory integrity.
            </p>

            <p className="mt-3 max-w-2xl font-hindi text-[15px] leading-relaxed text-slate-300 sm:text-base">
              शिक्षा, कौशल, स्वास्थ्य-जागरूकता, पर्यावरण संरक्षण और नैतिक साझेदारी के माध्यम से समावेशी सामुदायिक विकास की दिशा में सतत प्रयास।
            </p>

            {/* Primary Action Buttons */}
            <div className="mt-10 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap">
              <a 
                href={CONTACT_INFO.social.razorpay} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="ssf-nav-donate inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-8 py-3.5 text-[15px] font-extrabold shadow-xl shadow-amber-500/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
              >
                <FaHeart className="text-red-500 text-base" /> Support the Mission
              </a>

              <Link 
                to="/About" 
                className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#176447] to-[#176447] px-7 py-3.5 text-[15px] font-bold text-white shadow-lg shadow-emerald-900/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-emerald-900/45 hover:brightness-110"
              >
                Discover SSF <FaArrowRight className="text-[13px]" />
              </Link>

              <Link 
                to="/FundingPartnerships" 
                className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border border-amber-400/60 bg-amber-400/10 px-6 py-3.5 text-[15px] font-bold text-amber-300 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-amber-400/20 hover:text-white"
              >
                CSR & Institutional Partnerships <FaHandshake className="text-base" />
              </Link>

              <button
                type="button"
                onClick={() => { setAuthMode("signup"); setLoginOpen(true); }}
                className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border border-amber-300/80 bg-[#FAF9F5] px-6 py-3.5 text-[15px] font-extrabold text-[#12345A] shadow-lg shadow-black/15 transition-all duration-300 hover:-translate-y-1 hover:border-amber-400 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
              >
                <FaUsers /> Join SSF
              </button>
            </div>

            {/* Official Compliance Badges Bar */}
            <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-md">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] font-semibold text-slate-200 sm:text-[15px]">
                <span className="inline-flex items-center gap-1.5 text-emerald-400">
                  <FaCheckCircle className="text-[13px]" /> 12AB Registered
                </span>
                <span className="text-slate-500" aria-hidden="true">|</span>
                <span className="inline-flex items-center gap-1.5 text-amber-300">
                  <FaCheckCircle className="text-[13px]" /> 80G Final Application Pending
                </span>
                <span className="text-slate-500" aria-hidden="true">|</span>
                <span className="inline-flex items-center gap-1.5 text-sky-400">
                  <FaCheckCircle className="text-[13px]" /> CSR-1 Registered
                </span>
                <span className="text-slate-500" aria-hidden="true">|</span>
                <span className="text-slate-200">
                  NGO Darpan • NITI Aayog
                </span>
              </div>
            </div>

          </Motion.div>

          {/* Right-side trust card stays inside the hero grid on desktop. */}
          <Motion.div 
            initial={{ opacity: 0, x: 20 }} 
            animate={{ opacity: 1, x: 0 }} 
            transition={{ duration: 0.65, delay: 0.2 }} 
            className="relative hidden min-h-[520px] flex-col items-end justify-end lg:flex lg:self-stretch"
          >
            {/* Badge + mission card stay together at the bottom */}
            <div className="flex w-full flex-col items-end gap-3 lg:translate-y-[1in] lg:translate-x-[min(1.25in,max(40px,calc(50vw_-_600px)))]">
            <div className="mt-0 inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-white/[0.08] px-4 py-2 text-[13px] font-bold uppercase tracking-wider text-amber-300 shadow-xl backdrop-blur-md">
              <FaShieldAlt className="text-amber-400" /> Statutory Transparency
            </div>

            {/* Mission and trust card */}
            <div className="relative w-full max-w-[17rem] self-end overflow-hidden rounded-2xl border border-amber-300/30 bg-gradient-to-br from-[#102F4D]/95 via-[#0B2340]/95 to-[#07192C]/95 p-5 shadow-[0_18px_45px_-18px_rgba(0,0,0,0.75)] backdrop-blur-xl before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-amber-300/80 before:to-transparent">
              <span className="inline-flex items-center rounded-full border border-amber-300/25 bg-amber-300/10 px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.16em] text-amber-200">
                Foundational Mission
              </span>
              <p className="mt-3 font-serif text-2xl font-bold leading-tight text-white">
                Service with purpose.
              </p>
              <p className="mt-1.5 font-serif text-2xl italic leading-tight text-amber-300">
                Progress through people.
              </p>
              <p className="mt-3 border-t border-white/10 pt-3 text-[13px] leading-relaxed text-slate-300">
                Community-focused work, responsible use of resources and clear records for every funded activity.
              </p>
            </div>
            </div>
          </Motion.div>

        </div>
      </section>


      {/* ========================================================================= */}
      {/* 3 CARDS IN A SINGLE UNIFIED INSTITUTIONAL FRAME (पुरानी डुप्लीकेट हटा दी गई) */}
      {/* ========================================================================= */}
      <section className="relative z-20 -mt-12 mb-0">
        <div className="relative overflow-hidden border-t border-amber-300/25 bg-[#06182B] py-10 text-white before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:z-10 before:h-px before:bg-gradient-to-r before:from-transparent before:via-amber-300/80 before:to-transparent sm:py-12 lg:py-14">

          {/* Field photograph behind the institutional frame, darkened so the copy stays legible */}
          <img
            src={eventPhoto}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-50 blur-[3px] saturate-50 scale-105"
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#04121F]/86 via-[#06231F]/90 to-[#07192C]/96" />
          
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-orange-500/5 via-yellow-400/5 to-transparent" />
        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 gap-6 divide-y divide-white/10 px-5 sm:px-8 lg:grid-cols-3 lg:gap-8 lg:divide-x lg:divide-y-0 lg:px-10 items-stretch">
            
            {/* FRAME PILLAR 1: संस्थागत पहचान व अधिदेश */}
            <div className="flex flex-col justify-between pt-2 lg:pt-0 lg:pr-8">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/15 border border-amber-400/30 px-3.5 py-1 text-[12px] font-extrabold uppercase tracking-widest text-amber-300">
                  <FaShieldAlt className="text-amber-400 text-[13px]" />
                  <span>Registered Society • Est. Dec 2013</span>
                </div>
                
                <h2 className="mt-5 font-serif text-2xl sm:text-3xl font-bold tracking-tight text-white leading-snug">
                  Swastik Srijan Foundation
                </h2>
                <p className="mt-2 text-[15px] font-semibold text-amber-300/95 tracking-wide">
                  Empowering Lives. Building a Better Bharat.
                </p>

                <p className="mt-4 text-[13px] font-hindi text-slate-200 leading-relaxed bg-white/[0.04] p-3 rounded-xl border border-white/5">
                  पंजीकृत संस्था • संपूर्ण भारत में कार्यक्षेत्र <br />
                  <span className="font-bold text-amber-200">सेवा • समर्पण • समग्र विकास</span>
                </p>

                <p className="mt-4 text-[13px] text-slate-200 leading-relaxed">
                  Operating with constitutional compliance under MP Society Registration Act. Ground interventions dedicated to inclusive community progress since December 2013.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-[12px] text-slate-300">
                <span className="font-mono font-semibold">Reg: 05/22/03/11448/13</span>
                <span className="text-emerald-400 font-bold">● Active Status</span>
              </div>
            </div>

            {/* FRAME PILLAR 2: डिजिटल कनेक्ट व नागरिक प्रोफाइल */}
            <div className="flex flex-col justify-between pt-6 lg:pt-0 lg:px-8">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-sky-500/15 border border-sky-400/30 px-3.5 py-1 text-[12px] font-extrabold uppercase tracking-widest text-sky-300">
                  <FaLaptop className="text-[13px]" />
                  <span>Your Digital Connection • नया</span>
                </div>

                <h3 className="mt-2 font-serif text-xl sm:text-2xl font-bold text-white">
                  Join SSF
                </h3>
                <p className="mt-1 text-[13px] text-slate-200 leading-relaxed">
                  Create your verified account and be a part of our mission.
                </p>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link to="/Signup" className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-3 py-2 text-[13px] font-black text-[#12345A] shadow-md hover:brightness-110 transition-all">
                    Join SSF
                  </Link>
                  <button type="button" onClick={() => { setAuthMode("login"); setLoginOpen(true); }} className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/10 px-3 py-2 text-[13px] font-bold text-white hover:bg-white/15 transition-all">
                    <FaSignInAlt className="mr-1.5" /> Login
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-sky-200/30 bg-white/[0.06] px-2.5 py-1.5 text-[13px] text-white"><span className="block font-bold text-[#F8FAFC]">Member & Volunteer</span><span className="mt-1 block text-[11px] text-[#CBD5E1]">Join our social mission</span></div>
                  <div className="rounded-lg border border-sky-200/30 bg-white/[0.06] px-2.5 py-1.5 text-[13px] text-white"><span className="block font-bold text-[#F8FAFC]">Donor & Collaborator</span><span className="mt-1 block text-[11px] text-[#CBD5E1]">Support meaningful change</span></div>
                  <div className="rounded-lg border border-sky-200/30 bg-white/[0.06] px-2.5 py-1.5 text-[13px] text-white"><span className="block font-bold text-[#F8FAFC]">Internship & Digital Volunteer</span><span className="mt-1 block text-[11px] text-[#CBD5E1]">Contribute your skills</span></div>
                  <div className="rounded-lg border border-sky-200/30 bg-white/[0.06] px-2.5 py-1.5 text-[13px] text-white"><span className="block font-bold text-[#F8FAFC]">Digital ID Card & Certificate</span><span className="mt-1 block text-[11px] text-[#CBD5E1]">For eligible participants</span></div>
                </div>

                <Link to="/Signup" className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#F7A814] bg-[#12345A] px-4 py-2 text-[13px] font-black text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#176447] hover:shadow-lg">
                  Create Account <FaArrowRight className="text-[11px]" />
                </Link>

                <div className="mt-3 flex items-center justify-center gap-2">
                  <a href="https://wa.me/919718346691?text=New%20Signup%0AName%3A%20%0AEmail%3A%20%0APhone%3A%20" target="_blank" rel="noreferrer" className="inline-flex flex-1 items-center justify-center rounded-full border border-emerald-400/60 bg-emerald-500/10 px-3 py-2 text-[13px] font-bold text-white hover:bg-emerald-500/20 transition-all">WhatsApp</a>
                  <span className="h-6 w-px bg-white/25" />
                  <a href="mailto:info@swastiksrijan.org?subject=New%20signup%20alert&body=New%20login%2Fsignup%20activity%20on%20website." className="inline-flex flex-1 items-center justify-center rounded-full border border-sky-400/60 bg-sky-500/10 px-3 py-2 text-[13px] font-bold text-white hover:bg-sky-500/20 transition-all">Email</a>
                </div>
              </div>
            </div>

            {/* FRAME PILLAR 3: हमारा संकल्प / GUIDING PROMISE */}
            <div className="flex flex-col justify-between pt-6 lg:pt-0 lg:pl-8">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3.5 py-1 text-[12px] font-extrabold uppercase tracking-widest text-emerald-300">
                  <FaAward className="text-[13px]" />
                  <span>Our Guiding Promise • हमारा संकल्प</span>
                </div>

                <div className="mt-5 relative">
                  <FaQuoteLeft className="text-3xl text-amber-400/20 absolute -top-3 -left-2" />
                  <blockquote className="pl-6 font-serif text-lg sm:text-xl font-bold leading-snug text-white">
                    “Serve with integrity. <br />
                    <span className="text-amber-300 italic">Act with compassion.”</span>
                  </blockquote>
                </div>

                <p className="mt-4 text-[13px] text-slate-200 leading-relaxed">
                  We strive to create lasting, meaningful social value through responsible action, community participation and institutional cooperation.
                </p>

                <div className="mt-4 p-3.5 rounded-2xl bg-amber-400/10 border border-amber-400/20 font-hindi text-[13px] leading-relaxed text-amber-100">
                  <strong className="block text-amber-300 mb-1">हमारा संकल्प:</strong>
                  ईमानदारी से सेवा, संवेदनशीलता के साथ कार्य और समाज के लिए स्थायी सकारात्मक परिवर्तन सुनिश्चित करना।
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10">
                <Link
                  to="/About"
                  className="inline-flex items-center gap-2 text-[13px] font-bold text-amber-300 hover:text-white transition-colors"
                >
                  संस्था के सिद्धांत एवं कार्यप्रणाली जानें <FaArrowRight className="text-[11px]" />
                </Link>
              </div>
            </div>

          </div>

          <div className="relative z-10 mx-auto mt-6 max-w-7xl border-t border-white/10 px-5 pt-5 sm:mt-7 sm:px-8 sm:pt-6 lg:px-10">
            <h3 className="text-center font-serif text-xl font-bold tracking-tight text-white sm:text-2xl">
              Building a Stronger, Kinder and More Inclusive Society
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
              {[
                [FaUsers, "Children & Youth"],
                [FaGraduationCap, "Education"],
                [FaHeart, "Health & Wellbeing"],
                [FaLeaf, "Sustainability"],
                [FaHandsHelping, "Community Development"],
              ].map(([Icon, label]) => (
                <div key={label} className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-3 text-center transition-all duration-300 hover:border-amber-300/40 hover:bg-white/[0.08]">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-300/25 bg-amber-300/10 text-base text-amber-300">
                    <Icon />
                  </span>
                  <span className="text-[13px] font-semibold leading-snug text-slate-100 sm:text-[15px]">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= KEY STATUTORY METRICS STRIP ================= */}
      <section className="relative isolate overflow-hidden border-y border-[#4A7899]/60 bg-[radial-gradient(ellipse_at_12%_0%,rgba(245,158,11,0.2),transparent_34%),radial-gradient(ellipse_at_88%_100%,rgba(45,212,191,0.17),transparent_36%),linear-gradient(115deg,#081A2E_0%,#123A60_52%,#174D68_100%)] pb-10 pt-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] md:pb-12 md:pt-7">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.12] bg-[radial-gradient(ellipse_at_18%_20%,rgba(245,190,75,0.55),transparent_35%),radial-gradient(ellipse_at_82%_78%,rgba(125,190,220,0.5),transparent_38%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-no-repeat bg-center bg-contain opacity-[0.06]" style={{ backgroundImage: `url(${logoImg})` }} />
        <div className="container mx-auto grid max-w-7xl gap-5 px-5 sm:grid-cols-2 lg:grid-cols-4 md:px-8">
          {[
            [FaShieldAlt, "Since 2013", "Registered Society (MP Act)", "10+ Years Dedicated Service"],
            [FaBuilding, "Rewa, MP", "Registered Head Office", "W.No 1, Dadar, Rewa 486446"],
            [FaCompass, "PAN India", "Constitutional Outreach", "Community Direct Delivery"],
            [FaFileAlt, "Audited Records", "Statutory Transparency", "Open Annual Disclosure"],
          ].map(([Icon, value, label, sub]) => (
            <div 
              key={label} 
              className="group relative overflow-hidden rounded-2xl border border-white/15 bg-white/[0.07] p-6 shadow-lg shadow-black/10 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-300/70 hover:bg-white/[0.11] hover:shadow-xl"
            >
              <span aria-hidden="true" className="absolute left-0 top-0 h-full w-1.5 bg-gradient-to-b from-amber-400 to-amber-600" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-serif text-2xl font-bold text-white">{value}</p>
                  <p className="mt-1 text-[15px] font-semibold text-slate-100">{label}</p>
                  <p className="mt-1 text-[13px] text-slate-300">{sub}</p>
                </div>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-amber-300/20 bg-white/10 text-amber-300 transition-colors duration-300 group-hover:bg-amber-400 group-hover:text-[#12345A]">
                  <Icon className="text-xl" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= DOCUMENTED ON-GROUND ACTIVITIES ================= */}
      <section className="px-5 pb-12 pt-8 md:px-8 md:pb-16 md:pt-10">
        <div className="container mx-auto max-w-7xl">
          
          <div className="mb-8 flex flex-col justify-between gap-6 md:mb-10 md:flex-row md:items-end">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#12345A]/5 px-3.5 py-1 flex-wrap items-center gap-x-1.5 text-[11px] font-bold uppercase leading-snug tracking-[0.14em] sm:text-[13px] sm:tracking-widest text-[#12345A]">
                <span>Work & Community</span>
                <span className="font-hindi text-xs font-semibold normal-case tracking-normal opacity-80">कार्य और समुदाय</span>
              </div>
              <h2 className="mt-4 font-serif text-3xl font-bold tracking-tight text-[#12345A] sm:text-4xl md:text-5xl">
                The work matters. So does the evidence.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                Explore documented grassroots programs and community initiatives. We believe institutional trust is earned through verifiable field action, not unsupported claims.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] font-bold uppercase tracking-wider text-slate-500">
                <span className="inline-flex items-center gap-1.5"><FaCheckCircle className="text-[#176447]" /> Documented field activities</span>
                <span>Rewa, Madhya Pradesh</span>
                <span>Since 2013</span>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-3">
              <Link to="/Media" className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-3 text-[15px] font-bold text-[#12345A] shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-md">
                <FaNewspaper className="text-amber-500" /> Media & Gallery
              </Link>
              <Link to="/Impact" className="inline-flex items-center gap-2 rounded-full bg-[#12345A] px-5 py-3 text-[15px] font-bold text-white shadow-md transition duration-300 hover:-translate-y-0.5 hover:bg-[#176447]">
                <FaChartLine className="text-amber-400" /> Work & Impact
              </Link>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {activityCards.map((item) => (
              <article 
                key={item.title} 
                className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-amber-400/60 hover:shadow-2xl"
              >
                <div className="relative h-60 overflow-hidden bg-slate-100 sm:h-64">
                  <img 
                    src={item.image} 
                    alt={item.alt} 
                    loading="lazy" 
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                  <span className="absolute left-4 top-4 rounded-full bg-[#12345A]/90 px-3.5 py-1 text-[13px] font-bold tracking-wide text-white backdrop-blur-md">
                    {item.label}
                  </span>
                  <span className={`absolute right-4 top-4 rounded-full px-3 py-0.5 text-[12px] font-extrabold uppercase tracking-wider ${item.badge === "Recent Initiative" ? "bg-amber-400 text-[#12345A]" : item.badge === "Work in Progress" ? "bg-sky-500 text-white" : "bg-slate-700/90 text-white"}`}>
                    {item.badge}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-7">
                  <div>
                    <h3 className="font-serif text-2xl font-bold text-[#12345A] group-hover:text-[#176447] transition-colors">
                      {item.title}
                    </h3>
                    <p className="mt-1 font-hindi text-[13px] font-semibold text-[#176447]">{item.hi}</p>
                    <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                      {item.text}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-2 text-[12px] font-bold uppercase tracking-wider text-slate-500">
                      <span>{item.location}</span>
                      <span className="h-1 w-1 rounded-full bg-slate-300" />
                      <span className="text-[#176447]">{item.date || "Documented"}</span>
                    </div>
                  </div>
                  
                  <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-slate-100 pt-5">
                    <Link to={item.link || "/Media"} className="inline-flex items-center gap-2 text-[15px] font-bold text-[#12345A] group-hover:text-[#176447]">
                      View documented activities <FaArrowRight className="text-[13px] transition-transform group-hover:translate-x-1" />
                    </Link>
                    {item.video && (
                      <a
                        href={item.video}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-[#176447]/10 px-3.5 py-1.5 text-[14px] font-bold text-[#176447] transition-colors hover:bg-[#176447] hover:text-white"
                      >
                        <FaPlay className="text-[11px]" /> Watch training video
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
            <Link to="/Media" className="group relative flex flex-col overflow-hidden rounded-3xl border border-[#12345A]/15 bg-[#12345A] p-8 text-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl">
              <img src="/images/real/documented-activities-2026-12.webp" alt="" loading="lazy" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-60 transition duration-700 group-hover:scale-105" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#12345A]/88 via-[#12345A]/72 to-[#176447]/82" />
              <div className="relative z-10 flex flex-1 flex-col justify-center gap-6">
                <div>
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-xl text-amber-300"><FaNewspaper /></span>
                  <h3 className="mt-6 font-serif text-2xl font-bold leading-snug">View all documented activities</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-white/80">Explore the full media archive of field photos, reports and community stories.</p>
                </div>
                <span className="inline-flex items-center gap-2 text-[15px] font-bold text-amber-300">Open Media &amp; Gallery <FaArrowRight className="text-[13px] transition-transform group-hover:translate-x-1" /></span>
              </div>
            </Link>
          </div>

        </div>
      </section>

      {/* ================= COMMUNITY PHOTO STRIP ================= */}
      <section className="overflow-hidden border-y border-slate-200/80 bg-gradient-to-br from-[#EEF4F8] via-[#F8FAFC] to-[#EAF1F7] pb-12 pt-10 md:pb-16 md:pt-12">
        <div className="container mx-auto max-w-7xl px-5 md:px-8">
          <div className="mb-7 flex flex-col items-start gap-5 md:mb-9 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <span className="rounded-full bg-amber-500/10 px-4 py-1.5 inline-flex flex-wrap items-center gap-x-1.5 text-[11px] font-bold uppercase leading-snug tracking-[0.14em] sm:text-[13px] sm:tracking-[0.2em] text-amber-700">
                <span>Glimpses of SSF</span>
                <span className="font-hindi text-xs font-semibold normal-case tracking-normal opacity-80">संस्था की झलकियाँ</span>
              </span>
              <h2 className="mt-3 font-serif text-3xl font-bold text-[#12345A] sm:text-4xl md:text-5xl">
                Real moments. Shared purpose.
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600 sm:text-base">
                शिक्षा, सहभागिता, स्वास्थ्य-जागरूकता और जमीनी सेवा से जुड़ी संस्था की वास्तविक छवियाँ।
              </p>
            </div>
            <Link
              to="/Media"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#176447]/35 bg-white px-6 py-3 text-[15px] font-bold text-[#176447] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#176447] hover:bg-[#EAF0F6] hover:shadow-md"
            >
              सभी तस्वीरें और समाचार देखें <FaArrowRight className="text-[13px]" />
            </Link>
          </div>
        </div>

        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#F4F8FB] via-[#F4F8FB]/70 to-transparent sm:w-24" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#F1F6FA] via-[#F1F6FA]/70 to-transparent sm:w-24" />
          <div className="ssf-no-scrollbar overflow-x-auto">
            <div className="ssf-marquee flex w-max py-2">
              {[0, 1].map((copy) => (
                <div key={copy} className="flex" aria-hidden={copy === 1 ? "true" : undefined}>
                  {communityPhotoStrip.map((item) => (
                    <Link
                      to="/Media"
                      key={`${copy}-${item.src}`}
                      tabIndex={copy === 1 ? -1 : undefined}
                      className="group mr-4 block w-[188px] shrink-0 sm:mr-5 sm:w-[214px] md:w-[238px]"
                    >
                      <div className="relative overflow-hidden rounded-[22px] border border-white shadow-[0_16px_38px_-26px_rgba(18,52,90,0.6)] ring-1 ring-slate-900/5 transition-all duration-500 group-hover:-translate-y-2 group-hover:shadow-[0_26px_52px_-26px_rgba(18,52,90,0.65)]">
                        <img
                          src={item.src}
                          alt={item.alt}
                          loading="lazy"
                          className="h-[232px] w-full object-cover transition-transform duration-700 group-hover:scale-[1.06] sm:h-[262px] md:h-[292px]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B2740]/90 via-[#0B2740]/15 to-transparent" />
                        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#12345A] backdrop-blur">
                          {item.label}
                        </span>
                        <div className="absolute inset-x-0 bottom-0 p-4">
                          <p className="font-serif text-[15px] font-bold leading-snug text-white md:text-base">
                            {item.title}
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

            {/* ================= IMPACT & ACCOUNTABILITY ================= */}
      <section
        id="impact-records"
        className="relative isolate overflow-hidden border-t border-[#E4E8EC] bg-gradient-to-br from-[#EAF0F6] via-white to-[#FAF9F5] px-5 py-12 md:px-8 md:py-16"
      >
        <div aria-hidden="true" className="pointer-events-none absolute -left-28 top-6 -z-10 h-80 w-80 rounded-full border border-[#D5B66A]/25" />
        <div aria-hidden="true" className="pointer-events-none absolute -left-16 top-24 -z-10 h-56 w-56 rounded-full border border-[#12345A]/[0.07]" />

        <div className="container mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-stretch lg:gap-12">

            <div className="flex flex-col">
              <span className="inline-flex w-fit self-start flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-[#D8C79D] bg-white/80 px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#12345A] shadow-sm">
                <FaShieldAlt className="text-[#B88728]" />
                <span>Impact &amp; Accountability</span>
                <span className="font-hindi text-xs font-semibold normal-case tracking-normal text-[#176447]">प्रभाव एवं जवाबदेही</span>
              </span>

              <h2 className="mt-5 font-serif text-3xl font-bold leading-tight tracking-tight text-[#12345A] sm:text-4xl md:text-5xl">
                Show the work. <br />
                <span className="text-[#176447]">Share the learning.</span>
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                Institutional confidence solidifies when activities, field stories, annual audits, and project outcomes are published responsibly. Explore SSF’s documented path since 2013.
              </p>
              <div className="mt-5 h-1 w-20 rounded-full bg-gradient-to-r from-[#176447] via-[#D5A43B] to-[#12345A]" />

              <div className="mt-6 flex-1 rounded-3xl border border-slate-200 bg-white/95 p-4 shadow-sm sm:p-5 md:p-6">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#12345A]">Ethical Commitment</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Only verified field execution data and documented milestones are presented as organizational indicators.
                </p>
                <ul className="mt-3.5 space-y-2">
                  {ethicalCommitments.map((line) => (
                    <li key={line} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-600">
                      <FaCheckCircle className="mt-1 shrink-0 text-xs text-[#176447]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid gap-3.5 md:auto-rows-fr md:grid-cols-2 md:gap-4 lg:grid-cols-1 xl:grid-cols-2">
              {accountabilityCards.map((item) => (
                <Link
                  key={item.title}
                  to={item.path}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#176447] hover:shadow-xl sm:p-5 md:min-h-[196px] md:p-6"
                >
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#176447] via-[#D5A43B] to-[#12345A] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#12345A]/[0.06] text-xl text-[#12345A] transition-colors duration-300 group-hover:bg-[#12345A] group-hover:text-amber-400">
                        {item.icon}
                      </span>
                      <span className="whitespace-nowrap rounded-full bg-[#176447]/[0.08] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#176447]">
                        {item.tag}
                      </span>
                    </div>
                    <h3 className="mt-4 text-xl font-bold text-[#12345A] transition-colors group-hover:text-[#176447]">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 font-hindi text-sm font-semibold text-[#176447]">{item.hi}</p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.text}</p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#12345A] transition-colors group-hover:text-[#176447]">
                      {item.cta}
                    </span>
                    <FaArrowRight className="text-[10px] text-[#12345A] transition-all group-hover:translate-x-1 group-hover:text-[#176447]" />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-5 rounded-3xl border border-white/10 bg-[#0F2C4A] px-6 py-5 text-white shadow-[0_18px_45px_-25px_rgba(7,25,44,0.75)] sm:px-8 xl:flex-row xl:items-center xl:justify-between">
            <div className="grid gap-4 sm:grid-cols-3 sm:gap-8">
              {[
                [String(annualReports.length).padStart(2, "0"), "Annual reports", "2013–14 onwards"],
                [String(publicDocuments.length).padStart(2, "0"), "Public documents", "Registration to audit"],
                ["2013", "Registered society", "MP Societies Act"],
              ].map(([value, label, sub]) => (
                <div key={label} className="flex items-baseline gap-3 sm:block">
                  <p className="font-serif text-2xl font-bold text-white sm:text-3xl">{value}</p>
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-amber-300">{label}</p>
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-300">{sub}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2.5 xl:justify-end">
              <Link
                to="/Transparency"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-sm font-extrabold text-[#12345A] shadow-md transition duration-300 hover:-translate-y-0.5 hover:bg-amber-300"
              >
                Open transparency file <FaArrowRight className="text-[10px]" />
              </Link>
              {auditedAccounts && (
                <a
                  href={auditedAccounts.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-bold text-white transition duration-300 hover:-translate-y-0.5 hover:border-amber-300/70 hover:bg-white/10"
                >
                  Audited accounts <FaExternalLinkAlt className="text-[10px]" />
                </a>
              )}
              {latestAnnualReport && (
                <a
                  href={latestAnnualReport.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-bold text-white transition duration-300 hover:-translate-y-0.5 hover:border-amber-300/70 hover:bg-white/10"
                >
                  Report {latestAnnualReport.year} <FaExternalLinkAlt className="text-[10px]" />
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ================= IN THE NEWS / MEDIA ================= */}
      <section id="in-the-news" className="relative isolate overflow-hidden border-t border-[#E4E8EC] bg-gradient-to-br from-[#F4F6F8] via-[#FAF9F5] to-[#F3EEE4] px-5 py-12 md:px-8 md:py-16">
        {/* Quiet editorial accents behind the media archive */}
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full border border-[#D5B66A]/30" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 -z-10 h-56 w-56 rounded-full border border-[#12345A]/[0.08]" />
        <div className="container mx-auto max-w-7xl">
          <div className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-10">
            <div className="max-w-3xl">
              <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-[#D8C79D] bg-white/80 px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#12345A] shadow-sm">
                <FaNewspaper className="text-[#B88728]" />
                <span>In the News</span>
                <span className="font-hindi text-xs font-semibold normal-case tracking-normal text-[#176447]">समाचारों में</span>
              </span>
              <h2 className="mt-5 font-serif text-3xl font-bold leading-tight tracking-tight text-[#12345A] sm:text-4xl md:text-5xl">
                A documented journey, <span className="text-[#176447]">not just a promise.</span>
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Print and regional news coverage documenting past and continuing field efforts across Rewa and surrounding areas.
              </p>
              <div className="mt-5 h-1 w-20 rounded-full bg-gradient-to-r from-[#176447] via-[#D5A43B] to-[#12345A]" />
              <Link
                to="/Stories"
                className="mt-5 inline-flex w-fit items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-[#176447] transition-colors hover:text-[#12345A]"
              >
                Read the field stories <FaArrowRight className="text-[10px]" />
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-3 lg:justify-end lg:pt-1">
              <span className="hidden shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#12345A]/15 bg-white/85 px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#12345A] shadow-sm sm:inline-flex">
                <FaFileAlt className="text-[#B88728]" />
                {String(pressItems.length).padStart(2, "0")} archived clippings
              </span>
              <Link
                to="/Media"
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#12345A] bg-[#12345A] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#12345A]/15 transition duration-300 hover:-translate-y-0.5 hover:border-[#176447] hover:bg-[#176447] hover:shadow-xl"
              >
                Explore photo archive <FaArrowRight className="text-xs" />
              </Link>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3 md:gap-5">
            {pressItems.map((item, index) => (
              <button
                type="button"
                key={item.image}
                onClick={() => setOpenPress(item)}
                aria-haspopup="dialog"
                aria-label={`View clipping: ${item.label}`}
                className="group relative flex flex-col overflow-hidden rounded-[1.65rem] border border-white bg-white/90 p-2 text-left shadow-[0_14px_40px_-24px_rgba(18,52,90,0.42)] ring-1 ring-[#12345A]/[0.05] transition-all duration-500 hover:-translate-y-2 hover:border-[#D8BC79] hover:shadow-[0_24px_55px_-25px_rgba(18,52,90,0.38)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176447]"
              >
                <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-[1.2rem] border border-[#E6E0D2] bg-gradient-to-br from-[#F6F2E9] via-[#F9FAFB] to-[#EAF0F6] p-2.5 sm:h-52 sm:p-3">
                  <div aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-xl border border-white/80" />
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    className="relative z-10 h-full w-full object-contain object-top drop-shadow-[0_8px_12px_rgba(18,52,90,0.13)] transition duration-700 ease-out group-hover:scale-[1.035]"
                  />
                  <span className="absolute inset-0 z-20 flex items-center justify-center bg-[#04121F]/45 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-[0.12em] text-[#12345A] shadow-lg">
                      <FaSearchPlus /> View clipping
                    </span>
                  </span>
                </div>
                <div className="flex flex-1 flex-col px-4 py-3.5 sm:px-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B88728]/[0.12] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#8A6414]">
                      Archive {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="inline-flex items-center rounded-full bg-[#176447]/[0.08] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#176447]">
                      {item.source}
                    </span>
                  </div>
                  <p className="mt-2 font-serif text-base font-bold leading-snug text-[#12345A] transition-colors group-hover:text-[#176447]">
                    {item.label}
                  </p>
                  <p className="mt-0.5 font-hindi text-xs font-semibold text-[#176447]">{item.hi}</p>
                  <p className="mt-2 mb-3 text-xs leading-relaxed text-slate-500">{item.caption}</p>
                  <span className="mt-auto inline-flex items-center gap-2 border-t border-slate-100 pt-3 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#12345A] transition-colors group-hover:text-[#176447]">
                    View clipping <FaArrowRight className="text-[10px] transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </button>
            ))}
          </div>

          <p className="mt-6 flex items-start gap-2 border-t border-[#DCD3BE]/70 pt-4 text-xs leading-relaxed text-slate-500">
            <FaShieldAlt className="mt-0.5 shrink-0 text-[#B88728]" />
            Media items are archived as records of coverage. Open a card to read the clipping at full size.
          </p>
        </div>
      </section>

      {/* ================= PRESS CLIPPING VIEWER ================= */}
      {openPress && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#04121F]/85 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="press-clipping-title"
          onClick={() => setOpenPress(null)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/20 bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#176447]">
                  {openPress.kind} · {openPress.source}
                </span>
                <h3 id="press-clipping-title" className="mt-1 font-serif text-xl font-bold leading-snug text-[#12345A]">
                  {openPress.label}
                </h3>
                <p className="mt-0.5 font-hindi text-xs font-semibold text-[#176447]">{openPress.hi}</p>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => setOpenPress(null)}
                aria-label="Close clipping"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-[#12345A] transition-colors hover:border-[#176447] hover:bg-[#176447] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176447]"
              >
                <FaTimes />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-auto bg-gradient-to-br from-[#F6F2E9] via-[#F9FAFB] to-[#EAF0F6] p-4 sm:p-6">
              <img
                src={openPress.image}
                alt={openPress.alt}
                className="mx-auto max-h-[48vh] w-auto max-w-full rounded-xl object-contain shadow-[0_14px_40px_-18px_rgba(18,52,90,0.45)] sm:max-h-[62vh]"
              />
              <p className="mx-auto mt-4 max-w-2xl text-center text-sm leading-relaxed text-slate-600">{openPress.caption}</p>
            </div>
            <div className="flex flex-col gap-2.5 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <span className="text-[11px] leading-relaxed text-slate-500">Archived from SSF’s media records.</span>
              <div className="flex flex-wrap gap-2">
                <a
                  href={openPress.image}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-[#12345A]/20 px-4 py-2 text-xs font-bold text-[#12345A] transition-colors hover:border-[#176447] hover:text-[#176447]"
                >
                  Open full image <FaExternalLinkAlt className="text-[10px]" />
                </a>
                <Link
                  to="/Media"
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-[#12345A] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#176447]"
                >
                  Photo archive <FaArrowRight className="text-[10px]" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

{/* ================= FOCUS AREAS / WORK PILLARS ================= */}
      <section className="relative isolate overflow-hidden border-t border-slate-200/90 bg-[#FAF9F5] px-5 py-14 md:px-8 md:py-20">
        <div className="container mx-auto max-w-7xl relative z-10">
          
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex flex-wrap items-center justify-center gap-x-1.5 rounded-full bg-[#176447]/10 px-3.5 py-1 text-[11px] font-bold uppercase leading-snug tracking-[0.14em] text-[#176447] sm:text-[13px] sm:tracking-widest">
              <span>Our Focus Areas</span>
              <span className="font-hindi text-xs font-semibold normal-case tracking-normal opacity-80">हमारे कार्यक्षेत्र</span>
            </span>
            <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-[#12345A] sm:text-4xl md:text-5xl">
              Where we focus our efforts
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#26343D] sm:text-lg">
              These core pillars reflect the Foundation&rsquo;s statutory objectives. Programmes are tailored to local community requirements and aligned with the UN Sustainable Development Goals.
            </p>
            <div className="mx-auto mt-6 h-1 w-20 rounded-full bg-gradient-to-r from-[#176447] via-[#D5A43B] to-[#12345A]" />
            <ul className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <li className="inline-flex items-center gap-1.5 rounded-full border border-[#12345A]/10 bg-white/70 px-3 py-1.5 text-[12px] font-semibold text-[#12345A]/80">
                <FaBullseye className="text-[#176447]" /> {focusAreas.length} focus pillars
              </li>
              <li className="inline-flex items-center gap-1.5 rounded-full border border-[#12345A]/10 bg-white/70 px-3 py-1.5 text-[12px] font-semibold text-[#12345A]/80">
                <FaSeedling className="text-[#176447]" /> UN SDG aligned
              </li>
              <li className="inline-flex items-center gap-1.5 rounded-full border border-[#12345A]/10 bg-white/70 px-3 py-1.5 text-[12px] font-semibold text-[#12345A]/80">
                <FaAward className="text-[#176447]" /> Serving since December 2013
              </li>
            </ul>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {focusAreas.map((item) => (
              <Link
                to={item.path}
                key={item.title}
                className="group flex h-full flex-col rounded-3xl border border-slate-200 bg-white/95 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-400 hover:shadow-xl"
              >
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#176447]/[0.08] text-xl text-[#176447] ring-1 ring-inset ring-[#176447]/10 transition-colors duration-300 group-hover:bg-[#12345A] group-hover:text-white"
                >
                  {item.icon}
                </span>
                <span className="mt-4 block font-serif text-lg font-bold leading-snug text-[#12345A] transition-colors group-hover:text-[#176447]">
                  {item.title}
                </span>
                <span className="mt-1 block font-hindi text-[13px] font-semibold text-amber-600">
                  {item.hi}
                </span>
                <span className="mt-2.5 block text-[13px] leading-relaxed text-slate-600">
                  {item.text}
                </span>
                <span className="mt-auto flex items-center gap-1.5 pt-5 text-[12px] font-bold uppercase tracking-[0.12em] text-[#12345A] transition-colors group-hover:text-[#176447]">
                  Explore Pillar <FaArrowRight className="text-[11px] transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center gap-3">
            <Link
              to="/Objectives"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#12345A] px-7 py-3.5 text-[15px] font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#176447] hover:shadow-lg"
            >
              View all registered statutory objectives <FaArrowRight className="text-[13px]" />
            </Link>
            <p className="max-w-xl text-center text-[12px] leading-relaxed text-slate-500">
              Every pillar maps to the Foundation&rsquo;s objectives registered under the MP Societies Act, 1973.
            </p>
          </div>

        </div>
      </section>


      {/* ================= SOCIAL ENTERPRISES & LIVELIHOODS ================= */}
      <section className="border-t border-slate-200 bg-[#F1F6F3] px-5 py-14 md:px-8 md:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <span className="inline-flex flex-wrap items-center gap-x-1.5 rounded-full bg-[#176447]/10 px-3.5 py-1 text-[11px] font-bold uppercase leading-snug tracking-[0.14em] text-[#176447] sm:text-[13px] sm:tracking-widest">
              <span>Self-reliance</span>
              <span className="font-hindi text-xs font-semibold normal-case tracking-normal opacity-80">आत्मनिर्भरता</span>
            </span>
            <h2 className="mt-4 font-serif text-3xl font-bold text-[#12345A] sm:text-4xl md:text-5xl">Social Enterprises &amp; Livelihoods</h2>
            <p className="mt-4 max-w-2xl font-hindi text-base leading-8 text-slate-700">
              SSF के प्रस्तावित व्यवसाय, उत्पादन इकाइयाँ, सेवाएँ, सप्लाई और रोजगार-सृजन के अवसर—एक ही जगह। पहले एक व्यवहार्य कारोबार, फिर चरणबद्ध विस्तार।
            </p>
            <p className="mt-4 max-w-2xl rounded-2xl border-l-2 border-amber-400 bg-amber-50/80 px-4 py-3 font-hindi text-[13px] leading-6 text-amber-900">
              यह सभी विकल्पों की योजना-सूची है; इन्हें वर्तमान में संचालित व्यवसाय नहीं बताया जा रहा। प्रत्येक कार्य बाजार, लागत, अनुमति और वित्तीय व्यवहार्यता जाँचने के बाद ही शुरू होगा।
            </p>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.02fr_.98fr] lg:items-start lg:gap-10">
            <div>
              <HomeSymbolicPhotoBand className="mt-6" items={[
                { src: "/images/stock/fresh-produce.webp", alt: "Fresh produce from agriculture", label: "कृषि एवं खाद्य उत्पादन" },
                { src: "/images/stock/market-produce.webp", alt: "Fresh produce arranged for retail and distribution", label: "प्रसंस्करण एवं विपणन" },
              ]} />
              <Link
                to="/SocialEnterprises"
                className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#12345A] px-7 py-3.5 text-[15px] font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#176447] hover:shadow-lg"
              >
                सभी व्यवसाय और अवसर देखें <FaArrowRight className="text-[13px]" />
              </Link>
            </div>

            <div className="rounded-3xl border border-[#D7E3DC] bg-white/70 p-4 sm:p-5">
              <p className="mb-3 font-hindi text-[12px] font-bold uppercase tracking-[0.14em] text-[#176447]">
                प्रस्तावित आठ क्षेत्र
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {[
                  ["कृषि एवं खाद्य प्रसंस्करण","/SocialEnterprises#agriculture"],
                  ["पेपर एवं पैकेजिंग","/SocialEnterprises#paper-packaging"],
                  ["वस्त्र एवं फुटवियर","/SocialEnterprises#garments-footwear"],
                  ["सप्लाई एवं वितरण","/SocialEnterprises#trading-supply"],
                  ["डिजिटल एवं प्रोफेशनल सेवाएँ","/SocialEnterprises#digital-services"],
                  ["निर्माण एवं मरम्मत","/SocialEnterprises#manufacturing-repair"],
                  ["हरित अर्थव्यवस्था","/SocialEnterprises#green-economy"],
                  ["चरणबद्ध योजना","/SocialEnterprises#roadmap"]
                ].map(([label,path])=>(
                  <Link
                    key={path}
                    to={path}
                    className="group flex min-h-[54px] items-center justify-between gap-2 rounded-xl border border-[#D7E3DC] bg-white px-3.5 py-2.5 font-hindi text-[14px] font-bold leading-6 text-[#12345A] shadow-sm transition hover:-translate-y-0.5 hover:border-[#176447] hover:shadow-md"
                  >
                    <span>{label}</span>
                    <FaArrowRight className="shrink-0 text-[11px] text-[#176447] transition-transform group-hover:translate-x-1" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= MISSION, VISION & CORE VALUES ================= */}
      <section className="relative isolate overflow-hidden border-t border-[#E5E9EC] bg-gradient-to-b from-[#F4F7FA] via-[#FAF9F5] to-white px-5 py-14 md:px-8 md:py-20">
        {/* Elegant, understated background geometry */}
        <div aria-hidden="true" className="pointer-events-none absolute -right-28 top-10 -z-10 h-96 w-96 rounded-full border border-[#D8C79D]/40" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 top-22 -z-10 h-72 w-72 rounded-full border border-[#12345A]/[0.07]" />
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 bottom-10 -z-10 h-72 w-72 rounded-full bg-[#176447]/[0.035] blur-3xl" />
        <div className="container relative mx-auto max-w-7xl">
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border border-[#D9C99F] bg-white/85 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#12345A] shadow-sm sm:px-4 sm:py-2 sm:text-[12px] sm:tracking-[0.16em]">
              <FaCompass className="text-[#B88728]" />
              <span>Purpose &amp; Direction</span>
              <span className="font-hindi text-xs font-semibold normal-case tracking-normal text-[#176447]">उद्देश्य एवं दिशा</span>
            </span>
            <h2 className="mt-5 font-serif text-3xl font-bold leading-tight tracking-tight text-[#12345A] sm:text-4xl md:text-5xl">
              A clear purpose. <span className="text-[#176447]">A shared future.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              SSF’s mission and vision guide every institutional partnership, grassroots action, and community priority.
            </p>
            <div className="mx-auto mt-6 h-1 w-20 rounded-full bg-gradient-to-r from-[#176447] via-[#D5A43B] to-[#12345A]" />
          </div>

          <div className="grid items-stretch gap-6 lg:grid-cols-2 lg:gap-8">
            {/* Mission */}
            <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.8rem] border border-[#DDE5EB] bg-white/95 p-7 shadow-[0_18px_50px_-30px_rgba(18,52,90,0.35)] transition-all duration-500 hover:-translate-y-1 hover:border-[#CDB36F] hover:shadow-[0_28px_65px_-32px_rgba(18,52,90,0.42)] sm:p-9 md:p-11">
              <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#176447] via-[#7EA99A] to-transparent" />
              <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-10 flex h-40 w-40 items-center justify-center rounded-full bg-[#176447]/[0.045] text-[8rem] text-[#176447]/[0.07] transition-transform duration-700 group-hover:scale-110">
                <FaBullseye />
              </div>
              <div className="relative flex items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#D4E5DC] bg-gradient-to-br from-[#EAF4EE] to-white text-2xl text-[#176447] shadow-sm">
                  <FaBullseye />
                </span>
                <div>
                  <p className="text-[13px] font-extrabold uppercase tracking-[0.17em] text-[#176447]">Our Mission</p>
                  <p className="mt-1 font-hindi text-[15px] font-semibold text-slate-500">हमारा मिशन</p>
                </div>
              </div>
              <h3 className="relative mt-7 font-serif text-2xl font-bold leading-snug text-[#12345A] sm:text-[1.7rem]">
                To contribute to inclusive development through education, skills, health, awareness, and community participation.
              </h3>
              <p className="relative mt-5 border-l-2 border-[#D8C79D] pl-4 font-hindi text-base leading-relaxed text-slate-600">
                शिक्षा, कौशल, स्वास्थ्य, जागरूकता और सामुदायिक सहभागिता के माध्यम से समावेशी विकास में सक्रिय और पारदर्शी योगदान देना।
              </p>
              <div className="relative mt-auto pt-8">
                <Link to="/Mission" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#D9E4DE] bg-[#F4F8F5] px-5 py-3 text-[15px] font-bold text-[#176447] transition-all duration-300 hover:border-[#176447] hover:bg-[#176447] hover:text-white">
                  Explore our full mission <FaArrowRight className="text-[13px] transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </article>

            {/* Vision */}
            <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.8rem] border border-[#183A5C] bg-gradient-to-br from-[#07192C] via-[#0D2947] to-[#16466A] p-7 text-white shadow-[0_22px_55px_-28px_rgba(7,25,44,0.65)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_70px_-30px_rgba(7,25,44,0.7)] sm:p-9 md:p-11">
              <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-300 via-[#E8D5A0] to-transparent" />
              <div aria-hidden="true" className="absolute -right-16 -top-16 h-64 w-64 rounded-full border border-amber-300/20 transition-transform duration-700 group-hover:scale-110" />
              <div aria-hidden="true" className="absolute -right-7 -top-7 h-44 w-44 rounded-full border border-white/[0.07]" />
              <div className="relative flex items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-amber-300/25 bg-amber-300/10 text-2xl text-amber-300 shadow-inner">
                  <FaCompass />
                </span>
                <div>
                  <p className="text-[13px] font-extrabold uppercase tracking-[0.17em] text-amber-300">Our Vision</p>
                  <p className="mt-1 font-hindi text-[15px] font-semibold text-slate-300">हमारा विज़न</p>
                </div>
              </div>
              <h3 className="relative mt-7 font-serif text-2xl font-bold leading-snug text-white sm:text-[1.7rem]">
                A just, educated, inclusive and sustainable India where every individual has the opportunity to thrive with dignity.
              </h3>
              <p className="relative mt-5 border-l-2 border-amber-300/70 pl-4 font-hindi text-base leading-relaxed text-slate-300">
                एक न्यायपूर्ण, शिक्षित, समावेशी और सतत भारत, जहाँ प्रत्येक व्यक्ति को गरिमा और समानता के साथ आगे बढ़ने का समान अवसर मिले।
              </p>
              <div className="relative mt-auto pt-8">
                <Link to="/Vision" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-amber-300/30 bg-white/[0.07] px-5 py-3 text-[15px] font-bold text-amber-200 transition-all duration-300 hover:border-amber-300 hover:bg-amber-300 hover:text-[#12345A]">
                  Explore our institutional vision <FaArrowRight className="text-[13px] transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </article>
          </div>

          {/* Core values — four distinct institutional principles */}
          <div className="mt-10">
            <div className="mb-7 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <span className="text-[13px] font-extrabold uppercase tracking-[0.18em] text-[#176447]">The Principles We Stand By</span>
                <h3 className="mt-2 font-serif text-2xl font-bold text-[#12345A] sm:text-3xl">Our Core Values <span className="font-hindi text-lg font-semibold text-slate-500">· हमारे मूल मूल्य</span></h3>
              </div>
              <p className="max-w-xl text-[15px] leading-relaxed text-slate-500">The standards that shape how we serve, collaborate, and remain accountable.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {values.map((value, index) => (
                <article
                  key={value.title}
                  className="group relative flex h-full flex-col overflow-hidden rounded-[1.4rem] border border-[#E0E6EA] bg-white/90 p-6 shadow-[0_12px_35px_-26px_rgba(18,52,90,0.35)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#D4BD7D] hover:shadow-[0_22px_40px_-25px_rgba(18,52,90,0.32)]"
                >
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#176447]/70 via-[#D5A43B]/80 to-transparent opacity-70 transition-opacity group-hover:opacity-100" />
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF0F6] font-serif text-lg font-bold text-[#12345A] transition-colors group-hover:bg-[#12345A] group-hover:text-amber-300">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="whitespace-nowrap rounded-full border border-[#E7DAB8] bg-[#FBF7EC] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#8B6825] sm:text-[11px]">
                      {value.tag}
                    </span>
                  </div>
                  <h4 className="mt-5 font-serif text-xl font-bold text-[#12345A] transition-colors group-hover:text-[#176447]">{value.title}</h4>
                  <p className="mt-1 font-hindi text-[13px] font-semibold text-slate-500">{value.hi}</p>
                  <p className="mt-3 flex-1 text-[15px] leading-relaxed text-slate-600">{value.text}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= CSR & INSTITUTIONAL PARTNERSHIP ================= */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#051424] via-[#09223D] to-[#0D345B] px-5 py-14 text-white md:px-8 md:py-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,0.15),transparent_40%)]" />
        
        <div className="container relative mx-auto max-w-7xl">
          
          <div className="mb-8 grid items-center gap-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-12">
            <div>
              <span className="inline-flex flex-wrap items-center gap-x-1.5 rounded-full bg-amber-400/20 px-3.5 py-1 text-[11px] font-bold uppercase leading-snug tracking-[0.14em] text-amber-300 sm:text-[13px] sm:tracking-widest">
                <span>Work Together</span>
                <span className="font-hindi text-xs font-semibold normal-case tracking-normal opacity-80">साथ मिलकर</span>
              </span>
              <h2 className="mt-4 font-serif text-3xl font-bold leading-tight sm:text-4xl md:text-5xl">
                Partnership starts with a conversation.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
                For corporate CSR committees, government departments, donor trusts, and institutional partners, we invite direct engagement to explore project scope, compliance verification, and practical execution.
              </p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {["CSR-1 registered", "12AB registered", "80G application pending"].map((item) => (
                  <li key={item} className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[12px] font-semibold text-slate-200">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <HomeSymbolicPhotoBand items={[
              { src: "/images/stock/team-collaboration.webp", alt: "Team members collaborating around a table", label: "साझेदारी एवं सहयोग" },
              { src: "/images/stock/planning-review.webp", alt: "Planning and reviewing project documents", label: "योजना एवं जवाबदेही" },
            ]} />
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            
            <Link 
              to="/FundingPartnerships" 
              className="group flex h-full flex-col rounded-3xl border border-white/15 bg-white/[0.06] p-6 shadow-xl backdrop-blur-md transition-all duration-300 hover:-translate-y-2 hover:border-amber-400 hover:bg-white/[0.1]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300 text-2xl group-hover:scale-110 transition-transform">
                <FaHandshake />
              </div>
              <h3 className="mt-5 text-2xl font-bold">CSR & Corporate Partners</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-300">
                Explore structured corporate social responsibility grants, compliance dossiers (CSR-1, 12AB, 80G), and verifiable field projects.
              </p>
              <div className="mt-auto flex items-center gap-2 pt-5 font-bold text-[15px] text-amber-300 group-hover:text-white">
                Explore Partnerships <FaArrowRight className="text-[13px] transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            <Link 
              to="/UpcomingProjects" 
              className="group rounded-3xl border border-white/15 bg-white/[0.06] p-8 shadow-xl backdrop-blur-md transition-all duration-300 hover:-translate-y-2 hover:border-amber-400 hover:bg-white/[0.1]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300 text-2xl group-hover:scale-110 transition-transform">
                <FaBuilding />
              </div>
              <h3 className="mt-5 text-2xl font-bold">Projects & Proposals</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-300">
                Review planned community programs and co-design tailored initiatives with verifiable deliverables and transparent budgets.
              </p>
              <div className="mt-auto flex items-center gap-2 pt-5 font-bold text-[15px] text-amber-300 group-hover:text-white">
                Explore Initiatives <FaArrowRight className="text-[13px] transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            <Link 
              to="/JoinUs" 
              className="group rounded-3xl border border-white/15 bg-white/[0.06] p-8 shadow-xl backdrop-blur-md transition-all duration-300 hover:-translate-y-2 hover:border-amber-400 hover:bg-white/[0.1]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300 text-2xl group-hover:scale-110 transition-transform">
                <FaUsers />
              </div>
              <h3 className="mt-5 text-2xl font-bold">Volunteers & Community</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-300">
                Lend your time, specialized skills, medical expertise, or ground volunteerism to strengthen community programs in rural regions.
              </p>
              <div className="mt-auto flex items-center gap-2 pt-5 font-bold text-[15px] text-amber-300 group-hover:text-white">
                Find Your Role <FaArrowRight className="text-[13px] transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

          </div>

          <p className="mt-8 text-[13px] leading-relaxed text-slate-400 max-w-3xl">
            * Statutory Note: Listing a proposed program does not imply it is fully funded or active. Formal institutional commitments are initiated solely after bilateral agreements, scope finalization, and statutory due diligence.
          </p>

        </div>
      </section>

      {/* ================= STATUTORY TRANSPARENCY ================= */}
      <section className="bg-white px-5 py-14 md:px-8 md:py-20">
        <div className="container mx-auto max-w-7xl">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-10">
            <div className="max-w-2xl">
              <span className="inline-flex flex-wrap items-center gap-x-1.5 rounded-full bg-slate-100 px-3.5 py-1 text-[11px] font-bold uppercase leading-snug tracking-[0.14em] text-[#12345A] sm:text-[13px] sm:tracking-widest">
                <span>Trust &amp; Transparency</span>
                <span className="font-hindi text-xs font-semibold normal-case tracking-normal opacity-80">पारदर्शिता</span>
              </span>
              <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-[#12345A] sm:text-4xl md:text-5xl">
                Trust should be supported by records.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                Review institutional registrations, annual audit reports, and governance filings before deciding to partner, volunteer, or contribute.
              </p>
            </div>
            <Link
              to="/Transparency"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#12345A] px-7 py-3.5 text-[15px] font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#176447] md:self-auto"
            >
              Open Transparency Centre <FaArrowRight className="text-[13px]" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {proofItems.map((item) => (
              <div
                key={item.title}
                className="group flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#176447] hover:shadow-xl"
              >
                <div>
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-xl text-[#12345A] transition-colors group-hover:bg-[#12345A] group-hover:text-amber-400">
                    {item.icon}
                  </span>
                  <p className="mt-4 inline-block whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-amber-700">
                    {item.meta}
                  </p>
                  <h3 className="mt-3 font-serif text-lg font-bold leading-snug text-[#12345A]">{item.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-slate-600">{item.text}</p>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-4">
                  <Link to="/Transparency" className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#176447] group-hover:text-[#12345A]">
                    View Records <FaArrowRight className="text-[11px]" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= LEADERSHIP & FOUNDER ================= */}
      <section id="leadership" className="relative isolate scroll-mt-24 overflow-hidden border-y border-[#E2E7E8] bg-[#F8F7F2] px-5 py-14 sm:px-8 md:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -right-32 -top-28 h-[28rem] w-[28rem] rounded-full border border-[#12345A]/[0.07] md:h-[42rem] md:w-[42rem]" />
          <div className="absolute -right-16 -top-12 h-[21rem] w-[21rem] rounded-full border border-[#176447]/[0.07] md:h-[32rem] md:w-[32rem]" />
          <div className="absolute bottom-0 left-0 h-1 w-36 bg-gradient-to-r from-[#176447] via-[#D5B66A] to-transparent" />
        </div>

        <div className="container mx-auto max-w-7xl">
          {/* A. Leadership & institutional purpose */}
          <div className="mb-8 flex flex-wrap items-center gap-3 md:mb-12">
            <span className="h-px w-10 bg-[#176447]" />
            <h2 className="text-[12px] font-bold uppercase tracking-[0.24em] text-[#176447]">Leadership</h2>
            <span className="font-hindi text-[13px] font-semibold text-[#52616A]">नेतृत्व</span>
            <span className="rounded-full border border-[#D9DFD9] bg-white/70 px-3 py-1 text-[11px] font-semibold tracking-[0.12em] text-[#52616A]">ESTABLISHED: DECEMBER 2013</span>
          </div>

          {/* B. Founder introduction */}
          <div className="grid items-start gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div className="relative mx-auto w-full max-w-[390px] lg:mx-0">
              <div aria-hidden="true" className="absolute -left-3 -top-3 h-24 w-24 rounded-tl-[2rem] border-l-2 border-t-2 border-[#D5B66A] sm:-left-5 sm:-top-5 sm:h-32 sm:w-32" />
              <div aria-hidden="true" className="absolute -bottom-3 -right-3 h-24 w-24 rounded-br-[2rem] border-b-2 border-r-2 border-[#176447]/70 sm:-bottom-5 sm:-right-5 sm:h-32 sm:w-32" />
              <div className="relative overflow-hidden rounded-[1.6rem] border border-white bg-white p-2 shadow-[0_24px_65px_-28px_rgba(18,52,90,0.48)] sm:rounded-[2rem] sm:p-3">
                <div className="relative aspect-[4/4.7] overflow-hidden rounded-[1.15rem] bg-[#E9ECE8] sm:rounded-[1.45rem]">
                  <OptimizedImage
                    src="/Teams_Images/founder-ramesh-pandey.jpg?v=1"
                    alt="Mr. Ramesh Pandey, Founder and President of Swastik Srijan Foundation Samiti, photographed at the SSF office"
                    className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.025]"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#07192C]/75 via-[#07192C]/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 sm:bottom-5 sm:left-5 sm:right-5">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/75">Institutional Leadership</p>
                      <p className="mt-1 text-[13.5px] font-semibold leading-tight text-white sm:text-sm">Swastik Srijan Foundation Samiti (SSF)</p>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/35 bg-white/15 text-[#F7D88A] backdrop-blur-md">
                      <FaSeedling className="text-lg" />
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-1 lg:py-2">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#D5B66A]" />
                <span className="text-[12px] font-bold uppercase tracking-[0.22em] text-[#176447]">Founder &amp; President</span>
              </div>
              <h3 className="mt-4 font-serif text-4xl font-bold leading-[1.08] tracking-tight text-[#12345A] sm:text-5xl">
                Mr. Ramesh <span className="text-[#176447]">Pandey</span>
              </h3>
              <div className="mt-3">
                <p className="text-[15px] font-bold text-[#12345A]">Founder &amp; President</p>
                <p className="text-[14px] font-semibold text-[#52616A]">Swastik Srijan Foundation Samiti (SSF)</p>
              </div>

              <div className="mt-6 space-y-4 text-[15px] leading-7 text-[#52616A] sm:text-base sm:leading-8">
                <p>
                  Born and brought up in Dadar village, Rewa district, Madhya Pradesh, Mr. Ramesh Pandey’s outlook towards society has been shaped by family values, agricultural roots, personal experiences and a longstanding commitment to helping others.
                </p>
                <p>
                  A graduate by education, his journey through rural life and different social environments has contributed to an independent outlook grounded in humanity, dignity, respect and practical social responsibility.
                </p>
                <p>
                  He founded Swastik Srijan Foundation Samiti (SSF) in December 2013 with the belief that meaningful social progress begins when people come together and contribute sincerely wherever there is a genuine need.
                </p>
              </div>

              <Link
                to="/Founder"
                className="group mt-8 inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border border-[#12345A]/25 bg-white px-6 py-3 text-[14px] font-bold text-[#12345A] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#176447] hover:text-[#176447] hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176447]"
              >
                Read Full Founder Profile
                <FaArrowRight className="text-[12px] transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          {/* C. A message from our founder */}
          <div className="mt-10 rounded-[1.75rem] border border-[#E4E0D2] bg-white px-5 py-8 shadow-[0_28px_70px_-48px_rgba(18,52,90,0.55)] sm:px-10 sm:py-10 md:mt-14">
            <div className="mx-auto max-w-4xl">
              <div className="flex items-center gap-2.5 text-[#176447]">
                <FaQuoteLeft className="text-base opacity-80" />
                <h3 className="text-[12px] font-bold uppercase tracking-[0.22em]">A message from our Founder</h3>
              </div>
              <p className="font-hindi mt-1.5 text-[14px] font-semibold text-[#8A96A0]">संस्थापक का संदेश</p>

              <div className="mt-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-[#EDE9DE] pb-5">
                <div>
                  <p className="font-serif text-2xl font-bold leading-tight text-[#12345A] sm:text-[1.65rem]">Mr. Ramesh Pandey</p>
                  <p className="mt-1 text-[14px] font-semibold text-[#52616A]">Founder &amp; President, Swastik Srijan Foundation Samiti (SSF)</p>
                </div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9A8355]">Service · Dignity · Accountability</p>
              </div>

              <blockquote className="mt-6 border-l-[3px] border-[#D5B66A] pl-5 font-serif text-xl font-medium leading-relaxed text-[#12345A] sm:pl-6 sm:text-2xl sm:leading-[1.5]">
                “Service becomes truly transformative when it reaches the community with dignity, ethical cooperation, and lasting hope.”
              </blockquote>

              <p className="mt-6 max-w-2xl text-[15px] leading-8 text-[#52616A] sm:text-base">
                Swastik Srijan Foundation Samiti (SSF) was conceived in December 2013 on the conviction that positive societal progress thrives when people unite, learn together, and take accountable action at the grassroots. We welcome institutional partners, CSR teams, and compassionate citizens to review our work and walk together.
              </p>

              <Link
                to="/About"
                className="group mt-7 inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#12345A] px-7 py-3.5 text-[15px] font-bold text-white shadow-[0_12px_28px_-12px_rgba(18,52,90,0.7)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#176447] hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176447]"
              >
                Explore Foundation Profile
                <FaArrowRight className="text-[13px] transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= A VOICE OF THOUGHT ================= */}
      <VoiceOfThought />

      {/* ================= GET INVOLVED CARDS ================= */}
      <section className="bg-gradient-to-br from-[#07192C] via-[#0B2542] to-[#0E355D] px-5 py-14 text-white md:px-8 md:py-20">
        <div className="container mx-auto max-w-7xl">
          
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <span className="rounded-full bg-amber-400/20 px-3.5 py-1 inline-flex flex-wrap items-center gap-x-1.5 text-[11px] font-bold uppercase leading-snug tracking-[0.14em] sm:text-[13px] sm:tracking-widest text-amber-300">
              <span>Get Involved</span>
                <span className="font-hindi text-xs font-semibold normal-case tracking-normal opacity-80">जुड़िए</span>
            </span>
            <h2 className="mt-4 font-serif text-3xl font-bold sm:text-4xl md:text-5xl">
              Be Part of the Journey
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              आज Swastik Srijan Foundation से जुड़िए। हर नागरिक, पेशेवर और संस्था के लिए सहयोग का एक सार्थक मार्ग है — अपनी भूमिका चुनिए।
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: "MEMBER", hi: "सदस्य बनें", cta: "Become a member", text: "संस्था की दीर्घकालिक सेवा यात्रा और सामाजिक संकल्प का अभिन्न हिस्सा बनें।", path: "/JoinUs?role=member", icon: <FaUsers /> },
              { title: "VOLUNTEER", hi: "स्वयंसेवक बनें", cta: "Volunteer with us", text: "अपने समय, कौशल और सेवा-भावना से जमीनी अभियानों को मजबूती दें।", path: "/JoinUs?role=volunteer", icon: <FaHandsHelping /> },
              { title: "SUPPORTER / DONOR", hi: "सहयोगकर्ता / दानदाता", cta: "Support a programme", text: "पारदर्शी सहयोग से बच्चों की शिक्षा व स्वास्थ्य को आगे बढ़ाएं। 80G कर-लाभ केवल वैध अंतिम स्वीकृति लागू होने पर ही उपलब्ध होगा।", path: "/Donate", icon: <FaHeart /> },
              { title: "PARTNER", hi: "साझेदार बनें", cta: "Partner with SSF", text: "आपकी संस्था / कंपनी / ट्रस्ट SSF के साथ CSR व विकास योजनाओं में सहयोग कर सकती है।", path: "/PartnerWithUs", icon: <FaHandshake /> },
            ].map((item) => (
              <Link 
                key={item.title} 
                to={item.path} 
                className="group flex h-full flex-col justify-between rounded-3xl border border-white/15 bg-white/[0.06] p-5 shadow-xl backdrop-blur-md md:p-7 transition-all duration-300 hover:-translate-y-2 hover:border-amber-400 hover:bg-white/[0.12] hover:shadow-2xl"
              >
                <div>
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/15 text-2xl text-amber-300 group-hover:bg-amber-400 group-hover:text-[#12345A] transition-colors">
                    {item.icon}
                  </span>
                  <h3 className="mt-6 text-xl font-bold tracking-tight text-white">{item.title}</h3>
                  <p className="text-[13px] font-semibold text-amber-300 mt-1">{item.hi}</p>
                  <p className="mt-4 text-[15px] leading-relaxed text-slate-300">{item.text}</p>
                </div>
                
                <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-[13px] font-black uppercase tracking-wider text-amber-300 group-hover:text-white md:mt-8">
                  <span>{item.cta}</span>
                  <FaArrowRight className="text-[13px] transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>

        </div>
      </section>

      {/* ================= DONATION CARD SECTION ================= */}
      <section className="border-t border-slate-200 bg-white px-5 py-11 md:px-8 md:py-14">
        <div className="container mx-auto max-w-7xl">
          <EliteDonationCard />
        </div>
      </section>

      {/* ================= SERVICE TIMELINE ================= */}
      <section className="border-t border-slate-200 bg-gradient-to-b from-slate-50 to-white px-5 py-14 md:px-8 md:py-20">
        <div className="container mx-auto max-w-7xl">
          
          <div className="mx-auto mb-8 max-w-3xl text-center">
            <span className="inline-flex flex-wrap items-center gap-x-1.5 rounded-full bg-slate-100 px-3.5 py-1 text-[11px] font-bold uppercase leading-snug tracking-[0.14em] text-[#12345A] sm:text-[13px] sm:tracking-widest">
              <span>Institutional Journey</span>
              <span className="font-hindi text-xs font-semibold normal-case tracking-normal opacity-80">संस्थागत यात्रा</span>
            </span>
            <h2 className="mt-4 font-serif text-3xl font-bold text-[#12345A] sm:text-4xl md:text-5xl">
              A Continuing Journey of Service Since 2013
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Selected milestones from the Foundation’s documented history — the full year-by-year record is on the About page.
            </p>
            <ul className="mt-5 flex flex-wrap justify-center gap-2">
              {["2013 — 2026+", "Education", "Health & Well-being", "Rural Empowerment", "Environment", "Technology"].map((tag) => (
                <li key={tag} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm">
                  {tag}
                </li>
              ))}
            </ul>
          </div>

          <ImpactTimeline showHeader={false} showCta={false} variant="grid" />

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/Journey"
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-7 py-3.5 text-[15px] font-bold text-[#12345A] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-400 hover:bg-slate-50 hover:shadow-md"
            >
              View Detailed Service Journey <FaArrowRight className="text-[13px]" />
            </Link>
            <Link
              to="/About"
              hash="institutional-record"
              className="inline-flex items-center gap-2 rounded-full bg-[#12345A] px-7 py-3.5 text-[15px] font-bold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#176447] hover:shadow-md"
            >
              Full year-by-year record <FaArrowRight className="text-[13px]" />
            </Link>
          </div>

        </div>
      </section>

      {/* ================= FINAL CALL TO ACTION ================= */}
      <section className="bg-white px-5 py-11 md:px-8 md:py-14">
        <div className="container mx-auto flex max-w-7xl flex-col gap-8 rounded-3xl border border-slate-200/90 bg-gradient-to-br from-slate-50 via-white to-amber-50/30 p-8 shadow-xl md:flex-row md:items-center md:justify-between md:p-14">
          
          <div className="max-w-2xl">
            <span className="rounded-full bg-amber-500/10 px-3.5 py-1 inline-flex flex-wrap items-center gap-x-1.5 text-[11px] font-bold uppercase leading-snug tracking-[0.14em] sm:text-[13px] sm:tracking-widest text-amber-800">
              <span>Take the Next Step</span>
                <span className="font-hindi text-xs font-semibold normal-case tracking-normal opacity-80">अगला कदम</span>
            </span>
            <h2 className="mt-4 font-serif text-3xl font-bold text-[#12345A] sm:text-4xl">
              Every meaningful partnership starts somewhere.
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Explore the work, verify compliance records, volunteer a skill, or start an institutional conversation about CSR and community collaboration.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 md:w-60 md:shrink-0">
            <Link 
              to="/JoinUs" 
              className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-[#12345A] px-7 py-3.5 text-[15px] font-bold text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#176447]"
            >
              <FaUsers /> Join SSF
            </Link>

            <Link 
              to="/PartnerWithUs" 
              className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full border border-amber-500/80 bg-white px-7 py-3.5 text-[15px] font-bold text-[#12345A] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-amber-50 hover:border-amber-600"
            >
              <FaHandshake className="text-amber-600" /> Partner With Us
            </Link>

            <Link 
              to="/Donate" 
              className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full border border-slate-300 bg-white px-7 py-3.5 text-[15px] font-bold text-[#12345A] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-slate-50 hover:border-slate-400"
            >
              <FaHeart className="text-red-500" /> Support SSF
            </Link>
          </div>

        </div>
      </section>

      <AuthModal open={loginOpen} initialMode={authMode} onClose={() => setLoginOpen(false)} />
    </main>
  );
}
