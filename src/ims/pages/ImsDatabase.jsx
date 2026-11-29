import { useEffect, useState } from 'react';
import * as Icons from 'lucide-react';
import ImsLayout from '../ImsLayout';
import { Card, Spinner } from '../ui';
import { useLang } from '../LangContext';
import { ims } from '../api';
import { API_BASE_URL } from '../../config/api';
import { SCHEMAS } from '../schemas';

const token = () => localStorage.getItem('ssf_admin_token') || '';

/**
 * Plain answer to "where is my data kept?" plus a whole-book download, so the
 * office never depends on remembering which hosting account holds the book.
 */
export default function ImsDatabase() {
  const { lang } = useLang();
  const hi = lang === 'hi';
  const [info, setInfo] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [done, setDone] = useState('');

  const load = () => {
    fetch(`${API_BASE_URL}/api/ims/system/database`, { headers: { Authorization: `Bearer ${token()}` } })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then(setInfo)
      .catch((e) => setError(e.message || 'Could not read the database details'));
  };
  useEffect(load, []);

  const downloadBackup = async () => {
    setBusy('backup');
    setError('');
    try {
      const resources = Object.keys(SCHEMAS);
      const book = { takenAt: new Date().toISOString(), registers: {}, counts: {} };
      for (let i = 0; i < resources.length; i += 5) {
        await Promise.all(resources.slice(i, i + 5).map(async (r) => {
          try {
            const out = await ims.list(r, { limit: 5000 });
            book.registers[r] = out.records || [];
            book.counts[r] = book.registers[r].length;
          } catch { book.registers[r] = []; book.counts[r] = 0; }
        }));
      }
      const blob = new Blob([JSON.stringify(book, null, 1)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `ssf-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
      setDone(`${Object.values(book.counts).reduce((s, n) => s + n, 0)} rows`);
    } catch (e) { setError(e.message || 'Backup failed'); }
    setBusy('');
  };

  const rows = info ? [
    [hi ? 'डेटाबेस कहाँ' : 'Where', info.provider, 'Server'],
    [hi ? 'सर्वर' : 'Server name', info.host, 'HardDrive'],
    [hi ? 'डेटाबेस नाम' : 'Database', info.database, 'Database'],
    [hi ? 'PostgreSQL संस्करण' : 'PostgreSQL version', info.version, 'GitBranch'],
    [hi ? 'आकार' : 'Size', info.size, 'Gauge'],
    [hi ? 'तालिकाएँ' : 'Tables', info.tables, 'Table2'],
  ] : [];

  return (
    <ImsLayout active="database">
      <section className="mb-4 rounded-2xl bg-[#12345A] p-6 text-white">
        <p className="text-[11px] font-black uppercase tracking-[.22em] text-[#F7A814]">
          {hi ? 'डेटा का घर' : 'Where the data lives'}
        </p>
        <h1 className="mt-1 text-2xl font-black text-white sm:text-[30px]">
          {hi ? 'आपका बही-खाता किस सर्वर पर है' : 'Which server holds your book'}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-white/75">
          {hi
            ? 'सभी रजिस्टर एक PostgreSQL डेटाबेस में रहते हैं। यह पेज बताता है कि वह कहाँ है, कितना बड़ा है — और पूरा बैकअप एक क्लिक में देता है।'
            : 'Every register lives in one PostgreSQL database. This page says where it is, how big it is, and gives you the whole book as a file in one click.'}
        </p>
      </section>

      {error && <Card className="mb-3 border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</Card>}
      {!info && !error && <Spinner />}

      {info && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map(([label, value, icon]) => {
              const Icon = Icons[icon] || Icons.Circle;
              return (
                <Card key={label} className="p-4">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Icon size={14} />
                    <span className="text-[10.5px] font-bold uppercase tracking-wide">{label}</span>
                  </div>
                  <div className="mt-1 break-all font-mono text-sm font-bold text-[#12345A]">{String(value ?? '—')}</div>
                </Card>
              );
            })}
          </div>

          {info.provider === 'Render Postgres' && (
            <Card className="mt-3 border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-bold text-amber-900">
                {hi ? '⚠️ ज़रूरी बात — यह Render का मुफ़्त डेटाबेस है' : '⚠️ Important — this is a free Render database'}
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-amber-900/90">
                {hi
                  ? 'Render के मुफ़्त Postgres 30 दिन बाद expire हो जाते हैं। उसके बाद 14 दिन की छूट मिलती है, और उसके बाद डेटाबेस मिटा दिया जाता है — पूरा डेटा उसके साथ। इसलिए: (1) ऊपर से बैकअप डाउनलोड करके रखें, (2) Render → Databases → इस डेटाबेस को paid plan पर upgrade करें, या (3) Neon के मुफ़्त (बिना expiry) डेटाबेस पर शिफ़्ट करें।'
                  : 'Free Render Postgres expires 30 days after creation. There is a 14-day grace period, then the database and all its data are deleted. So: (1) download the backup above, (2) upgrade this database to a paid plan in Render → Databases, or (3) move to Neon free (no expiry).'}
              </p>
            </Card>
          )}

          <Card className="mt-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#12345A]">{hi ? 'पूरा बैकअप' : 'Whole-book backup'}</p>
                <p className="text-[12.5px] text-slate-500">
                  {hi ? 'सभी रजिस्टर एक JSON फाइल में — अपने कंप्यूटर या Drive में रखें।' : 'Every register in one JSON file — keep it on your computer or Drive.'}
                </p>
              </div>
              <button
                type="button"
                onClick={downloadBackup}
                disabled={busy === 'backup'}
                className="inline-flex items-center gap-2 rounded-xl bg-[#12345A] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"
              >
                <Icons.Download size={16} />
                {busy === 'backup' ? (hi ? 'बन रहा है…' : 'Building…') : (hi ? 'बैकअप डाउनलोड करें' : 'Download backup')}
              </button>
            </div>
            {done && (
              <p className="mt-2 text-[12.5px] font-bold text-emerald-700">
                {hi ? `बैकअप तैयार — ${done}` : `Backup ready — ${done}`}
              </p>
            )}
          </Card>
        </>
      )}
    </ImsLayout>
  );
}
