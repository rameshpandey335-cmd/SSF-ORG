import { useCallback, useEffect, useState } from "react";
import { FaCheckCircle, FaClock, FaDatabase, FaEnvelope, FaExclamationTriangle, FaHistory, FaPlay, FaSyncAlt } from "react-icons/fa";
import { ENDPOINTS } from "../../config/api";
import { InlineAlert, SectionCard } from "./DashboardUI";

const TOKEN_KEY = "ssf_admin_token";
const headers = () => ({ Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY) || ""}` });
const when = (value) => (value ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—");

export default function AdminAutomationHealth() {
  const [health, setHealth] = useState(null);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const response = await fetch(ENDPOINTS.ADMIN_SYSTEM_HEALTH, { headers: headers() });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Unable to load automation health.");
      setHealth(data);
    } catch (e) { setError(e.message || "Unable to load automation health."); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const run = async (kind) => {
    setBusy(kind); setMessage(""); setError("");
    try {
      const url = kind === "email" ? ENDPOINTS.ADMIN_EMAIL_RETRY : ENDPOINTS.ADMIN_REMINDERS_SYNC;
      const response = await fetch(url, { method: "POST", headers: headers() });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Automation trigger failed.");
      setMessage(kind === "email"
        ? `Email retry finished — sent ${data.sent || 0}, failed ${data.failed || 0}, pending ${data.pending || 0}.`
        : `Reminder sync finished — created ${data.created || 0}, sent ${data.sent || 0}, failed ${data.failed || 0}.`);
      await load();
    } catch (e) { setError(e.message || "Automation trigger failed."); }
    finally { setBusy(""); }
  };

  if (!health && !error) return <InlineAlert tone="loading">Checking automation health…</InlineAlert>;

  const email = health?.email || {};
  const reminders = health?.reminders || {};
  const audit = health?.audit || {};
  const pending = health?.pending || {};
  const card = "rounded-2xl border border-[#EAF0F6] bg-white p-5";

  return <div className="space-y-5">
    {error && <InlineAlert tone="error">{error}</InlineAlert>}
    {message && <InlineAlert tone="success">{message}</InlineAlert>}

    <SectionCard eyebrow="Control plane" title="Automation & health" subtitle="What runs by itself, what is waiting, and safe manual triggers. Approvals, payments, role changes and deletions remain human decisions."
      actions={<button type="button" onClick={load} className="inline-flex items-center gap-2 rounded-xl bg-[#EAF0F6] px-4 py-2.5 text-sm font-bold text-[#12345A]"><FaSyncAlt /> Refresh</button>}>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className={card}>
          <p className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[#176447]"><FaEnvelope /> Email</p>
          <p className="mt-2 text-2xl font-black text-[#12345A]">{email.configured ? email.provider : "Not configured"}</p>
          <p className="mt-1 text-xs text-zinc-500">Auto retry every {email.retryMinutes || 10} min</p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-xl bg-amber-50 p-2"><b className="block text-lg">{email.pending || 0}</b>Pending</div>
            <div className="rounded-xl bg-rose-50 p-2"><b className="block text-lg">{email.failed || 0}</b>Failed</div>
            <div className="rounded-xl bg-emerald-50 p-2"><b className="block text-lg">{email.sent || 0}</b>Sent</div>
          </div>
          {email.lastFailed && <p className="mt-3 line-clamp-2 text-[11px] text-rose-600">Last failure: {email.lastFailed.subject} — {email.lastFailed.error}</p>}
          <button type="button" disabled={!!busy} onClick={() => run("email")} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#12345A] px-3 py-2 text-xs font-black text-white disabled:opacity-60"><FaPlay /> {busy === "email" ? "Retrying…" : "Retry queue now"}</button>
        </div>

        <div className={card}>
          <p className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[#176447]"><FaClock /> Reminders</p>
          <p className="mt-2 text-2xl font-black text-[#12345A]">{reminders.unread || 0} unread</p>
          <p className="mt-1 text-xs text-zinc-500">Auto sync every {reminders.syncHours || 6} hours · {reminders.total || 0} active</p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-xl bg-rose-50 p-2"><b className="block text-lg">{reminders.overdue || 0}</b>Overdue</div>
            <div className="rounded-xl bg-amber-50 p-2"><b className="block text-lg">{reminders.dueSoon || 0}</b>Due soon</div>
            <div className="rounded-xl bg-indigo-50 p-2"><b className="block text-lg">{reminders.critical || 0}</b>Critical</div>
          </div>
          <button type="button" disabled={!!busy} onClick={() => run("reminders")} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#176447] px-3 py-2 text-xs font-black text-white disabled:opacity-60"><FaPlay /> {busy === "reminders" ? "Syncing…" : "Run reminder sync"}</button>
        </div>

        <div className={card}>
          <p className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[#176447]"><FaHistory /> Audit</p>
          <p className="mt-2 text-2xl font-black text-[#12345A]">{audit.last24h || 0}</p>
          <p className="mt-1 text-xs text-zinc-500">Changes recorded in the last 24 hours</p>
          <p className="mt-3 text-xs text-zinc-600">{audit.last ? `${audit.last.actor || "admin"} · ${audit.last.action} · ${audit.last.entityType || ""}` : "No admin action recorded yet."}</p>
          {audit.last?.at && <p className="mt-1 text-[11px] text-zinc-400">{when(audit.last.at)}</p>}
          <p className="mt-3 flex items-center gap-1 text-[11px] font-bold text-emerald-700"><FaCheckCircle /> Automatic for every state-changing admin/IMS request</p>
        </div>

        <div className={card}>
          <p className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[#176447]"><FaDatabase /> System</p>
          <p className="mt-2 flex items-center gap-2 text-lg font-black text-[#12345A]">{health?.database?.ok ? <><FaCheckCircle className="text-emerald-600" /> Database healthy</> : <><FaExclamationTriangle className="text-rose-600" /> Database issue</>}</p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-xl bg-[#EAF0F6] p-2"><b className="block text-lg">{pending.members || 0}</b>Members</div>
            <div className="rounded-xl bg-[#EAF0F6] p-2"><b className="block text-lg">{pending.volunteers || 0}</b>Volunteers</div>
            <div className="rounded-xl bg-[#EAF0F6] p-2"><b className="block text-lg">{pending.internships || 0}</b>Interns</div>
          </div>
          <p className="mt-3 text-[11px] text-zinc-400">Last checked {when(health?.generatedAt)}</p>
        </div>
      </div>
    </SectionCard>
  </div>;
}
