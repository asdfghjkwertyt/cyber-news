import React, { useState, useCallback, useMemo, lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import NavbarOptimized from './components/NavbarOptimized';
import SkeletonLoader from './components/SkeletonLoader';
import NewsCardOptimized from './components/NewsCardOptimized';
import { saveNewsToDB, addBookmark, removeBookmark, getBookmarks, isBookmarked } from './db';
import textUtils from './utils/textUtils';
import './index.css';

// Lazy load the article detail page - code splitting for performance
const ArticleDetail = lazy(() => import('./pages/ArticleDetail'));

/**
 * Optimized App component with:
 * - Lazy loading for route components
 * - React.memo for child components
 * - useCallback for event handlers
 * - useMemo for computed values
 * - Efficient state management
 */
function AppOptimized() {
  // State management
  const [news, setNews] = useState([]);
  const [filteredNews, setFilteredNews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });
  const [bookmarks, setBookmarks] = useState([]);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [selectedKeywords, setSelectedKeywords] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [trendingTopics, setTrendingTopics] = useState([]);
  const [notifications, setNotifications] = useState([]);

  // Fetch articles with pagination
  const fetchArticles = useCallback(async (pageNum = 1, append = false) => {
    try {
      setLoading(true);
      const endpoint = selectedCategory === 'all'
        ? `/api/unified?page=${pageNum}&limit=10`
        : `/api/${selectedCategory}?page=${pageNum}&limit=10`;

      const response = await fetch(endpoint);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const data = await response.json();
      const articles = data.articles || [];

      if (append) {
        setNews(prev => [...prev, ...articles]);
      } else {
        setNews(articles);
        await saveNewsToDB(articles);
      }

      setHasMore(data.hasMore ?? true);
      setTrendingTopics(textUtils.extractTrendingTopics(articles));
    } catch (error) {
      console.error('Error fetching articles:', error);
      const notification = { id: Date.now(), text: `Error: ${error.message}`, type: 'error' };
      setNotifications(prev => [...prev, notification]);
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== notification.id));
      }, 5000);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory]);

  // Load bookmarks on mount
  useEffect(() => {
    const loadBookmarks = async () => {
      const bookmarkList = await getBookmarks();
      setBookmarks(bookmarkList);
    };
    loadBookmarks();
  }, []);

  // Auto-refresh every 30 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      fetchArticles(1, false);
      if ('serviceWorker' in navigator && 'Notification' in window && Notification.permission === 'granted') {
        new Notification('News Hub', {
          body: 'Fresh articles are available!',
          icon: '📰',
          tag: 'news-refresh',
        });
      }
    }, 30 * 60 * 1000);

    return () => clearInterval(interval);
  }, [fetchArticles]);

  // Dark mode effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', JSON.stringify(isDarkMode));
  }, [isDarkMode]);

  // Filter and sort articles - memoized to prevent unnecessary recalculations
  const processedNews = useMemo(() => {
    let result = [...news];

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(article =>
        article.title.toLowerCase().includes(term) ||
        article.description.toLowerCase().includes(term)
      );
    }

    // Filter by selected keywords
    if (selectedKeywords.length > 0) {
      result = result.filter(article =>
        selectedKeywords.some(keyword =>
          article.title.toLowerCase().includes(keyword.toLowerCase()) ||
          article.description.toLowerCase().includes(keyword.toLowerCase())
        )
      );
    }

    // Filter by date range
    if (dateRange !== 'all') {
      const now = new Date();
      const cutoff = new Date();

      if (dateRange === '24h') cutoff.setHours(cutoff.getHours() - 24);
      else if (dateRange === '7d') cutoff.setDate(cutoff.getDate() - 7);
      else if (dateRange === '30d') cutoff.setDate(cutoff.getDate() - 30);

      result = result.filter(article => new Date(article.publishedAt) >= cutoff);
    }

    // Sort
    result.sort((a, b) => {
      const aDate = new Date(a.publishedAt);
      const bDate = new Date(b.publishedAt);

      if (sortBy === 'date') return bDate - aDate;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return bDate - aDate;
    });

    return result;
  }, [news, searchTerm, selectedKeywords, dateRange, sortBy]);

  // Display articles - bookmarks or filtered list
  const displayedNews = showBookmarks ? bookmarks : processedNews;

  // Memoized callbacks
  const handleToggleDarkMode = useCallback(() => {
    setIsDarkMode(prev => !prev);
  }, []);

  const handleOpenBookmarks = useCallback(() => {
    setShowBookmarks(prev => !prev);
    setPage(1);
  }, []);

  const handleSearchChange = useCallback((value) => {
    setSearchTerm(value);
    setPage(1);
  }, []);

  const handleToggleBookmark = useCallback(async (article) => {
    const bookmarked = await isBookmarked(article.url);
    if (bookmarked) {
      await removeBookmark(article.url);
      setBookmarks(prev => prev.filter(b => b.url !== article.url));
    } else {
      await addBookmark(article);
      setBookmarks(prev => [...prev, article]);
    }
  }, []);

  const handleCategoryChange = useCallback((category) => {
    setSelectedCategory(category);
    setPage(1);
  }, []);

  const handleKeywordClick = useCallback((keyword) => {
    if (selectedKeywords.includes(keyword)) {
      setSelectedKeywords(prev => prev.filter(k => k !== keyword));
    } else {
      setSelectedKeywords(prev => [...prev, keyword]);
    }
    setPage(1);
  }, [selectedKeywords]);

  const handleLoadMore = useCallback(() => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchArticles(nextPage, true);
  }, [page, fetchArticles]);

  // Initial load
  useEffect(() => {
    fetchArticles(1, false);
  }, [selectedCategory, fetchArticles]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Main news feed page */}
        <Route
          path="/"
          element={
            <div className={isDarkMode ? 'dark' : ''}>
              <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white">
                <NavbarOptimized
                  isDark={isDarkMode}
                  onToggleDarkMode={handleToggleDarkMode}
                  onOpenBookmarks={handleOpenBookmarks}
                  bookmarkCount={bookmarks.length}
                  searchValue={searchTerm}
                  onSearchChange={handleSearchChange}
                />

                {/* Notification area */}
                <div className="fixed top-16 right-4 z-40 space-y-2">
                  {notifications.map(notif => (
                    <div
                      key={notif.id}
                      className={`px-4 py-2 rounded-lg ${
                        notif.type === 'error'
                          ? 'bg-red-500 text-white'
                          : 'bg-green-500 text-white'
                      }`}
                    >
                      {notif.text}
                    </div>
                  ))}
                </div>

                <main className="max-w-7xl mx-auto px-4 py-8">
                  {/* Header section */}
                  <div className="mb-8">
                    <h2 className="text-4xl font-bold mb-4">
                      {showBookmarks ? '❤️ Bookmarks' : '📰 News Feed'}
                    </h2>

                    {/* Category filter */}
                    <div className="flex gap-2 mb-4 flex-wrap">
                      {['all', 'tech', 'cybersecurity'].map(category => (
                        <button
                          key={category}
                          onClick={() => handleCategoryChange(category)}
                          className={`px-4 py-2 rounded-full transition capitalize font-medium ${
                            selectedCategory === category
                              ? 'bg-blue-500 text-white'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600'
                          }`}
                          disabled={showBookmarks}
                        >
                          #{category}
                        </button>
                      ))}
                    </div>

                    {/* Date range filter */}
                    {!showBookmarks && (
                      <div className="flex gap-2 mb-4 flex-wrap">
                        {['all', '24h', '7d', '30d'].map(range => (
                          <button
                            key={range}
                            onClick={() => {
                              setDateRange(range);
                              setPage(1);
                            }}
                            className={`px-3 py-1 text-sm rounded transition ${
                              dateRange === range
                                ? 'bg-green-500 text-white'
                                : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {range === 'all' ? 'All time' : range}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Sort options */}
                    {!showBookmarks && (
                      <div className="flex gap-2">
                        <select
                          value={sortBy}
                          onChange={(e) => {
                            setSortBy(e.target.value);
                            setPage(1);
                          }}
                          className="px-3 py-1 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 rounded"
                        >
                          <option value="date">Newest first</option>
                          <option value="title">Alphabetical</option>
                        </select>
                      </div>
                    )}
                  </div>

                  {/* Trending topics section */}
                  {!showBookmarks && trendingTopics.length > 0 && (
                    <div className="mb-8 bg-gradient-to-r from-blue-500 to-purple-500 p-6 rounded-lg text-white">
                      <h3 className="font-bold mb-3">🔥 Trending Topics</h3>
                      <div className="flex flex-wrap gap-2">
                        {trendingTopics.map(topic => (
                          <button
                            key={topic}
                            onClick={() => handleKeywordClick(topic)}
                            className={`px-3 py-1 rounded-full text-sm transition ${
                              selectedKeywords.includes(topic)
                                ? 'bg-white text-purple-600 font-bold'
                                : 'bg-white/20 hover:bg-white/30'
                            }`}
                          >
                            {topic}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Articles grid */}
                  {loading && page === 1 ? (
                    <SkeletonLoader count={6} type="card" />
                  ) : displayedNews.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-xl text-slate-500">No articles found</p>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                        {displayedNews.map(article => (
                          <NewsCardOptimized
                            key={article.url}
                            article={article}
                            isBookmarked={bookmarks.some(b => b.url === article.url)}
                            onToggleBookmark={handleToggleBookmark}
                          />
                        ))}
                      </div>

                      {/* Load more for non-bookmarks */}
                      {!showBookmarks && hasMore && (
                        <div className="text-center">
                          <button
                            onClick={handleLoadMore}
                            disabled={loading}
                            className="px-8 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 transition font-medium"
                          >
                            {loading ? 'Loading...' : 'Load More'}
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </main>
              </div>
            </div>
          }
        />

        {/* Article detail page with lazy loading */}
        <Route
          path="/article/:id"
          element={
            <Suspense fallback={
              <div className="min-h-screen flex items-center justify-center">
                <SkeletonLoader count={1} type="detail" />
              </div>
            }>
              <ArticleDetail />
            </Suspense>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default AppOptimized;