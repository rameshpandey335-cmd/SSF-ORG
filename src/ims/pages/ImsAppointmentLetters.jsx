// SSF-IMS — Appointment letters (नियुक्ति पत्र).
//
// A desk of its own, kept apart from the general letterhead studio: the person,
// the post, the nature of the appointment (unpaid / honorary / paid), the duties,
// the terms, the photograph beside the recipient block and a tear-off acceptance
// slip on its own sheet. Issuing files the number, the register entry and the PDF.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Mail, Download, Save, Loader2, CheckCircle2, AlertTriangle, ExternalLink, FileText,
  Image as ImageIcon, Pencil,
} from 'lucide-react';
import ImsLayout from '../ImsLayout';
import { useLang } from '../LangContext';
import { ims } from '../api';
import { API_BASE_URL } from '../../config/api';
import { PAGE_TITLE_ON_DARK } from '../ui';
import {
  downloadLetterPdf, letterPdfBlob, letterFileName, letterheadPreviewHtml, SIGNATURE_HOLDER,
} from '../letterheadPdf';

const A4_W_PX = 794;
const A4_H_PX = 1123;

const SIGNATORIES = [
  { name: 'Amit Kumar Pandey', designation: 'Secretary', hi: 'सचिव' },
  { name: 'Ramesh Pandey', designation: 'President', hi: 'अध्यक्ष' },
  { name: 'Preeti Shukla', designation: 'Vice President', hi: 'उपाध्यक्ष' },
  { name: 'Divya Sharma', designation: 'Treasurer', hi: 'कोषाध्यक्ष' },
  { name: 'Kiran Pandey', designation: 'Joint Secretary', hi: 'संयुक्त सचिव' },
];

const NATURES = [
  { code: 'unpaid', hi: 'अवैतनिक', full: 'अवैतनिक (बिना वेतन)', en: 'unpaid (honorary)' },
  { code: 'honorary', hi: 'मानद', full: 'मानद', en: 'honorary' },
  { code: 'paid', hi: 'सशुल्क', full: 'सशुल्क', en: 'paid' },
];

const STATUS_TONE = {
  draft: 'bg-slate-100 text-slate-700',
  issued: 'bg-emerald-50 text-emerald-800',
  cancelled: 'bg-rose-50 text-rose-700',
  superseded: 'bg-amber-50 text-amber-800',
  archived: 'bg-slate-100 text-slate-500',
};

const DEFAULT_DUTIES = [
  'मध्य प्रदेश में संस्था की कृषि एवं एग्रो विकास संबंधी गतिविधियों के समन्वय में सहयोग करना।',
  'किसानों, ग्रामीण परिवारों, महिलाओं एवं युवाओं के लिए कृषि आधारित प्रशिक्षण एवं मार्गदर्शन गतिविधियों की योजना बनाने में सहयोग करना।',
  'जैविक एवं प्राकृतिक खेती, मशरूम उत्पादन, नर्सरी विकास तथा गोबर आधारित स्वरोजगार गतिविधियों को प्रोत्साहित करने में सहयोग करना।',
  'जिला एवं ब्लॉक स्तर पर स्वयंसेवकों, प्रशिक्षकों और स्थानीय सहयोगियों के साथ समन्वय स्थापित करना।',
  'संस्था द्वारा संचालित गतिविधियों की प्रगति एवं आवश्यक जानकारी समय-समय पर मुख्य कार्यालय को उपलब्ध कराना।',
  'संस्था के नियमों, नीतियों, उद्देश्यों, पारदर्शिता एवं गरिमा का पालन करना।',
].join('\n');

