require('dotenv').config();
const logger = require('./utils/logger');
const newsService = require('./services/newsService');

// Environment validation - CRITICAL SECURITY REQUIREMENT
const REQUIRED_ENVS = ['JWT_SECRET', 'MONGO_URI', 'GNEWS_API_KEY'];
const missingEnvs = REQUIRED_ENVS.filter(env => !process.env[env]);

if (missingEnvs.length > 0) {
  logger.error('Fatal: Missing required environment variables:');
  missingEnvs.forEach(env => logger.error(`   - ${env}`));
  logger.error('\nPlease set these variables in your .env file.');
  process.exit(1);
}

// Validate JWT_SECRET strength
if (process.env.JWT_SECRET.length < 32) {
  logger.error('Fatal: JWT_SECRET must be at least 32 characters long for security.');
  process.exit(1);
}

logger.info('✅ Environment validation passed');

const express = require('express');
const cors = require('cors');
const compression = require('compression');
const mongoose = require('mongoose');
const rateLimit = require('express-rate-limit');
const cron = require('node-cron');

const healthRoutes = require('./routes/health');
const newsRoutes = require('./routes/news');
const adminRoutes = require('./routes/admin');
const rssNewsService = require('./services/rssNewsService');
const requestId = require('./middlewares/requestId');
const requestLogger = require('./middlewares/requestLogger');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// ===== PERFORMANCE OPTIMIZATIONS =====

// Enable gzip compression for all responses
app.use(compression());

// Optimized rate limiting - more permissive for 10k+ concurrent users
const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // Allow 100 requests per minute per IP
  message: { error: 'Too many requests, please try again later.' },
  standardHeaders: true, // Return rate limit info in RateLimit-* headers
  legacyHeaders: false, // Disable X-RateLimit-* headers
  skip: (req) => {
    // Skip rate limiting for health check
    return req.path === '/health';
  },
});

// Request tracking middleware
app.use(requestId);
app.use(requestLogger);

// CORS with security settings
app.use(cors({
  origin: process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : ['http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-access-token']
}));

// Body parser
app.use(express.json({ limit: '10mb' })); // Increase limit for larger payloads

// Apply rate limiting to API routes
app.use('/api', apiLimiter);

// ===== MongoDB Connection with Optimization =====
const mongoUri = process.env.MONGO_URI;
if (mongoUri) {
  mongoose
    .connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 50, // Connection pool for high concurrency
      minPoolSize: 10,
      heartbeatFrequencyMS: 10000,
    })
    .then(() => logger.info('Connected to MongoDB'))
    .catch((err) => logger.error('MongoDB connection error:', err));
} else {
  logger.warn('MONGO_URI not configured, MongoDB not connected');
}

// ===== Routes =====
app.use('/api', healthRoutes);
app.use('/api', newsRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.originalUrl} not found`
  });
});

// Global error handler (must be last)
app.use(errorHandler);

// ===== Server Start =====
const port = process.env.PORT || 5000;
const server = app.listen(port, () => {
  logger.info(`Server running on port ${port}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

// ===== Graceful Shutdown =====
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    mongoose.connection.close();
    process.exit(0);
  });
});

// ===== Background Cron Jobs for Optimized Data Fetching =====
const cronSchedule = process.env.CRON_SCHEDULE || '*/30 * * * *'; // Every 30 minutes
cron.schedule(cronSchedule, async () => {
  try {
    logger.info('Starting cron job...');

    // Fetch news in parallel to optimize time
    const [techArticles, cyberResult] = await Promise.all([
      newsService.fetchTechHeadlines(false), // Force fresh fetch with false
      rssNewsService.processCronRun({ limit: 50 })
    ]);

    if (techArticles && techArticles.length > 0) {
      await rssNewsService.upsertArticles(techArticles, 'tech', 'gnews');
      logger.info(`Tech news: upserted ${techArticles.length} articles`);
    }

    logger.info(`Cybersecurity news: upserted=${cyberResult.upserted}, failed=${cyberResult.failed}, duration=${cyberResult.durationMs}ms`);
    logger.info('Cron job completed successfully');
  } catch (err) {
    logger.error('Cron job failed:', err.message || err);
  }
});

logger.info(`Background cron scheduled: ${cronSchedule}`);