import './core/polyfills.js';
import './styles/main.css';
import { db } from './core/db.js';
import { getSeedBooks } from './core/seedBooks.js';
import { clearDocCache, inspectUploadedFile } from './core/docEngine.js';
import {
  canAdminPublish,
  downloadCloudAsset,
  fetchCloudCatalog,
  isCloudConfigured,
  publishBookToGitHub,
  removeBookFromGitHub,
  verifyAdminConnection,
} from './core/githubCloud.js';
import { icons } from './core/icons.js';
import { renderSplash } from './components/splash.js';
import { renderHome } from './components/home.js';
import { renderDetails } from './components/details.js';
import { renderUpload } from './components/upload.js';
import { renderBookmarks } from './components/bookmarks.js';
import { renderProfile } from './components/profile.js';
import { renderReader } from './components/reader.js';

const appRoot = document.querySelector('#app');

const DEFAULT_SETTINGS = {
  appTheme: 'dark',
  paperMode: 'paper',
  soundEnabled: true,
  spreadMode: true,
  dailyGoal: 15,
};

const DEFAULT_STATS = {
  streak: 3,
  todayPages: 4,
  todayKey: new Date().toISOString().slice(0, 10),
  weeklyPages: [5, 8, 4, 11, 7, 13, 4],
};

const DEFAULT_CLOUD = {
  owner: 'mdushman12',
  repo: 'estudy-books',
  releaseTag: 'books-v1',
  branch: 'main',
  pat: '',
};

const state = {
  view: 'home', // 'home' | 'library' | 'details' | 'upload' | 'edit' | 'bookmarks' | 'profile'
  activeBookId: null,
  books: [],
  bookmarks: [],
  notes: [],
  settings: { ...DEFAULT_SETTINGS },
  stats: { ...DEFAULT_STATS },
  cloudConfig: { ...DEFAULT_CLOUD },
  searchQuery: '',
  selectedCategory: 'All',
  sortBy: 'recent',
  adminMode: false,
};

let readerEl = null;
let toastTimer = null;

function showToast(msg) {
  let el = document.querySelector('#estudy-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'estudy-toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.settings.appTheme || 'dark');
}

async function initData() {
  try {
    const savedSettings = await db.getMeta('settings', null);
    if (savedSettings) state.settings = { ...DEFAULT_SETTINGS, ...savedSettings };
    applyTheme();

    const savedStats = await db.getMeta('stats', null);
    const todayKey = new Date().toISOString().slice(0, 10);
    if (savedStats) {
      state.stats = { ...DEFAULT_STATS, ...savedStats };
      if (state.stats.todayKey !== todayKey) {
        state.stats.todayKey = todayKey;
        state.stats.todayPages = 0;
        await db.setMeta('stats', state.stats);
      }
    }

    const savedCloud = await db.getMeta('cloudConfig', null);
    if (savedCloud) state.cloudConfig = { ...DEFAULT_CLOUD, ...savedCloud };

    const storedBooks = await db.getAllBooks();
    const seeds = getSeedBooks();
    const seedIds = new Set(storedBooks.filter((b) => b.isSeed).map((b) => b.id));

    for (const s of seeds) {
      if (!seedIds.has(s.id)) {
        await db.putBook(s);
        storedBooks.push(s);
      }
    }

    // Check which cloud books already have a cached offline blob in IndexedDB
    for (const b of storedBooks) {
      if (b.isCloud) {
        const rec = await db.getFile(b.id);
        b.offlineCached = Boolean(rec?.blob);
      }
    }

    state.books = storedBooks;
    state.bookmarks = await db.getAllBookmarks();
    state.notes = await db.getAllNotes();
    state.adminMode = await db.getMeta('adminMode', false);

    // Silently refresh remote catalog if GitHub Cloud is configured
    if (isCloudConfigured(state.cloudConfig)) {
      actions.syncCloudCatalog(true).catch(() => {});
    }
  } catch (err) {
    console.error('Estudy IndexedDB init fallback:', err);
    state.books = getSeedBooks();
  }
}

