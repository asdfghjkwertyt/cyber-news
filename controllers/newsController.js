const newsService = require('../services/newsService');
const rssNewsService = require('../services/rssNewsService');
const News = require('../models/newsModel');
const CacheManager = require('../utils/cacheManager');

// Initialize cache for unified news
const unifiedNewsCache = new CacheManager(10 * 60 * 1000);

exports.getTechNews = async (req, res) => {
  try {
    const articles = await newsService.fetchTechHeadlines();
    
    // Compress response by removing unnecessary fields for API endpoint
    const optimized = articles.map(({ title, url, image, publishedAt, category, source }) => ({
      title,
      url,
      image,
      publishedAt,
      category,
      source,
    }));

    res.json({ data: optimized, cached: false });
  } catch (error) {
    if (error.statusCode) {
      res.status(error.statusCode).json({ error: error.message });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
};

exports.getCybersecurityNews = async (req, res) => {
  try {
    let limit = Number(req.query.limit || 20);
    if (Number.isNaN(limit) || limit < 1) limit = 20;
    if (limit > 50) limit = 50;

    const articles = await rssNewsService.fetchCybersecurityArticles({ limit });
    res.json({ data: articles });
  } catch (error) {
    if (error.statusCode) {
      res.status(error.statusCode).json({ error: error.message });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
};

exports.upsertCybersecurityNews = async (req, res) => {
  try {
    let limit = Number(req.query.limit || 20);
    if (Number.isNaN(limit) || limit < 1) limit = 20;
    if (limit > 50) limit = 50;

    const articles = await rssNewsService.fetchCybersecurityArticles({ limit });
    const result = await rssNewsService.upsertArticles(articles);
    res.json({ message: 'Cybersecurity articles upserted', result });
  } catch (error) {
    res.status(500).json({ error: error.message || 'Failed to upsert articles' });
  }
};

exports.getCronStatus = (req, res) => {
  const status = rssNewsService.getCronStatus();
  res.json(status);
};

exports.triggerCronNow = async (req, res) => {
  try {
    const limit = Number(req.query.limit || 20);
    const result = await rssNewsService.processCronRun({ limit });
    // Clear unified news cache after cron completes
    unifiedNewsCache.clear();
    res.json({ message: 'Cron job executed', result });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Cron job failed' });
  }
};

/**
 * Optimized unified news endpoint with caching and pagination
 */
exports.getUnifiedNews = async (req, res) => {
  try {
    // Validate pagination parameters
    let page = Number(req.query.page || 1);
    let limit = Number(req.query.limit || 20);

    if (page < 1) page = 1;
    if (Number.isNaN(limit) || limit < 1) limit = 20;
    if (limit > 100) limit = 100;

    const category = req.query.category; // Optional category filter

    // Create cache key
    const cacheKey = `unified:${category || 'all'}:${page}:${limit}`;

    // Check cache first
    const cachedData = unifiedNewsCache.get(cacheKey);
    if (cachedData) {
      return res.json({ ...cachedData, cached: true });
    }

    // Build query
    const query = {};
    if (category && ['tech', 'cybersecurity'].includes(category)) {
      query.category = category;
    }

    // Use skip and limit for pagination (more efficient than slice)
    const skip = (page - 1) * limit;
    const articles = await News.find(query)
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()
      .exec();

    // Get total count for pagination metadata
    const total = await News.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    const response = {
      data: articles,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore: page < totalPages,
      },
      cached: false,
    };

    // Cache the response
    unifiedNewsCache.set(cacheKey, response, 10 * 60 * 1000);

    res.json(response);
  } catch (error) {
    console.error('Unified news error:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch unified news' });
  }
};

exports.getCronHistory = async (req, res) => {
  try {
    const limit = Number(req.query.limit || 50);
    const history = await rssNewsService.getCronHistory({ limit });
    res.json({ history });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Could not fetch cron history' });
  }
};
