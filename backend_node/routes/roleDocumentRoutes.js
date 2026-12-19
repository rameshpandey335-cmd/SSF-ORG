const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const { Op } = require('sequelize');
const RoleDocument = require('../models/RoleDocument');
const { canonicalSiteUrl } = require('../services/siteUrl');
const { sendMail } = require('../services/mailer');

const getAdminToken = () => process.env.ADMIN_PORTAL_TOKEN || 'ssf-admin-portal-token';
const requireAdminAuth = (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (!token || token !== getAdminToken()) return res.status(401).json({ message: 'Unauthorized admin access' });
    next();
};

const roleCodes = {
    donor: 'DON', intern: 'INT', student: 'STU', volunteer_teacher: 'EDU', skill_volunteer: 'SKV', ambassador: 'AMB',
    state_head: 'SH', district_coordinator: 'DC', block_coordinator: 'BC', programme_head: 'PH', trainer: 'TRN', advisor: 'ADV'
};
const documentCodes = {
    identity_card: 'ID', certificate: 'CERT', joining_letter: 'JOIN', completion_certificate: 'CCERT',
    participation_certificate: 'PCERT', training_certificate: 'TCERT', appreciation_certificate: 'ACERT',
    outstanding_contribution_certificate: 'OCERT', partner_recognition: 'PREC'
};

const VALIDITY_YEARS = { identity_card: 1, joining_letter: 1 };
const addYears = (date, years) => {
    const next = new Date(date.getTime());
    next.setFullYear(next.getFullYear() + years);
    return next.toISOString().slice(0, 10);
};
const period = (date = new Date()) => `${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getFullYear()).slice(-2)}`;
const nextNumber = async (role, documentType) => {
    const count = await RoleDocument.count({ where: { role, documentType } });
    return String(count + 1).padStart(4, '0');
};

router.post('/admin/role-documents', requireAdminAuth, async (req, res) => {
    try {
        const { personId, fullName, email, role, documentType, issueDate, validUntil, metadata } = req.body || {};
        if (!personId || !fullName || !role || !documentType) return res.status(400).json({ message: 'personId, fullName, role and documentType are required.' });
        if (!roleCodes[role] || !documentCodes[documentType]) return res.status(400).json({ message: 'Unsupported role or document type.' });
        const now = issueDate ? new Date(issueDate) : new Date();
        if (Number.isNaN(now.getTime())) return res.status(400).json({ message: 'Invalid issueDate.' });
        const number = await nextNumber(role, documentType);
        const documentNumber = `SSF-${roleCodes[role]}-${documentCodes[documentType]}-${period(now)}-${number}`;
        const verificationCode = crypto.randomBytes(12).toString('hex');
        const defaultValidity = VALIDITY_YEARS[documentType] ? addYears(now, VALIDITY_YEARS[documentType]) : null;
        const document = await RoleDocument.create({ personId: String(personId), fullName: String(fullName).trim(), email: email ? String(email).trim().toLowerCase() : null, role, documentType, documentNumber, issueDate: now, validUntil: validUntil || defaultValidity, metadata: metadata || null, verificationCode, status: 'active' });
        const frontendUrl = canonicalSiteUrl(process.env.FRONTEND_URL);
        const emailSent = await emailDocument(document);
        return res.status(201).json({ status: 'success', document: document.toJSON(), verificationUrl: `${frontendUrl}/verify/${documentNumber}`, emailSent });
    } catch (error) {
        console.error('❌ Role document issuance error:', error);
        return res.status(500).json({ message: 'Unable to issue document.' });
    }
});

const DOC_LABEL = {
    identity_card: 'Role ID Card',
    joining_letter: 'Joining / Appointment Letter',
    appreciation_certificate: 'Certificate of Appreciation',
    training_certificate: 'Training Certificate',
    participation_certificate: 'Participation Certificate',
    completion_certificate: 'Completion Certificate',
    certificate: 'Certificate',
    outstanding_contribution_certificate: 'Outstanding Contribution Certificate',
    partner_recognition: 'Partner Recognition',
};

