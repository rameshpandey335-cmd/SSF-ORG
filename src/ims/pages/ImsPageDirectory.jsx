import * as Icons from 'lucide-react';
import { Card } from '../ui';
import { useLang } from '../LangContext';

// Every screen the portal has, grouped by the department that owns it. A page
// that is missing here is a page nobody can find, so this list is the contract:
// new route → new entry in the same commit.
const GROUPS = [
  {
    en: 'Governance', hi: 'शासन', icon: 'Landmark',
    items: [
      { href: '/ims/general-body', icon: 'Users', en: 'General Body (Aam Sabha)', hi: 'आम सभा — सदस्य एवं बैठकें' },
      { href: '/ims/managing-committee', icon: 'UserTie', en: 'Managing Committee', hi: 'प्रबंधकारिणी समिति' },
      { href: '/ims/notice-generator', icon: 'Send', en: 'Send a notice — Rule 10 generator, PDF, WhatsApp', hi: 'सूचना भेजें — नियम 10, PDF, WhatsApp' },
      { href: '/ims/meetings', icon: 'CalendarClock', en: 'Meetings, notices, quorum, minutes', hi: 'बैठकें, सूचना, कोरम, कार्यवृत्त' },
      { href: '/ims/r/resolutions', icon: 'Gavel', en: 'Resolutions & decisions', hi: 'संकल्प एवं निर्णय' },
      { href: '/ims/governance-calendar', icon: 'CalendarDays', en: 'Governance calendar & deadlines', hi: 'शासन कैलेंडर एवं समय-सीमा' },
      { href: '/ims/policies', icon: 'BookOpen', en: 'Policy manual (Hindi + English)', hi: 'नियमावली (हिंदी + अंग्रेज़ी)' },
      { href: '/ims/registers', icon: 'BookMarked', en: 'All statutory registers', hi: 'सभी वैधानिक पंजिकाएँ' },
      { href: '/ims/database', icon: 'Database', en: 'Where data lives — server, size, backup', hi: 'डेटा का घर — सर्वर, आकार, बैकअप' },
      { href: '/ims/data-health', icon: 'ListChecks', en: 'Data health — what is sample, what is empty', hi: 'शुद्धता जाँच — कहाँ नमूना, कहाँ खाली' },
      { href: '/ims/compliance-calendar', icon: 'ShieldCheck', en: 'Compliance & CSR — due dates, CSR pack', hi: 'अनुपालन एवं CSR — तिथियाँ, CSR पैकेट' },
      { href: '/ims/r/compliance', icon: 'ClipboardCheck', en: 'Compliance & statutory filings', hi: 'अनुपालन एवं दाखिले' },
    ],
  },
  {
    en: 'Members', hi: 'सदस्य', icon: 'UsersRound',
    items: [
      { href: '/ims/members', icon: 'IdCard', en: 'Member register', hi: 'सदस्य पंजिका' },
      { href: '/ims/fee-collection', icon: 'Coins', en: 'Fee collection — issue a receipt', hi: 'शुल्क संग्रह — रसीद काटें' },
      { href: '/ims/membership-contributions', icon: 'Receipt', en: 'Membership fee register', hi: 'सदस्यता शुल्क पंजिका' },
      { href: '/ims/contacts', icon: 'Phone', en: 'Contact directory', hi: 'संपर्क निर्देशिका' },
      { href: '/ims/volunteer-network', icon: 'HeartHandshake', en: 'Volunteer & professional network', hi: 'स्वयंसेवक एवं प्रोफेशनल नेटवर्क' },
    ],
  },
  {
    en: 'Finance', hi: 'वित्त', icon: 'IndianRupee',
    items: [
      { href: '/ims/money-chain', icon: 'ArrowLeftRight', en: 'Money chain — where it came from, where it went', hi: 'पैसे की कड़ी — आया, गया, किस पर' },
      { href: '/ims/finance', icon: 'PieChart', en: 'Accounts overview', hi: 'लेखा सारांश' },
      { href: '/ims/finance/ledger', icon: 'BookText', en: 'General ledger', hi: 'सामान्य बहीखाता' },
      { href: '/ims/cash-book', icon: 'Wallet', en: 'Cash book', hi: 'रोकड़ बही' },
      { href: '/ims/bank-book', icon: 'Landmark', en: 'Bank book', hi: 'बैंक बही' },
      { href: '/ims/finance/receipts-payments', icon: 'ArrowLeftRight', en: 'Receipts & payments', hi: 'रसीद एवं भुगतान' },
      { href: '/ims/finance/cost-centres', icon: 'Layers', en: 'Cost centres (programme-wise)', hi: 'लागत केंद्र (कार्यक्रम अनुसार)' },
      { href: '/ims/finance/statement-import', icon: 'Upload', en: 'Bank statement import', hi: 'बैंक स्टेटमेंट आयात' },
      { href: '/ims/donor-slips', icon: 'Receipt', en: 'Donation slips', hi: 'दान रसीद' },
    ],
  },
  {
    en: 'Programmes', hi: 'कार्यक्रम', icon: 'Sprout',
    items: [
      { href: '/ims/activities', icon: 'Activity', en: 'Activities & programmes', hi: 'गतिविधियाँ एवं कार्यक्रम' },
      { href: '/ims/proposals', icon: 'FileSignature', en: 'Funding proposals', hi: 'अनुदान प्रस्ताव' },
      { href: '/ims/impact', icon: 'TrendingUp', en: 'Impact & outcomes', hi: 'प्रभाव एवं परिणाम' },
      { href: '/ims/learning-certificates', icon: 'GraduationCap', en: 'Learning certificates', hi: 'प्रशिक्षण प्रमाणपत्र' },
      { href: '/ims/submissions', icon: 'Inbox', en: 'Applications received from the website', hi: 'वेबसाइट से प्राप्त आवेदन' },
    ],
  },
  {
    en: 'Resources', hi: 'संसाधन', icon: 'Boxes',
    items: [
      { href: '/ims/procurement', icon: 'ShoppingCart', en: 'Procurement & quotations', hi: 'क्रय एवं कोटेशन' },
      { href: '/ims/r/assets', icon: 'Package', en: 'Asset register', hi: 'संपत्ति पंजिका' },
      { href: '/ims/r/inventory', icon: 'Boxes', en: 'Inventory / stock', hi: 'भंडार पंजिका' },
      { href: '/ims/r/employees', icon: 'Briefcase', en: 'Employees & appointments', hi: 'कर्मचारी एवं नियुक्ति' },
    ],
  },
  {
    en: 'Compliance & integrity', hi: 'अनुपालन एवं सत्यनिष्ठा', icon: 'ShieldCheck',
    items: [
      { href: '/ims/r/audits', icon: 'FileCheck2', en: 'Audit reports & replies', hi: 'लेखापरीक्षा प्रतिवेदन एवं उत्तर' },
      { href: '/ims/r/risks', icon: 'AlertTriangle', en: 'Risk register', hi: 'जोखिम पंजिका' },
      { href: '/ims/complaints', icon: 'MessageSquareWarning', en: 'Complaints & grievances', hi: 'शिकायत एवं निवारण' },
      { href: '/ims/cases', icon: 'Scale', en: 'Legal cases', hi: 'विधिक प्रकरण' },
      { href: '/ims/integrity', icon: 'ShieldAlert', en: 'Integrity & anti-fraud', hi: 'सत्यनिष्ठा एवं धोखाधड़ी नियंत्रण' },
      { href: '/ims/audit-trail', icon: 'History', en: 'Audit trail (who changed what)', hi: 'ऑडिट ट्रेल (किसने क्या बदला)' },
      { href: '/ims/users', icon: 'UserCog', en: 'Portal users', hi: 'पोर्टल उपयोगकर्ता' },
      { href: '/ims/permissions', icon: 'KeyRound', en: 'Roles & permissions', hi: 'भूमिका एवं अधिकार' },
    ],
  },
  {
    en: 'Records & office', hi: 'अभिलेख एवं कार्यालय', icon: 'FolderOpen',
    items: [
      { href: '/ims/official-documents', icon: 'Files', en: 'Official documents', hi: 'आधिकारिक दस्तावेज़' },
      { href: '/ims/letterhead', icon: 'PenLine', en: 'Letterhead & letters', hi: 'लेटरहेड एवं पत्र' },
      { href: '/ims/correspondence', icon: 'Mail', en: 'Inward / outward correspondence', hi: 'आवक / जावक पत्राचार' },
      { href: '/ims/appointment-letters', icon: 'FileSignature', en: 'Appointment letters', hi: 'नियुक्ति पत्र' },
      { href: '/ims/separations', icon: 'LogOut', en: 'Resignation & separation', hi: 'त्यागपत्र एवं पृथक्करण' },
      { href: '/ims/download-center', icon: 'Download', en: 'Download centre (forms & formats)', hi: 'डाउनलोड केंद्र (फॉर्म)' },
      { href: '/ims/reports', icon: 'BarChart3', en: 'Reports', hi: 'प्रतिवेदन' },
      { href: '/ims/search', icon: 'Search', en: 'Search across every register', hi: 'सभी पंजिकाओं में खोज' },
      { href: '/ims/notifications', icon: 'Bell', en: 'Notifications & reminders', hi: 'सूचनाएँ एवं अनुस्मारक' },
      { href: '/ims/entry', icon: 'Zap', en: 'Quick entry (single transaction)', hi: 'त्वरित प्रविष्टि (एक लेन-देन)' },
      { href: '/ims/data', icon: 'Database', en: 'Data, backup & export', hi: 'डेटा, बैकअप एवं निर्यात' },
    ],
  },
  {
    en: 'Institution', hi: 'संस्था', icon: 'Building2',
    items: [
      { href: '/ims/system-map', icon: 'Map', en: 'System map — every register with live counts', hi: 'संस्था नक्शा — हर पंजिका, जीवंत गिनती' },
      { href: '/ims/org-profile', icon: 'Building2', en: 'Organisation profile', hi: 'संस्था परिचय' },
      { href: '/ims/org-profile-pdf', icon: 'FileDown', en: 'Profile PDF', hi: 'प्रोफाइल PDF' },
      { href: '/ims/org-structure', icon: 'Network', en: 'Organisational structure', hi: 'संगठनात्मक संरचना' },
      { href: '/ims/history', icon: 'Clock', en: 'Institutional history', hi: 'संस्था का इतिहास' },
      { href: '/ims/constitution', icon: 'ScrollText', en: 'Memorandum & Rules', hi: 'उद्देश्य एवं नियम' },
      { href: '/ims/annual-reports', icon: 'BookOpen', en: 'Annual reports', hi: 'वार्षिक प्रतिवेदन' },
      { href: '/ims/knowledge', icon: 'GraduationCap', en: 'Knowledge base', hi: 'ज्ञान आधार' },
      { href: '/ims/social', icon: 'Share2', en: 'Social media & publicity', hi: 'सोशल मीडिया एवं प्रचार' },
      { href: '/Admin', icon: 'LayoutDashboard', en: 'Back to Admin panel', hi: 'प्रबंधन पैनल पर लौटें' },
    ],
  },
];

