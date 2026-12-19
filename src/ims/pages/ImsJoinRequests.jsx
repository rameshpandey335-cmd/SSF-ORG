import { useCallback, useEffect, useMemo, useState } from 'react';
import * as Icons from 'lucide-react';
import ImsLayout from '../ImsLayout';
import { Badge, Button, Card, Empty, SectionHero } from '../ui';
import { useLang } from '../LangContext';
import { ims } from '../api';

const TYPES = {
  movement: { en: 'Nation-Building Movement', hi: 'राष्ट्र निर्माण आंदोलन' },
  partner: { en: 'CSR / Partnership', hi: 'CSR / साझेदारी' },
  volunteer: { en: 'Volunteer', hi: 'स्वयंसेवक' },
  member: { en: 'Membership', hi: 'सदस्यता' },
  role: { en: 'Role interest', hi: 'भूमिका / जुड़ाव' },
};

const STATUSES = ['new', 'contacted', 'approved', 'rejected', 'closed'];
const STATUS_LABEL = {
  new: { en: 'New', hi: 'नया' },
  contacted: { en: 'Contacted', hi: 'संपर्क हुआ' },
  approved: { en: 'Approved', hi: 'स्वीकृत' },
  rejected: { en: 'Rejected', hi: 'अस्वीकृत' },
  closed: { en: 'Closed', hi: 'बंद' },
};
// The shared Badge component only knows the register-wide status words.
const BADGE_KEY = { new: 'review', contacted: 'inProgress', approved: 'approved', rejected: 'rejected', closed: 'closed' };

