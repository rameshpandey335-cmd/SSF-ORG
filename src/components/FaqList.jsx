import { FaQuestionCircle } from "react-icons/fa";

/**
 * Visible counterpart of the FAQPage structured data. Both read the same
 * source, so an answer can never be published in the schema but missing here.
 */
export default function FaqList({ items, title = "Frequently asked questions", hindi = "अक्सर पूछे जाने वाले प्रश्न" }) {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#176447]/25 bg-[#176447]/10 px-4 py-2 text-[10px] font-black uppercase tracking-[.18em] text-[#176447]">
          <FaQuestionCircle /> Questions
        </div>
        <h2 className="mt-5 font-serif text-3xl font-bold text-[#12345A] lg:text-4xl">{title}</h2>
        <p className="font-hindi mt-2 font-bold text-[#176447]">{hindi}</p>
      </div>
      <div className="mt-10 space-y-3">
        {items.map((item) => (
          <details key={item.q} className="group rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm open:border-[#176447]/40 open:shadow-md">
            <summary className="flex cursor-pointer items-start gap-3 font-bold text-[#12345A] marker:content-none">
              <span className="mt-0.5 text-[#176447] transition-transform group-open:rotate-90">▶</span>
              <span>{item.q}</span>
            </summary>
            <p className="mt-3 pl-7 text-sm leading-7 text-zinc-600">{item.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
