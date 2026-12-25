import { useEffect, useState } from "react";
import { FaCheckCircle, FaLock, FaPhoneAlt, FaWhatsapp } from "react-icons/fa";
import { API_BASE_URL } from "../config/api";
import { CONTACT_INFO } from "../config/contact";

const EMPTY = {
  fullName: "", mobile: "", email: "", city: "", state: "",
  participantGroup: "", language: "", organisation: "", message: "",
};

const fieldClass = "w-full rounded-xl border border-[#DCE3EA] bg-white px-4 py-3 text-sm text-[#12345A] placeholder-[#8A97A3] focus:border-[#176447] focus:outline-none focus:ring-2 focus:ring-[#176447]/15";
const labelClass = "block text-sm font-bold text-[#12345A]";

export default function FinancialLiteracyRegister() {
  const [status, setStatus] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);

  useEffect(() => {
    let live = true;
    fetch(`${API_BASE_URL}/api/training/status`)
      .then((r) => r.json())
      .then((d) => { if (live) setStatus(d); })
      .catch(() => { if (live) setStatus({ open: false, groups: [] }); });
    return () => { live = false; };
  }, []);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (form.fullName.trim().length < 3) return setError("कृपया अपना पूरा नाम लिखें। / Please enter your full name.");
    if (form.mobile.replace(/\D/g, "").length !== 10) return setError("कृपया 10 अंकों का मोबाइल नंबर लिखें। / Please enter a 10-digit mobile number.");
    if (!form.participantGroup) return setError("कृपया चुनें कि आप किस वर्ग से हैं। / Please choose your group.");
    if (!consent) return setError("संपर्क की अनुमति देना ज़रूरी है। / Please allow us to contact you.");
    setBusy(true);
    try {
      const source = new URLSearchParams(window.location.search).get("src") || "";
      const response = await fetch(`${API_BASE_URL}/api/training/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...form, consent, source }),
      });
      const body = await response.json().catch(() => ({}));
      if (response.status === 503) {
        setStatus((prev) => ({ ...prev, open: false }));
        return setError("रजिस्ट्रेशन अभी बंद है। / Registration is not open yet.");
      }
      if (!response.ok) throw new Error(body.message || "फॉर्म जमा नहीं हो सका। / The form could not be submitted.");
      setDone(body.registration || {});
      setForm(EMPTY);
      setConsent(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const groups = (status && status.groups) || [];
  const languages = (status && status.languages) || ["हिन्दी", "English", "दोनों / Both"];
  const open = Boolean(status && status.open);

  return (
    <main className="bg-[#FBFAF6]">
      <section className="bg-[#12345A] px-5 pb-14 pt-32 text-white sm:px-8 lg:px-12">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#F2B544] sm:text-sm">Financial literacy · SEBI</p>
          <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">वित्तीय साक्षरता प्रशिक्षण — रजिस्ट्रेशन</h1>
          <p className="mt-4 text-base leading-8 text-[#D7E3EE] sm:text-lg">
            बचत, निवेश, धन का सही प्रबंधन और आर्थिक निर्णय — SEBI के साथ मिलकर निःशुल्क प्रशिक्षण।
            <span className="block text-sm text-[#AFC4D6]">Free training on savings, investment and money management with SEBI.</span>
          </p>
        </div>
      </section>

      <section className="px-5 py-14 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-5xl">
          <img
            src="/images/financial-literacy-sebi-2026.webp"
            alt="Art for Humanity Foundation and Swastik Srijan Foundation Samiti strategic partnership for the SEBI financial literacy initiative"
            className="w-full rounded-3xl border border-[#E3E8EE] shadow-[0_25px_70px_-55px_rgba(9,37,65,0.45)]"
            loading="lazy"
          />
        </div>
        <div className="mx-auto mt-8 grid max-w-5xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border border-[#E3E8EE] bg-white p-6 shadow-[0_25px_70px_-55px_rgba(9,37,65,0.45)] sm:p-8">
            {done ? (
              <div className="text-center">
                <FaCheckCircle className="mx-auto text-5xl text-[#176447]" aria-hidden="true" />
                <h2 className="mt-4 text-2xl font-black text-[#12345A]">
                  {done.registrationNo ? "रजिस्ट्रेशन हो गया" : "आपका रजिस्ट्रेशन पहले से है"}
                </h2>
                {done.registrationNo ? (
                  <p className="mt-3 text-sm text-[#53616C]">
                    आपका रजिस्ट्रेशन नंबर
                    <span className="mt-2 block rounded-xl bg-[#F2F7F4] px-4 py-3 text-lg font-black tracking-wide text-[#176447]">{done.registrationNo}</span>
                  </p>
                ) : null}
                <p className="mt-4 text-sm leading-7 text-[#53616C]">
                  हमारी टीम 48 घंटे में आपसे संपर्क करेगी और बैच की तारीख, समय और स्थान बताएगी।
                  <span className="mt-2 block text-xs text-[#7A8794]">Our team will contact you within 48 hours with the batch date and venue.</span>
                </p>
                <button type="button" onClick={() => setDone(null)} className="mt-6 rounded-xl bg-[#12345A] px-6 py-3 text-sm font-bold text-white hover:bg-[#176447]">
                  एक और व्यक्ति का रजिस्ट्रेशन करें
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4" aria-label="Financial literacy training registration">
                <div>
                  <h2 className="text-xl font-black text-[#12345A]">रजिस्ट्रेशन फॉर्म</h2>
                  <p className="mt-1 text-xs text-[#7A8794]">सभी जानकारी गोपनीय रहेगी · Your details stay private.</p>
                </div>
                {!open ? (
                  <p className="rounded-xl border border-[#F3D9A4] bg-[#FEF7E8] px-4 py-3 text-sm font-semibold text-[#8A5A10]">
                    रजिस्ट्रेशन अभी शुरू नहीं हुआ है। कृपया थोड़ी देर बाद देखें।
                    <span className="mt-1 block text-xs font-medium">Registration is not open yet.</span>
                  </p>
                ) : null}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className={labelClass} htmlFor="fl-name">पूरा नाम / Full name <span className="text-[#D94C13]">*</span></label>
                    <input id="fl-name" className={`${fieldClass} mt-2`} value={form.fullName} onChange={(e) => set("fullName", e.target.value)} maxLength={120} required autoComplete="name" placeholder="जैसे: सुनीता वर्मा" />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="fl-mobile">मोबाइल / Mobile <span className="text-[#D94C13]">*</span></label>
                    <input id="fl-mobile" className={`${fieldClass} mt-2`} value={form.mobile} onChange={(e) => set("mobile", e.target.value.replace(/[^0-9]/g, "").slice(0, 10))} inputMode="numeric" required autoComplete="tel" placeholder="10 अंकों का नंबर" />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="fl-email">ईमेल / Email</label>
                    <input id="fl-email" type="email" className={`${fieldClass} mt-2`} value={form.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" placeholder="you@example.com" />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="fl-city">शहर / City</label>
                    <input id="fl-city" className={`${fieldClass} mt-2`} value={form.city} onChange={(e) => set("city", e.target.value)} maxLength={80} placeholder="जैसे: रीवा" />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="fl-state">राज्य / State</label>
                    <input id="fl-state" className={`${fieldClass} mt-2`} value={form.state} onChange={(e) => set("state", e.target.value)} maxLength={80} placeholder="जैसे: मध्य प्रदेश" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass} htmlFor="fl-group">आप किस वर्ग से हैं? / Which group? <span className="text-[#D94C13]">*</span></label>
                    <select id="fl-group" className={`${fieldClass} mt-2`} value={form.participantGroup} onChange={(e) => set("participantGroup", e.target.value)} required>
                      <option value="">— चुनें / Choose —</option>
                      {groups.map((group) => (
                        <option key={group.id} value={group.id}>{group.hi} · {group.en}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="fl-language">पसंदीदा भाषा / Language</label>
                    <select id="fl-language" className={`${fieldClass} mt-2`} value={form.language} onChange={(e) => set("language", e.target.value)}>
                      <option value="">— चुनें / Choose —</option>
                      {languages.map((language) => (<option key={language} value={language}>{language}</option>))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="fl-org">संस्था / College or company</label>
                    <input id="fl-org" className={`${fieldClass} mt-2`} value={form.organisation} onChange={(e) => set("organisation", e.target.value)} maxLength={160} placeholder="वैकल्पिक / optional" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass} htmlFor="fl-message">आप क्या सीखना चाहते हैं? / What would you like to learn?</label>
                    <textarea id="fl-message" rows={3} className={`${fieldClass} mt-2`} value={form.message} onChange={(e) => set("message", e.target.value)} maxLength={2000} placeholder="जैसे: बचत, सुरक्षित निवेश, ठगी से बचाव" />
                  </div>
                </div>
                <label className="flex items-start gap-3 rounded-xl bg-[#F7F9FB] px-4 py-3 text-xs leading-6 text-[#53616C]">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 accent-[#176447]" />
                  <span>मैं स्वस्तिक सृजन फाउंडेशन को इस प्रशिक्षण के संबंध में मुझसे संपर्क करने की अनुमति देता/देती हूँ। / I allow SSF to contact me about this training.</span>
                </label>
                {error ? <p className="rounded-xl border border-[#F5C2C0] bg-[#FDF1F0] px-4 py-3 text-sm font-semibold text-[#9B2C22]">{error}</p> : null}
                <button type="submit" disabled={busy || !open} className="w-full rounded-xl bg-[#176447] px-6 py-4 text-base font-black text-white transition hover:bg-[#12345A] disabled:cursor-not-allowed disabled:bg-[#9AA7B2]">
                  {busy ? "भेजा जा रहा है…" : open ? "रजिस्ट्रेशन करें / Register" : "रजिस्ट्रेशन बंद है / Closed"}
                </button>
              </form>
            )}
          </div>

          <aside className="space-y-4">
            <div className="rounded-3xl border border-[#E3E8EE] bg-white p-6">
              <h2 className="text-lg font-black text-[#12345A]">यह प्रशिक्षण किसके लिए है</h2>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-[#53616C]">
                {groups.map((group) => (
                  <li key={group.id} className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D94C13]" aria-hidden="true" />
                    <span><span className="font-bold text-[#12345A]">{group.hi}</span><span className="block text-xs text-[#7A8794]">{group.en}</span></span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl border border-[#E3E8EE] bg-white p-6 text-sm leading-7 text-[#53616C]">
              <h2 className="text-lg font-black text-[#12345A]">क्या सीखेंगे</h2>
              <p className="mt-3">बचत की आदत, सुरक्षित निवेश, धन का प्रबंधन, वित्तीय ठगी से बचाव और आर्थिक निर्णय लेने की समझ।</p>
              <p className="mt-2 text-xs text-[#7A8794]">Savings, safe investment, money management, fraud awareness and better financial decisions.</p>
            </div>
            <div className="rounded-3xl border border-[#DCE8DF] bg-[#F2F7F4] p-6 text-sm leading-7 text-[#40514A]">
              <p className="flex items-center gap-2 font-black text-[#176447]"><FaLock aria-hidden="true" /> आपकी जानकारी सुरक्षित है</p>
              <p className="mt-2">हम आपका नंबर या ईमेल किसी तीसरे पक्ष को नहीं देते। केवल प्रशिक्षण की जानकारी के लिए संपर्क करेंगे।</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a href={`tel:${CONTACT_INFO.phones.primary.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#12345A] shadow-sm"><FaPhoneAlt aria-hidden="true" /> {CONTACT_INFO.phones.primaryFormatted}</a>
                <a href={CONTACT_INFO.social.whatsappGroup} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#176447] px-4 py-2 text-xs font-bold text-white"><FaWhatsapp aria-hidden="true" /> WhatsApp समूह</a>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
