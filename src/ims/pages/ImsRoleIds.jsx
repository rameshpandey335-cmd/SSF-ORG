import { useCallback, useEffect, useMemo, useState } from 'react';
import * as Icons from 'lucide-react';
import ImsLayout from '../ImsLayout';
import { Badge, Button, Card, Empty, SectionHero } from '../ui';
import { useLang } from '../LangContext';
import { ims } from '../api';
import { generateIdentityCard, generateCertificate } from '../../utils/generateCertificate';
import { generateAppreciationCertificate } from '../../utils/generateAppreciationCertificate';
import { teamPhotoFor, teamLocationFor } from '../../utils/personPhoto';

const ROLES = {
  state_head: { en: 'State Head', hi: 'प्रदेश प्रमुख' },
  district_coordinator: { en: 'District Coordinator', hi: 'जिला समन्वयक' },
  block_coordinator: { en: 'Block Coordinator', hi: 'ब्लॉक समन्वयक' },
  programme_head: { en: 'Programme Head', hi: 'कार्यक्रम प्रमुख' },
  trainer: { en: 'Trainer / Resource Person', hi: 'प्रशिक्षक / संसाधन व्यक्ति' },
  advisor: { en: 'Advisor', hi: 'सलाहकार' },
  volunteer_teacher: { en: 'Volunteer Teacher', hi: 'स्वयंसेवक शिक्षक' },
  skill_volunteer: { en: 'Skill Volunteer', hi: 'कौशल स्वयंसेवक' },
  ambassador: { en: 'Ambassador', hi: 'दूत' },
  intern: { en: 'Intern', hi: 'इंटर्न' },
  student: { en: 'Student', hi: 'छात्र' },
  donor: { en: 'Donor', hi: 'दानदाता' },
};

const DOCUMENTS = {
  identity_card: { en: 'Role ID Card', hi: 'भूमिका पहचान पत्र' },
  joining_letter: { en: 'Joining / Appointment Letter', hi: 'नियुक्ति पत्र' },
  appreciation_certificate: { en: 'Certificate of Appreciation', hi: 'प्रशंसा प्रमाण पत्र' },
  training_certificate: { en: 'Training Certificate', hi: 'प्रशिक्षण प्रमाण पत्र' },
  participation_certificate: { en: 'Participation Certificate', hi: 'सहभागिता प्रमाण पत्र' },
  completion_certificate: { en: 'Completion Certificate', hi: 'पूर्णता प्रमाण पत्र' },
  certificate: { en: 'General Certificate', hi: 'सामान्य प्रमाण पत्र' },
  outstanding_contribution_certificate: { en: 'Outstanding Contribution', hi: 'विशिष्ट योगदान' },
  partner_recognition: { en: 'Partner Recognition', hi: 'साझेदार सम्मान' },
};

// Only a tenure document carries an expiry; a certificate records an event.
const TENURE_DOCS = new Set(['identity_card', 'joining_letter']);
const LEADERSHIP_ROLES = new Set(['state_head', 'district_coordinator', 'block_coordinator', 'programme_head', 'trainer', 'advisor']);

