import { useMemo } from 'react';
import * as Icons from 'lucide-react';
import { Link } from '@tanstack/react-router';
import ImsLayout from '../ImsLayout';
import { Card, Badge, SectionHero, Empty, Spinner } from '../ui';
import { useLang } from '../LangContext';
import { useResourceRecords } from '../record';

// The structure of a registered society is fixed by its Rules, not chosen by the
// software: General Body → Managing Committee → Office Bearers → sub-committees
// → staff and volunteers. This page shows that chain with the live registers
// behind each level, so anybody can see who sits where and on what authority.
const OFFICE_BEARER_RE = /president|adhyaksh|अध्यक्ष|secretary|sachiv|सचिव|treasurer|कोषाध्यक्ष|vice|उपाध्यक्ष|joint/i;

const LEVELS = (lang, counts, term) => [
  {
    en: 'General Body', hi: 'आम सभा', icon: 'Users', count: counts.members, rule: 'Rule 5 · 6 · 10',
    who: lang === 'hi' ? 'संस्था के सभी सक्रिय सदस्य' : 'Every active member of the society',
    power: lang === 'hi'
      ? 'सर्वोच्च निकाय — वार्षिक प्रतिवेदन, लेखे, बजट, लेखापरीक्षक नियुक्ति, नियम संशोधन, संपत्ति व्यय और समिति का निर्वाचन।'
      : 'Supreme body — annual report, accounts, budget, auditor appointment, amendment of Rules, disposal of property, election of the Committee.',
    meeting: lang === 'hi' ? 'वर्ष में कम-से-कम एक बार · सूचना 15 दिन · कोरम 3/5' : 'At least once a year · 15 days notice · quorum 3/5',
    register: lang === 'hi' ? 'सदस्य पंजिका, बैठक एवं संकल्प पंजिका' : 'Member register, meeting and resolution registers',
    href: '/ims/general-body',
  },
  {
    en: 'Managing Committee', hi: 'प्रबंधकारिणी समिति', icon: 'Landmark', count: counts.mc, rule: 'Rule 7 · 13',
    who: lang === 'hi' ? `निर्वाचित समिति · कार्यकाल ${term || '—'}` : `Elected committee · term ${term || '—'}`,
    power: lang === 'hi'
      ? 'प्रशासन, कर्मचारी, कार्यक्रम, स्वीकृत बजट एवं अनुमोदन सीमा के भीतर व्यय, और आम सभा के समक्ष प्रस्ताव तैयार करना।'
      : 'Administration, staff, programmes, expenditure within the approved budget and approval limits, and preparing business for the General Body.',
    meeting: lang === 'hi' ? 'प्रति माह · सूचना 7 दिन · कोरम 1/2' : 'Every month · 7 days notice · quorum 1/2',
    register: lang === 'hi' ? 'समिति पंजिका, कार्यवृत्त, संकल्प' : 'Committee register, minutes, resolutions',
    href: '/ims/managing-committee',
  },
  {
    en: 'Office Bearers', hi: 'पदाधिकारी', icon: 'UserTie', count: counts.bearers, rule: 'Rule 8',
    who: lang === 'hi' ? 'अध्यक्ष · उपाध्यक्ष · सचिव · कोषाध्यक्ष' : 'President · Vice-President · Secretary · Treasurer',
    power: lang === 'hi'
      ? 'अध्यक्ष बैठक की अध्यक्षता; सचिव अभिलेख, सूचना, कार्यवृत्त एवं दाखिलों के संरक्षक; कोषाध्यक्ष निधि, रसीद, भुगतान एवं बही के संरक्षक।'
      : 'President presides; Secretary keeps records, notices, minutes and filings; Treasurer keeps funds, receipts, payments and the books.',
    meeting: lang === 'hi' ? 'समिति की बैठक में उत्तरदायी' : 'Answerable in Committee meetings',
    register: lang === 'hi' ? 'पद, कार्यकाल एवं अधिकार समिति पंजिका में' : 'Designation, term and authority in the committee register',
    href: '/ims/managing-committee',
  },
  {
    en: 'Sub-committees', hi: 'उपसमितियाँ', icon: 'Layers3', count: counts.committees, rule: 'Rule 7 · 13',
    who: lang === 'hi' ? 'वित्त, कार्यक्रम, संरक्षण, शिकायत आदि के लिए गठित' : 'Formed for finance, programmes, safeguarding, grievance and similar work',
    power: lang === 'hi'
      ? 'केवल सौंपे गए कार्य पर सिफारिश/निर्णय; अंतिम अनुमोदन प्रबंधकारिणी समिति या आम सभा का।'
      : 'Recommend or decide only within the delegated task; final approval stays with the Committee or the General Body.',
    meeting: lang === 'hi' ? 'गठन पत्र में तय' : 'As fixed in the constitution order',
    register: lang === 'hi' ? 'गठन आदेश एवं बैठक अभिलेख' : 'Constitution order and meeting record',
    href: '/ims/r/committees',
  },
  {
    en: 'Staff & Volunteers', hi: 'कर्मचारी एवं स्वयंसेवक', icon: 'IdCard', count: counts.staff + counts.volunteers, rule: 'Part E · 35–38',
    who: lang === 'hi' ? 'नियुक्त कर्मचारी एवं पंजीकृत स्वयंसेवक/इंटर्न' : 'Appointed employees and registered volunteers/interns',
    power: lang === 'hi'
      ? 'अपने नियुक्ति पत्र/भूमिका के अनुसार कार्य; संस्था की ओर से बाध्य करने का अधिकार नहीं।'
      : 'Work as per the appointment or role; no authority to bind the institution.',
    meeting: lang === 'hi' ? 'सचिव/प्रभारी के माध्यम से रिपोर्ट' : 'Reports through the Secretary or supervisor',
    register: lang === 'hi' ? 'कर्मचारी एवं स्वयंसेवक पंजिका' : 'Employee and volunteer registers',
    href: '/ims/volunteer-network',
  },
];

