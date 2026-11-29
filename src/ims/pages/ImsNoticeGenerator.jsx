import { useEffect, useMemo, useState } from 'react';
import * as Icons from 'lucide-react';
import ImsLayout from '../ImsLayout';
import { Card, Spinner } from '../ui';
import { useLang } from '../LangContext';
import { ims } from '../api';
import { downloadLetterPdf, shareLetterPdf } from '../letterheadPdf';

const TYPES = [
  { id: 'agm', en: 'Annual General Body (AGM)', hi: 'वार्षिक आम सभा', lead: 15, kind: 'AGM' },
  { id: 'sgm', en: 'Special General Body', hi: 'विशेष आम सभा', lead: 15, kind: 'SGM' },
  { id: 'mc', en: 'Managing Committee', hi: 'प्रबंधकारिणी समिति', lead: 7, kind: 'Committee' },
  { id: 'emergency', en: 'Emergency meeting', hi: 'आपात बैठक', lead: 2, kind: 'Emergency' },
  { id: 'online', en: 'Online meeting', hi: 'ऑनलाइन बैठक', lead: 3, kind: 'Online' },
];

// Rule 6 — the powers the General Body meets to exercise. Prefilled so the
// agenda is never blank, and editable because the Committee sets the order.
const AGENDA = [
  'पिछली आम सभा के कार्यवृत्त की पुष्टि करना।',
  'वार्षिक आय-व्यय विवरण एवं लेखापरीक्षित बहीखाते पर विचार करना।',
  'लेखापरीक्षक की नियुक्ति करना।',
  'आगामी वित्तीय वर्ष का बजट अनुमोदित करना।',
  'प्रबंधकारिणी समिति द्वारा प्रस्तुत विषयों पर निर्णय लेना।',
  'सदस्यता शुल्क एवं अन्य वित्तीय प्रावधानों की पुष्टि करना।',
  'अन्य विषय — अध्यक्ष की अनुमति से।',
];

const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : '—');
const shift = (d, days) => {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  return x.toISOString().slice(0, 10);
};
const today = () => new Date().toISOString().slice(0, 10);
const FIELD = 'w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#176447]';

