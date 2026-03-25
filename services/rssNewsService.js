const Parser = require('rss-parser');
const parser = new Parser({ timeout: 10000 });
const News = require('../models/newsModel');
const CronRun = require('../models/cronRun');

const FEEDS = [
  'https://feeds.feedburner.com/TheHackersNews',
  'https://krebsonsecurity.com/feed/',
  'https://www.darkreading.com/rss.xml',
];

const normalize = (item) => ({
  title: item.title || null,
  link: item.link || null,
  pubDate: item.pubDate || item.isoDate || null,
  contentSnippet: item.contentSnippet || item.content || item.summary || null,
});

let cache = {
  timestamp: 0,
  data: [],
};

let cronStatus = {
  lastRunAt: null,
  lastResult: null,
};

const CACHE_DURATION_MS = 1000 * 60 * 3; // 3 minutes default

exports.fetchCybersecurityArticles = async (options = {}) => {
  const limit = Math.min(Math.max(Number(options.limit) || 20, 1), 50);
  const now = Date.now();

  if (cache.data.length > 0 && now - cache.timestamp < CACHE_DURATION_MS) {
    return cache.data.slice(0, limit);
  }

  const allArticles = [];

  await Promise.all(
    FEEDS.map(async (url) => {
      try {
        const feed = await parser.parseURL(url);
        const entries = Array.isArray(feed.items) ? feed.items : [];

        entries.forEach((entry) => {
          const normalized = normalize(entry);
          if (normalized.title && normalized.link && normalized.pubDate) {
            allArticles.push(normalized);
          }
        });
      } catch (err) {
        // skip a failing feed but continue with others
        console.error(`RSS feed error (${url}):`, err.message || err);
      }
    }),
  );

  const sorted = allArticles
    .map((article) => ({
      ...article,
      pubDateParsed: Date.parse(article.pubDate) || 0,
    }))
    .sort((a, b) => b.pubDateParsed - a.pubDateParsed)
    .map(({ pubDateParsed, ...rest }) => rest);

  cache = {
    timestamp: now,
    data: sorted,
  };

  return sorted.slice(0, limit);
};

exports.upsertArticles = async (articles = [], category = 'cybersecurity', source = 'rss') => {
  if (!Array.isArray(articles)) {
    throw new Error('articles must be an array');
  }

  const ops = articles.map((article) => {
    const doc = {
      title: article.title || 'Untitled',
      description: article.description || '',
      url: article.link || article.url,
      image: article.image || '',
      publishedAt: article.pubDate ? new Date(article.pubDate) : null,
      contentSnippet: article.contentSnippet || article.summary || '',
      category,
      source,
    };

    if (!doc.url) {
      return null;
    }

    return News.findOneAndUpdate(
      { url: doc.url },
      { $set: doc },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).exec();
  });

  const validOps = ops.filter(Boolean);

  const startTime = Date.now();
  const result = await Promise.allSettled(validOps);
  const endTime = Date.now();

  const output = {
    durationMs: endTime - startTime,
    upserted: result.filter((r) => r.status === 'fulfilled').length,
    failed: result.filter((r) => r.status === 'rejected').length,
    details: result,
  };

  cronStatus = {
    lastRunAt: new Date().toISOString(),
    lastResult: output,
  };

  try {
    await CronRun.create({
      runAt: cronStatus.lastRunAt,
      status: output.failed > 0 ? 'failure' : 'success',
      upserted: output.upserted,
      failed: output.failed,
      durationMs: null,
    });
  } catch (err) {
    console.error('CronRun log error:', err);
  }

  return output;
};

exports.getCronStatus = () => {
  return cronStatus;
};

exports.getCronHistory = async (options = {}) => {
  const limit = Number(options.limit) || 50;
  return CronRun.find().sort({ runAt: -1 }).limit(limit).lean().exec();
};

exports.processCronRun = async (options = {}) => {
  const limit = Number(options.limit) || 20;
  const runStarted = Date.now();

  const articles = await exports.fetchCybersecurityArticles({ limit });
  const result = await exports.upsertArticles(articles);

  const durationMs = Date.now() - runStarted;
  try {
    await CronRun.create({
      runAt: new Date(),
      status: result.failed > 0 ? 'failure' : 'success',
      upserted: result.upserted,
      failed: result.failed,
      durationMs,
    });
  } catch (err) {
    console.error('CronRun log error:', err);
  }

  return { ...result, durationMs };
};

