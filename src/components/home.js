import { icons } from '../core/icons.js';

const CATEGORIES = ['All', 'Science', 'Maths', 'History', 'English', 'Notes', 'Imported'];

export function escapeAttr(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderCoverMarkup(book, extraClass = '') {
  const coverSrc = book.coverDataUrl || book.coverUrl;
  const badgeLabel = book.isCloud
    ? book.offlineCached
      ? `${book.fileType || 'PDF'} • OFFLINE`
      : `${book.fileType || 'PDF'} • CLOUD`
    : book.fileType || 'BOOK';

  if (coverSrc) {
    return `
      <div class="book-cover-3d ${extraClass}" style="background:${book.coverGradient || '#133138'}">
        <img class="book-cover-img" src="${coverSrc}" alt="${escapeAttr(book.title)} cover" />
        <span class="cover-type-badge ${book.isCloud && !book.offlineCached ? 'cloud' : ''}">${escapeAttr(badgeLabel)}</span>
      </div>`;
  }
  return `
    <div class="book-cover-3d ${extraClass}" style="background:${book.coverGradient || 'linear-gradient(155deg,#0f3a4d,#0b2230)'}">
      <span class="cover-type-badge ${book.isCloud && !book.offlineCached ? 'cloud' : ''}">${escapeAttr(badgeLabel)}</span>
      <div class="cover-glyph" style="color:${book.coverAccent || '#5eead4'}">${escapeAttr(book.coverGlyph || book.title?.[0] || 'E')}</div>
      <div class="cover-footer">
        <div class="cover-title-text">${escapeAttr(book.title)}</div>
        <div class="cover-author-text">${escapeAttr(book.author || '')}</div>
      </div>
    </div>`;
}

export function renderHome(state, actions, mode = 'home') {
  const wrap = document.createElement('section');
  const query = (state.searchQuery || '').trim().toLowerCase();
  const activeCat = state.selectedCategory || 'All';
  const sortBy = state.sortBy || 'recent';

  let books = [...state.books];
  if (activeCat === 'Imported') {
    books = books.filter((b) => !b.isSeed);
  } else if (activeCat !== 'All') {
    books = books.filter((b) => (b.category || 'Notes').toLowerCase() === activeCat.toLowerCase());
  }
  if (query) {
    books = books.filter((b) =>
      `${b.title} ${b.author || ''} ${b.category || ''} ${b.subtitle || ''}`
        .toLowerCase()
        .includes(query)
    );
  }

  if (sortBy === 'title') books.sort((a, b) => a.title.localeCompare(b.title));
  else if (sortBy === 'progress')
    books.sort((a, b) => (b.lastPage / Math.max(1, b.totalPages)) - (a.lastPage / Math.max(1, a.totalPages)));
  else books.sort((a, b) => (b.lastReadAt || b.addedAt || 0) - (a.lastReadAt || a.addedAt || 0));

  const continueBook =
    state.books
      .filter((b) => b.lastReadAt)
      .sort((a, b) => b.lastReadAt - a.lastReadAt)[0] || state.books[0];

  const pct = continueBook
    ? Math.min(100, Math.round(((continueBook.lastPage || 1) / Math.max(1, continueBook.totalPages)) * 100))
    : 0;
  const ringCircumference = 2 * Math.PI * 25;
  const ringOffset = ringCircumference * (1 - pct / 100);

  const importedCount = state.books.filter((b) => !b.isSeed).length;

  wrap.innerHTML = `
    <div class="hero-header">
      <div>
        <div class="greeting">${mode === 'library' ? `${state.books.length} Books • ${importedCount} Imported` : 'Hi, Student 👋'}</div>
        <h1 class="page-title">${mode === 'library' ? 'Your Library' : 'My Books'}</h1>
      </div>
      <div class="search-bar">
        ${icons.search(18)}
        <input
          id="estudy-search"
          class="search-input"
          type="search"
          placeholder="Search title, author, or subject…"
          value="${escapeAttr(state.searchQuery || '')}"
          aria-label="Search books"
        />
      </div>
    </div>

    ${
      mode === 'home' && continueBook && !query
        ? `
      <div class="continue-card">
        <div class="continue-cover" style="background:${continueBook.coverGradient || '#0f3a4d'}">
          ${
            continueBook.coverDataUrl
              ? `<img src="${continueBook.coverDataUrl}" alt="${escapeAttr(continueBook.title)}" style="width:100%;height:100%;object-fit:cover;margin:-6px;" />`
              : `<span style="font-family:var(--font-serif);font-size:28px;font-weight:700;color:${continueBook.coverAccent || '#5eead4'}">${escapeAttr(continueBook.coverGlyph || continueBook.title[0])}</span>`
          }
        </div>
        <div style="min-width:0;">
          <div class="continue-label">Continue Reading</div>
          <h2 class="continue-title">${escapeAttr(continueBook.title)}</h2>
          <div class="continue-meta">
            ${escapeAttr(continueBook.author || 'Estudy')} • Page ${continueBook.lastPage || 1} of ${continueBook.totalPages}
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>
        <div class="continue-actions">
          <div class="ring-wrap" aria-label="${pct}% completed">
            <svg width="62" height="62" viewBox="0 0 62 62">
              <circle cx="31" cy="31" r="25" fill="none" stroke="var(--border)" stroke-width="5"/>
              <circle cx="31" cy="31" r="25" fill="none" stroke="var(--accent)" stroke-width="5"
                stroke-linecap="round"
                stroke-dasharray="${ringCircumference.toFixed(1)}"
                stroke-dashoffset="${ringOffset.toFixed(1)}"
                transform="rotate(-90 31 31)"/>
            </svg>
            <span>${pct}%</span>
          </div>
          <button class="btn btn-primary" id="continue-read-btn" data-id="${escapeAttr(continueBook.id)}">
            ${icons.bookOpen(18)}
            <span>Resume Book</span>
          </button>
        </div>
      </div>`
        : ''
    }

    <div class="filter-row">
      <div class="chip-strip" role="tablist" aria-label="Filter by category">
        ${CATEGORIES.map(
          (cat) => `
          <button class="chip ${activeCat === cat ? 'active' : ''}" data-cat="${cat}">
            ${cat}${cat === 'Imported' && importedCount ? ` (${importedCount})` : ''}
          </button>`
        ).join('')}
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        ${
          state.cloudConfig?.owner && state.cloudConfig?.repo
            ? `<button class="btn btn-secondary btn-sm" id="sync-cloud-btn" title="Fetch latest books from GitHub">
                ${icons.refresh(15)}
                <span>Sync Cloud</span>
              </button>`
            : ''
        }
        <select id="sort-books" class="sort-select" aria-label="Sort books">
          <option value="recent" ${sortBy === 'recent' ? 'selected' : ''}>Recently Read</option>
          <option value="title" ${sortBy === 'title' ? 'selected' : ''}>Title A–Z</option>
          <option value="progress" ${sortBy === 'progress' ? 'selected' : ''}>Progress</option>
        </select>
        <button class="btn btn-secondary btn-sm" id="quick-upload-btn">
          ${icons.plus(16)}
          <span>Add PDF / Doc</span>
        </button>
      </div>
    </div>

    ${
      books.length === 0
        ? `
      <div class="empty-state">
        <div style="margin-bottom:10px;color:var(--accent);">${icons.bookOpen(36)}</div>
        <h3 style="margin:0 0 6px;font-family:var(--font-serif);font-size:22px;">No matching books found</h3>
        <p style="margin:0 0 18px;color:var(--text-muted);">Try clearing your search filter or import your own PDF / document.</p>
        <button class="btn btn-primary" id="empty-add-btn">${icons.upload(17)} Import PDF or Document</button>
      </div>`
        : `
      <div class="book-grid">
        ${books
          .map((book) => {
            const p = Math.min(100, Math.round(((book.lastPage || 1) / Math.max(1, book.totalPages)) * 100));
            return `
            <div class="book-card" data-open-details="${escapeAttr(book.id)}" tabindex="0" role="button" aria-label="Open ${escapeAttr(book.title)}">
              ${renderCoverMarkup(book)}
              <div class="book-info-title">${escapeAttr(book.title)}</div>
              <div class="book-info-meta">
                <span>${escapeAttr(book.fileType || 'BOOK')} • ${book.totalPages}p</span>
                <span>${p}%</span>
              </div>
              <div class="book-card-progress"><div style="width:${p}%"></div></div>
            </div>`;
          })
          .join('')}
        <button class="add-book-card" id="grid-add-book-btn" aria-label="Add new PDF or document">
          <div class="add-book-icon">${icons.plus(26)}</div>
          <div style="font-weight:700;color:var(--text);">Add PDF or Document</div>
          <div style="font-size:12.5px;">PDF, DOCX, TXT, MD, HTML — read offline like a real book</div>
        </button>
      </div>`
    }
  `;

  // Wire events
  const searchInput = wrap.querySelector('#estudy-search');
  searchInput?.addEventListener('input', (e) => {
    actions.setSearch(e.target.value);
  });

  wrap.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => actions.setCategory(btn.dataset.cat));
  });

  wrap.querySelector('#sort-books')?.addEventListener('change', (e) => {
    actions.setSort(e.target.value);
  });

  wrap.querySelector('#continue-read-btn')?.addEventListener('click', (e) => {
    const id = e.currentTarget.dataset.id;
    const b = state.books.find((x) => x.id === id);
    if (b) actions.openReader(b.id, b.lastPage || 1);
  });

  wrap.querySelector('#sync-cloud-btn')?.addEventListener('click', () => actions.syncCloudCatalog());
  wrap.querySelector('#quick-upload-btn')?.addEventListener('click', () => actions.navigate('upload'));
  wrap.querySelector('#empty-add-btn')?.addEventListener('click', () => actions.navigate('upload'));
  wrap.querySelector('#grid-add-book-btn')?.addEventListener('click', () => actions.navigate('upload'));

  wrap.querySelectorAll('[data-open-details]').forEach((card) => {
    const open = () => actions.openDetails(card.dataset.openDetails);
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });

  return wrap;
}
