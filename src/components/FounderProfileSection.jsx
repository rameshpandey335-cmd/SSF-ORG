import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { FaArrowRight, FaCalendarAlt, FaMapMarkerAlt, FaShieldAlt, FaYoutube } from "react-icons/fa";
import OptimizedImage from "./OptimizedImage";

const philosophy = [
  {
    title: "Humanity and Compassion",
    detail: "Recognising the difficulties of others and extending support wherever reasonably possible.",
  },
  {
    title: "Integrity and Independence",
    detail: "Maintaining personal principles, independent decisions and ethical conduct.",
  },
  {
    title: "Respect and Dignity",
    detail: "Respecting every individual regardless of social, economic or personal differences.",
  },
  {
    title: "Simplicity and Contentment",
    detail: "Valuing meaningful living over material recognition and unnecessary display.",
  },
  {
    title: "Collective Responsibility",
    detail: "Encouraging cooperation, shared responsibility and participation.",
  },
  {
    title: "Continuous Learning",
    detail: "Remaining open to knowledge, experience and different perspectives.",
  },
];

const chapters = [
  {
    id: "journey",
    heading: "A Journey Rooted in Values and Social Responsibility",
    paragraphs: [
      "Mr. Ramesh Pandey comes from an agricultural family with a longstanding tradition of compassion, social responsibility and helping others without expecting anything in return.",
      "Growing up in a rural environment, he developed an understanding of agriculture, community relationships and the everyday realities of ordinary people.",
      "A graduate by education, he has also been associated with agricultural work. His experiences across different environments, including Delhi and Mumbai, broadened his understanding of society, people and the challenges faced by communities.",
      "His outlook has been shaped by personal experiences, independent thinking, respect for human dignity and a belief in contributing positively to society.",
    ],
  },
  {
    id: "outlook",
    heading: "Life Experiences and Independent Outlook",
    paragraphs: [
      "Rather than pursuing a conventional path centred on positions or recognition, Mr. Pandey has preferred to maintain an independent approach to life and social contribution.",
      "His interest in public affairs and social issues has remained, while his decision has been to work outside active electoral politics.",
      "He believes that respect should extend to everyone, regardless of background, position, opinion or circumstances.",
    ],
  },
  {
    id: "mission",
    heading: "The Beginning of a Social Mission",
    paragraphs: [
      "In December 2013, these values and experiences contributed to the establishment of Swastik Srijan Foundation.",
      "The idea was simple: to create an independent institutional platform through which people could come together, understand genuine social needs and contribute according to their abilities and available resources.",
      "The Foundation was not conceived around personal recognition or exaggerated promises, but around practical efforts, collective participation and a commitment to meaningful social development.",
    ],
  },
];

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Ramesh Pandey",
  jobTitle: "Founder & President",
  worksFor: {
    "@type": "NGO",
    name: "Swastik Srijan Foundation Samiti (SSF)",
    url: "https://swastiksrijan.org/",
  },
  birthPlace: {
    "@type": "Place",
    name: "Dadar Village, Rewa District, Madhya Pradesh, India",
  },
  url: "https://swastiksrijan.org/About#founder-profile",
  image: "https://swastiksrijan.org/Teams_Images/ramesh_pandey_home.jpg",
  description:
    "Founder and President of Swastik Srijan Foundation Samiti, established in December 2013 in Rewa, Madhya Pradesh.",
};

const profileNav = [
  { id: "journey", label: "Journey" },
  { id: "outlook", label: "Outlook" },
  { id: "mission", label: "Mission" },
  { id: "leadership-philosophy", label: "Philosophy" },
  { id: "institutional-leadership", label: "Leadership" },
  { id: "vision", label: "Vision" },
  { id: "personal-belief", label: "Belief" },
];

const facts = [
  { icon: FaShieldAlt, label: "Role", value: "Founder & President" },
  { icon: FaMapMarkerAlt, label: "Born", value: "Dadar, Rewa, Madhya Pradesh" },
  { icon: FaCalendarAlt, label: "Founded SSF", value: "December 2013" },
];

