import { useEffect, useMemo, useState } from 'react';
import * as Icons from 'lucide-react';
import ImsLayout from '../ImsLayout';
import { Card, Spinner } from '../ui';
import { useLang } from '../LangContext';
import { ims } from '../api';

const today = () => new Date().toISOString().slice(0, 10);
const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
const days = (d) => (d ? Math.floor((new Date(d) - new Date(today())) / 86400000) : null);

// The obligations the Foundation is actually asked about by a bank, a company's
// CSR cell or a government department. The due date is NOT hard-coded law: it is
// read from the compliance register, where the CA/CS enters the date that
// applies to the year. Nothing here guesses a statutory deadline.
const OBLIGATIONS = [
  { key: 'itr', words: ['itr', 'income tax'], hi: 'आयकर विवरण (ITR-7)', en: 'Income tax return (ITR-7)', who: 'आयकर विभाग', ev: 'documents' },
  { key: '12a', words: ['12a'], hi: '12A पंजीकरण नवीनीकरण', en: '12A registration renewal', who: 'आयकर विभाग', ev: 'documents' },
  { key: '80g', words: ['80g'], hi: '80G प्रमाणपत्र नवीनीकरण', en: '80G certificate renewal', who: 'आयकर विभाग', ev: 'documents' },
  { key: 'audit', words: ['audit'], hi: 'लेखापरीक्षा रिपोर्ट', en: 'Audit report', who: 'लेखापरीक्षक', ev: 'audits' },
  { key: 'agm', words: ['agm', 'annual general'], hi: 'वार्षिक आम सभा', en: 'Annual general body meeting', who: 'संस्था (नियम 10)', ev: 'meetings' },
  { key: 'csr1', words: ['csr-1', 'csr1', 'csr 1'], hi: 'CSR-1 (कंपनी की ओर से)', en: 'CSR-1 filing', who: 'MCA / कंपनी', ev: 'documents' },
  { key: 'util', words: ['utilisation', 'utilization', 'उपयोग प्रमाणपत्र'], hi: 'उपयोग प्रमाणपत्र (Utilisation certificate)', en: 'Utilisation certificate', who: 'अनुदानकर्ता', ev: 'grants' },
  { key: 'fcra', words: ['fcra'], hi: 'FCRA (यदि विदेशी सहयोग हो)', en: 'FCRA (if foreign funds)', who: 'गृह मंत्रालय', ev: 'documents' },
  { key: 'gst', words: ['gst'], hi: 'GST विवरणी (यदि लागू)', en: 'GST returns (if applicable)', who: 'GST विभाग', ev: 'documents' },
];

