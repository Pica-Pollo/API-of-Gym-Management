const jwt = require('jsonwebtoken');
const { User } = require('../models');
const AppError = require('../utils/AppError');

const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Debes iniciar sesión para acceder a este recurso', 401));
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id);
    if (!user) return next(new AppError('El usuario del token ya no existe', 401));
    req.user = user;
    next();
  } catch (error) {
    return next(new AppError('Token inválido o expirado', 401));
  }
};

const checkRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError('No tienes permisos para realizar esta acción', 403));
  }
  next();
};

module.exports = { verifyToken, checkRole };
