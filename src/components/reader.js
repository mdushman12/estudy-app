import { icons } from '../core/icons.js';
import { playFlipSound } from '../core/flipSound.js';
import { db } from '../core/db.js';
import { renderPdfPageToDataUrl, searchInPdf, searchInHtmlPages } from '../core/docEngine.js';
import { escapeAttr } from './home.js';

export function renderReader(book, initialPage, state, actions) {
  const shell = document.createElement('div');
  shell.className = 'reader-shell';

  const totalPages = Math.max(1, book.totalPages || (book.pages ? book.pages.length : 1));
  let isSingleMode = window.innerWidth < 820 || !state.settings.spreadMode;
  let paperMode = state.settings.paperMode || 'paper';
  let soundEnabled = state.settings.soundEnabled !== false;
  let brightness = 1;
  let zoom = 1;
  let drawerTab = null; // null | 'toc' | 'search' | 'notes'
  let searchQuery = '';
  let searchResults = [];
  let searching = false;
  let isAnimating = false;
  let pdfBlob = null;
  let pdfBlobReady = book.fileType !== 'PDF';
  let destroyed = false;

  // Normalize current anchor page
  const clampPage = (p) => Math.max(1, Math.min(totalPages, p));
  // In two-page spread mode: page 1 sits on the right (cover feel) or pair (1,2), (3,4)...
  // Let's use classic book spread pairing: (1, 2), (3, 4), (5, 6)... so the very first screen shows a rich two-page spread immediately!
  const spreadStart = (p) => {
    const cp = clampPage(p);
    if (isSingleMode) return cp;
    return cp % 2 === 0 ? cp - 1 : cp;
  };

  let currentPage = spreadStart(initialPage || book.lastPage || 1);

  shell.setAttribute('data-paper', paperMode);
  shell.style.setProperty('--reader-brightness', String(brightness));

  const getCurrentChapter = (p) => {
    const chs = [...(book.chapters || [])].sort((a, b) => (a.page || 1) - (b.page || 1));
    let active = chs[0]?.title || book.subtitle || 'Reading';
    for (const c of chs) {
      if ((c.page || 1) <= p) active = c.title;
    }
    return active;
  };

  const isBookmarked = (p) => {
    const endP = isSingleMode ? p : Math.min(totalPages, p + 1);
    return state.bookmarks.some((bm) => bm.bookId === book.id && (bm.page === p || bm.page === endP));
  };

  const pageSlotHtml = (pageNum) => {
    if (!pageNum || pageNum < 1 || pageNum > totalPages) {
      return `<div class="page-inner" style="justify-content:center;align-items:center;opacity:0.35;font-family:var(--font-sans);font-size:12px;">End of Book</div>`;
    }
    if (book.fileType === 'PDF') {
      return `
        <div class="page-inner is-pdf" data-pdf-page="${pageNum}">
          <div class="page-loading"><div class="spinner"></div><span>Rendering page ${pageNum}…</span></div>
        </div>
        <div class="page-footer-num">${pageNum} / ${totalPages}</div>`;
    }
    const content = book.pages?.[pageNum - 1] || `<div class="bp-body"><p>Page ${pageNum}</p></div>`;
    return `
      <div class="page-inner">${content}</div>
      <div class="page-footer-num">${pageNum}</div>`;
  };

  const populatePdfSlots = (root) => {
    if (book.fileType !== 'PDF' || !pdfBlob) return;
    root.querySelectorAll('[data-pdf-page]').forEach(async (slot) => {
      const pNum = Number(slot.dataset.pdfPage);
      if (!pNum || slot.dataset.loaded === '1') return;
      try {
        const rendered = await renderPdfPageToDataUrl(book.id, pdfBlob, pNum, isSingleMode ? 760 : 620);
        if (destroyed || !slot.isConnected) return;
        slot.dataset.loaded = '1';
        slot.innerHTML = `<img class="pdf-page-img" src="${rendered.dataUrl}" alt="Page ${pNum}" draggable="false" />`;
      } catch (err) {
        if (!slot.isConnected) return;
        slot.innerHTML = `<div class="page-loading">Unable to render page ${pNum}</div>`;
        console.error(err);
      }
    });

    // Silently prefetch adjacent pages for instant silky page flips
    const nextPages = [currentPage + 1, currentPage + 2, currentPage + 3, currentPage - 1].filter(
      (p) => p >= 1 && p <= totalPages
    );
    nextPages.forEach((p) => {
      renderPdfPageToDataUrl(book.id, pdfBlob, p, isSingleMode ? 760 : 620).catch(() => {});
    });
  };

  const updateStackThickness = () => {
    const ratio = (currentPage - 1) / Math.max(1, totalPages - 1);
    const leftW = Math.round(2 + ratio * 10);
    const rightW = Math.round(2 + (1 - ratio) * 10);
    const leftStack = shell.querySelector('.book-stack-left');
    const rightStack = shell.querySelector('.book-stack-right');
    if (leftStack) leftStack.style.setProperty('--stack-w', `${leftW}px`);
    if (rightStack) rightStack.style.setProperty('--stack-w', `${rightW}px`);
  };

  const getStep = () => (isSingleMode ? 1 : 2);
  const canPrev = () => currentPage > 1;
  const canNext = () => (isSingleMode ? currentPage < totalPages : currentPage + 1 < totalPages);

  const renderDrawer = () => {
    const existing = shell.querySelector('.reader-drawer');
    if (existing) existing.remove();
    if (!drawerTab) return;

    const drawer = document.createElement('aside');
    drawer.className = 'reader-drawer';
    const bookNotes = state.notes
      .filter((n) => n.bookId === book.id)
      .sort((a, b) => (a.page || 1) - (b.page || 1));
    const bookBookmarks = state.bookmarks
      .filter((b) => b.bookId === book.id)
      .sort((a, b) => (a.page || 1) - (b.page || 1));

    drawer.innerHTML = `
      <div class="drawer-header">
        <div class="drawer-tabs">
          <button class="drawer-tab ${drawerTab === 'toc' ? 'active' : ''}" data-dtab="toc">Chapters</button>
          <button class="drawer-tab ${drawerTab === 'search' ? 'active' : ''}" data-dtab="search">Search</button>
          <button class="drawer-tab ${drawerTab === 'notes' ? 'active' : ''}" data-dtab="notes">Notes</button>
        </div>
        <button class="r-btn" id="close-drawer" aria-label="Close panel">${icons.x(16)}</button>
      </div>
      <div class="drawer-body" id="drawer-content"></div>
    `;

    const body = drawer.querySelector('#drawer-content');
    if (drawerTab === 'toc') {
      const chs = book.chapters || [{ id: 'ch1', title: 'Start Reading', page: 1 }];
      body.innerHTML = chs
        .map(
          (ch, idx) => `
          <button class="drawer-item" data-goto="${ch.page || 1}">
            <div style="font-size:11px;color:#5eead4;font-weight:700;letter-spacing:0.06em;">CHAPTER ${idx + 1} • PAGE ${ch.page || 1}</div>
            <div style="font-weight:650;margin-top:2px;color:#f3ede2;">${escapeAttr(ch.title)}</div>
          </button>`
        )
        .join('');
    } else if (drawerTab === 'search') {
      body.innerHTML = `
        <form id="inbook-search-form" style="display:flex;gap:8px;margin-bottom:6px;">
          <input id="inbook-q" class="form-control" style="background:#0c181b;color:#f3ede2;border-color:rgba(255,255,255,0.16);" placeholder="Find text inside book…" value="${escapeAttr(searchQuery)}" />
          <button type="submit" class="btn btn-primary btn-sm">Find</button>
        </form>
        ${
          searching
            ? `<div style="font-size:13px;color:#8fa6aa;padding:12px;">Searching pages…</div>`
            : searchQuery && searchResults.length === 0
              ? `<div style="font-size:13px;color:#8fa6aa;padding:12px;">No matches found for “${escapeAttr(searchQuery)}”.</div>`
              : searchResults
                  .map(
                    (m) => `
                  <button class="drawer-item" data-goto="${m.page}">
                    <div style="font-size:11.5px;color:#5eead4;font-weight:700;">Page ${m.page}</div>
                    <div style="font-size:12.5px;color:#d6e0de;margin-top:3px;">${escapeAttr(m.snippet)}</div>
                  </button>`
                  )
                  .join('')
        }
      `;
    } else if (drawerTab === 'notes') {
      body.innerHTML = `
        <form id="quick-note-form" style="display:flex;flex-direction:column;gap:8px;margin-bottom:10px;">
          <label style="font-size:12px;color:#8fa6aa;font-weight:600;">Add note for Page ${currentPage}</label>
          <textarea id="quick-note-text" rows="3" class="form-control" style="background:#0c181b;color:#f3ede2;border-color:rgba(255,255,255,0.16);" placeholder="Write key formula, quote, or summary…"></textarea>
          <button type="submit" class="btn btn-primary btn-sm">Save Note on p.${currentPage}</button>
        </form>
        <div style="font-size:11.5px;text-transform:uppercase;letter-spacing:0.1em;color:#8fa6aa;font-weight:700;">Bookmarks (${bookBookmarks.length})</div>
        ${
          bookBookmarks.length === 0
            ? `<div style="font-size:12.5px;color:#789094;">No bookmarks in this book yet.</div>`
            : bookBookmarks
                .map(
                  (bm) => `
                <button class="drawer-item" data-goto="${bm.page}">
                  <div style="font-size:12px;color:#fbbf24;font-weight:700;">Bookmark • Page ${bm.page}</div>
                  <div style="font-size:12.5px;color:#d6e0de;">${escapeAttr(bm.label || getCurrentChapter(bm.page))}</div>
                </button>`
                )
                .join('')
        }
        <div style="font-size:11.5px;text-transform:uppercase;letter-spacing:0.1em;color:#8fa6aa;font-weight:700;margin-top:8px;">Notes (${bookNotes.length})</div>
        ${
          bookNotes.length === 0
            ? `<div style="font-size:12.5px;color:#789094;">No notes saved yet.</div>`
            : bookNotes
                .map(
                  (n) => `
                <div class="drawer-item" style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;">
                  <button style="text-align:left;flex:1;" data-goto="${n.page}">
                    <div style="font-size:12px;color:#5eead4;font-weight:700;">Page ${n.page}</div>
                    <div style="font-size:13px;color:#e4ded3;margin-top:2px;white-space:pre-wrap;">${escapeAttr(n.text)}</div>
                  </button>
                  <button class="r-btn" style="width:28px;height:28px;" data-del-note="${escapeAttr(n.id)}" aria-label="Delete note">${icons.trash(13)}</button>
                </div>`
                )
                .join('')
        }
      `;
    }

    drawer.querySelector('#close-drawer').addEventListener('click', () => {
      drawerTab = null;
      renderDrawer();
      updateTopbarStates();
    });

    drawer.querySelectorAll('[data-dtab]').forEach((t) => {
      t.addEventListener('click', () => {
        drawerTab = t.dataset.dtab;
        renderDrawer();
        updateTopbarStates();
      });
    });

    drawer.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = spreadStart(Number(btn.dataset.goto) || 1);
        jumpToPage(target, target >= currentPage ? 'next' : 'prev');
      });
    });

    drawer.querySelector('#inbook-search-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      searchQuery = drawer.querySelector('#inbook-q').value.trim();
      if (!searchQuery) return;
      searching = true;
      renderDrawer();
      try {
        if (book.fileType === 'PDF' && pdfBlob) {
          searchResults = await searchInPdf(book.id, pdfBlob, searchQuery);
        } else {
          searchResults = searchInHtmlPages(book.pages, searchQuery);
        }
      } finally {
        searching = false;
        renderDrawer();
      }
    });

    drawer.querySelector('#quick-note-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const txt = drawer.querySelector('#quick-note-text').value.trim();
      if (!txt) return;
      await actions.addNote(book.id, currentPage, txt);
      renderDrawer();
    });

    drawer.querySelectorAll('[data-del-note]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await actions.deleteNote(btn.dataset.delNote);
        renderDrawer();
      });
    });

    shell.appendChild(drawer);
  };

  const updateTopbarStates = () => {
    const chLabel = shell.querySelector('#reader-chapter');
    if (chLabel) chLabel.textContent = getCurrentChapter(currentPage);

    const bmBtn = shell.querySelector('#r-bookmark-btn');
    if (bmBtn) {
      const active = isBookmarked(currentPage);
      bmBtn.classList.toggle('bookmarked', active);
      bmBtn.innerHTML = icons.bookmark(17, active);
    }

    const scrubber = shell.querySelector('#page-scrubber');
    if (scrubber) scrubber.value = String(currentPage);

    const label = shell.querySelector('#scrubber-readout');
    const pctLabel = shell.querySelector('#scrubber-pct');
    const maxVisiblePage = isSingleMode ? currentPage : Math.min(totalPages, currentPage + 1);
    if (label) {
      if (isSingleMode || currentPage === totalPages) {
        label.textContent = `Page ${currentPage} / ${totalPages}`;
      } else {
        label.textContent = `Pages ${currentPage}–${maxVisiblePage} / ${totalPages}`;
      }
    }
    if (pctLabel) {
      pctLabel.textContent = `${Math.round((maxVisiblePage / totalPages) * 100)}%`;
    }

    const prevArrow = shell.querySelector('#nav-prev-arrow');
    const nextArrow = shell.querySelector('#nav-next-arrow');
    if (prevArrow) prevArrow.disabled = !canPrev();
    if (nextArrow) nextArrow.disabled = !canNext();

    shell.querySelector('#r-toc-btn')?.classList.toggle('active', drawerTab === 'toc');
    shell.querySelector('#r-search-btn')?.classList.toggle('active', drawerTab === 'search');
    shell.querySelector('#r-notes-btn')?.classList.toggle('active', drawerTab === 'notes');
    shell.querySelector('#r-spread-btn')?.classList.toggle('active', !isSingleMode);
    shell.querySelector('#r-sound-btn')?.classList.toggle('active', soundEnabled);

    updateStackThickness();
  };

  const renderSpreadStatic = () => {
    const spreadEl = shell.querySelector('#book-spread');
    const frameEl = shell.querySelector('#hardcover-frame');
    if (!spreadEl || !frameEl) return;

    spreadEl.className = `book-spread ${isSingleMode ? 'single' : ''}`;
    frameEl.className = `hardcover-frame ${isSingleMode ? 'single' : ''}`;

    if (isSingleMode) {
      spreadEl.innerHTML = `
        <div class="book-page-slot left" id="slot-single">${pageSlotHtml(currentPage)}</div>
        <div class="book-spine-crease"></div>
        <div class="flip-shadow-overlay left" id="flip-shadow"></div>
        <div class="page-turn-zone left" id="zone-prev" title="Previous page"></div>
        <div class="page-turn-zone right" id="zone-next" title="Next page"></div>
        <div class="corner-hint"></div>
      `;
    } else {
      const rightP = currentPage + 1;
      spreadEl.innerHTML = `
        <div class="book-page-slot left" id="slot-left">${pageSlotHtml(currentPage)}</div>
        <div class="book-page-slot right ${rightP > totalPages ? 'empty-blank' : ''}" id="slot-right">${pageSlotHtml(rightP <= totalPages ? rightP : 0)}</div>
        <div class="book-spine-crease"></div>
        <div class="flip-shadow-overlay left" id="flip-shadow-l"></div>
        <div class="flip-shadow-overlay right" id="flip-shadow-r"></div>
        <div class="page-turn-zone left" id="zone-prev" title="Previous spread"></div>
        <div class="page-turn-zone right" id="zone-next" title="Next spread"></div>
        <div class="corner-hint"></div>
      `;
    }

    spreadEl.querySelector('#zone-prev')?.addEventListener('click', () => flip('prev'));
    spreadEl.querySelector('#zone-next')?.addEventListener('click', () => flip('next'));
    populatePdfSlots(spreadEl);
    updateTopbarStates();
  };

  // SILKY 3D SHEET FLIP ANIMATION
  const flip = (dir, overrideTarget = null) => {
    if (isAnimating) return;
    if (dir === 'next' && overrideTarget === null && !canNext()) return;
    if (dir === 'prev' && overrideTarget === null && !canPrev()) return;

    const targetPage =
      overrideTarget !== null
        ? spreadStart(overrideTarget)
        : clampPage(currentPage + (dir === 'next' ? getStep() : -getStep()));

    if (targetPage === currentPage) return;

    const spreadEl = shell.querySelector('#book-spread');
    if (!spreadEl) return;

    isAnimating = true;
    if (soundEnabled) playFlipSound(dir);

    const leaf = document.createElement('div');
    leaf.className = `flip-leaf dir-${dir}`;

    if (isSingleMode) {
      const oldPage = currentPage;
      const shadow = spreadEl.querySelector('#flip-shadow');

      if (dir === 'next') {
        // Put target underneath, flip oldPage away to left
        const slot = spreadEl.querySelector('#slot-single');
        if (slot) slot.innerHTML = pageSlotHtml(targetPage);
        leaf.innerHTML = `
          <div class="flip-face front">${pageSlotHtml(oldPage)}</div>
          <div class="flip-face back" style="background:var(--paper-bg-alt);"></div>
        `;
        leaf.style.transform = 'rotateY(0deg)';
        spreadEl.appendChild(leaf);
        populatePdfSlots(spreadEl);
        if (shadow) shadow.style.opacity = '0.75';

        requestAnimationFrame(() => {
          leaf.classList.add('animating');
          leaf.style.transform = 'rotateY(-155deg)';
          if (shadow) shadow.style.opacity = '0';
        });
      } else {
        // Prev: flip target page back in from left
        leaf.innerHTML = `
          <div class="flip-face front">${pageSlotHtml(targetPage)}</div>
          <div class="flip-face back" style="background:var(--paper-bg-alt);"></div>
        `;
        leaf.style.transform = 'rotateY(-155deg)';
        spreadEl.appendChild(leaf);
        populatePdfSlots(spreadEl);
        if (shadow) shadow.style.opacity = '0.65';

        requestAnimationFrame(() => {
          leaf.classList.add('animating');
          leaf.style.transform = 'rotateY(0deg)';
          if (shadow) shadow.style.opacity = '0';
        });
      }
    } else {
      // TWO-PAGE OPEN BOOK REALISTIC 3D SPREAD FLIP
      const oldLeft = currentPage;
      const oldRight = currentPage + 1;
      const newLeft = targetPage;
      const newRight = targetPage + 1;

      if (dir === 'next') {
        // Immediately show newRight beneath the turning right page
        const rightSlot = spreadEl.querySelector('#slot-right');
        if (rightSlot) rightSlot.innerHTML = pageSlotHtml(newRight <= totalPages ? newRight : 0);

        leaf.innerHTML = `
          <div class="flip-face front">${pageSlotHtml(oldRight <= totalPages ? oldRight : 0)}</div>
          <div class="flip-face back">${pageSlotHtml(newLeft)}</div>
        `;
        leaf.style.transform = 'rotateY(0deg)';
        spreadEl.appendChild(leaf);
        populatePdfSlots(spreadEl);

        const shadowL = spreadEl.querySelector('#flip-shadow-l');
        const shadowR = spreadEl.querySelector('#flip-shadow-r');
        if (shadowR) shadowR.style.opacity = '0.9';

        requestAnimationFrame(() => {
          leaf.classList.add('animating');
          leaf.style.transform = 'rotateY(-180deg)';
          setTimeout(() => {
            if (shadowR) shadowR.style.opacity = '0';
            if (shadowL) shadowL.style.opacity = '0.65';
          }, 220);
          setTimeout(() => {
            if (shadowL) shadowL.style.opacity = '0';
          }, 500);
        });
      } else {
        // Immediately show newLeft beneath the turning left page
        const leftSlot = spreadEl.querySelector('#slot-left');
        if (leftSlot) leftSlot.innerHTML = pageSlotHtml(newLeft);

        leaf.innerHTML = `
          <div class="flip-face front">${pageSlotHtml(oldLeft)}</div>
          <div class="flip-face back">${pageSlotHtml(newRight <= totalPages ? newRight : 0)}</div>
        `;
        leaf.style.transform = 'rotateY(0deg)';
        spreadEl.appendChild(leaf);
        populatePdfSlots(spreadEl);

        const shadowL = spreadEl.querySelector('#flip-shadow-l');
        const shadowR = spreadEl.querySelector('#flip-shadow-r');
        if (shadowL) shadowL.style.opacity = '0.9';

        requestAnimationFrame(() => {
          leaf.classList.add('animating');
          leaf.style.transform = 'rotateY(180deg)';
          setTimeout(() => {
            if (shadowL) shadowL.style.opacity = '0';
            if (shadowR) shadowR.style.opacity = '0.65';
          }, 220);
          setTimeout(() => {
            if (shadowR) shadowR.style.opacity = '0';
          }, 500);
        });
      }
    }

    currentPage = targetPage;
    actions.recordProgress(book.id, currentPage);

    setTimeout(() => {
      leaf.remove();
      isAnimating = false;
      renderSpreadStatic();
    }, 700);
  };

  const jumpToPage = (pageNum, dir = 'next') => {
    const target = spreadStart(pageNum);
    if (target === currentPage) return;
    flip(dir, target);
  };

  // Build Reader Chrome
  shell.innerHTML = `
    <header class="reader-topbar">
      <button class="r-btn" id="r-back-btn" title="Back to book details" aria-label="Close reader">${icons.arrowLeft(18)}</button>
      <div class="reader-title-block">
        <div class="reader-book-title">${escapeAttr(book.title)}</div>
        <div class="reader-chapter-label" id="reader-chapter">${escapeAttr(getCurrentChapter(currentPage))}</div>
      </div>
      <div class="reader-top-actions">
        <button class="r-btn" id="r-toc-btn" title="Chapters">${icons.list(17)}</button>
        <button class="r-btn" id="r-search-btn" title="Search in book">${icons.search(17)}</button>
        <button class="r-btn" id="r-notes-btn" title="Bookmarks & notes">${icons.note(17)}</button>
        <button class="r-btn" id="r-bookmark-btn" title="Bookmark this page">${icons.bookmark(17, isBookmarked(currentPage))}</button>
        <button class="r-btn" id="r-fullscreen-btn" title="Toggle fullscreen">${icons.maximize(17)}</button>
      </div>
    </header>

    <main class="reader-desk" id="reader-desk">
      <button class="reader-nav-arrow prev" id="nav-prev-arrow" aria-label="Previous page">${icons.chevronLeft(24)}</button>
      <div class="book-stage" id="book-stage">
        <div class="hardcover-frame ${isSingleMode ? 'single' : ''}" id="hardcover-frame">
          <div class="book-stack-left"></div>
          <div class="book-spread ${isSingleMode ? 'single' : ''}" id="book-spread"></div>
          <div class="book-stack-right"></div>
        </div>
      </div>
      <button class="reader-nav-arrow next" id="nav-next-arrow" aria-label="Next page">${icons.chevronRight(24)}</button>
    </main>

    <footer class="reader-bottom">
      <div class="scrubber-row">
        <span class="scrubber-label" id="scrubber-readout">Page ${currentPage} / ${totalPages}</span>
        <input id="page-scrubber" class="page-slider" type="range" min="1" max="${totalPages}" value="${currentPage}" aria-label="Jump to page" />
        <span class="scrubber-label" id="scrubber-pct">${Math.round(((isSingleMode ? currentPage : Math.min(totalPages, currentPage + 1)) / totalPages) * 100)}%</span>
      </div>
      <div class="controls-row">
        <div class="pill-group" role="group" aria-label="Paper mode">
          <button class="paper-chip ${paperMode === 'paper' ? 'active' : ''}" data-paper-btn="paper">Paper</button>
          <button class="paper-chip ${paperMode === 'sepia' ? 'active' : ''}" data-paper-btn="sepia">Sepia</button>
          <button class="paper-chip ${paperMode === 'night' ? 'active' : ''}" data-paper-btn="night">Night</button>
        </div>

        <div class="pill-group">
          <button class="r-btn" style="width:32px;height:30px;border:none;" id="zoom-out-btn" title="Zoom out">${icons.zoomOut(16)}</button>
          <span id="zoom-readout" style="font-size:12px;font-weight:650;padding:0 6px;min-width:44px;text-align:center;">100%</span>
          <button class="r-btn" style="width:32px;height:30px;border:none;" id="zoom-in-btn" title="Zoom in">${icons.zoomIn(16)}</button>
        </div>

        <label class="brightness-wrap" title="Reading brightness">
          ${icons.sun(14)}
          <input id="brightness-slider" type="range" min="0.55" max="1.2" step="0.05" value="1" />
        </label>

        <button class="r-btn ${!isSingleMode ? 'active' : ''}" id="r-spread-btn" title="Toggle 1-page / 2-page book view">
          ${isSingleMode ? icons.squarePage(17) : icons.columns(17)}
        </button>

        <button class="r-btn ${soundEnabled ? 'active' : ''}" id="r-sound-btn" title="Toggle page-flip sound">
          ${soundEnabled ? icons.volume(17) : icons.volumeMute(17)}
        </button>

        ${
          !book.isSeed
            ? `<button class="r-btn" id="r-download-btn" title="Download original file">${icons.download(17)}</button>`
            : ''
        }
      </div>
    </footer>
  `;

  // Wire Reader Events
  const closeReader = () => {
    destroyed = true;
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', onResize);
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    actions.closeReader(book.id);
  };

  shell.querySelector('#r-back-btn').addEventListener('click', closeReader);
  shell.querySelector('#nav-prev-arrow').addEventListener('click', () => flip('prev'));
  shell.querySelector('#nav-next-arrow').addEventListener('click', () => flip('next'));

  shell.querySelector('#r-toc-btn').addEventListener('click', () => {
    drawerTab = drawerTab === 'toc' ? null : 'toc';
    renderDrawer();
    updateTopbarStates();
  });
  shell.querySelector('#r-search-btn').addEventListener('click', () => {
    drawerTab = drawerTab === 'search' ? null : 'search';
    renderDrawer();
    updateTopbarStates();
  });
  shell.querySelector('#r-notes-btn').addEventListener('click', () => {
    drawerTab = drawerTab === 'notes' ? null : 'notes';
    renderDrawer();
    updateTopbarStates();
  });

  shell.querySelector('#r-bookmark-btn').addEventListener('click', async () => {
    await actions.toggleBookmark(book.id, currentPage, getCurrentChapter(currentPage));
    updateTopbarStates();
    if (drawerTab === 'notes') renderDrawer();
  });

  shell.querySelector('#r-fullscreen-btn').addEventListener('click', async () => {
    try {
      if (!document.fullscreenElement) {
        await shell.requestFullscreen();
        shell.querySelector('#r-fullscreen-btn').innerHTML = icons.minimize(17);
      } else {
        await document.exitFullscreen();
        shell.querySelector('#r-fullscreen-btn').innerHTML = icons.maximize(17);
      }
    } catch {
      // fullscreen blocked silently
    }
  });

  shell.querySelectorAll('[data-paper-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      paperMode = btn.dataset.paperBtn;
      shell.setAttribute('data-paper', paperMode);
      shell.querySelectorAll('[data-paper-btn]').forEach((b) => b.classList.toggle('active', b === btn));
      actions.updateSetting('paperMode', paperMode);
    });
  });

  const applyZoom = (val) => {
    zoom = Math.max(0.75, Math.min(1.65, Math.round(val * 100) / 100));
    shell.querySelector('#book-stage').style.setProperty('--zoom', String(zoom));
    shell.querySelector('#zoom-readout').textContent = `${Math.round(zoom * 100)}%`;
  };
  shell.querySelector('#zoom-out-btn').addEventListener('click', () => applyZoom(zoom - 0.12));
  shell.querySelector('#zoom-in-btn').addEventListener('click', () => applyZoom(zoom + 0.12));

  shell.querySelector('#brightness-slider').addEventListener('input', (e) => {
    brightness = Number(e.target.value);
    shell.style.setProperty('--reader-brightness', String(brightness));
  });

  shell.querySelector('#r-spread-btn').addEventListener('click', () => {
    isSingleMode = !isSingleMode;
    currentPage = spreadStart(currentPage);
    shell.querySelector('#r-spread-btn').innerHTML = isSingleMode ? icons.squarePage(17) : icons.columns(17);
    actions.updateSetting('spreadMode', !isSingleMode);
    renderSpreadStatic();
  });

  shell.querySelector('#r-sound-btn').addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    shell.querySelector('#r-sound-btn').innerHTML = soundEnabled ? icons.volume(17) : icons.volumeMute(17);
    actions.updateSetting('soundEnabled', soundEnabled);
    updateTopbarStates();
  });

  shell.querySelector('#r-download-btn')?.addEventListener('click', () => actions.downloadBook(book.id));

  shell.querySelector('#page-scrubber').addEventListener('change', (e) => {
    const target = spreadStart(Number(e.target.value) || 1);
    jumpToPage(target, target >= currentPage ? 'next' : 'prev');
  });

  // Touch swipe to flip pages smoothly on phones/tablets
  let touchStartX = null;
  let touchStartY = null;
  const desk = shell.querySelector('#reader-desk');
  desk.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });
  desk.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    touchStartX = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) flip('next');
      else flip('prev');
    }
  }, { passive: true });

  // Keyboard shortcuts
  const onKeyDown = (e) => {
    const tag = e.target?.tagName?.toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault();
      flip('next');
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      flip('prev');
    } else if (e.key === 'Escape') {
      if (drawerTab) {
        drawerTab = null;
        renderDrawer();
        updateTopbarStates();
      } else {
        closeReader();
      }
    } else if (e.key.toLowerCase() === 'b') {
      actions.toggleBookmark(book.id, currentPage, getCurrentChapter(currentPage)).then(updateTopbarStates);
    }
  };
  window.addEventListener('keydown', onKeyDown);

  const onResize = () => {
    const shouldSingle = window.innerWidth < 820;
    if (shouldSingle && !isSingleMode) {
      isSingleMode = true;
      renderSpreadStatic();
    }
  };
  window.addEventListener('resize', onResize);

  // Load PDF blob if needed and render initial spread
  renderSpreadStatic();
  if (book.fileType === 'PDF' && !pdfBlobReady) {
    db.getFile(book.id).then((rec) => {
      if (destroyed) return;
      if (rec?.blob) {
        pdfBlob = rec.blob;
        pdfBlobReady = true;
        populatePdfSlots(shell);
      } else {
        shell.querySelectorAll('[data-pdf-page]').forEach((el) => {
          el.innerHTML = `<div class="page-loading">PDF file missing from local storage.</div>`;
        });
      }
    });
  }

  return shell;
}
