import { useEffect } from "react";
import { motion } from "framer-motion";
import {
  FaMapMarkerAlt, FaCheckCircle, FaArrowRight, FaShieldAlt, FaUsers,
  FaPhoneAlt, FaEnvelope, FaHandsHelping,
} from "react-icons/fa";
import { CONTACT_INFO } from "../config/contact";
import { SEO_FAQS } from "../data/seoFaqs";
import FaqList from "../components/FaqList";

const division = [
  { district: "Rewa", note: "Registered office. Programmes, volunteer meetings and document verification happen here." },
  { district: "Satna", note: "Education support and skill training with local volunteer groups." },
  { district: "Sidhi", note: "Health awareness and rural development work with village committees." },
  { district: "Singrauli", note: "Youth skilling and digital literacy sessions." },
  { district: "Maihar", note: "Women and child development activities." },
  { district: "Mauganj", note: "Environment, plantation and awareness drives." },
];

const steps = [
  { title: "Tell us the district and the issue", text: "One line is enough: district, the problem, and who locally will help." },
  { title: "We prepare a plan and budget", text: "Activities, timeline, people responsible and the money needed, written down." },
  { title: "Funding or a partner closes it", text: "A donor, a company CSR budget or a partner organisation funds it, and reporting starts." },
];

export default function NgoInMadhyaPradesh() {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="w-full overflow-hidden bg-white font-inria text-[#12345A]">
      <section className="relative overflow-hidden bg-[#12345A] py-16 text-white lg:py-24">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)", backgroundSize: "44px 44px" }} />
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#176447]/25 blur-3xl" />
        <div className="container relative z-10 mx-auto max-w-6xl px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5 }}>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#176447]/35 bg-[#176447]/15 px-4 py-2 text-[10px] font-black uppercase tracking-[.18em] text-orange-200">
              <FaMapMarkerAlt /> Home state · Madhya Pradesh
            </div>
            <h1 className="mt-6 max-w-3xl font-serif text-4xl font-bold leading-tight lg:text-6xl">
              NGO in Madhya Pradesh
            </h1>
            <p className="font-hindi mt-4 max-w-2xl text-lg text-orange-200">
              मध्य प्रदेश में पंजीकृत संस्था — रीवा से काम, पूरे प्रदेश और देश के लिए उद्देश्य।
            </p>
            <p className="mt-5 max-w-2xl leading-relaxed text-slate-200">
              Swastik Srijan Foundation Samiti is registered in Madhya Pradesh under the Societies Registration
              Act, 1973 (No. 05/22/03/11448/13). The office is in Rewa, the work covers the Rewa division first,
              and the memorandum allows a project in any district of the state or the country.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="/Contact" className="inline-flex items-center gap-2 rounded-xl bg-[#176447] px-6 py-3 font-bold text-white transition-colors hover:bg-[#12563d]">Start a project <FaArrowRight className="text-xs" /></a>
              <a href="/NGO-in-Rewa" className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3 font-bold text-white transition-colors hover:bg-white/10">NGO in Rewa</a>
              <a href="/Transparency" className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3 font-bold text-white transition-colors hover:bg-white/10">Records</a>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
        <h2 className="font-serif text-3xl font-bold lg:text-4xl">Rewa division first</h2>
        <p className="mt-3 max-w-2xl text-zinc-600">
          A programme only works when someone can reach the village. That is why the division around Rewa comes
          first, and every other district follows the same route: a local partner, a plan, and funding.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {division.map((item) => (
            <div key={item.district} className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h3 className="flex items-center gap-2 text-lg font-bold"><FaMapMarkerAlt className="text-[#176447]" /> {item.district}</h3>
              <p className="mt-2 text-sm leading-7 text-zinc-600">{item.note}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm leading-7 text-zinc-500">
          Any other district of Madhya Pradesh can be added the same way — the registration already covers the
          state, so a new district needs a plan and funding, not a new society.
        </p>
      </section>

      <section className="border-y border-zinc-200 bg-[#EAF0F6] py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-serif text-3xl font-bold lg:text-4xl">How a district project starts</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step.title} className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
                <span className="text-xs font-black uppercase tracking-widest text-zinc-400">Step {index + 1}</span>
                <h3 className="mt-3 text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-7 text-zinc-600">{step.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3 text-sm font-bold">
            <a href="/OurInitiatives" className="rounded-xl border border-[#12345A]/20 bg-white px-5 py-3 transition-colors hover:border-[#176447] hover:text-[#176447]">Programme areas</a>
            <a href="/Objectives" className="rounded-xl border border-[#12345A]/20 bg-white px-5 py-3 transition-colors hover:border-[#176447] hover:text-[#176447]">Objectives</a>
            <a href="/CSRPartnership" className="rounded-xl bg-[#12345A] px-5 py-3 text-white transition-colors hover:bg-[#176447]">Fund a district project</a>
          </div>
        </div>
      </section>

      <section className="border-b border-[#E9D6B8] bg-[#FFF9EF] py-14">
        <div className="mx-auto max-w-4xl px-6">
          <div className="flex items-start gap-3">
            <FaShieldAlt className="mt-1 shrink-0 text-xl text-[#9A5B10]" />
            <div>
              <h2 className="text-2xl font-bold">Registered in Madhya Pradesh, verifiable by anyone</h2>
              <p className="mt-3 text-sm leading-7 text-zinc-700">
                Registration number 05/22/03/11448/13 under the Madhya Pradesh Societies Registration Act, 1973.
                12AB, CSR-1 and NGO Darpan registrations, audited accounts and year-wise annual reports are
                published on the Transparency page. If a document you need is missing, ask for it and it will be
                shared.
              </p>
              <a href="/Transparency" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#12345A] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#176447]"><FaCheckCircle /> Transparency and records</a>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-20">
        <div className="px-6">
          <FaqList items={SEO_FAQS["/NGO-in-Madhya-Pradesh"]} />
        </div>
      </section>

      <section className="bg-[#12345A] py-16 text-white">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <FaUsers className="mx-auto mb-5 text-3xl text-[#176447]" />
          <h2 className="font-serif text-3xl font-bold">Tell us your district</h2>
          <p className="mt-4 leading-relaxed text-slate-300">
            Write one line about the district and the problem you want solved. If a plan and a fund can be found,
            the work starts.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3 text-sm font-bold">
            <a href={`tel:${CONTACT_INFO.phones.primary.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 rounded-xl bg-[#176447] px-6 py-3 hover:bg-[#12563d]"><FaPhoneAlt /> {CONTACT_INFO.phones.primary}</a>
            <a href={`mailto:${CONTACT_INFO.primaryEmail}`} className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3 hover:bg-white/10"><FaEnvelope /> {CONTACT_INFO.primaryEmail}</a>
            <a href="/Contact" className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3 hover:bg-white/10"><FaHandsHelping /> Contact form</a>
          </div>
        </div>
      </section>
    </div>
  );
}
