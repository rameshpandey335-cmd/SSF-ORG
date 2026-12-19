// A role ID is issued for one year, and a lapsed card that nobody renewed looks
// the same as an active one in the field. This job expires what has lapsed and
// reminds the holder 30 days before the window closes.
const { Op } = require('sequelize');
const RoleDocument = require('../models/RoleDocument');
const { sendMail } = require('./mailer');
const { canonicalSiteUrl } = require('./siteUrl');

const DOC_LABEL = {
    identity_card: 'Role ID Card',
    joining_letter: 'Joining / Appointment Letter',
    training_certificate: 'Training Certificate',
    participation_certificate: 'Participation Certificate',
    completion_certificate: 'Completion Certificate',
    appreciation_certificate: 'Certificate of Appreciation',
    certificate: 'Certificate',
    outstanding_contribution_certificate: 'Outstanding Contribution Certificate',
    partner_recognition: 'Partner Recognition',
};

const dayString = (date) => new Date(date).toISOString().slice(0, 10);
const longDate = (date) => new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });

async function tick() {
    const today = dayString(new Date());
    const horizon = new Date();
    horizon.setDate(horizon.getDate() + 30);

    const [expired] = await RoleDocument.update(
        { status: 'expired' },
        { where: { status: 'active', validUntil: { [Op.lt]: today } } }
    );

    const due = await RoleDocument.findAll({
        where: {
            status: 'active',
            email: { [Op.ne]: null },
            validUntil: { [Op.between]: [today, dayString(horizon)] },
        },
    });

    let sent = 0;
    for (const document of due) {
        const already = document.metadata && document.metadata.reminderFor === document.validUntil;
        if (already) continue;
        const daysLeft = Math.max(0, Math.round((new Date(document.validUntil) - new Date(today)) / 86400000));
        const site = canonicalSiteUrl(process.env.FRONTEND_URL);
        const verifyUrl = `${site}/verify/${document.documentNumber}`;
        const label = DOC_LABEL[document.documentType] || 'official document';
        const subject = `Your ${label} expires on ${longDate(document.validUntil)}`;
        const text = `Dear ${document.fullName}, your ${label} (${document.documentNumber}) expires on ${longDate(document.validUntil)} — ${daysLeft} day(s) left. Please contact the Foundation office to renew it. Verify: ${verifyUrl}`;
        const html = `<div style="font-family:sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #eee;border-radius:10px">
          <h2 style="color:#12345A;margin:0 0 8px">Renewal reminder</h2>
          <p>Dear <strong>${document.fullName}</strong>,</p>
          <p>Your <strong>${label}</strong> issued by Swastik Srijan Foundation Samiti is due to expire on
          <strong>${longDate(document.validUntil)}</strong> — ${daysLeft} day(s) left.</p>
          <div style="background:#FFF8E8;border:1px solid #F0DDB0;border-radius:10px;padding:16px;margin:18px 0">
            <p style="margin:0;color:#7A5B12;font-size:12px;letter-spacing:1px">DOCUMENT NUMBER</p>
            <p style="margin:6px 0 0;color:#12345A;font-size:18px;font-weight:bold">${document.documentNumber}</p>
          </div>
          <p>Please contact the Foundation office to renew it. Renewal keeps the same document number, so nothing
          already printed or quoted needs to change.</p>
          <p style="text-align:center;margin:22px 0">
            <a href="${verifyUrl}" style="background:#176447;color:#fff;padding:12px 24px;text-decoration:none;border-radius:6px;font-weight:bold;display:inline-block">Check this document</a>
          </p>
        </div>`;
        try {
            const result = await sendMail({ to: document.email, subject, text, html });
            if (result && result.ok) {
                await document.update({
                    metadata: { ...(document.metadata || {}), reminderFor: document.validUntil, reminderSentAt: new Date().toISOString() },
                });
                sent += 1;
            }
        } catch (error) {
            console.error(`⚠️ Renewal reminder failed for ${document.documentNumber}: ${error.message}`);
        }
    }

    return { expired, due: due.length, sent };
}

module.exports = { tick };
