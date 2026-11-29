import { useMemo } from 'react';
import * as Icons from 'lucide-react';
import ImsLayout from '../ImsLayout';
import { Card, Badge, SectionHero, Empty, Spinner } from '../ui';
import { useLang } from '../LangContext';
import { useResourceRecords } from '../record';

// The General Body is every member of the society, so this page is a view over
// the member register, the meeting register and the resolution register — it
// stores nothing of its own.
const GB_TYPES = ['General Body', 'AGM', 'Special General Body', 'Special General Meeting'];

export default function ImsGeneralBody() {
  const { lang } = useLang();
  const hi = lang === 'hi';
  const { rows: members, loading: mLoading } = useResourceRecords('members');
  const { rows: persons } = useResourceRecords('persons');
  const { rows: meetings } = useResourceRecords('meetings');
  const { rows: attendees } = useResourceRecords('attendees');
  const { rows: resolutions } = useResourceRecords('resolutions');

  // General Body = the member register, joined to the person for name and contact.
  const activeMembers = useMemo(() => (members || [])
    .filter((m) => (m.status || 'active') !== 'archived')
    .map((m) => {
      const person = (persons || []).find((p) => p.id === m.personId);
      return {
        ...m,
        name: person?.fullName || m.memberNo || m.recordId,
        mobile: person?.mobile || person?.altMobile,
        feePaid: Boolean(m.receiptNumber || (Number(m.feeAmount) > 0)),
      };
    }), [members, persons]);
  const gbMeetings = useMemo(() => (meetings || [])
    .filter((m) => (m.status || 'active') !== 'archived' && GB_TYPES.includes(m.meetingType))
    .sort((a, b) => String(b.meetingDate || '').localeCompare(String(a.meetingDate || ''))), [meetings]);

  const presentByMeeting = useMemo(() => {
    const map = {};
    (attendees || []).forEach((a) => {
      const key = a.meetingId;
      map[key] = map[key] || { total: 0, present: 0 };
      map[key].total += 1;
      const v = String(a.attendance || a.status || '').toLowerCase();
      if (v.includes('present') || v === 'p' || v === 'attended') map[key].present += 1;
    });
    return map;
  }, [attendees]);

  const quorumNeeded = Math.ceil((activeMembers.length * 3) / 5);
  // quorumRequired is stored as a fraction ("3/5"), a number, or blank.
  const neededFor = (q) => {
    const frac = String(q || '').match(/^(\d+)\s*\/\s*(\d+)$/);
    if (frac) return Math.ceil((activeMembers.length * Number(frac[1])) / Number(frac[2]));
    const n = Number(q);
    return Number.isFinite(n) && n > 0 ? n : quorumNeeded;
  };
  const lastAgm = gbMeetings.find((m) => /agm/i.test(m.meetingType || ''));
  const gbResolutions = useMemo(() => {
    const ids = new Set(gbMeetings.map((m) => m.id));
    return (resolutions || []).filter((r) => ids.has(r.meetingId));
  }, [gbMeetings, resolutions]);

  const kpis = [
    { en: 'General Body members', hi: 'आम सभा सदस्य', value: activeMembers.length, icon: 'Users' },
    { en: 'Quorum required (3/5)', hi: 'आवश्यक कोरम (3/5)', value: quorumNeeded, icon: 'UsersRound' },
    { en: 'General Body meetings', hi: 'आम सभा बैठकें', value: gbMeetings.length, icon: 'CalendarClock' },
    { en: 'Last AGM', hi: 'अंतिम वार्षिक सभा', value: lastAgm?.meetingDate || '—', icon: 'Gavel' },
    { en: 'GB resolutions', hi: 'आम सभा संकल्प', value: gbResolutions.length, icon: 'FileCheck' },
  ];

  return (
    <ImsLayout active="general_body">
      <SectionHero
        icon="Users"
        eyebrow={hi ? 'नियम 5 · 10 · 11 · 13' : 'Rule 5 · 10 · 11 · 13'}
        title="General Body"
        hi="आम सभा"
      >
        <p className="max-w-3xl text-sm text-white/80">
          {hi
            ? 'आम सभा = संस्था के सभी सदस्य। कोरम 3/5, सूचना 15 दिन पहले, वार्षिक सभा प्रति वर्ष अनिवार्य।'
            : 'The General Body is every member of the society. Quorum 3/5, notice 15 days, annual meeting every year.'}
        </p>
      </SectionHero>

      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {kpis.map((k) => {
          const Icon = Icons[k.icon] || Icons.Circle;
          return (
            <Card key={k.en} className="p-4">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-slate-400">
                <Icon size={14} /> {hi ? k.hi : k.en}
              </div>
              <div className="mt-1 text-2xl font-black text-[#12345A]">{k.value}</div>
            </Card>
          );
        })}
      </div>

      <Card className="mb-4 p-4">
        <h2 className="mb-3 text-sm font-black uppercase tracking-wide text-slate-600">
          {hi ? 'आम सभा की बैठकें' : 'General Body meetings'}
        </h2>
        {!gbMeetings.length ? <Empty label={hi ? 'कोई आम सभा दर्ज नहीं' : 'No General Body meeting recorded'} /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="text-[11px] uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="py-2">{hi ? 'बैठक' : 'Meeting'}</th>
                  <th className="py-2">{hi ? 'प्रकार' : 'Type'}</th>
                  <th className="py-2">{hi ? 'दिनांक' : 'Date'}</th>
                  <th className="py-2">{hi ? 'कोरम' : 'Quorum'}</th>
                  <th className="py-2">{hi ? 'उपस्थित' : 'Present'}</th>
                  <th className="py-2">{hi ? 'स्थिति' : 'Status'}</th>
                </tr>
              </thead>
              <tbody>
                {gbMeetings.map((m) => {
                  const att = presentByMeeting[m.id] || { total: 0, present: 0 };
                  const needed = neededFor(m.quorumRequired);
                  const ok = att.present >= needed && att.present > 0;
                  return (
                    <tr key={m.id} className="border-t border-slate-100">
                      <td className="py-2 font-semibold text-[#12345A]">{m.recordId || m.id}</td>
                      <td className="py-2">{m.meetingType || '—'}</td>
                      <td className="py-2">{m.meetingDate || '—'}</td>
                      <td className="py-2">{m.quorumRequired ? `${m.quorumRequired} (${needed})` : needed}</td>
                      <td className="py-2">{att.present || 0}</td>
                      <td className="py-2">
                        {att.present === 0
                          ? <Badge status="pending" label={hi ? 'उपस्थिति दर्ज नहीं' : 'Attendance not marked'} />
                          : ok ? <Badge status="approved" label={hi ? 'कोरम पूरा' : 'Quorum met'} />
                            : <Badge status="overdue" label={hi ? 'कोरम नहीं' : 'No quorum'} />}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card className="p-4">
        <h2 className="mb-3 text-sm font-black uppercase tracking-wide text-slate-600">
          {hi ? 'आम सभा के सदस्य (सभी सक्रिय सदस्य)' : 'General Body members (every active member)'}
        </h2>
        {mLoading && <Spinner />}
        {!mLoading && !activeMembers.length && <Empty label={hi ? 'कोई सदस्य नहीं' : 'No member recorded'} />}
        {!mLoading && activeMembers.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="text-[11px] uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="py-2">{hi ? 'सदस्य' : 'Member'}</th>
                  <th className="py-2">{hi ? 'श्रेणी' : 'Category'}</th>
                  <th className="py-2">{hi ? 'मोबाइल' : 'Mobile'}</th>
                  <th className="py-2">{hi ? 'शुल्क रसीद' : 'Fee receipt'}</th>
                </tr>
              </thead>
              <tbody>
                {activeMembers.map((m) => (
                  <tr key={m.id} className="border-t border-slate-100">
                    <td className="py-2 font-semibold text-[#12345A]">{m.name}</td>
                    <td className="py-2">{m.category || '—'}</td>
                    <td className="py-2">{m.mobile || m.phone || '—'}</td>
                    <td className="py-2">{m.feePaid
                      ? <Badge status="approved" label={hi ? 'प्राप्त' : 'Received'} />
                      : <Badge status="pending" label={hi ? 'नहीं' : 'Pending'} />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card className="mt-4 p-4">
        <h2 className="mb-2 text-sm font-black uppercase tracking-wide text-slate-600">
          {hi ? 'सदस्यता से आम सभा तक — नियम' : 'From membership to General Body — the rule'}
        </h2>
        <ol className="grid gap-2 text-[13px] leading-6 text-slate-600 md:grid-cols-4">
          <li className="rounded-lg bg-slate-50 p-3">
            <b>1.</b> {hi ? 'व्यक्ति आवेदन करता है; प्रवेश प्रबंधकारिणी समिति के प्रस्ताव से होता है (नियम 9)।' : 'A person applies; admission is by a Managing Committee decision (Rule 9).'}
          </li>
          <li className="rounded-lg bg-slate-50 p-3">
            <b>2.</b> {hi ? 'सदस्यता शुल्क की रसीद कटने पर ही सदस्य पंजिका में प्रविष्टि होती है (नियम 11)।' : 'The member register is updated only after the membership fee receipt is issued (Rule 11).'}
          </li>
          <li className="rounded-lg bg-slate-50 p-3">
            <b>3.</b> {hi ? 'आम सभा में कोई अलग सदस्यता नहीं — जो भी शुल्क सहित सदस्य है, वह आम सभा का सदस्य है।' : 'There is no separate General Body membership — every fee-paid member is a General Body member.'}
          </li>
          <li className="rounded-lg bg-slate-50 p-3">
            <b>4.</b> {hi ? 'किसको रखना है यह समिति तय करती है; आम सभा उसे हटा भी सकती है (नियम 9)।' : 'The Committee decides who is admitted; the General Body can remove a member (Rule 9).'}
          </li>
        </ol>
      </Card>
    </ImsLayout>
  );
}
