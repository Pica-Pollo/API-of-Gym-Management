require('dotenv').config();

const fs = require('fs');
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');

const authRoutes = require('./src/routes/authRoutes');
const userRoutes = require('./src/routes/userRoutes');
const membershipRoutes = require('./src/routes/membershipRoutes');
const classRoutes = require('./src/routes/classRoutes');
const bookingRoutes = require('./src/routes/bookingRoutes');
const healthRoutes = require('./src/routes/healthRoutes');
const { requestContext } = require('./src/middlewares/customMiddleware');
const { authLimiter, apiLimiter } = require('./src/middlewares/rateLimiter');
const { notFound, errorHandler } = require('./src/middlewares/errorHandler');

const app = express();

// Asegurar que el directorio de logs exista antes de crear el stream
const logDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

// Crear el stream de logs normalmente
const accessLogStream = fs.createWriteStream(path.join(logDir, 'access.log'), { flags: 'a' });

// Orden recomendado: seguridad, CORS, logs, lectura del body y contexto de la petición.
app.use(helmet());
app.use(cors());
app.use(morgan('combined', { stream: accessLogStream }));
app.use(express.json());
app.use(requestContext);

app.use('/health', healthRoutes);
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', apiLimiter, userRoutes);
app.use('/api/memberships', apiLimiter, membershipRoutes);
app.use('/api/classes', apiLimiter, classRoutes);
app.use('/api/bookings', apiLimiter, bookingRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
