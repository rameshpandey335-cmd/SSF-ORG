// SSF-IMS — Appointment letters (नियुक्ति पत्र).
//
// A desk of its own for appointment papers, kept apart from the general
// letterhead studio: the person, the post, the nature of the appointment
// (unpaid / honorary / paid), the duties and the photograph that prints beside
// the recipient block. The sheet is the same official letterhead, and issuing
// files it in the correspondence register with the next LETTER reference.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Mail, Download, Save, Loader2, CheckCircle2, AlertTriangle, ExternalLink, FileText, Image as ImageIcon, Pencil,
} from 'lucide-react';
import ImsLayout from '../ImsLayout';
import { useLang } from '../LangContext';
import { ims } from '../api';
import { PAGE_TITLE_ON_DARK } from '../ui';
import {
  downloadLetterPdf, letterPdfBlob, letterFileName, letterheadPreviewHtml, SIGNATURE_HOLDER,
} from '../letterheadPdf';

const SIGNATORIES = [
  { name: 'Amit Kumar Pandey', designation: 'Secretary', hi: 'सचिव' },
  { name: 'Ramesh Pandey', designation: 'President', hi: 'अध्यक्ष' },
  { name: 'Preeti Shukla', designation: 'Vice President', hi: 'उपाध्यक्ष' },
  { name: 'Divya Sharma', designation: 'Treasurer', hi: 'कोषाध्यक्ष' },
  { name: 'Kiran Pandey', designation: 'Joint Secretary', hi: 'संयुक्त सचिव' },
];

const NATURES = [
  { code: 'unpaid', hi: 'अवैतनिक (बिना वेतन)', en: 'unpaid (honorary)' },
  { code: 'honorary', hi: 'मानद', en: 'honorary' },
  { code: 'paid', hi: 'सशुल्क', en: 'paid' },
];

const STATUS_TONE = {
  draft: 'bg-slate-100 text-slate-700',
  issued: 'bg-emerald-50 text-emerald-800',
  cancelled: 'bg-rose-50 text-rose-700',
  superseded: 'bg-amber-50 text-amber-800',
  archived: 'bg-slate-100 text-slate-500',
};

