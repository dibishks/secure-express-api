const config = require('../../config');

const apiKey = (req, res, next) => {
  if (!config.apiKeys.length) return next();
  const key = req.get('x-api-key') || '';
  if (!config.apiKeys.includes(key)) {
    return res.status(401).json({ error: 'Invalid API key' });
  }
  next();
};

module.exports = { apiKey };
