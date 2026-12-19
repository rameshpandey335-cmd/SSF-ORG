import { useEffect, useMemo, useState } from 'react';
import * as Icons from 'lucide-react';
import ImsLayout from '../ImsLayout';
import { Card, Spinner } from '../ui';
import { useLang } from '../LangContext';
import { ims } from '../api';

// Ground truth: every register the backend exposes, grouped by the part of the
// society that owns it. Counts are read live, so an empty register shows as
// empty instead of pretending to be maintained.
const MAP = [
  {
    en: 'Institution & identity', hi: 'संस्था एवं पहचान', icon: 'Building2', items: [
      { r: 'orgProfile', en: 'Organisation profile', hi: 'संस्था परिचय', p: 'Registered name, address, 12A/80G, PAN', href: '/ims/org-profile' },
      { r: 'organisations', en: 'Organisation master', hi: 'संस्था मास्टर', p: 'Legal entity and registration numbers' },
      { r: 'persons', en: 'Person master', hi: 'व्यक्ति मास्टर', p: 'Every human once: name, mobile, address, occupation', href: '/ims/members' },
      { r: 'officeHistory', en: 'Office bearers history', hi: 'पदाधिकारी इतिहास', p: 'Who held which post, from when to when', href: '/ims/managing-committee' },
      { r: 'institutionalHistory', en: 'Institutional history', hi: 'संस्था इतिहास', p: 'Milestones, founders, past decisions', href: '/ims/history' },
      { r: 'chapters', en: 'Chapters / units', hi: 'इकाइयाँ', p: 'District or project units' },
      { r: 'chapterMembers', en: 'Chapter members', hi: 'इकाई सदस्य', p: 'Membership by unit' },
    ],
  },
  {
    en: 'Membership', hi: 'सदस्यता', icon: 'UsersRound', items: [
      { r: 'members', en: 'Member register', hi: 'सदस्य पंजिका', p: 'Admission, category, decision, termination', href: '/ims/members' },
      { r: 'membershipContributions', en: 'Membership fee receipts', hi: 'सदस्यता शुल्क रसीद', p: 'Money received from members, receipt-wise', href: '/ims/fee-collection' },
      { r: 'volunteers', en: 'Volunteers', hi: 'स्वयंसेवक', p: 'Skills, availability, consent', href: '/ims/volunteer-network' },
      { r: 'volunteerTasks', en: 'Volunteer task log', hi: 'स्वयंसेवक कार्य', p: 'What each volunteer actually did' },
      { r: 'volunteerFunds', en: 'Volunteer-raised funds', hi: 'स्वयंसेवक संग्रह', p: 'Money collected through volunteers' },
    ],
  },
  {
    en: 'Governance', hi: 'शासन', icon: 'Landmark', items: [
      { r: 'committees', en: 'Committees', hi: 'समितियाँ', p: 'Managing, advisory, sub-committees', href: '/ims/managing-committee' },
      { r: 'committeeMembers', en: 'Committee members', hi: 'समिति सदस्य', p: 'Post, term, authority', href: '/ims/managing-committee' },
      { r: 'meetings', en: 'Meetings', hi: 'बैठकें', p: 'Notice, quorum, agenda, minutes', href: '/ims/meetings' },
      { r: 'attendees', en: 'Attendance', hi: 'उपस्थिति', p: 'Who came, in person or online' },
      { r: 'resolutions', en: 'Resolutions', hi: 'संकल्प', p: 'Decisions with number and date', href: '/ims/r/resolutions' },
      { r: 'actions', en: 'Action points', hi: 'कार्यबिंदु', p: 'Who must do what, by when' },
      { r: 'notices', en: 'Notices', hi: 'सूचनाएँ', p: 'Issued notices, channel, acknowledgement', href: '/ims/notice-generator' },
      { r: 'governanceRules', en: 'Governance rules', hi: 'शासन नियम', p: 'Rule numbers the software enforces', href: '/ims/policies' },
      { r: 'policies', en: 'Policy register', hi: 'नीति पंजिका', p: 'Approved policies and versions', href: '/ims/policies' },
    ],
  },
  {
    en: 'Income', hi: 'आय', icon: 'HandCoins', items: [
      { r: 'donors', en: 'Donors & partners', hi: 'दानदाता एवं साझेदार', p: 'Individual, CSR, foundation, government' },
      { r: 'donations', en: 'Donation receipts', hi: 'दान रसीद', p: 'Amount, mode, purpose, 80G', href: '/ims/donor-slips' },
      { r: 'grants', en: 'Grants', hi: 'अनुदान', p: 'Sanction, conditions, utilisation certificate' },
    ],
  },
  {
    en: 'Finance & accounts', hi: 'लेखा एवं वित्त', icon: 'IndianRupee', items: [
      { r: 'financialYears', en: 'Financial years', hi: 'वित्तीय वर्ष', p: 'Period the books close on' },
      { r: 'accounts', en: 'Chart of accounts', hi: 'लेखा शीर्ष', p: 'Head-wise classification of every rupee' },
      { r: 'funds', en: 'Funds', hi: 'निधियाँ', p: 'Restricted and unrestricted money' },
      { r: 'costCentres', en: 'Cost centres', hi: 'लागत केंद्र', p: 'Programme-wise spend' },
      { r: 'bankAccounts', en: 'Bank accounts', hi: 'बैंक खाते', p: 'Which account the money sits in', href: '/ims/bank-book' },
      { r: 'cashAccounts', en: 'Cash accounts', hi: 'रोकड़ खाते', p: 'Opening balance and cash in hand', href: '/ims/cash-book' },
      { r: 'transactions', en: 'Transactions', hi: 'लेन-देन', p: 'Every rupee in and out, online or offline', href: '/ims/finance/receipts-payments' },
      { r: 'vouchers', en: 'Vouchers', hi: 'वाउचर', p: 'Supporting paper for each payment', href: '/ims/finance/ledger' },
      { r: 'ledger', en: 'Ledger entries', hi: 'बहीखाता प्रविष्टि', p: 'Double-entry postings', href: '/ims/finance/ledger' },
      { r: 'budgets', en: 'Budgets', hi: 'बजट', p: 'Approved budget versus actual', href: '/ims/finance' },
      { r: 'parties', en: 'Parties', hi: 'पक्षकार', p: 'Vendors, payees, institutions' },
    ],
  },
  {
    en: 'Programmes', hi: 'कार्यक्रम', icon: 'Sprout', items: [
      { r: 'programmes', en: 'Programmes', hi: 'कार्यक्रम', p: 'Long-running thematic work', href: '/ims/activities' },
      { r: 'projects', en: 'Projects', hi: 'परियोजनाएँ', p: 'Funded, time-bound work with a proposal' },
      { r: 'activities', en: 'Activities', hi: 'गतिविधियाँ', p: 'Dated events with attendance and cost', href: '/ims/activities' },
      { r: 'proposals', en: 'Funding proposals', hi: 'अनुदान प्रस्ताव', p: 'Applications filed with funders and their stage', href: '/ims/proposals' },
      { r: 'beneficiaries', en: 'Beneficiaries', hi: 'लाभार्थी', p: 'Household-level support record' },
    ],
  },
  {
    en: 'Resources & people', hi: 'संसाधन एवं मानव शक्ति', icon: 'Boxes', items: [
      { r: 'assets', en: 'Asset register', hi: 'संपत्ति पंजिका', p: 'Tagged assets, custodian, value', href: '/ims/r/assets' },
      { r: 'inventory', en: 'Store / inventory', hi: 'भंडार', p: 'Goods in and out, stock balance', href: '/ims/r/inventory' },
      { r: 'employees', en: 'Employees', hi: 'कर्मचारी', p: 'Appointment, salary, duties', href: '/ims/r/employees' },
    ],
  },
  {
    en: 'Compliance & legal', hi: 'अनुपालन एवं विधि', icon: 'ShieldCheck', items: [
      { r: 'compliance', en: 'Compliance obligations', hi: 'अनुपालन बाध्यताएँ', p: 'Due dates, filings, penalties', href: '/ims/r/compliance' },
      { r: 'audits', en: 'Audits', hi: 'लेखापरीक्षा', p: 'Auditor, period, findings, replies', href: '/ims/r/audits' },
      { r: 'risks', en: 'Risk register', hi: 'जोखिम पंजिका', p: 'Risk, owner, mitigation', href: '/ims/r/risks' },
      { r: 'cases', en: 'Legal cases', hi: 'विधिक प्रकरण', p: 'Court, stage, counsel, outcome', href: '/ims/cases' },
      { r: 'agreements', en: 'MoUs & collaborations', hi: 'सहमति एवं साझेदारी', p: 'Partner, scope, validity, obligations' },
    ],
  },
  {
    en: 'Office records', hi: 'कार्यालय अभिलेख', icon: 'FolderOpen', items: [
      { r: 'documents', en: 'Documents', hi: 'दस्तावेज़', p: 'Scanned deeds, certificates, letters', href: '/ims/official-documents' },
      { r: 'communications', en: 'Inward / outward dak', hi: 'आवक-जावक', p: 'Letter in, letter out, with reference', href: '/ims/correspondence' },
      { r: 'attendance', en: 'Staff attendance', hi: 'उपस्थिति', p: 'Office and field attendance' },
      { r: 'users', en: 'Portal users', hi: 'पोर्टल उपयोगकर्ता', p: 'Who can log in and do what', href: '/ims/users' },
    ],
  },
];

