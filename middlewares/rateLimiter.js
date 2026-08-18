const rateLimit = require('express-rate-limit');

const createLimiter = (max, message) => rateLimit({
  windowMs: 15 * 60 * 1000,
  max,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message },
});

const authLimiter = createLimiter(30, 'Demasiados intentos de autenticación; inténtalo de nuevo más tarde');
const apiLimiter = createLimiter(120, 'Demasiadas solicitudes; inténtalo de nuevo más tarde');

module.exports = { authLimiter, apiLimiter };
