// The admin command centre.
//
// A sidebar dashboard rather than one long scroll: each module is a real,
// working area (live KPIs, the applications workflow, people and roles, account
// administration, learning certificates, the audit log and settings). The three
// placeholder sections that only held a paragraph and a jump button have been
// removed — their data is reachable where it actually lives.
import { useEffect, useState } from "react";
import {
  FaBars, FaCertificate, FaChartLine, FaClipboardList, FaCog, FaExternalLinkAlt,
  FaHistory, FaIdCard, FaSignOutAlt, FaUserShield, FaUsers, FaTimes, FaGavel,
  FaHandsHelping, FaSyncAlt,
} from "react-icons/fa";
import AdminUserManagement from "../components/AdminUserManagement";
import AdminAutomationHealth from "../components/dashboard/AdminAutomationHealth";
import { AdminAuditLog } from "../components/dashboard/AdminOverview";
import { SectionCard } from "../components/dashboard/DashboardUI";
import AdminPageHeader from "../components/dashboard/AdminPageHeader";
import AdminTopBar from "../components/dashboard/AdminTopBar";
import { API_BASE_URL } from "../config/api";

const TOKEN_KEY = "ssf_admin_token";

const MODULES = [
  { id: "overview", label: "Dashboard", hint: "System health & automation", icon: FaChartLine, crumb: "Overview" },
  { id: "users", label: "User Management", hint: "Accounts & access", icon: FaUserShield, crumb: "User Management" },
  { id: "automation", label: "Automation & Health", hint: "Email retry, reminders, audit", icon: FaSyncAlt, crumb: "Automation & Health" },
  { id: "audit", label: "Audit Log", hint: "Every admin change", icon: FaHistory, crumb: "Audit Log" },
  { id: "settings", label: "Settings", hint: "Session, exports & links", icon: FaCog, crumb: "Settings" },
];

// Operational records live in SSF OneOffice (IMS). The admin panel links to
// them instead of re-implementing the same CRUD in a second place.
const IMS_OPERATIONS = [
  { id: "approvals", label: "Approvals", hint: "Member & volunteer decisions", href: "/ims/approvals", icon: FaIdCard },
  { id: "members", label: "Members", hint: "Member 360 & register", href: "/ims/members", icon: FaUsers },
  { id: "volunteers", label: "Volunteers", hint: "Volunteer network", href: "/ims/r/volunteers", icon: FaHandsHelping },
  { id: "join", label: "Join Requests", hint: "Movement, CSR & interest forms", href: "/ims/join-requests", icon: FaClipboardList },
  { id: "submissions", label: "Submissions", hint: "All public forms", href: "/ims/submissions", icon: FaClipboardList },
  { id: "notices", label: "Notices & Cases", hint: "Notice generator", href: "/ims/notice-generator", icon: FaGavel },
  { id: "role_ids", label: "Role IDs & Certificates", hint: "Issue, renew & verify IDs", href: "/ims/role-ids", icon: FaIdCard },
  { id: "certificates", label: "Learning Certificates", hint: "Course completions", href: "/ims/learning-certificates", icon: FaCertificate },
  { id: "complaints", label: "Complaints", hint: "Grievance register", href: "/ims/complaints", icon: FaClipboardList },
  { id: "correspondence", label: "Correspondence", hint: "Inward / outward", href: "/ims/correspondence", icon: FaHistory },
  { id: "reports", label: "Reports", hint: "Registers & reports", href: "/ims/reports", icon: FaChartLine },
  { id: "funding", label: "Funding & CSR", hint: "Outreach pipeline", href: "/AdminFundingOutreach", icon: FaHandsHelping },
];

// Old module ids still used by overview cards / bookmarks.
const IMS_ROUTES = {
  applications: "/ims/submissions",
  ids: "/ims/members",
  people: "/ims/approvals",
  notices: "/ims/notice-generator",
  learning: "/ims/learning-certificates",
  grievances: "/ims/complaints",
};