const actions = {
  navigate(view) {
    state.view = view;
    if (view !== 'details' && view !== 'edit') {
      state.activeBookId = null;
    }
    renderApp();
    window.scrollTo({ top: 0, behavior: 'instant' });
  },

  setSearch(q) {
    state.searchQuery = q;
    const container = appRoot.querySelector('#view-container');
    if (!container) return;
    const active = document.activeElement;
    const caret = active?.id === 'estudy-search' ? active.selectionStart : null;
    container.innerHTML = '';
    container.appendChild(renderHome(state, actions, state.view === 'library' ? 'library' : 'home'));
    if (caret !== null) {
      const next = container.querySelector('#estudy-search');
      if (next) {
        next.focus();
        next.setSelectionRange(caret, caret);
      }
    }
  },

  setCategory(cat) {
    state.selectedCategory = cat;
    renderApp();
  },

  setSort(sort) {
    state.sortBy = sort;
    renderApp();
  },

  openDetails(bookId) {
    state.activeBookId = bookId;
    state.view = 'details';
    renderApp();
    window.scrollTo({ top: 0, behavior: 'instant' });
  },

  editBook(bookId) {
    state.activeBookId = bookId;
    state.view = 'edit';
    renderApp();
    window.scrollTo({ top: 0, behavior: 'instant' });
  },

  openReader(bookId, startPage = 1) {
    const book = state.books.find((b) => b.id === bookId);
    if (!book) return;
    if (readerEl) readerEl.remove();
    document.body.style.overflow = 'hidden';
    readerEl = renderReader(book, startPage, state, actions);
    document.body.appendChild(readerEl);
  },

  closeReader(bookId) {
    if (readerEl) {
      readerEl.remove();
      readerEl = null;
    }
    document.body.style.overflow = '';
    if (bookId && state.books.some((b) => b.id === bookId)) {
      state.activeBookId = bookId;
      state.view = 'details';
    }
    renderApp();
  },

  async saveBook(bookRecord, fileBlob, openImmediately = false, options = {}) {
    let finalRecord = { ...bookRecord };
    if (options.publishToCloud && canAdminPublish(state.cloudConfig)) {
      let blobToUpload = fileBlob;
      // Only fetch stored blob for initial upload; skip re-uploading huge PDF when editing metadata only
      if (!blobToUpload && !finalRecord.pdfUrl && finalRecord.id) {
        const stored = await db.getFile(finalRecord.id);
        blobToUpload = stored?.blob || null;
      }
      const cloudEntry = await publishBookToGitHub(
        state.cloudConfig,
        finalRecord,
        blobToUpload,
        options.onCloudProgress
      );
      finalRecord = {
        ...finalRecord,
        ...cloudEntry,
        offlineCached: Boolean(blobToUpload || finalRecord.offlineCached),
        lastPage: finalRecord.lastPage || 1,
        lastReadAt: finalRecord.lastReadAt || Date.now(),
      };
    }

    await db.putBook(finalRecord);
    if (fileBlob) {
      await db.putFile(finalRecord.id, fileBlob, finalRecord.fileName || finalRecord.title, fileBlob.type);
    }

    const idx = state.books.findIndex((b) => b.id === finalRecord.id);
    if (idx >= 0) state.books[idx] = finalRecord;
    else state.books.unshift(finalRecord);

    showToast(
      finalRecord.isCloud && options.publishToCloud
        ? `Published "${finalRecord.title}" to GitHub Cloud!`
        : `Saved "${finalRecord.title}" to Estudy`
    );

    if (openImmediately) {
      actions.openReader(finalRecord.id, 1);
    } else {
      actions.openDetails(finalRecord.id);
    }
  },

  async deleteBook(bookId) {
    const target = state.books.find((b) => b.id === bookId);
    if (target?.isCloud && state.adminMode && canAdminPublish(state.cloudConfig)) {
      try {
        await removeBookFromGitHub(state.cloudConfig, target);
      } catch (err) {
        console.error(err);
        showToast(`Local deleted; cloud remove failed: ${err.message}`);
      }
    }
    clearDocCache(bookId);
    await db.deleteBook(bookId);

    // Remove orphaned bookmarks & notes from IndexedDB as well as memory
    const orphanBookmarks = state.bookmarks.filter((bm) => bm.bookId === bookId);
    const orphanNotes = state.notes.filter((n) => n.bookId === bookId);
    await Promise.all([
      ...orphanBookmarks.map((bm) => db.deleteBookmark(bm.id)),
      ...orphanNotes.map((n) => db.deleteNote(n.id)),
    ]);

    state.books = state.books.filter((b) => b.id !== bookId);
    state.bookmarks = state.bookmarks.filter((bm) => bm.bookId !== bookId);
    state.notes = state.notes.filter((n) => n.bookId !== bookId);
    showToast('Book removed');
    actions.navigate('home');
  },

  async downloadBook(bookId) {
    const book = state.books.find((b) => b.id === bookId);
    const rec = await db.getFile(bookId);
    if (!rec?.blob) {
      showToast('Original file not available for export');
      return;
    }
    const url = URL.createObjectURL(rec.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = rec.name || `${book?.title || 'document'}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Download started');
  },

  async saveCloudConfig(cfg, silent = false) {
    state.cloudConfig = { ...DEFAULT_CLOUD, ...cfg };
    await db.setMeta('cloudConfig', state.cloudConfig);
    if (!silent) {
      showToast('GitHub Cloud settings saved');
      renderApp();
    }
  },

  testCloudConnection: (cfg) => verifyAdminConnection(cfg),

  async syncCloudCatalog(silent = false) {
    if (!isCloudConfigured(state.cloudConfig)) {
      throw new Error('Add GitHub Username and Repo in Profile settings first.');
    }
    const remoteList = await fetchCloudCatalog(state.cloudConfig);
    for (const remote of remoteList) {
      if (!remote?.id || !remote?.title) continue;
      const existing = state.books.find((b) => b.id === remote.id);
      const cachedRec = await db.getFile(remote.id);
      const merged = {
        ...remote,
        isSeed: false,
        isCloud: true,
        pages: existing?.pages || remote.pages || null,
        lastPage: existing?.lastPage || 1,
        lastReadAt: existing?.lastReadAt || 0,
        offlineCached: Boolean(cachedRec?.blob),
      };
      await db.putBook(merged);
      if (existing) {
        Object.assign(existing, merged);
      } else {
        state.books.unshift(merged);
      }
    }
    if (!silent) {
      showToast(`Synced ${remoteList.length} cloud book${remoteList.length === 1 ? '' : 's'}`);
      renderApp();
    }
    return remoteList.length;
  },

  async downloadCloudBook(bookId, onProgress) {
    const book = state.books.find((b) => b.id === bookId);
    if (!book?.pdfUrl) throw new Error('Cloud PDF link missing.');
    const blob = await downloadCloudAsset(book.pdfUrl, onProgress);
    const fileName = book.fileName || `${book.title}.${(book.fileType || 'pdf').toLowerCase()}`;
    await db.putFile(book.id, blob, fileName, blob.type);

    // Non-PDF documents (DOCX, TXT, MD, HTML) need client-side pagination into book pages
    if (book.fileType !== 'PDF' && !book.pages) {
      try {
        const parsed = await inspectUploadedFile(new File([blob], fileName, { type: blob.type }));
        if (parsed?.pages?.length) {
          book.pages = parsed.pages;
          book.totalPages = parsed.totalPages;
          if (!book.chapters?.length && parsed.chapters?.length) {
            book.chapters = parsed.chapters;
          }
        }
      } catch (err) {
        console.error('Failed parsing downloaded document:', err);
      }
    }

    book.offlineCached = true;
    book.fileSize = blob.size || book.fileSize;
    await db.putBook(book);
    showToast(`"${book.title}" saved offline!`);
  },

  async recordProgress(bookId, pageNum) {
    const book = state.books.find((b) => b.id === bookId);
    if (!book) return;
    const prev = book.lastPage || 1;
    book.lastPage = Math.max(1, Math.min(book.totalPages || 1, pageNum));
    book.lastReadAt = Date.now();
    await db.putBook(book);

    if (pageNum !== prev) {
      state.stats.todayPages = (state.stats.todayPages || 0) + 1;
      const dayIdx = (new Date().getDay() + 6) % 7;
      if (!Array.isArray(state.stats.weeklyPages)) state.stats.weeklyPages = [0, 0, 0, 0, 0, 0, 0];
      state.stats.weeklyPages[dayIdx] = (state.stats.weeklyPages[dayIdx] || 0) + 1;
      await db.setMeta('stats', state.stats);
    }
  },

  async toggleBookmark(bookId, page, label = '') {
    const existing = state.bookmarks.find((bm) => bm.bookId === bookId && bm.page === page);
    if (existing) {
      await db.deleteBookmark(existing.id);
      state.bookmarks = state.bookmarks.filter((bm) => bm.id !== existing.id);
      showToast(`Removed bookmark on Page ${page}`);
    } else {
      const bm = {
        id: `bm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        bookId,
        page,
        label: label || `Page ${page}`,
        createdAt: Date.now(),
      };
      await db.putBookmark(bm);
      state.bookmarks.push(bm);
      showToast(`Bookmarked Page ${page}`);
    }
  },

  async deleteBookmark(bmId) {
    await db.deleteBookmark(bmId);
    state.bookmarks = state.bookmarks.filter((bm) => bm.id !== bmId);
    showToast('Bookmark removed');
    renderApp();
  },

  async addNote(bookId, page, text) {
    const note = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      bookId,
      page,
      text,
      createdAt: Date.now(),
    };
    await db.putNote(note);
    state.notes.push(note);
    showToast(`Note saved on Page ${page}`);
  },

  async deleteNote(noteId) {
    await db.deleteNote(noteId);
    state.notes = state.notes.filter((n) => n.id !== noteId);
    showToast('Note deleted');
    if (!readerEl) renderApp();
  },

  async toggleAdmin() {
    state.adminMode = !state.adminMode;
    await db.setMeta('adminMode', state.adminMode);
    showToast(state.adminMode ? 'Admin Publisher Mode ON' : 'Student Mode ON');
    renderApp();
  },

  async toggleAppTheme() {
    state.settings.appTheme = state.settings.appTheme === 'light' ? 'dark' : 'light';
    applyTheme();
    await db.setMeta('settings', state.settings);
    renderApp();
  },

  async updateSetting(key, value) {
    state.settings[key] = value;
    await db.setMeta('settings', state.settings);
    if (key === 'appTheme') applyTheme();
    if (!readerEl) renderApp();
  },

  getStorageUsage: () => db.estimateStorage(),

  replaySplash() {
    const splash = renderSplash(() => {});
    document.body.appendChild(splash);
  },
};

