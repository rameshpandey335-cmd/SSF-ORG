import { useMemo, useState } from 'react';
import ImsLayout from '../ImsLayout';
import { Card, Button, SectionHero, StatStrip, DataTable, DetailModal, Field2, FormDrawer } from '../ui';
import { useLang } from '../LangContext';
import { ims } from '../api';
import { schemaFor } from '../schemas';
import { useResourceRecords } from '../record';

// Who we apply to, and who to call when the portal misbehaves.
const PORTAL = {
  name: 'Soulace — CSR proposal portal',
  support: 'Karthikeyan',
  phone: '+91-88262 95842',
  email: 'karthikeyan@soulace.in',
};

const STATUS = {
  draft: { en: 'Draft', hi: 'प्रारूप', cls: 'bg-slate-100 text-slate-600' },
  submitted: { en: 'Submitted', hi: 'जमा', cls: 'bg-blue-100 text-blue-700' },
  under_review: { en: 'Under review', hi: 'समीक्षा में', cls: 'bg-amber-100 text-amber-800' },
  stage1_failed: { en: 'Stage-1 failed', hi: 'चरण-1 असफल', cls: 'bg-rose-100 text-rose-700' },
  stage1_passed: { en: 'Stage-1 passed', hi: 'चरण-1 उत्तीर्ण', cls: 'bg-emerald-100 text-emerald-700' },
  approved: { en: 'Approved', hi: 'स्वीकृत', cls: 'bg-emerald-100 text-emerald-700' },
  rejected: { en: 'Rejected', hi: 'अस्वीकृत', cls: 'bg-rose-100 text-rose-700' },
  withdrawn: { en: 'Withdrawn', hi: 'वापस लिया', cls: 'bg-slate-100 text-slate-500' },
};

const crore = (v) => `₹${(Number(v || 0) / 1e7).toFixed(2)} Cr`;