// The operations menu lives in the sidebar, which is collapsed on a phone, so
// the same destinations sit in the content area on every screen and device.
function AdminQuickAccess() {
  const [counts, setCounts] = useState(null);

  useEffect(() => {
    let alive = true;
    const token = localStorage.getItem(TOKEN_KEY) || "";
    fetch(`${API_BASE_URL}/api/admin/role-documents`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : []))
      .then((rows) => {
        if (!alive || !Array.isArray(rows)) return;
        const active = rows.filter((r) => r.status === "active");
        setCounts({
          total: rows.length,
          active: active.length,
          soon: active.filter((r) => r.daysLeft !== null && r.daysLeft <= 30).length,
        });
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  const tiles = [
    {
      href: "/ims/role-ids",
      label: "Role IDs & Certificates",
      hint: counts
        ? `${counts.active} active · ${counts.soon} expiring in 30 days · ${counts.total} total`
        : "Issue, renew, download & verify IDs",
      icon: FaIdCard,
      tone: "bg-[#176447] text-white",
    },
    { href: "/ims/approvals", label: "Approvals", hint: "Member & volunteer decisions", icon: FaIdCard, tone: "bg-white text-[#12345A]" },
    { href: "/ims/join-requests", label: "Join Requests", hint: "Movement, CSR & interest forms", icon: FaClipboardList, tone: "bg-white text-[#12345A]" },
    { href: "/ims/members", label: "Members", hint: "Member 360 & register", icon: FaUsers, tone: "bg-white text-[#12345A]" },
  ];

  return (
    <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {tiles.map(({ href, label, hint, icon: Icon, tone }) => (
        <a
          key={href}
          href={href}
          className={`group rounded-2xl border border-[#D8E1EA] p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${tone}`}
        >
          <div className="flex items-start gap-3">
            <Icon className="mt-0.5 text-lg opacity-90" />
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-sm font-black leading-tight">
                {label} <FaExternalLinkAlt className="text-[8px] opacity-50" />
              </p>
              <p className="mt-1 text-[11px] font-medium opacity-75">{hint}</p>
            </div>
          </div>
        </a>
      ))}
    </div>
  );
}

export default function AdminDashboard() {
  const [active, setActive] = useState(() => {
    const stored = sessionStorage.getItem("ssf_admin_module");
    return MODULES.some((m) => m.id === stored) ? stored : "overview";
  });
  const [navOpen, setNavOpen] = useState(false);

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    window.location.assign("/Admin");
  };

  const open = (id) => {
    const imsTarget = IMS_ROUTES[id];
    if (imsTarget) { window.location.assign(imsTarget); return; }
    if (!MODULES.some((m) => m.id === id)) return;
    setActive(id);
    sessionStorage.setItem("ssf_admin_module", id);
    setNavOpen(false);
  };

  const current = MODULES.find((m) => m.id === active) || MODULES[0];

  return (
    <>
      <AdminTopBar>
        <button type="button" onClick={logout} className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-2 text-xs font-black text-red-600"><FaSignOutAlt /> Logout</button>
      </AdminTopBar>
      <main className="min-h-screen bg-[#EAF0F6] pb-12">
      <div className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 pt-6">
        <div className="flex flex-col lg:flex-row gap-5">
          {/* Sidebar */}
          <aside className={`lg:w-72 shrink-0 ${navOpen ? "" : "hidden lg:block"}`}>
            <div className="lg:sticky lg:top-24 space-y-4">
              <div className="rounded-3xl bg-[#12345A] text-white p-5 shadow-sm relative overflow-hidden">
                <div className="absolute -right-14 -top-16 h-52 w-52 rounded-full bg-white/5" />
                <div className="relative">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F7A814]">Swastik Srijan Foundation</p>
                  <h1 className="text-xl font-black mt-1">Admin Command Center</h1>
                  <p className="text-xs text-white/60 mt-1.5">Access, audit, automation and a clean hand-off to the IMS record system.</p>
                  <div className="mt-4 rounded-2xl bg-white/10 border border-white/10 px-3.5 py-3">
                    <p className="text-[10px] uppercase tracking-widest text-white/60 font-bold">System status</p>
                    <p className="font-black text-sm mt-0.5">Admin session active</p>
                  </div>
                </div>
              </div>

              <nav className="rounded-3xl bg-white border border-[#EAF0F6] shadow-sm p-2.5">
                {MODULES.map(({ id, label, hint, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => open(id)}
                    className={`w-full text-left rounded-2xl px-3.5 py-3 flex items-start gap-3 transition ${active === id ? "bg-[#12345A] text-white" : "text-zinc-700 hover:bg-[#EAF0F6]"}`}
                  >
                    <Icon className={`mt-0.5 ${active === id ? "text-[#F7A814]" : "text-[#176447]"}`} />
                    <span className="min-w-0">
                      <span className="block text-sm font-black leading-tight">{label}</span>
                      <span className={`block text-[11px] mt-0.5 ${active === id ? "text-white/60" : "text-zinc-400"}`}>{hint}</span>
                    </span>
                  </button>
                ))}
              </nav>

              <div className="rounded-3xl bg-white border border-[#EAF0F6] shadow-sm p-2.5">
                <p className="px-3 pt-2 pb-1 text-[10px] font-black uppercase tracking-[0.18em] text-zinc-400">Operations · SSF OneOffice (IMS)</p>
                {IMS_OPERATIONS.map(({ id, label, hint, href, icon: Icon }) => (
                  <a key={id} href={href} className="w-full text-left rounded-2xl px-3.5 py-2.5 flex items-start gap-3 text-zinc-700 hover:bg-[#EAF0F6]">
                    <Icon className="mt-0.5 text-[#176447]" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 text-sm font-black leading-tight">{label} <FaExternalLinkAlt className="text-[8px] text-zinc-400" /></span>
                      <span className="block text-[11px] mt-0.5 text-zinc-400">{hint}</span>
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </aside>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="lg:hidden mb-4">
              <button type="button" onClick={() => setNavOpen((v) => !v)} className="inline-flex items-center gap-2 rounded-2xl bg-[#12345A] text-white px-4 py-3 text-sm font-black">
                {navOpen ? <FaTimes /> : <FaBars />} {navOpen ? "Close menu" : `Menu · ${current.label}`}
              </button>
            </div>

            <div className="mb-5">
              <AdminPageHeader
                eyebrow="SSF Admin · Command Center"
                title={current.label}
                subtitle={current.hint}
                breadcrumb={["Admin", "Command Center", current.crumb || current.label]}
                icon={<current.icon />}
                action={
                  <div className="flex flex-wrap items-center gap-2.5">
                    <a href="/ims" className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-5 py-2.5 text-sm font-black text-white backdrop-blur-sm transition hover:bg-white/20">
                      SSF OneOffice (IMS) <FaExternalLinkAlt className="text-[11px]" />
                    </a>
                    <a href="/ims/registers" className="inline-flex items-center gap-2 rounded-xl border border-[#F7A814] bg-[#F7A814]/10 px-3 py-2 text-xs font-black text-[#12345A]">नियमावली <FaExternalLinkAlt className="text-[11px]" />
                    </a>
                    <button type="button" onClick={logout} className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-5 py-2.5 text-sm font-black text-white backdrop-blur-sm transition hover:bg-white/20">
                      <FaSignOutAlt /> Logout
                    </button>
                  </div>
                }
              />
            </div>

            <AdminQuickAccess />

            {active === "overview" && <AdminAutomationHealth />}

            {active === "users" && (
              <SectionCard eyebrow="Accounts & access" title="User management" subtitle="Website accounts, roles and account-level administration.">
                <AdminUserManagement />
              </SectionCard>
            )}

            {active === "automation" && <AdminAutomationHealth />}

            {active === "audit" && <AdminAuditLog />}

            {active === "settings" && <AdminSettings onLogout={logout} />}
          </div>
        </div>
      </div>
      </main>
    </>
  );
}

function AdminSettings({ onLogout }) {
  return (
    <div className="space-y-5">
      <SectionCard eyebrow="Operations" title="Operational records & exports" subtitle="Members, volunteers, donors, internships and their exports belong to SSF OneOffice (IMS). The admin console only controls access, audit, automation and configuration.">
        <div className="flex flex-wrap gap-2">
          <a href="/ims/download-center" className="inline-flex items-center gap-2 rounded-xl bg-[#12345A] text-white px-4 py-2.5 text-sm font-black">Open IMS Download Center <FaExternalLinkAlt className="text-xs" /></a>
          <a href="/ims/data" className="inline-flex items-center gap-2 rounded-xl bg-[#EAF0F6] text-[#12345A] px-4 py-2.5 text-sm font-black">IMS import / export <FaExternalLinkAlt className="text-xs" /></a>
        </div>
      </SectionCard>
      <SectionCard eyebrow="Session" title="Admin session">
        <p className="text-sm text-zinc-600">Your admin session is stored on this device only. Logging out removes it immediately — always log out on a shared computer.</p>
        <div className="flex flex-wrap gap-2 mt-4">
          <a href="/ims" className="inline-flex items-center gap-2 rounded-xl bg-[#176447] text-white px-4 py-2.5 text-sm font-black">SSF OneOffice (IMS) <FaExternalLinkAlt className="text-xs" /></a>
          <a href="/ims/registers" className="inline-flex items-center gap-2 rounded-xl bg-[#F7A814] text-[#12345A] px-4 py-2.5 text-sm font-black">नियमावली <FaExternalLinkAlt className="text-xs" /></a>
          <button type="button" onClick={onLogout} className="inline-flex items-center gap-2 rounded-xl border border-red-200 text-red-600 px-4 py-2.5 text-sm font-black"><FaSignOutAlt /> Logout</button>
        </div>
      </SectionCard>
    </div>
  );
}
