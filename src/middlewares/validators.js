const { body, param, validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new AppError('La solicitud contiene datos inválidos', 400, errors.array()));
  }
  next();
};

const idParam = [
  param('id').isInt({ min: 1 }).withMessage('El id debe ser un entero positivo'),
  validateRequest,
];

const registerValidator = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  body('email').isEmail().withMessage('Debe proporcionar un correo válido').normalizeEmail(),
  body('password').isLength({ min: 8, max: 72 }).withMessage('La contraseña debe tener entre 8 y 72 caracteres'),
  body('role').not().exists().withMessage('El rol se asigna automáticamente como member'),
  validateRequest,
];

const loginValidator = [
  body('email').isEmail().withMessage('Debe proporcionar un correo válido').normalizeEmail(),
  body('password').notEmpty().withMessage('La contraseña es obligatoria'),
  validateRequest,
];

const userUpdateValidator = [
  body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  body('email').optional().isEmail().withMessage('Debe proporcionar un correo válido').normalizeEmail(),
  body('password').optional().isLength({ min: 8, max: 72 }).withMessage('La contraseña debe tener entre 8 y 72 caracteres'),
  body('role').optional().isIn(['member', 'admin']).withMessage('El rol debe ser member o admin'),
  validateRequest,
];

const membershipValidator = [
  body('type').isIn(['basic', 'premium', 'vip']).withMessage('El tipo debe ser basic, premium o vip'),
  body('startDate').isISO8601({ strict: true }).withMessage('startDate debe ser una fecha válida YYYY-MM-DD'),
  body('endDate').isISO8601({ strict: true }).withMessage('endDate debe ser una fecha válida YYYY-MM-DD'),
  body('status').optional().isIn(['active', 'expired', 'cancelled']).withMessage('Estado de membresía inválido'),
  body('userId').isInt({ min: 1 }).withMessage('userId debe ser un entero positivo'),
  validateRequest,
];

const membershipUpdateValidator = [
  body('type').optional().isIn(['basic', 'premium', 'vip']).withMessage('El tipo debe ser basic, premium o vip'),
  body('startDate').optional().isISO8601({ strict: true }).withMessage('startDate debe ser una fecha válida YYYY-MM-DD'),
  body('endDate').optional().isISO8601({ strict: true }).withMessage('endDate debe ser una fecha válida YYYY-MM-DD'),
  body('status').optional().isIn(['active', 'expired', 'cancelled']).withMessage('Estado de membresía inválido'),
  body('userId').optional().isInt({ min: 1 }).withMessage('userId debe ser un entero positivo'),
  validateRequest,
];

const classValidator = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('El nombre debe tener entre 2 y 120 caracteres'),
  body('description').optional().isString().withMessage('La descripción debe ser texto'),
  body('instructor').trim().isLength({ min: 2, max: 120 }).withMessage('El instructor debe tener entre 2 y 120 caracteres'),
  body('startAt').isISO8601().withMessage('startAt debe ser una fecha y hora ISO 8601'),
  body('endAt').isISO8601().withMessage('endAt debe ser una fecha y hora ISO 8601'),
  body('capacity').isInt({ min: 1, max: 10000 }).withMessage('capacity debe ser un entero entre 1 y 10000'),
  body('status').optional().isIn(['scheduled', 'cancelled', 'completed']).withMessage('Estado de clase inválido'),
  validateRequest,
];

const classUpdateValidator = [
  body('name').optional().trim().isLength({ min: 2, max: 120 }).withMessage('El nombre debe tener entre 2 y 120 caracteres'),
  body('description').optional().isString().withMessage('La descripción debe ser texto'),
  body('instructor').optional().trim().isLength({ min: 2, max: 120 }).withMessage('El instructor debe tener entre 2 y 120 caracteres'),
  body('startAt').optional().isISO8601().withMessage('startAt debe ser una fecha y hora ISO 8601'),
  body('endAt').optional().isISO8601().withMessage('endAt debe ser una fecha y hora ISO 8601'),
  body('capacity').optional().isInt({ min: 1, max: 10000 }).withMessage('capacity debe ser un entero entre 1 y 10000'),
  body('status').optional().isIn(['scheduled', 'cancelled', 'completed']).withMessage('Estado de clase inválido'),
  validateRequest,
];

const bookingValidator = [
  body('classId').isInt({ min: 1 }).withMessage('classId debe ser un entero positivo'),
  validateRequest,
];

const bookingUpdateValidator = [
  body('status').isIn(['confirmed', 'cancelled']).withMessage('El estado debe ser confirmed o cancelled'),
  validateRequest,
];

module.exports = {
  validateRequest,
  idParam,
  registerValidator,
  loginValidator,
  userUpdateValidator,
  membershipValidator,
  membershipUpdateValidator,
  classValidator,
  classUpdateValidator,
  bookingValidator,
  bookingUpdateValidator,
};