const hrefFor = (it) => it.href || `/ims/r/${it.r}`;

export default function ImsSystemMap() {
  const { lang } = useLang();
  const hi = lang === 'hi';
  const [counts, setCounts] = useState(null);
  const [q, setQ] = useState('');
  const [emptyOnly, setEmptyOnly] = useState(false);

  useEffect(() => {
    let alive = true;
    const keys = [...new Set(MAP.flatMap((g) => g.items.map((i) => i.r)))];
    Promise.all(keys.map((k) => ims.list(k, { limit: 1 }).then((d) => [k, d.total ?? (d.records || []).length]).catch(() => [k, null])))
      .then((pairs) => { if (alive) setCounts(Object.fromEntries(pairs)); });
    return () => { alive = false; };
  }, []);

  const groups = useMemo(() => MAP.map((g) => ({
    ...g,
    items: g.items.filter((it) => {
      if (emptyOnly && counts && counts[it.r] !== 0) return false;
      if (!q) return true;
      const s = `${it.en} ${it.hi} ${it.p} ${it.r}`.toLowerCase();
      return s.includes(q.toLowerCase());
    }),
  })).filter((g) => g.items.length), [q, emptyOnly, counts]);

  const flat = MAP.flatMap((g) => g.items);
  const withData = counts ? flat.filter((i) => (counts[i.r] || 0) > 0).length : 0;
  const empty = counts ? flat.filter((i) => counts[i.r] === 0).length : 0;

  const exportCsv = () => {
    const rows = [['Domain', 'Register', 'Reference prefix', 'Records', 'Open']];
    for (const g of MAP) for (const it of g.items) rows.push([g.en, it.en, it.r.toUpperCase(), String(counts?.[it.r] ?? ''), hrefFor(it)]);
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'ssf-system-map.csv'; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <ImsLayout active="system_map">
      <section className="mb-4 overflow-hidden rounded-2xl bg-[#12345A] p-6 text-white shadow-sm">
        <p className="text-[11px] font-black uppercase tracking-[.22em] text-[#F7A814]">
          {hi ? 'संस्था नक्शा · नियमावली के अनुसार' : 'Institutional map · per the policy manual'}
        </p>
        <h1 className="mt-1 text-2xl font-black text-white sm:text-[30px]">{hi ? 'हर पंजिका, हर विभाग, एक जगह' : 'Every register, every department, one page'}</h1>
        <p className="mt-2 max-w-3xl text-sm text-white/75">
          {hi
            ? 'यह पेज जीवंत आँकड़ों से बनता है — जिस पंजिका में शून्य प्रविष्टि है, वह यहीं साफ़ दिखती है।'
            : 'This page is built from live counts — a register with zero entries is shown as empty instead of looking maintained.'}
        </p>
        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          {[[hi ? 'पंजिकाएँ' : 'Registers', flat.length], [hi ? 'डेटा सहित' : 'With data', withData], [hi ? 'खाली' : 'Empty', empty]].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-white/10 px-3 py-2">
              <span className="block text-[10px] font-bold uppercase tracking-wide text-white/60">{k}</span>
              <span className="text-xl font-black text-white">{counts ? v : '—'}</span>
            </div>
          ))}
        </div>
      </section>

      <Card className="mb-4 flex flex-wrap items-center gap-2 p-3">
        <div className="relative min-w-[220px] flex-1">
          <Icons.Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={hi ? 'पंजिका खोजें…' : 'Find a register…'}
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#176447]" />
        </div>
        <button type="button" onClick={() => setEmptyOnly((v) => !v)}
          className={`rounded-lg px-3 py-2 text-xs font-bold ${emptyOnly ? 'bg-[#12345A] text-white' : 'bg-slate-100 text-slate-600'}`}>
          {hi ? 'सिर्फ खाली' : 'Empty only'}
        </button>
        <button type="button" onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-lg bg-[#176447] px-3 py-2 text-xs font-bold text-white">
          <Icons.Download size={14} /> CSV
        </button>
      </Card>

      {!counts && <Spinner />}

      <div className="grid gap-4 lg:grid-cols-2">
        {groups.map((g) => {
          const G = Icons[g.icon] || Icons.Folder;
          return (
            <Card key={g.en} className="overflow-hidden">
              <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5">
                <G size={15} className="text-[#176447]" />
                <h2 className="text-xs font-black uppercase tracking-wide text-slate-600">{hi ? g.hi : g.en}</h2>
                <span className="ml-auto text-[11px] font-bold text-slate-400">{g.items.length}</span>
              </div>
              <div className="divide-y divide-slate-100">
                {g.items.map((it) => {
                  const n = counts?.[it.r];
                  return (
                    <a key={it.r} href={hrefFor(it)} className="flex items-start gap-3 px-4 py-2.5 hover:bg-emerald-50/60">
                      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n == null ? 'bg-slate-300' : n > 0 ? 'bg-emerald-500' : 'bg-amber-400'}`} />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline gap-x-2">
                          <span className="text-[13px] font-bold text-[#12345A]">{hi ? it.hi : it.en}</span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-black text-slate-500">{it.r.toUpperCase()}</span>
                        </span>
                        <span className="mt-0.5 block text-[11.5px] leading-snug text-slate-500">{it.p}</span>
                      </span>
                      <span className={`shrink-0 text-sm font-black ${n > 0 ? 'text-[#176447]' : 'text-slate-300'}`}>{n == null ? '·' : n}</span>
                    </a>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>
    </ImsLayout>
  );
}