const emailDocument = async (document) => {
    if (!document.email) return false;
    const site = canonicalSiteUrl(process.env.FRONTEND_URL);
    const label = DOC_LABEL[document.documentType] || 'Official document';
    const designation = document.metadata?.designation || document.role.replace(/_/g, ' ');
    const verifyUrl = `${site}/verify/${document.documentNumber}`;
    const validity = document.validUntil
        ? `Valid till ${new Date(document.validUntil).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}.`
        : 'This document does not carry an expiry date.';
    const text = `Dear ${document.fullName}, your ${label} (${document.documentNumber}) has been issued by Swastik Srijan Foundation Samiti as ${designation}. ${validity} Verify it here: ${verifyUrl}`;
    const html = `<div style="font-family:sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #eee;border-radius:10px">
      <h2 style="color:#12345A;margin:0 0 8px">Your ${label} is ready</h2>
      <p>Dear <strong>${document.fullName}</strong>,</p>
      <p>Swastik Srijan Foundation Samiti has issued your <strong>${label}</strong> in the capacity of <strong>${designation}</strong>.</p>
      <div style="background:#FAF9F5;border:1px solid #E8E2D4;border-radius:10px;padding:18px;text-align:center;margin:18px 0">
        <p style="margin:0;color:#6B7B85;font-size:12px;letter-spacing:1px">DOCUMENT NUMBER</p>
        <p style="margin:6px 0 0;color:#12345A;font-size:20px;font-weight:bold;letter-spacing:1px">${document.documentNumber}</p>
        <p style="margin:10px 0 0;color:#6B7B85;font-size:12px">${validity}</p>
      </div>
      <p style="text-align:center;margin:22px 0">
        <a href="${verifyUrl}" style="background:#176447;color:#fff;padding:12px 24px;text-decoration:none;border-radius:6px;font-weight:bold;display:inline-block">Verify this document</a>
      </p>
      <p style="font-size:12px;color:#888">Anyone can confirm this document at ${verifyUrl}. Sign in to your SSF account to download the PDF copy.</p>
    </div>`;
    try {
        const result = await sendMail({ to: document.email, subject: `Your ${label} — ${document.documentNumber}`, text, html });
        return Boolean(result && result.ok);
    } catch (error) {
        console.error('⚠️ Role document email failed:', error.message);
        return false;
    }
};

const expireLapsed = async () => {
    const today = new Date().toISOString().slice(0, 10);
    await RoleDocument.update(
        { status: 'expired' },
        { where: { status: 'active', validUntil: { [Op.lt]: today } } }
    );
};

router.get('/admin/role-documents', requireAdminAuth, async (_req, res) => {
    try {
        await expireLapsed();
        const documents = await RoleDocument.findAll({ order: [['createdAt', 'DESC']] });
        const today = new Date(new Date().toISOString().slice(0, 10));
        return res.json(documents.map((document) => {
            const row = document.toJSON();
            row.daysLeft = row.validUntil
                ? Math.round((new Date(row.validUntil) - today) / 86400000)
                : null;
            return row;
        }));
    } catch (error) {
        console.error('❌ Role document list error:', error);
        return res.status(500).json({ message: 'Unable to load role documents.' });
    }
});

// Issuing one card at a time does not scale to a whole district team, so the
// desk accepts a list. Each row is numbered in turn; a bad row never blocks
// the rest of the list.
router.post('/admin/role-documents/bulk', requireAdminAuth, async (req, res) => {
    const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
    if (!rows.length) return res.status(400).json({ message: 'Send at least one row.' });
    if (rows.length > 200) return res.status(400).json({ message: 'Up to 200 rows per batch.' });
    const defaults = req.body || {};
    const created = [];
    const failed = [];
    for (const [index, row] of rows.entries()) {
        const fullName = String(row.fullName || row.name || '').trim();
        const role = String(row.role || defaults.role || '').trim();
        const documentType = String(row.documentType || defaults.documentType || '').trim();
        if (!fullName) { failed.push({ row: index + 1, name: '', message: 'Name is missing.' }); continue; }
        if (!roleCodes[role] || !documentCodes[documentType]) { failed.push({ row: index + 1, name: fullName, message: 'Unsupported role or document type.' }); continue; }
        try {
            const issuedOn = row.issueDate || defaults.issueDate || new Date().toISOString().slice(0, 10);
            const now = new Date(issuedOn);
            if (Number.isNaN(now.getTime())) { failed.push({ row: index + 1, name: fullName, message: 'Invalid issue date.' }); continue; }
            const number = await nextNumber(role, documentType);
            const documentNumber = `SSF-${roleCodes[role]}-${documentCodes[documentType]}-${period(now)}-${number}`;
            const years = Number(row.validityYears ?? defaults.validityYears) || 0;
            const validUntil = VALIDITY_YEARS[documentType]
                ? (years > 0 ? addYears(now, years) : addYears(now, VALIDITY_YEARS[documentType]))
                : null;
            const email = String(row.email || '').trim().toLowerCase() || null;
            const document = await RoleDocument.create({
                personId: email || `role:${fullName.toLowerCase().replace(/\s+/g, '-')}`,
                fullName,
                email,
                role,
                documentType,
                documentNumber,
                issueDate: issuedOn,
                validUntil,
                verificationCode: crypto.randomBytes(12).toString('hex'),
                metadata: {
                    designation: String(row.designation || defaults.designation || '').trim() || null,
                    location: String(row.location || defaults.location || '').trim() || null,
                    eventTitle: String(row.eventTitle || defaults.eventTitle || '').trim() || null,
                    eventDate: row.eventDate || defaults.eventDate || null,
                    citation: String(row.citation || defaults.citation || '').trim() || null,
                    validityYears: years || null,
                },
                status: 'active',
            });
            const emailSent = email ? await emailDocument(document) : false;
            created.push({ documentNumber, fullName, email, emailSent, validUntil });
        } catch (error) {
            failed.push({ row: index + 1, name: fullName, message: error.message });
        }
    }
    return res.status(created.length ? 201 : 400).json({ status: created.length ? 'success' : 'failed', created, failed });
});

