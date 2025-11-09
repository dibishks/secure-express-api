const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const slowDown = require('express-slow-down');
const hpp = require('hpp');
const morgan = require('morgan');
const pino = require('pino');
const pinoHttp = require('pino-http');
const { errors: celebrateErrors } = require('celebrate');
const config = require('../config');
const { attachRequestId } = require('./middlewares/requestId');
const { forceHttps } = require('./middlewares/forceHttps');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const { notFound, errorHandler } = require('./middlewares/errorHandlers');
const path = require('path');

const app = express();
const logger = pino({ level: process.env.LOG_LEVEL || 'info' });

if (config.trustProxy) {
  app.set('trust proxy', 1);
}

// Security headers
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      "default-src": ["'none'"],
      "img-src": ["'self'"],
      "script-src": ["'self'"],
      "style-src": ["'self'"]
    }
  },
  crossOriginEmbedderPolicy: false
}));

if (config.forceHttps) {
  app.use(forceHttps);
}

// Basic hardening
app.disable('x-powered-by');
app.use(hpp());
app.use(compression());
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '50kb' }));
app.use(attachRequestId);

// Logging
app.use(pinoHttp({ logger }));
app.use(morgan('tiny'));

// CORS with allow-list
const corsOptions = {
  origin: (origin, cb) => {
    if (!origin) return cb(null, true); // allow non-browser clients
    if (config.corsOrigins.includes(origin)) return cb(null, true);
    cb(new Error('Not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  credentials: true
};
app.use(cors(corsOptions));

// Rate limiters
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' }
});
app.use('/v1/', apiLimiter);

const speedLimiter = slowDown({
  windowMs: 15 * 60 * 1000,
  delayAfter: 50,
  delayMs: (hits) => Math.min(1000, hits * 10)
});
app.use('/v1/', speedLimiter);

// Static robots.txt and security.txt
app.get('/robots.txt', (_, res) => {
  res.type('text/plain').send('User-agent: *\nDisallow:');
});
app.get('/.well-known/security.txt', (_, res) => {
  res.type('text/plain').send(
    [
      'Contact: mailto:security@example.com',
      'Preferred-Languages: en',
      'Policy: https://example.com/security'
    ].join('\n')
  );
});

// Health endpoints
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});
app.get('/ready', (_req, res) => res.sendStatus(200));

// API routes
app.use('/v1/auth', authRoutes);
app.use('/v1/users', userRoutes);

// Celebrate validation errors
app.use(celebrateErrors());

// 404 and error handler
app.use(notFound);
app.use(errorHandler);

module.exports = app;