export default function ImsOrgStructure() {
  const { lang } = useLang();
  const hi = lang === 'hi';
  const { rows: persons, loading: pLoading } = useResourceRecords('persons');
  const { rows: memberRows } = useResourceRecords('members');
  const { rows: committees } = useResourceRecords('committees');
  const { rows: members } = useResourceRecords('committeeMembers');
  const { rows: employees } = useResourceRecords('employees');
  const { rows: volunteers } = useResourceRecords('volunteers');

  const live = (r) => (r.status || 'active') !== 'archived';
  const currentCommittee = useMemo(() => (committees || []).filter(live).find((c) => c.isCurrent) || (committees || []).filter(live)[0], [committees]);
  const mcRows = useMemo(() => (members || []).filter(live)
    .filter((m) => !currentCommittee || m.committeeId === currentCommittee.id)
    .map((m) => {
      const person = (persons || []).find((p) => p.id === m.personId);
      return { ...m, name: person?.fullName || person?.recordId || `Person #${m.personId}`, mobile: person?.mobile };
    }), [members, persons, currentCommittee]);

  const bearers = mcRows.filter((m) => OFFICE_BEARER_RE.test(`${m.position || ''} ${m.responsibility || ''}`));
  const term = currentCommittee ? `${currentCommittee.termStart || '—'} → ${currentCommittee.termEnd || '—'}` : '';
  const counts = {
    members: (memberRows || []).filter(live).length,
    mc: mcRows.length,
    bearers: bearers.length,
    committees: (committees || []).filter(live).length,
    staff: (employees || []).filter(live).length,
    volunteers: (volunteers || []).filter(live).length,
  };
  const levels = LEVELS(lang, counts, term);

  return (
    <ImsLayout active="org_structure">
      <SectionHero
        icon="Network"
        eyebrow={hi ? 'नियम 5–8 · भाग B' : 'Rule 5–8 · Part B'}
        title="Organisational Structure"
        hi="संगठनात्मक संरचना"
      >
        <p className="max-w-3xl text-sm text-white/80">
          {hi
            ? 'पंजीकृत संस्था की संरचना उसकी नियमावली से तय होती है — आम सभा सर्वोच्च, उसके नीचे प्रबंधकारिणी समिति, पदाधिकारी, उपसमितियाँ और कर्मचारी/स्वयंसेवक।'
            : 'A registered society takes its structure from its Rules — General Body at the top, then the Managing Committee, office bearers, sub-committees, and staff/volunteers.'}
        </p>
      </SectionHero>

      <div className="mb-4 grid gap-3">
        {levels.map((lv, i) => {
          const Icon = Icons[lv.icon] || Icons.Circle;
          return (
            <div key={lv.en} className="flex items-stretch gap-3">
              <div className="hidden w-10 shrink-0 flex-col items-center sm:flex">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[#12345A] text-[11px] font-black text-white">{i + 1}</span>
                {i < levels.length - 1 && <span className="mt-1 w-px flex-1 bg-slate-300" />}
              </div>
              <Card className="flex-1 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-50 text-[#176447]"><Icon size={18} /></span>
                  <div className="min-w-0">
                    <div className="text-[15px] font-black text-[#12345A]">{hi ? lv.hi : lv.en}</div>
                    <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{lv.rule} · {lv.who}</div>
                  </div>
                  <span className="ml-auto rounded-lg bg-slate-100 px-2.5 py-1 text-[12px] font-black text-slate-700">
                    {lv.count} {hi ? 'दर्ज' : 'on record'}
                  </span>
                  <Link to={lv.href} className="rounded-lg bg-[#176447] px-2.5 py-1 text-[11px] font-black text-white">
                    {hi ? 'खोलें' : 'Open'}
                  </Link>
                </div>
                <p className="mt-2 text-[13px] leading-6 text-slate-600">{lv.power}</p>
                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-slate-500">
                  <span>🗓 {lv.meeting}</span>
                  <span>📚 {lv.register}</span>
                </div>
              </Card>
            </div>
          );
        })}
      </div>

      <Card className="p-4">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-black uppercase tracking-wide text-slate-600">
            {hi ? 'प्रबंधकारिणी समिति के सदस्य' : 'Managing Committee members'}
          </h2>
          <span className="text-[11px] text-slate-400">
            {currentCommittee ? `${currentCommittee.name} · ${term}` : (hi ? 'कोई समिति दर्ज नहीं' : 'No committee on record')}
          </span>
        </div>
        {pLoading && <Spinner />}
        {!pLoading && !mcRows.length && <Empty label={hi ? 'समिति सदस्य दर्ज नहीं' : 'No committee member recorded'} />}
        {mcRows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="text-[11px] uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="py-2">{hi ? 'नाम' : 'Name'}</th>
                  <th className="py-2">{hi ? 'पद' : 'Position'}</th>
                  <th className="py-2">{hi ? 'उत्तरदायित्व' : 'Responsibility'}</th>
                  <th className="py-2">{hi ? 'कार्यकाल' : 'Term'}</th>
                  <th className="py-2">{hi ? 'स्थिति' : 'Status'}</th>
                </tr>
              </thead>
              <tbody>
                {mcRows.map((m) => (
                  <tr key={m.id} className="border-t border-slate-100">
                    <td className="py-2 font-semibold text-[#12345A]">{m.name}</td>
                    <td className="py-2">
                      {m.position || '—'}
                      {OFFICE_BEARER_RE.test(m.position || '') && <span className="ml-2"><Badge status="approved" label={hi ? 'पदाधिकारी' : 'Office bearer'} /></span>}
                    </td>
                    <td className="py-2">{m.responsibility || '—'}</td>
                    <td className="py-2">{m.fromDate || '—'} → {m.toDate || (hi ? 'चालू' : 'current')}</td>
                    <td className="py-2"><Badge status={m.status === 'active' ? 'active' : 'inactive'} label={m.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </ImsLayout>
  );
}
