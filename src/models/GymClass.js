const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const GymClass = sequelize.define('GymClass', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING(120), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  instructor: { type: DataTypes.STRING(120), allowNull: false },
  startAt: { type: DataTypes.DATE, allowNull: false },
  endAt: { type: DataTypes.DATE, allowNull: false },
  capacity: { type: DataTypes.INTEGER, allowNull: false },
  status: {
    type: DataTypes.ENUM('scheduled', 'cancelled', 'completed'),
    allowNull: false,
    defaultValue: 'scheduled',
  },
}, { tableName: 'classes' });

module.exports = GymClass;
