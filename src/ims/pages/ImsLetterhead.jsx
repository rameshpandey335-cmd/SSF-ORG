// SSF-IMS — Official Letterhead Studio.
//
// One place for every paper the Foundation puts its name on: pick the document
// family, write it, see the true A4 sheet, then either keep it as a draft or
// issue it. Issuing is the only action that spends a reference number, writes
// the Correspondence register entry and files the PDF.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FileSignature, Download, Printer, Eye, Save, FileText, Languages, Plus, Trash2,
  CheckCircle2, AlertTriangle, Loader2, X, Stamp, Send, Share2, MessageCircle, Mail,
  Ban, History, ExternalLink, Copy, Link2, Pencil, MoreVertical,
} from 'lucide-react';
import ImsLayout from '../ImsLayout';
import { useLang } from '../LangContext';
import { ims } from '../api';
import { API_BASE_URL } from '../../config/api';
import { PAGE_TITLE_ON_DARK } from '../ui';
import { LETTER_TYPES } from '../letterheadData';
import {
  downloadLetterPdf, previewLetterPdf, printLetterPdf, letterFileName, letterheadPreviewHtml,
  letterPdfBlob, shareLetterPdf, PAGE_W_MM, PAGE_H_MM, SIGNATURE_HOLDER,
} from '../letterheadPdf';

