const { v4: uuidv4 } = require('uuid');

/**
 * Middleware to add request ID for tracing
 * Adds a unique ID to each request for better logging and debugging
 */
const requestId = (req, res, next) => {
  // Generate unique request ID
  req.id = uuidv4();

  // Add request ID to response headers for client-side debugging
  res.setHeader('X-Request-ID', req.id);

  next();
};

module.exports = requestId;