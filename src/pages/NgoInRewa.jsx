import { useEffect } from "react";
import { motion } from "framer-motion";
import {
  FaMapMarkerAlt, FaPhoneAlt, FaEnvelope, FaCheckCircle, FaHandsHelping,
  FaGraduationCap, FaHeartbeat, FaFemale, FaTools, FaLeaf, FaTractor,
  FaArrowRight, FaShieldAlt, FaUsers,
} from "react-icons/fa";
import { CONTACT_INFO } from "../config/contact";
import { SEO_FAQS } from "../data/seoFaqs";
import FaqList from "../components/FaqList";
import ServiceArea from "../components/ServiceArea";

const workAreas = [
  { icon: <FaGraduationCap />, title: "Education support", text: "Learning support, school readiness, career guidance and digital literacy for students who need it most." },
  { icon: <FaHeartbeat />, title: "Health awareness", text: "Preventive health, nutrition, hygiene and counselling camps with local practitioners and volunteers." },
  { icon: <FaFemale />, title: "Women empowerment", text: "Self-help group support, tailoring and enterprise training, legal awareness and confidence building." },
  { icon: <FaTools />, title: "Skill and livelihood", text: "Short vocational courses and job-readiness sessions so a family can earn from a new skill." },
  { icon: <FaLeaf />, title: "Environment", text: "Tree plantation, waste awareness and water conservation drives with schools and village committees." },
  { icon: <FaTractor />, title: "Rural development", text: "Farmer information, government scheme guidance and village-level community meetings." },
];

const ways = [
  { title: "Volunteer in Rewa", text: "Give a few hours a week to awareness drives, teaching or documentation.", to: "/Volunteer" },
  { title: "Intern with us", text: "Students can work on field surveys, content, design and programme support.", to: "/Internship" },
  { title: "Become a member", text: "Join the Foundation and take part in its governing and community work.", to: "/Members" },
  { title: "Partner through CSR", text: "Companies can fund a defined project with reporting and documentation.", to: "/CSRPartnership" },
];

