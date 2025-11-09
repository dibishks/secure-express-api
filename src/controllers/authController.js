const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../../config');

// Simple in-memory user store for demo purposes
const users = new Map(); // email -> { email, passwordHash, role }

const register = async (req, res) => {
  const { email, password } = req.body;
  if (users.has(email)) return res.status(409).json({ error: 'User already exists' });
  const passwordHash = await bcrypt.hash(password, 12);
  users.set(email, { email, passwordHash, role: 'user' });
  return res.status(201).json({ message: 'Registered' });
};

const login = async (req, res) => {
  const { email, password } = req.body;
  const user = users.get(email);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

  const accessToken = jwt.sign({ sub: email, role: user.role }, config.jwt.accessSecret, { expiresIn: config.jwt.accessExpiresIn });
  const refreshToken = jwt.sign({ sub: email }, config.jwt.refreshSecret, { expiresIn: config.jwt.refreshExpiresIn });

  return res.json({ accessToken, refreshToken });
};

const refresh = (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ error: 'Missing refresh token' });
  try {
    const decoded = jwt.verify(token, config.jwt.refreshSecret);
    // In production, verify token is not revoked, rotate, store jti, etc.
    const accessToken = jwt.sign({ sub: decoded.sub, role: 'user' }, config.jwt.accessSecret, { expiresIn: config.jwt.accessExpiresIn });
    return res.json({ accessToken });
  } catch (_e) {
    return res.status(401).json({ error: 'Invalid or expired refresh token' });
  }
};

module.exports = { register, login, refresh };
