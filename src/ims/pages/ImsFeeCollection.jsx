import { useEffect, useMemo, useRef, useState } from 'react';
import * as Icons from 'lucide-react';
import ImsLayout from '../ImsLayout';
import { Card, Spinner } from '../ui';
import { useSearch } from '@tanstack/react-router';
import { useLang } from '../LangContext';
import { ims } from '../api';
import ReceiptShare from '../ReceiptShare';

// Fee schedule is fixed by the manual, Rule 9 — not typed in again by the user.
const FEE = {
  'Patron': { amount: 10000, label: 'Guardian / Patron (₹10,000+)' },
  'Lifetime': { amount: 8000, label: 'Lifetime (₹8,000+)' },
  'Executive Member': { amount: 1200, label: 'Ordinary — annual (₹1,200)' },
  'General Member': { amount: 1200, label: 'Ordinary — annual (₹1,200)' },
  'Honorary': { amount: 0, label: 'Honorary — fixed by the Committee' },
};
const MODES = ['Cash', 'UPI', 'Bank transfer', 'Cheque', 'Demand draft'];

const today = () => new Date().toISOString().slice(0, 10);
const addYear = (d) => {
  const x = new Date(d || new Date());
  x.setFullYear(x.getFullYear() + 1);
  x.setDate(x.getDate() - 1);
  return x.toISOString().slice(0, 10);
};
const daysBetween = (a, b) => Math.floor((new Date(b) - new Date(a)) / 86400000);
const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