const digits = (v) => String(v || '').replace(/\D/g, '');
const day = (v) => (v ? new Date(v).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');

export default function ImsJoinRequests() {
  const { lang } = useLang();
  const hi = lang === 'hi';
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [type, setType] = useState('all');
  const [status, setStatus] = useState('all');
  const [onlyDup, setOnlyDup] = useState(false);
  const [savingId, setSavingId] = useState('');
  const [toast, setToast] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setErr('');
    try {
      const res = await ims.submissions({ type: 'interest' });
      setRows(res.records || []);
    } catch (e) {
      setErr(e.message || (hi ? 'आवेदन लोड नहीं हो सके' : 'Unable to load requests'));
      setRows([]);
    } finally { setLoading(false); }
  }, [hi]);

  useEffect(() => { load(); }, [load]);

  const keyOf = useCallback((r) => `${digits(r.phone)}|${String(r.name || '').toLowerCase().trim()}`, []);
  // Same person + same type + same role is a genuine repeat of one application;
  // the same person asking for three different roles is not a duplicate.
  const appKey = useCallback(
    (r) => `${keyOf(r)}|${r.data?.interestType || ''}|${String(r.data?.category || '').trim().toLowerCase()}`,
    [keyOf],
  );

  const { personCount, dupCount } = useMemo(() => {
    const people = new Map();
    const apps = new Map();
    for (const r of rows || []) {
      people.set(keyOf(r), (people.get(keyOf(r)) || 0) + 1);
      apps.set(appKey(r), (apps.get(appKey(r)) || 0) + 1);
    }
    return { personCount: people, dupCount: apps };
  }, [rows, keyOf, appKey]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (rows || []).filter((r) => {
      if (type !== 'all' && r.data?.interestType !== type) return false;
      if (status !== 'all' && r.status !== status) return false;
      if (onlyDup && (dupCount.get(appKey(r)) || 0) < 2) return false;
      if (!needle) return true;
      return [r.name, r.email, r.phone, r.detail, r.data?.category, r.data?.message]
        .join(' ').toLowerCase().includes(needle);
    });
  }, [rows, q, type, status, onlyDup, dupCount, appKey]);

  const stats = useMemo(() => {
    const all = rows || [];
    const byStatus = (s) => all.filter((r) => r.status === s).length;
    const extra = [...dupCount.values()].reduce((sum, n) => sum + (n > 1 ? n - 1 : 0), 0);
    return { total: all.length, fresh: byStatus('new'), contacted: byStatus('contacted'), extra, people: personCount.size };
  }, [rows, dupCount, personCount]);

  const changeStatus = async (row, next) => {
    const id = row.sourceId;
    setSavingId(id);
    try {
      await ims.interestStatus(id, next);
      setRows((prev) => prev.map((r) => (r.sourceId === id ? { ...r, status: next } : r)));
      setToast(hi ? 'स्थिति सहेजी गई' : 'Status saved');
    } catch (e) {
      setToast(e.message || (hi ? 'स्थिति नहीं बदली' : 'Could not change status'));
    } finally {
      setSavingId('');
      setTimeout(() => setToast(''), 2600);
    }
  };

  const exportCsv = () => {
    const head = ['Date', 'Name', 'Type', 'Phone', 'Email', 'Category', 'Message', 'Status'];
    const lines = filtered.map((r) => [
      day(r.createdAt), r.name, (TYPES[r.data?.interestType] || {})[hi ? 'hi' : 'en'] || r.data?.interestType,
      r.phone, r.email, r.data?.category, r.data?.message, r.status,
    ]);
    const csv = [head, ...lines]
      .map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `join-requests-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const select = 'rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#176447]';

  return (
    <ImsLayout active="join_requests">
      <SectionHero
        eyebrow={hi ? 'सार्वजनिक फ़ॉर्म' : 'Public forms'}
        title={hi ? 'जुड़ने के आवेदन' : 'Join Requests'}
        hi={hi ? 'संस्था से जुड़ने की सभी इच्छाएँ एक स्क्रीन पर' : undefined}
        icon="Inbox"
        tone="navy"
        actions={(
          <div className="flex flex-wrap gap-2">
            <Button variant="hero" icon="RefreshCw" onClick={load} disabled={loading}>
              {hi ? 'ताज़ा करें' : 'Refresh'}
            </Button>
            <Button variant="hero" icon="Download" onClick={exportCsv} disabled={!filtered.length}>
              CSV
            </Button>
          </div>
        )}
      >
        <p className="max-w-2xl text-sm leading-relaxed text-white/85">
          {hi
            ? 'वेबसाइट के “जुड़िए / राष्ट्र निर्माण आंदोलन” फ़ॉर्म से आए सभी अनुरोध। एक ही व्यक्ति के दोहराए आवेदन अंकित होते हैं ताकि दोबारा संपर्क न करना पड़े।'
            : 'Every request from the website join / nation-building forms. Repeat submissions from the same person are flagged so nobody is called twice.'}
        </p>
      </SectionHero>

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Card className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{hi ? 'कुल आवेदन' : 'Total requests'}</p>
          <p className="mt-1 text-2xl font-black text-[#12345A]">{rows ? stats.total : '—'}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{hi ? 'नए (बिना संपर्क)' : 'New / untouched'}</p>
          <p className="mt-1 text-2xl font-black text-amber-600">{rows ? stats.fresh : '—'}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{hi ? 'संपर्क हो चुके' : 'Contacted'}</p>
          <p className="mt-1 text-2xl font-black text-blue-600">{rows ? stats.contacted : '—'}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{hi ? 'कुल व्यक्ति' : 'Unique people'}</p>
          <p className="mt-1 text-2xl font-black text-[#176447]">{rows ? stats.people : '—'}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{hi ? 'दोहरा आवेदन' : 'Repeat applications'}</p>
          <p className="mt-1 text-2xl font-black text-rose-600">{rows ? stats.extra : '—'}</p>
        </Card>
      </div>

      <Card className="mb-4 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
            <Icons.Search size={16} className="text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={hi ? 'नाम, फ़ोन, ईमेल या संदेश खोजें…' : 'Search name, phone, email or message…'}
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <select value={type} onChange={(e) => setType(e.target.value)} className={select} aria-label="type">
            <option value="all">{hi ? 'सभी प्रकार' : 'All types'}</option>
            {Object.entries(TYPES).map(([key, label]) => (
              <option key={key} value={key}>{hi ? label.hi : label.en}</option>
            ))}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className={select} aria-label="status">
            <option value="all">{hi ? 'सभी स्थिति' : 'All statuses'}</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{hi ? STATUS_LABEL[s].hi : STATUS_LABEL[s].en}</option>
            ))}
          </select>
          <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
            <input type="checkbox" checked={onlyDup} onChange={(e) => setOnlyDup(e.target.checked)} className="accent-[#176447]" />
            {hi ? 'केवल दोहराए' : 'Duplicates only'}
          </label>
        </div>
      </Card>

      {toast && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800">{toast}</div>
      )}
      {err && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700">{err}</div>
      )}

      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-bold text-[#12345A]">
          {hi ? `दिख रहे ${filtered.length} आवेदन` : `Showing ${filtered.length} requests`}
          <span className="font-normal text-slate-500">
            {hi ? ` (कुल ${rows?.length ?? 0} · ${stats.people} व्यक्ति)` : ` (of ${rows?.length ?? 0} · ${stats.people} people)`}
          </span>
        </p>
        <p className="text-xs text-slate-500">
          {hi ? 'पंक्ति दबाकर पूरा संदेश पढ़ें' : 'Hover a message to read it in full'}
        </p>
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="grid place-items-center gap-2 py-14 text-slate-400">
            <Icons.Loader2 size={26} className="animate-spin" />
            <span className="text-sm">{hi ? 'लोड हो रहा है…' : 'Loading…'}</span>
          </div>
        ) : !filtered.length ? (
          <Empty label={hi ? 'कोई आवेदन नहीं मिला' : 'No requests found'} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-bold">{hi ? 'दिनांक' : 'Date'}</th>
                  <th className="px-4 py-3 font-bold">{hi ? 'नाम' : 'Name'}</th>
                  <th className="px-4 py-3 font-bold">{hi ? 'प्रकार' : 'Type'}</th>
                  <th className="px-4 py-3 font-bold">{hi ? 'संपर्क' : 'Contact'}</th>
                  <th className="px-4 py-3 font-bold">{hi ? 'श्रेणी / संदेश' : 'Category / message'}</th>
                  <th className="px-4 py-3 font-bold">{hi ? 'स्थिति' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((r) => {
                  const dups = dupCount.get(appKey(r)) || 1;
                  const people = personCount.get(keyOf(r)) || 1;
                  return (
                    <tr key={r.id} className="align-top hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3 text-slate-500">{day(r.createdAt)}</td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-[#12345A]">{r.name || '—'}</div>
                        {dups > 1 ? (
                          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                            <Icons.Copy size={10} /> {hi ? `दोहरा आवेदन ×${dups}` : `repeat ×${dups}`}
                          </span>
                        ) : people > 1 ? (
                          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                            <Icons.User size={10} /> {hi ? `इस व्यक्ति के ${people} आवेदन` : `${people} requests`}
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        <Badge status="review" label={(TYPES[r.data?.interestType] || {})[hi ? 'hi' : 'en'] || r.data?.interestType || '—'} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-slate-700">{r.phone || '—'}</div>
                        <div className="text-xs text-slate-500">{r.email || '—'}</div>
                        {r.phone && (
                          <div className="mt-1 flex gap-2 text-xs font-bold">
                            <a href={`tel:${digits(r.phone)}`} className="text-[#12345A] hover:underline">{hi ? 'कॉल' : 'Call'}</a>
                            <a
                              href={`https://wa.me/91${digits(r.phone).slice(-10)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-emerald-600 hover:underline"
                            >
                              WhatsApp
                            </a>
                          </div>
                        )}
                      </td>
                      <td className="max-w-[300px] px-4 py-3">
                        {r.data?.category && <div className="font-semibold text-slate-700">{r.data.category}</div>}
                        <div className="line-clamp-2 text-slate-500" title={r.data?.message || r.detail || ''}>
                          {r.data?.message || r.detail || '—'}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={r.status}
                          disabled={savingId === r.sourceId}
                          onChange={(e) => changeStatus(r, e.target.value)}
                          className={select}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>{hi ? STATUS_LABEL[s].hi : STATUS_LABEL[s].en}</option>
                          ))}
                        </select>
                        <div className="mt-1">
                          <Badge status={BADGE_KEY[r.status] || 'closed'} label={hi ? STATUS_LABEL[r.status]?.hi : STATUS_LABEL[r.status]?.en} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </ImsLayout>
  );
}
