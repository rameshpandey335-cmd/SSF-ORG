import { Link } from "@tanstack/react-router";
import {
  FaBook,
  FaStethoscope,
  FaUsers,
  FaSeedling,
  FaHandsHelping,
  FaBuilding,
  FaCalendarAlt,
  FaChartLine,
  FaFileAlt,
  FaArrowRight,
} from "react-icons/fa";
import { motion } from "framer-motion";
import PageHero from "../components/PageHero";

export default function Campaign() {
  const focusAreas = [
    {
      id: "education",
      title: "Education & Learning | शिक्षा",
      icon: <FaBook />,
      image: "/images/rural-education.jpg",
      description:
        "Supporting access to learning, educational awareness and opportunities for children and young people. Specific activities and locations are taken up according to available resources and verified needs.",
      accent: "text-[#F7A814]",
    },
    {
      id: "health",
      title: "Health & Awareness | स्वास्थ्य",
      icon: <FaStethoscope />,
      image: "/images/health-program-masks.jpg",
      description:
        "Community-level health awareness and information activities that encourage informed choices, prevention and access to appropriate support.",
      accent: "text-[#176447]",
    },
    {
      id: "community",
      title: "Social Welfare | समाज कल्याण",
      icon: <FaUsers />,
      image: "/images/real/cloth-distribution.jpg",
      description:
        "Community support and direct assistance initiatives, including relief and essential-item support, based on identified needs and available resources.",
      accent: "text-[#176447]",
    },
    {
      id: "environment",
      title: "Environment | पर्यावरण",
      icon: <FaSeedling />,
      image: "/images/tree-planting-1.jpg",
      description:
        "Promoting environmental awareness, responsible community participation and local efforts that contribute to a cleaner and greener future.",
      accent: "text-[#176447]",
    },
    {
      id: "community-development",
      title: "Community Development | सामुदायिक विकास",
      icon: <FaHandsHelping />,
      image: "/images/real/children-gathering.jpg",
      description:
        "Working with communities to understand local priorities and encourage participation, awareness, dignity and access to opportunities.",
      accent: "text-[#12345A]",
    },
    {
      id: "direct-assistance",
      title: "Direct Assistance | प्रत्यक्ष सहायता",
      icon: <FaUsers />,
      image: "/images/real/direct-aid-mask.jpg",
      description:
        "Responding to identified needs through responsible, need-based assistance. The nature and scale of support depend on resources and field assessment.",
      accent: "text-[#F7A814]",
    },
  ];

  const proposalItems = [
    "Organisation profile and introduction",
    "Registration and applicable legal documents",
    "Evidence of previous activities and work",
    "Project need, problem statement and proposed solution",
    "Target beneficiaries and selection approach",
    "Activity calendar and implementation plan",
    "Item-wise project budget",
    "Measurable outputs and outcomes",
    "Monitoring and evaluation approach",
    "Financial reporting and utilisation certificate/report format",
  ];

  return (
    <section className="bg-white font-inria min-h-screen">
      <PageHero
        image="/images/children-unity-park.jpg"
        title="Campaigns & Community Initiatives"
        subtitle="Working with communities through education, awareness, social welfare and sustainable development."
        hindiSubtitle="शिक्षा, जागरूकता, समाज कल्याण और सतत विकास के माध्यम से समुदायों के साथ कार्य।"
      />

      {/* Focus areas */}
      <div className="max-w-7xl mx-auto px-6 py-20 lg:py-28">
        <div className="max-w-3xl mx-auto text-center mb-14">
          <p className="text-[#176447] font-bold tracking-widest uppercase text-sm mb-3">
            Our areas of work
          </p>
          <h2 className="text-3xl lg:text-5xl font-serif font-bold text-[#12345A] mb-5">
            Community-led work, grounded in real needs
          </h2>
          <p className="text-[#40515E] leading-relaxed">
            Swastik Srijan Foundation Samiti works across interconnected areas
            of social development. Activities are planned according to local
            needs, available resources and the organisation's implementation
            capacity. We do not publish unverified beneficiary or impact
            figures.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {focusAreas.map((area, idx) => (
            <motion.article
              key={area.id}
              id={area.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.07 }}
              viewport={{ once: true }}
              className="bg-white rounded-3xl overflow-hidden shadow-[0_15px_45px_-18px_rgba(18,52,90,0.22)] border border-[#EAF0F6] flex flex-col"
            >
              <div className="h-56 overflow-hidden relative">
                <img
                  src={area.image}
                  alt={area.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#12345A]/65 to-transparent" />
                <div className="absolute bottom-5 left-5 p-4 bg-white/95 rounded-2xl shadow-lg">
                  <span className={`text-2xl ${area.accent}`}>{area.icon}</span>
                </div>
              </div>
              <div className="p-8 flex flex-col flex-grow">
                <h3 className="text-xl font-serif font-bold text-[#12345A] mb-4">
                  {area.title}
                </h3>
                <p className="text-[#40515E] text-sm leading-relaxed">
                  {area.description}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Proposed education pilot */}
      <section className="bg-[#F4F7FA] py-20 px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-center">
          <div>
            <p className="text-[#176447] font-bold tracking-widest uppercase text-sm mb-3">
              Proposed initiative · Planning stage
            </p>
            <h2 className="text-3xl lg:text-4xl font-serif font-bold text-[#12345A] mb-5">
              Education for Every Child — Learning Without Barriers
            </h2>
            <p className="text-[#40515E] leading-relaxed mb-5">
              A proposed education pilot in Rewa, Madhya Pradesh, focused on
              reducing learning barriers for children through learning
              materials, teaching support, suitable digital learning resources
              and learning assessment.
            </p>
            <div className="flex flex-wrap gap-3 mb-6">
              <span className="inline-flex items-center gap-2 rounded-full bg-white border border-[#DCE5EC] px-4 py-2 text-sm text-[#12345A]">
                <FaCalendarAlt /> Proposed duration: 3 months
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-white border border-[#DCE5EC] px-4 py-2 text-sm text-[#12345A]">
                <FaUsers /> Proposed pilot: 25–50 students
              </span>
            </div>
            <p className="text-sm text-[#52616D] leading-relaxed">
              This is a proposal, not a claim of an active or funded project.
              The detailed budget, implementation arrangements and
              contribution/payment mechanism must be verified before the pilot
              is launched or project-specific contributions are invited.
            </p>
          </div>
          <div className="bg-white rounded-3xl p-8 lg:p-10 shadow-sm border border-[#E1E9EF]">
            <h3 className="text-xl font-bold text-[#12345A] mb-6">
              Proposed pilot components
            </h3>
            <ul className="space-y-4 text-[#40515E] text-sm">
              {[
                "Learning materials and essential educational resources",
                "Teaching and learning support",
                "Appropriate digital learning resources",
                "Student learning review and assessment",
                "Project coordination and implementation monitoring",
              ].map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="text-[#176447] mt-0.5">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Three distinct engagement routes */}
      <div className="max-w-7xl mx-auto px-6 py-20 lg:py-28">
        <div className="max-w-3xl mx-auto text-center mb-14">
          <p className="text-[#176447] font-bold tracking-widest uppercase text-sm mb-3">
            Work with us
          </p>
          <h2 className="text-3xl lg:text-5xl font-serif font-bold text-[#12345A] mb-5">
            Three ways to engage with SSF
          </h2>
          <p className="text-[#40515E] leading-relaxed">
            Public support, recurring giving and institutional partnership are
            separate engagement routes. Each is handled with its own
            communication and documentation.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          <article className="rounded-3xl border border-[#E1E9EF] p-8 flex flex-col">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF4DF] text-[#B87500] flex items-center justify-center text-xl mb-6">
              <FaHandsHelping />
            </div>
            <h3 className="text-xl font-bold text-[#12345A] mb-3">
              Public Support
            </h3>
            <p className="text-sm text-[#52616D] leading-relaxed flex-grow mb-7">
              Individuals who wish to support the Foundation's social work can
              view the available public-support information and contact the
              team for details.
            </p>
            <Link
              to="/DonateAndSupport"
              className="inline-flex items-center gap-2 text-[#176447] font-bold hover:gap-3 transition-all"
            >
              View Support Information <FaArrowRight />
            </Link>
          </article>

          <article className="rounded-3xl border border-[#E1E9EF] p-8 flex flex-col">
            <div className="w-12 h-12 rounded-2xl bg-[#EAF0F6] text-[#12345A] flex items-center justify-center text-xl mb-6">
              <FaCalendarAlt />
            </div>
            <h3 className="text-xl font-bold text-[#12345A] mb-3">
              Monthly Giving Circle
            </h3>
            <p className="text-sm text-[#52616D] leading-relaxed flex-grow mb-7">
              People interested in sustained, monthly support can contact SSF
              to discuss the proposed giving arrangement, available
              contribution process and applicable details.
            </p>
            <Link
              to="/Contact"
              className="inline-flex items-center gap-2 text-[#176447] font-bold hover:gap-3 transition-all"
            >
              Discuss Monthly Support <FaArrowRight />
            </Link>
          </article>

          <article className="rounded-3xl border border-[#E1E9EF] p-8 flex flex-col">
            <div className="w-12 h-12 rounded-2xl bg-[#E7F2EC] text-[#176447] flex items-center justify-center text-xl mb-6">
              <FaBuilding />
            </div>
            <h3 className="text-xl font-bold text-[#12345A] mb-3">
              CSR & Institutional Partnerships
            </h3>
            <p className="text-sm text-[#52616D] leading-relaxed flex-grow mb-7">
              Companies, institutions and other organisations may contact us
              for an introduction and an initial partnership discussion.
              Project proposals and funding requests are subject to applicable
              legal and eligibility checks.
            </p>
            <Link
              to="/Contact"
              className="inline-flex items-center gap-2 text-[#176447] font-bold hover:gap-3 transition-all"
            >
              Start an Institutional Discussion <FaArrowRight />
            </Link>
          </article>
        </div>
      </div>

      {/* CSR documentation approach */}
      <section className="bg-[#12345A] text-white py-20 px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[0.9fr_1.1fr] gap-12">
          <div>
            <p className="text-[#F7C66B] font-bold tracking-widest uppercase text-sm mb-3">
              Institutional engagement
            </p>
            <h2 className="text-3xl lg:text-4xl font-serif font-bold mb-5">
              A structured and transparent proposal process
            </h2>
            <p className="text-[#EAF0F6] leading-relaxed mb-6">
              For institutional discussions, SSF aims to present a
              project-specific dossier so that the organisation, proposed
              activities, costs and expected results can be reviewed clearly.
            </p>
            <p className="text-sm text-[#D6E0E9] leading-relaxed">
              CSR implementing-agency eligibility is subject to the applicable
              law and the company's due diligence. CSR-1 registration alone
              does not establish eligibility. Relevant registrations and
              approvals, experience in similar activities and other applicable
              conditions must be checked before making any CSR funding
              proposal. Until then, our communication is limited to
              institutional introduction and partnership discussion.
            </p>
          </div>
          <div className="bg-white text-[#12345A] rounded-3xl p-8 lg:p-10">
            <div className="flex items-center gap-3 mb-6">
              <FaFileAlt className="text-[#176447] text-2xl" />
              <h3 className="text-xl font-bold">
                Proposed project dossier
              </h3>
            </div>
            <ol className="grid sm:grid-cols-2 gap-x-8 gap-y-4 text-sm text-[#40515E]">
              {proposalItems.map((item, index) => (
                <li key={item} className="flex gap-3">
                  <span className="font-bold text-[#176447] tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Accountability */}
      <section className="py-16 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <FaChartLine className="text-3xl text-[#176447] mx-auto mb-4" />
          <h2 className="text-2xl lg:text-3xl font-serif font-bold text-[#12345A] mb-4">
            Responsible planning. Clear reporting.
          </h2>
          <p className="text-[#52616D] leading-relaxed max-w-3xl mx-auto">
            Project activities, budgets and results should be communicated
            against verifiable records. Where a project is proposed, it will be
            identified as proposed; where implementation is completed, updates
            should be supported by activity and financial records.
          </p>
        </div>
      </section>
    </section>
  );
}
