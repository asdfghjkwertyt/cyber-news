import { openDB } from 'idb';

const DB_NAME = 'newsApp';
const DB_VERSION = 1;

export const initDB = async () => {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('news')) {
        const newsStore = db.createObjectStore('news', { keyPath: 'url' });
        newsStore.createIndex('timestamp', 'timestamp');
      }
      if (!db.objectStoreNames.contains('bookmarks')) {
        db.createObjectStore('bookmarks', { keyPath: 'url' });
      }
    },
  });
};

export const saveNewsToDB = async (news) => {
  const db = await initDB();
  const tx = db.transaction('news', 'readwrite');
  const store = tx.objectStore('news');

  for (const article of news) {
    article.timestamp = Date.now();
    await store.put(article);
  }

  await tx.done;
};

export const getNewsFromDB = async () => {
  const db = await initDB();
  const store = db.transaction('news').objectStore('news');
  const index = store.index('timestamp');
  return index.getAll();
};

export const addBookmark = async (article) => {
  const db = await initDB();
  await db.add('bookmarks', article);
};

export const removeBookmark = async (url) => {
  const db = await initDB();
  await db.delete('bookmarks', url);
};

export const getBookmarks = async () => {
  const db = await initDB();
  return db.getAll('bookmarks');
};

export const isBookmarked = async (url) => {
  const db = await initDB();
  const bookmark = await db.get('bookmarks', url);
  return !!bookmark;
};