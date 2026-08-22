const jwt = require('jsonwebtoken');
const { dbGet } = require('../db/database');

const JWT_SECRET = process.env.JWT_SECRET || 'globetrotter_super_secret_jwt_key_2026';

const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required. Please log in.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await dbGet('SELECT id, email, first_name, last_name, phone, city, country, avatar_url, bio, role, language_preference FROM users WHERE id = ?', [decoded.id]);
    if (!user) {
      return res.status(401).json({ error: 'User account no longer exists.' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired session token.' });
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await dbGet('SELECT id, email, first_name, last_name, phone, city, country, avatar_url, bio, role, language_preference FROM users WHERE id = ?', [decoded.id]);
      if (user) {
        req.user = user;
      }
    }
    next();
  } catch (err) {
    // Continue as guest
    next();
  }
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required for this resource.' });
  }
  next();
};

module.exports = {
  JWT_SECRET,
  requireAuth,
  optionalAuth,
  requireAdmin,
};
