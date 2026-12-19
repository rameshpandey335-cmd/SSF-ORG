const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const { Op } = require('sequelize');
const RoleDocument = require('../models/RoleDocument');
const { canonicalSiteUrl } = require('../services/siteUrl');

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
        return res.status(201).json({ status: 'success', document: document.toJSON(), verificationUrl: `${frontendUrl}/verify/${documentNumber}` });
    } catch (error) {
        console.error('❌ Role document issuance error:', error);
        return res.status(500).json({ message: 'Unable to issue document.' });
    }
});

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
