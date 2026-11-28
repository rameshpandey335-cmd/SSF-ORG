// SSF-POL-001 §29 — Governance Calendar.
// Every deadline here is derived from a record that already exists; nothing is
// stored, so the calendar can never claim a filing or a meeting that is not in
// the registers.
const { Op } = require('sequelize');
const { models } = require('../../models/ims');

const DAY = 86400000;
const iso = (d) => (d ? new Date(d).toISOString().slice(0, 10) : null);
const addYear = (d) => { const x = new Date(d); x.setFullYear(x.getFullYear() + 1); return iso(x); };
const daysLeft = (due) => (due ? Math.ceil((new Date(due) - new Date(iso(new Date()))) / DAY) : null);
const state = (due) => {
  const d = daysLeft(due);
  if (d === null) return 'no-date';
  if (d < 0) return 'overdue';
  if (d <= 30) return 'due-soon';
  return 'scheduled';
};

const MC_TYPES = ['Managing Committee', 'Managing Committee Meeting', 'Committee Meeting', 'MC'];

// Archived records are history, not live obligations — every query below must
// skip them or a cancelled meeting would look like a completed requirement.
const live = { status: { [Op.ne]: 'archived' } };

async function governanceCalendar() {
  const today = iso(new Date());
  const monthStart = today.slice(0, 7) + '-01';
  const monthEnd = iso(new Date(`${today.slice(0, 7)}-01T00:00:00Z`).setUTCMonth(new Date(`${today.slice(0, 7)}-01T00:00:00Z`).getUTCMonth() + 1) - DAY);
  const items = [];

  // 1. Annual General Body Meeting (§5)
  const agm = await models.ImsMeeting.findOne({
    where: { ...live, meetingType: { [Op.iLike]: '%agm%' }, meetingDate: { [Op.ne]: null } },
    order: [['meetingDate', 'DESC']],
  });
  const agmDue = agm ? addYear(agm.meetingDate) : null;
  items.push({
    key: 'agm', title: 'Annual General Body Meeting', titleHi: 'वार्षिक साधारण सभा',
    dueDate: agmDue, status: agm ? state(agmDue) : 'no-date',
    detail: agm
      ? `Last AGM ${agm.meetingDate} (${agm.recordId}); next due within one year.`
      : 'No AGM with a recorded date yet — the annual meeting is pending (§5).',
    path: '/ims/meetings', rule: 'Policy §5',
  });

  // 2. Monthly Managing Committee meeting (§8)
  const mcThisMonth = await models.ImsMeeting.count({
    where: { ...live, meetingType: { [Op.in]: MC_TYPES }, meetingDate: { [Op.gte]: monthStart } },
  });
  items.push({
    key: 'mc-monthly', title: 'Managing Committee meeting (this month)', titleHi: 'प्रबंधकारिणी बैठक (इस माह)',
    dueDate: monthEnd, status: mcThisMonth ? 'done' : state(monthEnd),
    detail: mcThisMonth ? `${mcThisMonth} committee meeting(s) recorded this month.` : 'No committee meeting recorded this month — the Rules require one every month.',
    path: '/ims/meetings', rule: 'Policy §8',
  });

  // 3. Committee term end + 6-month extension limit (§4)
  const term = await models.ImsCommitteeMember.findOne({ where: { ...live, toDate: { [Op.ne]: null } }, order: [['toDate', 'DESC']] })
    || await models.ImsCommitteeMember.findOne({ where: { ...live, fromDate: { [Op.ne]: null } }, order: [['fromDate', 'DESC']] });
  // A committee has a three-year term by rule, so the end date is derivable
  // even when the register has not recorded one yet.
  const termEnd = term ? (term.toDate ? iso(term.toDate) : addYear(addYear(addYear(term.fromDate)))) : null;
  items.push({
    key: 'committee-term', title: 'Managing Committee term ends', titleHi: 'प्रबंधकारिणी कार्यकाल समाप्ति',
    dueDate: termEnd, status: termEnd ? state(termEnd) : 'no-date',
    detail: term
      ? `Term end ${termEnd}${term.toDate ? '' : ' (derived: start + 3 years)'}; extension allowed only up to 6 months with General Body approval.`
      : 'No dated committee term on record.',
    path: '/ims/managing-committee', rule: 'Policy §4',
  });

  // 4. Policy review (§30)
  const policy = await models.ImsPolicy.findOne({ where: { ...live, effectiveDate: { [Op.ne]: null } }, order: [['effectiveDate', 'DESC']] });
  const reviewDue = policy ? addYear(policy.effectiveDate) : null;
  items.push({
    key: 'policy-review', title: 'Policy review (annual)', titleHi: 'नीति वार्षिक समीक्षा',
    dueDate: reviewDue, status: policy ? state(reviewDue) : 'no-date',
    detail: policy ? `Latest policy effective ${iso(policy.effectiveDate)} — review due annually.` : 'No policy with an effective date.',
    path: '/ims/r/policies', rule: 'Policy §30',
  });

  // 5. Registrar filings and statutory deadlines (§21)
  const filings = await models.ImsCompliance.findAll({
    where: { ...live, dueDate: { [Op.ne]: null }, complianceStatus: { [Op.notIn]: ['filed', 'completed', 'closed'] } },
    order: [['dueDate', 'ASC']], limit: 25,
  });
  filings.forEach((c) => items.push({
    key: `compliance-${c.recordId}`, title: c.obligation || 'Statutory compliance', titleHi: c.obligation || 'वैधानिक अनुपालन',
    dueDate: iso(c.dueDate), status: state(iso(c.dueDate)),
    detail: c.legalSource || (c.data && c.data.source) || '',
    path: '/ims/r/compliance',
    rule: (c.data && c.data.ruleRef) || c.legalSource || 'Policy §21',
  }));

  // 6. Open actions with a due date (§20)
  const actions = await models.ImsAction.findAll({
    where: { ...live, dueDate: { [Op.ne]: null }, actionStatus: { [Op.notIn]: ['completed', 'cancelled'] } },
    order: [['dueDate', 'ASC']], limit: 25,
  });
  actions.forEach((a) => items.push({
    key: `action-${a.recordId}`, title: a.title || 'Action item', titleHi: a.title || 'कार्य', dueDate: iso(a.dueDate),
    status: state(iso(a.dueDate)), detail: a.actionStatus || '', path: '/ims/r/actions', rule: 'Policy §20',
  }));

  // 7. Resolutions still without a decision (§19)
  const pendingRes = await models.ImsResolution.count({
    where: { ...live, [Op.or]: [{ votingResult: null }, { votingResult: 'deferred' }] },
  });
  items.push({
    key: 'pending-resolutions', title: 'Resolutions without a final decision', titleHi: 'अनिर्णीत संकल्प',
    dueDate: null, status: pendingRes ? 'attention' : 'done',
    detail: `${pendingRes} resolution(s) have no passed/rejected decision recorded.`, path: '/ims/r/resolutions', rule: 'Policy §19',
  });

  // 8. Members with no membership fee receipt (§12/§15 of Rules 5–9)
  const activeMembers = await models.ImsMembership.count({ where: { status: { [Op.ne]: 'archived' } } });
  const payingRows = await models.ImsMembershipContribution.findAll({ where: live, attributes: ['memberId'] });
  const paid = new Set(payingRows.map((r) => r.memberId).filter(Boolean)).size;
  items.push({
    key: 'fee-pending', title: 'Members without a fee receipt', titleHi: 'शुल्क रसीद रहित सदस्य',
    dueDate: null, status: activeMembers - paid > 0 ? 'attention' : 'done',
    detail: `${activeMembers - paid} of ${activeMembers} active member(s) have no membership fee receipt in the register.`,
    path: '/ims/membership-contributions', rule: 'Rules 5–9',
  });

  const rank = { overdue: 0, 'due-soon': 1, attention: 2, 'no-date': 3, scheduled: 4, done: 5 };
  items.sort((a, b) => (rank[a.status] ?? 9) - (rank[b.status] ?? 9) || String(a.dueDate || '').localeCompare(String(b.dueDate || '')));

  return {
    asOf: today,
    counts: items.reduce((acc, i) => ({ ...acc, [i.status]: (acc[i.status] || 0) + 1 }), {}),
    items,
  };
}

module.exports = { governanceCalendar };
