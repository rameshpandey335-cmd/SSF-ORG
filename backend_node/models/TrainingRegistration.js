const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// One row per person who asks for the financial-literacy training.
// Status is a plain string so the table can be created on any Postgres
// without a migration step for a new enum value.
const TrainingRegistration = sequelize.define('TrainingRegistration', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  registrationNo: { type: DataTypes.STRING, unique: true, allowNull: true },
  programme: { type: DataTypes.STRING, allowNull: false, defaultValue: 'financial-literacy' },
  fullName: { type: DataTypes.STRING, allowNull: false },
  mobile: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: true },
  city: { type: DataTypes.STRING, allowNull: true },
  state: { type: DataTypes.STRING, allowNull: true },
  participantGroup: { type: DataTypes.STRING, allowNull: false },
  language: { type: DataTypes.STRING, allowNull: true },
  organisation: { type: DataTypes.STRING, allowNull: true },
  message: { type: DataTypes.TEXT, allowNull: true },
  source: { type: DataTypes.STRING, allowNull: true },
  consent: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'new' },
  note: { type: DataTypes.TEXT, allowNull: true },
}, { timestamps: true });

module.exports = TrainingRegistration;
