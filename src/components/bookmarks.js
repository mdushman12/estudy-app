import { icons } from '../core/icons.js';
import { escapeAttr } from './home.js';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function renderBookmarks(state, actions) {
  const wrap = document.createElement('section');
  const totalPagesRead = state.books.reduce((acc, b) => acc + Math.max(0, (b.lastPage || 1) - 1), 0);
  const weekly = state.stats?.weeklyPages || [4, 7, 3, 9, 6, 11, 5];
  const maxBar = Math.max(6, ...weekly);
  const streak = state.stats?.streak || 1;
  const goal = state.settings?.dailyGoal || 15;
  const todayPages = state.stats?.todayPages || 0;
  const goalPct = Math.min(100, Math.round((todayPages / Math.max(1, goal)) * 100));

  const sortedBookmarks = [...state.bookmarks].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const sortedNotes = [...state.notes].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  wrap.innerHTML = `
    <div class="hero-header">
      <div>
        <div class="greeting">Study Hub</div>
        <h1 class="page-title">Bookmarks &amp; Progress</h1>
      </div>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label" style="display:flex;align-items:center;gap:6px;color:var(--amber);">${icons.flame(16)} Reading Streak</div>
        <div class="stat-value">${streak} Day${streak === 1 ? '' : 's'}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Today’s Goal (${goalPct}%)</div>
        <div class="stat-value">${todayPages} / ${goal}p</div>
        <div class="progress-track" style="margin-top:8px;"><div class="progress-fill" style="width:${goalPct}%"></div></div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Pages Explored</div>
        <div class="stat-value">${totalPagesRead}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Bookmarks &amp; Notes</div>
        <div class="stat-value">${sortedBookmarks.length + sortedNotes.length}</div>
      </div>
    </div>

    <div class="card-panel" style="margin-bottom:24px;">
      <div class="section-heading" style="margin-bottom:4px;">
        <span>Weekly Page Flips</span>
        <span style="font-size:12.5px;color:var(--text-muted);font-weight:500;">Offline study log</span>
      </div>
      <div class="weekly-bars">
        ${weekly
          .map(
            (val, i) => `
          <div class="w-bar-col">
            <span style="font-size:11px;color:var(--text-muted);">${val}</span>
            <div class="w-bar" style="height:${Math.max(8, Math.round((val / maxBar) * 86))}%"></div>
            <span class="w-bar-day">${DAYS[i]}</span>
          </div>`
          )
          .join('')}
      </div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:22px;">
      <div>
        <h2 class="section-heading">Saved Bookmarks (${sortedBookmarks.length})</h2>
        ${
          sortedBookmarks.length === 0
            ? `<div class="empty-state" style="padding:32px 18px;">
                 <div style="color:var(--amber);margin-bottom:6px;">${icons.bookmark(28)}</div>
                 <div style="font-weight:650;">No bookmarks yet</div>
                 <p style="color:var(--text-muted);font-size:13px;margin:4px 0 0;">Tap the bookmark icon while reading any PDF or book page.</p>
               </div>`
            : `<div class="item-list">
                ${sortedBookmarks
                  .map((bm) => {
                    const book = state.books.find((b) => b.id === bm.bookId);
                    if (!book) return '';
                    return `
                    <div class="saved-item">
                      <div style="min-width:0;">
                        <div style="font-weight:700;">${escapeAttr(book.title)}</div>
                        <div style="font-size:12.5px;color:var(--text-muted);">${escapeAttr(bm.label || `Page ${bm.page}`)} • Page ${bm.page}</div>
                      </div>
                      <div style="display:flex;gap:6px;">
                        <button class="btn btn-primary btn-sm" data-open-bm="${escapeAttr(book.id)}" data-page="${bm.page}">Flip to p.${bm.page}</button>
                        <button class="icon-btn" style="width:32px;height:32px;" data-del-bm="${escapeAttr(bm.id)}" aria-label="Remove bookmark">${icons.trash(14)}</button>
                      </div>
                    </div>`;
                  })
                  .join('')}
               </div>`
        }
      </div>

      <div>
        <h2 class="section-heading">Study Notes (${sortedNotes.length})</h2>
        ${
          sortedNotes.length === 0
            ? `<div class="empty-state" style="padding:32px 18px;">
                 <div style="color:var(--accent);margin-bottom:6px;">${icons.note(28)}</div>
                 <div style="font-weight:650;">No notes yet</div>
                 <p style="color:var(--text-muted);font-size:13px;margin:4px 0 0;">Capture quick revision notes directly inside the reader drawer.</p>
               </div>`
            : `<div class="item-list">
                ${sortedNotes
                  .map((n) => {
                    const book = state.books.find((b) => b.id === n.bookId);
                    if (!book) return '';
                    return `
                    <div class="saved-item" style="align-items:flex-start;">
                      <div style="min-width:0;">
                        <div style="font-weight:700;">${escapeAttr(book.title)} <span style="color:var(--accent);font-size:12px;">• p.${n.page}</span></div>
                        <div style="font-size:13.5px;color:var(--text-muted);margin-top:4px;white-space:pre-wrap;">${escapeAttr(n.text)}</div>
                      </div>
                      <div style="display:flex;gap:6px;">
                        <button class="btn btn-secondary btn-sm" data-open-bm="${escapeAttr(book.id)}" data-page="${n.page}">Open</button>
                        <button class="icon-btn" style="width:32px;height:32px;" data-del-note="${escapeAttr(n.id)}" aria-label="Delete note">${icons.trash(14)}</button>
                      </div>
                    </div>`;
                  })
                  .join('')}
               </div>`
        }
      </div>
    </div>
  `;

  wrap.querySelectorAll('[data-open-bm]').forEach((btn) => {
    btn.addEventListener('click', () => actions.openReader(btn.dataset.openBm, Number(btn.dataset.page) || 1));
  });
  wrap.querySelectorAll('[data-del-bm]').forEach((btn) => {
    btn.addEventListener('click', () => actions.deleteBookmark(btn.dataset.delBm));
  });
  wrap.querySelectorAll('[data-del-note]').forEach((btn) => {
    btn.addEventListener('click', () => actions.deleteNote(btn.dataset.delNote));
  });

  return wrap;
}
