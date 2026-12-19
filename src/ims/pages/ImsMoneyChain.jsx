import { useEffect, useMemo, useState } from 'react';
import * as Icons from 'lucide-react';
import ImsLayout from '../ImsLayout';
import { csvCell } from '../excel';
import { Card, Spinner } from '../ui';
import { useLang } from '../LangContext';
import { ims } from '../api';

const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
const MODE_HI = { cash: 'नकद', upi: 'UPI', bank: 'बैंक', cheque: 'चेक', 'In-kind': 'वस्तु रूप में', 'bank transfer': 'बैंक ट्रांसफर' };
const TYPE_HI = {
  donation: 'दान', expense: 'खर्च', membership: 'सदस्यता शुल्क', sahyog: 'सहयोग (वस्तु)', opening: 'प्रारंभिक शेष',
  receipt: 'आय', payment: 'भुगतान', journal: 'जर्नल',
};

export default function ImsMoneyChain() {
  const { lang } = useLang();
  const hi = lang === 'hi';
  const [rows, setRows] = useState(null);
  const [donors, setDonors] = useState([]);
  const [parties, setParties] = useState([]);
  const [persons, setPersons] = useState([]);
  const [ledger, setLedger] = useState([]);
  const [error, setError] = useState('');
  const [dir, setDir] = useState('all');
  const [q, setQ] = useState('');

  useEffect(() => {
    Promise.all([
      ims.receiptsPayments(),
      ims.list('donors', { limit: 200 }).catch(() => ({ records: [] })),
      ims.list('parties', { limit: 200 }).catch(() => ({ records: [] })),
      ims.list('persons', { limit: 500 }).catch(() => ({ records: [] })),
      ims.list('ledger', { limit: 1000 }).catch(() => ({ records: [] })),
    ]).then(([rp, dn, pt, pr, lg]) => {
      setRows(rp.records || []);
      setDonors(dn.records || []);
      setParties(pt.records || []);
      setPersons(pr.records || []);
      setLedger(lg.records || []);
    }).catch((e) => setError(e.message || 'Could not load the money register'));
  }, []);

  const nameOf = (r) => {
    const person = (id) => (persons.find((p) => p.id === id) || {}).fullName;
    if (r.donorId) {
      const d = donors.find((x) => x.id === r.donorId);
      return person(d?.personId) || `दानदाता #${r.donorId}`;
    }
    if (r.partyId) return (parties.find((x) => x.id === r.partyId) || {}).name || `पक्षकार #${r.partyId}`;
    if (r.personId) return person(r.personId) || `व्यक्ति #${r.personId}`;
    return '—';
  };

  const list = useMemo(() => {
    const arr = (rows || []).map((r) => {
      const lines = (ledger || []).filter((l) => l.transactionId === r.id || l.transactionNo === r.transactionNo);
      return { ...r, who: nameOf(r), lines: lines.length, amount: Number(r.amount || 0) };
    });
    const f = arr.filter((r) => (dir === 'all' ? true : r.direction === dir));
    if (!q) return f;
    return f.filter((r) => `${r.transactionNo} ${r.who} ${r.transactionType} ${r.paymentMode} ${r.sourceModule} ${r.narration || ''}`.toLowerCase().includes(q.toLowerCase()));
  });

  const totalIn = (rows || []).filter((r) => r.direction === 'in').reduce((s, r) => s + Number(r.amount || 0), 0);
  const totalOut = (rows || []).filter((r) => r.direction === 'out').reduce((s, r) => s + Number(r.amount || 0), 0);
  const cash = (rows || []).filter((r) => String(r.paymentMode || '').toLowerCase() === 'cash').length;
  const online = (rows || []).length - cash;

  const exportCsv = () => {
    const head = ['Date', 'Ref', 'Direction', 'From / To', 'Purpose', 'Mode', 'Amount', 'Voucher', 'Ledger lines'];
    const body = list.map((r) => [r.txnDate, r.transactionNo, r.direction, r.who, r.narration || r.transactionType, r.paymentMode, r.amount, r.voucherId || '', r.lines]);
    const csv = [head, ...body].map((a) => a.map(csvCell).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'ssf-money-chain.csv'; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <ImsLayout active="finance">
      <section className="mb-4 rounded-2xl bg-[#12345A] p-6 text-white">
        <p className="text-[11px] font-black uppercase tracking-[.22em] text-[#F7A814]">
          {hi ? 'पैसे की कड़ी' : 'The money chain'}
        </p>
        <h1 className="mt-1 text-2xl font-black text-white sm:text-[30px]">
          {hi ? 'कहाँ से आया, कहाँ गया, किस पर' : 'Where it came from, where it went, on what'}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-white/75">
          {hi
            ? 'हर रुपया एक ही जगह दर्ज होता है — वहीं से वाउचर, ट्रांजैक्शन और बहीखाता तीनों बनते हैं। इसलिए यह सूची और बहीखाता कभी अलग नहीं हो सकते।'
            : 'Each rupee is entered once — the voucher, the transaction and the ledger lines all come from that single entry, so this list and the books cannot disagree.'}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 text-center md:grid-cols-4">
          {[
            [hi ? 'कुल आय' : 'Total in', money(totalIn)],
            [hi ? 'कुल व्यय' : 'Total out', money(totalOut)],
            [hi ? 'शेष' : 'Balance', money(totalIn - totalOut)],
            [hi ? 'नकद / ऑनलाइन' : 'Cash / online', `${cash} / ${online}`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-white/10 px-3 py-2">
              <span className="block text-[10px] font-bold uppercase tracking-wide text-white/60">{k}</span>
              <span className="text-lg font-black text-white">{rows ? v : '—'}</span>
            </div>
          ))}
        </div>
      </section>

      {error && <Card className="mb-3 border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</Card>}

      <Card className="mb-4 flex flex-wrap items-center gap-2 p-3">
        {[
          ['all', hi ? 'सब' : 'All'],
          ['in', hi ? 'आय' : 'In'],
          ['out', hi ? 'व्यय' : 'Out'],
        ].map(([id, label]) => (
          <button key={id} type="button" onClick={() => setDir(id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold ${dir === id ? 'bg-[#12345A] text-white' : 'bg-slate-100 text-slate-600'}`}>{label}</button>
        ))}
        <div className="relative min-w-[200px] flex-1">
          <Icons.Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={hi ? 'किससे, क्यों, किस माध्यम से…' : 'Search by who, purpose, mode…'}
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#176447]" />
        </div>
        <button type="button" onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-lg bg-[#176447] px-3 py-2 text-xs font-bold text-white">
          <Icons.Download size={14} /> CSV
        </button>
        <a href="/ims/finance/receipts-payments" className="inline-flex items-center gap-1.5 rounded-lg bg-[#12345A] px-3 py-2 text-xs font-bold text-white">
          <Icons.Plus size={14} /> {hi ? 'नई प्रविष्टि' : 'New entry'}
        </a>
      </Card>

      {!rows && !error && <Spinner />}

      {rows && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-left text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-2.5">{hi ? 'तिथि' : 'Date'}</th>
                  <th className="px-4 py-2.5">{hi ? 'संदर्भ' : 'Ref'}</th>
                  <th className="px-4 py-2.5">{hi ? 'किससे / किसको' : 'From / to'}</th>
                  <th className="px-4 py-2.5">{hi ? 'क्यों' : 'Purpose'}</th>
                  <th className="px-4 py-2.5">{hi ? 'माध्यम' : 'Mode'}</th>
                  <th className="px-4 py-2.5 text-right">{hi ? 'राशि' : 'Amount'}</th>
                  <th className="px-4 py-2.5">{hi ? 'वाउचर' : 'Voucher'}</th>
                  <th className="px-4 py-2.5">{hi ? 'बही' : 'Ledger'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.length === 0 && (
                  <tr><td colSpan={8} className="px-4 py-6 text-center text-sm text-slate-400">{hi ? 'कोई प्रविष्टि नहीं' : 'No entries'}</td></tr>
                )}
                {list.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 text-slate-600">{r.txnDate}</td>
                    <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500">{r.transactionNo}</td>
                    <td className="px-4 py-2.5 font-semibold text-[#12345A]">{r.who}</td>
                    <td className="px-4 py-2.5 text-slate-600" title={r.narration || ''}>
                      {r.narration ? String(r.narration).slice(0, 46) : (hi ? (TYPE_HI[r.transactionType] || r.transactionType) : r.transactionType)}
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">{hi ? (MODE_HI[r.paymentMode] || r.paymentMode) : r.paymentMode}</td>
                    <td className={`px-4 py-2.5 text-right font-bold ${r.direction === 'in' ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {r.direction === 'in' ? '+' : '−'}{money(r.amount)}
                    </td>
                    <td className="px-4 py-2.5 text-[11px] text-slate-500">{r.voucherId ? `VCH #${r.voucherId}` : '—'}</td>
                    <td className="px-4 py-2.5 text-[11px] text-slate-500">{r.lines ? `${r.lines} ${hi ? 'पंक्ति' : 'lines'}` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <p className="mt-3 text-[11.5px] leading-5 text-slate-400">
        {hi
          ? 'नोट: जिन पुरानी पंक्तियों में वाउचर या बही नहीं दिख रही, वे प्रविष्टियाँ बहीखाता-इंजन से पहले की हैं — उन्हें "नई प्रविष्टि" से दोबारा डालें या बहीखाता पुनः बनाएँ।'
          : 'Rows without a voucher or ledger lines predate the accounting engine — re-enter them through New entry or rebuild the books.'}
      </p>
    </ImsLayout>
  );
}
