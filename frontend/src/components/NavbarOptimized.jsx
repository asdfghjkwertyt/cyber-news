import React, { memo, useCallback } from 'react';

/**
 * Optimized Navbar component with React.memo
 */
const NavbarOptimized = memo(({
  isDark,
  onToggleDarkMode,
  onOpenBookmarks,
  bookmarkCount = 0,
  searchValue = '',
  onSearchChange,
}) => {
  // Memoized callbacks to prevent unnecessary function recreation
  const handleDarkModeToggle = useCallback(() => {
    onToggleDarkMode();
  }, [onToggleDarkMode]);

  const handleBookmarksClick = useCallback(() => {
    onOpenBookmarks();
  }, [onOpenBookmarks]);

  const handleSearchChange = useCallback((e) => {
    onSearchChange(e.target.value);
  }, [onSearchChange]);

  return (
    <nav className="sticky top-0 z-50 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <span className="text-2xl">📰</span>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white hidden sm:block">
              News Hub
            </h1>
          </div>

          {/* Search bar */}
          <div className="flex-1 max-w-xs">
            <input
              type="text"
              placeholder="Search articles..."
              value={searchValue}
              onChange={handleSearchChange}
              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Search articles"
            />
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            {/* Bookmarks button */}
            <button
              onClick={handleBookmarksClick}
              className="relative p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
              aria-label={`View bookmarks (${bookmarkCount})`}
            >
              <span className="text-xl">❤️</span>
              {bookmarkCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-red-500 rounded-full">
                  {bookmarkCount > 99 ? '99+' : bookmarkCount}
                </span>
              )}
            </button>

            {/* Dark mode toggle */}
            <button
              onClick={handleDarkModeToggle}
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              <span className="text-xl">{isDark ? '☀️' : '🌙'}</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}, (prevProps, nextProps) => {
  // Custom comparison - only re-render if key props change
  return (
    prevProps.isDark === nextProps.isDark &&
    prevProps.bookmarkCount === nextProps.bookmarkCount &&
    prevProps.searchValue === nextProps.searchValue
  );
});

NavbarOptimized.displayName = 'NavbarOptimized';

export default NavbarOptimized;