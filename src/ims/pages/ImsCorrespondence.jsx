import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import * as Icons from 'lucide-react';
import ImsLayout from '../ImsLayout';
import { Card, PageHeader, Badge, Empty, Spinner, Button, Kpi, Tabs, Field2 } from '../ui';
import { useLang } from '../LangContext';
import { ims } from '../api';
import { API_BASE_URL } from '../../config/api';
import { exportRecordsExcel } from '../excel';
import { exportRecordsPdf } from '../pdf';

// ---- option lists (value + bilingual label) --------------------------------
const DIRECTION = [['outward', 'Outward', 'जावक'], ['inward', 'Inward', 'आवक']];
const TYPES = [
  ['official_email', 'Official Email', 'आधिकारिक ईमेल'],
  ['official_letter', 'Official Letter', 'आधिकारिक पत्र'],
  ['application', 'Application', 'आवेदन'],
  ['project_proposal', 'Project Proposal', 'परियोजना प्रस्ताव'],
  ['request_for_guidance', 'Request for Guidance', 'मार्गदर्शन हेतु अनुरोध'],
  ['funding_csr_proposal', 'Funding / CSR Proposal', 'निधि / सीएसआर प्रस्ताव'],
  ['collaboration_request', 'Collaboration Request', 'सहयोग अनुरोध'],
  ['reminder', 'Reminder', 'अनुस्मारक'],
  ['notice', 'Notice', 'सूचना'],
  ['reply', 'Reply', 'उत्तर'],
  ['other', 'Other', 'अन्य'],
];
const MODES = [
  ['email', 'Email', 'ईमेल'],
  ['speed_post', 'Speed Post', 'स्पीड पोस्ट'],
  ['registered_post', 'Registered Post', 'पंजीकृत डाक'],
  ['ordinary_post', 'Ordinary Post', 'साधारण डाक'],
  ['hand_delivery', 'Hand Delivery', 'हस्त वितरण'],
  ['online_portal', 'Online Portal', 'ऑनलाइन पोर्टल'],
  ['other', 'Other', 'अन्य'],
];
const DEPT_CATS = [
  ['central_government', 'Central Government', 'केंद्र सरकार'],
  ['state_government', 'State Government', 'राज्य सरकार'],
  ['district_administration', 'District Administration', 'जिला प्रशासन'],
  ['government_department', 'Government Department', 'सरकारी विभाग'],
  ['ngo_foundation', 'NGO / Foundation / Society', 'गैर-सरकारी संगठन / संस्था'],
  ['csr_corporate', 'CSR / Corporate', 'सीएसआर / कॉर्पोरेट'],
  ['bank_financial', 'Bank / Financial Institution', 'बैंक / वित्तीय संस्थान'],
  ['educational_institution', 'Educational Institution', 'शैक्षणिक संस्थान'],
  ['other', 'Other', 'अन्य'],
];
const DELIVERY = [
  ['draft', 'Draft', 'प्रारूप'], ['sent', 'Sent', 'भेजा गया'], ['delivered', 'Delivered', 'पहुँचा'],
  ['failed', 'Failed', 'विफल'], ['returned', 'Returned / Bounced', 'वापस / बाउंस'],
  ['unknown', 'Unknown', 'अज्ञात'], ['not_applicable', 'Not Applicable', 'लागू नहीं'],
];
const REPLY = [
  ['awaiting_reply', 'Awaiting Reply', 'उत्तर प्रतीक्षित'], ['reply_received', 'Reply Received', 'उत्तर प्राप्त'],
  ['no_reply', 'No Reply', 'कोई उत्तर नहीं'], ['not_required', 'Not Required', 'आवश्यक नहीं'],
];
const FOLLOWUP = [
  ['not_due', 'Not Due', 'देय नहीं'], ['due', 'Due', 'देय'], ['follow_up_done', 'Follow-up Done', 'अनुस्मारक किया'],
  ['closed', 'Closed', 'बंद'], ['not_required', 'Not Required', 'आवश्यक नहीं'],
];
const PRIORITY = [['normal', 'Normal', 'सामान्य'], ['important', 'Important', 'महत्वपूर्ण'], ['urgent', 'Urgent', 'अत्यावश्यक']];
const ACTION_STATUS = [['pending', 'Pending', 'लंबित'], ['in_progress', 'In Progress', 'प्रगतिरत'], ['completed', 'Completed', 'पूर्ण'], ['on_hold', 'On Hold', 'स्थगित']];
const APPROVAL_STATUS = [['not_required', 'Not Required', 'आवश्यक नहीं'], ['pending', 'Pending Approval', 'अनुमोदन लंबित'], ['approved', 'Approved', 'अनुमोदित'], ['rejected', 'Rejected', 'अस्वीकृत']];
const REGISTER_COLS = [
  'recordId', 'referenceNo', 'fileNo', 'correspondenceDate', 'direction', 'status',
  'department', 'recipient', 'sender', 'senderEmail', 'toEmails', 'ccEmails',
  'subject', 'mode', 'communicationType', 'deliveryStatus', 'replyStatus',
  'followUpDate', 'followUpStatus', 'actionStatus', 'assignedToName', 'dueDate',
  'closureRemarks', 'messageId', 'createdAt',
];

const labelOf = (list, value, lang) => {
  const f = list.find((x) => x[0] === value);
  if (!f) return value || '—';
  return lang === 'hi' ? f[2] : f[1];
};

