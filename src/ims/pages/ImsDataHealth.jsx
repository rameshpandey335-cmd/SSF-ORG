import { useEffect, useMemo, useState } from 'react';
import * as Icons from 'lucide-react';
import ImsLayout from '../ImsLayout';
import { Card, Spinner } from '../ui';
import { useLang } from '../LangContext';
import { ims } from '../api';
import { SCHEMAS } from '../schemas';
import { t as tr } from '../i18n';

const DUMMY = /\[DEMO\]|नमूना प्रविष्टि/i;

const scan = (record) => JSON.stringify(record).match(DUMMY);

/**
 * The clean-up sheet. Every register, its row count and how many rows are still
 * the seeded samples, so the office can work through the book record by record
 * and see the dummy count fall to zero.
 */
export default function ImsDataHealth() {
  const { lang } = useLang();
  const hi = lang === 'hi';
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const resources = Object.keys(SCHEMAS);
    let alive = true;
    (async () => {
      const out = [];
      for (let i = 0; i < resources.length; i += 6) {
        const slice = resources.slice(i, i + 6);
        const part = await Promise.all(slice.map(async (r) => {
          try {
            const res = await ims.list(r, { limit: 1000 });
            const records = res.records || [];
            return { resource: r, count: records.length, dummy: records.filter(scan).length };
          } catch {
            return { resource: r, count: null, dummy: null };
          }
        }));
        out.push(...part);
        if (alive) setRows([...out]);
      }
      if (alive) setRows(out);
    })().catch((e) => alive && setError(e.message || 'Could not scan the registers'));
    return () => { alive = false; };
  }, []);

  const summary = useMemo(() => {
    if (!rows) return null;
    const known = rows.filter((r) => r.count !== null);
    return {
      registers: known.length,
      filled: known.filter((r) => r.count > 0).length,
      empty: known.filter((r) => r.count === 0).length,
      records: known.reduce((s, r) => s + r.count, 0),
      dummy: known.reduce((s, r) => s + (r.dummy || 0), 0),
      failed: rows.filter((r) => r.count === null).length,
    };
  }, [rows]);

  const sorted = useMemo(() => {
    if (!rows) return [];
    return [...rows].sort((a, b) => {
      if (a.count === null) return 1;
      if (b.count === null) return -1;
      if (a.count === 0 && b.count !== 0) return -1;
      if (b.count === 0 && a.count !== 0) return 1;
      return (b.dummy || 0) - (a.dummy || 0) || b.count - a.count;
    });
  }, [rows]);

  return (
    <ImsLayout active="data_health">
      <section className="mb-4 rounded-2xl bg-[#12345A] p-6 text-white">
        <p className="text-[11px] font-black uppercase tracking-[.22em] text-[#F7A814]">
          {hi ? 'शुद्धता जाँच' : 'Data health'}
        </p>
        <h1 className="mt-1 text-2xl font-black text-white sm:text-[30px]">
          {hi ? 'कहाँ नमूना भरा है, कहाँ कुछ नहीं' : 'Where the samples are, and where nothing is'}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-white/75">
          {hi
            ? 'हर रजिस्टर की गिनती, और उनमें से कितनी प्रविष्टियाँ अभी नमूना ([DEMO]) हैं। जैसे-जैसे आप असली प्रविष्टि करेंगे यह गिनती घटती जाएगी।'
            : 'Row count of every register, and how many of those rows are still the seeded sample ([DEMO]). The sample count falls as real entries replace them.'}
        </p>
      </section>

      {error && <Card className="mb-3 border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</Card>}
      {!rows && !error && <Spinner />}

      {summary && (
        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {[
            [hi ? 'रजिस्टर' : 'Registers', summary.registers, 'Library'],
            [hi ? 'भरे हुए' : 'With records', summary.filled, 'CheckCircle2'],
            [hi ? 'खाली' : 'Empty', summary.empty, 'CircleDashed'],
            [hi ? 'कुल प्रविष्टियाँ' : 'Total rows', summary.records, 'Rows3'],
            [hi ? 'नमूना (हटाना है)' : 'Samples to replace', summary.dummy, 'Trash2'],
          ].map(([label, value, icon]) => {
            const Icon = Icons[icon];
            return (
              <Card key={label} className="p-3">
                <div className="flex items-center gap-2 text-slate-400">
                  {Icon && <Icon size={14} />}
                  <span className="text-[10.5px] font-bold uppercase tracking-wide">{label}</span>
                </div>
                <div className="mt-1 text-2xl font-black text-[#12345A]">{value}</div>
              </Card>
            );
          })}
        </div>
      )}

      {sorted.length > 0 && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-left text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-2.5">{hi ? 'रजिस्टर' : 'Register'}</th>
                  <th className="px-4 py-2.5 text-right">{hi ? 'प्रविष्टियाँ' : 'Rows'}</th>
                  <th className="px-4 py-2.5 text-right">{hi ? 'नमूना' : 'Samples'}</th>
                  <th className="px-4 py-2.5">{hi ? 'स्थिति' : 'State'}</th>
                  <th className="px-4 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sorted.map((r) => {
                  const label = SCHEMAS[r.resource]?.titleKey ? tr(SCHEMAS[r.resource].titleKey, lang) : r.resource;
                  return (
                    <tr key={r.resource} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2 font-semibold text-[#12345A]">
                        {label}
                        <span className="ml-2 font-mono text-[10px] font-normal text-slate-400">{r.resource}</span>
                      </td>
                      <td className="px-4 py-2 text-right tabular-nums text-slate-700">{r.count ?? '—'}</td>
                      <td className={`px-4 py-2 text-right tabular-nums font-bold ${r.dummy ? 'text-rose-600' : 'text-slate-300'}`}>
                        {r.dummy ?? '—'}
                      </td>
                      <td className="px-4 py-2">
                        {r.count === null ? (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-bold text-slate-500">{hi ? 'पढ़ा नहीं गया' : 'Not read'}</span>
                        ) : r.count === 0 ? (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10.5px] font-bold text-amber-700">{hi ? 'खाली' : 'Empty'}</span>
                        ) : r.dummy === r.count ? (
                          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10.5px] font-bold text-rose-700">{hi ? 'सब नमूना' : 'All sample'}</span>
                        ) : (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700">{hi ? 'असली' : 'Real'}</span>
                        )}
                      </td>
                      <td className="px-4 py-2 text-right">
                        <a href={`/ims/r/${r.resource}`} className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-[#12345A] hover:bg-slate-200">
                          {hi ? 'खोलें' : 'Open'} <Icons.ArrowUpRight size={12} />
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
              ? 'नमूना पहचान: प्रविष्टि में "[DEMO]" या "नमूना प्रविष्टि" लिखा होना।'
              : 'A row counts as a sample when it carries "[DEMO]" or "नमूना प्रविष्टि".'}
          </p>
        </Card>
      )}
    </ImsLayout>
  );
}
