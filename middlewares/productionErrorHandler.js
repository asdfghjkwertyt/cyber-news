/**
 * Production Error Recovery Middleware
 * Handles errors gracefully with logging and recovery strategies
 */

const logger = require('../utils/logger');

// ===== ERROR HANDLER MIDDLEWARE =====
const errorHandler = (err, req, res, next) => {
  const requestId = req.id || 'unknown';
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  
  // Log the error with full context
  logger.error(`[${requestId}] ${message}`, {
    status,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('user-agent')
  });

  // Prevent leaking sensitive error details in production
  const isProduction = process.env.NODE_ENV === 'production';
  const clientMessage = isProduction && status === 500 ? 'Internal Server Error' : message;
  const clientStack = isProduction ? undefined : err.stack;

  // Send response based on error type
  return res.status(status).json({
    error: {
      message: clientMessage,
      status,
      requestId,
      ...(clientStack && { stack: clientStack })
    },
    timestamp: new Date().toISOString()
  });
};

// ===== ASYNC ERROR WRAPPER =====
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// ===== RECOVERY STRATEGIES =====

/**
 * Retry logic for failed operations
 */
const retryOperation = async (operation, maxRetries = 3, delayMs = 1000) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (attempt === maxRetries) throw error;
      
      logger.warn(`Operation failed (attempt ${attempt}/${maxRetries}), retrying in ${delayMs}ms...`);
      await new Promise(resolve => setTimeout(resolve, delayMs));
      delayMs *= 2; // Exponential backoff
    }
  }
};

/**
 * Fallback response when primary operation fails
 */
const fallbackResponse = (error, fallbackData = null) => {
  logger.warn(`Using fallback response due to: ${error.message}`);
  
  return {
    articles: fallbackData || [],
    cached: true,
    fallback: true,
    message: 'Service temporarily unavailable. Showing cached data.'
  };
};

/**
 * Log and recover from database errors
 */
const handleDatabaseError = (error, context = {}) => {
  logger.error('Database error occurred', {
    error: error.message,
    code: error.code,
    context,
    stack: error.stack
  });

  // Auto-reconnect logic for timeout errors
  if (error.code === 'ECONNREFUSED' || error.name === 'MongooseServerSelectionError') {
    console.error('Database connection lost. Will attempt to reconnect...');
    // Connection pool will auto-reconnect
  }

  throw error;
};

/**
 * Log and recover from API errors
 */
const handleApiError = (error, apiName = 'Unknown', context = {}) => {
  const statusCode = error.response?.status;
  const retryable = statusCode >= 500 || statusCode === 429; // Server error or rate limit

  logger.warn(`API Error from ${apiName}:`, {
    status: statusCode,
    message: error.message,
    retryable,
    context
  });

  return {
    retryable,
    statusCode,
    message: error.message
  };
};

/**
 * Graceful shutdown with cleanup
 */
const gracefulShutdown = (signal, server) => {
  return (err) => {
    logger.info(`${signal} received. Starting graceful shutdown...`);

    if (err) {
      logger.error(`Fatal error before shutdown:`, err);
    }

    // Stop accepting new requests
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(err ? 1 : 0);
    });

    // Force shutdown after 30 seconds
    setTimeout(() => {
      logger.error('Forced shutdown after 30 seconds');
      process.exit(1);
    }, 30000);
  };
};

/**
 * Handle uncaught exceptions
 */
const handleUncaughtException = (error) => {
  logger.error('Uncaught Exception:', {
    message: error.message,
    stack: error.stack
  });

  // In production, exit and let process manager restart
  if (process.env.NODE_ENV === 'production') {
    console.error('Fatal error. Exiting process...');
    process.exit(1);
  }
};

/**
 * Handle unhandled promise rejections
 */
const handleUnhandledRejection = (reason, promise) => {
  logger.error('Unhandled Rejection:', {
    reason: reason?.message || String(reason),
    stack: reason?.stack,
    promise: String(promise)
  });

  // In production, exit and let process manager restart
  if (process.env.NODE_ENV === 'production') {
    console.error('Fatal error. Exiting process...');
    process.exit(1);
  }
};

// ===== HEALTH CHECK ENDPOINT =====
const healthCheck = (req, res) => {
  return res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    memory: {
      rss: Math.round(process.memoryUsage().rss / 1024 / 1024) + 'MB',
      heapUsed: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + 'MB',
      heapTotal: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + 'MB'
    },
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString()
  });
};

// ===== METRICS MIDDLEWARE =====
const metricsMiddleware = (req, res, next) => {
  const startTime = Date.now();

  // Track response
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';

    logger[level](`${req.method} ${req.path}`, {
      status: res.statusCode,
      duration: `${duration}ms`,
      contentLength: res.getHeaders()['content-length']
    });
  });

  next();
};

module.exports = {
  errorHandler,
  asyncHandler,
  retryOperation,
  fallbackResponse,
  handleDatabaseError,
  handleApiError,
  gracefulShutdown,
  handleUncaughtException,
  handleUnhandledRejection,
  healthCheck,
  metricsMiddleware
};
