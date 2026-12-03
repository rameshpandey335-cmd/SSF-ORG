// Admin control-plane health: what is automatic, what is waiting, and a safe
// manual trigger for the two background loops (email retry and reminders).
const express = require('express');
const { Op } = require('sequelize');
const router = express.Router();
const sequelize = require('../config/database');
const Member = require('../models/Member');
const Volunteer = require('../models/Volunteer');
const InternshipApplication = require('../models/InternshipApplication');
const AuditLog = require('../models/AuditLog');
const { EmailOutbox } = require('../models/EmailOutbox');
const { getAdminToken } = require('../services/userAuth');
const { emailConfigured, flushOutbox } = require('../services/mailer');
const notifications = require('../services/ims/notifications');

const requireAdminAuth = (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (!token || token !== getAdminToken()) return res.status(401).json({ message: 'Unauthorized admin access' });
    next();
};

const safe = async (fn, fallback) => {
    try { return await fn(); } catch (error) { console.warn('Automation health skipped:', error.message); return fallback; }
};

const REAL_TYPES = ['general', 'life', 'patron', 'advisory'];

router.get('/admin/system-health', requireAdminAuth, async (_req, res) => {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [pendingEmail, failedEmail, sentEmail, lastFailed, audit24, lastAudit, notificationStats, sourceSummary, dbOk, pendingMembers, pendingVolunteers, pendingInternships] = await Promise.all([
        safe(() => EmailOutbox.count({ where: { status: 'pending' } }), 0),
        safe(() => EmailOutbox.count({ where: { status: 'failed' } }), 0),
        safe(() => EmailOutbox.count({ where: { status: 'sent' } }), 0),
        safe(() => EmailOutbox.findOne({ where: { status: 'failed' }, order: [['updatedAt', 'DESC']] }), null),
        safe(() => AuditLog.count({ where: { createdAt: { [Op.gte]: since } } }), 0),
        safe(() => AuditLog.findOne({ order: [['createdAt', 'DESC']] }), null),
        safe(() => notifications.statsSummary(), { total: 0, unread: 0, overdue: 0, dueSoon: 0, critical: 0 }),
        safe(() => notifications.sourceSummary(), { sources: [] }),
        safe(async () => { await sequelize.authenticate(); return true; }, false),
        safe(() => Member.count({ where: { memberType: { [Op.in]: REAL_TYPES }, status: { [Op.in]: ['pending', 'changes_requested'] } } }), 0),
        safe(() => Volunteer.count({ where: { status: { [Op.in]: ['pending', 'changes_requested'] } } }), 0),
        safe(() => InternshipApplication.count({ where: { status: { [Op.in]: ['pending', 'reviewed'] } } }), 0),
    ]);

    const provider = process.env.BREVO_API_KEY ? 'Brevo' : (emailConfigured() ? 'Gmail SMTP' : 'Not configured');
    return res.json({
        email: {
            configured: emailConfigured(),
            provider,
            pending: pendingEmail,
            failed: failedEmail,
            sent: sentEmail,
            retryMinutes: Number(process.env.EMAIL_RETRY_MINUTES || 10),
            lastFailed: lastFailed ? { subject: lastFailed.subject, to: lastFailed.toAddress, error: lastFailed.lastError, attempts: lastFailed.attempts, at: lastFailed.updatedAt } : null,
        },
        reminders: {
            ...notificationStats,
            syncHours: Number(process.env.NOTIFICATION_SYNC_HOURS || 6),
            sources: sourceSummary?.sources || [],
        },
        audit: {
            last24h: audit24,
            last: lastAudit ? { actor: lastAudit.actor, action: lastAudit.action, entityType: lastAudit.entityType, summary: lastAudit.summary, at: lastAudit.createdAt } : null,
        },
        pending: { members: pendingMembers, volunteers: pendingVolunteers, internships: pendingInternships },
        database: { ok: dbOk },
        generatedAt: new Date().toISOString(),
    });
});

router.post('/admin/email-retry', requireAdminAuth, async (_req, res) => {
    try {
        const result = await flushOutbox({ limit: 50 });
        return res.json({ status: 'success', ...result });
    } catch (error) {
        console.error('Admin email retry failed:', error);
        return res.status(500).json({ message: 'Email retry failed.' });
    }
});

router.post('/admin/reminders-sync', requireAdminAuth, async (_req, res) => {
    try {
        const synced = await notifications.syncNotifications();
        const delivered = await notifications.deliverNotifications();
        return res.json({
            status: 'success',
            created: synced?.totalCreated || 0,
            sent: delivered?.sent || 0,
            failed: delivered?.failed || 0,
            configured: Boolean(delivered?.configured),
        });
    } catch (error) {
        console.error('Admin reminder sync failed:', error);
        return res.status(500).json({ message: 'Reminder sync failed.' });
    }
});

module.exports = router;
