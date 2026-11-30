import { useEffect, useMemo, useState } from 'react';
import { Copy, Download, RefreshCw } from 'lucide-react';
import ImsLayout from '../ImsLayout';
import { Badge, Button, Card, Empty, SectionHero } from '../ui';
import { ims } from '../api';

const STATUSES = [
  { id: 'new', en: 'New', hi: 'नया' },
  { id: 'contacted', en: 'Contacted', hi: 'संपर्क हुआ' },
  { id: 'confirmed', en: 'Confirmed', hi: 'पुष्ट' },
  { id: 'attended', en: 'Attended', hi: 'प्रशिक्षण लिया' },
  { id: 'declined', en: 'Declined', hi: 'मना किया' },
];

const PUBLIC_URL = 'https://swastiksrijan.org/financial-literacy/register';

const POST_TEXT = `एक नई पहल, जागरूक और आर्थिक रूप से सशक्त भारत की ओर! 🇮🇳

आज Art for Humanity Foundation एवं Swastik Srijan Foundation Samiti के बीच एक महत्वपूर्ण एवं सार्थक चर्चा हुई। इस दौरान विस्तार से विचार-विमर्श किया गया कि किस प्रकार SEBI के माध्यम से आम लोगों तक वित्तीय जागरूकता, धन का सही प्रबंधन, बचत, निवेश की समझ और आर्थिक निर्णय लेने की सही जानकारी पहुँचाई जा सकती है।

हमारा उद्देश्य केवल लोगों को जानकारी देना नहीं, बल्कि उन्हें यह समझाना है कि वित्तीय जागरूकता उनके जीवन, परिवार, भविष्य और आर्थिक सुरक्षा के लिए कितनी महत्वपूर्ण है।

इसी दिशा में दोनों संस्थाएँ जल्द ही एक औपचारिक समझौता (MoU) करने जा रही हैं। इसके माध्यम से देश के कोने-कोने तक वित्तीय जागरूकता एवं गुणवत्तापूर्ण प्रशिक्षण पहुँचाने की योजना है।

इस पहल के अंतर्गत SEBI की टीम द्वारा प्रशिक्षण प्रदान किया जाएगा, जिसका लाभ इन वर्गों तक पहुँचाया जाएगा:
• कॉलेज एवं विश्वविद्यालयों के विद्यार्थी
• कॉर्पोरेट क्षेत्र में कार्यरत लोग
• महिलाएँ एवं महिला समूह
• लीडरशिप कम्युनिटी
• व्यवसायी एवं उद्यमी
• समाज के अन्य विभिन्न वर्ग

हमारा संकल्प है — जागरूकता केवल चर्चा तक सीमित न रहे, बल्कि हर व्यक्ति के जीवन में सकारात्मक बदलाव का माध्यम बने।

📝 निःशुल्क रजिस्ट्रेशन: ${PUBLIC_URL}

एक जागरूक नागरिक, एक सशक्त परिवार और एक आर्थिक रूप से जागरूक समाज — यही हमारी पहल का उद्देश्य है।

Swastiksrijan.org

#FinancialLiteracy #SEBI #ArtForHumanityFoundation #SwastikSrijanFoundation #FinancialAwareness #Empowerment #India`;

const csvCell = (value) => `"${String(value == null ? '' : value).replace(/"/g, '""')}"`;

