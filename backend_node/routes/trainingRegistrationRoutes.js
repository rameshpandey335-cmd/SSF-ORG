// Financial-literacy training registration.
//   GET    /api/training/status                 public  — is the form open, and for which groups
//   POST   /api/training/register               public  — a person registers (only when open)
//   GET    /api/admin/training-registrations    admin   — the inbox, with group-wise counts
//   PATCH  /api/admin/training-registrations/:id admin  — move a lead along, add a note
const express = require('express');
const router = express.Router();
const TrainingRegistration = require('../models/TrainingRegistration');
const TRAINING = require('../config/training');

const getAdminToken = () => process.env.ADMIN_PORTAL_TOKEN || 'ssf-admin-portal-token';
const requireAdminAuth = (req, res, next) => {
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
  if (!token || token !== getAdminToken()) return res.status(401).json({ message: 'Unauthorized admin access' });
  next();
};

const STATUSES = ['new', 'contacted', 'confirmed', 'attended', 'declined'];
const clean = (value, max = 200) => String(value == null ? '' : value).trim().slice(0, max);
const digits = (value) => String(value || '').replace(/\D/g, '');
const isOpen = () => TRAINING.open === true;

router.get('/training/status', (_req, res) => {
  res.json({
    open: isOpen(),
    programme: TRAINING.programme,
    name: TRAINING.programmeName,
    nameEn: TRAINING.programmeNameEn,
    groups: TRAINING.groups,
    languages: TRAINING.languages,
  });
});

router.post('/training/register', async (req, res) => {
  try {
    if (!isOpen()) {
      return res.status(503).json({ code: 'TRAINING_CLOSED', message: 'Registration for this training has not opened yet.' });
    }
    const body = req.body || {};
    const fullName = clean(body.fullName, 120);
    const mobile = digits(body.mobile).slice(-10);
    const group = clean(body.participantGroup, 40);
    const email = clean(body.email, 160).toLowerCase();
    if (fullName.length < 3) return res.status(400).json({ message: 'Please enter your full name.' });
    if (mobile.length !== 10) return res.status(400).json({ message: 'Please enter a valid 10-digit mobile number.' });
    if (email && !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Please enter a valid email address.' });
    if (!TRAINING.groups.some((g) => g.id === group)) return res.status(400).json({ message: 'Please choose the group you belong to.' });
    if (body.consent !== true) return res.status(400).json({ message: 'Please allow us to contact you about this training.' });

    const existing = await TrainingRegistration.findOne({ where: { programme: TRAINING.programme, mobile } });
    if (existing) {
      return res.json({ status: 'already-registered', registration: { registrationNo: existing.registrationNo, fullName: existing.fullName, status: existing.status } });
    }

    const count = await TrainingRegistration.count({ where: { programme: TRAINING.programme } });
    const year = new Date().getFullYear();
    const registrationNo = `SSF-FL-${year}-${String(count + 1).padStart(4, '0')}`;
    const registration = await TrainingRegistration.create({
      registrationNo,
      programme: TRAINING.programme,
      fullName,
      mobile,
      email: email || null,
      city: clean(body.city, 80) || null,
      state: clean(body.state, 80) || null,
      participantGroup: group,
      language: clean(body.language, 40) || null,
      organisation: clean(body.organisation, 160) || null,
      message: clean(body.message, 2000) || null,
      source: clean(body.source, 120) || null,
      consent: true,
      status: 'new',
    });
    res.status(201).json({ status: 'success', registration });
  } catch (error) {
    console.error('Training registration error:', error);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

router.get('/admin/training-registrations', requireAdminAuth, async (_req, res) => {
  try {
    const records = await TrainingRegistration.findAll({ order: [['createdAt', 'DESC']] });
    const byGroup = {};
    const byStatus = {};
    const byCity = {};
    for (const group of TRAINING.groups) byGroup[group.id] = 0;
    for (const record of records) {
      byGroup[record.participantGroup] = (byGroup[record.participantGroup] || 0) + 1;
      byStatus[record.status] = (byStatus[record.status] || 0) + 1;
      if (record.city) byCity[record.city] = (byCity[record.city] || 0) + 1;
    }
    res.json({ open: isOpen(), total: records.length, byGroup, byStatus, byCity, groups: TRAINING.groups, records });
  } catch (error) {
    console.error('Training inbox error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.patch('/admin/training-registrations/:id', requireAdminAuth, async (req, res) => {
  try {
    const record = await TrainingRegistration.findByPk(req.params.id);
    if (!record) return res.status(404).json({ message: 'Registration not found.' });
    const patch = {};
    if (req.body && req.body.status !== undefined) {
      if (!STATUSES.includes(req.body.status)) return res.status(400).json({ message: 'Unknown status.' });
      patch.status = req.body.status;
    }
    if (req.body && req.body.note !== undefined) patch.note = clean(req.body.note, 2000) || null;
    await record.update(patch);
    res.json({ status: 'success', registration: record });
  } catch (error) {
    console.error('Training update error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
module.exports.STATUSES = STATUSES;