export default function ImsComplianceCalendar() {
  const { lang } = useLang();
  const hi = lang === 'hi';
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      ims.list('compliance', { limit: 500 }).catch(() => ({ records: [] })),
      ims.list('audits', { limit: 200 }).catch(() => ({ records: [] })),
      ims.list('grants', { limit: 200 }).catch(() => ({ records: [] })),
      ims.list('documents', { limit: 500 }).catch(() => ({ records: [] })),
      ims.list('meetings', { limit: 200 }).catch(() => ({ records: [] })),
      ims.list('costCentres', { limit: 200 }).catch(() => ({ records: [] })),
      ims.list('transactions', { limit: 1000 }).catch(() => ({ records: [] })),
      ims.list('donations', { limit: 500 }).catch(() => ({ records: [] })),
    ]).then(([comp, audits, grants, docs, meetings, cc, txns, donations]) => setData({
      comp: comp.records || [], audits: audits.records || [], grants: grants.records || [],
      docs: docs.records || [], meetings: meetings.records || [], cc: cc.records || [],
      txns: txns.records || [], donations: donations.records || [],
    })).catch((e) => setError(e.message || 'Could not load compliance data'));
  }, []);

  const rows = useMemo(() => {
    if (!data) return [];
    return OBLIGATIONS.map((o) => {
      const record = data.comp.find((c) => {
        const text = String(c.obligation || '').toLowerCase();
        return o.words.some((w) => text.includes(w));
      });
      const due = record?.nextDueDate || record?.dueDate || '';
      const left = days(due);
      const status = record?.complianceStatus
        ? String(record.complianceStatus).toLowerCase()
        : (record ? 'in progress' : 'not recorded');
      return { ...o, record, due, left, status };
    });
  }, [data]);

  const csr = useMemo(() => {
    if (!data) return null;
    const spend = {};
    for (const t of data.txns) {
      if (t.direction !== 'out') continue;
      const key = (data.cc.find((c) => c.id === t.costCentreId) || {}).name || (hi ? 'बिना लागत केंद्र' : 'Unassigned');
      spend[key] = (spend[key] || 0) + Number(t.amount || 0);
    }
    const totalSpend = Object.values(spend).reduce((s, n) => s + n, 0);
    const grantTotal = data.grants.reduce((s, g) => s + Number(g.amount || 0), 0);
    const certPending = data.grants.filter((g) => !g.utilisationCertNo).length;
    return { spend, totalSpend, grantTotal, certPending };
  }, [data, hi]);

  const DONE = /complete|closed|filed|done|submitted|approved/i;
  const statusChip = (r) => {
    if (r.record && DONE.test(r.status)) {
      return <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700">{r.status}</span>;
    }
    if (!r.record) return <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-bold text-slate-500">{hi ? 'दर्ज नहीं' : 'Not recorded'}</span>;
    if (r.left !== null && r.left < 0) return <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10.5px] font-bold text-rose-700">{hi ? `${-r.left} दिन विलंब` : `${-r.left} days late`}</span>;
    if (r.left !== null && r.left <= 30) return <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10.5px] font-bold text-amber-700">{hi ? `${r.left} दिन शेष` : `${r.left} days left`}</span>;
    return <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700">{r.status}</span>;
  };

  return (
    <ImsLayout active="compliance">
      <section className="mb-4 rounded-2xl bg-[#12345A] p-6 text-white">
        <p className="text-[11px] font-black uppercase tracking-[.22em] text-[#F7A814]">
          {hi ? 'अनुपालन एवं CSR' : 'Compliance & CSR'}
        </p>
        <h1 className="mt-1 text-2xl font-black text-white sm:text-[30px]">
          {hi ? 'कौन-सा काग़ज़ कब चाहिए — एक पर्ची पर' : 'Which paper is due when — on one sheet'}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-white/75">
          {hi
            ? 'तिथियाँ यहाँ नहीं गढ़ी गई हैं — वे अनुपालन रजिस्टर से आती हैं, जहाँ CA/CS वह तिथि भरते हैं जो उस वर्ष लागू है। जो प्रविष्टि नहीं है वह "दर्ज नहीं" दिखती है, छिपती नहीं।'
            : 'No deadline is invented here — each comes from the compliance register, where the CA/CS enters the date that applies that year. Anything not entered shows as "not recorded" instead of being hidden.'}
        </p>
      </section>

      {error && <Card className="mb-3 border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</Card>}
      {!data && !error && <Spinner />}

      {data && (
        <>
          <Card className="mb-4 overflow-hidden">
            <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-2.5">
              <h2 className="text-xs font-black uppercase tracking-wide text-slate-600">
                {hi ? 'वैधानिक अनुपालन' : 'Statutory obligations'} · {rows.length}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-white text-left text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-2.5">{hi ? 'बाध्यता' : 'Obligation'}</th>
                    <th className="px-4 py-2.5">{hi ? 'किसके सामने' : 'Authority'}</th>
                    <th className="px-4 py-2.5">{hi ? 'अगली तिथि' : 'Next due'}</th>
                    <th className="px-4 py-2.5">{hi ? 'स्थिति' : 'Status'}</th>
                    <th className="px-4 py-2.5">{hi ? 'साक्ष्य' : 'Evidence'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((r) => {
                    const ev = r.ev === 'documents' ? data.docs.length : r.ev === 'audits' ? data.audits.length : r.ev === 'meetings' ? data.meetings.length : data.grants.length;
                    return (
                      <tr key={r.key} className="hover:bg-slate-50/70">
                        <td className="px-4 py-2.5 font-semibold text-[#12345A]">{hi ? r.hi : r.en}</td>
                        <td className="px-4 py-2.5 text-slate-600">{r.who}</td>
                        <td className="px-4 py-2.5 text-slate-600">{r.due || '—'}</td>
                        <td className="px-4 py-2.5">{statusChip(r)}</td>
                        <td className="px-4 py-2.5 text-[11px] text-slate-500">
                          <a className="font-bold text-[#176447] hover:underline" href={`/ims/r/${r.ev}`}>
                            {r.ev} · {ev}
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="border-t border-slate-100 px-4 py-2 text-[11px] text-slate-400">
              {hi
                ? 'तिथि भरने के लिए: अनुपालन रजिस्टर → नई प्रविष्टि → बाध्यता, कानूनी स्रोत, अगली तिथि।'
                : 'To fill a date: compliance register → New → obligation, legal source, next due date.'}
            </p>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="p-4">
              <h2 className="mb-3 text-xs font-black uppercase tracking-wide text-slate-600">
                {hi ? 'CSR पैकेट — कंपनी को क्या देना है' : 'CSR pack — what a company is given'}
              </h2>
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  [hi ? 'कुल व्यय' : 'Total spend', money(csr.totalSpend)],
                  [hi ? 'अनुदान' : 'Grants', money(csr.grantTotal)],
                  [hi ? 'UC बाकी' : 'UC pending', String(csr.certPending)],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-lg bg-slate-50 px-2 py-2">
                    <span className="block text-[10px] font-bold uppercase text-slate-400">{k}</span>
                    <span className="text-sm font-black text-[#12345A]">{v}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 space-y-1.5">
                {Object.entries(csr.spend).length === 0 && (
                  <p className="text-[12px] text-slate-400">{hi ? 'अभी कोई व्यय दर्ज नहीं' : 'No spend recorded yet'}</p>
                )}
                {Object.entries(csr.spend).sort((a, b) => b[1] - a[1]).map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-3">
                    <span className="truncate text-[12px] text-slate-600">{k}</span>
                    <span className="text-[12px] font-bold text-[#12345A]">{money(v)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <a href="/ims/money-chain" className="inline-flex items-center gap-1.5 rounded-lg bg-[#12345A] px-2.5 py-1.5 text-[11px] font-bold text-white">
                  <Icons.ArrowLeftRight size={13} /> {hi ? 'पैसे की कड़ी' : 'Money chain'}
                </a>
                <a href="/ims/r/grants" className="inline-flex items-center gap-1.5 rounded-lg bg-[#176447] px-2.5 py-1.5 text-[11px] font-bold text-white">
                  <Icons.HandCoins size={13} /> {hi ? 'अनुदान रजिस्टर' : 'Grants'}
                </a>
              </div>
            </Card>

            <Card className="p-4">
              <h2 className="mb-3 text-xs font-black uppercase tracking-wide text-slate-600">
                {hi ? 'सरकारी अनुदान — शर्तें एवं उपयोग' : 'Government grants — conditions and use'}
              </h2>
              {data.grants.length === 0 && (
                <p className="text-[12px] text-slate-400">
                  {hi ? 'कोई अनुदान दर्ज नहीं। मिलते ही यहाँ शर्तें, उपयोग तिथि और प्रमाणपत्र दिखेंगे।'
                      : 'No grants recorded. Once one arrives, conditions, utilisation date and certificate appear here.'}
                </p>
              )}
              <div className="space-y-2">
                {data.grants.slice(0, 6).map((g) => (
                  <div key={g.id} className="rounded-lg border border-slate-200 p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-bold text-[#12345A]">{g.recordId}</span>
                      <span className="text-[12px] font-black text-[#12345A]">{money(g.amount)}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {hi ? 'उपयोग तिथि' : 'Utilisation'}: {g.utilisationDue || '—'} · {hi ? 'प्रमाणपत्र' : 'Certificate'}: {g.utilisationCertNo || '—'}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </ImsLayout>
  );
}
