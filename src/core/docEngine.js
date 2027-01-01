import './polyfills.js';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import pdfWorkerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import mammoth from 'mammoth';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

async function readFileBuffer(file) {
  if (typeof file.arrayBuffer === 'function') {
    try {
      return await file.arrayBuffer();
    } catch {
      // Fall back to FileReader for certain Android content:// URIs
    }
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error('Failed reading file from device.'));
    reader.readAsArrayBuffer(file);
  });
}

function isPdfMagicBytes(bytes) {
  if (!bytes || bytes.length < 5) return false;
  // Check "%PDF-" anywhere in the first 1024 bytes
  const limit = Math.min(bytes.length - 4, 1024);
  for (let i = 0; i <= limit; i++) {
    if (
      bytes[i] === 0x25 && // %
      bytes[i + 1] === 0x50 && // P
      bytes[i + 2] === 0x44 && // D
      bytes[i + 3] === 0x46 && // F
      bytes[i + 4] === 0x2d // -
    ) {
      return true;
    }
  }
  return false;
}

async function openPdfSafely(bytes) {
  // Pass a fresh copy because pdf.js may transfer/detach the underlying buffer on worker attempts
  const tryOpen = (data, extraOpts = {}) =>
    pdfjsLib.getDocument({
      data: data.slice(),
      useSystemFonts: true,
      isEvalSupported: false,
      ...extraOpts,
    }).promise;

  try {
    return await tryOpen(bytes);
  } catch (err) {
    if (err?.name === 'PasswordException') {
      throw new Error('This PDF is password-protected. Unlock it first before importing.');
    }
    // Fallback for Android WebViews that fail spawning ES module workers
    if (!globalThis.pdfjsWorker) {
      try {
        const workerMod = await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs');
        globalThis.pdfjsWorker = workerMod;
      } catch {
        // continue to direct retry
      }
    }
    try {
      return await tryOpen(bytes, { disableWorker: true });
    } catch (err2) {
      if (err2?.name === 'PasswordException') {
        throw new Error('This PDF is password-protected. Unlock it first before importing.');
      }
      throw new Error(err2?.message || err?.message || 'Unable to parse PDF file.');
    }
  }
}

// LRU cache for open PDFDocumentProxy instances & rendered page data URLs
const pdfDocCache = new Map();
const pageImgCache = new Map(); // key: `${bookId}:${pageNum}:${scaleBucket}`
const MAX_IMG_CACHE = 40;

function cachePageImage(key, value) {
  if (pageImgCache.has(key)) {
    pageImgCache.delete(key);
  }
  pageImgCache.set(key, value);
  if (pageImgCache.size > MAX_IMG_CACHE) {
    const oldest = pageImgCache.keys().next().value;
    pageImgCache.delete(oldest);
  }
}

async function destroyPdfDoc(pdf) {
  try {
    if (typeof pdf?.destroy === 'function') await pdf.destroy();
    else if (typeof pdf?.loadingTask?.destroy === 'function') await pdf.loadingTask.destroy();
    else if (typeof pdf?.cleanup === 'function') await pdf.cleanup();
  } catch {
    // ignore cleanup failures
  }
}

export function clearDocCache(bookId) {
  if (bookId) {
    const doc = pdfDocCache.get(bookId);
    if (doc) {
      destroyPdfDoc(doc);
      pdfDocCache.delete(bookId);
    }
    for (const k of [...pageImgCache.keys()]) {
      if (k.startsWith(`${bookId}:`)) pageImgCache.delete(k);
    }
  } else {
    for (const d of pdfDocCache.values()) destroyPdfDoc(d);
    pdfDocCache.clear();
    pageImgCache.clear();
  }
}

