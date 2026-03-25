import React, { memo } from 'react';

/**
 * Optimized NewsCard component with React.memo to prevent unnecessary re-renders
 */
const NewsCard = memo(({ article, isBookmarked, onToggleBookmark }) => {
  const handleBookmark = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleBookmark(article);
  };

  const handleShare = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (navigator.share) {
      try {
        await navigator.share({
          title: article.title,
          text: article.description,
          url: article.url,
        });
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      navigator.clipboard.writeText(article.url).then(() => {
        alert('Link copied to clipboard!');
      }).catch(err => {
        console.error('Failed to copy:', err);
      });
    }
  };

  return (
    <div className="block bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow hover:shadow-lg transition group">
      <div className="h-48 overflow-hidden relative bg-slate-200 dark:bg-slate-700">
        {article.image ? (
          <img
            src={article.image}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
            loading="lazy" // Native lazy loading
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400">
            No image
          </div>
        )}
        <div className="absolute top-2 right-2 flex gap-2">
          <button
            onClick={handleShare}
            className="p-2 bg-white/80 text-slate-600 rounded-full hover:bg-opacity-100 transition"
            aria-label="Share article"
          >
            📤
          </button>
          <button
            onClick={handleBookmark}
            className={`p-2 rounded-full ${
              isBookmarked ? 'bg-red-500 text-white' : 'bg-white/80 text-slate-600'
            } hover:bg-opacity-100 transition`}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
          >
            {isBookmarked ? '❤️' : '🤍'}
          </button>
        </div>
      </div>
      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        className="block p-4"
      >
        <div className="text-xs uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-300 mb-1">
          {article.category}
        </div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2 line-clamp-2">{article.title}</h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-3 line-clamp-3">{article.description}</p>
        <div className="text-xs text-slate-500 dark:text-slate-400">{new Date(article.publishedAt).toLocaleString()}</div>
      </a>
    </div>
  );
}, (prevProps, nextProps) => {
  // Custom comparison - only re-render if article or bookmark status changes
  return (
    prevProps.article.url === nextProps.article.url &&
    prevProps.isBookmarked === nextProps.isBookmarked
  );
});

NewsCard.displayName = 'NewsCard';

export default NewsCard;