const cls = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-[#12345A] focus:ring-2 focus:ring-[#12345A]/10';
const label = 'mb-1 block text-xs font-bold text-slate-600';

const A4_W_PX = 794;
const A4_H_PX = 1123;

const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

const initialForm = () => ({
  issueDate: today(),
  name: '',
  designation: '',
  department: '',
  location: 'मध्य प्रदेश, भारत',
  photoUrl: '',
  nature: 'unpaid',
  amount: '',
  effectiveFrom: '',
  tenure: '',
  reportingTo: '',
  duties: 'संस्था के कार्यक्रमों में सलाह, मार्गदर्शन एवं स्वैच्छिक सहयोग प्रदान करना।\nसंस्था की नीतियों, मूल्यों एवं आचार संहिता का पालन करना।',
  note: '',
  signatoryName: 'Amit Kumar Pandey',
  signatoryDesignation: 'Secretary',
  language: 'hi',
});

const natureLabel = (f, lang) => {
  const n = NATURES.find((x) => x.code === f.nature) || NATURES[0];
  return lang === 'en' ? n.en : n.hi;
};

function natureClause(f, lang) {
  const amount = String(f.amount || '').trim();
  if (f.nature === 'paid') {
    return lang === 'en'
      ? `This is a paid position. ${amount ? `An honorarium of ₹${amount} per month is payable.` : 'The honorarium will be as decided by the Managing Committee.'}`
      : `यह पद सशुल्क है। ${amount ? `इस पद हेतु ₹${amount} प्रतिमाह मानदेय देय होगा।` : 'मानदेय प्रबंधकारिणी समिति के निर्णयानुसार देय होगा।'}`;
  }
  if (f.nature === 'honorary') {
    return lang === 'en'
      ? 'This is an honorary position. No fixed salary or honorarium is payable; only approved out-of-pocket expenses may be reimbursed.'
      : 'यह पद मानद है। कोई निश्चित वेतन अथवा मानदेय देय नहीं होगा; संस्था केवल स्वीकृत वास्तविक व्ययों की प्रतिपूर्ति कर सकती है।';
  }
  return lang === 'en'
    ? 'This position is unpaid. No salary, honorarium, allowance or any other cash benefit is payable by the Foundation. Your services are rendered purely on a voluntary basis.'
    : 'यह पद पूर्णतः अवैतनिक है। संस्था की ओर से इस पद हेतु किसी प्रकार का वेतन, मानदेय, भत्ता अथवा अन्य नकद लाभ देय नहीं होगा। आपकी सेवाएँ पूर्णतः स्वेच्छा से, सामाजिक सेवा की भावना से प्रदान की जाएँगी।';
}

const postOf = (f) => [f.designation, f.department].filter(Boolean).join(' — ') || (f.designation || '');

function hindiParas(f, duties) {
  const paras = ['सादर नमस्कार।'];
  const post = postOf(f);
  paras.push(`स्वास्तिक सृजन फाउंडेशन समिति की प्रबंधकारिणी समिति के निर्णय द्वारा आपको ${post ? `${post} पद पर` : 'उपरोक्त पद पर'} ${natureLabel(f, 'hi')} रूप से नियुक्त किया गया है।${f.effectiveFrom ? ` यह नियुक्ति दिनांक ${f.effectiveFrom} से प्रभावी होगी।` : ''}`);
  paras.push(natureClause(f, 'hi'));
  if (duties.length) {
    paras.push(`इस पद पर आपसे निम्नलिखित दायित्वों के निर्वहन की अपेक्षा है:\n\n${duties.map((d, i) => `${i + 1}. ${d}`).join('\n')}`);
  }
  const terms = [];
  if (f.tenure) terms.push(`कार्यकाल: ${f.tenure}।`);
  if (f.reportingTo) terms.push(`आप ${f.reportingTo} को उत्तरदायी होंगे।`);
  if (terms.length) paras.push(terms.join(' '));
  paras.push('यह नियुक्ति संस्था की प्रबंधकारिणी समिति के विवेकाधिकार से कभी भी, बिना पूर्व सूचना के, समाप्त अथवा संशोधित की जा सकती है। इस अवधि में आपके द्वारा संस्था के लिए किया गया कार्य संस्था के स्वामित्व में रहेगा तथा संस्था से संबंधित किसी भी प्रकार की गोपनीय जानकारी बिना अनुमति सार्वजनिक नहीं की जाएगी।');
  if (f.note) paras.push(f.note);
  paras.push('हमें विश्वास है कि आपके सहयोग, अनुभव एवं मार्गदर्शन से संस्था को नई गति मिलेगी। आपके समर्पण एवं सेवाभाव के लिए हम हृदय से आभार व्यक्त करते हैं।');
  return paras;
}

function englishParas(f, duties, listDuties = true) {
  const paras = ['Dear Sir/Madam,'];
  paras.push(`By a decision of the Managing Committee of Swastik Srijan Foundation Samiti, you have been appointed as ${postOf(f) || 'the post mentioned above'} on ${natureLabel(f, 'en')} terms.${f.effectiveFrom ? ` The appointment takes effect from ${f.effectiveFrom}.` : ''}`);
  paras.push(natureClause(f, 'en'));
  if (duties.length) {
    paras.push(listDuties
      ? `Your duties in this role are:\n\n${duties.map((d, i) => `${i + 1}. ${d}`).join('\n')}`
      : 'Your duties are those listed in the Hindi section above.');
  }
  const terms = [];
  if (f.tenure) terms.push(`Tenure: ${f.tenure}.`);
  if (f.reportingTo) terms.push(`You will report to ${f.reportingTo}.`);
  if (terms.length) paras.push(terms.join(' '));
  paras.push('This appointment may be modified or withdrawn at any time at the discretion of the Managing Committee. Work produced for the Foundation during this engagement remains the Foundation\u2019s property, and confidential information may not be disclosed without permission.');
  if (f.note) paras.push(f.note);
  paras.push('We are confident that your experience and guidance will strengthen the Foundation\u2019s work. Thank you for your dedication and service.');
  return paras;
}

const dutiesOf = (f) => String(f.duties || '').split('\n').map((s) => s.trim()).filter(Boolean);

function buildBody(f) {
  const duties = dutiesOf(f);
  if (f.language === 'en') return englishParas(f, duties).join('\n\n');
  if (f.language === 'both') return [...hindiParas(f, duties), ...englishParas(f, duties, false)].join('\n\n');
  return hindiParas(f, duties).join('\n\n');
}

function buildSubject(f) {
  const post = postOf(f) || 'पद';
  const who = f.name || 'नाम';
  const hi = `${who} को ${post} पद पर ${natureLabel(f, 'hi')} नियुक्ति के संबंध में।`;
  const en = `Appointment of ${who} as ${post} — ${natureLabel(f, 'en')}`;
  if (f.language === 'en') return en;
  if (f.language === 'both') return `${hi} / ${en}`;
  return hi;
}

export default function ImsAppointmentLetters() {
  const { hindi } = useLang();
  const [f, setF] = useState(initialForm);
  const [draft, setDraft] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState(null);
  const [sheet, setSheet] = useState('');
  const [refPreview, setRefPreview] = useState('');
  const previewRef = useRef(null);
  const [scale, setScale] = useState(1);

  const set = (key, value) => setF((old) => ({ ...old, [key]: value }));
  const say = (text, tone = 'ok') => setNotice({ text, tone });

  const loadRows = useCallback(() => {
    ims.letters({ limit: 300 })
      .then((d) => setRows(((d && d.records) || []).filter((r) => (r.data || {}).letterKind === 'appointment')))
      .catch(() => setRows([]));
  }, []);
  useEffect(() => { loadRows(); }, [loadRows]);

  useEffect(() => {
    const el = previewRef.current;
    if (!el) return undefined;
    const fit = () => setScale(Math.min(1, el.clientWidth / A4_W_PX));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let alive = true;
    ims.letterNextReference('LETTER', f.issueDate)
      .then((d) => { if (alive) setRefPreview((d && d.referenceNo) || ''); })
      .catch(() => { if (alive) setRefPreview(''); });
    return () => { alive = false; };
  }, [f.issueDate]);

  const payload = useMemo(() => ({
    category: 'LETTER',
    letterKind: 'appointment',
    nature: f.nature,
    duties: f.duties,
    note: f.note,
    heading: f.language === 'en' ? 'Appointment Letter' : 'नियुक्ति पत्र',
    subject: buildSubject(f),
    body: buildBody(f),
    toName: f.name,
    toDesignation: f.designation,
    toOrg: f.department,
    toAddress: f.location,
    photoUrl: f.photoUrl,
    salutation: f.language === 'en' ? 'Dear Sir/Madam,' : 'आदरणीय महोदय / महोदया,',
    closing: f.language === 'en' ? 'Please acknowledge receipt.\n\nYours sincerely,' : 'कृपया इस पत्र की प्राप्ति की पुष्टि करने की कृपा करें।\n\nभवदीय,',
    cc: f.language === 'en' ? 'For office record.' : 'कार्यालयीन अभिलेख हेतु।',
    signatoryName: f.signatoryName,
    signatoryDesignation: f.signatoryDesignation,
    signatoryMode: 'single',
    issueDate: f.issueDate,
    language: f.language,
    meetings: [],
  }), [f]);

  const pdfForm = useMemo(() => ({
    ...payload,
    letterNo: (draft && draft.data && draft.data.referenceNo) || refPreview || '',
    date: f.issueDate,
    signature: f.signatoryName === SIGNATURE_HOLDER,
    seal: true,
    sealPosition: 'left',
  }), [payload, draft, refPreview, f.issueDate, f.signatoryName]);

  useEffect(() => {
    let alive = true;
    const timer = setTimeout(async () => {
      try {
        const html = await letterheadPreviewHtml(pdfForm, { lang: f.language, watermark: true });
        if (!alive) return;
        const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
        setSheet((previous) => { if (previous) URL.revokeObjectURL(previous); return url; });
      } catch { /* the PDF buttons still work if the preview cannot render */ }
    }, 300);
    return () => { alive = false; clearTimeout(timer); };
  }, [pdfForm, f.language]);
  useEffect(() => () => { if (sheet) URL.revokeObjectURL(sheet); }, [sheet]);

  const validate = () => {
    if (!f.name.trim()) { say(hindi ? 'कृपया नाम भरें।' : 'Please enter the name.', 'warn'); return false; }
    if (!f.designation.trim()) { say(hindi ? 'कृपया पद भरें।' : 'Please enter the post.', 'warn'); return false; }
    return true;
  };

  const run = async (key, task) => {
    if (!validate()) return;
    setBusy(key); setNotice(null);
    try { await task(); }
    catch (e) { say((hindi ? 'कार्य पूरा नहीं हुआ: ' : 'Action failed: ') + (e.message || 'Unknown error'), 'err'); }
    finally { setBusy(''); }
  };

  const doDownload = () => run('pdf', () => downloadLetterPdf(pdfForm, { lang: f.language, watermark: true }));

  const doSaveDraft = () => run('draft', async () => {
    const saved = draft ? await ims.letterUpdate(draft.id, payload) : await ims.letterDraft(payload);
    setDraft(saved);
    loadRows();
    say((hindi ? 'मसौदा सुरक्षित है: ' : 'Draft saved: ') + saved.recordId);
  });

  const doIssue = () => run('issue', async () => {
    const doc = draft ? await ims.letterUpdate(draft.id, payload) : await ims.letterDraft(payload);
    const reserved = await ims.letterReserve(doc.id);
    const finalForm = { ...pdfForm, letterNo: reserved.referenceNo };
    const blob = await letterPdfBlob(finalForm, { lang: f.language, watermark: true });
    const fileName = letterFileName(finalForm, f.language);
    const upload = await ims.uploadFiles(new File([blob], fileName, { type: 'application/pdf' }));
    const url = upload.files && upload.files[0] && upload.files[0].url;
    const result = await ims.letterIssue(doc.id, { attachmentUrl: url, mode: 'hand_delivery' });
    setDraft(null);
    loadRows();
    say((hindi ? 'नियुक्ति पत्र जारी हो गया: ' : 'Appointment letter issued: ') + result.referenceNo);
  });

  const startNew = () => { setDraft(null); setViewing(null); setF(initialForm()); setNotice(null); };

  const doAmend = async () => {
    if (!viewing) return;
    setBusy('amend'); setNotice(null);
    try {
      const created = await ims.letterAmend(viewing.id, { data: payload });
      setDraft(created);
      setViewing(null);
      loadRows();
      say((hindi ? 'संशोधन का मसौदा बन गया — अब "अंतिम रूप से जारी करें" दबाएँ। ' : 'Amendment draft created — now press Final issue. ') + created.recordId);
    } catch (e) {
      say((hindi ? 'संशोधन नहीं बना: ' : 'Amendment failed: ') + (e.message || 'Unknown error'), 'err');
    } finally { setBusy(''); }
  };

  // Drafts written before this desk stored the fields keep their duties inside
  // the body text; recover them so reopening a draft never drops a clause.
  const dutiesFromBody = (body) => String(body || '').split('\n')
    .filter((line) => /^\s*\d+[.)]\s+/.test(line))
    .map((line) => line.replace(/^\s*\d+[.)]\s+/, '').trim())
    .join('\n');
  const natureFromBody = (body) => {
    const t = String(body || '');
    if (t.includes('सशुल्क')) return 'paid';
    if (t.includes('मानद है')) return 'honorary';
    return 'unpaid';
  };

  const openRow = (r) => {
    const d = r.data || {};
    setF({
      ...initialForm(),
      issueDate: d.issueDate || d.letterDate || today(),
      name: d.toName || '',
      designation: d.toDesignation || '',
      department: d.toOrg || '',
      location: d.toAddress || '',
      photoUrl: d.photoUrl || '',
      nature: d.nature || natureFromBody(d.body),
      duties: d.duties || dutiesFromBody(d.body),
      note: d.note || '',
      signatoryName: d.signatoryName || 'Amit Kumar Pandey',
      signatoryDesignation: d.signatoryDesignation || 'Secretary',
      language: d.language || 'hi',
    });
    setDraft(r.status === 'draft' ? r : null);
    setViewing(r.status === 'draft' ? null : r);
    setNotice(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ImsLayout active="appointment_letters">
      <div className="mx-auto max-w-[1500px] space-y-5">
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B1F3A] via-[#12345A] to-[#176447] p-6 text-white shadow-lg sm:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full border border-white/10" />
          <div className="relative flex items-start gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-white/15 bg-white/10 text-[#F7A814]"><Mail size={27} /></span>
            <div className="min-w-0 flex-1">
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[.15em]">SSF · Appointments</div>
              <h1 className={PAGE_TITLE_ON_DARK + ' leading-tight'}>{hindi ? 'नियुक्ति पत्र' : 'Appointment Letters'}</h1>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-white/75">
                {hindi
                  ? 'नाम, पद, नियुक्ति की प्रकृति (अवैतनिक / मानद / सशुल्क), दायित्व एवं फोटो भरें — A4 पत्र तैयार हो जाएगा। जारी करते ही क्रमांक, पत्राचार पंजिका प्रविष्टि एवं PDF सुरक्षित हो जाएँगे।'
                  : 'Fill the name, post, nature of appointment (unpaid / honorary / paid), duties and photograph — the A4 sheet is composed for you. Issuing files the reference number, the register entry and the PDF together.'}
              </p>
            </div>
          </div>
        </section>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(420px,0.9fr)]">
          <section className="min-w-0 space-y-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-black text-[#12345A]">{hindi ? 'नियुक्ति का विवरण' : 'Appointment details'}</h2>
                <p className="mt-1 text-xs text-slate-500">{hindi ? 'क्रमांक जारी करते समय स्वतः दिया जाएगा।' : 'The reference number is assigned by the server when you issue.'}</p>
              </div>
              <div className="flex items-center gap-2">
                {draft && <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold text-slate-600">{hindi ? 'मसौदा' : 'Draft'} · {draft.recordId}</span>}
                {viewing && <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-800">{hindi ? 'जारी' : 'Issued'} · {viewing.recordId}</span>}
                <button type="button" onClick={startNew} className="rounded-full border border-slate-200 px-3 py-1 text-[10px] font-bold text-[#12345A] hover:bg-slate-50">{hindi ? 'नया' : 'New'}</button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={label}>{hindi ? 'संदर्भ क्रमांक' : 'Reference number'}</label>
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 font-mono text-sm text-[#12345A]">
                  {(viewing && viewing.data && viewing.data.referenceNo) || (draft && draft.data && draft.data.referenceNo) || (refPreview ? `${refPreview} *` : '—')}
                </div>
              </div>
              <div><label className={label}>{hindi ? 'दिनांक' : 'Date'}</label><input type="date" className={cls} value={f.issueDate} onChange={(e) => set('issueDate', e.target.value)} /></div>

              <div className="sm:col-span-2"><label className={label}>{hindi ? 'नाम' : 'Name'}</label><input className={cls} value={f.name} onChange={(e) => set('name', e.target.value)} placeholder={hindi ? 'जैसे: श्री राजीव पांडेय' : 'e.g. Mr. Rajeev Pandey'} /></div>
              <div><label className={label}>{hindi ? 'पद' : 'Post'}</label><input className={cls} value={f.designation} onChange={(e) => set('designation', e.target.value)} placeholder={hindi ? 'जैसे: राज्य प्रमुख — कृषि विकास एवं प्रशिक्षण' : 'e.g. State Head – Agro Development & Training'} /></div>
              <div><label className={label}>{hindi ? 'विभाग / राज्य' : 'Department / state'}</label><input className={cls} value={f.department} onChange={(e) => set('department', e.target.value)} placeholder={hindi ? 'जैसे: मध्य प्रदेश' : 'e.g. Madhya Pradesh'} /></div>
              <div><label className={label}>{hindi ? 'स्थान / पता' : 'Place / address'}</label><input className={cls} value={f.location} onChange={(e) => set('location', e.target.value)} /></div>
              <div><label className={label}>{hindi ? 'प्रभावी तिथि' : 'Effective from'}</label><input type="date" className={cls} value={f.effectiveFrom} onChange={(e) => set('effectiveFrom', e.target.value)} /></div>

              <div>
                <label className={label}>{hindi ? 'नियुक्ति की प्रकृति' : 'Nature of appointment'}</label>
                <select className={cls} value={f.nature} onChange={(e) => set('nature', e.target.value)}>
                  {NATURES.map((n) => <option key={n.code} value={n.code}>{hindi ? n.hi : n.en}</option>)}
                </select>
              </div>
              <div>
                <label className={label}>{hindi ? 'मानदेय (केवल सशुल्क में)' : 'Honorarium (paid only)'}</label>
                <input className={cls} value={f.amount} onChange={(e) => set('amount', e.target.value)} placeholder={hindi ? 'जैसे: 5,000' : 'e.g. 5,000'} disabled={f.nature !== 'paid'} />
              </div>
              <div><label className={label}>{hindi ? 'कार्यकाल (वैकल्पिक)' : 'Tenure (optional)'}</label><input className={cls} value={f.tenure} onChange={(e) => set('tenure', e.target.value)} placeholder={hindi ? 'जैसे: एक वर्ष / अगली समीक्षा तक' : 'e.g. one year / until next review'} /></div>
              <div><label className={label}>{hindi ? 'किसको रिपोर्ट करेंगे' : 'Reports to'}</label><input className={cls} value={f.reportingTo} onChange={(e) => set('reportingTo', e.target.value)} placeholder={hindi ? 'जैसे: सचिव' : 'e.g. the Secretary'} /></div>

              <div className="sm:col-span-2">
                <label className={label}>{hindi ? 'फोटो URL (वैकल्पिक — प्राप्तकर्ता के पास छपेगी)' : 'Photo URL (optional — prints beside the recipient block)'}</label>
                <div className="flex items-center gap-2">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400"><ImageIcon size={16} /></span>
                  <input className={cls} value={f.photoUrl} onChange={(e) => set('photoUrl', e.target.value)} placeholder="/Teams_Images/rajeev_pandey.jpg" />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className={label}>{hindi ? 'दायित्व (एक पंक्ति में एक)' : 'Duties (one per line)'}</label>
                <textarea className={cls + ' min-h-[120px] resize-y leading-6'} value={f.duties} onChange={(e) => set('duties', e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <label className={label}>{hindi ? 'अतिरिक्त टिप्पणी (वैकल्पिक)' : 'Extra note (optional)'}</label>
                <textarea className={cls + ' min-h-[70px] resize-y leading-6'} value={f.note} onChange={(e) => set('note', e.target.value)} />
              </div>

              <div>
                <label className={label}>{hindi ? 'हस्ताक्षरकर्ता' : 'Signatory'}</label>
                <select className={cls} value={f.signatoryName} onChange={(e) => {
                  const s = SIGNATORIES.find((x) => x.name === e.target.value) || SIGNATORIES[0];
                  setF((old) => ({ ...old, signatoryName: s.name, signatoryDesignation: s.designation }));
                }}>
                  {SIGNATORIES.map((s) => <option key={s.name} value={s.name}>{hindi ? `${s.name} — ${s.hi}` : `${s.name} — ${s.designation}`}</option>)}
                </select>
              </div>
              <div>
                <label className={label}>{hindi ? 'पत्र की भाषा' : 'Letter language'}</label>
                <select className={cls} value={f.language} onChange={(e) => set('language', e.target.value)}>
                  <option value="hi">{hindi ? 'हिंदी' : 'Hindi'}</option>
                  <option value="en">{hindi ? 'English' : 'English'}</option>
                  <option value="both">{hindi ? 'हिंदी + English' : 'Hindi + English'}</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
              <button type="button" onClick={doDownload} disabled={!!busy} className="inline-flex items-center gap-2 rounded-xl bg-[#12345A] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0B1F3A] disabled:opacity-60">
                {busy === 'pdf' ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />} {hindi ? 'PDF डाउनलोड' : 'Download PDF'}
              </button>
              {viewing ? (
                <button type="button" onClick={doAmend} disabled={!!busy} className="inline-flex items-center gap-2 rounded-xl bg-[#F7A814] px-4 py-2.5 text-sm font-bold text-[#0B1F3A] hover:bg-[#E09612] disabled:opacity-60">
                  {busy === 'amend' ? <Loader2 size={15} className="animate-spin" /> : <Pencil size={15} />} {hindi ? 'संशोधन' : 'Amend'}
                </button>
              ) : (
                <>
                  <button type="button" onClick={doSaveDraft} disabled={!!busy} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-[#12345A] hover:bg-slate-50 disabled:opacity-60">
                    {busy === 'draft' ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} {hindi ? 'मसौदा सहेजें' : 'Save draft'}
                  </button>
                  <button type="button" onClick={doIssue} disabled={!!busy} className="inline-flex items-center gap-2 rounded-xl bg-[#176447] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0F4A34] disabled:opacity-60">
                    {busy === 'issue' ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle2 size={15} />} {hindi ? 'अंतिम रूप से जारी करें' : 'Final issue'}
                  </button>
                </>
              )}
            </div>

            {viewing && (
              <div className="flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
                <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                <span>{hindi
                  ? `यह पत्र जारी हो चुका है (${(viewing.data && viewing.data.referenceNo) || viewing.recordId}) और बदला नहीं जा सकता। बदलाव के लिए "संशोधन" दबाएँ — पुराना संस्करण सुरक्षित रहेगा।`
                  : `This letter is issued (${(viewing.data && viewing.data.referenceNo) || viewing.recordId}) and cannot be edited. Press "Amend" — the issued version stays in the file.`}</span>
              </div>
            )}

            {notice && (
              <div className={'flex items-start gap-2 rounded-xl px-4 py-3 text-sm font-semibold ' + (notice.tone === 'err' ? 'bg-rose-50 text-rose-800' : notice.tone === 'warn' ? 'bg-amber-50 text-amber-900' : 'bg-emerald-50 text-emerald-800')}>
                {notice.tone === 'ok' ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> : <AlertTriangle size={16} className="mt-0.5 shrink-0" />}
                <span>{notice.text}</span>
              </div>
            )}
          </section>

          <section className="min-w-0 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-black text-[#12345A]">{hindi ? 'A4 पूर्वावलोकन' : 'A4 preview'}</h2>
              <span className="text-[10px] font-bold text-slate-400">210 × 297 mm</span>
            </div>
            <div ref={previewRef} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              {sheet ? (
                <div style={{ height: A4_H_PX * scale, position: 'relative' }}>
                  <iframe
                    title="A4 preview"
                    src={sheet}
                    style={{ width: A4_W_PX, height: A4_H_PX, border: 0, transform: `scale(${scale})`, transformOrigin: 'top left' }}
                  />
                </div>
              ) : <div className="grid h-[760px] place-items-center text-slate-400"><Loader2 size={20} className="animate-spin" /></div>}
            </div>
          </section>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-[#12345A]">{hindi ? 'नियुक्ति पत्र पंजिका' : 'Appointment letter register'}</h2>
              <p className="mt-1 text-xs text-slate-500">{hindi ? 'इस अनुभाग से जारी प्रत्येक नियुक्ति पत्र।' : 'Every appointment letter issued from this desk.'}</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">{rows.length}</span>
          </div>
          {rows.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
              {hindi ? 'अभी कोई नियुक्ति पत्र नहीं है।' : 'No appointment letters yet.'}
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] uppercase tracking-wider text-slate-500">
                    <th className="px-2 py-2">{hindi ? 'क्रमांक' : 'Reference'}</th>
                    <th className="px-2 py-2">{hindi ? 'नाम' : 'Name'}</th>
                    <th className="px-2 py-2">{hindi ? 'पद' : 'Post'}</th>
                    <th className="px-2 py-2">{hindi ? 'दिनांक' : 'Date'}</th>
                    <th className="px-2 py-2">{hindi ? 'स्थिति' : 'Status'}</th>
                    <th className="px-2 py-2">PDF</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const d = r.data || {};
                    return (
                      <tr key={r.id} className="border-b border-slate-100 last:border-0">
                        <td className="px-2 py-2 font-mono text-xs text-[#12345A]">{d.referenceNo || r.recordId}</td>
                        <td className="px-2 py-2 font-semibold text-slate-800">{d.toName || '—'}</td>
                        <td className="px-2 py-2 text-slate-600">{d.toDesignation || '—'}</td>
                        <td className="px-2 py-2 text-slate-600">{d.issueDate || d.letterDate || '—'}</td>
                        <td className="px-2 py-2"><span className={'rounded-full px-2 py-0.5 text-[10px] font-bold ' + (STATUS_TONE[r.status] || STATUS_TONE.draft)}>{r.status}</span></td>
                        <td className="px-2 py-2">
                          <div className="flex items-center gap-3">
                            <button type="button" onClick={() => openRow(r)} className="text-xs font-bold text-[#12345A] hover:underline">{hindi ? 'खोलें' : 'Open'}</button>
                            {d.pdfUrl && <a href={d.pdfUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-[#176447] hover:underline"><FileText size={13} /> PDF<ExternalLink size={11} /></a>}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </ImsLayout>
  );
}
