import { useMemo, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import * as Icons from 'lucide-react';
import ImsLayout from '../ImsLayout';
import { Button, SectionHero, DataTable, Badge, FormDrawer } from '../ui';
import { useLang } from '../LangContext';
import { ims } from '../api';
import { schemaFor } from '../schemas';
import { useResourceRecords } from '../record';

// Members list — row click opens Member 360; edit/archive stay on the row.
export default function ImsMembersList() {
  const { t } = useLang();
  const navigate = useNavigate();
  const { rows: members, reload } = useResourceRecords('members');
  const { rows: persons } = useResourceRecords('persons');
  const [drawer, setDrawer] = useState(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const nameOf = useMemo(() => {
    const map = {};
    (persons || []).forEach((p) => { map[p.id] = p.fullName || p.recordId; });
    return (id) => map[id] || (id ? `#${id}` : '—');
  }, [persons]);

  const submit = async (form) => {
    setSaving(true);
    setErr('');
    try {
      if (drawer && drawer.mode === 'edit') await ims.update('members', drawer.record.id, form);
      else await ims.create('members', form);
      setDrawer(null);
      reload();
    } catch (e) { setErr(e.message); } finally { setSaving(false); }
  };

  const archive = async (row) => {
    if (!confirm(`${t('archive')}: ${nameOf(row.personId)} (${row.memberNo || row.recordId})?`)) return;
    try { await ims.archive('members', row.id, 'archived from member register'); reload(); } catch (e) { setErr(e.message); }
  };

  const cols = [
    { key: 'recordId', en: 'Member No', hi: 'सदस्य संख्या', render: (r) => <span className="font-mono text-xs text-slate-500">{r.memberNo || r.recordId}</span> },
    { key: 'personId', en: 'Member', hi: 'सदस्य', render: (r) => <span className="font-semibold text-[#12345A]">{nameOf(r.personId)}</span> },
    { key: 'category', en: 'Category (Rule 5)', hi: 'श्रेणी (नियम 5)', render: (r) => r.category || '—' },
    { key: 'admissionDate', en: 'Admission (Rule 9)', hi: 'प्रवेश (नियम 9)', render: (r) => r.admissionDate || '—' },
    { key: 'receiptNumber', en: 'Receipt No. (Rule 9)', hi: 'रसीद संख्या (नियम 9)', render: (r) => r.receiptNumber || <span className="text-rose-600">missing</span> },
    { key: 'feeAmount', en: 'Fee (Rule 5)', hi: 'शुल्क (नियम 5)', render: (r) => (r.feeAmount ? `₹${r.feeAmount} / ${r.feeFrequency || ''}` : <span className="text-rose-600">missing</span>) },
    // The register file drives the real status; applicationStatus only says
    // whether the membership was ever approved.
    { key: 'status', en: 'Status', hi: 'स्थिति', render: (r) => <Badge status={r.status || r.applicationStatus} /> },
    {
      key: '__actions', en: 'Actions', hi: 'कार्रवाई', align: 'right',
      render: (r) => (
        <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <button onClick={() => setDrawer({ mode: 'edit', record: r })} className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#176447]" title={t('edit')}><Icons.Pencil size={16} /></button>
          <button onClick={() => navigate({ to: '/ims/member/$id', params: { id: String(r.id) } })} className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#12345A]" title="Member 360"><Icons.Eye size={16} /></button>
          <button onClick={() => archive(r)} className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" title={t('archive')}><Icons.Archive size={16} /></button>
        </div>
      ),
    },
  ];

  return (
    <ImsLayout active="members">
      <SectionHero title={t('members')} hi="सदस्य" eyebrow={t('governance')} icon="IdCard"
        actions={<Button variant="hero" icon="Plus" onClick={() => setDrawer({ mode: 'new', record: {} })}>{t('new_record')}</Button>} />
      <p className="mb-3 text-sm text-slate-500">{t('member_360')}: {t('overview')} → Fee/Dues → {t('attendance')} → {t('cases')} → {t('documents')} → {t('history_tab')}</p>
      {err && <p className="mb-3 rounded bg-rose-50 px-3 py-2 text-sm text-rose-700">{err}</p>}
      <DataTable columns={cols} rows={members} onRowClick={(r) => navigate({ to: '/ims/member/$id', params: { id: String(r.id) } })} empty={t('no_records')} />
      <FormDrawer open={!!drawer} title={drawer && drawer.mode === 'edit' ? t('edit') : t('new_record')}
        schema={schemaFor('members')} initial={(drawer && drawer.record) || {}} saving={saving}
        onClose={() => setDrawer(null)} onSubmit={submit} />
    </ImsLayout>
  );
}
