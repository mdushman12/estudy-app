import { icons } from '../core/icons.js';
import { formatBytes } from '../core/db.js';
import { escapeAttr, renderCoverMarkup } from './home.js';

export function renderDetails(book, state, actions) {
  const wrap = document.createElement('section');
  if (!book) {
    wrap.innerHTML = `<div class="empty-state"><p>Book not found.</p><button class="btn btn-primary" id="go-home">Back to Library</button></div>`;
    wrap.querySelector('#go-home').addEventListener('click', () => actions.navigate('home'));
    return wrap;
  }

  const needsDownload = Boolean(book.isCloud && book.pdfUrl && !book.offlineCached);
  const pct = Math.min(100, Math.round(((book.lastPage || 1) / Math.max(1, book.totalPages)) * 100));
  const bookBookmarks = state.bookmarks.filter((bm) => bm.bookId === book.id);
  const bookNotes = state.notes.filter((n) => n.bookId === book.id);
  const canManage = !book.isSeed || state.adminMode;
  const chapters = Array.isArray(book.chapters) && book.chapters.length > 0
    ? book.chapters
    : [{ id: 'ch1', title: 'Start Reading', page: 1 }];

  wrap.innerHTML = `
    <div class="back-row">
      <button class="btn btn-secondary btn-sm" id="back-to-lib">
        ${icons.arrowLeft(16)} <span>Back</span>
      </button>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${
          !book.isSeed && !needsDownload
            ? `<button class="btn btn-secondary btn-sm" id="download-book-btn">${icons.download(16)} <span>Export File</span></button>`
            : ''
        }
        ${
          canManage && !book.isSeed
            ? `<button class="btn btn-secondary btn-sm" id="edit-book-btn">${icons.edit(16)} <span>Edit Setup</span></button>
               <button class="btn btn-danger btn-sm" id="delete-book-btn">${icons.trash(16)} <span>Delete</span></button>`
            : ''
        }
      </div>
    </div>

    <div class="details-hero">
      <div class="details-cover">${renderCoverMarkup(book)}</div>
      <div>
        <div class="greeting">
          ${escapeAttr(book.category || 'Book')} • ${escapeAttr(book.fileType || 'PDF')}
          ${book.isCloud ? ` • ${book.offlineCached ? 'Saved Offline' : 'GitHub Cloud'}` : ''}
        </div>
        <h1 class="details-title">${escapeAttr(book.title)}</h1>
        <div class="details-author">by ${escapeAttr(book.author || 'Unknown Author')}</div>

        <div class="meta-pills">
          <span class="meta-pill star">${icons.star(14)} ${book.rating || '4.8'}</span>
          <span class="meta-pill">${icons.file(14)} ${book.totalPages} Pages</span>
          <span class="meta-pill">${icons.list(14)} ${chapters.length} ${chapters.length === 1 ? 'Chapter' : 'Chapters'}</span>
          <span class="meta-pill">${icons.bookmark(14, bookBookmarks.length > 0)} ${bookBookmarks.length} Saved</span>
          ${book.fileSize ? `<span class="meta-pill">${formatBytes(book.fileSize)}</span>` : ''}
          <span class="meta-pill">${pct}% Read</span>
        </div>

        <p class="details-desc">${escapeAttr(book.description || 'Open this document in Estudy’s realistic 3D flipbook reader with chapters, night mode, zoom, and offline bookmarks.')}</p>

        <div id="cloud-dl-progress" style="display:none;margin-bottom:16px;max-width:420px;">
          <div style="display:flex;justify-content:space-between;font-size:12.5px;color:var(--accent);font-weight:650;margin-bottom:6px;">
            <span id="cloud-dl-status">Downloading for offline reading…</span>
            <span id="cloud-dl-pct">0%</span>
          </div>
          <div class="progress-track" style="width:100%;"><div class="progress-fill" id="cloud-dl-fill" style="width:0%"></div></div>
        </div>

        <div class="details-actions">
          ${
            needsDownload
              ? `<button class="btn btn-primary" id="cloud-download-read-btn">
                  ${icons.download(18)}
                  <span>Download Offline &amp; Read</span>
                </button>`
              : `<button class="btn btn-primary" id="start-reading-btn">
                  ${icons.bookOpen(18)}
                  <span>${(book.lastPage || 1) > 1 ? `Continue Reading (p.${book.lastPage})` : 'Read Like a Book'}</span>
                </button>
                <button class="btn btn-secondary" id="read-from-start-btn">
                  ${icons.play(16)}
                  <span>Start from Page 1</span>
                </button>`
          }
        </div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:1fr;gap:24px;">
      <div>
        <div class="section-heading">
          <span>Chapters &amp; Sections</span>
          <span style="font-size:13px;color:var(--text-muted);font-weight:500;">Tap any chapter to flip right to it</span>
        </div>
        <div class="chapter-list">
          ${chapters
            .map(
              (ch, i) => `
            <button class="chapter-item" data-jump-page="${ch.page || 1}">
              <div class="chapter-num">${i + 1}</div>
              <div class="chapter-body">
                <div class="chapter-title">${escapeAttr(ch.title)}</div>
                <div class="chapter-sub">Starts at Page ${ch.page || 1}${ch.pages ? ` • ${ch.pages} ${ch.pages === 1 ? 'page' : 'pages'}` : ''}</div>
              </div>
              <span style="color:var(--text-muted);">${icons.chevronRight(18)}</span>
            </button>`
            )
            .join('')}
        </div>
      </div>

      ${
        bookBookmarks.length > 0 || bookNotes.length > 0
          ? `
        <div>
          <h2 class="section-heading">Your Bookmarks &amp; Notes</h2>
          <div class="item-list">
            ${bookBookmarks
              .map(
                (bm) => `
              <div class="saved-item">
                <div>
                  <div style="font-weight:650;">${escapeAttr(bm.label || `Page ${bm.page}`)}</div>
                  <div style="font-size:12.5px;color:var(--text-muted);">Bookmark • Page ${bm.page}</div>
                </div>
                <button class="btn btn-secondary btn-sm" data-jump-page="${bm.page}">Open</button>
              </div>`
              )
              .join('')}
            ${bookNotes
              .map(
                (n) => `
              <div class="saved-item">
                <div>
                  <div style="font-weight:650;">Page ${n.page} Note</div>
                  <div style="font-size:13px;color:var(--text-muted);margin-top:2px;">${escapeAttr(n.text)}</div>
                </div>
                <button class="btn btn-secondary btn-sm" data-jump-page="${n.page}">Open</button>
              </div>`
              )
              .join('')}
          </div>
        </div>`
          : ''
      }
    </div>
  `;

  const triggerCloudDownload = async (jumpPage = 1) => {
    const box = wrap.querySelector('#cloud-dl-progress');
    const fill = wrap.querySelector('#cloud-dl-fill');
    const pctEl = wrap.querySelector('#cloud-dl-pct');
    const statusEl = wrap.querySelector('#cloud-dl-status');
    const btn = wrap.querySelector('#cloud-download-read-btn');
    if (btn) btn.disabled = true;
    if (box) box.style.display = 'block';
    try {
      await actions.downloadCloudBook(book.id, (p) => {
        if (fill) fill.style.width = `${p}%`;
        if (pctEl) pctEl.textContent = `${p}%`;
      });
      if (statusEl) statusEl.textContent = 'Saved offline! Opening book…';
      actions.openReader(book.id, jumpPage);
    } catch (err) {
      if (statusEl) statusEl.textContent = err.message || 'Download failed.';
      if (btn) btn.disabled = false;
    }
  };

  wrap.querySelector('#back-to-lib').addEventListener('click', () => actions.navigate('home'));
  wrap.querySelector('#cloud-download-read-btn')?.addEventListener('click', () => triggerCloudDownload(book.lastPage || 1));
  wrap.querySelector('#start-reading-btn')?.addEventListener('click', () => actions.openReader(book.id, book.lastPage || 1));
  wrap.querySelector('#read-from-start-btn')?.addEventListener('click', () => actions.openReader(book.id, 1));
  wrap.querySelectorAll('[data-jump-page]').forEach((el) => {
    el.addEventListener('click', () => {
      const target = Number(el.dataset.jumpPage) || 1;
      if (needsDownload) triggerCloudDownload(target);
      else actions.openReader(book.id, target);
    });
  });
  wrap.querySelector('#download-book-btn')?.addEventListener('click', () => actions.downloadBook(book.id));
  wrap.querySelector('#edit-book-btn')?.addEventListener('click', () => actions.editBook(book.id));
  wrap.querySelector('#delete-book-btn')?.addEventListener('click', () => {
    const cloudNote =
      book.isCloud && state.adminMode && state.cloudConfig?.pat
        ? ' This will also remove it from GitHub Cloud books.json and Releases.'
        : '';
    if (confirm(`Delete "${book.title}"?${cloudNote}`)) {
      actions.deleteBook(book.id);
    }
  });

  return wrap;
}
