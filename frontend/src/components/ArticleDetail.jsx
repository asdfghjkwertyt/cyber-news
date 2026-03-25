import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { getNewsFromDB, addBookmark, removeBookmark, isBookmarked } from '../db';

export default function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    const loadArticle = async () => {
      try {
        const cachedNews = await getNewsFromDB();
        const found = cachedNews.find(a => encodeURIComponent(a.url) === id);
        if (found) {
          setArticle(found);
          const bookmarked = await isBookmarked(found.url);
          setIsBookmarked(bookmarked);
        }
      } catch (err) {
        console.error('Failed to load article:', err);
      }
      setLoading(false);
    };
    loadArticle();
  }, [id]);

  const handleBookmark = async () => {
    if (!article) return;
    try {
      if (isBookmarked) {
        await removeBookmark(article.url);
        setIsBookmarked(false);
      } else {
        await addBookmark(article);
        setIsBookmarked(true);
      }
    } catch (err) {
      console.error('Failed to toggle bookmark:', err);
    }
  };

  const handleShare = async () => {
    if (!article) return;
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

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!article) return <div className="min-h-screen flex items-center justify-center">Article not found</div>;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-700"
          >
            Back to Feed
          </button>
          <button
            onClick={handleShare}
            className="px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-500"
          >
            📤 Share
          </button>
          <button
            onClick={handleBookmark}
            className={`px-4 py-2 rounded-lg ${
              isBookmarked ? 'bg-red-500 text-white' : 'bg-slate-600 text-white'
            } hover:bg-opacity-80`}
          >
            {isBookmarked ? '❤️ Bookmarked' : '🤍 Bookmark'}
          </button>
        </div>
        <article>
          <h1 className="text-4xl font-bold mb-4">{article.title}</h1>
          {article.image && (
            <img
              src={article.image}
              alt={article.title}
              className="w-full h-64 object-cover rounded-lg mb-4"
            />
          )}
          <p className="text-lg text-slate-700 dark:text-slate-300 mb-4">{article.description}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            Published: {new Date(article.publishedAt).toLocaleString()} | Category: {article.category}
          </p>
          <a
            href={article.url}
            target="_blank"
            rel="noreferrer"
            className="inline-block px-6 py-3 bg-slate-900 text-white rounded-lg hover:bg-slate-700"
          >
            Read Full Article
          </a>
        </article>
      </div>
    </div>
  );
}