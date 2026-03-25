// Common English stopwords to filter out
const STOPWORDS = new Set([
  'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
  'an', 'a', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has',
  'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might',
  'must', 'can', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it',
  'we', 'they', 'me', 'him', 'her', 'us', 'them', 'my', 'your', 'his', 'its',
  'our', 'their', 'what', 'which', 'who', 'when', 'where', 'why', 'how', 'all',
  'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no',
  'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'just',
  'now', 'here', 'there', 'then', 'once', 'as', 'if', 'because', 'while',
  'after', 'before', 'above', 'below', 'up', 'down', 'out', 'off', 'over',
  'under', 'again', 'further', 'then', 'once', 'here', 'there', 'when',
  'where', 'why', 'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most',
  'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so',
  'than', 'too', 'very'
]);

/**
 * Extracts trending topics (keywords) from article titles
 * @param {Array} articles - Array of article objects with title property
 * @param {number} topN - Number of top keywords to return (default: 10)
 * @returns {Array} Array of {word: string, count: number} objects, sorted by frequency
 */
export function extractTrendingTopics(articles, topN = 10) {
  if (!articles || !Array.isArray(articles)) {
    return [];
  }

  // Extract all titles and combine them
  const allTitles = articles
    .map(article => article.title)
    .filter(title => title && typeof title === 'string')
    .join(' ');

  // Split into words, normalize, and filter
  const words = allTitles
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ') // Remove punctuation
    .split(/\s+/)
    .filter(word => word.length > 2) // Remove very short words
    .filter(word => !STOPWORDS.has(word)) // Remove stopwords
    .filter(word => !/^\d+$/.test(word)); // Remove pure numbers

  // Count word frequencies
  const wordCount = {};
  words.forEach(word => {
    wordCount[word] = (wordCount[word] || 0) + 1;
  });

  // Convert to array and sort by frequency
  const sortedWords = Object.entries(wordCount)
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, topN);

  return sortedWords;
}

/**
 * Capitalizes the first letter of each word in a string
 * @param {string} str - Input string
 * @returns {string} Title case string
 */
export function toTitleCase(str) {
  return str.replace(/\w\S*/g, (txt) =>
    txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
  );
}