const day = (v) => (v ? new Date(v).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');
const today = () => new Date().toISOString().slice(0, 10);

const STATUS_BADGE = { active: 'approved', expired: 'review', revoked: 'rejected' };
const STATUS_LABEL = {
  active: { en: 'Active', hi: 'वैध' },
  expired: { en: 'Expired', hi: 'समाप्त' },
  revoked: { en: 'Revoked', hi: 'रद्द' },
};

const blank = () => ({
  fullName: '', email: '', role: 'state_head', designation: '', documentType: 'identity_card',
  issueDate: today(), validity: '1', location: '', eventTitle: '', eventDate: '', citation: '',
});

export default function ImsRoleIds() {
  const { lang } = useLang();
  const hi = lang === 'hi';
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [toast, setToast] = useState('');
  const [form, setForm] = useState(blank);
  const [open, setOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [bulkDefaults, setBulkDefaults] = useState({ role: 'block_coordinator', documentType: 'identity_card', issueDate: today(), validity: '1', location: '' });
  const [bulkResult, setBulkResult] = useState(null);
  const [q, setQ] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setErr('');
    try {
      const list = await ims.roleDocuments();
      setRows(Array.isArray(list) ? list : []);
    } catch (e) {
      setErr(e.message || (hi ? 'सूची लोड नहीं हो सकी' : 'Unable to load issued documents'));
      setRows([]);
    } finally { setLoading(false); }
  }, [hi]);

  useEffect(() => { load(); }, [load]);

  const stats = useMemo(() => {
    const all = rows || [];
    const active = all.filter((r) => r.status === 'active');
    return {
      total: all.length,
      active: active.length,
      soon: active.filter((r) => r.daysLeft !== null && r.daysLeft <= 30).length,
      lapsed: all.filter((r) => r.status !== 'active').length,
    };
  }, [rows]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return rows || [];
    return (rows || []).filter((r) =>
      [r.fullName, r.email, r.documentNumber, r.metadata?.designation, r.metadata?.eventTitle]
        .join(' ').toLowerCase().includes(needle));
  }, [rows, q]);

  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2800); };

  const issue = async (event) => {
    event.preventDefault();
    if (!form.fullName.trim()) return flash(hi ? 'नाम भरें' : 'Please enter the name');
    setBusy('issue');
    try {
      const tenure = TENURE_DOCS.has(form.documentType);
      const years = Number(form.validity) || 0;
      const validUntil = tenure && years > 0
        ? (() => {
            const d = new Date(form.issueDate || today());
            d.setFullYear(d.getFullYear() + years);
            return d.toISOString().slice(0, 10);
          })()
        : null;
      const result = await ims.issueRoleDocument({
        personId: form.email.trim().toLowerCase() || `role:${form.fullName.trim().toLowerCase().replace(/\s+/g, '-')}`,
        fullName: form.fullName.trim(),
        email: form.email.trim() || null,
        role: form.role,
        documentType: form.documentType,
        issueDate: form.issueDate || today(),
        validUntil,
        metadata: {
          designation: form.designation.trim() || null,
          location: form.location.trim() || null,
          eventTitle: form.eventTitle.trim() || null,
          eventDate: form.eventDate || null,
          citation: form.citation.trim() || null,
          validityYears: tenure ? years : null,
        },
      });
      setForm(blank());
      setOpen(false);
      await load();
      flash(`${hi ? 'जारी हुआ' : 'Issued'}: ${result?.document?.documentNumber || ''}`);
    } catch (e) {
      flash(e.message || (hi ? 'जारी नहीं हो सका' : 'Could not issue the document'));
    } finally { setBusy(''); }
  };

  // One line per person: Name, Email, Designation. The designation is optional.
  const parseBulk = () => bulkText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [fullName = '', email = '', ...rest] = line.split(',').map((part) => part.trim());
      return { fullName, email, designation: rest.join(', ') };
    })
    .filter((row) => row.fullName);

  const issueBulk = async () => {
    const rows = parseBulk();
    if (!rows.length) return flash(hi ? 'कम से कम एक नाम लिखें' : 'Add at least one name');
    setBusy('bulk');
    setBulkResult(null);
    try {
      const result = await ims.bulkRoleDocuments({
        role: bulkDefaults.role,
        documentType: bulkDefaults.documentType,
        issueDate: bulkDefaults.issueDate || today(),
        validityYears: Number(bulkDefaults.validity) || 0,
        location: bulkDefaults.location.trim() || null,
        rows,
      });
      setBulkResult(result);
      await load();
      flash(`${hi ? 'जारी हुए' : 'Issued'}: ${result?.created?.length || 0}`);
    } catch (e) {
      setBulkResult(e.rows ? e : null);
      flash(e.message || (hi ? 'जारी नहीं हो सके' : 'Could not issue the batch'));
    } finally { setBusy(''); }
  };

  const runReminders = async () => {
    setBusy('remind');
    try {
      const result = await ims.runRoleReminders();
      await load();
      flash(hi
        ? `समाप्त: ${result.expired || 0}, याद-दिलाई भेजी: ${result.sent || 0}`
        : `Expired ${result.expired || 0}, reminders sent ${result.sent || 0}`);
    } catch (e) {
      flash(e.message || (hi ? 'रिमाइंडर नहीं चले' : 'The reminder job did not run'));
    } finally { setBusy(''); }
  };

  const renew = async (row) => {
    setBusy(`renew-${row.id}`);
    try {
      await ims.renewRoleDocument(row.id, 1);
      await load();
      flash(hi ? 'एक वर्ष के लिए नवीनीकृत' : 'Renewed for one more year');
    } catch (e) {
      flash(e.message || (hi ? 'नवीनीकरण नहीं हुआ' : 'Renewal failed'));
    } finally { setBusy(''); }
  };

  const sendEmail = async (row) => {
    setBusy(`mail-${row.id}`);
    try {
      const result = await ims.emailRoleDocument(row.id);
      flash(result?.emailSent
        ? (hi ? `ईमेल भेज दिया: ${row.email}` : `Email sent to ${row.email}`)
        : (hi ? 'ईमेल नहीं जा सका' : 'The email could not be sent'));
    } catch (e) {
      flash(e.message || (hi ? 'ईमेल नहीं जा सका' : 'The email could not be sent'));
    } finally { setBusy(''); }
  };

  const revoke = async (row) => {
    if (!window.confirm(hi ? 'यह दस्तावेज़ रद्द करें?' : 'Revoke this document?')) return;
    setBusy(`revoke-${row.id}`);
    try {
      await ims.setRoleDocumentStatus(row.id, 'revoked');
      await load();
      flash(hi ? 'रद्द कर दिया' : 'Revoked');
    } catch (e) {
      flash(e.message || (hi ? 'रद्द नहीं हो सका' : 'Could not revoke'));
    } finally { setBusy(''); }
  };

  const remove = async (row) => {
    if (!window.confirm(hi ? 'यह प्रविष्टि सूची से हटा दें? (वापस नहीं आएगी)' : 'Remove this entry from the register? This cannot be undone.')) return;
    setBusy(`del-${row.id}`);
    try {
      await ims.deleteRoleDocument(row.id);
      await load();
      flash(hi ? 'हटा दिया' : 'Removed');
    } catch (e) {
      flash(e.message || (hi ? 'हटाया नहीं जा सका' : 'Could not remove the entry'));
    } finally { setBusy(''); }
  };

  const RowActions = ({ row }) => (
    <div className="flex flex-wrap gap-1.5">
      <button type="button" onClick={() => download(row)} disabled={busy === `pdf-${row.id}`}
        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-[#12345A] hover:border-[#176447]">
        PDF
      </button>
      {row.email && (
        <button type="button" onClick={() => sendEmail(row)} disabled={busy === `mail-${row.id}`}
          className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-700 hover:border-[#176447]">
          {hi ? 'ईमेल' : 'Email'}
        </button>
      )}
      {row.validUntil && (
        <button type="button" onClick={() => renew(row)} disabled={busy === `renew-${row.id}`}
          className="rounded-lg border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-50">
          {hi ? '+1 वर्ष' : '+1 year'}
        </button>
      )}
      {row.status !== 'revoked' && (
        <button type="button" onClick={() => revoke(row)} disabled={busy === `revoke-${row.id}`}
          className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-50">
          {hi ? 'रद्द' : 'Revoke'}
        </button>
      )}
      <button type="button" onClick={() => remove(row)} disabled={busy === `del-${row.id}`}
        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-500 hover:border-rose-300 hover:text-rose-700">
        {hi ? 'हटाएँ' : 'Delete'}
      </button>
    </div>
  );

  const download = async (row) => {
    setBusy(`pdf-${row.id}`);
    try {
      const roleLabel = row.metadata?.designation || (ROLES[row.role] || {}).en || row.role;
      const isTenure = TENURE_DOCS.has(row.documentType);
      if (row.documentType === 'identity_card') {
        await generateIdentityCard({
          name: row.fullName,
          role: roleLabel,
          date: day(row.issueDate),
          officialId: row.documentNumber,
          certId: row.documentNumber,
          validFrom: row.issueDate,
          validTill: row.validUntil,
          active: row.status === 'active',
          idKind: LEADERSHIP_ROLES.has(row.role) ? 'ROLE' : null,
          // The team page already holds an approved photograph and posting.
          photoUrl: teamPhotoFor(row.fullName),
          location: row.metadata?.location || teamLocationFor(row.fullName) || null,
        });
      } else if (row.documentType === 'appreciation_certificate') {
        await generateAppreciationCertificate({
          name: row.fullName,
          role: roleLabel,
          eventTitle: row.metadata?.eventTitle || '',
          eventDate: row.metadata?.eventDate || row.issueDate,
          citation: row.metadata?.citation || '',
          documentNumber: row.documentNumber,
          issuedOn: row.issueDate,
          signatoryName: 'Amit Kumar Pandey',
          signatoryTitle: 'Secretary, Swastik Srijan Foundation',
        });
      } else {
        await generateCertificate(
          row.fullName,
          roleLabel,
          day(row.issueDate),
          row.documentNumber,
          null,
          isTenure ? 'Appointment' : (DOCUMENTS[row.documentType] || {}).en || 'Participation',
        );
      }
    } catch (e) {
      flash(e.message || (hi ? 'PDF नहीं बना' : 'Could not build the PDF'));
    } finally { setBusy(''); }
  };

  const field = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#176447]';
  const label = 'mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-500';
  const tenure = TENURE_DOCS.has(form.documentType);
  const needsEvent = !tenure;

  return (
    <ImsLayout active="role_ids">
      <SectionHero
        eyebrow={hi ? 'पहचान एवं पत्र' : 'Identity & letters'}
        title={hi ? 'भूमिका पहचान पत्र एवं प्रशंसा प्रमाण पत्र' : 'Role IDs, Letters & Appreciation'}
        hi={hi ? 'प्रदेश प्रमुख जैसे पदों के लिए 1 वर्ष की वैधता वाला ID कार्ड' : undefined}
        icon="IdCard"
        tone="navy"
        actions={(
          <div className="flex flex-wrap gap-2">
            <Button variant="hero" icon={open ? 'X' : 'Plus'} onClick={() => { setOpen((v) => !v); setBulkOpen(false); }}>
              {open ? (hi ? 'बंद करें' : 'Close') : (hi ? 'नया जारी करें' : 'Issue new')}
            </Button>
            <Button variant="hero" icon={bulkOpen ? 'X' : 'Upload'} onClick={() => { setBulkOpen((v) => !v); setOpen(false); }}>
              {hi ? 'सूची से जारी' : 'Bulk issue'}
            </Button>
            <Button variant="hero" icon="BellRing" onClick={runReminders} disabled={busy === 'remind'}>
              {hi ? 'रिमाइंडर' : 'Run reminders'}
            </Button>
            <Button variant="hero" icon="RefreshCw" onClick={load} disabled={loading}>
              {hi ? 'ताज़ा करें' : 'Refresh'}
            </Button>
          </div>
        )}
      >
        <p className="max-w-2xl text-sm leading-relaxed text-white/85">
          {hi
            ? 'पद धारक को 1 वर्ष की वैधता वाला भूमिका पहचान पत्र दें, और प्रशिक्षक / अतिथि को प्रशंसा प्रमाण पत्र। समाप्ति से पहले नवीनीकरण की याद दिलाई जाती है।'
            : 'Give a role holder a one-year role ID, or a trainer and guest a certificate of appreciation. Lapsed IDs are flagged for renewal before they expire.'}
        </p>
      </SectionHero>

      {err && (
        <Card className="mb-4 border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-700">{err}</Card>
      )}
      {toast && (
        <Card className="mb-4 border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{toast}</Card>
      )}

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{hi ? 'कुल जारी' : 'Issued'}</p>
          <p className="mt-1 text-2xl font-black text-[#12345A]">{rows ? stats.total : '—'}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{hi ? 'वैध' : 'Active'}</p>
          <p className="mt-1 text-2xl font-black text-[#176447]">{rows ? stats.active : '—'}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{hi ? '30 दिन में समाप्त' : 'Expiring in 30 days'}</p>
          <p className="mt-1 text-2xl font-black text-amber-600">{rows ? stats.soon : '—'}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{hi ? 'समाप्त / रद्द' : 'Expired / revoked'}</p>
          <p className="mt-1 text-2xl font-black text-rose-600">{rows ? stats.lapsed : '—'}</p>
        </Card>
      </div>

      {open && (
        <Card className="mb-4 p-4">
          <form onSubmit={issue} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <span className={label}>{hi ? 'नाम' : 'Name'}</span>
              <input className={field} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Rajeev Pandey" />
            </div>
            <div>
              <span className={label}>{hi ? 'ईमेल (वैकल्पिक)' : 'Email (optional)'}</span>
              <input className={field} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@example.com" />
            </div>
            <div>
              <span className={label}>{hi ? 'भूमिका' : 'Role'}</span>
              <select className={field} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                {Object.entries(ROLES).map(([key, v]) => <option key={key} value={key}>{hi ? v.hi : v.en}</option>)}
              </select>
            </div>
            <div>
              <span className={label}>{hi ? 'पद का पूरा नाम (कार्ड पर छपेगा)' : 'Designation printed on the card'}</span>
              <input className={field} value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} placeholder="State Head – Agro Development & Training" />
            </div>
            <div>
              <span className={label}>{hi ? 'दस्तावेज़' : 'Document'}</span>
              <select className={field} value={form.documentType} onChange={(e) => setForm({ ...form, documentType: e.target.value })}>
                {Object.entries(DOCUMENTS).map(([key, v]) => <option key={key} value={key}>{hi ? v.hi : v.en}</option>)}
              </select>
            </div>
            <div>
              <span className={label}>{hi ? 'जारी दिनांक' : 'Issue date'}</span>
              <input type="date" className={field} value={form.issueDate} onChange={(e) => setForm({ ...form, issueDate: e.target.value })} />
            </div>
            <div>
              <span className={label}>{hi ? 'स्थान / क्षेत्र' : 'Location / posting'}</span>
              <input className={field} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Madhya Pradesh" />
            </div>
            {tenure && (
              <div>
                <span className={label}>{hi ? 'वैधता' : 'Validity'}</span>
                <select className={field} value={form.validity} onChange={(e) => setForm({ ...form, validity: e.target.value })}>
                  <option value="1">{hi ? '1 वर्ष' : '1 year'}</option>
                  <option value="2">{hi ? '2 वर्ष' : '2 years'}</option>
                  <option value="3">{hi ? '3 वर्ष' : '3 years'}</option>
                  <option value="0">{hi ? 'कोई समाप्ति नहीं' : 'No expiry'}</option>
                </select>
              </div>
            )}
            {needsEvent && (
              <>
                <div>
                  <span className={label}>{hi ? 'अवसर / कार्यक्रम' : 'Occasion / programme'}</span>
                  <input className={field} value={form.eventTitle} onChange={(e) => setForm({ ...form, eventTitle: e.target.value })} placeholder="Agro Prashikshan (Agriculture Training)" />
                </div>
                <div>
                  <span className={label}>{hi ? 'कार्यक्रम दिनांक' : 'Programme date'}</span>
                  <input type="date" className={field} value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <span className={label}>{hi ? 'प्रशंसा पाठ (वैकल्पिक)' : 'Citation (optional)'}</span>
                  <textarea rows={3} className={field} value={form.citation} onChange={(e) => setForm({ ...form, citation: e.target.value })} placeholder={hi ? 'खाली छोड़ने पर मानक पाठ छपेगा' : 'Leave blank for the standard wording'} />
                </div>
              </>
            )}
            <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-3">
              <Button icon="Award" type="submit" disabled={busy === 'issue'}>
                {busy === 'issue' ? (hi ? 'जारी हो रहा है…' : 'Issuing…') : (hi ? 'जारी करें' : 'Issue document')}
              </Button>
              <span className="text-xs text-slate-500">
                {tenure
                  ? (hi ? 'नंबर अपने आप बनेगा और वैधता दर्ज होगी।' : 'The number is generated automatically and the validity is recorded.')
                  : (hi ? 'प्रमाण पत्र पर समाप्ति नहीं होती।' : 'A certificate has no expiry date.')}
              </span>
            </div>
          </form>
        </Card>
      )}

      {bulkOpen && (
        <Card className="mb-4 p-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <span className={label}>{hi ? 'भूमिका' : 'Role'}</span>
              <select className={field} value={bulkDefaults.role} onChange={(e) => setBulkDefaults({ ...bulkDefaults, role: e.target.value })}>
                {Object.entries(ROLES).map(([key, v]) => <option key={key} value={key}>{hi ? v.hi : v.en}</option>)}
              </select>
            </div>
            <div>
              <span className={label}>{hi ? 'दस्तावेज़' : 'Document'}</span>
              <select className={field} value={bulkDefaults.documentType} onChange={(e) => setBulkDefaults({ ...bulkDefaults, documentType: e.target.value })}>
                {Object.entries(DOCUMENTS).map(([key, v]) => <option key={key} value={key}>{hi ? v.hi : v.en}</option>)}
              </select>
            </div>
            <div>
              <span className={label}>{hi ? 'जारी दिनांक' : 'Issue date'}</span>
              <input type="date" className={field} value={bulkDefaults.issueDate} onChange={(e) => setBulkDefaults({ ...bulkDefaults, issueDate: e.target.value })} />
            </div>
            <div>
              <span className={label}>{hi ? 'वैधता (वर्ष)' : 'Validity (years)'}</span>
              <select className={field} value={bulkDefaults.validity} onChange={(e) => setBulkDefaults({ ...bulkDefaults, validity: e.target.value })}>
                <option value="1">{hi ? '1 वर्ष' : '1 year'}</option>
                <option value="2">{hi ? '2 वर्ष' : '2 years'}</option>
                <option value="3">{hi ? '3 वर्ष' : '3 years'}</option>
                <option value="0">{hi ? 'कोई समाप्ति नहीं' : 'No expiry'}</option>
              </select>
            </div>
            <div>
              <span className={label}>{hi ? 'स्थान / क्षेत्र' : 'Location / posting'}</span>
              <input className={field} value={bulkDefaults.location} onChange={(e) => setBulkDefaults({ ...bulkDefaults, location: e.target.value })} placeholder="Madhya Pradesh" />
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              <span className={label}>{hi ? 'एक पंक्ति में एक व्यक्ति: नाम, ईमेल, पद' : 'One person per line: name, email, designation'}</span>
              <textarea
                rows={6}
                className={field}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder={'Rajeev Pandey, rp2384155@gmail.com, State Head – Agro\nAnita Sharma, anita@example.com, Block Coordinator'}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-4">
              <Button icon="Upload" onClick={issueBulk} disabled={busy === 'bulk'}>
                {busy === 'bulk'
                  ? (hi ? 'जारी हो रहे हैं…' : 'Issuing…')
                  : `${hi ? 'जारी करें' : 'Issue'} (${parseBulk().length})`}
              </Button>
              <span className="text-xs text-slate-500">
                {hi ? 'हर पंक्ति को अलग नंबर मिलेगा; गलत पंक्ति बाक़ी को नहीं रोकेगी।' : 'Each row gets its own number; one bad row never blocks the rest.'}
              </span>
            </div>
          </div>
          {bulkResult && (
            <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
              <p className="font-bold text-[#12345A]">
                {hi ? 'बने' : 'Created'}: {bulkResult.created?.length || 0} · {hi ? 'विफल' : 'Failed'}: {bulkResult.failed?.length || 0}
              </p>
              {!!bulkResult.created?.length && (
                <p className="mt-1 text-slate-600">{bulkResult.created.map((c) => c.documentNumber).join(', ')}</p>
              )}
              {!!bulkResult.failed?.length && (
                <ul className="mt-1 list-disc pl-4 text-rose-700">
                  {bulkResult.failed.map((f) => <li key={`${f.row}-${f.name}`}>{f.row}. {f.name || '—'}: {f.message}</li>)}
                </ul>
              )}
            </div>
          )}
        </Card>
      )}

      <Card className="mb-3 p-3">
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
          <Icons.Search size={16} className="text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={hi ? 'नाम, दस्तावेज़ संख्या या पद खोजें…' : 'Search name, document number or designation…'}
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
      </Card>

      <Card className="overflow-hidden">
        {loading && !rows ? (
          <div className="p-8 text-center text-sm text-slate-500">{hi ? 'लोड हो रहा है…' : 'Loading…'}</div>
        ) : !filtered.length ? (
          <Empty label={hi ? 'अभी कोई दस्तावेज़ जारी नहीं हुआ' : 'No document issued yet'} />
        ) : (
          <>
          <div className="divide-y divide-slate-100 md:hidden">
            {filtered.map((row) => {
              const soon = row.status === 'active' && row.daysLeft !== null && row.daysLeft <= 30;
              return (
                <div key={`card-${row.id}`} className="p-3">
                  <p className="font-mono text-[12px] font-bold text-[#12345A]">{row.documentNumber}</p>
                  <p className="mt-1 font-bold text-[#12345A]">{row.fullName}</p>
                  <p className="text-xs text-slate-500">{row.metadata?.designation || (ROLES[row.role] || {})[hi ? 'hi' : 'en'] || row.role}</p>
                  {row.metadata?.location && <p className="text-xs text-slate-500">{row.metadata.location}</p>}
                  <p className="mt-1 text-xs text-slate-600">{(DOCUMENTS[row.documentType] || {})[hi ? 'hi' : 'en'] || row.documentType}</p>
                  <p className="mt-1 text-xs text-slate-600">
                    {row.validUntil
                      ? `${hi ? 'तक' : 'till'} ${day(row.validUntil)} · ${row.daysLeft >= 0 ? `${row.daysLeft} ${hi ? 'दिन शेष' : 'days left'}` : `${Math.abs(row.daysLeft)} ${hi ? 'दिन पहले समाप्त' : 'days overdue'}`}`
                      : (hi ? 'स्थायी' : 'No expiry')}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <Badge status={STATUS_BADGE[row.status] || 'review'} label={(STATUS_LABEL[row.status] || {})[hi ? 'hi' : 'en'] || row.status} />
                    {soon && <span className="text-[11px] font-bold text-amber-600">{hi ? 'नवीनीकरण' : 'Renew soon'}</span>}
                  </div>
                  <div className="mt-2"><RowActions row={row} /></div>
                </div>
              );
            })}
          </div>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-3 py-2">{hi ? 'दस्तावेज़ संख्या' : 'Document no.'}</th>
                  <th className="px-3 py-2">{hi ? 'व्यक्ति' : 'Person'}</th>
                  <th className="px-3 py-2">{hi ? 'भूमिका / पद' : 'Role / designation'}</th>
                  <th className="px-3 py-2">{hi ? 'प्रकार' : 'Type'}</th>
                  <th className="px-3 py-2">{hi ? 'वैधता' : 'Validity'}</th>
                  <th className="px-3 py-2">{hi ? 'स्थिति' : 'Status'}</th>
                  <th className="px-3 py-2 text-right">{hi ? 'कार्रवाई' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => {
                  const soon = row.status === 'active' && row.daysLeft !== null && row.daysLeft <= 30;
                  return (
                    <tr key={row.id} className="border-t border-slate-100 align-top">
                      <td className="px-3 py-2 font-mono text-[12px] font-bold text-[#12345A]">{row.documentNumber}</td>
                      <td className="px-3 py-2">
                        <p className="font-bold text-[#12345A]">{row.fullName}</p>
                        {row.email && <p className="text-xs text-slate-500">{row.email}</p>}
                        {row.metadata?.location && (
                          <p className="text-xs text-slate-500">{row.metadata.location}</p>
                        )}
                        {row.metadata?.eventTitle && (
                          <p className="text-xs text-slate-500">{row.metadata.eventTitle}</p>
                        )}
                      </td>
                      <td className="px-3 py-2 text-slate-700">
                        {row.metadata?.designation || (ROLES[row.role] || {})[hi ? 'hi' : 'en'] || row.role}
                      </td>
                      <td className="px-3 py-2 text-slate-600">{(DOCUMENTS[row.documentType] || {})[hi ? 'hi' : 'en'] || row.documentType}</td>
                      <td className="px-3 py-2 text-slate-600">
                        {row.validUntil ? (
                          <>
                            <p>{hi ? 'तक' : 'till'} {day(row.validUntil)}</p>
                            <p className={`text-xs ${soon ? 'font-bold text-amber-600' : 'text-slate-400'}`}>
                              {row.daysLeft >= 0
                                ? `${row.daysLeft} ${hi ? 'दिन शेष' : 'days left'}`
                                : `${Math.abs(row.daysLeft)} ${hi ? 'दिन पहले समाप्त' : 'days overdue'}`}
                            </p>
                          </>
                        ) : (
                          <span className="text-slate-400">{hi ? 'स्थायी' : 'No expiry'}</span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <Badge status={STATUS_BADGE[row.status] || 'review'} label={(STATUS_LABEL[row.status] || {})[hi ? 'hi' : 'en'] || row.status} />
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex justify-end"><RowActions row={row} /></div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </>
        )}
      </Card>
    </ImsLayout>
  );
}