function renderApp() {
  const activeNav =
    state.view === 'details' || state.view === 'home'
      ? 'home'
      : state.view === 'edit'
        ? 'upload'
        : state.view;

  appRoot.innerHTML = `
    <div class="app-shell">
      <header class="topbar">
        <button class="brand-btn" id="brand-home" aria-label="Estudy Home">
          <span class="brand-mark">${icons.bookOpen(20)}</span>
          <span>Estudy</span>
        </button>

        <nav class="desktop-nav" aria-label="Primary navigation">
          <button class="nav-pill ${activeNav === 'home' ? 'active' : ''}" data-nav="home">${icons.home(16)} Home</button>
          <button class="nav-pill ${activeNav === 'library' ? 'active' : ''}" data-nav="library">${icons.library(16)} Library</button>
          <button class="nav-pill ${activeNav === 'upload' ? 'active' : ''}" data-nav="upload">${icons.upload(16)} Add PDF / Doc</button>
          <button class="nav-pill ${activeNav === 'bookmarks' ? 'active' : ''}" data-nav="bookmarks">${icons.bookmark(16)} Study Hub</button>
          <button class="nav-pill ${activeNav === 'profile' ? 'active' : ''}" data-nav="profile">${icons.user(16)} Profile</button>
        </nav>

        <div class="topbar-actions">
          <button class="mode-badge ${state.adminMode ? 'admin' : ''}" id="topbar-mode-toggle" title="Toggle Student / Admin Mode">
            ${icons.shield(14)}
            <span>${state.adminMode ? 'Admin' : 'Student'}</span>
          </button>
          <button class="icon-btn" id="topbar-theme-btn" aria-label="Toggle theme" title="Switch Light/Dark Theme">
            ${state.settings.appTheme === 'light' ? icons.moon(17) : icons.sun(17)}
          </button>
        </div>
      </header>

      <main class="view-container" id="view-container"></main>

      <nav class="bottom-nav" aria-label="Mobile navigation">
        <button class="bnav-item ${activeNav === 'home' ? 'active' : ''}" data-nav="home">
          ${icons.home(20)}<span>Home</span>
        </button>
        <button class="bnav-item ${activeNav === 'library' ? 'active' : ''}" data-nav="library">
          ${icons.library(20)}<span>Books</span>
        </button>
        <button class="bnav-item bnav-add" data-nav="upload" aria-label="Add PDF or document">
          ${icons.plus(24)}
        </button>
        <button class="bnav-item ${activeNav === 'bookmarks' ? 'active' : ''}" data-nav="bookmarks">
          ${icons.bookmark(20)}<span>Saved</span>
        </button>
        <button class="bnav-item ${activeNav === 'profile' ? 'active' : ''}" data-nav="profile">
          ${icons.user(20)}<span>Profile</span>
        </button>
      </nav>
    </div>
  `;

  appRoot.querySelector('#brand-home').addEventListener('click', () => actions.navigate('home'));
  appRoot.querySelector('#topbar-mode-toggle').addEventListener('click', () => actions.toggleAdmin());
  appRoot.querySelector('#topbar-theme-btn').addEventListener('click', () => actions.toggleAppTheme());
  appRoot.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => actions.navigate(btn.dataset.nav));
  });

  const container = appRoot.querySelector('#view-container');
  if (state.view === 'home') {
    container.appendChild(renderHome(state, actions, 'home'));
  } else if (state.view === 'library') {
    container.appendChild(renderHome(state, actions, 'library'));
  } else if (state.view === 'details') {
    const book = state.books.find((b) => b.id === state.activeBookId);
    container.appendChild(renderDetails(book, state, actions));
  } else if (state.view === 'upload') {
    container.appendChild(renderUpload(state, actions));
  } else if (state.view === 'edit') {
    const book = state.books.find((b) => b.id === state.activeBookId);
    container.appendChild(renderUpload(state, actions, book));
  } else if (state.view === 'bookmarks') {
    container.appendChild(renderBookmarks(state, actions));
  } else if (state.view === 'profile') {
    container.appendChild(renderProfile(state, actions));
  }
}

async function boot() {
  const splash = renderSplash(() => {});
  document.body.appendChild(splash);
  await initData();
  renderApp();

  // Register offline PWA service worker on web (not needed inside native Capacitor APK)
  const isNative = Boolean(window.Capacitor?.isNativePlatform?.());
  if (!isNative && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }
}

boot();