export default function ImsFeeCollection() {
  const { member: memberParam } = useSearch({ from: '/ims/fee-collection' });
  const { lang } = useLang();
  const hi = lang === 'hi';
  const [members, setMembers] = useState(null);
  const [persons, setPersons] = useState(null);
  const [receipts, setReceipts] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [done, setDone] = useState('');

  const load = () => {
    setError('');
    Promise.all([
      ims.list('members', { limit: 500 }),
      ims.list('persons', { limit: 500 }),
      ims.list('membershipContributions', { limit: 1000 }),
    ]).then(([m, p, r]) => {
      setMembers(m.records || []);
      setPersons(p.records || []);
      setReceipts(r.records || []);
    }).catch((e) => setError(e.message || 'Could not load the fee register'));
  };
  useEffect(load, []);

  const rows = useMemo(() => {
    if (!members) return [];
    return members
      .filter((m) => (m.status || 'active') !== 'archived')
      .map((m) => {
        const person = (persons || []).find((p) => p.id === m.personId);
        const own = (receipts || []).filter((r) => r.memberId === m.id)
          .sort((a, b) => String(a.receiptDate || '').localeCompare(String(b.receiptDate || '')));
        const last = own[own.length - 1];
        const fee = FEE[m.category] || { amount: 1200, label: 'Ordinary — annual (₹1,200)' };
        const since = last?.periodTo || last?.receiptDate || m.admissionDate;
        const age = since ? daysBetween(since, today()) : null;
        const state = !last ? 'never' : age > 365 ? 'due' : 'paid';
        return {
          m, person, last, fee, own,
          paidTotal: own.reduce((s, r) => s + Number(r.amount || 0), 0),
          state,
          since,
          monthsLate: age == null ? null : Math.floor(age / 30),
        };
      })
      .sort((a, b) => (a.state === b.state ? 0 : a.state === 'never' ? -1 : b.state === 'never' ? 1 : 0));
  }, [members, persons, receipts]);

  // Deep link from the member page: /ims/fee-collection?member=<id> opens that
  // member's receipt straight away, so the office never re-picks the name.
  useEffect(() => {
    if (!memberParam || autoOpened.current === memberParam) return;
    const row = rows.find((r) => String(r.m.id) === String(memberParam));
    if (row) { autoOpened.current = memberParam; openReceipt(row); }
  }, [memberParam, rows]);

  const collected = rows.reduce((s, r) => s + r.paidTotal, 0);
  const dueCount = rows.filter((r) => r.state !== 'paid').length;
  const atRisk = rows.filter((r) => r.state !== 'paid' && r.monthsLate >= 6).length;

  const autoOpened = useRef('');

  const openReceipt = (row) => {
    const from = row.last?.periodTo ? new Date(new Date(row.last.periodTo).getTime() + 86400000).toISOString().slice(0, 10) : today();
    setDone('');
    setForm({
      memberId: row.m.id,
      who: row.person?.fullName || row.m.memberNo || row.m.recordId,
      category: row.m.category,
      amount: String(row.fee.amount),
      receiptDate: today(),
      periodFrom: from,
      periodTo: addYear(from),
      paymentMode: 'Cash',
      referenceNo: '',
      remarks: '',
    });
  };

  const save = async () => {
    setSaving(true); setError('');
    try {
      const rec = await ims.create('membershipContributions', {
        ...form,
        amount: Number(form.amount || 0),
        categoryAtPayment: form.category,
      });
      setDone(rec?.recordId || '');
      setReceipt({
        kind: 'fee',
        no: rec?.recordId || '',
        date: form.receiptDate,
        from: form.who || '',
        fromAddress: (rows.find((r) => String(r.m.id) === String(form.memberId))?.person || {}).address || '',
        mobile: (rows.find((r) => String(r.m.id) === String(form.memberId))?.person || {}).mobile || '',
        amount: Number(form.amount || 0),
        mode: form.paymentMode,
        reference: form.referenceNo,
        purpose: `सदस्यता शुल्क (${form.category || ''}) ${form.periodFrom || ''} — ${form.periodTo || ''}`,
        narration: form.remarks,
      });
      setForm(null);
      load();
    } catch (e) {
      setError(e.message || 'Receipt could not be saved');
    } finally { setSaving(false); }
  };

  const field = (k, label, props = {}) => (
    <label className="block">
      <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-500">{label}</span>
      <input {...props} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })}
        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#176447]" />
    </label>
  );

  return (
    <ImsLayout active="membership_contributions">
      <section className="mb-4 rounded-2xl bg-[#12345A] p-6 text-white">
        <p className="text-[11px] font-black uppercase tracking-[.22em] text-[#F7A814]">
          {hi ? 'शुल्क संग्रह · नियम 9' : 'Fee collection · Rule 9'}
        </p>
        <h1 className="mt-1 text-2xl font-black text-white sm:text-[30px]">
          {hi ? 'सदस्यता शुल्क — रसीद काटें' : 'Membership fee — issue a receipt'}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-white/75">
          {hi
            ? 'राशि नियमावली से अपने आप भरती है: पैट्रन ₹10,000 · लाइफटाइम ₹8,000 · साधारण ₹1,200 वार्षिक। छह माह बिना शुल्क पर सदस्यता समाप्त की जा सकती है।'
            : 'The amount comes from the manual: Patron ₹10,000 · Lifetime ₹8,000 · Ordinary ₹1,200 a year. Six months without fee puts membership at risk.'}
        </p>
        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          {[[hi ? 'वसूल' : 'Collected', money(collected)], [hi ? 'बकाया सदस्य' : 'Members due', dueCount], [hi ? '6 माह से अधिक' : 'Over 6 months', atRisk]].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-white/10 px-3 py-2">
              <span className="block text-[10px] font-bold uppercase tracking-wide text-white/60">{k}</span>
              <span className="text-xl font-black text-white">{members ? v : '—'}</span>
            </div>
          ))}
        </div>
      </section>

      {error && <Card className="mb-3 border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</Card>}
      {done && (
        <Card className="mb-3 flex items-center gap-2 border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">
          <Icons.CheckCircle2 size={16} /> {hi ? 'रसीद बन गई' : 'Receipt issued'} — <b>{done}</b>
        </Card>
      )}

      {!members && !error && <Spinner />}

      {members && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-left text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-2.5">{hi ? 'सदस्य' : 'Member'}</th>
                  <th className="px-4 py-2.5">{hi ? 'श्रेणी' : 'Category'}</th>
                  <th className="px-4 py-2.5">{hi ? 'देय राशि' : 'Fee'}</th>
                  <th className="px-4 py-2.5">{hi ? 'अंतिम रसीद' : 'Last receipt'}</th>
                  <th className="px-4 py-2.5">{hi ? 'कुल जमा' : 'Paid so far'}</th>
                  <th className="px-4 py-2.5">{hi ? 'स्थिति' : 'Status'}</th>
                  <th className="px-4 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => (
                  <tr key={r.m.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5">
                      <span className="block font-semibold text-[#12345A]">{r.person?.fullName || r.m.memberNo}</span>
                      <span className="text-[11px] text-slate-400">{r.m.memberNo} · {r.person?.mobile || '—'}</span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">{r.m.category || '—'}</td>
                    <td className="px-4 py-2.5 font-semibold text-slate-700">{r.fee.amount ? money(r.fee.amount) : '—'}</td>
                    <td className="px-4 py-2.5 text-slate-600">{r.last?.receiptDate || '—'}</td>
                    <td className="px-4 py-2.5 text-slate-600">{money(r.paidTotal)}</td>
                    <td className="px-4 py-2.5">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${r.state === 'paid' ? 'bg-emerald-50 text-emerald-700' : r.monthsLate >= 6 ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'}`}>
                        {r.state === 'paid' ? (hi ? 'चुकता' : 'Paid') : r.state === 'never' ? (hi ? 'कभी नहीं' : 'Never paid') : `${hi ? 'बकाया' : 'Due'}${r.monthsLate ? ` · ${r.monthsLate} ${hi ? 'माह' : 'mo'}` : ''}`}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button type="button" onClick={() => openReceipt(r)}
                        className="rounded-lg bg-[#176447] px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700">
                        {hi ? 'रसीद' : 'Receipt'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {form && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40" onClick={() => setForm(null)}>
          <div className="h-full w-full max-w-md overflow-auto bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h2 className="text-lg font-black text-[#12345A]">{hi ? 'शुल्क रसीद' : 'Fee receipt'}</h2>
                <p className="text-sm text-slate-500">{form.who} · {form.category}</p>
              </div>
              <button type="button" onClick={() => setForm(null)} className="rounded p-1 text-slate-400 hover:bg-slate-100"><Icons.X size={18} /></button>
            </div>
            <div className="grid gap-3">
              {field('amount', hi ? 'राशि (₹)' : 'Amount (₹)', { type: 'number', min: 0 })}
              {field('receiptDate', hi ? 'रसीद तिथि' : 'Receipt date', { type: 'date' })}
              <div className="grid grid-cols-2 gap-3">
                {field('periodFrom', hi ? 'अवधि से' : 'Period from', { type: 'date' })}
                {field('periodTo', hi ? 'अवधि तक' : 'Period to', { type: 'date' })}
              </div>
              <label className="block">
                <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-500">{hi ? 'भुगतान माध्यम' : 'Payment mode'}</span>
                <select value={form.paymentMode} onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#176447]">
                  {MODES.map((m) => <option key={m}>{m}</option>)}
                </select>
              </label>
              {field('referenceNo', hi ? 'UPI / चेक संदर्भ' : 'UPI / cheque reference')}
              {field('remarks', hi ? 'टिप्पणी' : 'Remarks')}
            </div>
            <p className="mt-3 text-[11px] leading-5 text-slate-400">
              {hi ? 'रसीद क्रमांक सर्वर देगा (MFEE-…). सहेजने पर शुल्क पंजिका में प्रविष्टि होगी।' : 'The server assigns the receipt number (MFEE-…). Saving writes the entry into the fee register.'}
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setForm(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600">{hi ? 'रद्द' : 'Cancel'}</button>
              <button type="button" onClick={save} disabled={saving} className="rounded-lg bg-[#12345A] px-4 py-2 text-sm font-bold text-white disabled:opacity-60">
                {saving ? (hi ? 'सहेज रहे…' : 'Saving…') : (hi ? 'सहेजें' : 'Save receipt')}
              </button>
            </div>
          </div>
        </div>
      )}
      <ReceiptShare open={!!receipt} payload={receipt} onClose={() => setReceipt(null)} />
    </ImsLayout>
  );
}
