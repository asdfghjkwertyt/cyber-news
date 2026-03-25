const logger = require('../utils/logger');

/**
 * Middleware to add request logging
 * Logs incoming requests and adds request ID to logger context
 */
const requestLogger = (req, res, next) => {
  const start = Date.now();

  // Add request ID to logger context for this request
  const childLogger = logger.child({ requestId: req.id });

  // Log incoming request
  childLogger.info(`${req.method} ${req.originalUrl} - ${req.ip}`);

  // Log response when finished
  res.on('finish', () => {
    const duration = Date.now() - start;
    const statusCode = res.statusCode;
    const level = statusCode >= 400 ? 'warn' : 'info';

    childLogger.log(level, `${req.method} ${req.originalUrl} ${statusCode} - ${duration}ms`);
  });

  // Make logger available in request for use in route handlers
  req.logger = childLogger;

  next();
};

module.exports = requestLogger;