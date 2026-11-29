// Uploaded files kept in the database itself.
//
// Render's free disk is wiped on every deploy, so a scan or a resume uploaded
// last month simply disappears. Small NGO documents fit comfortably in
// Postgres, and the database is already backed up, so the file lives exactly as
// long as the record that points at it.
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const FileBlob = sequelize.define('FileBlob', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  key: { type: DataTypes.STRING, unique: true, allowNull: false },
  folder: DataTypes.STRING,
  originalName: DataTypes.STRING,
  mimeType: DataTypes.STRING,
  size: DataTypes.INTEGER,
  private: { type: DataTypes.BOOLEAN, defaultValue: false },
  data: DataTypes.BLOB('long'),
}, { timestamps: true, updatedAt: false });

module.exports = { FileBlob };