export default function ImsNoticeGenerator() {
  const { lang } = useLang();
  const hi = lang === 'hi';
  const [members, setMembers] = useState(null);
  const [notices, setNotices] = useState([]);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');
  const [form, setForm] = useState({
    type: 'agm',
    meetingDate: shift(today(), 45),
    meetingTime: '11:00',
    venue: 'संस्था कार्यालय, महराजगंज',
    agenda: AGENDA.join('\n'),
    signatoryName: 'Amit Kumar Pandey',
    signatoryDesignation: 'सचिव',
  });

  const load = () => {
    Promise.all([ims.list('members', { limit: 500 }), ims.list('notices', { limit: 50 })])
      .then(([m, n]) => { setMembers(m.records || []); setNotices(n.records || []); })
      .catch((e) => setError(e.message || 'Could not load'));
  };
  useEffect(load, []);

  const mark = async (notice, status) => {
    try {
      await ims.update('notices', notice.id, { ...notice, deliveryStatus: status });
      load();
    } catch (e) { setError(e.message || 'Could not update the notice'); }
  };

  const STATUS = {
    draft: { hi: 'मसौदा', en: 'Draft', cls: 'bg-slate-100 text-slate-600' },
    queued: { hi: 'कतार में', en: 'Queued', cls: 'bg-amber-100 text-amber-700' },
    sent: { hi: 'भेज दी', en: 'Sent', cls: 'bg-sky-100 text-sky-700' },
    acknowledged: { hi: 'पावती मिली', en: 'Acknowledged', cls: 'bg-emerald-100 text-emerald-700' },
  };

  const t = TYPES.find((x) => x.id === form.type) || TYPES[0];
  const memberCount = members?.length || 0;
  const quorumNeeded = Math.ceil((memberCount * 3) / 5);
  const noticeDate = shift(form.meetingDate, -t.lead);
  const daysLeft = useMemo(() => Math.floor((new Date(noticeDate) - new Date(today())) / 86400000), [noticeDate]);
  const late = daysLeft < 0;

  const subject = `${t.hi} — सूचना (नियम 10, 13)`;
  const body = [
    `सूचित किया जाता है कि स्वास्तिक सृजन फाउंडेशन समिति की ${t.hi} दिनांक ${fmt(form.meetingDate)} को समय ${form.meetingTime} बजे, ${form.venue} पर आयोजित की जाएगी।`,
    `इस बैठक का कोरम ${memberCount} पंजीकृत सदस्यों में से ${quorumNeeded} सदस्य (3/5) होगा। कोरम पूरा न होने पर बैठक नियमानुसार स्थगित की जाएगी।`,
    'कार्यसूची (एजेंडा):',
    ...form.agenda.split('\n').filter((a) => a.trim()).map((a, i) => `${i + 1}. ${a.trim()}`),
    'कृपया निर्धारित समय पर उपस्थित होकर बैठक को सफल बनाएं। असुविधा होने पर कार्यालय को सूचित करें।',
    `यह सूचना नियम 10 के अंतर्गत ${t.lead} दिन पूर्व जारी की गई है। बैठक के पश्चात उपस्थिति, कार्यवृत्त, संकल्प एवं कार्यबिंदु इसी प्रणाली में दर्ज किए जाएंगे (नियम 13)।`,
  ].join('\n\n');

  const letterPayload = () => ({
    letterNo: `SSF/NTC/${new Date().getFullYear()}/—`,
    date: today(),
    toName: 'सभी आदरणीय सदस्यगण',
    toOrg: 'स्वास्तिक सृजन फाउंडेशन समिति',
    subject,
    body,
    salutation: 'आदरणीय सदस्यगण,',
    signatoryName: form.signatoryName,
    signatoryDesignation: form.signatoryDesignation,
    enclosures: 'कार्यसूची',
  });

  const save = async () => {
    setError(''); setSaved('');
    try {
      const rec = await ims.create('notices', {
        noticeType: t.kind,
        subject,
        body,
        deliveryStatus: 'queued',
        remarks: `नियम 10 सूचना — बैठक ${form.meetingDate}, कोरम ${quorumNeeded}/${memberCount}`,
      });
      setSaved(rec?.recordId || 'saved');
      load();
    } catch (e) { setError(e.message || 'Could not save the notice'); }
  };

  return (
    <ImsLayout active="notices">
      <section className="mb-4 rounded-2xl bg-[#12345A] p-6 text-white">
        <p className="text-[11px] font-black uppercase tracking-[.22em] text-[#F7A814]">
          {hi ? 'सूचना जनरेटर · नियम 10 एवं 13' : 'Notice generator · Rule 10 & 13'}
        </p>
        <h1 className="mt-1 text-2xl font-black text-white sm:text-[30px]">
          {hi ? 'बैठक की सूचना — एक फॉर्म, तैयार पत्र' : 'Meeting notice — one form, finished letter'}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-white/75">
          {hi
            ? 'तिथि भरें — सूचना की तिथि, कोरम और एजेंडा अपने आप बनेंगे। सूचना पंजिका में दर्ज होगी, PDF बनेगा, WhatsApp/ईमेल से जाएगी।'
            : 'Enter the date — the notice date, quorum and agenda are computed. The notice is written to the register, a PDF is produced and it goes out on WhatsApp/email.'}
        </p>
      </section>

      {error && <Card className="mb-3 border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</Card>}
      {saved && (
        <Card className="mb-3 flex items-center gap-2 border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">
          <Icons.CheckCircle2 size={16} /> {hi ? 'सूचना पंजिका में दर्ज' : 'Notice written to the register'} — <b>{saved}</b>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="p-4 lg:col-span-2">
          <div className="grid gap-3">
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-500">{hi ? 'बैठक का प्रकार' : 'Meeting type'}</span>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={FIELD}>
                {TYPES.map((x) => <option key={x.id} value={x.id}>{hi ? x.hi : x.en}</option>)}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-500">{hi ? 'बैठक तिथि' : 'Meeting date'}</span>
                <input type="date" value={form.meetingDate} onChange={(e) => setForm({ ...form, meetingDate: e.target.value })} className={FIELD} />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-500">{hi ? 'समय' : 'Time'}</span>
                <input type="time" value={form.meetingTime} onChange={(e) => setForm({ ...form, meetingTime: e.target.value })} className={FIELD} />
              </label>
            </div>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-500">{hi ? 'स्थान / लिंक' : 'Venue / link'}</span>
              <input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} className={FIELD} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-500">{hi ? 'कार्यसूची (एक पंक्ति में एक)' : 'Agenda (one per line)'}</span>
              <textarea rows={8} value={form.agenda} onChange={(e) => setForm({ ...form, agenda: e.target.value })} className={FIELD} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-500">{hi ? 'हस्ताक्षरकर्ता' : 'Signatory'}</span>
                <input value={form.signatoryName} onChange={(e) => setForm({ ...form, signatoryName: e.target.value })} className={FIELD} />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-500">{hi ? 'पद' : 'Designation'}</span>
                <input value={form.signatoryDesignation} onChange={(e) => setForm({ ...form, signatoryDesignation: e.target.value })} className={FIELD} />
              </label>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            {[
              [hi ? 'सूचना तिथि' : 'Notice by', fmt(noticeDate), ''],
              [hi ? 'कोरम' : 'Quorum', `${quorumNeeded}/${memberCount}`, ''],
              [hi ? 'शेष दिन' : 'Days left', String(daysLeft), late ? 'text-rose-600' : 'text-[#176447]'],
            ].map(([k, v, tone]) => (
              <div key={k} className="rounded-lg bg-slate-50 px-2 py-2">
                <span className="block text-[10px] font-bold uppercase text-slate-400">{k}</span>
                <span className={`text-sm font-black ${tone || 'text-[#12345A]'}`}>{v}</span>
              </div>
            ))}
          </div>
          {late && (
            <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-[12px] font-semibold text-rose-700">
              {hi
                ? `सूचना की तिथि ${-daysLeft} दिन पहले निकल गई — नियम 10 का पालन नहीं हो रहा। तिथि आगे बढ़ाएँ या आपात बैठक चुनें।`
                : `The ${t.lead}-day notice window closed ${-daysLeft} days ago — Rule 10 is not met. Move the date or choose an emergency meeting.`}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={save} className="inline-flex items-center gap-1.5 rounded-lg bg-[#176447] px-3 py-2 text-xs font-bold text-white">
              <Icons.Save size={14} /> {hi ? 'पंजिका में दर्ज करें' : 'Write to register'}
            </button>
            <button type="button" onClick={() => downloadLetterPdf(letterPayload(), { lang: 'hi' })}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#12345A] px-3 py-2 text-xs font-bold text-white">
              <Icons.Download size={14} /> PDF
            </button>
            <button type="button" onClick={() => shareLetterPdf(letterPayload(), { lang: 'hi', via: 'whatsapp' })}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
              <Icons.MessageCircle size={14} /> WhatsApp
            </button>
            <button type="button" onClick={() => shareLetterPdf(letterPayload(), { lang: 'hi', via: 'email' })}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700">
              <Icons.Mail size={14} /> Email
            </button>
          </div>
        </Card>

        <Card className="p-4 lg:col-span-3">
          <h2 className="mb-2 text-xs font-black uppercase tracking-wide text-slate-500">{hi ? 'पत्र का प्रारूप' : 'Letter preview'}</h2>
          <div className="rounded-xl border border-slate-200 bg-white p-4 text-[13px] leading-6 text-slate-700">
            <p className="font-bold text-[#12345A]">विषय: {subject}</p>
            <p className="mt-2">आदरणीय सदस्यगण,</p>
            {body.split('\n\n').map((p, i) => <p key={i} className="mt-2 whitespace-pre-line">{p}</p>)}
            <p className="mt-4">— {form.signatoryName}, {form.signatoryDesignation}</p>
          </div>
        </Card>
      </div>

      <Card className="mt-4 overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-2.5">
          <h2 className="text-xs font-black uppercase tracking-wide text-slate-600">
            {hi ? 'सूचना पंजिका' : 'Notice register'} · {notices.length}
          </h2>
        </div>
        {!members && <div className="p-6"><Spinner /></div>}
        {members && (
          <div className="divide-y divide-slate-100">
            {notices.length === 0 && <p className="p-4 text-sm text-slate-400">{hi ? 'कोई सूचना नहीं' : 'No notices yet'}</p>}
            {notices.slice(0, 12).map((n) => {
              const st = STATUS[String(n.deliveryStatus || 'draft').toLowerCase()] || STATUS.draft;
              return (
                <div key={n.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5">
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-black text-slate-500">{n.recordId}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-bold text-[#12345A]">{n.subject}</span>
                    <span className="text-[11px] text-slate-400">{n.noticeType}</span>
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${st.cls}`}>{hi ? st.hi : st.en}</span>
                  <span className="flex gap-1">
                    <button type="button" onClick={() => mark(n, 'sent')}
                      className="rounded border border-sky-200 bg-sky-50 px-2 py-1 text-[10.5px] font-bold text-sky-700">
                      {hi ? 'भेज दी' : 'Mark sent'}
                    </button>
                    <button type="button" onClick={() => mark(n, 'acknowledged')}
                      className="rounded border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10.5px] font-bold text-emerald-700">
                      {hi ? 'पावती' : 'Acknowledged'}
                    </button>
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </ImsLayout>
  );
}
