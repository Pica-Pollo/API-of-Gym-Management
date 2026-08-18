const sequelize = require('../config/database');
const AppError = require('../utils/AppError');

const getHealth = async (req, res, next) => {
  try {
    await sequelize.authenticate();
    res.status(200).json({ success: true, data: { status: 'ok', database: 'connected', timestamp: new Date().toISOString() } });
  } catch (error) {
    next(new AppError('La base de datos no está disponible', 503));
  }
};

module.exports = { getHealth };
