require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const membershipRoutes = require('./routes/membershipRoutes');
const classRoutes = require('./routes/classRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const healthRoutes = require('./routes/healthRoutes');
const { requestContext } = require('./middlewares/customMiddleware');
const { authLimiter, apiLimiter } = require('./middlewares/rateLimiter');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

const app = express();

// Orden recomendado: seguridad, CORS, logs, lectura del body y contexto de la petición.
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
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
