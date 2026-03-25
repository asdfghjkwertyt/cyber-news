const axios = require('axios');
const CacheManager = require('../utils/cacheManager');

const BASE_URL = 'https://gnews.io/api/v4/top-headlines';

// Initialize cache with 10-minute TTL
const cache = new CacheManager(10 * 60 * 1000);
const TECH_NEWS_CACHE_KEY = 'tech_headlines';

/**
 * Fetch tech headlines from GNews API with caching
 */
exports.fetchTechHeadlines = async (useCache = true) => {
  // Check cache first
  if (useCache) {
    const cachedData = cache.get(TECH_NEWS_CACHE_KEY);
    if (cachedData) {
      console.log('Returning cached tech headlines');
      return cachedData;
    }
  }

  const apiKey = process.env.GNEWS_API_KEY;

  if (!apiKey) {
    const error = new Error('GNEWS_API_KEY is not configured in .env');
    error.statusCode = 500;
    throw error;
  }

  try {
    const response = await axios.get(BASE_URL, {
      params: {
        category: 'technology',
        token: apiKey,
        lang: 'en',
        max: 50, // Increased from 10 to cache more articles
      },
      timeout: 10000,
    });

    const items = response.data.articles || [];

    const processedItems = items.map((item) => ({
      title: item.title || null,
      description: item.description || null,
      url: item.url || null,
      image: item.image || null,
      publishedAt: item.publishedAt || null,
      category: 'tech',
      source: 'gnews',
    }));

    // Cache the results
    cache.set(TECH_NEWS_CACHE_KEY, processedItems, 10 * 60 * 1000);

    return processedItems;
  } catch (err) {
    if (err.response) {
      const { status, data } = err.response;

      if (status === 429) {
        const error = new Error('Rate limit exceeded for GNews API');
        error.statusCode = 429;
        throw error;
      }

      const error = new Error(data?.message || 'Error fetching tech news');
      error.statusCode = status;
      throw error;
    }

    if (err.code === 'ECONNABORTED') {
      const error = new Error('GNews API request timed out');
      error.statusCode = 504;
      throw error;
    }

    const error = new Error('Unable to fetch tech news');
    error.statusCode = 502;
    throw error;
  }
};
