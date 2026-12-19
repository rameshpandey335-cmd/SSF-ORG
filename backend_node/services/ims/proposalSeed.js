// Seed the funding proposals the Foundation has actually filed on the funder
// portal. Idempotent: matches on the permanent record id, then on the programme
// name, so a restart never duplicates a row and never overwrites an edit.
const { models } = require('../../models/ims');
const { Op } = require('sequelize');

const PORTAL = 'Soulace (CSR proposal portal)';

const PROPOSALS = [
  {
    recordId: 'PROP-000001',
    programName: 'Supporting Child Education in Rewa',
    funder: PORTAL,
    scheme: 'RFP 2025-26',
    budgetRequested: '100000000.00',
    proposalStatus: 'stage1_failed',
    formStatus: 'submitted',
    submittedOn: '2025-07-20',
    submittedTime: '23:31',
    nextAction: 'Stage-1 did not clear. Read the portal feedback and resubmit with the revised budget note.',
  },
  {
    recordId: 'PROP-000002',
    programName: 'Integrated Rural Development, Livelihood and Environmental Awareness Programme',
    funder: PORTAL,
    scheme: 'RFP 2026-27',
    budgetRequested: '70000000.00',
    proposalStatus: 'under_review',
    formStatus: 'submitted',
    submittedOn: '2026-12-19',
    submittedTime: '20:07',
    nextAction: 'Under review at the portal. Keep the supporting documents ready for the next stage.',
  },
];

async function seedProposals() {
  const out = { created: 0, existing: 0 };
  for (const row of PROPOSALS) {
    const found = await models.ImsProposal.findOne({
      where: { [Op.or]: [{ recordId: row.recordId }, { programName: row.programName }] },
    });
    if (found) { out.existing++; continue; }
    await models.ImsProposal.create({ ...row, status: 'active', createdByName: 'Proposal Seed' });
    out.created++;
  }
  return out;
}

module.exports = { seedProposals };
