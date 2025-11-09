const dotenv = require('dotenv-safe');

dotenv.config({
  allowEmptyValues: false,
  example: '.env.example'
});

const parseBool = (v) => String(v).toLowerCase() === 'true';

const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3000),
  corsOrigins: (process.env.CORS_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean),
  trustProxy: parseBool(process.env.TRUST_PROXY || 'true'),
  forceHttps: parseBool(process.env.FORCE_HTTPS || 'false'),
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessExpiresIn: `${process.env.JWT_ACCESS_EXPIRES_IN || 15}m`,
    refreshExpiresIn: `${process.env.JWT_REFRESH_EXPIRES_IN || 7}d`
  },
  apiKeys: (process.env.API_KEYS || '').split(',').map(s => s.trim()).filter(Boolean),
};

module.exports = config;
