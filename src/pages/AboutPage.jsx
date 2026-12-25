import { motion as Motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import {
  FaArrowRight,
  FaCalendarAlt,
  FaGlobeAsia,
  FaHeart,
  FaHandshake,
  FaShieldAlt,
  FaUsers,
  FaBullseye,
  FaLeaf,
  FaRegCompass,
  FaQuoteLeft,
  FaChevronDown,
} from "react-icons/fa";
import OptimizedImage from "../components/OptimizedImage";
import PledgeCarousel from "../components/PledgeCarousel";
import aboutHeroPhoto from "../assets/about-hero-2026-12.jpg";

const organizationFacts = [
  {
    icon: FaCalendarAlt,
    label: "Established",
    value: "December 2013",
    detail: "A journey of service and learning",
  },
  {
    icon: FaShieldAlt,
    label: "Registration",
    value: "05/22/03/11448/13",
    detail: "Madhya Pradesh Societies Act, 1973",
    compact: true,
  },
  {
    icon: FaGlobeAsia,
    label: "Area of Work",
    value: "Pan India",
    detail: "A vision for communities across India",
  },
  {
    icon: FaHeart,
    label: "Registered Office",
    value: "Rewa, M.P.",
    detail: "Madhya Pradesh, India",
  },
];

const quickLinks = [
  {
    to: "/Mission",
    eyebrow: "Our direction",
    title: "Mission & Vision",
    description: "The principles and values that guide our work.",
    action: "Discover our vision",
  },
  {
    to: "/Objectives",
    eyebrow: "Our priorities",
    title: "Our Objectives",
    description: "The focus areas that shape our community initiatives.",
    action: "Explore objectives",
  },
  {
    to: "/Team",
    eyebrow: "People behind the work",
    title: "Meet Our Team",
    description: "The leadership and volunteers working toward our purpose.",
    action: "Meet the team",
  },
];

const principles = [
  {
    icon: FaBullseye,
    number: "01",
    title: "Our Mission",
    description:
      "To contribute to inclusive community development through education, skills, health, awareness, participation and practical support.",
  },
  {
    icon: FaHandshake,
    number: "02",
    title: "Our Approach",
    description:
      "We encourage cooperation, learning, responsible awareness and partnerships that can create meaningful and sustainable outcomes.",
  },
  {
    icon: FaHeart,
    number: "03",
    title: "Our Values",
    description:
      "Transparency, dignity, equal opportunity, cooperation and service without discrimination guide our work.",
  },
];

const journey = [
  {
    years: "2013 · Early community awareness",
    title: "Education and public-service accountability",
    description:
      "The Founder recalls speaking up in Dadar about school punctuality, regular teaching and children's right to learn. He also began dialogue about the availability of government veterinary services. These were community-level awareness efforts, not a formal monitoring programme.",
  },
  {
    years: "2014–approximately 2016",
    title: "Dialogue, persistence and gradual change",
    description:
      "The Founder recalls continuing conversations with teachers and public-service staff despite difficult exchanges. He observed gradual improvement over time. This account is presented as a first-person recollection, not as an official attendance or departmental record.",
  },
  {
    years: "An earlier education contribution",
    title: "Learning support at Shaskiya High School Dadar",
    description:
      "An archived newspaper clipping records that SSF presented one computer set with a printer to Shaskiya High School Dadar, Rewa, in memory of late Rampratap Pandey and late Satyanarayan Pandey. The clipping's publication date is not legible.",
  },
  {
    years: "2025–2026",
    title: "Building wider participation",
    description:
      "Strengthening digital outreach, community engagement and the preparation of practical, evidence-led initiatives—while keeping local needs, permissions, transparency and measurable outcomes at the centre.",
  },
];

const fieldPhotos = [
  {
    src: "/images/what-guides-education-2026-12.jpg",
    alt: "Girls holding school books and learning material in an SSF education support session",
    title: "शिक्षा एवं कौशल विकास",
    caption: "Education and learning support",
  },
  {
    src: "/images/what-guides-nutrition-2026-12.jpg",
    alt: "Children receiving a cooked meal served during an SSF nutrition support activity",
    title: "स्वास्थ्य एवं पोषण सहयोग",
    caption: "Health and nutrition support",
  },
  {
    src: "/images/what-guides-livelihood-2026-12.jpg",
    alt: "A woman working at a sewing machine during an SSF skill-development session",
    title: "महिला सशक्तिकरण एवं आजीविका",
    caption: "Women's skills and livelihoods",
  },
];

const sectionNav = [
  { id: "about-ssf", label: "About SSF" },
  { id: "founder-message", label: "Leadership" },
  { id: "journey-phases", label: "Journey" },
  { id: "about-team", label: "Team" },
  { id: "about-values", label: "Mission & values" },
  { id: "about-governance", label: "Governance" },
  { id: "about-pledges", label: "Pledges" },
  { id: "institutional-record", label: "Year-by-year record" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0 },
};

function SectionHead({ index, eyebrow, title, titleAccent, hindi, lede, align = "left", tone = "light" }) {
  const centered = align === "center";
  const dark = tone === "dark";
  return (
    <div className={centered ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <div className={`flex items-center gap-3 ${centered ? "justify-center" : ""}`}>
        {index ? <span className="font-serif text-[13px] font-bold text-[#D5B66A]">{index}</span> : null}
        <span className="h-px w-8 bg-[#D5B66A]" aria-hidden="true" />
        <p className={`text-[11px] font-extrabold uppercase tracking-[0.22em] ${dark ? "text-[#FFD88A]" : "text-[#176447]"}`}>{eyebrow}</p>
      </div>
      <h2 className={`mt-4 font-serif text-[1.9rem] font-bold leading-[1.12] tracking-[-0.01em] sm:text-4xl lg:text-[2.85rem] ${dark ? "text-white [text-shadow:0_2px_20px_rgba(0,0,0,0.45)]" : "text-[#12345A]"}`}>
        {title}
        {titleAccent ? <span className={dark ? "text-[#FFD88A]" : "text-[#176447]"}>{titleAccent}</span> : null}
      </h2>
      {hindi ? <p className={`font-hindi mt-2 text-[15px] font-semibold ${dark ? "text-white/70" : "text-[#8A96A0]"}`}>{hindi}</p> : null}
      {lede ? <p className={`mt-5 text-[15.5px] leading-8 ${centered ? "mx-auto" : ""} ${dark ? "text-white/85" : "text-[#53616C]"}`}>{lede}</p> : null}
    </div>
  );
}

export default function AboutPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-white font-sans text-[#26343D]">
      {/* Hero */}
      <section className="ssf-hero-offset relative isolate min-h-[620px] overflow-hidden bg-[#071D34] text-white sm:min-h-[660px] lg:min-h-[740px]">
        <div className="absolute inset-0" aria-hidden="true">
          <img
            src={aboutHeroPhoto}
            alt=""
            className="h-full w-full object-cover object-[46%_38%] [filter:brightness(1.06)_contrast(1.05)_saturate(1.05)]"
            loading="eager"
            fetchPriority="high"
          />
        </div>
        {/* Keep the original photographs visible; use a restrained neutral overlay only for text contrast. */}
        <div className="pointer-events-none absolute inset-0 bg-[#F4F7F8]/[0.035]" aria-hidden="true" />
   
        <div
          className="absolute inset-x-0 top-0 h-32 sm:h-44 lg:h-64"
          style={{
            backgroundImage:
              "linear-gradient(180deg, #071D34 0%, #071D34 60%, rgba(7,29,52,0.9) 72%, rgba(7,29,52,0.5) 85%, rgba(7,29,52,0) 100%)",
          }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,24,43,0.72)_0%,rgba(9,37,65,0.56)_32%,rgba(9,37,65,0.30)_58%,rgba(9,37,65,0.12)_78%,rgba(9,37,65,0.04)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(7,29,52,0.96)_0%,rgba(7,29,52,0.8)_10%,rgba(7,29,52,0.46)_26%,rgba(7,29,52,0.14)_44%,transparent_58%)]" />
        <div className="absolute -left-24 top-24 h-72 w-72 rounded-full bg-[#87CEEB]/12 blur-3xl" aria-hidden="true" />
        <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-[#87CEEB]/10 blur-3xl" aria-hidden="true" />

        <div className="relative z-10 mx-auto flex min-h-[620px] max-w-7xl items-center px-5 py-16 sm:min-h-[660px] sm:px-8 sm:py-20 lg:min-h-[740px] lg:px-12">
          <Motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="grid w-full items-center gap-9 lg:grid-cols-[1.14fr_0.86fr] lg:gap-12 xl:gap-16"
          >
            <div className="max-w-3xl">
              <div className="relative -top-5 inline-flex max-w-full flex-col items-center rounded-2xl border border-[#FFD88A]/60 bg-gradient-to-r from-[#092541]/90 via-[#12345A]/85 to-[#176447]/80 px-3 py-1.5 text-center shadow-[0_10px_35px_-12px_rgba(247,168,20,0.65)] backdrop-blur-md sm:rounded-full sm:px-5 sm:py-2 lg:-top-12 lg:px-6 lg:py-2.5">
                <span className="inline-flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.06em] text-white sm:text-[11px] sm:tracking-[0.08em] lg:text-[13px]">
                  <span className="relative flex h-1.5 w-1.5 shrink-0 sm:h-2 sm:w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FFC56D]/60" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-gradient-to-br from-[#FFE3A0] to-[#F7A814] shadow-[0_0_12px_rgba(247,168,20,0.8)] sm:h-2 sm:w-2" />
                  </span>
                  Swastik Srijan Foundation Samiti
                </span>
                <span className="mt-0.5 whitespace-nowrap text-[9px] font-black tracking-[0.16em] text-[#FFD88A] sm:text-[10px] lg:text-[11px]">
                  स्थापना 2013
                </span>
              </div>
              <p className="mt-7 text-[11px] font-extrabold uppercase tracking-[0.22em] text-white/70">
                About us · हमारे बारे में
              </p>
              <h1 className="mt-3 text-[2.6rem] font-black leading-[1.02] tracking-[-0.045em] text-white [text-shadow:0_3px_28px_rgba(0,0,0,0.48)] sm:text-6xl md:text-7xl lg:text-[4.35rem] xl:text-[5rem]">
                A purpose rooted in{" "}
                <span className="text-[#FFC56D]">humanity.</span>
                <span className="mt-3 block text-white/95">A future shaped together.</span>
              </h1>
            </div>

            <div className="relative top-2 max-w-xl rounded-3xl border border-white/20 bg-[#071D34]/[0.26] p-3.5 shadow-[0_24px_70px_-35px_rgba(0,0,0,0.5)] backdrop-blur-[5px] sm:p-4 lg:relative lg:top-14 lg:ml-auto lg:max-w-lg lg:p-5">
              <p className="text-[13.5px] font-semibold leading-6 text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.45)] lg:text-[15px] lg:leading-7">
                Empowering communities through education, health, awareness and sustainable development—with dignity, participation and care.
              </p>
              <div className="my-3 h-px w-12 bg-[#FFC56D]/80" />
              <p lang="hi" className="text-[12.5px] font-medium leading-6 text-white/95 lg:text-sm lg:leading-7">
                शिक्षा, स्वास्थ्य, जागरूकता और सतत विकास के माध्यम से समुदायों के साथ मिलकर सकारात्मक बदलाव की दिशा में प्रयास।
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  to="/Mission"
                  className="inline-flex min-h-9 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FFC247] to-[#F7A814] px-4 py-2 text-[12px] font-black text-[#092541] shadow-[0_16px_35px_-15px_rgba(0,0,0,0.5)] transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:brightness-105 focus:outline-none focus:ring-4 focus:ring-[#F7A814]/45 lg:min-h-10 lg:px-5 lg:text-[13px]"
                >
                  Discover our purpose <FaArrowRight aria-hidden="true" />
                </Link>
                <Link
                  to="/GetInvolved"
                  className="inline-flex min-h-9 items-center justify-center gap-2 rounded-full border border-white/50 bg-white/10 px-4 py-2 text-[12px] font-extrabold text-white shadow-lg backdrop-blur-md transition duration-300 hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#092541] focus:outline-none focus:ring-4 focus:ring-white/35 lg:min-h-10 lg:px-5 lg:text-[13px]"
                >
                  Be part of the journey <FaHeart aria-hidden="true" />
                </Link>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10px] font-bold tracking-wide text-white/85 lg:text-[11px]">
                <span className="inline-flex items-center gap-2"><FaShieldAlt className="text-[#FFC56D]" /> Registered society</span>
                <span className="hidden h-1 w-1 rounded-full bg-white/45 sm:block" />
                <span className="inline-flex items-center gap-2"><FaGlobeAsia className="text-[#FFC56D]" /> Pan-India area of work</span>
              </div>
            </div>
          </Motion.div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent" />
      </section>

      {/* Organization facts */}
      <section className="relative z-20 -mt-5 px-4 sm:-mt-8 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl grid-cols-1 overflow-hidden rounded-[1.75rem] border border-white/80 bg-white shadow-[0_30px_90px_-40px_rgba(9,37,65,0.42)] ring-1 ring-[#12345A]/[0.04] sm:grid-cols-2 lg:grid-cols-4">
          {organizationFacts.map(({ icon: Icon, label, value, detail, compact }, index) => (
            <div
              key={label}
              className={`group flex items-start gap-4 px-5 py-6 sm:px-6 sm:py-7 lg:px-5 ${
                index > 0 ? "border-t border-[#E8EDF1] sm:border-t-0 lg:border-l" : ""
              } ${index === 2 ? "sm:border-l sm:border-[#E8EDF1] lg:border-l" : ""}`}
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E7F2EC] to-[#CFE7DA] text-xl text-[#176447] shadow-sm transition duration-300 group-hover:-translate-y-1 group-hover:shadow-md">
                <Icon aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#176447]">{label}</p>
                <p className={`mt-1 break-words font-black leading-tight tracking-tight text-[#12345A] ${compact ? "text-base sm:text-lg" : "text-xl sm:text-2xl"}`}>
                  {value}
                </p>
                <p className="mt-2 text-xs leading-5 text-[#64727D] sm:text-sm">{detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* In-page navigation */}
      <div className="px-4 pt-8 sm:px-6 lg:px-8">
        <nav aria-label="About page sections" className="mx-auto flex max-w-7xl flex-wrap items-center gap-2">
          <span className="mr-1 text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-[#8A96A0]">On this page</span>
          {sectionNav.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="rounded-full border border-[#DCE3E8] bg-[#F7F9FA] px-3.5 py-1.5 text-[12px] font-semibold text-[#53616C] transition hover:border-[#176447] hover:bg-white hover:text-[#176447] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176447]"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>

      {/* Introduction */}
      <section id="about-ssf" className="scroll-mt-28 px-5 pb-20 pt-12 sm:px-8 sm:py-24 lg:px-12">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-start lg:gap-20">
          <Motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeUp}
            transition={{ duration: 0.55 }}
          >
            <SectionHead
              index="01"
              eyebrow="About SSF · संस्था परिचय"
              title="People first. "
              titleAccent="Purpose always."
              lede="A registered society established in December 2013, rooted in Rewa and working with a pan-India outlook."
            />
            <div className="mt-7 space-y-5 text-[15.5px] leading-8 text-[#53616C]">
              <p>
                Swastik Srijan Foundation Samiti (also known as Swastik Srijan Foundation) is a registered non-profit organization
                established in December 2013, with its roots in Rewa, Madhya Pradesh,
                India, and a pan-India field of operation. Guided by the principles
                of humanity, integrity, social responsibility and inclusive
                development, the Foundation strives to contribute to a more
                equitable, aware, empowered and sustainable society.
              </p>
            <p className="mt-5 text-base leading-8 text-[#53616C]">
              The Foundation works towards community development through
              initiatives focused on education, health and well-being, skill
              development, public awareness, social welfare and sustainable
              development. It seeks to encourage meaningful participation,
              strengthen community capabilities and build collaborations with
              individuals, volunteers, educational institutions, professionals,
              civil society organizations and responsible corporate partners.
            </p>
            <p lang="hi" className="mt-5 text-base leading-8 text-[#53616C]">
              स्वास्तिक सृजन फाउंडेशन समिति (Swastik Srijan Foundation Samiti) दिसंबर 2013 में स्थापित एक पंजीकृत गैर-लाभकारी
              संस्था है, जिसका आधार रीवा, मध्य प्रदेश, भारत में है तथा जिसका
              कार्यक्षेत्र संपूर्ण भारत है। मानवता, सत्यनिष्ठा, सामाजिक उत्तरदायित्व
              और समावेशी विकास के मूल्यों से प्रेरित संस्था एक अधिक न्यायपूर्ण,
              जागरूक, सशक्त और सतत समाज के निर्माण में योगदान देने के लिए प्रतिबद्ध है।
            </p>
            <p lang="hi" className="mt-5 text-base leading-8 text-[#53616C]">
              संस्था शिक्षा, स्वास्थ्य एवं कल्याण, कौशल विकास, जन-जागरूकता, सामाजिक
              कल्याण तथा सतत विकास से संबंधित पहलों के माध्यम से समुदायों के विकास
              की दिशा में कार्य करती है। संस्था का प्रयास है कि व्यक्तियों और
              समुदायों की क्षमताओं को प्रोत्साहित किया जाए तथा स्वयंसेवकों, शिक्षकों,
              स्वास्थ्य एवं अन्य क्षेत्रों के पेशेवरों, शैक्षणिक संस्थानों, सामाजिक
              संगठनों और उत्तरदायी कॉर्पोरेट भागीदारों के साथ सार्थक सहयोग विकसित हो।
            </p>
            </div>
          </Motion.div>

          <div className="space-y-6">
            <Motion.figure
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={fadeUp}
              transition={{ duration: 0.55 }}
              className="group relative overflow-hidden rounded-[2rem] border border-[#E5E8E5] bg-white p-3 shadow-[0_28px_70px_-38px_rgba(9,37,65,0.42)]"
            >
              <div className="relative overflow-hidden rounded-[1.45rem] bg-[#12345A]">
                <img
                  src="/images/real/education-outdoor-class.jpg"
                  alt="Children in an outdoor learning session with a teacher"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071D34]/85 via-[#071D34]/10 to-transparent" aria-hidden="true" />
                <div className="pointer-events-none absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-[#176447]/95 via-[#12345A]/75 to-transparent sm:w-36 lg:w-40" aria-hidden="true" />
                <figcaption className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
                  <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#FFD88A]">Our commitment</p>
                  <p className="mt-2 text-xl font-black leading-snug sm:text-2xl">Working together for communities across India</p>
                  <p lang="hi" className="mt-2 text-sm font-semibold leading-6 text-white/90">भारत भर में समुदायों के साथ मिलकर सकारात्मक बदलाव की दिशा में प्रयास।</p>
                </figcaption>
              </div>
              <div className="pointer-events-none absolute inset-0 rounded-[2rem] ring-1 ring-inset ring-[#12345A]/[0.08]" aria-hidden="true" />
            </Motion.figure>
            <div className="grid gap-4 sm:grid-cols-2">
            {quickLinks.map((item, index) => (
              <Motion.div
                key={item.to}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={fadeUp}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className={index === 0 ? "sm:col-span-2" : ""}
              >
                <Link
                  to={item.to}
                  className="group flex h-full min-h-[205px] flex-col rounded-3xl border border-[#E7EBEF] bg-gradient-to-br from-[#FBFAF7] to-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[#D9E3EA] hover:shadow-[0_24px_55px_-30px_rgba(9,37,65,0.45)] focus:outline-none focus:ring-4 focus:ring-[#12345A]/15 sm:p-7"
                >
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.17em] text-[#176447]">{item.eyebrow}</span>
                  <h3 className="mt-3 text-xl font-extrabold text-[#12345A] sm:text-2xl">{item.title}</h3>
                  <p className="mt-2 max-w-lg text-sm leading-6 text-[#64727D]">{item.description}</p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-extrabold text-[#176447]">
                    {item.action}
                    <FaArrowRight className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </Motion.div>
            ))}
            </div>
          </div>
        </div>
      </section>

      {/* Founder message */}
      <section id="founder-message" className="relative scroll-mt-28 overflow-hidden border-y border-[#E7EBEF] bg-[linear-gradient(135deg,#FBFAF6_0%,#F3F6F3_55%,#F8F4EC_100%)] px-5 py-24 sm:px-8 sm:py-28 lg:px-12">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border-[50px] border-[#176447]/[0.04]" aria-hidden="true" />
        <span id="founder-profile" className="block scroll-mt-28" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl">
          <div className="mb-9">
            <SectionHead
              index="02"
              eyebrow="Leadership · नेतृत्व"
              title="A message from our Founder"
              hindi="संस्थापक का संदेश"
            />
          </div>
          <div className="grid overflow-hidden rounded-[2rem] border border-[#E5E8E5] bg-white shadow-[0_25px_80px_-45px_rgba(9,37,65,0.35)] lg:grid-cols-[340px_1fr]">
            <div className="relative flex flex-col items-center justify-center bg-[#0D2B49] px-7 py-10 text-center text-white sm:px-10">
              <div className="absolute inset-0 bg-gradient-to-br from-[#12345A] via-[#0D2B49] to-[#176447]" aria-hidden="true" />
              <div className="relative w-full max-w-[230px] overflow-hidden rounded-[1.5rem] border border-white/20 bg-white/10 p-2 shadow-2xl">
                <OptimizedImage
                  src="/Teams_Images/founder-ramesh-pandey.jpg?v=1"
                  alt="Mr. Ramesh Pandey, Founder and President of Swastik Srijan Foundation Samiti (SSF)"
                  className="block aspect-square w-full rounded-[1rem] object-cover"
                />
              </div>
              <h3 className="relative mt-6 text-2xl font-extrabold">Mr. Ramesh Pandey</h3>
              <p className="relative mt-2 text-sm font-bold text-[#FFC56D]">Founder & President</p>
              <div className="relative mt-5 h-px w-16 bg-white/30" />
              <p className="relative mt-4 text-xs font-semibold uppercase tracking-[0.17em] text-white/65">Swastik Srijan Foundation Samiti (SSF)</p>
            </div>
            <div className="flex flex-col justify-center px-6 py-9 sm:px-10 sm:py-12 lg:px-14">
              <FaQuoteLeft className="text-3xl text-[#F7A814]" aria-hidden="true" />
              <blockquote className="mt-5 space-y-5 text-base leading-8 text-[#53616C] sm:text-lg">
                <p className="font-serif text-[1.2rem] leading-9 text-[#12345A] sm:text-[1.3rem]">
                  “Service becomes truly transformative when it reaches the community with
                  dignity, ethical cooperation, and lasting hope.”
                </p>
                <p>
                  Social development becomes meaningful when people come together
                  with a spirit of cooperation, learning and responsibility.
                  Swastik Srijan Foundation Samiti (SSF) was established with the belief that
                  every person deserves dignity, opportunity and a chance to contribute.
                </p>
                <p>
                  Our journey is guided by education, skill development, awareness,
                  community participation and practical support. We seek to encourage
                  positive change through sincere service, transparency and meaningful
                  partnerships.
                </p>
                <p className="text-base">
                  हमारा प्रयास है कि सहयोग, कौशल, जागरूकता और सृजन के माध्यम से समाज
                  में सकारात्मक परिवर्तन को बढ़ावा दिया जाए। सेवा में पारदर्शिता,
                  सम्मान और समान अवसर हमारे लिए महत्वपूर्ण हैं।
                </p>
              </blockquote>
              <div className="mt-6 rounded-2xl border border-[#EDF1F3] bg-[#FBFAF6] p-4">
                <p className="text-[13.5px] leading-7 text-[#5B6873]">
                  Mr. Ramesh Pandey, Founder &amp; President of Swastik Srijan Foundation Samiti (SSF), comes from
                  an agricultural family in Dadar village, Rewa district. His biography, leadership philosophy and
                  personal belief are documented in full on a dedicated page.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {["Born · Dadar, Rewa", "Founded SSF · December 2013", "Service · Dignity · Integrity"].map((chip) => (
                    <span key={chip} className="rounded-full border border-[#E1E6EA] bg-white px-3 py-1 text-[11px] font-semibold text-[#53616C]">
                      {chip}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <Link
                    to="/Founder"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#12345A] px-5 py-2.5 text-[13px] font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#176447]"
                  >
                    Read the full founder profile
                    <FaArrowRight className="text-[10px]" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/"
                    hash="voice-of-thought"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#12345A]/20 bg-white px-5 py-2.5 text-[13px] font-bold text-[#12345A] transition hover:-translate-y-0.5 hover:border-[#176447] hover:text-[#176447]"
                  >
                    Watch his reflections
                  </Link>
                </div>
              </div>
              <div className="mt-4 inline-flex items-center gap-3 rounded-2xl bg-[#F4F8F5] px-4 py-3 text-xs font-bold leading-5 text-[#176447] sm:max-w-max">
                <FaShieldAlt className="shrink-0 text-xl" aria-hidden="true" />
                <span>Registered Society<br />पंजीकृत संस्था · Regn. No. 05/22/03/11448/13</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Journey phases */}
      <section
        id="journey-phases"
        className="relative isolate scroll-mt-28 overflow-hidden bg-[#071D34] px-5 py-20 text-white sm:px-8 sm:py-24 lg:px-12"
      >
        <div className="absolute inset-0" aria-hidden="true">
          <img
            src="/images/journey-collage-2026-12.jpg"
            alt=""
            className="h-full w-full object-cover object-center"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-[#061628]/[0.72]" />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(6,22,40,0.95) 0%, rgba(6,22,40,0.5) 24%, rgba(6,22,40,0.5) 76%, rgba(6,22,40,0.95) 100%)",
            }}
          />
        </div>
        <div className="relative mx-auto max-w-7xl">
          <SectionHead
            index="03"
            eyebrow="Institutional journey · संस्थागत यात्रा"
            title="Four phases, one continuing effort"
            tone="dark"
            lede="From early community-level efforts to encourage education and accountability, to practical learning support and wider participation, our journey has been shaped by dialogue, responsibility and service. The early accounts below include the Founder’s recollections and an archived newspaper record."
            align="center"
          />
          <div className="relative mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="absolute left-[16.66%] right-[16.66%] top-7 hidden h-px bg-gradient-to-r from-transparent via-[#FFD88A]/70 to-transparent md:block" aria-hidden="true" />
            {journey.map((item, index) => (
              <Motion.div
                key={item.years}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.25 }}
                variants={fadeUp}
                transition={{ duration: 0.45, delay: index * 0.1 }}
                className="relative rounded-3xl border border-[#E7EBEF] bg-gradient-to-br from-white to-[#FBFCFD] p-6 shadow-[0_16px_42px_-28px_rgba(9,37,65,0.42)] transition duration-300 hover:-translate-y-1 hover:border-[#D6E2E9] sm:p-8"
              >
                <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border-4 border-white bg-[#E7F2EC] text-xl text-[#176447] shadow-sm">
                  {index === 0 ? <FaHeart aria-hidden="true" /> : index === 1 ? <FaUsers aria-hidden="true" /> : <FaGlobeAsia aria-hidden="true" />}
                </div>
                <p className="mt-6 text-sm font-extrabold tracking-wide text-[#176447]">{item.years}</p>
                <h3 className="mt-2 text-xl font-extrabold text-[#12345A]">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[#64727D]">{item.description}</p>
              </Motion.div>
            ))}
          </div>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#institutional-record"
              className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border border-[#12345A]/20 bg-white px-6 py-3 text-[13.5px] font-extrabold text-[#12345A] transition hover:-translate-y-0.5 hover:border-[#176447] hover:text-[#176447]"
            >
              Read the year-by-year record <FaChevronDown className="text-[11px]" aria-hidden="true" />
            </a>
            <Link
              to="/Impact"
              className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-[#12345A] px-6 py-3 text-[13.5px] font-extrabold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#176447] focus:outline-none focus:ring-4 focus:ring-[#12345A]/20"
            >
              Explore our impact <FaArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Team */}
      <section
        id="about-team"
        className="scroll-mt-28 relative isolate overflow-hidden bg-[#071D34] px-5 py-16 text-white sm:px-8 sm:py-20 lg:flex lg:min-h-[600px] lg:items-center lg:px-12 lg:py-24"
      >
        <div className="absolute inset-0 hidden lg:block" aria-hidden="true">
          <img
            src="/images/ssf-team-collage-2026-12.jpg"
            alt=""
            className="h-full w-full object-cover object-center [filter:saturate(0.94)_contrast(1.02)]"
            loading="lazy"
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(90deg, rgba(6,22,40,0.96) 0%, rgba(6,24,43,0.92) 40%, rgba(6,24,43,0.78) 60%, rgba(6,24,43,0.5) 78%, rgba(6,24,43,0.32) 100%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(7,29,52,0.6) 0%, rgba(7,29,52,0) 16%, rgba(7,29,52,0) 84%, rgba(7,29,52,0.6) 100%)",
            }}
          />
        </div>
        <div className="relative mx-auto w-full max-w-7xl">
          <div className="mb-8 overflow-hidden rounded-[1.75rem] border border-white/25 shadow-[0_25px_60px_-30px_rgba(0,0,0,0.75)] lg:hidden">
            <img
              src="/images/ssf-team-collage-2026-12.jpg"
              alt="SSF team members and field activities"
              className="aspect-[12/5] w-full object-cover"
              loading="lazy"
            />
          </div>
          <Motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeUp}
            transition={{ duration: 0.55 }}
            className="max-w-2xl"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-full border border-[#E9C77E]/45 bg-white/10 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#FFE1B0] backdrop-blur-sm">
                Together
              </span>
              <span className="text-xs font-semibold text-white/80">For the common good</span>
            </div>
            <div className="mt-6 flex items-center gap-3">
              <span className="font-serif text-[13px] font-bold text-[#E9C77E]">04</span>
              <span className="h-px w-8 bg-[#E9C77E]" aria-hidden="true" />
              <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#FFC56D]">
                People make the difference
              </p>
            </div>
            <h2 className="mt-4 font-serif text-[1.9rem] font-bold leading-[1.12] tracking-[-0.01em] text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.45)] sm:text-4xl lg:text-[2.85rem]">
              Progress is a shared effort.
            </h2>
            <p className="mt-5 text-[15.5px] leading-8 text-white/85 [text-shadow:0_1px_10px_rgba(0,0,0,0.35)]">
              Behind every program and impact story is a dedicated group of
              volunteers and team members. Together, they work to translate the
              vision of Swastik Srijan Foundation Samiti (SSF) into meaningful community action.
            </p>
            <p lang="hi" className="mt-3 text-[15px] font-medium leading-8 text-white/85 [text-shadow:0_1px_10px_rgba(0,0,0,0.35)]">
              प्रत्येक कार्यक्रम और प्रयास के पीछे स्वयंसेवकों और टीम के सदस्यों
              का योगदान होता है। सभी मिलकर संस्था के उद्देश्य को सार्थक कार्य में
              बदलने का प्रयास करते हैं।
            </p>
            <Link
              to="/Team"
              className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-full bg-gradient-to-r from-[#FFC247] to-[#F7A814] px-6 py-3 text-sm font-extrabold text-[#092541] shadow-[0_18px_40px_-18px_rgba(247,168,20,0.65)] transition duration-200 hover:-translate-y-0.5 hover:brightness-105 focus:outline-none focus:ring-4 focus:ring-[#FFC247]/40"
            >
              Meet the full team <FaArrowRight aria-hidden="true" />
            </Link>
          </Motion.div>
        </div>
      </section>

      {/* Mission, approach and values */}
      <section id="about-values" className="scroll-mt-28 px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <SectionHead
            index="05"
            eyebrow="What guides us · मार्गदर्शन"
            title="Mission, approach & values"
            lede="The commitments that help shape how we work with people and communities."
            align="center"
          />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {principles.map(({ icon: Icon, number, title, description }, index) => (
              <Motion.article
                key={title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={fadeUp}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-[#E7EBEF] bg-white p-7 shadow-[0_18px_48px_-34px_rgba(9,37,65,0.4)] transition duration-300 hover:-translate-y-1 hover:border-[#CFE0D8] hover:shadow-[0_30px_65px_-35px_rgba(9,37,65,0.45)] sm:p-8"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-5 top-2 font-serif text-[3.6rem] font-bold leading-none tracking-tight text-[#12345A]/[0.07]"
                >
                  {number}
                </span>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E7F2EC] text-2xl text-[#176447] ring-1 ring-inset ring-[#176447]/15 transition duration-200 group-hover:bg-[#176447] group-hover:text-white group-hover:ring-[#176447]">
                  <Icon aria-hidden="true" />
                </div>
                <h3 className="mt-6 text-xl font-extrabold tracking-tight text-[#12345A]">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-[#64727D]">{description}</p>
                <div className="mt-auto pt-6">
                  <div className="h-1 w-12 rounded-full bg-gradient-to-r from-[#176447] to-[#D5B66A] transition-all duration-300 group-hover:w-20" />
                </div>
              </Motion.article>
            ))}
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {fieldPhotos.map((photo, index) => (
              <Motion.figure
                key={photo.src}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={fadeUp}
                transition={{ duration: 0.45, delay: index * 0.1 }}
                className="group relative overflow-hidden rounded-[1.5rem] border border-[#DCE5EB] bg-[#071D34] shadow-[0_22px_55px_-35px_rgba(9,37,65,0.6)]"
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition duration-[900ms] ease-out group-hover:scale-[1.05]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(6,22,40,0.93)_0%,rgba(6,22,40,0.6)_34%,rgba(6,22,40,0.05)_70%)]"
                />
                <span className="absolute left-4 top-4 rounded-full border border-white/25 bg-white/15 px-2.5 py-1 text-[10px] font-extrabold tracking-[0.14em] text-white backdrop-blur-sm">
                  0{index + 1}
                </span>
                <figcaption className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-[15px] font-extrabold leading-snug text-white [text-shadow:0_1px_12px_rgba(0,0,0,0.5)]">
                    {photo.title}
                  </p>
                  <p className="mt-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#FFD88A]">
                    {photo.caption}
                  </p>
                </figcaption>
              </Motion.figure>
            ))}
          </div>
          <p className="mt-5 text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A96A0]">
            All photographs: SSF field records
          </p>
        </div>
      </section>

      {/* Trust and governance */}
      <section id="about-governance" className="scroll-mt-28 border-t border-[#E7EBEF] bg-[linear-gradient(135deg,#FBFAF6_0%,#F3F6F3_55%,#F8F4EC_100%)] px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <SectionHead
            index="06"
            eyebrow="Transparency & governance · पारदर्शिता"
            title="Trust is built through action."
            lede="We aim to maintain clear records, responsible governance and ethical practices in our work."
            align="center"
          />
          <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div className="space-y-4">
              <figure className="overflow-hidden rounded-3xl border border-[#E1E5E2] bg-white p-3 shadow-[0_25px_70px_-45px_rgba(9,37,65,0.4)]">
                <a href="/images/integrity-pledge-mp-2021.jpg" target="_blank" rel="noreferrer" aria-label="Open the Madhya Pradesh Integrity Pledge certificate">
                  <OptimizedImage
                    src="/images/integrity-pledge-mp-2021.jpg"
                    alt="Integrity Pledge certificate of the Government of Madhya Pradesh, 2 March 2021, signed by Ramesh Pandey, Founder & President, Swastik Srijan Foundation Samiti (SSF)"
                    className="block h-auto w-full rounded-2xl"
                  />
                </a>
                <figcaption className="px-2 pb-1 pt-3 text-xs font-bold text-[#12345A]">
                  सत्यनिष्ठा संकल्प · Integrity Pledge, Madhya Pradesh · 2 March 2021
                </figcaption>
              </figure>
              <a
                href="#about-pledges"
                className="group flex items-center gap-4 rounded-3xl border border-[#D8E5DC] bg-[#F4F8F5] p-4 transition hover:-translate-y-0.5 hover:border-[#176447]/40 hover:shadow-[0_18px_40px_-30px_rgba(9,37,65,0.5)] focus:outline-none focus:ring-4 focus:ring-[#176447]/20 sm:p-5"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-xl text-[#176447] shadow-sm">
                  <FaShieldAlt aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-extrabold text-[#12345A]">
                    Central Vigilance Commission · प्रतिज्ञा प्रमाणपत्र
                  </span>
                  <span className="mt-1 block text-xs font-semibold leading-5 text-[#64727D]">
                    The CVC integrity pledge now sits in the public pledges gallery below.
                  </span>
                  <span className="mt-2 inline-flex items-center gap-2 text-xs font-extrabold text-[#176447]">
                    Open public pledges
                    <FaArrowRight className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </span>
              </a>
            </div>
            <div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl text-[#176447] shadow-sm">
                <FaShieldAlt aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-2xl font-black text-[#12345A] sm:text-3xl">A commitment to ethics</h3>
              <p className="mt-4 leading-8 text-[#53616C]">
                Swastik Srijan Foundation Samiti (SSF) is committed to integrity, responsible
                governance and ethical practices. Its pledge with the Central
                Vigilance Commission (CVC), and the सत्यनिष्ठा संकल्प (Integrity
                Pledge) of the Government of Madhya Pradesh signed on 2 March 2021,
                reflect this commitment.
              </p>
              <p className="mt-4 leading-8 text-[#53616C]">
                We believe trust is built through responsible conduct, clear
                communication, proper records and accountability to the communities
                and partners we serve.
              </p>
              <div className="mt-7 rounded-2xl border border-[#DCE8DF] bg-[#F4F8F5] p-5">
                <h4 className="text-sm font-extrabold text-[#12345A]">Statutory registrations | वैधानिक पंजीयन</h4>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-sm font-bold text-[#176447]">12AB</p>
                    <p className="mt-1 text-xs leading-5 text-[#64727D]">Income-tax registration status stated by the Foundation.</p>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#176447]">CSR-1</p>
                    <p className="mt-1 text-xs leading-5 text-[#64727D]">CSR registration stated by the Foundation for eligible CSR engagement.</p>
                  </div>
                </div>
                <p lang="hi" className="mt-3 text-xs leading-6 text-[#64727D]">संस्था द्वारा 12AB एवं CSR-1 पंजीयन की जानकारी दी गई है। संबंधित प्रमाणपत्रों और लागू शर्तों की पुष्टि के बाद ही किसी विशिष्ट कर-लाभ या CSR पात्रता का दावा किया जाना चाहिए।</p>
              </div>
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-2xl border border-[#E3E8E3] bg-white p-4">
                  <FaShieldAlt className="shrink-0 text-xl text-[#176447]" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-extrabold text-[#12345A]">Registered society</p>
                    <p className="mt-1 text-xs text-[#64727D]">Registration details shown above</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-2xl border border-[#E3E8E3] bg-white p-4">
                  <FaHandshake className="shrink-0 text-xl text-[#176447]" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-extrabold text-[#12345A]">Accountability</p>
                    <p className="mt-1 text-xs text-[#64727D]">Responsible, transparent conduct</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Public pledges */}
      <section id="about-pledges" className="scroll-mt-28 border-t border-[#E7EBEF] bg-white px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead
              index="07"
              eyebrow="Public pledges · सार्वजनिक संकल्प"
              title="Sixteen commitments taken in the Foundation’s name."
              lede="Human rights, women’s safety, nutrition, cleanliness, environment, digital responsibility, constitutional values and disaster readiness — pledges recorded on government portals such as MyGov, NHRC, the National Commission for Women, Swachh Bharat Mission (Grameen) and the National Disaster Management Authority."
            />
            <p className="max-w-xs text-[11.5px] font-semibold leading-6 text-[#8A96A0]">
              Auto-advancing gallery · use the arrows or open a card
              <br />
              <span lang="hi">प्रमाणपत्र देखने के लिए किसी कार्ड पर क्लिक करें।</span>
            </p>
          </div>
          <p className="mt-3 max-w-2xl text-[12px] leading-6 text-[#8A96A0]">
            These are voluntary public commitments. They are shown as a record of participation and are not
            statutory registrations or audited outcome figures.
          </p>
          <div className="mt-8">
            <PledgeCarousel />
          </div>
        </div>
      </section>

      {/* Closing call to action */}
      <section className="relative isolate overflow-hidden bg-[#092541] px-5 py-20 text-white sm:px-8 sm:py-24 lg:px-12">
        <div className="absolute inset-0 bg-gradient-to-br from-[#12345A] via-[#092541] to-[#124B3A]" aria-hidden="true" />
        <div className="absolute -left-16 -top-28 h-72 w-72 rounded-full bg-[#F7A814]/10 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-28 -right-12 h-80 w-80 rounded-full bg-[#176447]/35 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto max-w-4xl text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-2xl text-[#FFC56D]">
            <FaRegCompass aria-hidden="true" />
          </div>
          <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.22em] text-[#FFC56D] sm:text-sm">Get involved</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">Positive change begins when we come together.</h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
            Join, volunteer or partner with Swastik Srijan Foundation Samiti (SSF) and contribute
            to meaningful community development.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/GetInvolved"
              className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#F7A814] px-7 py-3 text-sm font-extrabold text-[#092541] transition duration-200 hover:-translate-y-0.5 hover:bg-white focus:outline-none focus:ring-4 focus:ring-[#F7A814]/35"
            >
              Join SSF <FaArrowRight aria-hidden="true" />
            </Link>
            <Link
              to="/Volunteer"
              className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full border border-white/35 bg-white/10 px-7 py-3 text-sm font-extrabold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-white hover:text-[#092541] focus:outline-none focus:ring-4 focus:ring-white/25"
            >
              Volunteer <FaHeart aria-hidden="true" />
            </Link>
          </div>
          <p className="mt-8 text-sm font-medium text-white/55">Humanity & Truth · मानवता और सत्य</p>
        </div>
      </section>
    </main>
  );
}
