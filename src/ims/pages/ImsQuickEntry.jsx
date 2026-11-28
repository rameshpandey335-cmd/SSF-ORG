import { useCallback, useEffect, useMemo, useState } from 'react';
import * as Icons from 'lucide-react';
import ImsLayout from '../ImsLayout';
import { Card, PageHeader, Button, Spinner, Tabs } from '../ui';
import { useLang } from '../LangContext';
import { ims } from '../api';

const today = () => new Date().toISOString().slice(0, 10);
const money = (n) => Number(n || 0).toLocaleString('en-IN');

const LAKH = 'mb-1 block text-xs font-semibold text-slate-500';
const INPUT = 'w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#176447]';

function Picker({ label, required, options, loading, value, onPick, onCreate, createLabel }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [newName, setNewName] = useState('');
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return options;
    return options.filter((o) => String(o.fullName || o.name || o.title || o.recordId || '').toLowerCase().includes(needle));
  }, [options, q]);
  const chosen = options.find((o) => String(o.id) === String(value));
  return (
    <div>
      <span className={LAKH}>{label}{required && <span className="text-rose-500"> *</span>}</span>
      <button type="button" onClick={() => setOpen(!open)} className={`${INPUT} flex items-center justify-between text-left`}>
        <span className={chosen ? 'text-slate-800' : 'text-slate-400'}>
          {chosen ? (chosen.fullName || chosen.name || chosen.title || chosen.recordId) : '—'}
        </span>
        <Icons.ChevronDown size={16} className="text-slate-400" />
      </button>
      {open && (
        <div className="mt-1 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
          <input className="mb-2 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm" placeholder="खोजें / Search"
            value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="max-h-44 overflow-auto">
            {loading && <div className="px-2 py-2 text-sm text-slate-400">…</div>}
            {!loading && shown.map((o) => (
              <button key={o.id} type="button" onClick={() => { onPick(o.id); setOpen(false); }}
                className="block w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-slate-100">
                {o.fullName || o.name || o.title || o.recordId}
                <span className="ml-2 text-xs text-slate-400">{o.recordId}</span>
              </button>
            ))}
            {!loading && shown.length === 0 && <div className="px-2 py-2 text-sm text-slate-400">—</div>}
          </div>
          {onCreate && (
            <div className="mt-2 border-t border-slate-100 pt-2">
              <div className="flex gap-2">
                <input className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm" placeholder={createLabel}
                  value={newName} onChange={(e) => setNewName(e.target.value)} />
                <button type="button" disabled={!newName.trim()}
                  onClick={async () => { const ok = await onCreate(newName.trim()); if (ok) { setNewName(''); setOpen(false); } }}
                  className="shrink-0 rounded-lg bg-[#176447] px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50">
                  ＋ बनाएँ
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function useMaster(resource) {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await ims.list(resource, { limit: 300 });
        if (!cancelled) setOptions(r.records || []);
      } catch {
        if (!cancelled) setOptions([]);
      }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [resource, tick]);
  const reload = useCallback(async () => { setTick((t) => t + 1); }, []);
  return { options, loading, reload };
}

export default function ImsQuickEntry() {
  const { lang } = useLang();
  const hi = lang === 'hi';
  const [tab, setTab] = useState('donation');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(null);

  const donors = useMaster('donors');
  const parties = useMaster('parties');
  const cash = useMaster('cashAccounts');
  const bank = useMaster('bankAccounts');

  const [don, setDon] = useState({ donorId: '', donationDate: today(), amount: '', mode: 'upi', is80G: false, notes: '' });
  const [exp, setExp] = useState({ partyId: '', txnDate: today(), amount: '', paymentMode: 'cash', cashAccountId: '', bankAccountId: '', paidBy: '', purpose: '' });

  const createDonor = async (name) => {
    setErr('');
    try {
      const person = await ims.create('persons', { fullName: name });
      const donor = await ims.create('donors', { personId: person.id, donorType: 'individual' });
      await donors.reload();
      setDon((d) => ({ ...d, donorId: donor.id }));
      return true;
    } catch (e) { setErr(e.message); return false; }
  };

  const createParty = async (name) => {
    setErr('');
    try {
      const person = await ims.create('persons', { fullName: name });
      const party = await ims.create('parties', { name, partyType: 'vendor', personId: person.id });
      await parties.reload();
      setExp((s) => ({ ...s, partyId: party.id }));
      return true;
    } catch (e) { setErr(e.message); return false; }
  };

  const saveDonation = async (e) => {
    e.preventDefault();
    setErr('');
    if (!don.donorId) { setErr(hi ? 'दाता चुनें (या नया बनाएँ)' : 'Choose a donor (or create one)'); return; }
    if (!(Number(don.amount) > 0)) { setErr(hi ? 'राशि भरें' : 'Enter an amount'); return; }
    setSaving(true);
    try {
      const row = await ims.create('donations', {
        donorId: Number(don.donorId),
        donationDate: don.donationDate,
        amount: Number(don.amount),
        mode: don.mode,
        is80G: !!don.is80G,
        restricted: false,
        anonymous: false,
        data: don.notes ? { notes: don.notes } : {},
      });
      setDone({ kind: 'donation', row });
      setDon({ donorId: '', donationDate: today(), amount: '', mode: 'upi', is80G: false, notes: '' });
    } catch (e2) { setErr(e2.message); } finally { setSaving(false); }
  };

  const saveExpense = async (e) => {
    e.preventDefault();
    setErr('');
    if (!(Number(exp.amount) > 0)) { setErr(hi ? 'राशि भरें' : 'Enter an amount'); return; }
    setSaving(true);
    try {
      const cashMode = exp.paymentMode === 'cash';
      const row = await ims.create('transactions', {
        txnDate: exp.txnDate,
        transactionType: 'expense',
        amount: Number(exp.amount),
        direction: 'out',
        paymentMode: exp.paymentMode,
        partyId: exp.partyId ? Number(exp.partyId) : null,
        cashAccountId: cashMode && exp.cashAccountId ? Number(exp.cashAccountId) : null,
        bankAccountId: !cashMode && exp.bankAccountId ? Number(exp.bankAccountId) : null,
        createdByName: exp.paidBy || 'SSF Admin',
        data: { purpose: exp.purpose },
      });
      setDone({ kind: 'expense', row });
      setExp({ partyId: '', txnDate: today(), amount: '', paymentMode: 'cash', cashAccountId: '', bankAccountId: '', paidBy: '', purpose: '' });
    } catch (e2) { setErr(e2.message); } finally { setSaving(false); }
  };

  return (
    <ImsLayout active="quick_entry">
      <PageHeader
        title={hi ? 'त्वरित प्रविष्टि' : 'Quick Entry'}
        subtitle={hi ? 'दान और खर्च — दो क्लिक में दर्ज करें' : 'Record a donation or an expense in a couple of clicks'}
      />

      <Tabs value={tab} onChange={(v) => { setTab(v); setDone(null); setErr(''); }} tabs={[
        { id: 'donation', en: 'Donation', hi: 'दान' },
        { id: 'expense', en: 'Expense', hi: 'खर्च' },
      ]} />

      {err && (
        <div className="mb-4 flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-700">
          <Icons.AlertCircle size={16} className="mt-0.5 shrink-0" /><span>{err}</span>
        </div>
      )}

      {done && (
        <Card className="mb-4 border-l-4 border-l-emerald-500 p-4">
          <div className="flex items-start gap-3">
            <Icons.CheckCircle2 className="text-emerald-600" />
            <div className="text-sm">
              <div className="font-bold text-slate-800">
                {done.kind === 'donation' ? (hi ? 'दान दर्ज हो गया' : 'Donation recorded') : (hi ? 'खर्च दर्ज हो गया' : 'Expense recorded')}
              </div>
              <div className="mt-1 text-slate-600">
                ₹{money(done.row.amount)} · {done.row.donationDate || done.row.txnDate} · <b>{done.row.recordId}</b>
              </div>
            </div>
            <button type="button" onClick={() => setDone(null)} className="ml-auto text-xs font-semibold text-slate-400 hover:text-slate-600">
              {hi ? 'ठीक' : 'OK'}
            </button>
          </div>
        </Card>
      )}

      {tab === 'donation' && (
        <Card className="p-5">
          <form onSubmit={saveDonation} className="grid gap-4 md:grid-cols-2">
            <Picker label={hi ? 'दाता' : 'Donor'} required options={donors.options} loading={donors.loading}
              value={don.donorId} onPick={(id) => setDon({ ...don, donorId: id })} onCreate={createDonor}
              createLabel={hi ? 'नया दाता का नाम' : 'New donor name'} />
            <label className="block"><span className={LAKH}>{hi ? 'दिनांक' : 'Date'}</span>
              <input type="date" className={INPUT} value={don.donationDate} onChange={(e) => setDon({ ...don, donationDate: e.target.value })} required />
            </label>
            <label className="block"><span className={LAKH}>{hi ? 'राशि (₹)' : 'Amount (₹)'}</span>
              <input type="number" min="1" step="0.01" className={INPUT} value={don.amount} onChange={(e) => setDon({ ...don, amount: e.target.value })} required />
            </label>
            <label className="block"><span className={LAKH}>{hi ? 'माध्यम' : 'Mode'}</span>
              <select className={INPUT} value={don.mode} onChange={(e) => setDon({ ...don, mode: e.target.value })}>
                <option value="cash">{hi ? 'नकद' : 'Cash'}</option>
                <option value="upi">UPI / PhonePe</option>
                <option value="bank">{hi ? 'बैंक' : 'Bank'}</option>
                <option value="cheque">{hi ? 'चेक' : 'Cheque'}</option>
                <option value="online">{hi ? 'ऑनलाइन' : 'Online'}</option>
              </select>
            </label>
            <label className="block md:col-span-2"><span className={LAKH}>{hi ? 'टिप्पणी (UTR / Transaction ID)' : 'Note (UTR / Transaction ID)'}</span>
              <input className={INPUT} value={don.notes} onChange={(e) => setDon({ ...don, notes: e.target.value })} />
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={don.is80G} onChange={(e) => setDon({ ...don, is80G: e.target.checked })} />
              {hi ? '80G रसीद आवश्यक' : '80G receipt required'}
            </label>
            <div className="flex items-center justify-end gap-2 md:col-span-2">
              {saving && <Spinner />}
              <Button type="submit" disabled={saving}>{hi ? 'दान सुरक्षित करें' : 'Save donation'}</Button>
            </div>
          </form>
        </Card>
      )}

      {tab === 'expense' && (
        <Card className="p-5">
          <form onSubmit={saveExpense} className="grid gap-4 md:grid-cols-2">
            <label className="block"><span className={LAKH}>{hi ? 'दिनांक' : 'Date'}</span>
              <input type="date" className={INPUT} value={exp.txnDate} onChange={(e) => setExp({ ...exp, txnDate: e.target.value })} required />
            </label>
            <label className="block"><span className={LAKH}>{hi ? 'राशि (₹)' : 'Amount (₹)'}</span>
              <input type="number" min="1" step="0.01" className={INPUT} value={exp.amount} onChange={(e) => setExp({ ...exp, amount: e.target.value })} required />
            </label>
            <Picker label={hi ? 'किसको दिया (Party)' : 'Paid to (Party)'} options={parties.options} loading={parties.loading}
              value={exp.partyId} onPick={(id) => setExp({ ...exp, partyId: id })} onCreate={createParty}
              createLabel={hi ? 'नया नाम (जैसे Munir)' : 'New name (e.g. Munir)'} />
            <label className="block"><span className={LAKH}>{hi ? 'माध्यम' : 'Mode'}</span>
              <select className={INPUT} value={exp.paymentMode} onChange={(e) => setExp({ ...exp, paymentMode: e.target.value })}>
                <option value="cash">{hi ? 'नकद' : 'Cash'}</option>
                <option value="upi">UPI / PhonePe</option>
                <option value="bank">{hi ? 'बैंक' : 'Bank'}</option>
                <option value="cheque">{hi ? 'चेक' : 'Cheque'}</option>
                <option value="online">{hi ? 'ऑनलाइन' : 'Online'}</option>
              </select>
            </label>
            {exp.paymentMode === 'cash' ? (
              <Picker label={hi ? 'रोकड़ खाता' : 'Cash account'} options={cash.options} loading={cash.loading}
                value={exp.cashAccountId} onPick={(id) => setExp({ ...exp, cashAccountId: id })} />
            ) : (
              <Picker label={hi ? 'बैंक खाता' : 'Bank account'} options={bank.options} loading={bank.loading}
                value={exp.bankAccountId} onPick={(id) => setExp({ ...exp, bankAccountId: id })} />
            )}
            <label className="block"><span className={LAKH}>{hi ? 'किसने दिया (भुगतानकर्ता)' : 'Paid by'}</span>
              <input className={INPUT} value={exp.paidBy} onChange={(e) => setExp({ ...exp, paidBy: e.target.value })}
                placeholder={hi ? 'जैसे Ritesh (Mumbai)' : 'e.g. Ritesh (Mumbai)'} />
            </label>
            <label className="block md:col-span-2"><span className={LAKH}>{hi ? 'उद्देश्य / विवरण' : 'Purpose / Narration'}</span>
              <input className={INPUT} value={exp.purpose} onChange={(e) => setExp({ ...exp, purpose: e.target.value })}
                placeholder={hi ? 'जैसे Website domain & hosting' : 'e.g. Website domain & hosting'} />
            </label>
            <div className="flex items-center justify-end gap-2 md:col-span-2">
              {saving && <Spinner />}
              <Button type="submit" disabled={saving}>{hi ? 'खर्च सुरक्षित करें' : 'Save expense'}</Button>
            </div>
          </form>
        </Card>
      )}

      <p className="mt-4 flex items-start gap-2 text-xs text-slate-500">
        <Icons.Info size={14} className="mt-0.5 shrink-0" />
        {hi
          ? 'पुराने रजिस्टर वैसे ही काम करते रहेंगे — यह पेज सिर्फ तेज़ प्रविष्टि के लिए है।'
          : 'All existing registers keep working exactly as before — this page is just a faster way to enter records.'}
      </p>
    </ImsLayout>
  );
}
