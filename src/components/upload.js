import { icons } from '../core/icons.js';
import { inspectUploadedFile } from '../core/docEngine.js';
import { formatBytes } from '../core/db.js';
import { canAdminPublish } from '../core/githubCloud.js';
import { escapeAttr } from './home.js';

const COVER_SWATCHES = [
  { name: 'Ocean Teal', gradient: 'linear-gradient(155deg, #0f3a4d 0%, #0b2230 58%, #07151f 100%)', accent: '#2dd4bf' },
  { name: 'Royal Blue', gradient: 'linear-gradient(155deg, #1d4e89 0%, #16335b 60%, #0d1f3a 100%)', accent: '#7dd3fc' },
  { name: 'Emerald', gradient: 'linear-gradient(155deg, #0c5f55 0%, #093b37 60%, #06211f 100%)', accent: '#5eead4' },
  { name: 'Forest', gradient: 'linear-gradient(155deg, #1b5e3d 0%, #123e2a 60%, #0b2419 100%)', accent: '#86efac' },
  { name: 'Amber Leather', gradient: 'linear-gradient(155deg, #6b3f1d 0%, #442510 60%, #261409 100%)', accent: '#fcd34d' },
  { name: 'Burgundy', gradient: 'linear-gradient(155deg, #6e283b 0%, #471825 60%, #2a0d15 100%)', accent: '#fda4af' },
];