export function detectFileType(file) {
  const name = (file.name || '').toLowerCase();
  const mime = (file.type || '').toLowerCase();
  if (name.endsWith('.pdf') || mime === 'application/pdf' || mime.includes('pdf')) return 'PDF';
  if (name.endsWith('.docx') || mime.includes('wordprocessingml')) return 'DOCX';
  if (name.endsWith('.md') || name.endsWith('.markdown')) return 'MD';
  if (name.endsWith('.html') || name.endsWith('.htm') || mime === 'text/html') return 'HTML';
  if (name.endsWith('.txt') || mime.startsWith('text/')) return 'TXT';
  return 'DOC';
}

export async function inspectUploadedFile(file) {
  let fileType = detectFileType(file);
  const titleGuess = (file.name || 'Untitled Document')
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Sniff magic bytes when extension/MIME is missing on Android content:// pickers
  let preloadedBuffer = null;
  if (fileType === 'PDF' || fileType === 'DOC') {
    preloadedBuffer = await readFileBuffer(file);
    const headBytes = new Uint8Array(preloadedBuffer);
    if (fileType === 'DOC' && isPdfMagicBytes(headBytes)) {
      fileType = 'PDF';
    }
  }

  if (fileType === 'PDF') {
    const buffer = preloadedBuffer || (await readFileBuffer(file));
    const pdf = await openPdfSafely(new Uint8Array(buffer));
    const totalPages = pdf.numPages;

    // Generate cover thumbnail from page 1
    let coverDataUrl = null;
    try {
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 1 });
      const targetW = 360;
      const scale = Math.min(2, targetW / viewport.width);
      const vp = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(vp.width);
      canvas.height = Math.ceil(vp.height);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#faf6ee';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      coverDataUrl = canvas.toDataURL('image/jpeg', 0.84);
    } catch {
      coverDataUrl = null;
    }

    // Attempt to read metadata
    let author = '';
    let metaTitle = '';
    try {
      const meta = await pdf.getMetadata();
      author = (meta?.info?.Author || '').trim();
      metaTitle = (meta?.info?.Title || '').trim();
    } catch {
      // ignore metadata errors
    }

    // Auto-extract PDF outline / Table of Contents as chapters
    let chapters = [];
    try {
      const outline = await pdf.getOutline();
      if (Array.isArray(outline) && outline.length > 0) {
        for (const item of outline.slice(0, 24)) {
          let pageNum = 1;
          if (item.dest) {
            const dest =
              typeof item.dest === 'string' ? await pdf.getDestination(item.dest) : item.dest;
            if (Array.isArray(dest) && dest[0]) {
              const idx = await pdf.getPageIndex(dest[0]);
              pageNum = idx + 1;
            }
          }
          chapters.push({
            id: `ch-${chapters.length + 1}-${Date.now()}`,
            title: (item.title || `Chapter ${chapters.length + 1}`).trim(),
            page: Math.max(1, Math.min(totalPages, pageNum)),
          });
        }
      }
    } catch {
      // ignore outline extraction issues
    }

    if (chapters.length === 0) {
      const chunk = Math.max(1, Math.ceil(totalPages / Math.min(5, Math.max(1, totalPages))));
      for (let p = 1; p <= totalPages; p += chunk) {
        chapters.push({
          id: `ch-${chapters.length + 1}`,
          title: p === 1 ? 'Start Reading' : `Section ${chapters.length + 1}`,
          page: p,
        });
        if (chapters.length >= 6) break;
      }
    }

    await destroyPdfDoc(pdf);
    return {
      fileType,
      title: metaTitle || titleGuess,
      author: author || 'Imported PDF',
      totalPages,
      coverDataUrl,
      chapters,
      pages: null, // rendered dynamically from blob
      plainPages: null,
    };
  }

  // Non-PDF documents: DOCX, MD, TXT, HTML
  let html = '';
  if (fileType === 'DOCX') {
    const buffer = await readFileBuffer(file);
    const result = await mammoth.convertToHtml({ arrayBuffer: buffer });
    html = result.value || '<p>(Empty document)</p>';
  } else {
    const text = await file.text();
    if (fileType === 'HTML') {
      const parser = new DOMParser();
      const doc = parser.parseFromString(text, 'text/html');
      doc.querySelectorAll('script, style, iframe, object').forEach((el) => el.remove());
      html = doc.body?.innerHTML || escapeHtml(text);
    } else if (fileType === 'MD') {
      html = markdownToHtml(text);
    } else {
      html = textToHtml(text);
    }
  }

  const { pages, chapters } = paginateHtmlIntoBook(html, titleGuess);
  return {
    fileType,
    title: titleGuess,
    author: 'Imported Document',
    totalPages: pages.length,
    coverDataUrl: null,
    chapters,
    pages,
  };
}

