export default function NewsCard({ article, isBookmarked, onToggleBookmark }) {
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
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(article.url).then(() => {
        alert('Link copied to clipboard!');
      }).catch(err => {
        console.error('Failed to copy:', err);
      });
    }
  };

  return (
    <div className="block bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow hover:shadow-lg transition group">
      <div className="h-48 overflow-hidden relative">
        <img
          src={article.image || 'https://via.placeholder.com/400x240?text=No+Image'}
          alt={article.title}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
        <div className="absolute top-2 right-2 flex gap-2">
          <button
            onClick={handleShare}
            className="p-2 bg-white/80 text-slate-600 rounded-full hover:bg-opacity-100 transition"
          >
            📤
          </button>
          <button
            onClick={handleBookmark}
            className={`p-2 rounded-full ${
              isBookmarked ? 'bg-red-500 text-white' : 'bg-white/80 text-slate-600'
            } hover:bg-opacity-100 transition`}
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
}