// A designation, posting or event line can be corrected after issue without
// touching the document number, which is what the holder has already quoted.
router.patch('/admin/role-documents/:id', requireAdminAuth, async (req, res) => {
    try {
        const document = await RoleDocument.findByPk(req.params.id);
        if (!document) return res.status(404).json({ message: 'Document not found.' });
        const allowed = ['designation', 'location', 'eventTitle', 'eventDate', 'citation'];
        const next = { ...(document.metadata || {}) };
        for (const key of allowed) {
            if (req.body && req.body[key] !== undefined) next[key] = String(req.body[key] || '').trim() || null;
        }
        const patch = { metadata: next };
        if (req.body && req.body.fullName) patch.fullName = String(req.body.fullName).trim();
        if (req.body && req.body.email !== undefined) patch.email = String(req.body.email || '').trim().toLowerCase() || null;
        if (req.body && req.body.validUntil !== undefined) patch.validUntil = req.body.validUntil || null;
        await document.update(patch);
        return res.json({ status: 'success', document });
    } catch (error) {
        console.error('❌ Role document update error:', error);
        return res.status(500).json({ message: 'Unable to update the document.' });
    }
});

// A document issued to the wrong person must be removable, otherwise a typo
// sits in the register forever. The number generator counts rows, so removing
// the last document of a series leaves no gap.
router.delete('/admin/role-documents/:id', requireAdminAuth, async (req, res) => {
    try {
        const document = await RoleDocument.findByPk(req.params.id);
        if (!document) return res.status(404).json({ message: 'Document not found.' });
        await document.destroy();
        return res.json({ status: 'success' });
    } catch (error) {
        console.error('❌ Role document delete error:', error);
        return res.status(500).json({ message: 'Unable to delete the document.' });
    }
});

router.post('/admin/role-documents/run-reminders', requireAdminAuth, async (_req, res) => {
    try {
        const result = await require('../services/roleDocumentReminders').tick();
        return res.json({ status: 'success', ...result });
    } catch (error) {
        console.error('❌ Role reminder run error:', error);
        return res.status(500).json({ message: 'Unable to run the reminder job.' });
    }
});

router.post('/admin/role-documents/:id/email', requireAdminAuth, async (req, res) => {
    try {
        const document = await RoleDocument.findByPk(req.params.id);
        if (!document) return res.status(404).json({ message: 'Document not found.' });
        if (!document.email) return res.status(400).json({ message: 'This document has no email address to send to.' });
        const emailSent = await emailDocument(document);
        return res.json({ status: 'success', emailSent });
    } catch (error) {
        console.error('❌ Role document email error:', error);
        return res.status(500).json({ message: 'Unable to send the document email.' });
    }
});

// Renewal keeps the same number: the person's ID should not change every year.
router.post('/admin/role-documents/:id/renew', requireAdminAuth, async (req, res) => {
    try {
        const document = await RoleDocument.findByPk(req.params.id);
        if (!document) return res.status(404).json({ message: 'Document not found.' });
        const years = Number(req.body?.years) > 0 ? Number(req.body.years) : 1;
        const today = new Date().toISOString().slice(0, 10);
        const from = document.validUntil && document.validUntil > today ? document.validUntil : today;
        const validUntil = addYears(new Date(from), years);
        await document.update({ validUntil, status: 'active' });
        return res.json({ status: 'success', document: document.toJSON() });
    } catch (error) {
        console.error('❌ Role document renewal error:', error);
        return res.status(500).json({ message: 'Unable to renew document.' });
    }
});

router.patch('/admin/role-documents/:id/status', requireAdminAuth, async (req, res) => {
    try {
        const document = await RoleDocument.findByPk(req.params.id);
        if (!document) return res.status(404).json({ message: 'Document not found.' });
        const status = String(req.body?.status || '').trim().toLowerCase();
        if (!['active', 'revoked', 'expired'].includes(status)) return res.status(400).json({ message: 'Invalid document status.' });
        await document.update({ status });
        return res.json({ status: 'success', document: document.toJSON() });
    } catch (error) {
        console.error('❌ Role document status error:', error);
        return res.status(500).json({ message: 'Unable to update document status.' });
    }
});

router.get('/verify/:documentNumber', async (req, res, next) => {
    const documentNumber = String(req.params.documentNumber || '').trim();
    if (!documentNumber.startsWith('SSF-')) return next();
    try {
        const document = await RoleDocument.findOne({ where: { documentNumber } });
        if (!document) return next();
        const today = new Date().toISOString().slice(0, 10);
        const lapsed = document.validUntil && String(document.validUntil) < today;
        const verified = document.status === 'active' && !lapsed;
        return res.json({
            verified,
            status: lapsed && document.status === 'active' ? 'expired' : document.status,
            documentNumber: document.documentNumber,
            fullName: document.fullName,
            role: document.role,
            documentType: document.documentType,
            designation: document.metadata?.designation || null,
            issueDate: document.issueDate,
            validUntil: document.validUntil,
            ...(verified ? {} : { message: lapsed ? 'This document has expired.' : 'This document is not active.' }),
        });
    } catch (error) {
        console.error('❌ Role document verification error:', error);
        return res.status(500).json({ message: 'Unable to verify document.' });
    }
});

module.exports = router;