export default function NgoInRewa() {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="w-full overflow-hidden bg-white font-inria text-[#12345A]">
      <section className="relative flex items-center overflow-hidden bg-[#12345A] py-16 text-white lg:py-24">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)", backgroundSize: "44px 44px" }} />
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#176447]/25 blur-3xl" />
        <div className="container relative z-10 mx-auto max-w-6xl px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5 }}>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#176447]/35 bg-[#176447]/15 px-4 py-2 text-[10px] font-black uppercase tracking-[.18em] text-orange-200">
              <FaMapMarkerAlt /> Registered NGO · Rewa, Madhya Pradesh
            </div>
            <h1 className="mt-6 max-w-3xl font-serif text-4xl font-bold leading-tight lg:text-6xl">
              NGO in Rewa, Madhya Pradesh
            </h1>
            <p className="font-hindi mt-4 max-w-2xl text-lg text-orange-200">
              रीवा, मध्य प्रदेश में पंजीकृत गैर-सरकारी संस्था — शिक्षा, स्वास्थ्य, महिला सशक्तिकरण और ग्रामीण विकास।
            </p>
            <p className="mt-5 max-w-2xl leading-relaxed text-slate-200">
              Swastik Srijan Foundation Samiti has worked from Rewa since 2013 on education, health awareness,
              women empowerment, skills, environment and rural development. The registered office is in Rewa and
              the memorandum covers the whole country, so our work area is All India — all 28 states and 8 Union
              Territories, not only Madhya Pradesh.
            </p>
            <div className="mt-8 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/[.07] px-4 py-3 backdrop-blur-md"><span className="block text-2xl font-black">2013</span><span className="text-xs text-slate-300">Registered since</span></div>
              <div className="rounded-2xl border border-white/10 bg-white/[.07] px-4 py-3 backdrop-blur-md"><span className="block text-sm font-black leading-tight">05/22/03/11448/13</span><span className="text-xs text-slate-300">Society registration</span></div>
              <div className="rounded-2xl border border-white/10 bg-white/[.07] px-4 py-3 backdrop-blur-md"><span className="block text-2xl font-black">Rewa</span><span className="text-xs text-slate-300">Registered office</span></div>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="/Contact" className="inline-flex items-center gap-2 rounded-xl bg-[#176447] px-6 py-3 font-bold text-white transition-colors hover:bg-[#12563d]">Talk to us <FaArrowRight className="text-xs" /></a>
              <a href="/Donate-NGO-Madhya-Pradesh" className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3 font-bold text-white transition-colors hover:bg-white/10">Donate</a>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16 lg:py-20">
        <h2 className="font-serif text-3xl font-bold lg:text-4xl">Who we are</h2>
        <div className="mt-5 space-y-4 text-base leading-8 text-zinc-600">
          <p>
            Swastik Srijan Foundation Samiti is a non-profit society registered in 2013 under the Madhya Pradesh
            Societies Registration Act, 1973. Our registered office is at Ward No. 1, Dadar Rahaj, Huzur,
            District Rewa, Madhya Pradesh 486446, and our work is planned and reviewed by a governing body.
          </p>
          <p>
            We are a small, locally rooted organisation. That means decisions are taken close to the community,
            money is accounted for, and every programme is documented. If you are looking for an NGO in Rewa to
            volunteer with, to route a CSR project through, or to verify before you contribute, the records on
            this website are here for exactly that purpose.
          </p>
          <p>
            The Rewa office is where the work started, not where it stops. Our objectives and registration apply
            across India, so a company, donor or volunteer group in any state can start a project with us — the
            only thing a new district needs is a plan and the funding to run it.
          </p>
        </div>
        <div className="mt-8 flex flex-wrap gap-3 text-sm font-bold">
          <a href="/About" className="rounded-xl border border-zinc-200 px-5 py-3 transition-colors hover:border-[#176447] hover:text-[#176447]">About the Foundation</a>
          <a href="/Journey" className="rounded-xl border border-zinc-200 px-5 py-3 transition-colors hover:border-[#176447] hover:text-[#176447]">Journey since 2013</a>
          <a href="/Team" className="rounded-xl border border-zinc-200 px-5 py-3 transition-colors hover:border-[#176447] hover:text-[#176447]">Team and volunteers</a>
        </div>
      </section>

      <section className="border-y border-zinc-200 bg-[#EAF0F6] py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-serif text-3xl font-bold lg:text-4xl">What we work on</h2>
          <p className="mt-3 max-w-2xl text-zinc-600">Six areas, one purpose: a family that can stand on its own feet.</p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {workAreas.map((area) => (
              <div key={area.title} className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-[#176447]/40 hover:shadow-lg">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#12345A]/10 bg-[#12345A]/5 text-xl text-[#176447]">{area.icon}</div>
                <h3 className="mt-5 text-lg font-bold">{area.title}</h3>
                <p className="mt-2 text-sm leading-7 text-zinc-600">{area.text}</p>
              </div>
            ))}
          </div>
          <a href="/OurInitiatives" className="mt-8 inline-flex items-center gap-2 font-bold text-[#176447]">See every initiative <FaArrowRight className="text-xs" /></a>
        </div>
      </section>

      <ServiceArea />

      <section className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
        <h2 className="font-serif text-3xl font-bold lg:text-4xl">Work with us in Rewa</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {ways.map((way) => (
            <a key={way.title} href={way.to} className="group rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-[#176447]/40 hover:shadow-lg">
              <h3 className="flex items-center justify-between text-lg font-bold">{way.title} <FaArrowRight className="text-xs text-[#176447] transition-transform group-hover:translate-x-1" /></h3>
              <p className="mt-2 text-sm leading-7 text-zinc-600">{way.text}</p>
            </a>
          ))}
        </div>
      </section>

      <section className="border-y border-[#E9D6B8] bg-[#FFF9EF] py-16">
        <div className="mx-auto max-w-4xl px-6">
          <div className="flex items-start gap-3">
            <FaShieldAlt className="mt-1 shrink-0 text-xl text-[#9A5B10]" />
            <div>
              <h2 className="text-2xl font-bold">Check us before you give</h2>
              <p className="mt-3 text-sm leading-7 text-zinc-700">
                A registered number is the first thing to ask any NGO for. Ours is 05/22/03/11448/13 under the
                Madhya Pradesh Societies Registration Act, 1973. Our CSR-1, 12AB and NGO Darpan records, audited
                accounts and year-wise annual reports are published openly on the Transparency page.
              </p>
              <div className="mt-5 flex flex-wrap gap-3 text-sm font-bold">
                <a href="/Transparency" className="inline-flex items-center gap-2 rounded-xl bg-[#12345A] px-5 py-3 text-white transition-colors hover:bg-[#176447]"><FaCheckCircle /> Transparency and records</a>
                <a href="/RegistrationDetails" className="inline-flex items-center gap-2 rounded-xl border border-[#12345A]/20 px-5 py-3 transition-colors hover:border-[#176447] hover:text-[#176447]">Registration details</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-20">
        <div className="px-6">
          <FaqList items={SEO_FAQS["/NGO-in-Rewa"]} />
        </div>
      </section>

      <section className="bg-[#12345A] py-16 text-white">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <FaUsers className="mx-auto mb-5 text-3xl text-[#176447]" />
          <h2 className="font-serif text-3xl font-bold">Visit us in Rewa, or call first</h2>
          <p className="mt-4 leading-relaxed text-slate-300">
            Ward No. 1, Dadar Rahaj, Huzur, District Rewa, Madhya Pradesh 486446. Please call or email before
            visiting so someone is available to meet you.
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
