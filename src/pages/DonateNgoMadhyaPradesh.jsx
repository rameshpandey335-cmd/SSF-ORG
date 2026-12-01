import { useEffect } from "react";
import { motion } from "framer-motion";
import {
  FaHandHoldingHeart, FaCheckCircle, FaShieldAlt, FaReceipt, FaUniversity,
  FaArrowRight, FaPhoneAlt, FaEnvelope, FaLock,
} from "react-icons/fa";
import { CONTACT_INFO } from "../config/contact";
import { SEO_FAQS } from "../data/seoFaqs";
import FaqList from "../components/FaqList";
import ServiceArea from "../components/ServiceArea";

const uses = [
  { title: "Education support", text: "Learning material, school readiness and career guidance for children from low-income families." },
  { title: "Health awareness", text: "Preventive health and nutrition sessions, and counselling support with local practitioners." },
  { title: "Skills and livelihood", text: "Short vocational training so a young person can earn from a trade instead of daily labour." },
  { title: "Women empowerment", text: "Self-help groups, tailoring and enterprise training, and legal awareness sessions." },
  { title: "Environment", text: "Tree plantation, water conservation and waste awareness drives with schools and villages." },
  { title: "Rural development", text: "Farmer information, scheme guidance and village-level community meetings." },
];

const steps = [
  { icon: <FaHandHoldingHeart />, title: "Choose an amount", text: "Any amount helps. Programme work is planned in small, verifiable steps, so even a modest contribution is used." },
  { icon: <FaLock />, title: "Pay securely", text: "Contribute through the Foundation payment link on the Donate page, or ask for bank transfer details." },
  { icon: <FaReceipt />, title: "Get a record", text: "Every contribution is recorded with name, amount and date. Ask for an acknowledgement any time." },
];

export default function DonateNgoMadhyaPradesh() {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="w-full overflow-hidden bg-white font-inria text-[#12345A]">
      <section className="relative overflow-hidden bg-[#12345A] py-16 text-white lg:py-24">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)", backgroundSize: "44px 44px" }} />
        <div className="absolute -left-24 -bottom-24 h-96 w-96 rounded-full bg-[#176447]/25 blur-3xl" />
        <div className="container relative z-10 mx-auto max-w-6xl px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5 }}>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#176447]/35 bg-[#176447]/15 px-4 py-2 text-[10px] font-black uppercase tracking-[.18em] text-orange-200">
              <FaShieldAlt /> Registered society · Rewa, Madhya Pradesh
            </div>
            <h1 className="mt-6 max-w-3xl font-serif text-4xl font-bold leading-tight lg:text-6xl">
              Donate to an NGO in Madhya Pradesh
            </h1>
            <p className="font-hindi mt-4 max-w-2xl text-lg text-orange-200">
              मध्य प्रदेश की पंजीकृत संस्था को सहयोग दें — शिक्षा, स्वास्थ्य, कौशल और महिला सशक्तिकरण के लिए।
            </p>
            <p className="mt-5 max-w-2xl leading-relaxed text-slate-200">
              Swastik Srijan Foundation Samiti is a society registered in 2013 (No. 05/22/03/11448/13) working from
              Rewa, Madhya Pradesh. The memorandum covers the whole country, so the work area is All India and a
              donor from any state can support a project. Money received is spent on programme work and accounted
              for in audited records that anyone can ask to see.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="/Donate" className="inline-flex items-center gap-2 rounded-xl bg-[#176447] px-6 py-3 font-bold text-white transition-colors hover:bg-[#12563d]">Donate now <FaArrowRight className="text-xs" /></a>
              <a href="/Transparency" className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3 font-bold text-white transition-colors hover:bg-white/10">See our records first</a>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
        <h2 className="font-serif text-3xl font-bold lg:text-4xl">Where the money goes</h2>
        <p className="mt-3 max-w-2xl text-zinc-600">Six programme areas, all delivered with local volunteers and documented.</p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {uses.map((use) => (
            <div key={use.title} className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h3 className="flex items-center gap-2 text-lg font-bold"><FaCheckCircle className="text-[#176447]" /> {use.title}</h3>
              <p className="mt-2 text-sm leading-7 text-zinc-600">{use.text}</p>
            </div>
          ))}
        </div>
      </section>

      <ServiceArea title="Give from anywhere in India" hindi="भारत के किसी भी राज्य से सहयोग करें" />

      <section className="border-y border-zinc-200 bg-[#EAF0F6] py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-serif text-3xl font-bold lg:text-4xl">How to give, in three steps</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step.title} className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#12345A]/10 bg-[#12345A]/5 text-xl text-[#176447]">{step.icon}</div>
                  <span className="text-xs font-black uppercase tracking-widest text-zinc-400">Step {index + 1}</span>
                </div>
                <h3 className="mt-5 text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-7 text-zinc-600">{step.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3 text-sm font-bold">
            <a href="/Donate" className="inline-flex items-center gap-2 rounded-xl bg-[#12345A] px-5 py-3 text-white transition-colors hover:bg-[#176447]"><FaHandHoldingHeart /> Donation page</a>
            <a href={`mailto:${CONTACT_INFO.primaryEmail}`} className="inline-flex items-center gap-2 rounded-xl border border-[#12345A]/20 bg-white px-5 py-3 transition-colors hover:border-[#176447] hover:text-[#176447]"><FaEnvelope /> Ask for bank details</a>
            <a href="/CSRPartnership" className="inline-flex items-center gap-2 rounded-xl border border-[#12345A]/20 bg-white px-5 py-3 transition-colors hover:border-[#176447] hover:text-[#176447]"><FaUniversity /> Company / CSR</a>
          </div>
        </div>
      </section>

      <section className="border-b border-[#E9D6B8] bg-[#FFF9EF] py-14">
        <div className="mx-auto max-w-4xl px-6">
          <div className="flex items-start gap-3">
            <FaShieldAlt className="mt-1 shrink-0 text-xl text-[#9A5B10]" />
            <div>
              <h2 className="text-2xl font-bold">Honest note on 80G</h2>
              <p className="mt-3 text-sm leading-7 text-zinc-700">
                The Foundation has submitted its 80G application, and final 80G approval is not claimed here.
                Please do not assume a tax deduction until the current official status is confirmed with us.
                12AB registration, CSR-1 registration and NGO Darpan registration are in place and listed on the
                Transparency page.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-20">
        <div className="px-6">
          <FaqList items={SEO_FAQS["/Donate-NGO-Madhya-Pradesh"]} title="Donation questions" hindi="दान से जुड़े सवाल" />
        </div>
      </section>

      <section className="bg-[#12345A] py-16 text-white">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <h2 className="font-serif text-3xl font-bold">Questions before you give?</h2>
          <p className="mt-4 leading-relaxed text-slate-300">Call or write to us. We would rather answer a question than take a contribution you are unsure about.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3 text-sm font-bold">
            <a href={`tel:${CONTACT_INFO.phones.primary.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 rounded-xl bg-[#176447] px-6 py-3 hover:bg-[#12563d]"><FaPhoneAlt /> {CONTACT_INFO.phones.primary}</a>
            <a href={`mailto:${CONTACT_INFO.primaryEmail}`} className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3 hover:bg-white/10"><FaEnvelope /> {CONTACT_INFO.primaryEmail}</a>
            <a href="/NGO-in-Rewa" className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3 hover:bg-white/10">NGO in Rewa</a>
          </div>
        </div>
      </section>
    </div>
  );
}