export async function getPdfDocument(bookId, blob) {
  if (pdfDocCache.has(bookId)) {
    return pdfDocCache.get(bookId);
  }
  const buffer = await readFileBuffer(blob);
  const pdf = await openPdfSafely(new Uint8Array(buffer));
  pdfDocCache.set(bookId, pdf);
  return pdf;
}

export async function renderPdfPageToDataUrl(bookId, blob, pageNum, targetWidth = 760) {
  const bucket = Math.round(targetWidth / 120) * 120;
  const cacheKey = `${bookId}:${pageNum}:${bucket}`;
  if (pageImgCache.has(cacheKey)) {
    return pageImgCache.get(cacheKey);
  }
  const pdf = await getPdfDocument(bookId, blob);
  const safePage = Math.max(1, Math.min(pdf.numPages, pageNum));
  const page = await pdf.getPage(safePage);
  const baseVp = page.getViewport({ scale: 1 });
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min(2.6, (bucket * dpr) / baseVp.width);
  const vp = page.getViewport({ scale });

  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(vp.width);
  canvas.height = Math.ceil(vp.height);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({ canvasContext: ctx, viewport: vp }).promise;
  const result = {
    dataUrl: canvas.toDataURL('image/jpeg', 0.9),
    width: baseVp.width,
    height: baseVp.height,
    aspect: baseVp.width / baseVp.height,
  };
  cachePageImage(cacheKey, result);
  return result;
}

export async function searchInPdf(bookId, blob, query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const pdf = await getPdfDocument(bookId, blob);
  const matches = [];
  const limit = Math.min(pdf.numPages, 120);
  for (let p = 1; p <= limit; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const text = content.items.map((it) => it.str).join(' ');
    const idx = text.toLowerCase().indexOf(q);
    if (idx !== -1) {
      const start = Math.max(0, idx - 35);
      const end = Math.min(text.length, idx + q.length + 55);
      matches.push({
        page: p,
        snippet: (start > 0 ? '…' : '') + text.slice(start, end).trim() + (end < text.length ? '…' : ''),
      });
      if (matches.length >= 25) break;
    }
  }
  return matches;
}

