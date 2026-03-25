const authService = require('../services/authService');

exports.requireAdminJWT = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.split(' ')[1] || req.headers['x-access-token'];

  if (!token) {
    return res.status(401).json({ error: 'Token required' });
  }

  try {
    const payload = authService.verifyToken(token);
    if (!payload.role || payload.role !== 'admin') {
      return res.status(403).json({ error: 'Admin role required' });
    }

    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};