const CATEGORIES = [
  { code: 'NOTICE', en: 'Notice', hi: 'सूचना' },
  { code: 'LETTER', en: 'Letter', hi: 'पत्र' },
  { code: 'OFFICE-ORDER', en: 'Office Order', hi: 'कार्यालय आदेश' },
  { code: 'INVITATION', en: 'Invitation', hi: 'आमंत्रण' },
  { code: 'CIRCULAR', en: 'Circular', hi: 'परिपत्र' },
  { code: 'RESOLUTION', en: 'Resolution', hi: 'संकल्प' },
  { code: 'CERTIFICATE', en: 'Certificate', hi: 'प्रमाण पत्र' },
];
const SIGNATORIES = [
  { name: 'Ramesh Pandey', designation: 'President', hi: 'अध्यक्ष' },
  { name: 'Amit Kumar Pandey', designation: 'Secretary', hi: 'सचिव' },
  { name: 'Preeti Shukla', designation: 'Vice President', hi: 'उपाध्यक्ष' },
  { name: 'Divya Sharma', designation: 'Treasurer', hi: 'कोषाध्यक्ष' },
  { name: 'Kiran Pandey', designation: 'Joint Secretary', hi: 'संयुक्त सचिव' },
  { name: 'Other authorised signatory', designation: 'Authorised Signatory', hi: 'अधिकृत हस्ताक्षरकर्ता' },
];
const TRIO_NAME = 'President, Secretary & Treasurer';
const STATUS_TONE = {
  draft: 'bg-slate-100 text-slate-700',
  issued: 'bg-emerald-50 text-emerald-800',
  cancelled: 'bg-rose-50 text-rose-700',
  superseded: 'bg-amber-50 text-amber-800',
  archived: 'bg-slate-100 text-slate-500',
};
const cls = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-[#12345A] focus:ring-2 focus:ring-[#12345A]/10';
const label = 'mb-1 block text-xs font-bold text-slate-600';
const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

const initialLetter = () => ({
  category: 'NOTICE',
  issueDate: today(),
  letterType: LETTER_TYPES[0].en,
  toName: '', toDesignation: '', toOrg: '', toAddress: '', toEmail: '',
  heading: '', subject: '', salutation: 'आदरणीय महोदय / महोदया,', body: '', closing: '',
  enclosures: '', cc: '',
  meetings: [],
  signatoryName: 'Amit Kumar Pandey',
  signatoryDesignation: 'Secretary',
  signatoryMode: 'single',
  // The seal and the Secretary's scanned signature are what make the sheet
  // official; both are on unless the officer turns them off.
  signature: true,
  seal: true,
  sealPosition: 'left',
  dispatchMode: 'hand_delivery',
});

const rowToForm = (row) => {
  const d = (row && row.data) || {};
  return {
    ...initialLetter(),
    category: d.category || 'NOTICE',
    issueDate: row.issueDate || d.issueDate || today(),
    heading: d.heading || '',
    subject: d.subject || '',
    body: d.body || '',
    toName: d.toName || '', toDesignation: d.toDesignation || '', toOrg: d.toOrg || '',
    toAddress: d.toAddress || '', toEmail: d.toEmail || '',
    salutation: d.salutation || 'आदरणीय महोदय / महोदया,',
    closing: d.closing || '', enclosures: d.enclosures || '', cc: d.cc || '',
    meetings: Array.isArray(d.meetings) ? d.meetings : [],
    signatoryName: d.signatoryMode === 'trio' ? 'Amit Kumar Pandey' : (d.signatoryName || 'Amit Kumar Pandey'),
    signatoryDesignation: d.signatoryDesignation || 'Secretary',
    signatoryMode: d.signatoryMode === 'trio' ? 'trio' : 'single',
    seal: d.seal !== false,
    sealPosition: d.sealPosition || 'left',
  };
};

export default function ImsLetterhead() {
  const { lang } = useLang();
  const hindi = lang === 'hi';
  const [rows, setRows] = useState([]);
  const [f, setF] = useState(initialLetter);
  const [draft, setDraft] = useState(null);
  const [openRow, setOpenRow] = useState(null);
  const [pdfLang, setPdfLang] = useState('both');
  const [watermark, setWatermark] = useState(true);
  const [sheet, setSheet] = useState('');
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState(null);
  const [warnings, setWarnings] = useState([]);
  const [preview, setPreview] = useState(null);
  const [refPreview, setRefPreview] = useState('');
  const [customSignatoryName, setCustomSignatoryName] = useState('');
  const [lastIssued, setLastIssued] = useState(null);
  const [shareFor, setShareFor] = useState(null);
  const [deleteFor, setDeleteFor] = useState(null);
  const [rowMenu, setRowMenu] = useState(null);
  const [query, setQuery] = useState('');
  const [cancelFor, setCancelFor] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const editorRef = useRef(null);

  const set = (key, value) => setF((old) => ({ ...old, [key]: value }));
  const say = (text, tone) => setNotice({ text, tone: tone || 'ok' });
  const isTrio = f.signatoryMode === 'trio';
  const signatoryName = isTrio
    ? TRIO_NAME
    : (f.signatoryName === 'Other authorised signatory' ? customSignatoryName.trim() : f.signatoryName);
  const isSecretary = f.signatoryName === SIGNATURE_HOLDER && !isTrio;

  const payload = useMemo(() => ({
    category: f.category,
    heading: f.heading,
    subject: f.subject,
    body: f.body,
    toName: f.toName, toDesignation: f.toDesignation, toOrg: f.toOrg,
    toAddress: f.toAddress, toEmail: f.toEmail,
    salutation: f.salutation, closing: f.closing, enclosures: f.enclosures, cc: f.cc,
    signatoryName, signatoryDesignation: f.signatoryDesignation, signatoryMode: f.signatoryMode,
    issueDate: f.issueDate, language: pdfLang, meetings: f.meetings,
  }), [f, signatoryName, pdfLang]);

  const pdfForm = useMemo(() => ({
    ...payload,
    letterNo: (draft && draft.data && draft.data.referenceNo) || refPreview || '',
    date: f.issueDate,
    signature: isSecretary && f.signature === true,
    seal: f.seal !== false,
    sealPosition: f.sealPosition,
  }), [payload, draft, refPreview, f.issueDate, f.signature, f.seal, f.sealPosition, isSecretary]);

  const loadRows = useCallback(() => {
    ims.letters({ limit: 200 }).then((d) => setRows(d.records || [])).catch(() => setRows([]));
  }, []);
  useEffect(() => { loadRows(); }, [loadRows]);

  // The number is only a preview until the letter is reserved or issued.
  useEffect(() => {
    if (draft && draft.data && draft.data.referenceNo) { setRefPreview(draft.data.referenceNo); return undefined; }
    let alive = true;
    ims.letterNextReference(f.category, f.issueDate)
      .then((d) => { if (alive) setRefPreview(d.referenceNo || ''); })
      .catch(() => { if (alive) setRefPreview(''); });
    return () => { alive = false; };
  }, [f.category, f.issueDate, draft]);

  // Notice-period check against the seeded governance rules.
  useEffect(() => {
    let alive = true;
    const timer = setTimeout(() => {
      ims.letterCheck({ issueDate: f.issueDate, meetings: f.meetings })
        .then((d) => { if (alive) setWarnings(d.warnings || []); })
        .catch(() => { if (alive) setWarnings([]); });
    }, 350);
    return () => { alive = false; clearTimeout(timer); };
  }, [f.issueDate, f.meetings]);

  // Live A4 preview of the real sheet.
  useEffect(() => {
    let alive = true;
    const timer = setTimeout(async () => {
      try {
        const html = await letterheadPreviewHtml(pdfForm, { lang: pdfLang, watermark });
        if (!alive) return;
        const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
        setSheet((previous) => { if (previous) URL.revokeObjectURL(previous); return url; });
      } catch { /* the PDF buttons still work if the preview cannot render */ }
    }, 300);
    return () => { alive = false; clearTimeout(timer); };
  }, [pdfForm, pdfLang, watermark]);
  useEffect(() => () => { if (sheet) URL.revokeObjectURL(sheet); }, [sheet]);

  const validate = () => {
    if (!f.subject.trim() && !f.body.trim()) {
      say(hindi ? 'कृपया विषय या पत्र की सामग्री भरें।' : 'Please enter a subject or letter body.', 'warn');
      return false;
    }
    return true;
  };
  const run = async (key, task) => {
    if (!validate()) return;
    setBusy(key); setNotice(null);
    try { await task(); }
    catch (e) { say((hindi ? 'कार्य पूरा नहीं हुआ: ' : 'Action failed: ') + (e.message || 'Unknown error'), 'err'); }
    finally { setBusy(''); }
  };

  // Row actions work on a stored record, not on the sheet being edited, so they
  // must not be blocked by the "write something first" guard on the form.
  const runRow = async (key, task) => {
    setBusy(key); setNotice(null);
    try { await task(); }
    catch (e) { say((hindi ? 'कार्य पूरा नहीं हुआ: ' : 'Action failed: ') + (e.message || 'Unknown error'), 'err'); }
    finally { setBusy(''); }
  };

  const doPreview = () => run('preview', async () => {
    const result = await previewLetterPdf(pdfForm, { lang: pdfLang, watermark });
    if (result.opened) say(hindi ? 'PDF नए टैब में खुला है।' : 'PDF opened in a new tab.');
    else setPreview({ url: result.url });
  });
  const doDownload = () => run('download', () => downloadLetterPdf(pdfForm, { lang: pdfLang, watermark }));
  const doPrint = () => run('print', () => printLetterPdf(pdfForm, { lang: pdfLang, watermark }));

  const doSaveDraft = () => run('draft', async () => {
    const saved = draft ? await ims.letterUpdate(draft.id, payload) : await ims.letterDraft(payload);
    setDraft(saved);
    loadRows();
    say((hindi ? 'मसौदा सुरक्षित है: ' : 'Draft saved: ') + saved.recordId);
  });

  const doIssue = () => run('issue', async () => {
    const doc = draft ? await ims.letterUpdate(draft.id, payload) : await ims.letterDraft(payload);
    // Reserve first so the PDF on file carries the final number.
    const reserved = await ims.letterReserve(doc.id);
    const refNo = reserved.referenceNo;
    const finalForm = { ...pdfForm, letterNo: refNo };
    const blob = await letterPdfBlob(finalForm, { lang: pdfLang, watermark });
    const fileName = letterFileName(finalForm, pdfLang);
    const upload = await ims.uploadFiles(new File([blob], fileName, { type: 'application/pdf' }));
    const url = upload.files && upload.files[0] && upload.files[0].url;
    const result = await ims.letterIssue(doc.id, { attachmentUrl: url, mode: f.dispatchMode });
    setLastIssued({
      referenceNo: result.referenceNo,
      form: { ...finalForm, letterNo: result.referenceNo },
      pdfUrl: (result.communication && result.communication.attachmentUrl) || url || null,
    });
    setDraft(null);
    setOpenRow(null);
    loadRows();
    say((hindi ? 'पत्र जारी हो गया और पत्राचार पंजिका में दर्ज हो गया: ' : 'Letter issued and entered in the Correspondence register: ') + result.referenceNo);
  });

  // The issued PDF lives on the API host, so a stored "/api/files/…" path has to
  // be made absolute before it can be pasted into WhatsApp or a mail.
  const absolutePdfUrl = (url) => (!url ? '' : url.startsWith('http') ? url : `${API_BASE_URL}${url}`);
  const shareUrl = absolutePdfUrl((lastIssued && lastIssued.pdfUrl) || (openRow && openRow.fileUrl) || '');

  const copyLink = async (url) => {
    const full = absolutePdfUrl(url);
    if (!full) return;
    try {
      await navigator.clipboard.writeText(full);
      say(hindi ? 'PDF लिंक कॉपी हो गया — WhatsApp/ई-मेल में चिपका दें।' : 'PDF link copied — paste it into WhatsApp or an email.', 'ok');
    } catch {
      say(hindi ? 'कॉपी नहीं हुआ — नीचे दिख रहा लिंक दबाकर कॉपी करें।' : 'Copy blocked — tap the link shown below to copy it.', 'warn');
    }
  };

  const serialOf = useMemo(() => {
    const map = new Map();
    [...rows].reverse().forEach((row, i) => map.set(row.id, i + 1));
    return map;
  }, [rows]);

  // A dropdown anchored to the row keeps every action reachable on a phone,
  // where four separate icons would be squeezed off the table.
  const openRowMenu = (event, row) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const width = 210;
    const left = Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8));
    const top = rect.bottom + 250 > window.innerHeight ? Math.max(8, rect.top - 250) : rect.bottom + 6;
    setRowMenu({ row, top, left });
  };

  const shareRowVia = async (row, via) => {
    try {
      await shareLetterPdf(pdfFormFrom(row), { lang: pdfLang, via, pdfUrl: row.fileUrl || '' });
      setShareFor(null);
    } catch (e) { say((hindi ? 'साझा नहीं हो सका: ' : 'Could not share: ') + (e.message || ''), 'warn'); }
  };

  const doDelete = () => runRow('delete', async () => {
    const target = deleteFor;
    await ims.letterDelete(target.id);
    setDeleteFor(null);
    if (openRow && openRow.id === target.id) startNew();
    loadRows();
    say((hindi ? 'मसौदा हटा दिया गया: ' : 'Draft deleted: ') + target.recordId, 'ok');
  });

  const shareVia = async (via) => {
    const form = lastIssued ? lastIssued.form : pdfForm;
    // The issued PDF already sits on the server at a public URL, so WhatsApp
    // and e-mail carry a link that opens the real two-colour sheet — a mailto
    // cannot attach a file, and a chat window on a laptop cannot either.
    const pdfUrl = (lastIssued && lastIssued.pdfUrl) || (openRow && openRow.fileUrl) || '';
    try { await shareLetterPdf(form, { lang: pdfLang, via, pdfUrl }); }
    catch (e) { say((hindi ? 'साझा नहीं हो सका: ' : 'Could not share: ') + (e.message || ''), 'warn'); }
  };

  const pdfFormFrom = (row) => ({
    ...rowToForm(row),
    letterNo: (row.data || {}).referenceNo || '',
    date: row.issueDate,
  });

  const openLetter = (row) => {
    setOpenRow(row);
    setDraft(row.status === 'draft' ? row : null);
    setF(rowToForm(row));
    setLastIssued(row.status === 'issued'
      ? { referenceNo: (row.data || {}).referenceNo, form: pdfFormFrom(row), pdfUrl: row.fileUrl || '' }
      : null);
    if (typeof window !== 'undefined') editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const startNew = () => {
    setDraft(null); setOpenRow(null); setLastIssued(null);
    setF({ ...initialLetter(), category: f.category });
    setCustomSignatoryName('');
  };

  const doAmend = (row) => runRow('amend', async () => {
    const copy = await ims.letterAmend(row.id, {});
    setDraft(copy); setOpenRow(null); setF(rowToForm(copy));
    loadRows();
    say(hindi ? 'संशोधन हेतु नया मसौदा खुल गया। पुराना संस्करण सुरक्षित है।' : 'A new draft version is open. The issued version stays in the file.');
  });

  const doCancel = () => runRow('cancel', async () => {
    const row = cancelFor;
    if (!row) return;
    await ims.letterCancel(row.id, cancelReason.trim());
    setCancelFor(null); setCancelReason('');
    loadRows();
    say(hindi ? 'पत्र निरस्त के रूप में दर्ज है।' : 'The letter is recorded as cancelled.');
  });

  const chooseType = (name) => {
    const template = LETTER_TYPES.find((t) => t.en === name);
    setF((old) => ({
      ...old,
      letterType: name,
      subject: template ? (hindi ? template.subject.hi : template.subject.en) : old.subject,
      body: template ? (hindi ? template.body.hi : template.body.en) : old.body,
    }));
  };

  const addMeeting = () => setF((old) => ({
    ...old,
    meetings: [...old.meetings, { title: '', kind: 'committee', date: '', time: '', venue: '', purpose: '' }],
  }));
  const updateMeeting = (index, key, value) => setF((old) => ({
    ...old,
    meetings: old.meetings.map((m, i) => (i === index ? { ...m, [key]: value } : m)),
  }));
  const removeMeeting = (index) => setF((old) => ({
    ...old, meetings: old.meetings.filter((_, i) => i !== index),
  }));

  const visibleRows = useMemo(() => rows.filter((r) => {
    if (!query) return true;
    const d = r.data || {};
    return [d.referenceNo, d.subject, d.toOrg, d.toName, r.recordId, r.status]
      .join(' ').toLowerCase().includes(query.toLowerCase());
  }), [rows, query]);

  const readonly = !!(openRow && openRow.status !== 'draft');

  return (
    <ImsLayout active="letterhead">
      <div className="mx-auto max-w-[1500px] space-y-5">
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B1F3A] via-[#12345A] to-[#176447] p-6 text-white shadow-lg sm:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full border border-white/10" />
          <div className="relative flex items-start gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-white/15 bg-white/10 text-[#F7A814]"><FileSignature size={27} /></span>
            <div className="min-w-0 flex-1">
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[.15em]">SSF · Official Correspondence</div>
              <h1 className={PAGE_TITLE_ON_DARK + ' leading-tight'}>{hindi ? 'आधिकारिक पत्र एवं लेटरहेड' : 'Official Letterhead Studio'}</h1>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-white/75">
                {hindi
                  ? 'पत्र बनाएँ, A4 पर देखें, PDF डाउनलोड करें और जारी करते ही क्रमांक, पत्राचार पंजिका प्रविष्टि एवं PDF स्वतः सुरक्षित हो जाएँगे।'
                  : 'Compose, preview the true A4 sheet, download the PDF — and the moment you issue, the reference number, the Correspondence register entry and the PDF are filed together.'}
              </p>
            </div>
          </div>
          <div className="relative mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {CATEGORIES.map((c) => (
              <button key={c.code} type="button" onClick={() => set('category', c.code)}
                className={'rounded-xl border px-2.5 py-2.5 text-left transition ' + (f.category === c.code ? 'border-[#F7A814] bg-white text-[#12345A]' : 'border-white/20 bg-white/5 text-white hover:bg-white/10')}>
                <span className="block text-[11px] font-extrabold leading-tight">{hindi ? c.hi : c.en}</span>
                <span className="mt-0.5 block text-[9px] opacity-70">{c.code}</span>
              </button>
            ))}
          </div>
        </section>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(420px,0.9fr)]">
          <section ref={editorRef} className="min-w-0 space-y-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-black text-[#12345A]">{hindi ? 'पत्र का विवरण' : 'Letter details'}</h2>
                <p className="mt-1 text-xs text-slate-500">
                  {hindi ? 'क्रमांक जारी करते समय स्वतः दिया जाएगा।' : 'The reference number is assigned by the server when you issue.'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {draft && <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold text-slate-600">{hindi ? 'मसौदा' : 'Draft'} · {draft.recordId}</span>}
                <button type="button" onClick={startNew} className="rounded-full border border-slate-200 px-3 py-1 text-[10px] font-bold text-[#12345A] hover:bg-slate-50">{hindi ? 'नया पत्र' : 'New letter'}</button>
              </div>
            </div>

            {readonly && (
              <div className="flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
                <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                <span>{hindi ? 'यह जारी पत्र है और इसे बदला नहीं जा सकता। बदलाव के लिए "संशोधन" दबाएँ — पुराना संस्करण सुरक्षित रहेगा।' : 'This letter is issued and cannot be edited. Use "Amend" — the issued version stays in the file.'}</span>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={label}>{hindi ? 'संदर्भ क्रमांक' : 'Reference number'}</label>
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 font-mono text-sm text-[#12345A]">
                  {(draft && draft.data && draft.data.referenceNo) || (openRow && openRow.data && openRow.data.referenceNo) || (refPreview ? `${refPreview} *` : '—')}
                </div>
                <p className="mt-1 text-[10px] text-slate-400">
                  {refPreview && !(draft && draft.data && draft.data.referenceNo)
                    ? (hindi ? '* जारी करते समय यही क्रमांक मिलेगा' : '* this is the number you will get on issue')
                    : '\u00A0'}
                </p>
              </div>
              <div><label className={label}>{hindi ? 'दिनांक' : 'Date'}</label><input type="date" className={cls} value={f.issueDate} disabled={readonly} onChange={(e) => set('issueDate', e.target.value)} /></div>
              <div className="sm:col-span-2">
                <label className={label}>{hindi ? 'टेम्पलेट (विषय एवं सामग्री भर देगा)' : 'Template (fills subject and body)'}</label>
                <select className={cls} value={f.letterType} disabled={readonly} onChange={(e) => chooseType(e.target.value)}>
                  {LETTER_TYPES.map((t) => <option key={t.en} value={t.en}>{hindi ? t.hi : t.en}</option>)}
                </select>
              </div>
              <div><label className={label}>{hindi ? 'प्राप्तकर्ता का नाम' : 'Recipient name'}</label><input className={cls} value={f.toName} disabled={readonly} onChange={(e) => set('toName', e.target.value)} /></div>
              <div><label className={label}>{hindi ? 'पदनाम' : 'Designation'}</label><input className={cls} value={f.toDesignation} disabled={readonly} onChange={(e) => set('toDesignation', e.target.value)} /></div>
              <div><label className={label}>{hindi ? 'विभाग / संस्था' : 'Department / organisation'}</label><input className={cls} value={f.toOrg} disabled={readonly} onChange={(e) => set('toOrg', e.target.value)} /></div>
              <div><label className={label}>{hindi ? 'ई-मेल (साझा करने हेतु)' : 'Email (for sharing)'}</label><input className={cls} value={f.toEmail} disabled={readonly} onChange={(e) => set('toEmail', e.target.value)} /></div>
              <div className="sm:col-span-2"><label className={label}>{hindi ? 'पता (हर पंक्ति अलग छपेगी)' : 'Address (each line prints on its own line)'}</label><textarea className={cls + ' min-h-[70px] resize-y leading-6'} value={f.toAddress} disabled={readonly} onChange={(e) => set('toAddress', e.target.value)} /></div>
              <div className="sm:col-span-2"><label className={label}>{hindi ? 'शीर्षक (वैकल्पिक — विषय के ऊपर छपेगा)' : 'Heading (optional — prints above the subject)'}</label><input className={cls} value={f.heading} disabled={readonly} onChange={(e) => set('heading', e.target.value)} placeholder={hindi ? 'जैसे: ग्रामीण विकास एवं जनभागीदारी पहल' : 'e.g. Rural development and public participation'} /></div>
              <div className="sm:col-span-2"><label className={label}>{hindi ? 'विषय' : 'Subject'}</label><input className={cls} value={f.subject} disabled={readonly} onChange={(e) => set('subject', e.target.value)} /></div>
              <div className="sm:col-span-2"><label className={label}>{hindi ? 'संबोधन' : 'Salutation'}</label><input className={cls} value={f.salutation} disabled={readonly} onChange={(e) => set('salutation', e.target.value)} /></div>
              <div className="sm:col-span-2"><label className={label}>{hindi ? 'पत्र की सामग्री' : 'Letter body'}</label><textarea className={cls + ' min-h-[220px] resize-y leading-6'} value={f.body} disabled={readonly} onChange={(e) => set('body', e.target.value)} /></div>
              <div className="sm:col-span-2"><label className={label}>{hindi ? 'समापन टिप्पणी (बैठक कार्यक्रम के बाद छपेगी)' : 'Closing note (prints after the programme)'}</label><textarea className={cls + ' min-h-[110px] resize-y leading-6'} value={f.closing} disabled={readonly} onChange={(e) => set('closing', e.target.value)} /></div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#12345A]"><FileText size={16} />{hindi ? 'बैठक कार्यक्रम' : 'Meeting programme'}</h3>
                {!readonly && (
                  <button type="button" onClick={addMeeting} className="inline-flex items-center gap-1 rounded-lg border border-[#12345A] px-2.5 py-1.5 text-[11px] font-bold text-[#12345A] hover:bg-white">
                    <Plus size={13} />{hindi ? 'बैठक जोड़ें' : 'Add meeting'}
                  </button>
                )}
              </div>
              {!f.meetings.length && (
                <p className="text-xs text-slate-500">
                  {hindi ? 'सूचना में बैठकें जोड़ें — दिनांक, समय, स्थान और उद्देश्य PDF में सुंदर कार्यक्रम के रूप में आएँगे।' : 'Add meetings to a notice — date, time, venue and purpose are printed as a clean programme in the PDF.'}
                </p>
              )}
              <div className="space-y-3">
                {f.meetings.map((m, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 bg-white p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[11px] font-extrabold text-slate-500">#{i + 1}</span>
                      {!readonly && <button type="button" onClick={() => removeMeeting(i)} className="text-slate-400 hover:text-rose-600" title="Remove"><Trash2 size={14} /></button>}
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input className={cls} placeholder={hindi ? 'बैठक का नाम' : 'Meeting title'} value={m.title} disabled={readonly} onChange={(e) => updateMeeting(i, 'title', e.target.value)} />
                      <select className={cls} value={m.kind} disabled={readonly} onChange={(e) => updateMeeting(i, 'kind', e.target.value)}>
                        <option value="committee">{hindi ? 'प्रबंधकारिणी / संगठनात्मक' : 'Committee / organisational'}</option>
                        <option value="general_body">{hindi ? 'आम सभा / वार्षिक साधारण सभा' : 'General body / AGM'}</option>
                      </select>
                      <input type="date" className={cls} value={m.date} disabled={readonly} onChange={(e) => updateMeeting(i, 'date', e.target.value)} />
                      <input className={cls} placeholder={hindi ? 'समय (15:00)' : 'Time (15:00)'} value={m.time} disabled={readonly} onChange={(e) => updateMeeting(i, 'time', e.target.value)} />
                      <input className={cls + ' sm:col-span-2'} placeholder={hindi ? 'स्थान' : 'Venue'} value={m.venue} disabled={readonly} onChange={(e) => updateMeeting(i, 'venue', e.target.value)} />
                      <textarea className={cls + ' min-h-[64px] sm:col-span-2'} placeholder={hindi ? 'उद्देश्य' : 'Purpose'} value={m.purpose} disabled={readonly} onChange={(e) => updateMeeting(i, 'purpose', e.target.value)} />
                    </div>
                  </div>
                ))}
              </div>
              {warnings.length > 0 && (
                <div className="mt-3 space-y-2">
                  {warnings.map((w, i) => (
                    <div key={i} className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-900">
                      <AlertTriangle size={14} className="mt-0.5 shrink-0" /><span>{w.message}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className={label}>{hindi ? 'संलग्नक' : 'Enclosures'}</label><input className={cls} value={f.enclosures} disabled={readonly} onChange={(e) => set('enclosures', e.target.value)} /></div>
              <div className="sm:col-span-2"><label className={label}>{hindi ? 'प्रतिलिपि (CC) — हर प्रतिलिपि नई पंक्ति में' : 'Copy to (CC) — one per line'}</label><textarea className={cls + ' min-h-[70px] resize-y leading-6'} value={f.cc} disabled={readonly} onChange={(e) => set('cc', e.target.value)} /></div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-[#12345A]"><FileSignature size={16} />{hindi ? 'हस्ताक्षर एवं प्राधिकरण' : 'Signatory & authorisation'}</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={label}>{hindi ? 'हस्ताक्षरकर्ता' : 'Signatory'}</label>
                  <select className={cls} value={isTrio ? '__trio__' : f.signatoryName} disabled={readonly} onChange={(e) => {
                    if (e.target.value === '__trio__') { setF((old) => ({ ...old, signatoryMode: 'trio', signature: false })); return; }
                    const chosen = SIGNATORIES.find((s) => s.name === e.target.value);
                    setF((old) => ({ ...old, signatoryMode: 'single', signatoryName: e.target.value, signatoryDesignation: chosen ? chosen.designation : old.signatoryDesignation, signature: false }));
                  }}>
                    <option value="__trio__">{hindi ? '★ अध्यक्ष + सचिव + कोषाध्यक्ष (तीनों)' : '★ President + Secretary + Treasurer'}</option>
                    {SIGNATORIES.map((s) => <option key={s.name} value={s.name}>{s.name} — {hindi ? s.hi : s.designation}</option>)}
                  </select>
                </div>
                {!isTrio && (
                  <>
                    <div><label className={label}>{hindi ? 'पदनाम' : 'Designation'}</label><input className={cls} value={f.signatoryDesignation} disabled={readonly} onChange={(e) => set('signatoryDesignation', e.target.value)} /></div>
                    {f.signatoryName === 'Other authorised signatory' && <div><label className={label}>{hindi ? 'पूरा नाम' : 'Full name'}</label><input className={cls} value={customSignatoryName} disabled={readonly} onChange={(e) => setCustomSignatoryName(e.target.value)} /></div>}
                  </>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-3 text-sm">
                <label className="inline-flex items-center gap-2"><input type="checkbox" checked={f.signature === true && isSecretary} disabled={!isSecretary || readonly} onChange={(e) => set('signature', e.target.checked)} className="h-4 w-4 accent-[#12345A]" /><span className={!isSecretary ? 'text-slate-400' : 'text-slate-700'}>{hindi ? 'सचिव के हस्ताक्षर स्कैन' : 'Secretary signature scan'}</span></label>
                <label className="inline-flex items-center gap-2"><input type="checkbox" checked={f.seal !== false} disabled={readonly} onChange={(e) => set('seal', e.target.checked)} className="h-4 w-4 accent-[#12345A]" /><Stamp size={15} className="text-[#176447]" />{hindi ? 'संस्था की मुहर' : 'Organisation seal'}</label>
                <label className="inline-flex items-center gap-2"><input type="checkbox" checked={watermark} onChange={(e) => setWatermark(e.target.checked)} className="h-4 w-4 accent-[#12345A]" />{hindi ? 'हल्का वॉटरमार्क' : 'Faint watermark'}</label>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className={label}>{hindi ? 'पत्र की भाषा' : 'Letter language'}</label><select className={cls} value={pdfLang} onChange={(e) => setPdfLang(e.target.value)}><option value="both">Hindi + English</option><option value="hi">Hindi only</option><option value="en">English only</option></select></div>
              <div><label className={label}>{hindi ? 'भेजने का माध्यम' : 'Dispatch mode'}</label><select className={cls} value={f.dispatchMode} onChange={(e) => set('dispatchMode', e.target.value)}><option value="hand_delivery">By hand / हाथ से</option><option value="ordinary_post">Ordinary post</option><option value="registered_post">Registered post</option><option value="speed_post">Speed post</option><option value="email">Email</option><option value="whatsapp">WhatsApp</option></select></div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={!!busy} onClick={doPreview} className="inline-flex items-center gap-2 rounded-xl bg-[#12345A] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busy === 'preview' ? <Loader2 size={16} className="animate-spin" /> : <Eye size={16} />}{hindi ? 'पूर्वावलोकन' : 'Preview'}</button>
              <button type="button" disabled={!!busy} onClick={doDownload} className="inline-flex items-center gap-2 rounded-xl bg-[#176447] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busy === 'download' ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}{hindi ? 'PDF डाउनलोड' : 'Download PDF'}</button>
              <button type="button" disabled={!!busy} onClick={doPrint} className="inline-flex items-center gap-2 rounded-xl border border-[#12345A] px-4 py-2.5 text-sm font-bold text-[#12345A] disabled:opacity-50">{busy === 'print' ? <Loader2 size={16} className="animate-spin" /> : <Printer size={16} />}{hindi ? 'प्रिंट' : 'Print'}</button>
              {!readonly && <button type="button" disabled={!!busy} onClick={doSaveDraft} className="inline-flex items-center gap-2 rounded-xl bg-slate-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busy === 'draft' ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}{hindi ? 'मसौदा सुरक्षित' : 'Save draft'}</button>}
              {!readonly && <button type="button" disabled={!!busy} onClick={doIssue} className="inline-flex items-center gap-2 rounded-xl bg-[#F7A814] px-4 py-2.5 text-sm font-bold text-[#12345A] disabled:opacity-50">{busy === 'issue' ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}{hindi ? 'अंतिम रूप से जारी करें' : 'Final issue'}</button>}
              {readonly && <button type="button" disabled={!!busy} onClick={() => doAmend(openRow)} className="inline-flex items-center gap-2 rounded-xl bg-[#F7A814] px-4 py-2.5 text-sm font-bold text-[#12345A] disabled:opacity-50">{busy === 'amend' ? <Loader2 size={16} className="animate-spin" /> : <History size={16} />}{hindi ? 'संशोधन' : 'Amend'}</button>}
              {openRow && openRow.status !== 'cancelled' && <button type="button" disabled={!!busy} onClick={() => { setCancelFor(openRow); setCancelReason(''); }} className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-bold text-rose-700 disabled:opacity-50"><Ban size={16} />{hindi ? 'निरस्त' : 'Cancel letter'}</button>}
            </div>

            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 p-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-500"><Share2 size={14} />{hindi ? 'साझा करें' : 'Share'}</span>
              <button type="button" onClick={() => shareVia('whatsapp')} className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-3 py-1.5 text-[11px] font-bold text-white"><MessageCircle size={13} />WhatsApp</button>
              <button type="button" onClick={() => shareVia('email')} className="inline-flex items-center gap-1.5 rounded-lg bg-[#12345A] px-3 py-1.5 text-[11px] font-bold text-white"><Mail size={13} />Email</button>
              <button type="button" onClick={() => shareVia('native')} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-[11px] font-bold text-slate-700"><Share2 size={13} />{hindi ? 'PDF सहित साझा' : 'Share with PDF'}</button>
              <button type="button" disabled={!shareUrl} onClick={() => copyLink(shareUrl)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-[11px] font-bold text-slate-700 disabled:opacity-40"><Copy size={13} />{hindi ? 'लिंक कॉपी' : 'Copy link'}</button>
              <span className="text-[10px] text-slate-400">{hindi ? 'मोबाइल पर PDF फ़ाइल सीधे WhatsApp/ई-मेल में जाती है।' : 'On a phone the PDF itself is handed to WhatsApp or email.'}</span>
              {shareUrl && (
                <div className="w-full">
                  <a href={shareUrl} target="_blank" rel="noreferrer" className="inline-flex max-w-full items-center gap-1 truncate text-[10px] font-semibold text-[#176447] hover:underline"><Link2 size={11} className="shrink-0" /><span className="truncate">{shareUrl}</span></a>
                  <p className="mt-0.5 text-[10px] text-slate-400">{hindi ? 'यही लिंक किसी को भी भेज सकते हैं — बिना लॉगिन खुलता है।' : 'Anyone can open this link — no login needed.'}</p>
                </div>
              )}
            </div>

            {notice && <div role={notice.tone === 'err' || notice.tone === 'warn' ? 'alert' : 'status'} className={'flex items-start gap-2 rounded-xl px-4 py-3 text-sm font-semibold ' + (notice.tone === 'ok' ? 'bg-emerald-50 text-emerald-800' : notice.tone === 'warn' ? 'bg-amber-50 text-amber-900' : 'bg-red-50 text-red-800')}>{notice.tone === 'ok' ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> : <AlertTriangle size={16} className="mt-0.5 shrink-0" />}<span>{notice.text}</span></div>}
          </section>

          <div className="min-w-0 space-y-5">
            <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div><h2 className="flex items-center gap-2 text-base font-black text-[#12345A]"><FileText size={17} className="text-[#176447]" />{hindi ? 'A4 पूर्वावलोकन' : 'A4 preview'}</h2><p className="mt-1 text-xs text-slate-500">{PAGE_W_MM} × {PAGE_H_MM} mm · {hindi ? 'यही लेआउट PDF में जाता है' : 'the same sheet the PDF uses'}</p></div>
                <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-500">A4</span>
              </div>
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                {sheet ? <iframe title="SSF A4 letter preview" src={sheet} className="h-[560px] w-full border-0 sm:h-[780px]" /> : <div className="grid h-[560px] place-items-center text-slate-400 sm:h-[780px]"><Loader2 size={20} className="animate-spin" /></div>}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div><h2 className="text-base font-black text-[#12345A]">{hindi ? 'पत्र पंजिका' : 'Letter register'}</h2><p className="mt-1 text-xs text-slate-500">{hindi ? 'जारी पत्रों का स्थायी अभिलेख।' : 'The permanent record of every letter.'}</p></div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">{rows.length}</span>
              </div>
              <div className="relative mt-3"><FileText size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className={cls + ' pl-9'} value={query} onChange={(e) => setQuery(e.target.value)} placeholder={hindi ? 'क्रमांक, विषय या प्राप्तकर्ता खोजें' : 'Search reference, subject or recipient'} /></div>
              <div className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200">
                {visibleRows.map((r) => {
                  const d = r.data || {};
                  const when = r.issueDate || d.issueDate || '—';
                  return (
                    <div key={r.id} className="flex items-start gap-2 p-2.5 hover:bg-slate-50">
                      <span className="mt-0.5 w-6 shrink-0 text-center text-[11px] font-bold text-slate-400">{serialOf.get(r.id) || '—'}</span>
                      <button type="button" onClick={() => openLetter(r)} className="min-w-0 flex-1 text-left">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="text-xs font-bold text-[#12345A]">{d.referenceNo || r.recordId}</span>
                          <span className={'rounded-full px-2 py-0.5 text-[10px] font-bold ' + (STATUS_TONE[r.status] || 'bg-slate-100 text-slate-600')}>{r.status}</span>
                          <span className="text-[10px] font-semibold text-slate-400">{when}</span>
                        </div>
                        <div className="mt-0.5 line-clamp-2 text-[11px] text-slate-600">{d.subject || r.title || '—'}</div>
                        <div className="mt-0.5 font-mono text-[10px] text-slate-400">{r.recordId}</div>
                      </button>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {r.fileUrl && <a href={absolutePdfUrl(r.fileUrl)} target="_blank" rel="noreferrer" title={hindi ? 'PDF खोलें' : 'Open PDF'} className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-[#176447] hover:bg-emerald-50"><ExternalLink size={15} /></a>}
                        <button type="button" onClick={(event) => openRowMenu(event, r)} title={hindi ? 'और विकल्प' : 'More actions'} aria-haspopup="menu" className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"><MoreVertical size={16} /></button>
                      </div>
                    </div>
                  );
                })}
                {!visibleRows.length && <div className="p-5 text-center text-xs text-slate-400">{hindi ? 'अभी कोई पत्र नहीं।' : 'No letters yet.'}</div>}
              </div>
            </section>
          </div>
        </div>
      </div>

      {rowMenu && (
        <>
          <div className="fixed inset-0 z-[1150]" onClick={() => setRowMenu(null)} />
          <div role="menu" style={{ top: rowMenu.top, left: rowMenu.left }} className="fixed z-[1160] w-[210px] overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-2xl">
            <div className="border-b border-slate-100 px-3 pb-2 pt-1 text-[10px] font-bold text-slate-400">{(rowMenu.row.data && rowMenu.row.data.referenceNo) || rowMenu.row.recordId}</div>
            {rowMenu.row.fileUrl && (
              <a href={absolutePdfUrl(rowMenu.row.fileUrl)} target="_blank" rel="noreferrer" onClick={() => setRowMenu(null)} className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50"><ExternalLink size={14} className="text-[#176447]" />{hindi ? 'PDF खोलें' : 'Open PDF'}</a>
            )}
            {(rowMenu.row.status === 'draft' || rowMenu.row.status === 'issued') && (
              <button type="button" onClick={() => { const row = rowMenu.row; setRowMenu(null); if (row.status === 'draft') openLetter(row); else doAmend(row); }} className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50"><Pencil size={14} className="text-[#12345A]" />{rowMenu.row.status === 'draft' ? (hindi ? 'संपादित करें' : 'Edit draft') : (hindi ? 'संपादित करें (नया संस्करण)' : 'Edit — new version')}</button>
            )}
            {rowMenu.row.fileUrl && (
              <button type="button" onClick={() => { const row = rowMenu.row; setRowMenu(null); setShareFor(row); }} className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50"><Share2 size={14} className="text-[#176447]" />{hindi ? 'साझा करें' : 'Share'}</button>
            )}
            {rowMenu.row.fileUrl && (
              <button type="button" onClick={() => { const url = rowMenu.row.fileUrl; setRowMenu(null); copyLink(url); }} className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50"><Copy size={14} className="text-slate-500" />{hindi ? 'लिंक कॉपी करें' : 'Copy link'}</button>
            )}
            {(rowMenu.row.status === 'draft' || rowMenu.row.status === 'issued') && (
              <button type="button" onClick={() => { const row = rowMenu.row; setRowMenu(null); if (row.status === 'draft') setDeleteFor(row); else { setCancelFor(row); setCancelReason(''); } }} className="flex w-full items-center gap-2 border-t border-slate-100 px-3 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50"><Trash2 size={14} />{rowMenu.row.status === 'draft' ? (hindi ? 'मसौदा हटाएँ' : 'Delete draft') : (hindi ? 'पत्र निरस्त करें' : 'Cancel letter')}</button>
            )}
          </div>
        </>
      )}

      {shareFor && (
        <div className="fixed inset-0 z-[1200] grid place-items-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5">
            <h3 className="text-base font-black text-[#12345A]">{hindi ? 'यह पत्र साझा करें' : 'Share this letter'}</h3>
            <p className="mt-1 text-xs font-semibold text-slate-500">{(shareFor.data && shareFor.data.referenceNo) || shareFor.recordId}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => shareRowVia(shareFor, 'whatsapp')} className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-3 py-2 text-xs font-bold text-white"><MessageCircle size={14} />WhatsApp</button>
              <button type="button" onClick={() => shareRowVia(shareFor, 'email')} className="inline-flex items-center gap-1.5 rounded-lg bg-[#12345A] px-3 py-2 text-xs font-bold text-white"><Mail size={14} />Email</button>
              <button type="button" onClick={() => shareRowVia(shareFor, 'native')} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700"><Share2 size={14} />{hindi ? 'PDF सहित' : 'With PDF'}</button>
              <button type="button" onClick={() => copyLink(shareFor.fileUrl)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700"><Copy size={14} />{hindi ? 'लिंक कॉपी' : 'Copy link'}</button>
            </div>
            {shareFor.fileUrl ? (
              <a href={absolutePdfUrl(shareFor.fileUrl)} target="_blank" rel="noreferrer" className="mt-3 block truncate text-[10px] font-semibold text-[#176447] hover:underline">{absolutePdfUrl(shareFor.fileUrl)}</a>
            ) : (
              <p className="mt-3 text-[11px] text-slate-500">{hindi ? 'इस पत्र की PDF अभी अपलोड नहीं हुई।' : 'No PDF on file for this letter yet.'}</p>
            )}
            <div className="mt-4 flex justify-end"><button type="button" onClick={() => setShareFor(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600">{hindi ? 'बंद करें' : 'Close'}</button></div>
          </div>
        </div>
      )}

      {deleteFor && (
        <div className="fixed inset-0 z-[1200] grid place-items-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5">
            <h3 className="text-base font-black text-rose-700">{hindi ? 'मसौदा हटाएँ?' : 'Delete this draft?'}</h3>
            <p className="mt-1 text-xs text-slate-500">{hindi ? 'यह मसौदा पूरा हट जाएगा। जारी पत्र कभी नहीं हटते — उन्हें निरस्त किया जाता है।' : 'The draft is removed for good. Issued letters are never deleted — they are cancelled.'}</p>
            <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-600">{deleteFor.recordId}</p>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteFor(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600">{hindi ? 'वापस' : 'Back'}</button>
              <button type="button" disabled={busy === 'delete'} onClick={doDelete} className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{busy === 'delete' ? <Loader2 size={15} className="animate-spin" /> : (hindi ? 'हटाएँ' : 'Delete')}</button>
            </div>
          </div>
        </div>
      )}

      {cancelFor && (
        <div className="fixed inset-0 z-[1200] grid place-items-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5">
            <h3 className="text-base font-black text-[#12345A]">{hindi ? 'पत्र निरस्त करें' : 'Cancel this letter'}</h3>
            <p className="mt-1 text-xs text-slate-500">{hindi ? 'क्रमांक सुरक्षित रहेगा; कारण अभिलेख में दर्ज होगा।' : 'The number stays reserved and the reason is recorded.'}</p>
            <textarea className={cls + ' mt-3 min-h-[90px]'} value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} placeholder={hindi ? 'कारण लिखें' : 'Reason'} />
            <div className="mt-3 flex justify-end gap-2">
              <button type="button" onClick={() => setCancelFor(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600">{hindi ? 'वापस' : 'Back'}</button>
              <button type="button" disabled={!cancelReason.trim() || busy === 'cancel'} onClick={doCancel} className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{hindi ? 'निरस्त करें' : 'Cancel letter'}</button>
            </div>
          </div>
        </div>
      )}

      {preview && preview.url && (
        <div className="fixed inset-0 z-[1200] flex flex-col bg-black/70 p-3 sm:p-6">
          <div className="mb-2 flex items-center justify-between text-white"><span className="text-sm font-bold">{letterFileName(pdfForm, pdfLang)}</span><button type="button" onClick={() => { URL.revokeObjectURL(preview.url); setPreview(null); }} className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-sm font-bold"><X size={15} />{hindi ? 'बंद करें' : 'Close'}</button></div>
          <iframe title="SSF letter PDF" src={preview.url} className="min-h-0 w-full flex-1 rounded-xl bg-white" />
        </div>
      )}
    </ImsLayout>
  );
}