const DEFAULT_TERMS = [
  'यह नियुक्ति पूर्णतः अवैतनिक एवं स्वैच्छिक है। इसके लिए कोई नियमित वेतन, मानदेय अथवा पारिश्रमिक देय नहीं होगा।',
  'भविष्य में किसी परियोजना या स्वीकृत बजट के अंतर्गत भुगतान आधारित अवसर उपलब्ध होने पर उस पर संस्था द्वारा अलग से निर्णय लिया जाएगा। इसकी कोई पूर्व गारंटी नहीं है।',
  'संस्था की पूर्व लिखित अनुमति के बिना आप संस्था की ओर से कोई वित्तीय प्रतिबद्धता, अनुबंध, नियुक्ति, धन-संग्रह अथवा कानूनी समझौता नहीं कर सकेंगे।',
  'संस्था के नाम, लोगो, दस्तावेजों एवं संसाधनों का उपयोग केवल अधिकृत संस्थागत कार्यों के लिए किया जाएगा।',
  'यह नियुक्ति संस्था के नियमों एवं सक्षम प्राधिकारी की स्वीकृति के अधीन होगी। संस्था आवश्यकता के अनुसार इस दायित्व की समीक्षा, संशोधन अथवा समाप्ति कर सकती है।',
  'आप अपने कार्यों एवं गतिविधियों के संबंध में संस्था के मुख्य कार्यालय को नियमित रूप से जानकारी एवं रिपोर्ट उपलब्ध कराएंगे।',
].join('\n');