export default function ImsCorrespondence() {
  const { t, lang } = useLang();
  const navigate = useNavigate();
  const search = useSearch({ from: '/ims/correspondence' });
  const tab = (search && search.tab) || 'dashboard';
  const setTab = (id) => navigate({ to: '/ims/correspondence', search: id === 'dashboard' ? {} : { tab: id } });

  const [stats, setStats] = useState(null);
  const [rows, setRows] = useState(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const pageSize = 100;
  const [err, setErr] = useState('');
  const [drawer, setDrawer] = useState(null); // {mode, initial}
  const [viewing, setViewing] = useState(null);
  const [replies, setReplies] = useState(null);
  const gmailFileRef = useRef(null);
  const [gmailImporting, setGmailImporting] = useState(false);
  const [gmailSyncing, setGmailSyncing] = useState(false);
  const [gmailImportSummary, setGmailImportSummary] = useState('');
  const [gmailImportErrors, setGmailImportErrors] = useState([]);

  const [filters, setFilters] = useState({ search: '', fromDate: '', toDate: '', direction: '', deliveryStatus: '', replyStatus: '', fileNo: '', actionStatus: '', overdueOnly: '' });
  const direction = tab === 'outward' ? 'outward' : tab === 'inward' ? 'inward' : '';

  const [nonce, setNonce] = useState(0);

  const loadStats = useCallback(() => {
    ims.corrDashboard().then(setStats).catch(() => setStats(null));
  }, []);

  const softRefresh = useCallback(() => {
    loadStats();
    setNonce((n) => n + 1);
  }, [loadStats]);

  useEffect(() => { loadStats(); }, [loadStats]);
  useEffect(() => { setPage(0); }, [tab]);
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') softRefresh();
    }, 60000);
    return () => clearInterval(id);
  }, [softRefresh]);

  useEffect(() => {
    if (!['all', 'outward', 'inward', 'closed'].includes(tab)) return;
    let alive = true;
    (async () => {
      try {
        const params = { limit: pageSize, offset: page * pageSize, ...filters };
        if (direction) params.direction = direction;
        if (tab === 'closed') params.status = 'closed';
        for (const k of Object.keys(params)) if (params[k] === '') delete params[k];
        const r = await ims.corrList(params);
        if (alive) { setRows(r.records || []); setTotal(r.total || 0); setErr(''); }
      } catch (e) { if (alive) { setErr(e.message); setRows([]); } }
    })();
    return () => { alive = false; };
  }, [tab, direction, filters, nonce, page]);

  const refresh = () => { setPage(0); softRefresh(); };

  const closeRecord = async (r) => {
    const remarks = prompt(lang === 'hi' ? 'समापन टिप्पणी (वैकल्पिक)' : 'Closure remarks (optional)');
    if (remarks === null) return;
    try {
      await ims.update('communications', r.id, {
        status: 'closed',
        closedAt: new Date().toISOString(),
        closureRemarks: remarks || 'Closed',
        replyStatus: r.replyStatus === 'awaiting_reply' ? 'reply_received' : (r.replyStatus || 'not_required'),
        followUpStatus: 'closed',
        actionStatus: 'completed',
      });
      refresh();
    } catch (e) { setErr(e.message); }
  };

  const exportRegister = async () => {
    try {
      const params = { limit: 1000, ...filters };
      if (direction) params.direction = direction;
      if (tab === 'closed') params.status = 'closed';
      if (tab === 'pending') params.replyStatus = 'awaiting_reply';
      if (tab === 'followup') params.followUpStatus = 'due';
      for (const k of Object.keys(params)) if (params[k] === '') delete params[k];
      const d = await ims.corrList(params);
      const records = d.records || [];
      if (!records.length) { setErr(lang === 'hi' ? 'डाउनलोड के लिए कोई रिकॉर्ड नहीं' : 'No records to download'); return; }
      const label = tab === 'outward' ? 'Outward Register'
        : tab === 'inward' ? 'Inward Register'
        : tab === 'closed' ? 'Closed Communications'
        : tab === 'pending' ? 'Pending Replies'
        : tab === 'followup' ? 'Follow-up'
        : 'All Communications';
      await exportRecordsExcel({ title: label, records, columns: REGISTER_COLS, sheetName: label });
    } catch (e) { setErr(e.message); }
  };

  const importGmailFile = async (event) => {
    const file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (!file) return;
    setGmailImporting(true); setErr(''); setGmailImportSummary(''); setGmailImportErrors([]);
    try {
      const parsed = JSON.parse(await file.text());
      const records = Array.isArray(parsed) ? parsed : parsed.records;
      if (!Array.isArray(records)) throw new Error('JSON file must contain an array or { records: [...] }.');
      const result = await ims.corrGmailImport(records);
      setGmailImportSummary(`Gmail import: ${result.inserted || 0} added, ${result.skipped || 0} duplicates skipped, ${result.failed || 0} failed, ${result.linkFailed || 0} reply links need review.`);
      setGmailImportErrors(Array.isArray(result.errors) ? result.errors : []);
      refresh();
    } catch (e) { setErr(e.message || 'Gmail import failed.'); }
    finally { setGmailImporting(false); }
  };

  const syncGmail = async () => {
    setGmailSyncing(true); setErr(''); setGmailImportSummary(''); setGmailImportErrors([]);
    try {
      const result = await ims.corrGmailSync({ days: 3650, limit: 500 });
      if (result.busy) {
        setGmailImportSummary(lang === 'hi' ? 'Gmail सिंक पहले से चल रहा है — थोड़ी देर बाद देखें।' : 'Gmail sync is already running — check again shortly.');
        return;
      }
      const errors = [
        ...(Array.isArray(result.errors) ? result.errors : []),
        ...(Array.isArray(result.folderErrors) ? result.folderErrors : []),
      ];
      setGmailImportSummary(`Gmail sync: ${result.scanned || 0} scanned, ${result.inserted || 0} added, ${result.skipped || 0} duplicates skipped, ${result.failed || 0} failed.`);
      setGmailImportErrors(errors);
      refresh();
    } catch (e) { setErr(e.message || 'Gmail sync failed.'); }
    finally { setGmailSyncing(false); }
  };

  const openReplies = async (row) => {
    setViewing(row); setReplies(null);
    try { const d = await ims.corrReplies(row.id); setReplies(d.replies || []); } catch { setReplies([]); }
  };

  const tabs = [
    { id: 'dashboard', en: 'Dashboard', hi: 'डैशबोर्ड' },
    { id: 'all', en: 'All Communications', hi: 'सभी पत्राचार', count: stats && stats.total },
    { id: 'outward', en: 'Outward Register', hi: 'जावक रजिस्टर', count: stats && stats.outward },
    { id: 'inward', en: 'Inward Register', hi: 'आवक रजिस्टर', count: stats && stats.inward },
    { id: 'pending', en: 'Pending Replies', hi: 'प्रतीक्षित उत्तर', count: stats && stats.awaitingReplies },
    { id: 'followup', en: 'Follow-up', hi: 'अनुसरण', count: stats && stats.followUpDue },
    { id: 'closed', en: 'Closed', hi: 'बंद', count: stats && stats.closed },
    { id: 'files', en: 'Subject Files', hi: 'विषय फाइलें' },
    { id: 'reports', en: 'Reports', hi: 'रिपोर्ट' },
  ];

  return (
    <ImsLayout active="communications">
      <PageHeader
        title={lang === 'hi' ? 'पत्राचार एवं संचार प्रबंधन' : 'Correspondence & Communication Management'}
        subtitle={lang === 'hi' ? 'एक ही मास्टर सिस्टम में जावक एवं आवक पत्राचार' : 'One master system for all outward and inward correspondence'}
        actions={<>
          <Button icon="RotateCw" variant="ghost" onClick={softRefresh}>
            {lang === 'hi' ? 'रिफ़्रेश' : 'Refresh'}
          </Button>
          <Button icon="RefreshCw" variant="ghost" disabled={gmailSyncing} onClick={syncGmail}>
            {gmailSyncing ? (lang === 'hi' ? 'सिंक हो रहा है…' : 'Syncing…') : (lang === 'hi' ? 'Gmail सिंक' : 'Sync Gmail')}
          </Button>
          <input ref={gmailFileRef} type="file" accept=".json,application/json" className="hidden" onChange={importGmailFile} />
          <Button icon="Upload" variant="ghost" disabled={gmailImporting} onClick={() => gmailFileRef.current?.click()}>
            {gmailImporting ? (lang === 'hi' ? 'आयात हो रहा है…' : 'Importing…') : (lang === 'hi' ? 'Gmail डेटा आयात' : 'Import Gmail Data')}
          </Button>
          <Button icon="Table2" variant="ghost" onClick={exportRegister}>
            {lang === 'hi' ? 'Excel डाउनलोड' : 'Download Excel'}
          </Button>
          <Button icon="Plus" onClick={() => setDrawer({ mode: 'create', initial: direction ? { direction } : {} })}>
            {lang === 'hi' ? 'नई प्रविष्टि' : 'New Entry'}
          </Button>
        </>}
      />
      <p className="mb-2 text-xs text-slate-500">
        {lang === 'hi'
          ? 'यह पेज हर 60 सेकंड में अपने आप रिफ़्रेश होता है; Gmail सिंक हर 5 मिनट में चलता है। तुरंत जाँच के लिए Gmail सिंक दबाएँ।'
          : 'This page refreshes automatically every 60 seconds; Gmail sync runs every 5 minutes. Press Sync Gmail for an immediate check.'}
      </p>
      <Tabs tabs={tabs} value={tab} onChange={setTab} />
      {err && <Card className="mb-3 border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{err}</Card>}
      {gmailImportSummary && <Card className="mb-3 border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{gmailImportSummary}</Card>}
      {gmailImportErrors.length > 0 && (
        <Card className="mb-3 border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          <p className="font-semibold">
            {lang === 'hi'
              ? `${gmailImportErrors.length} पंक्ति आयात नहीं हुई — कारण:`
              : `${gmailImportErrors.length} row(s) not imported — reason:`}
          </p>
          <ul className="mt-1 max-h-40 list-disc overflow-auto pl-5">
            {gmailImportErrors.slice(0, 25).map((e, i) => (
              <li key={i}>{lang === 'hi' ? 'पंक्ति' : 'Row'} {(e.row ?? i) + 1}: {e.message}</li>
            ))}
          </ul>
          {gmailImportErrors.length > 25 && <p className="mt-1 text-xs">…{gmailImportErrors.length - 25} {lang === 'hi' ? 'और' : 'more'}</p>}
        </Card>
      )}

      {tab === 'dashboard' && <Dashboard stats={stats} onOpen={(id) => setTab(id)} lang={lang} />}
      {['all', 'outward', 'inward', 'closed'].includes(tab) && (
        <Register
          rows={rows} total={total} lang={lang} t={t}
          filters={filters} setFilters={setFilters} page={page} setPage={setPage} pageSize={pageSize}
          onView={openReplies} onEdit={(r) => setDrawer({ mode: 'edit', initial: r })} onClose={closeRecord}
          onReply={(r) => setDrawer({ mode: 'create', initial: { direction: 'inward', linkedOutwardId: r.id, linkedOutwardRef: r.referenceNo || r.recordId, department: r.department || r.recipient || '', subject: `Re: ${r.subject || ''}` } })}
          onUpdated={refresh} onError={setErr}
          onArchive={async (r) => {
            if (!confirm(`${lang === 'hi' ? 'हटाएँ / संग्रह करें' : 'Delete / Archive'}: ${r.referenceNo || r.recordId}?`)) return;
            try { await ims.archive('communications', r.id); refresh(); } catch (e) { setErr(e.message); }
          }}
        />
      )}
      {['pending', 'followup'].includes(tab) && (
        <FollowUp scope={tab === 'pending' ? 'pending' : 'due'} lang={lang}
          onView={openReplies} onEdit={(r) => setDrawer({ mode: 'edit', initial: r })} onClose={closeRecord} refresh={refresh} />
      )}
      {tab === 'files' && <SubjectFiles key={nonce} lang={lang} onView={openReplies} onEdit={(r) => setDrawer({ mode: 'edit', initial: r })} />}
      {tab === 'reports' && <Reports lang={lang} />}

      {drawer && (
        <CorrespondenceDrawer
          mode={drawer.mode} initial={drawer.initial} lang={lang} t={t}
          onClose={() => setDrawer(null)}
          onSaved={() => { setDrawer(null); refresh(); }}
        />
      )}
      {viewing && (
        <ViewDrawer row={viewing} replies={replies} lang={lang} t={t}
          onClose={() => { setViewing(null); setReplies(null); }}
          onEdit={() => { setDrawer({ mode: 'edit', initial: viewing }); setViewing(null); }}
          onLinked={refresh} />
      )}
    </ImsLayout>
  );
}

// ---- Dashboard -------------------------------------------------------------
function Dashboard({ stats, onOpen, lang }) {
  const cards = [
    ['total', 'Total Communications', 'कुल पत्राचार', 'Inbox', 'navy'],
    ['outward', 'Total Outward', 'कुल जावक', 'Send', 'orange'],
    ['inward', 'Total Inward', 'कुल आवक', 'Inbox', 'blue'],
    ['awaitingReplies', 'Awaiting Replies', 'प्रतीक्षित उत्तर', 'Clock', 'amber'],
    ['repliesReceived', 'Replies Received', 'प्राप्त उत्तर', 'MailCheck', 'green'],
    ['failed', 'Failed / Bounced', 'विफल / बाउंस', 'AlertTriangle', 'red'],
    ['followUpDue', 'Follow-up Due', 'अनुसरण देय', 'BellRing', 'amber'],
    ['closed', 'Closed', 'बंद', 'CheckCircle2', 'slate'],
  ];
  if (!stats) return <Spinner />;
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map(([key, en, hi, icon, tone]) => (
        <button key={key} className="text-left" onClick={() => onOpen(key === 'total' ? 'all' : key === 'outward' ? 'outward' : key === 'inward' ? 'inward' : key === 'awaitingReplies' ? 'pending' : key === 'followUpDue' ? 'followup' : key === 'closed' ? 'closed' : 'all')}>
          <Kpi icon={icon} tone={tone} label={lang === 'hi' ? hi : en} value={stats[key] ?? 0} />
        </button>
      ))}
    </div>
  );
}