export default function ImsPageDirectory() {
  const { lang } = useLang();
  const hi = lang === 'hi';
  return (
    <Card className="mb-4 p-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-black uppercase tracking-wide text-slate-600">
          {hi ? 'पूरा पोर्टल — विभाग के अनुसार हर पेज' : 'The whole portal — every page, by department'}
        </h2>
        <span className="text-[11px] text-slate-400">
          {hi ? `${GROUPS.reduce((n, g) => n + g.items.length, 0)} पेज · कुछ न मिले तो यहीं से खोलें` : `${GROUPS.reduce((n, g) => n + g.items.length, 0)} pages · if you cannot find something, open it here`}
        </span>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {GROUPS.map((g) => {
          const G = Icons[g.icon] || Icons.Folder;
          return (
            <div key={g.en} className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="mb-2 flex items-center gap-2 text-[11px] font-black uppercase tracking-wide text-[#176447]">
                <G size={14} /> {hi ? g.hi : g.en}
              </div>
              <div className="grid gap-1">
                {g.items.map((it) => {
                  const Icon = Icons[it.icon] || Icons.Circle;
                  return (
                    <a key={it.href + it.en} href={it.href}
                      className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[12.5px] font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#176447]">
                      <Icon size={14} className="shrink-0 text-slate-400" />
                      <span className="truncate">{hi ? it.hi : it.en}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
