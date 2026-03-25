require('dotenv').config();
const logger = require('./utils/logger');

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
const mongoose = require('mongoose');
const rateLimit = require('express-rate-limit');
const cron = require('node-cron');
const healthRoutes = require('./routes/health');
const newsRoutes = require('./routes/news');
const adminRoutes = require('./routes/admin');
const rssNewsService = require('./services/rssNewsService');

const app = express();

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  message: { error: 'Too many requests, please try again later.' },
});

const app = express();

// ===== PERFORMANCE OPTIMIZATIONS =====

// Enable gzip compression
const compression = require('compression');
app.use(compression());

// Optimized rate limiting - more permissive for scalability
const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // Increased from 15 to 100 for better scalability
  message: { error: 'Too many requests, please try again later.' },
  standardHeaders: true, // Return rate limit info in RateLimit-* headers
  legacyHeaders: false, // Disable X-RateLimit-* headers
  skip: (req) => {
    // Skip rate limiting for health check
    return req.path === '/health';
  },
});

app.use(compression());
app.use('/api', apiLimiter);

const requestId = require('./middlewares/requestId');
const requestLogger = require('./middlewares/requestLogger');

app.use(requestId);
app.use(requestLogger);
app.use(cors({
  origin: process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : ['http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-access-token']
}));
app.use(express.json());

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
const errorHandler = require('./middlewares/errorHandler');
app.use(errorHandler);

const port = process.env.PORT || 5000;
app.listen(port, () => {
  logger.info(`Server running on port ${port}`);
});

const cronSchedule = process.env.CRON_SCHEDULE || '*/30 * * * *'; // Default to every 30 minutes
cron.schedule(cronSchedule, async () => {
  try {
    logger.info('Starting cron job...');

    // Fetch and save tech news
    const techArticles = await newsService.fetchTechHeadlines();
    if (techArticles.length > 0) {
      await rssNewsService.upsertArticles(techArticles, 'tech', 'gnews');
      logger.info(`Tech news: upserted ${techArticles.length} articles`);
    }

    // Fetch and save cybersecurity news
    const cyberResult = await rssNewsService.processCronRun({ limit: 50 });
    logger.info(`Cybersecurity news: upserted=${cyberResult.upserted}, failed=${cyberResult.failed}, duration=${cyberResult.durationMs}ms`);

    logger.info('Cron job completed successfully');
  } catch (err) {
    logger.error('Cron job failed:', err.message || err);
  }
});

logger.info(`Background cron scheduled: ${cronSchedule}`);
