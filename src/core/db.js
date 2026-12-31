// IndexedDB storage for Estudy — persists uploaded PDFs, DOCX, TXT/MD docs, metadata, bookmarks, notes, and reading stats

const DB_NAME = 'estudy_library_db';
const DB_VERSION = 1;

let dbPromise = null;

export function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('books')) {
        db.createObjectStore('books', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('files')) {
        db.createObjectStore('files', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('bookmarks')) {
        db.createObjectStore('bookmarks', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('notes')) {
        db.createObjectStore('notes', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta', { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function tx(storeName, mode, fn) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, mode);
    const store = transaction.objectStore(storeName);
    let result;
    const req = fn(store);
    if (req) {
      req.onsuccess = () => {
        result = req.result;
      };
      req.onerror = () => reject(req.error);
    }
    transaction.oncomplete = () => resolve(result);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

export const db = {
  getAllBooks: () => tx('books', 'readonly', (s) => s.getAll()),
  getBook: (id) => tx('books', 'readonly', (s) => s.get(id)),
  putBook: (book) => tx('books', 'readwrite', (s) => s.put(book)),
  deleteBook: async (id) => {
    await tx('books', 'readwrite', (s) => s.delete(id));
    await tx('files', 'readwrite', (s) => s.delete(id));
  },

  putFile: (id, blob, name, type) =>
    tx('files', 'readwrite', (s) => s.put({ id, blob, name, type, savedAt: Date.now() })),
  getFile: (id) => tx('files', 'readonly', (s) => s.get(id)),

  getAllBookmarks: () => tx('bookmarks', 'readonly', (s) => s.getAll()),
  putBookmark: (bm) => tx('bookmarks', 'readwrite', (s) => s.put(bm)),
  deleteBookmark: (id) => tx('bookmarks', 'readwrite', (s) => s.delete(id)),

  getAllNotes: () => tx('notes', 'readonly', (s) => s.getAll()),
  putNote: (note) => tx('notes', 'readwrite', (s) => s.put(note)),
  deleteNote: (id) => tx('notes', 'readwrite', (s) => s.delete(id)),

  getMeta: async (key, fallback = null) => {
    const row = await tx('meta', 'readonly', (s) => s.get(key));
    return row ? row.value : fallback;
  },
  setMeta: (key, value) => tx('meta', 'readwrite', (s) => s.put({ key, value })),

  async estimateStorage() {
    if (navigator.storage && navigator.storage.estimate) {
      const est = await navigator.storage.estimate();
      return { used: est.usage || 0, quota: est.quota || 0 };
    }
    return { used: 0, quota: 0 };
  },
};

export function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
