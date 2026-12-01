import { FaMapMarkedAlt, FaCheckCircle } from "react-icons/fa";
import { STATES, UNION_TERRITORIES, OBJECTIVES } from "../data/serviceArea";

export default function ServiceArea({ title = "Work area: All India", hindi = "कार्य क्षेत्र: सम्पूर्ण भारत" }) {
  return (
    <section className="border-y border-zinc-200 bg-[#EAF0F6] py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#176447]/25 bg-white px-4 py-2 text-[10px] font-black uppercase tracking-[.18em] text-[#176447]">
          <FaMapMarkedAlt /> Pan India
        </div>
        <h2 className="mt-5 font-serif text-3xl font-bold lg:text-4xl">{title}</h2>
        <p className="font-hindi mt-2 font-bold text-[#176447]">{hindi}</p>
        <div className="mt-5 space-y-4 text-base leading-8 text-zinc-600">
          <p>
            The Foundation is registered at Rewa in Madhya Pradesh, and its memorandum covers the whole
            country. Our work area is therefore All India — all 28 states and 8 Union Territories, and every
            district inside them. A new state or district does not need a new registration; it needs a project
            and the funding to run it.
          </p>
          <p>
            In practice this means we work where a partner, a volunteer group or a funded project exists, and we
            say so plainly instead of claiming an office in every state.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5">
            <h3 className="text-sm font-black uppercase tracking-widest text-zinc-500">28 States</h3>
            <p className="mt-3 text-sm leading-7 text-zinc-700">{STATES.join(" · ")}</p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5">
            <h3 className="text-sm font-black uppercase tracking-widest text-zinc-500">8 Union Territories</h3>
            <p className="mt-3 text-sm leading-7 text-zinc-700">{UNION_TERRITORIES.join(" · ")}</p>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-zinc-200 bg-white p-5">
          <h3 className="text-sm font-black uppercase tracking-widest text-zinc-500">Objectives we are registered for</h3>
          <ul className="mt-3 grid gap-2 text-sm text-zinc-700 sm:grid-cols-2">
            {OBJECTIVES.map((objective) => (
              <li key={objective} className="flex items-start gap-2">
                <FaCheckCircle className="mt-1 shrink-0 text-[#176447]" /> {objective}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-7 text-zinc-600">
            These objectives are part of the Foundation memorandum and apply across India. For any state or
            district, what is needed is a project plan and funding — the registration already covers the work.
          </p>
          <div className="mt-5 flex flex-wrap gap-3 text-sm font-bold">
            <a href="/Objectives" className="rounded-xl border border-[#12345A]/20 px-5 py-3 transition-colors hover:border-[#176447] hover:text-[#176447]">Full objectives</a>
            <a href="/MemorandumAndRules" className="rounded-xl border border-[#12345A]/20 px-5 py-3 transition-colors hover:border-[#176447] hover:text-[#176447]">Memorandum and rules</a>
            <a href="/CSRPartnership" className="rounded-xl bg-[#12345A] px-5 py-3 text-white transition-colors hover:bg-[#176447]">Fund a project in your state</a>
          </div>
        </div>
      </div>
    </section>
  );
}
