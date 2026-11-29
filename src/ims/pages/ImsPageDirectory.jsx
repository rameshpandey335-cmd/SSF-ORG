import * as Icons from 'lucide-react';
import { Card } from '../ui';
import { useLang } from '../LangContext';

// One flat index of everything the portal can do. New screens have to be added
// here as well as to the module strip — a page nobody can find is a page that
// does not exist for the person using it.
const PAGES = [
  { href: '/ims/registers', icon: 'BookMarked', en: 'All registers (statutory + working)', hi: 'सभी पंजिकाएँ (नियमावली + संचालन)' },
  { href: '/ims/general-body', icon: 'Users', en: 'General Body (Aam Sabha)', hi: 'आम सभा (सदस्य एवं बैठकें)' },
  { href: '/ims/governance-calendar', icon: 'CalendarDays', en: 'Governance calendar & deadlines', hi: 'शासन कैलेंडर एवं समय-सीमाएँ' },
  { href: '/ims/meetings', icon: 'CalendarClock', en: 'Meetings, notices, quorum', hi: 'बैठकें, सूचनाएँ, कोरम' },
  { href: '/ims/r/resolutions', icon: 'Gavel', en: 'Resolutions', hi: 'संकल्प' },
  { href: '/ims/members', icon: 'IdCard', en: 'Members', hi: 'सदस्य' },
  { href: '/ims/membership-contributions', icon: 'Coins', en: 'Membership fee register', hi: 'सदस्यता शुल्क पंजिका' },
  { href: '/ims/managing-committee', icon: 'UserTie', en: 'Managing Committee', hi: 'प्रबंधकारिणी समिति' },
  { href: '/ims/r/policies', icon: 'FileText', en: 'Policies (SSF-POL-001)', hi: 'नीतियाँ (SSF-POL-001)' },
  { href: '/ims/r/compliance', icon: 'ShieldCheck', en: 'Compliance & filings', hi: 'अनुपालन एवं दाखिले' },
  { href: '/ims/finance', icon: 'IndianRupee', en: 'Accounts & finance', hi: 'लेखा एवं वित्त' },
  { href: '/ims/registers', icon: 'FileSearch', en: 'Registrar inspection file', hi: 'रजिस्ट्रार निरीक्षण फाइल' },
  { href: '/Admin', icon: 'LayoutDashboard', en: 'Admin panel', hi: 'प्रबंधन पैनल' },
];

export default function ImsPageDirectory() {
  const { lang } = useLang();
  return (
    <Card className="mb-4 p-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-black uppercase tracking-wide text-slate-600">
          {lang === 'hi' ? 'सभी पेज — कुछ न मिले तो यहीं से खोलें' : 'All pages — if you cannot find something, open it from here'}
        </h2>
        <span className="text-[11px] text-slate-400">
          {lang === 'hi' ? 'हर बड़ा काम यहाँ से एक क्लिक में' : 'Every main task in one click'}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-4">
        {PAGES.map(({ href, icon, en, hi }) => {
          const Icon = Icons[icon] || Icons.Circle;
          return (
            <a key={href + en} href={href}
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left transition hover:border-emerald-300 hover:bg-white">
              <Icon size={16} className="shrink-0 text-[#176447]" />
              <span className="text-[12px] font-semibold leading-tight text-slate-700">{lang === 'hi' ? hi : en}</span>
            </a>
          );
        })}
      </div>
    </Card>
  );
}