// ---- Register table + filters ---------------------------------------------
function Register({ rows, total, lang, t, filters, setFilters, page, setPage, pageSize, onView, onEdit, onReply, onClose, onArchive, onUpdated, onError }) {
  const L = (en, hi) => (lang === 'hi' ? hi : en);
  const [savingId, setSavingId] = useState(null);
  const selectCls = 'w-full max-w-[150px] rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 focus:border-[#12345A] focus:outline-none disabled:opacity-50';
  const timeOf = (r) => {
    const value = r.sentAt || r.receivedAt;
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    const hasTime = d.getUTCHours() || d.getUTCMinutes() || d.getUTCSeconds();
    return hasTime ? d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '';
  };
  const quickUpdate = async (row, patch) => {
    setSavingId(row.id);
    try {
      const payload = { ...patch };
      if (patch.status === 'closed') {
        payload.closedAt = new Date().toISOString();
        payload.closureRemarks = row.closureRemarks || 'Closed from register';
        payload.followUpStatus = 'closed';
        payload.actionStatus = 'completed';
        if (row.replyStatus === 'awaiting_reply') payload.replyStatus = 'reply_received';
      }
      if (patch.status === 'active') {
        payload.closedAt = null;
        payload.closureRemarks = '';
      }
      if (patch.followUpStatus === 'due' && !row.followUpDate) {
        payload.followUpDate = new Date().toISOString().slice(0, 10);
      }
      await ims.update('communications', row.id, payload);
      if (onUpdated) onUpdated();
    } catch (e) {
      if (onError) onError(e.message || 'Update failed');
    } finally {
      setSavingId(null);
    }
  };
  const set = (k, v) => { setPage(0); setFilters((f) => ({ ...f, [k]: v })); };
  const setYear = (year) => {
    const end = year === new Date().getFullYear() ? new Date().toISOString().slice(0, 10) : `${year}-12-31`;
    setPage(0);
    setFilters((f) => ({ ...f, fromDate: `${year}-01-01`, toDate: end }));
  };
  const clearDates = () => { setPage(0); setFilters((f) => ({ ...f, fromDate: '', toDate: '' })); };
  const thisYear = new Date().getFullYear();
  const years = [thisYear, thisYear - 1, thisYear - 2, thisYear - 3];
  const activeYear = years.find((y) => filters.fromDate === `${y}-01-01`);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const chip = (on) => `rounded-full border px-2.5 py-1 text-[11px] font-semibold ${on ? 'border-[#12345A] bg-[#12345A] text-white' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`;
  const from = (r) => r.senderEmail || '—';
  const to = (r) => r.toEmails || r.recipientEmail || '—';
  return (
    <>
      <Card className="mb-3 p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{L('Filters (optional)', 'फ़िल्टर (वैकल्पिक)')}</span>
          <span className="text-[11px] text-slate-400">{L('Leave empty to show all', 'खाली = सभी दिखाएँ')}</span>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
          <input value={filters.search} onChange={(e) => set('search', e.target.value)}
            placeholder={lang === 'hi' ? 'संदर्भ / विभाग / विषय / ईमेल खोजें' : 'Search reference / dept / subject / email'}
            className={inputCls + ' lg:col-span-2'} />
          <input type="date" value={filters.fromDate} onChange={(e) => set('fromDate', e.target.value)} className={inputCls} title={lang === 'hi' ? 'से' : 'From'} />
          <input type="date" value={filters.toDate} onChange={(e) => set('toDate', e.target.value)} className={inputCls} title={lang === 'hi' ? 'तक' : 'To'} />
          <select value={filters.deliveryStatus} onChange={(e) => set('deliveryStatus', e.target.value)} className={inputCls}>
            <option value="">{lang === 'hi' ? 'डिलीवरी स्थिति' : 'Delivery Status'}</option>
            {DELIVERY.map((o) => <option key={o[0]} value={o[0]}>{lang === 'hi' ? o[2] : o[1]}</option>)}
          </select>
          <select value={filters.replyStatus} onChange={(e) => set('replyStatus', e.target.value)} className={inputCls}>
            <option value="">{lang === 'hi' ? 'उत्तर स्थिति' : 'Reply Status'}</option>
            {REPLY.map((o) => <option key={o[0]} value={o[0]}>{lang === 'hi' ? o[2] : o[1]}</option>)}
          </select>
          <input value={filters.fileNo || ''} onChange={(e) => set('fileNo', e.target.value)} placeholder={L('Subject File No.', 'विषय फाइल क्रमांक')} className={inputCls} />
          <select value={filters.actionStatus || ''} onChange={(e) => set('actionStatus', e.target.value)} className={inputCls}>
            <option value="">{L('Action Status', 'कार्य स्थिति')}</option>
            {ACTION_STATUS.map((o) => <option key={o[0]} value={o[0]}>{lang === 'hi' ? o[2] : o[1]}</option>)}
          </select>
          <select value={filters.overdueOnly || ''} onChange={(e) => set('overdueOnly', e.target.value)} className={inputCls}>
            <option value="">{L('All due dates', 'सभी नियत तिथियाँ')}</option>
            <option value="true">{L('Overdue actions only', 'केवल अवधि-पार कार्य')}</option>
          </select>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{L('Year', 'वर्ष')}</span>
          <button onClick={clearDates} className={chip(!activeYear && !filters.fromDate && !filters.toDate)}>{L('All', 'सभी')}</button>
          {years.map((y) => <button key={y} onClick={() => setYear(y)} className={chip(activeYear === y)}>{y}</button>)}
        </div>
      </Card>

      {!rows && <Spinner />}
      {rows && rows.length === 0 && <Card><Empty /></Card>}
      {rows && rows.length > 0 && (
        <Card className="overflow-hidden">
          <div className="border-b border-slate-100 bg-slate-50 px-4 py-2 text-xs text-slate-500">
            {L('Latest date first. S.No. is the row number; Reference No. is permanent. Change Direction, Record Status, Delivery, Reply, Follow-up or Action Status directly from the dropdowns.', 'नवीनतम दिनांक पहले। S.No. पंक्ति संख्या है; Reference No. स्थायी है। दिशा, रिकॉर्ड स्थिति, डिलीवरी, उत्तर, अनुसरण या कार्य स्थिति सीधे ड्रॉपडाउन से बदलें।')}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1500px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-500">
                  <th className="px-3 py-2.5 font-semibold">S.No.</th>
                  <th className="px-3 py-2.5 font-semibold">Reference No.</th>
                  <th className="px-3 py-2.5 font-semibold">File No.</th>
                  <th className="px-3 py-2.5 font-semibold">Date</th>
                  <th className="px-3 py-2.5 font-semibold">Direction</th>
                  <th className="px-3 py-2.5 font-semibold">Record Status</th>
                  <th className="px-3 py-2.5 font-semibold">Department / Organization</th>
                  <th className="px-3 py-2.5 font-semibold">From Email</th>
                  <th className="px-3 py-2.5 font-semibold">To Email</th>
                  <th className="px-3 py-2.5 font-semibold">Subject</th>
                  <th className="px-3 py-2.5 font-semibold">Mode</th>
                  <th className="px-3 py-2.5 font-semibold">Delivery</th>
                  <th className="px-3 py-2.5 font-semibold">Reply</th>
                  <th className="px-3 py-2.5 font-semibold">Follow-up</th>
                  <th className="px-3 py-2.5 font-semibold">Action Status</th>
                  <th className="px-3 py-2.5 font-semibold">Linked Reference</th>
                  <th className="px-3 py-2.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r, i) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 text-slate-500">{page * pageSize + i + 1}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono text-xs text-slate-600">{r.referenceNo || r.recordId}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono text-xs text-slate-600">{r.fileNo || '—'}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-slate-600">
                      <span>{r.correspondenceDate || '—'}</span>
                      {timeOf(r) && <span className="block text-[10px] text-slate-400">{timeOf(r)}</span>}
                    </td>
                    <td className="px-3 py-2.5">
                      <select value={r.direction || 'outward'} onChange={(e) => quickUpdate(r, { direction: e.target.value })} disabled={savingId === r.id} className={selectCls} title={L('Change direction', 'दिशा बदलें')}>
                        {DIRECTION.map(([v, en, hi]) => <option key={v} value={v}>{lang === 'hi' ? hi : en}</option>)}
                      </select>
                    </td>
                    <td className="px-3 py-2.5">
                      <select value={r.status || 'active'} onChange={(e) => quickUpdate(r, { status: e.target.value })} disabled={savingId === r.id} className={selectCls}>
                        <option value="active">{L('Active', 'सक्रिय')}</option>
                        <option value="closed">{L('Closed', 'बंद')}</option>
                      </select>
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">{r.department || r.recipient || '—'}</td>
                    <td className="px-3 py-2.5 text-slate-600">{from(r)}</td>
                    <td className="px-3 py-2.5 text-slate-600">{to(r)}</td>
                    <td className="max-w-[280px] px-3 py-2.5 text-slate-700"><span className="line-clamp-2">{r.subject || '—'}</span></td>
                    <td className="px-3 py-2.5 text-slate-600">{labelOf(MODES, r.mode, lang)}</td>
                    <td className="px-3 py-2.5">
                      <select value={r.deliveryStatus || (r.direction === 'outward' ? 'sent' : 'not_applicable')} onChange={(e) => quickUpdate(r, { deliveryStatus: e.target.value })} disabled={savingId === r.id} className={selectCls}>
                        {DELIVERY.map(([v, en, hi]) => <option key={v} value={v}>{lang === 'hi' ? hi : en}</option>)}
                      </select>
                    </td>
                    <td className="px-3 py-2.5">
                      <select value={r.replyStatus || 'not_required'} onChange={(e) => quickUpdate(r, { replyStatus: e.target.value })} disabled={savingId === r.id} className={selectCls}>
                        {REPLY.map(([v, en, hi]) => <option key={v} value={v}>{lang === 'hi' ? hi : en}</option>)}
                      </select>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-slate-600">
                      <div className="flex flex-col gap-1">
                        <select value={r.followUpStatus || 'not_due'} onChange={(e) => quickUpdate(r, { followUpStatus: e.target.value })} disabled={savingId === r.id} className={selectCls}>
                          {FOLLOWUP.map(([v, en, hi]) => <option key={v} value={v}>{lang === 'hi' ? hi : en}</option>)}
                        </select>
                        <span className="text-[10px] text-slate-400">{r.followUpDate || '—'}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <select value={r.actionStatus || 'pending'} onChange={(e) => quickUpdate(r, { actionStatus: e.target.value })} disabled={savingId === r.id} className={selectCls}>
                        {ACTION_STATUS.map(([v, en, hi]) => <option key={v} value={v}>{lang === 'hi' ? hi : en}</option>)}
                      </select>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-slate-600">
                      {r.direction === 'outward'
                        ? (r.replyCount ? `${r.replyCount} ${lang === 'hi' ? 'उत्तर' : 'replies'}` : '—')
                        : (r.linkedOutwardRef || '—')}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right">
                      <button onClick={() => onView(r)} className="mr-2 text-slate-500 hover:text-[#12345A]" title="View"><Icons.Eye size={16} /></button>
                      <button onClick={() => onEdit(r)} className="mr-2 text-slate-500 hover:text-[#176447]" title={t('edit')}><Icons.Pencil size={16} /></button>
                      {r.direction === 'outward' && (
                        <button onClick={() => onReply(r)} className="mr-2 text-slate-500 hover:text-[#12345A]" title={lang === 'hi' ? 'उत्तर जोड़ें' : 'Add reply'}><Icons.Reply size={16} /></button>
                      )}
                      {r.status !== 'closed' && (
                        <button onClick={() => onClose(r)} className="mr-2 text-slate-500 hover:text-emerald-700" title={lang === 'hi' ? 'बंद करें' : 'Close'}><Icons.CheckCircle2 size={16} /></button>
                      )}
                      <button onClick={() => onArchive(r)} className="text-slate-400 hover:text-rose-600" title={lang === 'hi' ? 'हटाएँ / संग्रह करें' : 'Delete / Archive'}><Icons.Archive size={16} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-2 text-xs text-slate-500">
            <span>{lang === 'hi' ? `${rows.length} / ${total} दिखाए जा रहे हैं` : `Showing ${rows.length} of ${total}`}</span>
            {total > pageSize && (
              <div className="flex items-center gap-2">
                <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0}
                  className="rounded border border-slate-200 px-2 py-1 font-semibold disabled:opacity-40">‹ {L('Prev', 'पिछला')}</button>
                <span>{L('Page', 'पृष्ठ')} {page + 1} / {pages}</span>
                <button onClick={() => setPage(page + 1)} disabled={page + 1 >= pages}
                  className="rounded border border-slate-200 px-2 py-1 font-semibold disabled:opacity-40">{L('Next', 'अगला')} ›</button>
              </div>
            )}
          </div>
        </Card>
      )}
    </>
  );
}

