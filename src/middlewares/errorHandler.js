const { UniqueConstraintError, ValidationError, ForeignKeyConstraintError } = require('sequelize');
const AppError = require('../utils/AppError');

const notFound = (req, res, next) => {
  next(new AppError(`No se encontró la ruta ${req.method} ${req.originalUrl}`, 404));
};

const errorHandler = (err, req, res, next) => {
  let error = err;
  if (err instanceof UniqueConstraintError) {
    error = new AppError('Ya existe un registro con esos datos', 409);
  } else if (err instanceof ForeignKeyConstraintError) {
    error = new AppError('La referencia indicada no existe', 400);
  } else if (err instanceof ValidationError) {
    error = new AppError('Los datos no cumplen las reglas de la base de datos', 400, err.errors.map((item) => item.message));
  }

  const statusCode = error.statusCode || 500;
  const response = { success: false, message: error.message || 'Error interno del servidor' };
  if (error.details) response.errors = error.details;
  if (process.env.NODE_ENV !== 'test' && statusCode >= 500) console.error(err);
  res.status(statusCode).json(response);
};

module.exports = { errorHandler, notFound };