export default function ImsProposals() {
  const { lang } = useLang();
  const hi = lang === 'hi';
  const { rows, reload } = useResourceRecords('proposals');
  const [detail, setDetail] = useState(null);
  const [drawer, setDrawer] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const initial = useMemo(() => ({ funder: PORTAL.name, proposalStatus: 'draft', formStatus: 'draft' }), []);
  const list = rows || [];
  const total = list.reduce((s, p) => s + (Number(p.budgetRequested) || 0), 0);
  const underReview = list.filter((p) => p.proposalStatus === 'under_review').length;
  const notCleared = list.filter((p) => ['stage1_failed', 'rejected'].includes(p.proposalStatus)).length;

  const create = async (form) => {
    setSaving(true);
    try { await ims.create('proposals', form); setDrawer(false); reload(); } finally { setSaving(false); }
  };

  const saveEdit = async (form) => {
    setSaving(true);
    try {
      await ims.update('proposals', editing.id, form);
      setEditing(null);
      setDetail(null);
      reload();
    } finally { setSaving(false); }
  };

  const cols = [
    { key: 'recordId', en: 'Ref', render: (r) => <span className="font-mono text-xs text-slate-500">{r.recordId}</span> },
    { key: 'programName', en: 'Programme', hi: 'कार्यक्रम', render: (r) => <span className="font-semibold text-[#12345A]">{r.programName || '—'}</span> },
    { key: 'scheme', en: 'RFP / Scheme', hi: 'योजना', render: (r) => r.scheme || '—' },
    { key: 'budgetRequested', en: 'Budget', hi: 'बजट', align: 'right', render: (r) => <span className="font-bold tabular-nums text-[#12345A]">{crore(r.budgetRequested)}</span> },
    {
      key: 'proposalStatus',
      en: 'Status',
      hi: 'स्थिति',
      render: (r) => {
        const s = STATUS[r.proposalStatus] || STATUS.draft;
        return <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${s.cls}`}>{hi ? s.hi : s.en}</span>;
      },
    },
    { key: 'formStatus', en: 'Form', hi: 'फ़ॉर्म', render: (r) => <span className="capitalize text-slate-600">{String(r.formStatus || '—').replace(/_/g, ' ')}</span> },
    {
      key: 'submittedOn',
      en: 'Submitted',
      hi: 'जमा',
      render: (r) => (r.submittedOn ? `${r.submittedOn}${r.submittedTime ? ` · ${r.submittedTime}` : ''}` : '—'),
    },
    { key: 'nextAction', en: 'Next action', hi: 'अगला कदम', render: (r) => <span className="text-slate-600">{r.nextAction ? String(r.nextAction).slice(0, 54) : '—'}</span> },
  ];

  return (
    <ImsLayout active="programmes">
      <SectionHero
        title={hi ? 'अनुदान प्रस्ताव' : 'Funding proposals'}
        hi="अनुदान प्रस्ताव"
        eyebrow={hi ? 'कार्यक्रम' : 'Programmes'}
        icon="FileSignature"
        tone="navy"
        actions={<Button icon="Plus" onClick={() => setDrawer(true)}>{hi ? 'नया प्रस्ताव' : 'New proposal'}</Button>}
      >
        <p className="text-sm text-white/80">
          {hi
            ? 'हर आवेदन एक ही जगह — किस दाता को, कितनी राशि, किस स्थिति में, और अगला कदम क्या है।'
            : 'Every application we file with a funder in one place — to whom, how much, where it stands, and what happens next.'}
        </p>
      </SectionHero>

      <div className="mb-5">
        <StatStrip
          items={[
            { label: hi ? 'कुल अनुरोधित' : 'Total requested', value: crore(total), icon: 'IndianRupee', tone: 'navy' },
            { label: hi ? 'कुल प्रस्ताव' : 'Proposals', value: String(list.length), icon: 'Files', tone: 'orange' },
            { label: hi ? 'समीक्षा में' : 'Under review', value: String(underReview), icon: 'Clock', tone: 'green' },
            { label: hi ? 'चरण-1 असफल' : 'Not cleared', value: String(notCleared), icon: 'TriangleAlert', tone: 'red' },
          ]}
        />
      </div>

      <Card className="mb-5 p-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-black uppercase tracking-[.18em] text-slate-400">{hi ? 'पोर्टल' : 'Portal'}</p>
            <p className="mt-1 text-sm font-bold text-[#12345A]">{PORTAL.name}</p>
            <p className="mt-1 text-xs text-slate-500">
              {hi ? 'सहायता के लिए संपर्क' : 'For clarification / support'}: <span className="font-semibold text-slate-700">{PORTAL.support}</span> ·{' '}
              <a className="text-[#12345A] underline decoration-slate-300" href={`tel:${PORTAL.phone.replace(/[^+\d]/g, '')}`}>{PORTAL.phone}</a> ·{' '}
              <a className="text-[#12345A] underline decoration-slate-300" href={`mailto:${PORTAL.email}`}>{PORTAL.email}</a>
            </p>
          </div>
          <div className="text-xs text-slate-500">
            <p><span className="font-semibold text-slate-600">{hi ? 'संस्था' : 'NGO'}:</span> Swastik Srijan Foundation Samiti</p>
            <p className="mt-0.5"><span className="font-semibold text-slate-600">PAN:</span> AAKAS7123H</p>
            <p className="mt-0.5"><span className="font-semibold text-slate-600">{hi ? 'मोबाइल' : 'Mobile'}:</span> 9718346691</p>
            <p className="mt-0.5"><span className="font-semibold text-slate-600">{hi ? 'ईमेल' : 'Email'}:</span> swastiksrijanfoundation@gmail.com</p>
          </div>
        </div>
      </Card>

      <DataTable rows={list} columns={cols} onRowClick={setDetail} empty={hi ? 'अभी कोई प्रस्ताव दर्ज नहीं' : 'No proposal recorded yet'} />

      <p className="mt-3 text-[11.5px] leading-5 text-slate-400">
        {hi
          ? 'बजट रुपये में सुरक्षित रहता है और यहाँ करोड़ में दिखता है। स्थिति बदलने पर पंक्ति खोलकर संपादित करें — इतिहास ऑडिट ट्रेल में रहता है।'
          : 'The budget is stored in rupees and shown in crores. Open a row to change its status — every edit stays in the audit trail.'}
      </p>

      {detail && (
        <DetailModal
          open
          onClose={() => setDetail(null)}
          wide
          title={detail.programName || detail.recordId}
          subtitle={`${detail.recordId} · ${detail.scheme || ''}`}
          actions={<Button icon="Pencil" onClick={() => setEditing(detail)}>{hi ? 'संपादित करें' : 'Edit'}</Button>}
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Field2 label={['Budget requested', 'अनुरोधित बजट']} value={crore(detail.budgetRequested)} />
              <Field2 label={['Status', 'स्थिति']} value={(STATUS[detail.proposalStatus] || STATUS.draft)[hi ? 'hi' : 'en']} />
              <Field2 label={['Form status', 'फ़ॉर्म स्थिति']} value={detail.formStatus || '—'} />
              <Field2 label={['Funder / portal', 'दाता / पोर्टल']} value={detail.funder || '—'} />
              <Field2 label={['Submitted', 'जमा']} value={detail.submittedOn ? `${detail.submittedOn} ${detail.submittedTime || ''}`.trim() : '—'} />
              <Field2 label={['Portal reference', 'पोर्टल संदर्भ']} value={detail.portalRef || '—'} />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{hi ? 'अगला कदम' : 'Next action'}</div>
              <p className="mt-1 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-sm text-slate-700">{detail.nextAction || '—'}</p>
            </div>
            {detail.notes && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{hi ? 'टिप्पणी' : 'Notes'}</div>
                <p className="mt-1 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-sm text-slate-700">{detail.notes}</p>
              </div>
            )}
          </div>
        </DetailModal>
      )}

      <FormDrawer
        open={Boolean(editing)}
        title={hi ? 'प्रस्ताव संपादित करें' : 'Edit proposal'}
        schema={schemaFor('proposals')}
        initial={editing || {}}
        saving={saving}
        onClose={() => setEditing(null)}
        onSubmit={saveEdit}
      />

      <FormDrawer
        open={drawer}
        title={hi ? 'नया प्रस्ताव' : 'New proposal'}
        schema={schemaFor('proposals')}
        initial={initial}
        saving={saving}
        onClose={() => setDrawer(false)}
        onSubmit={create}
      />
    </ImsLayout>
  );
}
