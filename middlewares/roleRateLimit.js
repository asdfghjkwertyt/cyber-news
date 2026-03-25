const rateLimit = require('express-rate-limit');

const roleLimiters = {
  admin: rateLimit({ windowMs: 60 * 1000, max: 100, message: { error: 'Too many admin requests' } }),
  editor: rateLimit({ windowMs: 60 * 1000, max: 50, message: { error: 'Too many editor requests' } }),
  guest: rateLimit({ windowMs: 60 * 1000, max: 20, message: { error: 'Too many requests' } }),
};

exports.rateLimitByRole = (req, res, next) => {
  const role = (req.user && req.user.role) || 'guest';
  const limiter = roleLimiters[role] || roleLimiters.guest;
  limiter(req, res, next);
};

exports.routeRateLimiters = {
  public: rateLimit({ windowMs: 60 * 1000, max: 30, message: { error: 'Too many public requests' } }),
  cybersecurity: rateLimit({ windowMs: 60 * 1000, max: 10, message: { error: 'Too many cybersecurity requests' } }),
  adminAction: rateLimit({ windowMs: 60 * 1000, max: 5, message: { error: 'Too many admin actions' } }),
};