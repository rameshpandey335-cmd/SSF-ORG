import { useEffect, useState } from "react";
import { FaArrowRight, FaCoins, FaGavel, FaRupeeSign, FaUsers } from "react-icons/fa";
import { API_BASE_URL } from "../../config/api";

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

// The admin KPIs above only count website applications; the actual society
// money, members and meetings live in SSF OneOffice. The admin token is
// accepted by the IMS API, so the real figures are pulled here instead of
// showing zeros next to a register that already has entries.
export default function AdminImsSnapshot() {
  const [ims, setIms] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("ssf_admin_token") || "";
    if (!token) return;
    let alive = true;
    fetch(`${API_BASE_URL}/api/ims/main-dashboard`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => alive && setIms(d))
      .catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, []);

  if (failed) return null;
  if (!ims) return <div className="h-24 animate-pulse rounded-3xl bg-white/70" />;

  const tiles = [
    { label: "Members", value: ims.organisation?.members ?? 0, hint: `${ims.organisation?.persons ?? 0} persons on record`, icon: FaUsers, to: "/ims/members" },
    { label: "Donations received", value: inr(ims.finance?.donationsTotal), hint: `${ims.organisation?.donors ?? 0} donor(s)`, icon: FaCoins, to: "/ims/donations" },
    { label: "Income (all heads)", value: inr(ims.finance?.income), hint: `Net ${inr(ims.finance?.net)}`, icon: FaRupeeSign, to: "/ims/finance" },
    { label: "Meetings recorded", value: ims.governance?.meetings ?? 0, hint: ims.alerts?.mcMeetingGap ? "⚠ no Managing Committee meeting this month" : `${ims.governance?.pendingMinutes ?? 0} minutes pending approval`, icon: FaGavel, to: "/ims/meetings" },
    { label: "Compliance due", value: ims.compliance?.complianceDue ?? 0, hint: `${ims.compliance?.complianceOverdue ?? 0} overdue`, icon: FaGavel, to: "/ims/compliance" },
  ];

  return (
    <section className="rounded-3xl border border-[#DCE6F0] bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#176447]">SSF OneOffice · live figures</p>
          <h2 className="text-lg font-black text-[#12345A]">What the society register actually holds</h2>
        </div>
        <a href="/ims" className="inline-flex items-center gap-2 rounded-xl bg-[#12345A] px-4 py-2.5 text-xs font-black text-white">
          Open IMS <FaArrowRight className="text-[10px]" />
        </a>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {tiles.map(({ label, value, hint, icon: Icon, to }) => (
          <a key={label} href={to} className="rounded-2xl border border-[#EAF0F6] bg-[#F8FAFC] p-4 transition hover:border-[#176447]/40 hover:bg-white">
            <span className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-zinc-500">
              {label} <Icon className="text-[#176447]" />
            </span>
            <span className="mt-2 block text-2xl font-black text-[#12345A]">{value}</span>
            <span className="mt-1 block text-[11px] text-zinc-500">{hint}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