export function renderUpload(state, actions, editingBook = null) {
  const wrap = document.createElement('section');

  let draft = editingBook
    ? {
        id: editingBook.id,
        title: editingBook.title,
        author: editingBook.author || '',
        category: editingBook.category || 'Notes',
        description: editingBook.description || '',
        fileType: editingBook.fileType || 'PDF',
        totalPages: editingBook.totalPages || 1,
        coverDataUrl: editingBook.coverDataUrl || null,
        coverGradient: editingBook.coverGradient || COVER_SWATCHES[0].gradient,
        coverAccent: editingBook.coverAccent || COVER_SWATCHES[0].accent,
        pages: editingBook.pages || null,
        chapters: (editingBook.chapters || []).map((c) => ({ ...c })),
        file: null,
        fileName: editingBook.fileName || editingBook.title,
        fileSize: editingBook.fileSize || 0,
        isEditing: true,
      }
    : {
        id: null,
        title: '',
        author: '',
        category: 'Notes',
        description: '',
        fileType: 'PDF',
        totalPages: 0,
        coverDataUrl: null,
        coverGradient: COVER_SWATCHES[0].gradient,
        coverAccent: COVER_SWATCHES[0].accent,
        pages: null,
        chapters: [{ id: 'ch-1', title: 'Introduction', page: 1 }],
        file: null,
        fileName: '',
        fileSize: 0,
        isEditing: false,
      };

  let parsing = false;
  let parseError = '';
  let publishing = false;
  let publishStatus = '';
  let publishPct = 0;
  let publishToCloud = Boolean(canAdminPublish(state.cloudConfig));

  const renderInner = () => {
    const ready = draft.isEditing || Boolean(draft.file);
    wrap.innerHTML = `
      <div class="hero-header">
        <div>
          <div class="greeting">${draft.isEditing ? 'Admin Book Setup' : state.adminMode ? 'Admin Publisher Flow' : 'Import to Offline Library'}</div>
          <h1 class="page-title">${draft.isEditing ? 'Edit Book Setup' : 'Add PDF or Document'}</h1>
        </div>
        ${
          draft.isEditing
            ? `<button class="btn btn-secondary btn-sm" id="cancel-edit-btn">${icons.arrowLeft(16)} Cancel</button>`
            : ''
        }
      </div>

      <div class="upload-layout">
        <!-- STEP 5: UPLOAD -->
        <div class="card-panel">
          <div class="section-heading" style="margin-bottom:12px;">
            <span>1. Choose File</span>
            <span style="font-size:12px;color:var(--accent);font-weight:650;">100% Private &amp; Offline</span>
          </div>

          <input id="file-picker-pdf" type="file" accept=".pdf,application/pdf" class="sr-only" />
          <input id="file-picker-doc" type="file" accept=".pdf,.docx,.txt,.md,.markdown,.html,.htm,application/pdf,text/plain,text/markdown,text/html" class="sr-only" />

          <div class="dropzone" id="estudy-dropzone" aria-label="Drop a PDF or document file here">
            <div class="dropzone-icon">${parsing ? '<div class="spinner"></div>' : icons.upload(28)}</div>
            <div style="font-weight:750;font-size:16.5px;margin-bottom:5px;">
              ${parsing ? 'Analyzing pages & chapters…' : 'Drop any PDF or Document here'}
            </div>
            <p style="margin:0 0 14px;font-size:13px;color:var(--text-muted);">
              PDF, DOCX, TXT, Markdown (.md), or HTML • Stored safely on your device
            </p>
            <button type="button" class="btn btn-primary btn-sm" id="browse-any-btn">
              ${icons.plus(16)} Choose File from Device
            </button>
          </div>

          ${
            parseError
              ? `<div style="padding:11px 14px;border-radius:10px;background:var(--danger-soft);border:1px solid rgba(248,113,113,0.35);color:var(--danger);font-size:13px;margin-bottom:14px;">${escapeAttr(parseError)}</div>`
              : ''
          }

          ${
            draft.fileName
              ? `
            <div class="file-summary-pill">
              ${
                draft.coverDataUrl
                  ? `<img class="file-summary-thumb" src="${draft.coverDataUrl}" alt="Cover preview" />`
                  : `<div class="file-summary-thumb" style="display:grid;place-items:center;font-size:11px;font-weight:800;background:${draft.coverGradient};color:#fff;">${escapeAttr(draft.fileType)}</div>`
              }
              <div style="flex:1;min-width:0;">
                <div style="font-weight:700;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeAttr(draft.fileName)}</div>
                <div style="font-size:12px;color:var(--text-muted);">
                  ${escapeAttr(draft.fileType)} • ${draft.totalPages} pages${draft.fileSize ? ` • ${formatBytes(draft.fileSize)}` : ''}
                </div>
              </div>
              <span style="color:var(--accent);">${icons.check(20)}</span>
            </div>`
              : ''
          }

          <div class="file-type-grid">
            <button type="button" class="file-type-card" id="pick-pdf-card">
              <div class="ft-badge" style="background:#dc2626;">PDF</div>
              <div>
                <div style="font-weight:700;font-size:13.5px;">Upload PDF Book</div>
                <div style="font-size:12px;color:var(--text-muted);">Auto cover &amp; TOC</div>
              </div>
            </button>
            <button type="button" class="file-type-card" id="pick-doc-card">
              <div class="ft-badge" style="background:#0284c7;">DOC</div>
              <div>
                <div style="font-weight:700;font-size:13.5px;">Upload Document</div>
                <div style="font-size:12px;color:var(--text-muted);">DOCX, TXT, MD, HTML</div>
              </div>
            </button>
          </div>
        </div>

        <!-- STEP 6: SETUP DETAILS -->
        <div class="card-panel">
          <div class="section-heading" style="margin-bottom:14px;">
            <span>2. Setup Details &amp; Chapters</span>
            <span style="font-size:12px;color:var(--text-muted);font-weight:500;">${ready ? 'Ready to publish' : 'Select a file first'}</span>
          </div>

          <form id="setup-book-form">
            <div class="form-group">
              <label class="form-label" for="setup-title">Book / Document Name</label>
              <input id="setup-title" class="form-control" required placeholder="e.g. Organic Chemistry Notes" value="${escapeAttr(draft.title)}" />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="setup-author">Author / Source</label>
                <input id="setup-author" class="form-control" placeholder="e.g. Prof. Sharma" value="${escapeAttr(draft.author)}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="setup-category">Category</label>
                <select id="setup-category" class="form-control">
                  ${['Science', 'Maths', 'History', 'English', 'Notes']
                    .map((c) => `<option value="${c}" ${draft.category === c ? 'selected' : ''}>${c}</option>`)
                    .join('')}
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="setup-desc">Short Description (Optional)</label>
              <textarea id="setup-desc" rows="2" class="form-control" placeholder="What will you study in this book?">${escapeAttr(draft.description)}</textarea>
            </div>

            <div class="form-group">
              <label class="form-label">Cover Theme ${draft.coverDataUrl ? '(Auto PDF Page 1 thumbnail active)' : ''}</label>
              <div class="swatch-row">
                ${COVER_SWATCHES.map(
                  (sw, idx) => `
                  <button type="button" class="swatch ${draft.coverGradient === sw.gradient ? 'active' : ''}"
                    data-swatch="${idx}" title="${sw.name}" style="background:${sw.gradient}"></button>`
                ).join('')}
              </div>
            </div>

            <div class="form-group" style="margin-top:16px;">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
                <label class="form-label" style="margin:0;">Chapters (with start page)</label>
                <button type="button" class="btn btn-secondary btn-sm" id="add-chapter-btn" style="padding:4px 10px;font-size:12px;">
                  ${icons.plus(14)} Add Chapter
                </button>
              </div>
              <div id="chapters-editor">
                ${draft.chapters
                  .map(
                    (ch, idx) => `
                  <div class="chapter-editor-row" data-ch-row="${idx}">
                    <input type="text" class="form-control ch-title-in" placeholder="Chapter title" value="${escapeAttr(ch.title)}" data-idx="${idx}" />
                    <input type="number" min="1" max="${Math.max(1, draft.totalPages || 999)}" class="form-control ch-page-in" value="${ch.page || 1}" data-idx="${idx}" title="Start page" />
                    <button type="button" class="icon-btn ch-del-btn" style="width:34px;height:34px;" data-idx="${idx}" aria-label="Remove chapter">${icons.trash(14)}</button>
                  </div>`
                  )
                  .join('')}
              </div>
            </div>

            ${
              canAdminPublish(state.cloudConfig)
                ? `
              <div style="padding:12px 14px;border-radius:12px;background:var(--accent-soft);border:1px solid rgba(20,184,166,0.32);margin-top:14px;">
                <label style="display:flex;align-items:center;gap:10px;cursor:pointer;font-size:13.5px;font-weight:650;color:var(--text);">
                  <input type="checkbox" id="publish-cloud-check" ${publishToCloud ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--accent);" />
                  <span style="display:inline-flex;align-items:center;gap:6px;">${icons.cloudUp(16)} Publish to GitHub Cloud (${escapeAttr(state.cloudConfig.owner)}/${escapeAttr(state.cloudConfig.repo)})</span>
                </label>
                <div style="font-size:12px;color:var(--text-muted);margin:4px 0 0 26px;">
                  Uploads PDF &amp; cover to release <code>${escapeAttr(state.cloudConfig.releaseTag || 'books-v1')}</code> and updates <code>books.json</code> automatically.
                </div>
              </div>`
                : `
              <div style="padding:11px 14px;border-radius:12px;background:var(--bg-elevated);border:1px solid var(--border);margin-top:14px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                <span style="font-size:12.5px;color:var(--text-muted);">
                  ${icons.cloud(14)} Want to publish this PDF to all students? Connect GitHub Releases (5 GB+ free, no card).
                </span>
                <button type="button" class="btn btn-secondary btn-sm" id="goto-cloud-settings" style="padding:5px 10px;font-size:12px;">Setup Cloud</button>
              </div>`
            }

            ${
              publishing
                ? `
              <div style="margin-top:14px;">
                <div style="display:flex;justify-content:space-between;font-size:12.5px;color:var(--accent);font-weight:650;margin-bottom:6px;">
                  <span>${escapeAttr(publishStatus || 'Publishing to GitHub Cloud…')}</span>
                  <span>${publishPct}%</span>
                </div>
                <div class="progress-track" style="width:100%;"><div class="progress-fill" style="width:${publishPct}%"></div></div>
              </div>`
                : ''
            }

            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px;">
              <button type="submit" class="btn btn-primary" ${!ready || parsing || publishing ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : ''}>
                ${publishToCloud && canAdminPublish(state.cloudConfig) ? icons.cloudUp(17) : icons.check(17)}
                <span>${publishing ? 'Publishing…' : draft.isEditing ? 'Save Changes' : publishToCloud && canAdminPublish(state.cloudConfig) ? 'Publish to Cloud' : 'Save Locally'}</span>
              </button>
              ${
                !draft.isEditing
                  ? `<button type="button" class="btn btn-secondary" id="save-and-open-btn" ${!ready || parsing || publishing ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : ''}>
                      ${icons.bookOpen(17)} Save &amp; Open Reader
                    </button>`
                  : ''
              }
            </div>
          </form>
        </div>
      </div>
    `;

    wireEvents();
  };

  const syncFormFields = () => {
    const t = wrap.querySelector('#setup-title');
    const a = wrap.querySelector('#setup-author');
    const c = wrap.querySelector('#setup-category');
    const d = wrap.querySelector('#setup-desc');
    if (t) draft.title = t.value;
    if (a) draft.author = a.value;
    if (c) draft.category = c.value;
    if (d) draft.description = d.value;
    wrap.querySelectorAll('.ch-title-in').forEach((inp) => {
      const i = Number(inp.dataset.idx);
      if (draft.chapters[i]) draft.chapters[i].title = inp.value;
    });
    wrap.querySelectorAll('.ch-page-in').forEach((inp) => {
      const i = Number(inp.dataset.idx);
      if (draft.chapters[i]) draft.chapters[i].page = Math.max(1, Number(inp.value) || 1);
    });
  };

  const handleFile = async (file) => {
    if (!file) return;
    parsing = true;
    parseError = '';
    renderInner();
    try {
      const info = await inspectUploadedFile(file);
      draft = {
        ...draft,
        file,
        fileName: file.name,
        fileSize: file.size,
        fileType: info.fileType,
        title: info.title || draft.title,
        author: info.author || draft.author,
        totalPages: info.totalPages,
        coverDataUrl: info.coverDataUrl,
        pages: info.pages,
        chapters: info.chapters,
      };
    } catch (err) {
      console.error(err);
      const detail = err?.message ? ` (${err.message.slice(0, 140)})` : '';
      parseError = `Could not read this file.${detail} Please try a valid PDF, DOCX, TXT, MD, or HTML document.`;
    } finally {
      parsing = false;
      renderInner();
    }
  };

  const submitDraft = async (openImmediately = false) => {
    syncFormFields();
    if (!draft.title.trim()) {
      parseError = 'Please enter a book or document title.';
      renderInner();
      return;
    }
    if (!draft.isEditing && !draft.file) {
      parseError = 'Please choose a PDF or document file first.';
      renderInner();
      return;
    }

    const cleanChapters = draft.chapters
      .filter((c) => c.title.trim())
      .map((c, idx) => ({
        id: c.id || `ch-${idx + 1}-${Date.now()}`,
        title: c.title.trim(),
        page: Math.max(1, Math.min(Math.max(1, draft.totalPages), Number(c.page) || 1)),
      }))
      .sort((a, b) => a.page - b.page);

    const bookId = draft.id || `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const existing = draft.isEditing ? state.books.find((b) => b.id === bookId) : null;

    const bookRecord = {
      ...(existing || {}),
      id: bookId,
      title: draft.title.trim(),
      author: draft.author.trim() || 'Imported',
      category: draft.category || 'Notes',
      description: draft.description.trim(),
      fileType: draft.fileType,
      fileName: draft.fileName,
      fileSize: draft.fileSize,
      totalPages: draft.totalPages,
      lastPage: existing?.lastPage || 1,
      coverDataUrl: draft.coverDataUrl,
      coverGradient: draft.coverGradient,
      coverAccent: draft.coverAccent,
      coverGlyph: (draft.title.trim()[0] || 'E').toUpperCase(),
      pages: draft.pages,
      chapters: cleanChapters.length > 0 ? cleanChapters : [{ id: 'ch-1', title: 'Start Reading', page: 1 }],
      rating: existing?.rating || 5.0,
      isSeed: false,
      addedAt: existing?.addedAt || Date.now(),
      lastReadAt: existing?.lastReadAt || Date.now(),
    };

    if (publishToCloud && canAdminPublish(state.cloudConfig)) {
      publishing = true;
      parseError = '';
      publishStatus = 'Starting GitHub upload…';
      publishPct = 3;
      renderInner();
      try {
        await actions.saveBook(bookRecord, draft.file, openImmediately, {
          publishToCloud: true,
          onCloudProgress: (msg, pct) => {
            publishStatus = msg;
            publishPct = pct;
            renderInner();
          },
        });
      } catch (err) {
        publishing = false;
        parseError = err?.message || 'GitHub upload failed. Check your Token & Repo settings.';
        renderInner();
      }
      return;
    }

    await actions.saveBook(bookRecord, draft.file, openImmediately);
  };

  const wireEvents = () => {
    const pdfInput = wrap.querySelector('#file-picker-pdf');
    const docInput = wrap.querySelector('#file-picker-doc');
    const dropzone = wrap.querySelector('#estudy-dropzone');

    wrap.querySelector('#browse-any-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      docInput?.click();
    });
    dropzone?.addEventListener('click', () => docInput?.click());
    dropzone?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        docInput?.click();
      }
    });
    wrap.querySelector('#pick-pdf-card')?.addEventListener('click', () => pdfInput?.click());
    wrap.querySelector('#pick-doc-card')?.addEventListener('click', () => docInput?.click());

    pdfInput?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      e.target.value = '';
      if (f) handleFile(f);
    });
    docInput?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      e.target.value = '';
      if (f) handleFile(f);
    });

    ['dragenter', 'dragover'].forEach((evt) => {
      dropzone?.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
      });
    });
    ['dragleave', 'drop'].forEach((evt) => {
      dropzone?.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
      });
    });
    dropzone?.addEventListener('drop', (e) => {
      const f = e.dataTransfer?.files?.[0];
      if (f) handleFile(f);
    });

    wrap.querySelectorAll('[data-swatch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncFormFields();
        const sw = COVER_SWATCHES[Number(btn.dataset.swatch)];
        if (sw) {
          draft.coverGradient = sw.gradient;
          draft.coverAccent = sw.accent;
          renderInner();
        }
      });
    });

    wrap.querySelector('#add-chapter-btn')?.addEventListener('click', () => {
      syncFormFields();
      const lastP = draft.chapters[draft.chapters.length - 1]?.page || 1;
      draft.chapters.push({
        id: `ch-${Date.now()}`,
        title: `Chapter ${draft.chapters.length + 1}`,
        page: Math.min(Math.max(1, draft.totalPages || 999), lastP + 1),
      });
      renderInner();
    });

    wrap.querySelectorAll('.ch-del-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncFormFields();
        draft.chapters.splice(Number(btn.dataset.idx), 1);
        renderInner();
      });
    });

    wrap.querySelector('#publish-cloud-check')?.addEventListener('change', (e) => {
      syncFormFields();
      publishToCloud = Boolean(e.target.checked);
      renderInner();
    });
    wrap.querySelector('#goto-cloud-settings')?.addEventListener('click', () => actions.navigate('profile'));

    wrap.querySelector('#setup-book-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      submitDraft(false);
    });
    wrap.querySelector('#save-and-open-btn')?.addEventListener('click', () => submitDraft(true));
    wrap.querySelector('#cancel-edit-btn')?.addEventListener('click', () => actions.openDetails(draft.id));
  };

  renderInner();
  return wrap;
}
