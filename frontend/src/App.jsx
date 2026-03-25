import { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import NewsCard from './components/NewsCard';
import ArticleDetail from './components/ArticleDetail';
import { saveNewsToDB, getNewsFromDB, addBookmark, removeBookmark, getBookmarks, isBookmarked } from './db';
import { extractTrendingTopics, toTitleCase } from './utils/textUtils';

const API_ENDPOINT = '/api/unified';

function Home() {
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true');
  const [category, setCategory] = useState(() => localStorage.getItem('category') || 'all');
  const [sortOrder, setSortOrder] = useState(() => localStorage.getItem('sortOrder') || 'latest');
  const [searchQuery, setSearchQuery] = useState(() => localStorage.getItem('searchQuery') || '');
  const [sourceFilter, setSourceFilter] = useState(() => localStorage.getItem('sourceFilter') || 'all');
  const [dateFrom, setDateFrom] = useState(() => localStorage.getItem('dateFrom') || '');
  const [dateTo, setDateTo] = useState(() => localStorage.getItem('dateTo') || '');
  const [keywords, setKeywords] = useState(() => localStorage.getItem('keywords') || '');
  const [news, setNews] = useState([]);
  const [visibleCount, setVisibleCount] = useState(12);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isFetching, setIsFetching] = useState(false); // Flag to prevent overlapping fetches
  const [bookmarks, setBookmarks] = useState([]);
  const [bookmarkedUrls, setBookmarkedUrls] = useState(new Set());
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => localStorage.getItem('notificationsEnabled') === 'true');
  const [currentView, setCurrentView] = useState('news'); // 'news' or 'bookmarks'
  const [trendingTopics, setTrendingTopics] = useState([]);
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(() => localStorage.getItem('autoRefreshEnabled') === 'true');
  const autoRefreshIntervalRef = useRef(null);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('category', category);
  }, [category]);

  useEffect(() => {
    localStorage.setItem('sortOrder', sortOrder);
  }, [sortOrder]);

  useEffect(() => {
    localStorage.setItem('searchQuery', searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    localStorage.setItem('sourceFilter', sourceFilter);
  }, [sourceFilter]);

  useEffect(() => {
    localStorage.setItem('dateFrom', dateFrom);
  }, [dateFrom]);

  useEffect(() => {
    localStorage.setItem('dateTo', dateTo);
  }, [dateTo]);

  useEffect(() => {
    localStorage.setItem('keywords', keywords);
  }, [keywords]);

  const loadBookmarks = async () => {
    try {
      const bookmarkList = await getBookmarks();
      setBookmarks(bookmarkList);
      setBookmarkedUrls(new Set(bookmarkList.map(b => b.url)));
    } catch (err) {
      console.error('Failed to load bookmarks:', err);
    }
  };

  const loadFromCache = async () => {
    try {
      const cachedNews = await getNewsFromDB();
      if (cachedNews.length > 0) {
        const age = Date.now() - cachedNews[0].timestamp;
        if (age < 30 * 60 * 1000) { // 30 minutes
          setNews(cachedNews);
          return true;
        }
      }
    } catch (err) {
      console.error('Failed to load from cache:', err);
    }
    return false;
  };

  const saveToCache = async (data) => {
    try {
      await saveNewsToDB(data);
    } catch (err) {
      console.error('Failed to save to cache:', err);
    }
  };

  const fetchNews = async () => {
    if (isFetching) return; // Prevent overlapping fetches

    const wasCached = await loadFromCache();

    setLoading(true);
    setError(null);
    setIsFetching(true);
    try {
      const response = await fetch(`${API_ENDPOINT}?limit=100`);
      if (!response.ok) {
        throw new Error(`API ${response.status} ${response.statusText}`);
      }
      const json = await response.json();
      const data = Array.isArray(json.data) ? json.data : [];
      const newArticlesCount = data.length - news.length;

      setNews(data);
      await saveToCache(data);
      setVisibleCount(12);

      // Show notification for new articles if notifications are enabled and not from cache
      if (notificationsEnabled && !wasCached && newArticlesCount > 0 && 'serviceWorker' in navigator) {
        navigator.serviceWorker.ready.then((registration) => {
          registration.showNotification('New Articles Available', {
            body: `${newArticlesCount} new articles loaded`,
            icon: '/icon-192x192.png',
            badge: '/icon-192x192.png',
          });
        });
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to fetch news');
    } finally {
      setLoading(false);
      setIsFetching(false);
    }
  };

  useEffect(() => {
    fetchNews();
    loadBookmarks();
  }, []);

  useEffect(() => {
    if (news.length > 0) {
      const topics = extractTrendingTopics(news);
      setTrendingTopics(topics);
    }
  }, [news]);

  // Auto-refresh effect
  useEffect(() => {
    if (autoRefreshEnabled) {
      // Set up interval to refresh every 10 minutes (600,000 ms)
      autoRefreshIntervalRef.current = setInterval(() => {
        console.log('Auto-refreshing news...');
        fetchNews();
      }, 10 * 60 * 1000); // 10 minutes

      // Save preference to localStorage
      localStorage.setItem('autoRefreshEnabled', 'true');
    } else {
      // Clear interval if disabled
      if (autoRefreshIntervalRef.current) {
        clearInterval(autoRefreshIntervalRef.current);
        autoRefreshIntervalRef.current = null;
      }
      localStorage.setItem('autoRefreshEnabled', 'false');
    }

    // Cleanup on unmount or when autoRefreshEnabled changes
    return () => {
      if (autoRefreshIntervalRef.current) {
        clearInterval(autoRefreshIntervalRef.current);
        autoRefreshIntervalRef.current = null;
      }
    };
  }, [autoRefreshEnabled]);

  const filteredNews = useMemo(() => {
    let result = currentView === 'bookmarks' ? bookmarks : news;

    if (category !== 'all') {
      result = result.filter((item) => item.category?.toLowerCase() === category);
    }

    if (sourceFilter !== 'all') {
      result = result.filter((item) => item.category?.toLowerCase() === sourceFilter);
    }

    const query = searchQuery.trim().toLowerCase();
    if (query) {
      // Split search query into keywords and filter by title only
      const searchKeywords = query.split(/\s+/).filter(word => word.length > 0);
      result = result.filter((item) => {
        const title = item.title?.toLowerCase() || '';
        return searchKeywords.some(keyword => title.includes(keyword));
      });
    }

    const keywordList = keywords.split(',').map(k => k.trim().toLowerCase()).filter(Boolean);
    if (keywordList.length > 0) {
      result = result.filter((item) =>
        keywordList.some(kw => item.title?.toLowerCase().includes(kw) || item.description?.toLowerCase().includes(kw))
      );
    }

    if (dateFrom) {
      const fromDate = new Date(dateFrom).getTime();
      result = result.filter((item) => new Date(item.publishedAt).getTime() >= fromDate);
    }
    if (dateTo) {
      const toDate = new Date(dateTo).getTime();
      result = result.filter((item) => new Date(item.publishedAt).getTime() <= toDate);
    }

    result = result
      .slice()
      .sort((a, b) => {
        const aDate = new Date(a.publishedAt || a.published || a.pubDate).getTime() || 0;
        const bDate = new Date(b.publishedAt || b.published || b.pubDate).getTime() || 0;
        return sortOrder === 'oldest' ? aDate - bDate : bDate - aDate;
      });

    return result;
  }, [category, news, bookmarks, currentView, searchQuery, sortOrder, sourceFilter, dateFrom, dateTo, keywords]);

  const visibleArticles = filteredNews.slice(0, visibleCount);

  const loadMore = useCallback(() => {
    setVisibleCount((prev) => Math.min(prev + 12, filteredNews.length));
  }, [filteredNews.length]);

  const toggleBookmark = async (article) => {
    try {
      if (bookmarkedUrls.has(article.url)) {
        await removeBookmark(article.url);
        setBookmarks(prev => prev.filter(b => b.url !== article.url));
        setBookmarkedUrls(prev => {
          const newSet = new Set(prev);
          newSet.delete(article.url);
          return newSet;
        });
      } else {
        await addBookmark(article);
        setBookmarks(prev => [...prev, article]);
        setBookmarkedUrls(prev => new Set(prev).add(article.url));
      }
    } catch (err) {
      console.error('Failed to toggle bookmark:', err);
    }
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window && 'serviceWorker' in navigator) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        setNotificationsEnabled(true);
        localStorage.setItem('notificationsEnabled', 'true');
        // Register service worker if not already registered
        const registration = await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker registered for notifications');
      } else {
        setNotificationsEnabled(false);
        localStorage.setItem('notificationsEnabled', 'false');
      }
    }
  };

  const toggleNotifications = () => {
    if (notificationsEnabled) {
      setNotificationsEnabled(false);
      localStorage.setItem('notificationsEnabled', 'false');
    } else {
      requestNotificationPermission();
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      if (window.innerHeight + document.documentElement.scrollTop >= document.documentElement.offsetHeight - 100) {
        loadMore();
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loadMore]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white transition-colors">
      <Navbar
        activeCategory={category}
        onCategoryChange={setCategory}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((p) => !p)}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
          <h1 className="text-3xl font-bold">Unified News Feed</h1>
          <div className="flex gap-2">
            <button
              onClick={() => setAutoRefreshEnabled(!autoRefreshEnabled)}
              className={`px-4 py-2 rounded-lg transition ${
                autoRefreshEnabled ? 'bg-blue-600 text-white' : 'bg-slate-600 text-white'
              } hover:bg-opacity-80`}
            >
              {autoRefreshEnabled ? '🔄 Auto-refresh On' : '⏸️ Auto-refresh Off'}
            </button>
            <button
              onClick={toggleNotifications}
              className={`px-4 py-2 rounded-lg transition ${
                notificationsEnabled ? 'bg-green-600 text-white' : 'bg-slate-600 text-white'
              } hover:bg-opacity-80`}
            >
              {notificationsEnabled ? '🔔 Notifications On' : '🔕 Enable Notifications'}
            </button>
            <button
              onClick={fetchNews}
              className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-700 transition"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setCurrentView('news')}
            className={`px-4 py-2 rounded-lg transition ${
              currentView === 'news' ? 'bg-slate-900 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white'
            }`}
          >
            All News
          </button>
          <button
            onClick={() => setCurrentView('bookmarks')}
            className={`px-4 py-2 rounded-lg transition ${
              currentView === 'bookmarks' ? 'bg-slate-900 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white'
            }`}
          >
            Bookmarks ({bookmarks.length})
          </button>
        </div>

        {currentView === 'news' && trendingTopics.length > 0 && (
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-3">🔥 Trending Topics</h2>
            <div className="flex flex-wrap gap-2">
              {trendingTopics.map(({ word, count }) => (
                <button
                  key={word}
                  onClick={() => setSearchQuery(word)}
                  className="px-3 py-1 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-full text-sm hover:bg-slate-200 dark:hover:bg-slate-600 transition cursor-pointer"
                  title={`Appears in ${count} articles`}
                >
                  {toTitleCase(word)} ({count})
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-4 mb-6">
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search titles by keywords (e.g., 'AI security breach')"
            className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          />
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          >
            <option value="latest">Latest first</option>
            <option value="oldest">Oldest first</option>
          </select>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          >
            <option value="all">All sources</option>
            <option value="tech">Tech</option>
            <option value="cybersecurity">Cybersecurity</option>
          </select>
          <input
            type="text"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="Keywords (comma separated)"
            className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2 mb-6">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          />
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          />
        </div>

        {loading && <div className="text-slate-600 dark:text-slate-300">Loading...</div>}
        {error && <div className="text-red-500 mb-4">Error: {error}</div>}

        {!loading && !error && searchQuery.trim() && (
          <div className="text-sm text-slate-600 dark:text-slate-300 mb-2">
            Found {filteredNews.length} article{filteredNews.length !== 1 ? 's' : ''} matching "{searchQuery.trim()}"
          </div>
        )}

        {!loading && !error && filteredNews.length === 0 && (
          <div className="text-slate-500 dark:text-slate-400">
            {searchQuery.trim() ? `No articles found matching "${searchQuery.trim()}"` : 'No articles found.'}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {visibleArticles.map((article) => (
            <div key={article.url || `${article.title}-${article.publishedAt}`}>
              <NewsCard
                article={article}
                isBookmarked={bookmarkedUrls.has(article.url)}
                onToggleBookmark={toggleBookmark}
              />
              <button
                onClick={() => navigate(`/article/${encodeURIComponent(article.url)}`)}
                className="mt-2 w-full text-sm font-medium text-slate-900 dark:text-white underline"
              >
                View Details
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/article/:id" element={<ArticleDetail />} />
      </Routes>
    </Router>
  );
}

export default App;