export function searchInHtmlPages(pages, query) {
  const q = query.trim().toLowerCase();
  if (!q || !Array.isArray(pages)) return [];
  const matches = [];
  pages.forEach((html, i) => {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    const text = (tmp.textContent || '').replace(/\s+/g, ' ').trim();
    const idx = text.toLowerCase().indexOf(q);
    if (idx !== -1) {
      const start = Math.max(0, idx - 35);
      const end = Math.min(text.length, idx + q.length + 55);
      matches.push({
        page: i + 1,
        snippet: (start > 0 ? '…' : '') + text.slice(start, end).trim() + (end < text.length ? '…' : ''),
      });
    }
  });
  return matches;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function textToHtml(text) {
  const paras = text.replace(/\r\n/g, '\n').split(/\n{2,}/);
  return paras
    .map((p) => {
      const trimmed = p.trim();
      if (!trimmed) return '';
      if (/^(chapter\s+\d+|section\s+\d+|\d+\.\s+[A-Z])/i.test(trimmed) && trimmed.length < 90) {
        return `<h2>${escapeHtml(trimmed)}</h2>`;
      }
      return `<p>${escapeHtml(trimmed).replace(/\n/g, '<br/>')}</p>`;
    })
    .filter(Boolean)
    .join('\n');
}

function markdownToHtml(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let inList = false;

  const inline = (s) =>
    escapeHtml(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code>$1</code>');

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      if (inList) {
        out.push('</ul>');
        inList = false;
      }
      continue;
    }
    if (line.startsWith('# ')) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<h1>${inline(line.slice(2))}</h1>`);
    } else if (line.startsWith('## ')) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<h2>${inline(line.slice(3))}</h2>`);
    } else if (line.startsWith('### ')) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<h3>${inline(line.slice(4))}</h3>`);
    } else if (/^[-*•]\s+/.test(line)) {
      if (!inList) { out.push('<ul>'); inList = true; }
      out.push(`<li>${inline(line.replace(/^[-*•]\s+/, ''))}</li>`);
    } else if (line.startsWith('> ')) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<blockquote>${inline(line.slice(2))}</blockquote>`);
    } else {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<p>${inline(line)}</p>`);
    }
  }
  if (inList) out.push('</ul>');
  return out.join('\n');
}

function paginateHtmlIntoBook(html, title) {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = html;
  const blocks = Array.from(wrapper.children);
  if (blocks.length === 0 && wrapper.textContent.trim()) {
    const p = document.createElement('p');
    p.textContent = wrapper.textContent.trim();
    blocks.push(p);
  }

  const pages = [
    `<div class="bp-title-page">
      <div class="bp-kicker">ESTUDY IMPORTED DOCUMENT</div>
      <div class="bp-emblem" style="color:#0d9488;">¶</div>
      <h2>${escapeHtml(title)}</h2>
      <p class="bp-sub">Formatted for Book Reading</p>
      <div class="bp-rule"></div>
      <p class="bp-meta">Auto-paginated by Estudy Engine</p>
    </div>`,
  ];

  const chapters = [];
  const MAX_CHARS = 780;
  let currentHtml = '';
  let currentLen = 0;

  const flush = () => {
    if (currentHtml.trim()) {
      pages.push(`<div class="bp-body">${currentHtml}</div>`);
      currentHtml = '';
      currentLen = 0;
    }
  };

  for (const el of blocks) {
    const tag = el.tagName.toLowerCase();
    const textLen = (el.textContent || '').trim().length;
    if (textLen === 0) continue;

    if (tag === 'h1' || tag === 'h2') {
      if (currentLen > 180) flush();
      chapters.push({
        id: `doc-ch-${chapters.length + 1}`,
        title: el.textContent.trim().slice(0, 60),
        page: pages.length + 1,
      });
    }

    if (currentLen + textLen > MAX_CHARS && currentLen > 120) {
      flush();
    }

    // Split extremely long paragraphs so every page stays clean and airy
    if (textLen > 1100 && tag === 'p') {
      const words = el.textContent.trim().split(/\s+/);
      let chunk = '';
      for (const w of words) {
        if (chunk.length + w.length > MAX_CHARS - 80) {
          currentHtml += `<p>${escapeHtml(chunk)}</p>`;
          flush();
          chunk = w;
        } else {
          chunk = chunk ? `${chunk} ${w}` : w;
        }
      }
      if (chunk) {
        currentHtml += `<p>${escapeHtml(chunk)}</p>`;
        currentLen += chunk.length;
      }
    } else {
      const safe = el.outerHTML
        .replace(/on\w+="[^"]*"/gi, '')
        .replace(/on\w+='[^']*'/gi, '');
      currentHtml += safe;
      currentLen += textLen;
    }
  }
  flush();

  if (chapters.length === 0) {
    chapters.push({ id: 'doc-ch-1', title: 'Beginning', page: Math.min(2, pages.length) });
  }

  return { pages, chapters };
}