// ---- Follow-up / pending replies ------------------------------------------
function FollowUp({ scope, lang, onView, onEdit, onClose, refresh }) {
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const d = await ims.corrFollowUps(scope);
        if (alive) { setRows(d.records || []); setErr(''); }
      } catch (e) { if (alive) { setErr(e.message); setRows([]); } }
    })();
    return () => { alive = false; };
  }, [scope, nonce]);

  const markDone = async (r) => {
    try {
      const patch = scope === 'actions'
        ? { actionStatus: 'completed' }
        : { followUpStatus: 'follow_up_done' };
      await ims.update('communications', r.id, patch);
      setNonce((n) => n + 1); refresh && refresh();
    } catch (e) { setErr(e.message); }
  };

  return (
    <>
      {err && <Card className="mb-3 border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{err}</Card>}
      {!rows && <Spinner />}
      {rows && rows.length === 0 && <Card><Empty label={lang === 'hi' ? 'कोई लंबित प्रविष्टि नहीं' : 'Nothing pending'} /></Card>}
      {rows && rows.length > 0 && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead><tr className="border-b border-slate-200 bg-slate-50 text-left text-[11px] uppercase text-slate-500">
                <th className="px-3 py-2.5">Reference</th><th className="px-3 py-2.5">Department</th>
                <th className="px-3 py-2.5">Subject</th><th className="px-3 py-2.5">{scope === 'actions' ? 'Action Due Date' : scope === 'approval' ? 'Assigned To' : 'Follow-up Date'}</th>
                <th className="px-3 py-2.5">{scope === 'actions' ? 'Action Status' : scope === 'approval' ? 'Approval Status' : 'Reply Status'}</th><th className="px-3 py-2.5 text-right">Action</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono text-xs">{r.referenceNo || r.recordId}</td>
                    <td className="px-3 py-2.5">{r.department || r.recipient || '—'}</td>
                    <td className="max-w-[300px] px-3 py-2.5"><span className="line-clamp-2">{r.subject || '—'}</span></td>
                    <td className="whitespace-nowrap px-3 py-2.5">
                      {(scope === 'actions' ? r.dueDate : scope === 'approval' ? (r.assignedToName || r.assignedTo) : r.followUpDate) || '—'} {r.overdue && <span className="ml-1 rounded bg-rose-100 px-1.5 text-[11px] font-semibold text-rose-700">Overdue</span>}
                    </td>
                    <td className="px-3 py-2.5">
                      {scope === 'actions'
                        ? <Badge status={r.actionStatus} label={labelOf(ACTION_STATUS, r.actionStatus, lang)} />
                        : scope === 'approval'
                          ? <Badge status={r.approvalStatus} label={labelOf(APPROVAL_STATUS, r.approvalStatus, lang)} />
                          : <Badge status={r.replyStatus} label={labelOf(REPLY, r.replyStatus, lang)} />}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right">
                      <button onClick={() => onView(r)} className="mr-2 text-slate-500 hover:text-[#12345A]" title="View"><Icons.Eye size={16} /></button>
                      <button onClick={() => onEdit(r)} className="mr-2 text-slate-500 hover:text-[#176447]" title="Edit"><Icons.Pencil size={16} /></button>
                      {scope !== 'approval' && <button onClick={() => markDone(r)} className="text-slate-500 hover:text-emerald-600" title={scope === 'actions' ? 'Mark action completed' : 'Mark follow-up done'}><Icons.CheckCheck size={16} /></button>}
                      <button onClick={() => onClose(r)} className="ml-2 text-slate-500 hover:text-emerald-700" title={lang === 'hi' ? 'बंद करें' : 'Close'}><Icons.CheckCircle2 size={16} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </>
  );
}

// ---- Subject-file register (many letters can share one office file) -------
function SubjectFiles({ lang, onView, onEdit }) {
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    let alive = true;
    ims.corrList({ limit: 1000 }).then((d) => {
      if (alive) { setRows(d.records || []); setErr(''); }
    }).catch((e) => {
      if (alive) { setRows([]); setErr(e.message || 'Could not load subject files.'); }
    });
    return () => { alive = false; };
  }, []);

  const grouped = new Map();
  (rows || []).filter((r) => r.fileNo).forEach((r) => {
    if (!grouped.has(r.fileNo)) grouped.set(r.fileNo, []);
    grouped.get(r.fileNo).push(r);
  });
  const files = [...grouped.entries()].map(([fileNo, records]) => ({
    fileNo,
    records: records.sort((a, b) => String(b.correspondenceDate || '').localeCompare(String(a.correspondenceDate || ''))),
  })).sort((a, b) => String(b.records[0]?.correspondenceDate || '').localeCompare(String(a.records[0]?.correspondenceDate || '')));

  return (
    <>
      {err && <Card className="mb-3 border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{err}</Card>}
      {!rows && <Spinner />}
      {rows && files.length === 0 && <Card><Empty label={lang === 'hi' ? 'अभी किसी पत्र को विषय फाइल क्रमांक नहीं दिया गया है। पत्र संपादित करके एक ही फाइल क्रमांक कई पत्रों में दर्ज करें।' : 'No subject files yet. Edit a communication and reuse the same file number to group related letters.'} /></Card>}
      {files.length > 0 && (
        <div className="grid gap-3 lg:grid-cols-2">
          {files.map((file) => (
            <Card key={file.fileNo} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-sm font-bold text-[#12345A]">{file.fileNo}</p>
                  <p className="mt-1 text-xs text-slate-500">{file.records.length} {lang === 'hi' ? 'पत्र / प्रविष्टियाँ' : 'communications'} · {file.records[0]?.correspondenceDate || '—'}</p>
                </div>
                <Badge status="active" label={lang === 'hi' ? 'सक्रिय फाइल' : 'Subject File'} />
              </div>
              <div className="divide-y divide-slate-100">
                {file.records.map((record) => (
                  <div key={record.id} className="flex items-center justify-between gap-2 py-2">
                    <button onClick={() => onView(record)} className="min-w-0 flex-1 text-left">
                      <span className="block truncate text-xs font-mono text-slate-500">{record.referenceNo || record.recordId} · {record.correspondenceDate || '—'}</span>
                      <span className="block truncate text-sm font-medium text-slate-800">{record.subject || '—'}</span>
                      <span className="block truncate text-xs text-slate-500">{record.department || record.recipient || record.sender || '—'}</span>
                    </button>
                    <button onClick={() => onEdit(record)} className="rounded p-2 text-slate-500 hover:bg-slate-100" title={lang === 'hi' ? 'संपादित करें' : 'Edit'}>
                      <Icons.Pencil size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

// ---- Reports ---------------------------------------------------------------
function Reports({ lang }) {
  const [dept, setDept] = useState(null);
  useEffect(() => { ims.corrDepartmentWise().then((d) => setDept(d.records || [])).catch(() => setDept([])); }, []);

  const fetchRows = async (params) => (await ims.corrList({ limit: 1000, ...params })).records || [];
  const COLS = ['referenceNo', 'fileNo', 'correspondenceDate', 'direction', 'department', 'senderEmail', 'toEmails', 'subject', 'mode', 'deliveryStatus', 'replyStatus', 'assignedToName', 'dueDate', 'actionStatus', 'approvalStatus', 'followUpDate'];
  const run = async (kind, label, params) => {
    const records = await fetchRows(params);
    if (!records.length) { alert(lang === 'hi' ? 'कोई अभिलेख नहीं' : 'No records'); return; }
    if (kind === 'excel') await exportRecordsExcel({ title: label, records, columns: COLS, sheetName: label });
    else exportRecordsPdf({ title: label, subtitle: 'Correspondence & Communication', records, columns: COLS, lang });
  };

  const cards = [
    ['All Communications', 'सभी पत्राचार', {}],
    ['Outward Register', 'जावक रजिस्टर', { direction: 'outward' }],
    ['Inward Register', 'आवक रजिस्टर', { direction: 'inward' }],
    ['Pending Replies', 'प्रतीक्षित उत्तर', { replyStatus: 'awaiting_reply' }],
    ['Failed / Bounced', 'विफल / बाउंस', { deliveryStatus: 'failed' }],
  ];
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([en, hi, params]) => (
          <Card key={en} className="flex items-center justify-between p-4">
            <span className="text-sm font-semibold text-slate-700">{lang === 'hi' ? hi : en}</span>
            <div className="flex gap-1">
              <button title="Excel" className="rounded p-1.5 text-emerald-600 hover:bg-emerald-50" onClick={() => run('excel', en, params)}><Icons.Table2 size={16} /></button>
              <button title="PDF" className="rounded p-1.5 text-rose-600 hover:bg-rose-50" onClick={() => run('pdf', en, params)}><Icons.FileText size={16} /></button>
            </div>
          </Card>
        ))}
      </div>

      <h3 className="mb-2 mt-6 text-sm font-bold uppercase tracking-wide text-slate-500">{lang === 'hi' ? 'विभाग-वार रिपोर्ट' : 'Department-wise Report'}</h3>
      {!dept && <Spinner />}
      {dept && dept.length > 0 && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead><tr className="border-b border-slate-200 bg-slate-50 text-left text-[11px] uppercase text-slate-500">
                <th className="px-3 py-2.5">Department / Organization</th><th className="px-3 py-2.5">Outward</th>
                <th className="px-3 py-2.5">Inward</th><th className="px-3 py-2.5">Total</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-100">
                {dept.map((d) => (
                  <tr key={d.department} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 text-slate-700">{d.department}</td>
                    <td className="px-3 py-2.5">{d.outward}</td><td className="px-3 py-2.5">{d.inward}</td>
                    <td className="px-3 py-2.5 font-semibold">{d.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 px-4 py-2">
            <Button variant="ghost" icon="Table2" onClick={() => exportRecordsExcel({ title: 'Department-wise', records: dept, columns: ['department', 'outward', 'inward', 'total'], sheetName: 'Department-wise' })}>Excel</Button>
            <Button variant="ghost" icon="FileText" onClick={() => exportRecordsPdf({ title: 'Department-wise Report', subtitle: 'Correspondence', records: dept, columns: ['department', 'outward', 'inward', 'total'], lang })}>PDF</Button>
          </div>
        </Card>
      )}
    </>
  );
}

// ---- View drawer -----------------------------------------------------------
function ViewDrawer({ row, replies, lang, t, onClose, onEdit, onLinked }) {
  const [linking, setLinking] = useState(false);
  const [history, setHistory] = useState(null);
  const [candidates, setCandidates] = useState(null);
  const [q, setQ] = useState('');

  useEffect(() => {
    let alive = true;
    ims.history('communications', row.id)
      .then((d) => { if (alive) setHistory(d.history || []); })
      .catch(() => { if (alive) setHistory([]); });
    return () => { alive = false; };
  }, [row.id]);

  const searchCandidates = async (term) => {
    setCandidates(null);
    try { const d = await ims.corrLinkCandidates(term); setCandidates(d.records || []); } catch { setCandidates([]); }
  };
  const link = async (outward) => {
    try { await ims.corrLinkReply(row.id, outward.id); setLinking(false); onLinked && onLinked(); onClose(); }
    catch (e) { alert(e.message); }
  };
  const unlink = async () => {
    try { await ims.corrUnlinkReply(row.id); onLinked && onLinked(); onClose(); } catch (e) { alert(e.message); }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30" onClick={onClose}>
      <div className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div>
            <h2 className="font-bold text-slate-900">{row.referenceNo || row.recordId}</h2>
            <p className="text-xs text-slate-400">{row.direction === 'inward' ? (lang === 'hi' ? 'आवक' : 'Inward') : (lang === 'hi' ? 'जावक' : 'Outward')} • {row.recordId}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" icon="Pencil" onClick={onEdit}>{t('edit')}</Button>
            <button onClick={onClose} className="rounded p-1 hover:bg-slate-100"><Icons.X size={18} /></button>
          </div>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field2 label={lang === 'hi' ? 'दिनांक' : 'Date'} value={row.correspondenceDate} />
            <Field2 label={lang === 'hi' ? 'विभाग / संस्था' : 'Department / Organization'} value={row.department || row.recipient} />
            <Field2 label={lang === 'hi' ? 'प्रकार' : 'Type'} value={labelOf(TYPES, row.communicationType, lang)} />
            <Field2 label={lang === 'hi' ? 'माध्यम' : 'Mode'} value={labelOf(MODES, row.mode, lang)} />
            <Field2 label={lang === 'hi' ? 'प्राथमिकता' : 'Priority'} value={labelOf(PRIORITY, row.priority, lang)} />
            <Field2 label={lang === 'hi' ? 'विभाग श्रेणी' : 'Department Category'} value={labelOf(DEPT_CATS, row.departmentCategory, lang)} />
            <Field2 label="From" value={[row.sender, row.senderEmail].filter(Boolean).join(' • ')} />
            <Field2 label="To" value={row.toEmails || row.recipientEmail} />
            <Field2 label="CC" value={row.ccEmails} />
            <Field2 label="BCC" value={row.bccEmails} />
            <Field2 label={lang === 'hi' ? 'डिलीवरी स्थिति' : 'Delivery Status'} value={labelOf(DELIVERY, row.deliveryStatus, lang)} />
            <Field2 label={lang === 'hi' ? 'उत्तर स्थिति' : 'Reply Status'} value={labelOf(REPLY, row.replyStatus, lang)} />
            <Field2 label={lang === 'hi' ? 'अनुसरण तिथि' : 'Follow-up Date'} value={row.followUpDate} />
            <Field2 label={lang === 'hi' ? 'अनुसरण स्थिति' : 'Follow-up Status'} value={labelOf(FOLLOWUP, row.followUpStatus, lang)} />
            <Field2 label={lang === 'hi' ? 'प्रेषण क्रमांक' : 'Dispatch No.'} value={row.dispatchNo} />
            <Field2 label={lang === 'hi' ? 'ट्रैकिंग क्रमांक' : 'Tracking No.'} value={row.trackingNo} />
            <Field2 label={lang === 'hi' ? 'संदेश आईडी' : 'Message ID'} value={row.messageId} />
            <Field2 label="Gmail Thread ID" value={row.threadId || row.externalRef} />
            <Field2 label={lang === 'hi' ? 'विषय फाइल क्रमांक' : 'Subject File No.'} value={row.fileNo} />
            <Field2 label={lang === 'hi' ? 'जिम्मेदार अधिकारी' : 'Assigned To'} value={row.assignedToName || row.assignedTo} />
            <Field2 label={lang === 'hi' ? 'कार्य अंतिम तिथि' : 'Action Due Date'} value={row.dueDate} />
            <Field2 label={lang === 'hi' ? 'कार्य स्थिति' : 'Action Status'} value={labelOf(ACTION_STATUS, row.actionStatus, lang)} />
            <Field2 label={lang === 'hi' ? 'अनुमोदन स्थिति' : 'Approval Status'} value={labelOf(APPROVAL_STATUS, row.approvalStatus, lang)} />
            <Field2 label={lang === 'hi' ? 'अनुमोदनकर्ता' : 'Approved By'} value={row.approvedBy} />
            <Field2 label={lang === 'hi' ? 'संबंधित संदर्भ' : 'Linked Reference'} value={row.direction === 'inward' ? row.linkedOutwardRef : (row.replyCount ? `${row.replyCount}` : null)} />
          </div>

          <div>
            <p className="mb-1 text-xs font-semibold uppercase text-slate-500">{lang === 'hi' ? 'विषय' : 'Subject'}</p>
            <p className="text-sm text-slate-800">{row.subject || '—'}</p>
            {row.gmailUrl && <a href={row.gmailUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block text-sm font-semibold text-[#176447] hover:underline">{lang === 'hi' ? 'Gmail वार्तालाप खोलें' : 'Open Gmail conversation'} ↗</a>}
          </div>
          {row.closureRemarks && <Field2 label={lang === 'hi' ? 'समापन टिप्पणी' : 'Closure Remarks'} value={row.closureRemarks} />}
          <div className="rounded-lg border border-slate-200 p-3">
            <p className="mb-2 text-xs font-semibold uppercase text-slate-500">{lang === 'hi' ? 'कार्यवाही एवं ऑडिट इतिहास' : 'Action & Audit History'}</p>
            {!history && <Spinner />}
            {history && history.length === 0 && <p className="text-sm text-slate-400">{lang === 'hi' ? 'इतिहास उपलब्ध नहीं' : 'No history available'}</p>}
            {history && history.length > 0 && (
              <div className="space-y-2">
                {history.map((entry) => (
                  <div key={entry.id} className="border-l-2 border-slate-200 pl-3">
                    <p className="text-sm font-semibold text-slate-700">{entry.action || 'update'}</p>
                    <p className="text-xs text-slate-500">{entry.actor || 'system'} · {entry.createdAt ? new Date(entry.createdAt).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN') : '—'}</p>
                    {entry.reason && <p className="text-xs text-slate-500">{entry.reason}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold uppercase text-slate-500">{lang === 'hi' ? 'पूरा संदेश' : 'Full Message'}</p>
            <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{row.message || '—'}</pre>
          </div>
          {Array.isArray(row.attachments) && row.attachments.length > 0 && (
            <div>
              <p className="mb-1 text-xs font-semibold uppercase text-slate-500">{lang === 'hi' ? 'संलग्नक' : 'Attachments'}</p>
              <ul className="space-y-1">
                {row.attachments.map((a, i) => (
                  <li key={i}>
                    <a href={a.url ? urlOf(a.url) : row.gmailUrl || '#'} onClick={a.url ? (e) => downloadAttachment(e, a) : undefined} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#176447] hover:underline">
                      <Icons.Download size={14} /> {a.name || a.url}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Reply linking */}
          {row.direction === 'inward' && (
            <div className="rounded-lg border border-slate-200 p-3">
              <p className="text-xs font-semibold uppercase text-slate-500">{lang === 'hi' ? 'उत्तर लिंकिंग' : 'Reply Linking'}</p>
              {row.linkedOutwardRef ? (
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-sm text-slate-700">{lang === 'hi' ? 'लिंक किया गया' : 'Linked to'} <b>{row.linkedOutwardRef}</b></span>
                  <Button variant="danger" onClick={unlink}>{lang === 'hi' ? 'लिंक हटाएँ' : 'Unlink'}</Button>
                </div>
              ) : linking ? (
                <div className="mt-2">
                  <input value={q} onChange={(e) => { setQ(e.target.value); searchCandidates(e.target.value); }} placeholder={lang === 'hi' ? 'जावक संदर्भ / विभाग खोजें' : 'Search outward reference / dept'} className={inputCls} />
                  <div className="mt-2 max-h-56 space-y-1 overflow-auto">
                    {!candidates && <Spinner />}
                    {(candidates || []).map((c) => (
                      <button key={c.id} onClick={() => link(c)} className="block w-full rounded border border-slate-200 px-3 py-2 text-left text-sm hover:bg-slate-50">
                        <span className="font-mono text-xs text-slate-500">{c.referenceNo || c.recordId}</span> — {c.department || c.recipient} <span className="block text-xs text-slate-400 line-clamp-1">{c.subject}</span>
                      </button>
                    ))}
                    {candidates && candidates.length === 0 && <p className="text-sm text-slate-400">—</p>}
                  </div>
                </div>
              ) : (
                <div className="mt-2">
                  <Button variant="navy" icon="Link2" onClick={() => { setLinking(true); searchCandidates(''); }}>{lang === 'hi' ? 'जावक से लिंक करें' : 'Link to an Outward'}</Button>
                </div>
              )}
            </div>
          )}

          {row.direction === 'outward' && (
            <div className="rounded-lg border border-slate-200 p-3">
              <p className="text-xs font-semibold uppercase text-slate-500">{lang === 'hi' ? 'संबंधित उत्तर' : 'Related Replies'}</p>
              {!replies && <Spinner />}
              {replies && replies.length === 0 && <p className="mt-1 text-sm text-slate-400">{lang === 'hi' ? 'कोई उत्तर नहीं' : 'No replies linked yet'}</p>}
              {replies && replies.map((rp) => (
                <div key={rp.id} className="mt-2 rounded border border-slate-100 p-2">
                  <p className="font-mono text-xs text-slate-500">{rp.referenceNo || rp.recordId} • {rp.correspondenceDate}</p>
                  <p className="text-sm text-slate-700">{rp.subject}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---- Create / Edit drawer --------------------------------------------------
function CorrespondenceDrawer({ mode, initial, lang, t, onClose, onSaved }) {
  const [form, setForm] = useState(() => {
    const direction = (initial && initial.direction) || 'outward';
    return {
      mode: 'email',
      communicationType: 'official_email',
      priority: 'normal',
      deliveryStatus: direction === 'inward' ? 'not_applicable' : 'draft',
      actionStatus: 'pending',
      approvalStatus: 'not_required',
      ...(initial || {}),
    };
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const [isReply, setIsReply] = useState(!!(initial && initial.linkedOutwardId));
  const [linkTarget, setLinkTarget] = useState(initial && initial.linkedOutwardId ? { id: initial.linkedOutwardId, referenceNo: initial.linkedOutwardRef } : null);
  const [candQ, setCandQ] = useState('');
  const [candidates, setCandidates] = useState(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const isInward = form.direction === 'inward';
  const isEmail = (form.mode || 'email') === 'email';
  const L = (en, hi) => (lang === 'hi' ? hi : en);

  const searchCandidates = async (term) => {
    setCandidates(null);
    try { const d = await ims.corrLinkCandidates(term); setCandidates(d.records || []); } catch { setCandidates([]); }
  };

  const upload = async (files) => {
    if (!files || !files.length) return;
    setUploading(true); setErr('');
    try {
      const fd = new FormData();
      for (const f of files) fd.append('files', f);
      const token = localStorage.getItem('ssf_admin_token') || '';
      const res = await fetch(`${API_BASE_URL}/api/ims/correspondence/upload`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || 'Upload failed');
      set('attachments', [...(form.attachments || []), ...(body.files || [])]);
    } catch (e) { setErr(e.message); } finally { setUploading(false); if (fileRef.current) fileRef.current.value = ''; }
  };

  const submit = async () => {
    setErr('');
    if (!form.direction) return setErr(L('Direction is required', 'दिशा आवश्यक है'));
    if (!form.correspondenceDate) return setErr(L('Date is required', 'दिनांक आवश्यक है'));
    if (!form.subject) return setErr(L('Subject is required', 'विषय आवश्यक है'));
    for (const k of ['senderEmail', 'toEmails', 'ccEmails', 'bccEmails']) {
      const bad = badEmails(form[k]);
      if (bad) return setErr(`${L('Invalid email', 'अमान्य ईमेल')}: ${bad}`);
    }
    setSaving(true);
    try {
      const payload = { ...form };
      delete payload.id; delete payload.recordId; delete payload.createdAt; delete payload.updatedAt;
      let saved;
      if (mode === 'edit' && form.id) saved = await ims.update('communications', form.id, payload);
      else saved = await ims.create('communications', payload);
      if (isInward && isReply && linkTarget && linkTarget.id) {
        await ims.corrLinkReply(saved.id, linkTarget.id);
      }
      onSaved();
    } catch (e) {
      if (e.status === 409 && e.duplicates) setErr(L('A similar record already exists.', 'समान अभिलेख पहले से मौजूद है।'));
      else setErr(e.message);
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30" onClick={onClose}>
      <div className="flex h-full w-full max-w-3xl flex-col bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h2 className="font-bold text-slate-900">{mode === 'edit' ? t('edit') : L('New Communication', 'नई प्रविष्टि')}</h2>
          <button onClick={onClose} className="rounded p-1 hover:bg-slate-100"><Icons.X size={18} /></button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-4 py-4">
          {err && <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{err}</div>}

          {/* A. Basic information */}
          <Section title={L('A. Basic Information', 'क. मूल जानकारी')}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Select label={L('Direction', 'दिशा')} required value={form.direction} onChange={(v) => set('direction', v)} options={DIRECTION} lang={lang} />
              <Input label={L('Reference No. (auto if blank)', 'संदर्भ क्रमांक (खाली छोड़ने पर स्वतः)')} value={form.referenceNo} onChange={(v) => set('referenceNo', v)} />
              <Input label={L('Date', 'दिनांक')} required type="date" value={form.correspondenceDate} onChange={(v) => set('correspondenceDate', v)} />
              <Input label={L('Department / Organization', 'विभाग / संस्था')} value={form.department} onChange={(v) => set('department', v)} />
              <Select label={L('Department Category', 'विभाग श्रेणी')} value={form.departmentCategory} onChange={(v) => set('departmentCategory', v)} options={DEPT_CATS} lang={lang} />
              <Select label={L('Communication Type', 'संचार का प्रकार')} value={form.communicationType} onChange={(v) => set('communicationType', v)} options={TYPES} lang={lang} />
              <Select label={L('Mode', 'माध्यम')} value={form.mode} onChange={(v) => set('mode', v)} options={MODES} lang={lang} />
              <Select label={L('Priority', 'प्राथमिकता')} value={form.priority} onChange={(v) => set('priority', v)} options={PRIORITY} lang={lang} />
              <Input label={isInward ? L('Sender Name', 'प्रेषक का नाम') : L('Recipient Name', 'प्राप्तकर्ता का नाम')} value={isInward ? form.sender : form.recipient} onChange={(v) => set(isInward ? 'sender' : 'recipient', v)} />
              <Input label={L('Designation', 'पदनाम')} value={isInward ? form.senderDesignation : form.recipientDesignation} onChange={(v) => set(isInward ? 'senderDesignation' : 'recipientDesignation', v)} />
              <Input label={L('Phone Number (optional)', 'दूरभाष संख्या (वैकल्पिक)')} value={form.senderPhone} onChange={(v) => set('senderPhone', v)} />
            </div>
          </Section>

          {/* B. Email details */}
          {isEmail && (
            <Section title={L('B. Email Details', 'ख. ईमेल विवरण')}>
              <div className="grid gap-3 sm:grid-cols-2">
                {isInward ? (
                  <>
                    <Input label={L('From Email', 'प्रेषक ईमेल')} value={form.senderEmail} onChange={(v) => set('senderEmail', v)} placeholder="sender@example.com" />
                    <Input label={L('To Email (SSF)', 'प्राप्तकर्ता ईमेल (SSF)')} value={form.toEmails} onChange={(v) => set('toEmails', v)} placeholder="info@swastiksrijan.org" />
                  </>
                ) : (
                  <>
                    <Input label={L('From Email (SSF)', 'प्रेषक ईमेल (SSF)')} value={form.senderEmail} onChange={(v) => set('senderEmail', v)} placeholder="info@swastiksrijan.org" />
                    <Input label={L('To Email(s)', 'प्राप्तकर्ता ईमेल')} value={form.toEmails} onChange={(v) => set('toEmails', v)} placeholder="ps.dept@mp.gov.in, officer@mp.gov.in" />
                  </>
                )}
                <Input label="CC" value={form.ccEmails} onChange={(v) => set('ccEmails', v)} />
                <Input label="BCC" value={form.bccEmails} onChange={(v) => set('bccEmails', v)} />
                <Input label={L('Email Subject', 'ईमेल विषय')} required value={form.subject} onChange={(v) => set('subject', v)} />
                <Input label={L('Email Message ID', 'ईमेल संदेश आईडी')} value={form.messageId} onChange={(v) => set('messageId', v)} />
                <Input label={isInward ? L('Date & Time Received', 'प्राप्ति तिथि एवं समय') : L('Date & Time Sent', 'भेजने की तिथि एवं समय')} type="datetime-local" value={toLocalInput(isInward ? form.receivedAt : form.sentAt)} onChange={(v) => set(isInward ? 'receivedAt' : 'sentAt', v)} />
                <Select label={L('Delivery Status', 'डिलीवरी स्थिति')} value={form.deliveryStatus} onChange={(v) => set('deliveryStatus', v)} options={DELIVERY} lang={lang} />
              </div>
              <Textarea label={L('Full Email Message / Body', 'पूरा ईमेल संदेश')} value={form.message} onChange={(v) => set('message', v)} rows={8} />
            </Section>
          )}

          {/* C. Letter / other */}
          {!isEmail && (
            <Section title={L('C. Letter / Other Communication', 'ग. पत्र / अन्य संचार')}>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input label={L('Subject', 'विषय')} required value={form.subject} onChange={(v) => set('subject', v)} />
                <Input label={L('Dispatch Number', 'प्रेषण क्रमांक')} value={form.dispatchNo} onChange={(v) => set('dispatchNo', v)} />
                <Input label={L('Postal Tracking Number', 'डाक ट्रैकिंग क्रमांक')} value={form.trackingNo} onChange={(v) => set('trackingNo', v)} />
                <Input label={L('External Reference Number', 'बाह्य संदर्भ क्रमांक')} value={form.externalRef} onChange={(v) => set('externalRef', v)} />
                <Input label={L('Related Project / Campaign', 'संबंधित परियोजना / अभियान')} value={form.relatedType} onChange={(v) => set('relatedType', v)} />
                <Input label={L('Delivery Status', 'डिलीवरी स्थिति')} value={form.deliveryStatus} onChange={(v) => set('deliveryStatus', v)} />
              </div>
              <Textarea label={L('Full Letter / Communication Content', 'पूरा पत्र / संचार विवरण')} value={form.message} onChange={(v) => set('message', v)} rows={6} />
            </Section>
          )}

          {/* D. Attachments */}
          <Section title={L('D. Attachments', 'घ. संलग्नक')}>
            <input ref={fileRef} type="file" multiple accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" className="hidden" onChange={(e) => upload(e.target.files)} />
            <Button variant="ghost" icon="Paperclip" onClick={() => fileRef.current && fileRef.current.click()} disabled={uploading}>
              {uploading ? '…' : L('Add attachment (PDF, DOC, DOCX, JPG, PNG)', 'संलग्नक जोड़ें')}
            </Button>
            {(form.attachments || []).length > 0 && (
              <ul className="mt-2 space-y-1">
                {(form.attachments || []).map((a, i) => (
                  <li key={i} className="flex items-center justify-between rounded border border-slate-200 px-3 py-1.5 text-sm">
                    <a href={a.url ? urlOf(a.url) : form.gmailUrl || '#'} onClick={a.url ? (e) => downloadAttachment(e, a) : undefined} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[#176447] hover:underline"><Icons.Download size={14} /> {a.name}</a>
                    <button onClick={() => set('attachments', form.attachments.filter((_, j) => j !== i))} className="text-slate-400 hover:text-rose-500"><Icons.X size={15} /></button>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {/* E. Office file, responsibility and workflow */}
          <Section title={L('E. Office File & Action Workflow', 'ङ. कार्यालयीन फाइल एवं कार्यवाही') }>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label={L('Subject File No.', 'विषय फाइल क्रमांक')} value={form.fileNo} onChange={(v) => set('fileNo', v)} placeholder="SSF/FILE/2026/001" />
              <Input label={L('Assigned To (name / user ID)', 'जिम्मेदार अधिकारी')} value={form.assignedToName || form.assignedTo} onChange={(v) => { set('assignedToName', v); set('assignedTo', v); }} />
              <Input label={L('Action Due Date', 'कार्य की अंतिम तिथि')} type="date" value={form.dueDate} onChange={(v) => set('dueDate', v)} />
              <Select label={L('Action Status', 'कार्य स्थिति')} value={form.actionStatus} onChange={(v) => set('actionStatus', v)} options={ACTION_STATUS} lang={lang} />
              <Select label={L('Approval Status', 'अनुमोदन स्थिति')} value={form.approvalStatus} onChange={(v) => set('approvalStatus', v)} options={APPROVAL_STATUS} lang={lang} />
              <Input label={L('Approved By', 'अनुमोदनकर्ता')} value={form.approvedBy} onChange={(v) => set('approvedBy', v)} />
            </div>
            <Textarea label={L('Closure Remarks', 'समापन टिप्पणी')} value={form.closureRemarks} onChange={(v) => set('closureRemarks', v)} rows={2} />
          </Section>

          {/* F. Status & follow-up */}
          <Section title={L('F. Status & Follow-up', 'च. स्थिति एवं अनुसरण')}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Select label={L('Reply Status', 'उत्तर स्थिति')} value={form.replyStatus} onChange={(v) => set('replyStatus', v)} options={REPLY} lang={lang} />
              <Select label={L('Follow-up Status', 'अनुसरण स्थिति')} value={form.followUpStatus} onChange={(v) => set('followUpStatus', v)} options={FOLLOWUP} lang={lang} />
              <Input label={L('Follow-up Date', 'अनुसरण तिथि')} type="date" value={form.followUpDate} onChange={(v) => set('followUpDate', v)} />
            </div>
            <Textarea label={L('Action Taken', 'की गई कार्रवाई')} value={form.actionTaken} onChange={(v) => set('actionTaken', v)} rows={2} />
            <Textarea label={L('Reply / Response Details', 'प्राप्त उत्तर / प्रतिक्रिया')} value={form.response} onChange={(v) => set('response', v)} rows={2} />
            <Textarea label={L('Remarks', 'टिप्पणी')} value={form.remarks} onChange={(v) => set('remarks', v)} rows={2} />
          </Section>

          {/* Reply linking (inward) */}
          {isInward && (
            <Section title={L('Is this a reply to an earlier communication?', 'क्या यह किसी पूर्व संचार का उत्तर है?')}>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm"><input type="radio" checked={!isReply} onChange={() => { setIsReply(false); setLinkTarget(null); }} /> {L('No', 'नहीं')}</label>
                <label className="flex items-center gap-2 text-sm"><input type="radio" checked={isReply} onChange={() => { setIsReply(true); searchCandidates(''); }} /> {L('Yes', 'हाँ')}</label>
              </div>
              {isReply && (
                <div className="mt-2">
                  {linkTarget ? (
                    <div className="flex items-center justify-between rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm">
                      <span>{L('Linked to', 'लिंक किया गया')} <b>{linkTarget.referenceNo || `#${linkTarget.id}`}</b></span>
                      <button onClick={() => setLinkTarget(null)} className="text-slate-500 hover:text-rose-500"><Icons.X size={15} /></button>
                    </div>
                  ) : (
                    <>
                      <input value={candQ} onChange={(e) => { setCandQ(e.target.value); searchCandidates(e.target.value); }} placeholder={L('Search outward reference / department / subject', 'जावक संदर्भ / विभाग / विषय खोजें')} className={inputCls} />
                      <div className="mt-2 max-h-56 space-y-1 overflow-auto">
                        {!candidates && <Spinner />}
                        {(candidates || []).map((c) => (
                          <button key={c.id} onClick={() => setLinkTarget(c)} className="block w-full rounded border border-slate-200 px-3 py-2 text-left text-sm hover:bg-slate-50">
                            <span className="font-mono text-xs text-slate-500">{c.referenceNo || c.recordId}</span> — {c.department || c.recipient}
                            <span className="block text-xs text-slate-400 line-clamp-1">{c.subject}</span>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </Section>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 px-4 py-3">
          <Button variant="ghost" onClick={onClose}>{t('cancel')}</Button>
          <Button icon="Check" onClick={submit} disabled={saving}>{saving ? '…' : t('save')}</Button>
        </div>
      </div>
    </div>
  );
}

// ---- small form primitives -------------------------------------------------
const inputCls = 'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#176447]';

function Section({ title, children }) {
  return (
    <section className="space-y-3 rounded-xl border border-slate-200 p-3">
      <h3 className="text-xs font-bold uppercase tracking-wide text-[#12345A]">{title}</h3>
      {children}
    </section>
  );
}
function Input({ label, value, onChange, type = 'text', required, placeholder }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-slate-500">{label}{required && <span className="text-rose-500"> *</span>}</span>
      <input type={type} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={inputCls} />
    </label>
  );
}
function Textarea({ label, value, onChange, rows = 3 }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-slate-500">{label}</span>
      <textarea rows={rows} value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={inputCls} />
    </label>
  );
}
function Select({ label, value, onChange, options, lang, required }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-slate-500">{label}{required && <span className="text-rose-500"> *</span>}</span>
      <select value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={inputCls}>
        <option value="">—</option>
        {options.map((o) => <option key={o[0]} value={o[0]}>{lang === 'hi' ? o[2] : o[1]}</option>)}
      </select>
    </label>
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function badEmails(v) {
  if (!v) return null;
  for (const e of String(v).split(/[,;\s]+/).filter(Boolean)) if (!EMAIL_RE.test(e)) return e;
  return null;
}
function urlOf(u) {
  if (!u) return '#';
  return /^https?:\/\//.test(u) ? u : `${API_BASE_URL}${u}`;
}
async function downloadAttachment(event, attachment) {
  event.preventDefault();
  try {
    const raw = String(attachment && attachment.url || '');
    const filename = decodeURIComponent(raw.split('/').pop() || '');
    if (!filename) throw new Error('Attachment name is missing.');
    const token = localStorage.getItem('ssf_admin_token') || '';
    const response = await fetch(`${API_BASE_URL}/api/ims/correspondence/files/${encodeURIComponent(filename)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error('Attachment download failed. Please sign in again.');
    const blob = await response.blob();
    const objectUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = (attachment && attachment.name) || filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(objectUrl);
  } catch (error) {
    alert(error.message || 'Attachment download failed.');
  }
}
function toLocalInput(v) {
  if (!v) return '';
  const d = new Date(v);
  if (isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