const cls = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-[#12345A] focus:ring-2 focus:ring-[#12345A]/10';
const label = 'mb-1 block text-xs font-bold text-slate-600';

const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

const initialForm = () => ({
  issueDate: today(),
  refManual: '',
  name: '',
  designation: '',
  designationEn: '',
  department: '',
  location: 'मध्य प्रदेश, भारत',
  photoUrl: '',
  nature: 'unpaid',
  amount: '',
  duties: DEFAULT_DUTIES,
  terms: DEFAULT_TERMS,
  acceptance: true,
  signatoryName: 'Amit Kumar Pandey',
  signatoryDesignation: 'Secretary',
  language: 'hi',
});

// The issued PDF lives on the API host, so a stored "/api/files/…" path has to
// be made absolute before a browser on the site can open it.
const absoluteFileUrl = (url) => (!url ? '' : url.startsWith('http') ? url : `${API_BASE_URL}${url}`);

const natureOf = (f) => NATURES.find((x) => x.code === f.nature) || NATURES[0];
const postOf = (f) => [f.designation, f.department].filter(Boolean).join(', ');
const toLines = (value) => String(value || '').split('\n').map((s) => s.trim()).filter(Boolean);
const numbered = (items) => items.map((item, i) => `${i + 1}. ${item}`).join('\n');

function buildSubject(f) {
  if (f.language === 'en') {
    const post = f.designationEn || postOf(f) || 'the post mentioned above';
    return `Appointment as ${post}${f.department ? `, ${f.department}` : ''} on ${natureOf(f).en} terms.`;
  }
  return `${postOf(f) || 'उपरोक्त पद'} के पद पर ${natureOf(f).hi} नियुक्ति।`;
}

function hindiParas(f) {
  const post = postOf(f) || 'उपरोक्त पद';
  const enPart = f.designationEn ? ` (${f.designationEn})` : '';
  const duties = toLines(f.duties);
  const terms = toLines(f.terms);
  const paras = [
    `स्वास्तिक सृजन फाउंडेशन समिति को यह बताते हुए प्रसन्नता है कि संस्था के उद्देश्यों एवं ग्रामीण विकास, कृषि विकास तथा कौशल प्रशिक्षण संबंधी गतिविधियों को आगे बढ़ाने में आपके सहयोग और सहभागिता को ध्यान में रखते हुए आपको ${post}${enPart} के पद पर ${natureOf(f).full} रूप से नियुक्त किया जाता है।`,
  ];
  if (duties.length) {
    paras.push('इस दायित्व के अंतर्गत आपसे निम्नलिखित कार्यों में सहयोग की अपेक्षा की जाती है:');
    paras.push(numbered(duties));
  }
  if (terms.length) {
    paras.push('## नियुक्ति की शर्तें एवं नियम');
    paras.push(numbered(terms));
  }
  paras.push(`हमें आशा है कि आप अपनी जिम्मेदारी का निर्वहन निष्ठा, ईमानदारी, पारदर्शिता एवं सामाजिक प्रतिबद्धता के साथ करेंगे${f.department ? ` तथा ${f.department} में` : ' तथा'} संस्था के कृषि एवं ग्रामीण विकास संबंधी उद्देश्यों को आगे बढ़ाने में महत्वपूर्ण सहयोग प्रदान करेंगे।`);
  paras.push('आपके सफल कार्यकाल के लिए हार्दिक शुभकामनाएं।');
  return paras;
}

function englishParas(f) {
  const post = f.designationEn || postOf(f) || 'the post mentioned above';
  const duties = toLines(f.duties);
  const terms = toLines(f.terms);
  const paras = [
    `Swastik Srijan Foundation Samiti is pleased to appoint you as ${post}${f.department ? `, ${f.department}` : ''} on ${natureOf(f).en} terms, in recognition of the support you extend to the Foundation's rural development, agriculture and skill-training work.`,
  ];
  if (duties.length) {
    paras.push('Your duties in this role are:');
    paras.push(numbered(duties));
  }
  if (terms.length) {
    paras.push('## Terms and conditions');
    paras.push(numbered(terms));
  }
  paras.push('We hope you will discharge this responsibility with integrity, honesty, transparency and social commitment, and that you will contribute substantially to the Foundation\u2019s agricultural and rural development objectives.');
  paras.push('We wish you a successful tenure.');
  return paras;
}

function buildBody(f) {
  if (f.language === 'en') return englishParas(f).join('\n\n');
  if (f.language === 'both') return [...hindiParas(f), ...englishParas(f)].join('\n\n');
  return hindiParas(f).join('\n\n');
}

function buildAcceptance(f) {
  if (!f.acceptance) return null;
  // "श्री … जी" reads as an address; the acceptance sentence needs the bare name.
  const who = (f.name || '—').replace(/\s*जी\s*$/, '');
  return {
    title: f.language === 'en' ? 'Acceptance of Appointment' : 'नियुक्ति स्वीकृति',
    body: f.language === 'en'
      ? `I, ${who}, have read and accept the ${natureOf(f).en} appointment described above together with the duties and the terms and conditions set out in it.`
      : `मैं, ${who}, उपर्युक्त पद पर दी गई ${natureOf(f).full} एवं स्वैच्छिक नियुक्ति तथा उसमें उल्लिखित शर्तों एवं नियमों को पढ़कर स्वीकार करता हूँ।`,
    name: who,
    nameLabel: f.language === 'en' ? 'Name' : 'नाम',
    signLabel: f.language === 'en' ? 'Signature' : 'हस्ताक्षर',
    dateLabel: f.language === 'en' ? 'Date' : 'दिनांक',
  };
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
  const openedRef = useRef(false);
  // ?open=LTR-2026-0014 links straight to a saved letter, so a draft can be
  // finished from a bookmark or a chat message.
  const pendingOpen = useMemo(() => new URLSearchParams(window.location.search).get('open') || '', []);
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

  useEffect(() => {
    if (!pendingOpen || openedRef.current || !rows.length) return;
    const row = rows.find((r) => r.recordId === pendingOpen);
    if (row) { openedRef.current = true; openRow(row); }
  }, [rows, pendingOpen]);

  const payload = useMemo(() => ({
    category: 'LETTER',
    letterKind: 'appointment',
    nature: f.nature,
    designationEn: f.designationEn,
    duties: f.duties,
    terms: f.terms,
    photoUrl: f.photoUrl,
    heading: f.language === 'en' ? 'Appointment Letter' : `${natureOf(f).hi} नियुक्ति पत्र`,
    subject: buildSubject(f),
    body: buildBody(f),
    toName: f.name,
    toDesignation: f.designation,
    department: f.department,
    toOrg: '',
    toAddress: f.location,
    salutation: f.language === 'en' ? 'Dear Sir/Madam,' : 'महोदय,',
    closing: f.language === 'en' ? 'Yours sincerely,' : 'सादर,',
    signatoryName: f.signatoryName,
    signatoryDesignation: f.signatoryDesignation,
    signatoryMode: 'single',
    issueDate: f.issueDate,
    language: f.language,
    meetings: [],
    ...(f.refManual.trim() ? { referenceNo: f.refManual.trim() } : {}),
  }), [f]);

  const pdfForm = useMemo(() => ({
    ...payload,
    letterNo: f.refManual.trim() || (draft && draft.data && draft.data.referenceNo) || refPreview || '',
    date: f.issueDate,
    signature: f.signatoryName === SIGNATURE_HOLDER,
    seal: true,
    sealPosition: 'left',
    acceptance: buildAcceptance(f),
  }), [payload, draft, refPreview, f]);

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

  // Drafts written before this desk stored the fields keep their duties and terms
  // inside the body; recover them so reopening a draft never drops a clause.
  const recoverList = (body, startMarker, endMarker) => {
    const text = String(body || '');
    const from = text.indexOf(startMarker);
    if (from < 0) return '';
    const rest = text.slice(from + startMarker.length);
    const to = endMarker ? rest.indexOf(endMarker) : -1;
    const slice = to < 0 ? rest : rest.slice(0, to);
    return toLines(slice)
      .filter((line) => /^\d+[.)]\s+/.test(line))
      .map((line) => line.replace(/^\d+[.)]\s+/, '').trim())
      .join('\n');
  };

  const openRow = (r) => {
    const d = r.data || {};
    setF({
      ...initialForm(),
      issueDate: d.issueDate || d.letterDate || today(),
      refManual: d.referenceNo || '',
      name: d.toName || '',
      designation: d.toDesignation || '',
      designationEn: d.designationEn || '',
      department: d.department || d.toOrg || '',
      location: d.toAddress || '',
      photoUrl: d.photoUrl || '',
      nature: d.nature || 'unpaid',
      duties: d.duties || recoverList(d.body, 'सहयोग की अपेक्षा की जाती है:', 'नियुक्ति की शर्तें'),
      terms: d.terms || recoverList(d.body, 'नियुक्ति की शर्तें एवं नियम', 'हमें आशा है'),
      acceptance: true,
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
                  ? 'नाम, पद, नियुक्ति की प्रकृति, दायित्व, शर्तें एवं फोटो भरें — पत्र और नियुक्ति स्वीकृति की पर्ची तैयार हो जाएगी। जारी करते ही क्रमांक, पंजिका प्रविष्टि एवं PDF सुरक्षित हो जाएँगे।'
                  : 'Fill the name, post, nature, duties, terms and photograph — the letter and the acceptance slip are composed for you. Issuing files the number, the register entry and the PDF together.'}
              </p>
            </div>
          </div>
        </section>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(420px,0.9fr)]">
          <section className="min-w-0 space-y-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-black text-[#12345A]">{hindi ? 'नियुक्ति का विवरण' : 'Appointment details'}</h2>
                <p className="mt-1 text-xs text-slate-500">{hindi ? 'क्रमांक खाली छोड़ें तो सर्वर जारी करते समय देगा।' : 'Leave the number blank and the server assigns it on issue.'}</p>
              </div>
              <div className="flex items-center gap-2">
                {draft && <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold text-slate-600">{hindi ? 'मसौदा' : 'Draft'} · {draft.recordId}</span>}
                {viewing && <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-800">{hindi ? 'जारी' : 'Issued'} · {viewing.recordId}</span>}
                <button type="button" onClick={startNew} className="rounded-full border border-slate-200 px-3 py-1 text-[10px] font-bold text-[#12345A] hover:bg-slate-50">{hindi ? 'नया' : 'New'}</button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={label}>{hindi ? 'पत्र क्रमांक (वैकल्पिक)' : 'Reference number (optional)'}</label>
                <input className={cls + ' font-mono'} value={f.refManual} onChange={(e) => set('refManual', e.target.value)}
                  placeholder={refPreview ? `${refPreview} *` : 'SSF/HR/2026/015'} />
              </div>
              <div><label className={label}>{hindi ? 'दिनांक' : 'Date'}</label><input type="date" className={cls} value={f.issueDate} onChange={(e) => set('issueDate', e.target.value)} /></div>

              <div className="sm:col-span-2"><label className={label}>{hindi ? 'नाम' : 'Name'}</label><input className={cls} value={f.name} onChange={(e) => set('name', e.target.value)} placeholder={hindi ? 'जैसे: श्री राजीव पाण्डेय' : 'e.g. Mr. Rajeev Pandey'} /></div>
              <div><label className={label}>{hindi ? 'पद (हिंदी)' : 'Post (Hindi)'}</label><input className={cls} value={f.designation} onChange={(e) => set('designation', e.target.value)} placeholder="राज्य प्रमुख – एग्रो विकास एवं प्रशिक्षण" /></div>
              <div><label className={label}>{hindi ? 'पद (English, वैकल्पिक)' : 'Post (English, optional)'}</label><input className={cls} value={f.designationEn} onChange={(e) => set('designationEn', e.target.value)} placeholder="State Head – Agro Development & Training" /></div>
              <div><label className={label}>{hindi ? 'राज्य / विभाग' : 'State / department'}</label><input className={cls} value={f.department} onChange={(e) => set('department', e.target.value)} placeholder="मध्य प्रदेश" /></div>
              <div><label className={label}>{hindi ? 'सेवा में (पता)' : 'Address block'}</label><input className={cls} value={f.location} onChange={(e) => set('location', e.target.value)} /></div>

              <div>
                <label className={label}>{hindi ? 'नियुक्ति की प्रकृति' : 'Nature of appointment'}</label>
                <select className={cls} value={f.nature} onChange={(e) => set('nature', e.target.value)}>
                  {NATURES.map((n) => <option key={n.code} value={n.code}>{hindi ? n.full : n.en}</option>)}
                </select>
              </div>
              <div>
                <label className={label}>{hindi ? 'मानदेय (केवल सशुल्क में)' : 'Honorarium (paid only)'}</label>
                <input className={cls} value={f.amount} onChange={(e) => set('amount', e.target.value)} placeholder="5,000" disabled={f.nature !== 'paid'} />
              </div>

              <div className="sm:col-span-2">
                <label className={label}>{hindi ? 'फोटो URL (वैकल्पिक — प्रति ब्लॉक के पास छपेगी)' : 'Photo URL (optional)'}</label>
                <div className="flex items-center gap-2">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400"><ImageIcon size={16} /></span>
                  <input className={cls} value={f.photoUrl} onChange={(e) => set('photoUrl', e.target.value)} placeholder="/Teams_Images/rajeev_pandey.jpg" />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className={label}>{hindi ? 'दायित्व (एक पंक्ति में एक)' : 'Duties (one per line)'}</label>
                <textarea className={cls + ' min-h-[150px] resize-y leading-6'} value={f.duties} onChange={(e) => set('duties', e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <label className={label}>{hindi ? 'नियुक्ति की शर्तें एवं नियम (एक पंक्ति में एक)' : 'Terms and conditions (one per line)'}</label>
                <textarea className={cls + ' min-h-[170px] resize-y leading-6'} value={f.terms} onChange={(e) => set('terms', e.target.value)} />
              </div>

              <div className="flex items-center gap-2 sm:col-span-2">
                <input id="ssf-acceptance" type="checkbox" checked={f.acceptance} onChange={(e) => set('acceptance', e.target.checked)} className="h-4 w-4 rounded border-slate-300" />
                <label htmlFor="ssf-acceptance" className="text-xs font-bold text-slate-600">{hindi ? 'नियुक्ति स्वीकृति की पर्ची अलग पृष्ठ पर लगाएँ' : 'Attach the acceptance slip on its own sheet'}</label>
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
                  <option value="hi">हिंदी</option>
                  <option value="en">English</option>
                  <option value="both">हिंदी + English</option>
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
              <span className="text-[10px] font-bold text-slate-400">{f.acceptance ? '2 × A4' : '210 × 297 mm'}</span>
            </div>
            <div ref={previewRef} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              {sheet ? (
                <div style={{ height: A4_H_PX * scale * (f.acceptance ? 2.07 : 1), position: 'relative' }}>
                  <iframe
                    title="A4 preview"
                    src={sheet}
                    style={{ width: A4_W_PX, height: A4_H_PX * (f.acceptance ? 2.07 : 1), border: 0, transform: `scale(${scale})`, transformOrigin: 'top left' }}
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
                    <th className="px-2 py-2">{hindi ? 'कार्य' : 'Action'}</th>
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
                            {d.pdfUrl && <a href={absoluteFileUrl(d.pdfUrl)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-[#176447] hover:underline"><FileText size={13} /> PDF<ExternalLink size={11} /></a>}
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