export default function ImsTrainingRegistrations() {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('');
  const [status, setStatus] = useState('');
  const [notice, setNotice] = useState('');

  const load = () => {
    setBusy(true);
    setError('');
    ims.trainingRegistrations()
      .then((d) => setData(d))
      .catch((err) => setError(err.message || 'Unable to load the register.'))
      .finally(() => setBusy(false));
  };

  useEffect(load, []);

  const groups = (data && data.groups) || [];
  const records = (data && data.records) || [];
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((row) => {
      if (group && row.participantGroup !== group) return false;
      if (status && row.status !== status) return false;
      if (!q) return true;
      return [row.registrationNo, row.fullName, row.mobile, row.email, row.city, row.organisation]
        .filter(Boolean).join(' ').toLowerCase().includes(q);
    });
  }, [records, query, group, status]);

  const update = async (row, patch) => {
    setNotice('');
    try {
      const result = await ims.trainingUpdate(row.id, patch);
      setData((prev) => prev ? { ...prev, records: prev.records.map((item) => item.id === row.id ? result.registration : item) } : prev);
      setNotice(`${row.fullName} — ${patch.status ? 'status updated' : 'note saved'}.`);
    } catch (err) {
      setError(err.message || 'Could not update the lead.');
    }
  };

  const copyPost = async () => {
    try {
      await navigator.clipboard.writeText(POST_TEXT);
      setNotice('Post text copied. Paste it in Instagram / Facebook / WhatsApp.');
    } catch {
      setError('Copy failed. Select the text and copy it manually.');
    }
  };

  const exportCsv = () => {
    const header = ['Registration No', 'Name', 'Mobile', 'Email', 'City', 'State', 'Group', 'Language', 'Organisation', 'Status', 'Source', 'Note', 'Registered on'];
    const lines = [header.join(',')].concat(rows.map((row) => [
      row.registrationNo, row.fullName, row.mobile, row.email, row.city, row.state, row.participantGroup,
      row.language, row.organisation, row.status, row.source, row.note,
      row.createdAt ? new Date(row.createdAt).toLocaleString('en-IN') : '',
    ].map(csvCell).join(',')));
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `training-registrations-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  };

  const groupCount = (id) => (data && data.byGroup && data.byGroup[id]) || 0;

  return (
    <ImsLayout active="training_registrations">
      <SectionHero
        title="Training registrations"
        hi="वित्तीय साक्षरता प्रशिक्षण — रजिस्ट्रेशन"
        eyebrow="Programmes"
        icon="ClipboardList"
        actions={(
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" icon={RefreshCw} onClick={load}>{busy ? 'Loading…' : 'Refresh'}</Button>
            <Button variant="ghost" icon={Download} onClick={exportCsv}>CSV</Button>
            <Button icon={Copy} onClick={copyPost}>Copy post text</Button>
          </div>
        )}
      >
        <p className="text-sm text-white/80">
          Public form: <span className="font-mono text-xs">{PUBLIC_URL}</span> ·{' '}
          {data && data.open ? 'open — people can register now' : 'closed — the form shows "starting soon"'}
        </p>
      </SectionHero>

      {notice ? <div className="mx-4 mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 sm:mx-6">{notice}</div> : null}
      {error ? <div className="mx-4 mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 sm:mx-6">{error}</div> : null}

      <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-5">
        {groups.map((item) => (
          <Card key={item.id} className="p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{item.en}</p>
            <p className="mt-2 text-3xl font-black text-[#12345A]">{groupCount(item.id)}</p>
            <p className="text-xs text-slate-500">{item.hi}</p>
          </Card>
        ))}
      </div>

      <div className="px-4 pb-10 sm:px-6">
        <Card className="p-0">
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-4">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, mobile, city, registration no." className="min-w-[220px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <select value={group} onChange={(e) => setGroup(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="">All groups</option>
              {groups.map((item) => <option key={item.id} value={item.id}>{item.en}</option>)}
            </select>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="">All statuses</option>
              {STATUSES.map((item) => <option key={item.id} value={item.id}>{item.en}</option>)}
            </select>
            <span className="text-sm font-semibold text-slate-600">{rows.length} of {(data && data.total) || 0}</span>
          </div>

          {rows.length === 0 ? (
            <div className="p-8"><Empty label={data && data.total ? 'No registration matches this filter.' : 'No one has registered yet. The form is closed until you open it.'} /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Reg. No.</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Mobile</th>
                    <th className="px-4 py-3">City</th>
                    <th className="px-4 py-3">Group</th>
                    <th className="px-4 py-3">Registered</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Note</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-t border-slate-100 align-top">
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">{row.registrationNo || '—'}</td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-[#12345A]">{row.fullName}</p>
                        {row.organisation ? <p className="text-xs text-slate-500">{row.organisation}</p> : null}
                        {row.source ? <p className="text-[11px] text-slate-400">source: {row.source}</p> : null}
                      </td>
                      <td className="px-4 py-3">
                        <a href={`tel:+91${row.mobile}`} className="font-semibold text-[#176447]">{row.mobile}</a>
                        {row.email ? <p className="text-xs text-slate-500">{row.email}</p> : null}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{row.city || '—'}{row.state ? <span className="block text-xs text-slate-400">{row.state}</span> : null}</td>
                      <td className="px-4 py-3 text-slate-600">{(groups.find((g) => g.id === row.participantGroup) || {}).en || row.participantGroup}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">{row.createdAt ? new Date(row.createdAt).toLocaleDateString('en-IN') : '—'}</td>
                      <td className="px-4 py-3">
                        <select value={row.status} onChange={(e) => update(row, { status: e.target.value })} className="rounded-lg border border-slate-300 px-2 py-1 text-xs font-semibold">
                          {STATUSES.map((item) => <option key={item.id} value={item.id}>{item.en}</option>)}
                        </select>
                        <div className="mt-1"><Badge status={row.status} label={(STATUSES.find((s) => s.id === row.status) || {}).hi || row.status} /></div>
                      </td>
                      <td className="px-4 py-3">
                        <input defaultValue={row.note || ''} onBlur={(e) => { if ((e.target.value || '') !== (row.note || '')) update(row, { note: e.target.value }); }} placeholder="Add a note" className="w-40 rounded-lg border border-slate-300 px-2 py-1 text-xs" />
                        {row.message ? <p className="mt-1 max-w-[220px] text-[11px] leading-4 text-slate-500">“{row.message}”</p> : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </ImsLayout>
  );
}