export default function FounderProfileSection() {
  useEffect(() => {
    if (window.location.hash !== "#founder-profile") return;
    const target = document.getElementById("founder-profile");
    if (!target) return;
    const timer = window.setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <section
      id="founder-profile"
      aria-labelledby="founder-profile-heading"
      className="relative scroll-mt-28 border-y border-[#E7EBEF] bg-[#FAF9F5] px-5 py-14 sm:px-8 md:py-20 lg:px-12"
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />

      <div className="relative mx-auto max-w-6xl">
        <div className="grid gap-8 rounded-[1.75rem] border border-white bg-white p-5 shadow-[0_24px_65px_-45px_rgba(18,52,90,0.45)] sm:p-7 md:grid-cols-[220px_minmax(0,1fr)] md:items-start md:gap-10">
          <OptimizedImage
            src="/Teams_Images/ramesh_pandey_home.jpg?v=1"
            alt="Mr. Ramesh Pandey, Founder and President of Swastik Srijan Foundation Samiti"
            className="mx-auto block aspect-[4/4.4] w-full max-w-[260px] rounded-[1.2rem] object-cover object-center md:mx-0"
          />

          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#D94C13]">Founder Profile</p>
            <h2
              id="founder-profile-heading"
              className="mt-3 font-serif text-3xl font-bold leading-tight tracking-tight text-[#12345A] sm:text-4xl"
            >
              Mr. Ramesh Pandey
            </h2>
            <p className="mt-1.5 font-hindi text-[15px] font-semibold text-[#176447]">संस्थापक परिचय</p>
            <p className="mt-4 text-[15px] font-bold text-[#12345A]">Founder &amp; President</p>
            <p className="text-[15px] text-[#53616C]">Swastik Srijan Foundation Samiti (SSF)</p>
            <p className="mt-2.5 text-[14px] text-[#64727D]">
              Born in Dadar Village, Rewa District, Madhya Pradesh, India.
            </p>

            <dl className="mt-6 grid gap-2.5 sm:grid-cols-3">
              {facts.map((fact) => {
                const Icon = fact.icon;
                return (
                  <div key={fact.label} className="rounded-xl border border-[#EDF0F2] bg-[#FAFBFC] px-3.5 py-3">
                    <dt className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#7A8791]">
                      <Icon className="text-[#176447]" aria-hidden="true" /> {fact.label}
                    </dt>
                    <dd className="mt-1 text-[13px] font-semibold leading-5 text-[#12345A]">{fact.value}</dd>
                  </div>
                );
              })}
            </dl>

            <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#176447]">
              Service · Dignity · Integrity · Collective Progress
            </p>
          </div>
        </div>

        <nav aria-label="Founder profile sections" className="mt-6 flex flex-wrap gap-2">
          {profileNav.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="rounded-full border border-[#E1E6EA] bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#53616C] transition hover:border-[#176447] hover:text-[#176447] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176447]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <article className="mt-8 max-w-3xl">
          {chapters.map((chapter, index) => (
            <div
              key={chapter.id}
              id={chapter.id}
              className={`scroll-mt-28 ${index === 0 ? "" : "mt-8 border-t border-[#E7EBEF] pt-8"}`}
            >
              <h3 className="font-serif text-xl font-bold leading-snug text-[#12345A] sm:text-2xl">{chapter.heading}</h3>
              <div className="mt-3.5 space-y-4 text-[15px] leading-8 text-[#53616C] sm:text-base">
                {chapter.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 40)}>{paragraph}</p>
                ))}
              </div>
            </div>
          ))}

          <div id="leadership-philosophy" className="mt-8 scroll-mt-28 border-t border-[#E7EBEF] pt-8">
            <h3 className="font-serif text-xl font-bold leading-snug text-[#12345A] sm:text-2xl">Leadership Philosophy</h3>
            <p className="mt-3.5 text-[15px] leading-8 text-[#53616C] sm:text-base">
              His approach to life and institutional leadership is guided by:
            </p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {philosophy.map((item) => (
                <li key={item.title} className="rounded-2xl border border-[#E7EBEF] bg-white p-4">
                  <p className="text-[14px] font-bold text-[#12345A]">{item.title}</p>
                  <p className="mt-1.5 text-[13.5px] leading-6 text-[#53616C]">{item.detail}</p>
                </li>
              ))}
            </ul>
          </div>

          <div id="institutional-leadership" className="mt-8 scroll-mt-28 border-t border-[#E7EBEF] pt-8">
            <h3 className="font-serif text-xl font-bold leading-snug text-[#12345A] sm:text-2xl">
              Institutional Leadership and Responsibilities
            </h3>
            <div className="mt-3.5 space-y-4 text-[15px] leading-8 text-[#53616C] sm:text-base">
              <p>As Founder and President, Mr. Pandey provides leadership and direction to Swastik Srijan Foundation.</p>
              <p>
                His institutional focus includes education, digital learning, rural development, youth skill development, women and child welfare, sustainable livelihoods, agriculture, environmental protection and social awareness.
              </p>
              <p>
                The Foundation's activities are guided by its institutional objectives, available resources, community needs and opportunities for meaningful collaboration.
              </p>
            </div>
          </div>

          <div id="vision" className="mt-8 scroll-mt-28 border-t border-[#E7EBEF] pt-8">
            <h3 className="font-serif text-xl font-bold leading-snug text-[#12345A] sm:text-2xl">Vision for the Future</h3>
            <div className="mt-3.5 space-y-4 text-[15px] leading-8 text-[#53616C] sm:text-base">
              <p>
                His vision is to contribute towards an inclusive and self-reliant society where people have access to opportunities, knowledge, dignity and the ability to participate in their own development.
              </p>
              <p>
                He believes that lasting progress requires awareness, mutual respect, responsible participation and consistent collective effort.
              </p>
            </div>
          </div>

          <div id="personal-belief" className="mt-8 scroll-mt-28 border-t border-[#E7EBEF] pt-8">
            <h3 className="font-serif text-xl font-bold leading-snug text-[#12345A] sm:text-2xl">A Personal Belief</h3>
            <div className="mt-3.5 space-y-4 text-[15px] leading-8 text-[#53616C] sm:text-base">
              <p>
                Life is temporary, and positions, possessions and recognition do not remain forever. What matters is how we live, how we treat others and what positive contribution we make during our lifetime.
              </p>
              <p>
                For Mr. Pandey, respecting others, remaining true to one's principles and making sincere efforts for the common good are values worth preserving.
              </p>
            </div>
            <blockquote className="mt-5 rounded-2xl border-l-[3px] border-[#D5B66A] bg-white px-5 py-5 font-serif text-lg leading-relaxed text-[#12345A] shadow-sm sm:text-xl">
              “The true value of life lies not merely in what we achieve for ourselves, but also in the goodness we contribute to the lives of others.”
            </blockquote>
          </div>

          <div className="mt-8 rounded-2xl border border-[#E7EBEF] bg-white px-5 py-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#176447]">
              Service · Dignity · Integrity · Collective Progress
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link
                to="/"
                hash="voice-of-thought"
                className="inline-flex items-center gap-2 text-[13px] font-bold text-[#12345A] transition hover:text-[#176447]"
              >
                <FaYoutube className="text-[15px] text-[#E6530E]" aria-hidden="true" /> Watch his reflections
                <FaArrowRight className="text-[11px]" aria-hidden="true" />
              </Link>
              <Link
                to="/"
                hash="leadership"
                className="inline-flex items-center gap-2 text-[13px] font-bold text-[#53616C] transition hover:text-[#176447]"
              >
                Leadership overview on the homepage
                <FaArrowRight className="text-[11px]" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
