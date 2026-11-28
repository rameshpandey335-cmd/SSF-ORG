import { useEffect, useState } from 'react';
import * as Icons from 'lucide-react';
import ImsLayout from '../ImsLayout';
import { Card, PageHeader, Spinner } from '../ui';
import { useLang } from '../LangContext';
import { ims } from '../api';

// SSF-POL-001 §29: every deadline below is computed from an existing register
// record by the backend. The page stores nothing of its own.
const TONE = {
  overdue: 'bg-red-100 text-red-700',
  'due-soon': 'bg-amber-100 text-amber-800',
  attention: 'bg-orange-100 text-orange-700',
  'no-date': 'bg-slate-100 text-slate-600',
  scheduled: 'bg-blue-50 text-blue-700',
  done: 'bg-emerald-100 text-emerald-700',
};

const LABEL = {
  overdue: { en: 'Overdue', hi: 'अतिदेय' },
  'due-soon': { en: 'Due in 30 days', hi: '30 दिन में' },
  attention: { en: 'Needs attention', hi: 'ध्यान दें' },
  'no-date': { en: 'Date missing', hi: 'दिनांक नहीं' },
  scheduled: { en: 'Scheduled', hi: 'निर्धारित' },
  done: { en: 'Done', hi: 'पूर्ण' },
};

export default function ImsGovernanceCalendar() {
  const { lang, t } = useLang();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    ims.governanceCalendar()
      .then(setData)
      .catch((e) => setError(e.message || 'Could not load the calendar'));
  }, []);

  const pick = (o) => (lang === 'hi' ? o.hi || o.en : o.en || o.hi);
  const itemLabel = (it) => (lang === 'hi' ? it.titleHi || it.title : it.title || it.titleHi);

  return (
    <ImsLayout active="governance_calendar">
      <PageHeader
        title={t('governance_calendar')}
        subtitle={lang === 'hi'
          ? 'नीति §29 — हर समय-सीमा मौजूदा पंजिका से निकाली जाती है; यहाँ कुछ भी अलग से दर्ज नहीं होता।'
          : 'Policy §29 — every deadline is derived from an existing register record; nothing is stored separately here.'}
      />
      {error && <Card className="p-4 text-sm text-red-600">{error}</Card>}
      {!data && !error && <Spinner />}
      {data && (
        <>
          <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            {Object.entries(data.counts || {}).map(([k, v]) => (
              <Card key={k} className="p-4">
                <span className="block text-xs uppercase tracking-wide text-slate-400">{pick(LABEL[k] || { en: k })}</span>
                <span className="text-2xl font-bold text-slate-800">{v}</span>
              </Card>
            ))}
            <Card className="p-4">
              <span className="block text-xs uppercase tracking-wide text-slate-400">{lang === 'hi' ? 'आज' : 'As on'}</span>
              <span className="text-sm font-bold text-slate-700">{data.asOf}</span>
            </Card>
          </div>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase text-slate-500">
                    <th className="px-4 py-2.5">{lang === 'hi' ? 'मद' : 'Item'}</th>
                    <th className="px-4 py-2.5">{lang === 'hi' ? 'नियम' : 'Basis'}</th>
                    <th className="px-4 py-2.5">{lang === 'hi' ? 'नियत तिथि' : 'Due date'}</th>
                    <th className="px-4 py-2.5">{lang === 'hi' ? 'स्थिति' : 'Status'}</th>
                    <th className="px-4 py-2.5">{lang === 'hi' ? 'विवरण' : 'Detail'}</th>
                    <th className="px-4 py-2.5 text-right">{lang === 'hi' ? 'खोलें' : 'Open'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.items.map((it) => (
                    <tr key={it.key} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-medium text-slate-800">{itemLabel(it)}</td>
                      <td className="px-4 py-2.5 text-xs text-slate-500">{it.rule}</td>
                      <td className="px-4 py-2.5 text-slate-700">{it.dueDate || '—'}</td>
                      <td className="px-4 py-2.5">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${TONE[it.status] || 'bg-slate-100 text-slate-600'}`}>
                          {pick(LABEL[it.status] || { en: it.status })}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-xs text-slate-500">{it.detail}</td>
                      <td className="px-4 py-2.5 text-right">
                        <a href={it.path} className="inline-flex items-center gap-1 text-xs font-bold text-[#176447]">
                          <Icons.ArrowRight size={13} />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </ImsLayout>
  );
}
