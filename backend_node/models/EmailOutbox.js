// Every mail the app tries to send lands here first. If the provider is not
// configured or the call fails, the row waits and is retried, so a submission
// received while email is down is not silently lost.
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EmailOutbox = sequelize.define('EmailOutbox', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  toAddress: DataTypes.TEXT,
  fromAddress: DataTypes.STRING,
  subject: DataTypes.STRING,
  text: DataTypes.TEXT,
  html: DataTypes.TEXT,
  replyTo: DataTypes.STRING,
  status: { type: DataTypes.STRING, defaultValue: 'pending' },
  attempts: { type: DataTypes.INTEGER, defaultValue: 0 },
  lastError: DataTypes.TEXT,
  sentAt: DataTypes.DATE,
}, { timestamps: true, updatedAt: true });

module.exports = { EmailOutbox };
