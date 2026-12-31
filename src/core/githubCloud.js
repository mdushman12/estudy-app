// GitHub Releases + books.json Cloud Client for Estudy
// - Students need ZERO token: read books.json via jsDelivr/Raw & download PDFs directly (cached offline in IndexedDB).
// - Admin keeps a fine-grained PAT strictly on their own device (IndexedDB local meta) — NEVER hardcoded in source code!

const API_BASE = 'https://api.github.com';

export function slugifyFilename(name = 'book') {
  return (
    String(name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 56) || 'book'
  );
}

export function dataUrlToBlob(dataUrl) {
  if (!dataUrl || !dataUrl.startsWith('data:')) return null;
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/data:([^;]+)/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

function authHeaders(pat) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (pat) headers.Authorization = `Bearer ${pat.trim()}`;
  return headers;
}

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function base64ToUtf8(b64) {
  const clean = b64.replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function isCloudConfigured(cfg) {
  return Boolean(cfg && cfg.owner?.trim() && cfg.repo?.trim());
}

export function canAdminPublish(cfg) {
  return Boolean(isCloudConfigured(cfg) && cfg.pat?.trim());
}

// Fetch public books.json catalog for students (zero token required)
export async function fetchCloudCatalog(cfg) {
  if (!isCloudConfigured(cfg)) {
    throw new Error('GitHub owner and repo name are required.');
  }
  const owner = encodeURIComponent(cfg.owner.trim());
  const repo = encodeURIComponent(cfg.repo.trim());
  const branch = encodeURIComponent((cfg.branch || 'main').trim());
  const bust = `?t=${Date.now()}`;

  const urls = [
    `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/books.json${bust}`,
    `https://cdn.jsdelivr.net/gh/${owner}/${repo}@${branch}/books.json${bust}`,
  ];

  let lastError = null;
  for (const url of urls) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (res.status === 404) return [];
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      if (!text.trim()) return [];
      const json = JSON.parse(text);
      return Array.isArray(json) ? json : Array.isArray(json.books) ? json.books : [];
    } catch (err) {
      lastError = err;
    }
  }
  throw new Error(`Could not load books.json: ${lastError?.message || 'Network error'}`);
}

// Download a remote PDF/doc asset with live progress %
export async function downloadCloudAsset(url, onProgress) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Download failed (HTTP ${res.status}). Check URL or network.`);
  }
  const total = Number(res.headers.get('content-length')) || 0;
  if (!res.body || !res.body.getReader) {
    const blob = await res.blob();
    onProgress?.(100);
    return blob;
  }

  const reader = res.body.getReader();
  const chunks = [];
  let loaded = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    if (total > 0) {
      onProgress?.(Math.min(99, Math.round((loaded / total) * 100)));
    } else {
      onProgress?.(Math.min(95, Math.round(loaded / (1024 * 50))));
    }
  }
  onProgress?.(100);
  const type = res.headers.get('content-type') || 'application/pdf';
  return new Blob(chunks, { type });
}

// Test Admin token & repository access
export async function verifyAdminConnection(cfg) {
  if (!isCloudConfigured(cfg)) {
    throw new Error('Enter GitHub Username and Repository Name first.');
  }
  const owner = encodeURIComponent(cfg.owner.trim());
  const repo = encodeURIComponent(cfg.repo.trim());
  const res = await fetch(`${API_BASE}/repos/${owner}/${repo}`, {
    headers: authHeaders(cfg.pat),
  });
  if (res.status === 401) throw new Error('Invalid GitHub Token (401 Unauthorized).');
  if (res.status === 404) throw new Error(`Repository "${cfg.owner}/${cfg.repo}" not found.`);
  if (!res.ok) throw new Error(`GitHub API error (HTTP ${res.status}).`);
  const data = await res.json();
  return {
    fullName: data.full_name,
    isPrivate: data.private,
    canPush: Boolean(data.permissions?.push),
    defaultBranch: data.default_branch || 'main',
  };
}

// Find existing release by tag or create it automatically
export async function ensureRelease(cfg) {
  const owner = encodeURIComponent(cfg.owner.trim());
  const repo = encodeURIComponent(cfg.repo.trim());
  const tag = (cfg.releaseTag || 'books-v1').trim();
  const branch = (cfg.branch || 'main').trim();

  const getRes = await fetch(`${API_BASE}/repos/${owner}/${repo}/releases/tags/${encodeURIComponent(tag)}`, {
    headers: authHeaders(cfg.pat),
  });
  if (getRes.ok) return getRes.json();

  if (getRes.status !== 404) {
    throw new Error(`Failed checking release "${tag}" (HTTP ${getRes.status}).`);
  }

  const createRes = await fetch(`${API_BASE}/repos/${owner}/${repo}/releases`, {
    method: 'POST',
    headers: {
      ...authHeaders(cfg.pat),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      tag_name: tag,
      target_commitish: branch,
      name: `Estudy Books (${tag})`,
      body: 'PDF books & covers managed by Estudy Admin Publisher.',
      draft: false,
      prerelease: false,
    }),
  });
  if (!createRes.ok) {
    const errText = await createRes.text().catch(() => '');
    throw new Error(`Could not create release "${tag}" (HTTP ${createRes.status}). ${errText}`);
  }
  return createRes.json();
}

// Delete an existing asset on a release by filename (used before re-upload or on delete)
async function deleteAssetByName(cfg, release, fileName) {
  const match = (release.assets || []).find((a) => a.name === fileName);
  if (!match) return;
  const owner = encodeURIComponent(cfg.owner.trim());
  const repo = encodeURIComponent(cfg.repo.trim());
  await fetch(`${API_BASE}/repos/${owner}/${repo}/releases/assets/${match.id}`, {
    method: 'DELETE',
    headers: authHeaders(cfg.pat),
  });
}

// Upload PDF or cover image binary to a GitHub Release with live progress %
export async function uploadReleaseAsset(cfg, release, blob, fileName, contentType, onProgress) {
  await deleteAssetByName(cfg, release, fileName);

  const uploadBase = String(release.upload_url || '').replace(/\{.*$/, '');
  if (!uploadBase) throw new Error('Release upload URL missing from GitHub response.');
  const targetUrl = `${uploadBase}?name=${encodeURIComponent(fileName)}`;

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', targetUrl, true);
    xhr.setRequestHeader('Authorization', `Bearer ${cfg.pat.trim()}`);
    xhr.setRequestHeader('Accept', 'application/vnd.github+json');
    xhr.setRequestHeader('Content-Type', contentType || blob.type || 'application/octet-stream');

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.min(99, Math.round((e.loaded / e.total) * 100)));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100);
        try {
          resolve(JSON.parse(xhr.responseText));
        } catch {
          reject(new Error('Invalid JSON response from GitHub asset upload.'));
        }
      } else {
        reject(new Error(`Asset upload failed (HTTP ${xhr.status}). ${xhr.responseText?.slice(0, 160) || ''}`));
      }
    };

    xhr.onerror = () => {
      reject(
        new Error(
          'Network/CORS error while uploading to uploads.github.com. On Android APK (Capacitor) this works directly; in desktop browsers you may need a CORS proxy or GitHub web upload.'
        )
      );
    };

    xhr.send(blob);
  });
}

// Read & update books.json on the repository via Contents API
export async function updateBooksJson(cfg, updaterFn, commitMessage = 'Update Estudy books catalog') {
  const owner = encodeURIComponent(cfg.owner.trim());
  const repo = encodeURIComponent(cfg.repo.trim());
  const branch = (cfg.branch || 'main').trim();

  let currentList = [];
  let sha = undefined;

  const getRes = await fetch(`${API_BASE}/repos/${owner}/${repo}/contents/books.json?ref=${encodeURIComponent(branch)}`, {
    headers: authHeaders(cfg.pat),
  });

  if (getRes.ok) {
    const fileData = await getRes.json();
    sha = fileData.sha;
    try {
      const parsed = JSON.parse(base64ToUtf8(fileData.content || '[]'));
      currentList = Array.isArray(parsed) ? parsed : [];
    } catch {
      currentList = [];
    }
  } else if (getRes.status !== 404) {
    throw new Error(`Could not read books.json (HTTP ${getRes.status}).`);
  }

  const nextList = updaterFn(currentList);
  const encoded = utf8ToBase64(JSON.stringify(nextList, null, 2));

  const putRes = await fetch(`${API_BASE}/repos/${owner}/${repo}/contents/books.json`, {
    method: 'PUT',
    headers: {
      ...authHeaders(cfg.pat),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: commitMessage,
      content: encoded,
      branch,
      ...(sha ? { sha } : {}),
    }),
  });

  if (!putRes.ok) {
    const errText = await putRes.text().catch(() => '');
    throw new Error(`Could not update books.json (HTTP ${putRes.status}). ${errText}`);
  }
  return nextList;
}

// Complete one-click Admin publish: PDF + Cover + books.json
export async function publishBookToGitHub(cfg, bookRecord, fileBlob, onStatus) {
  if (!canAdminPublish(cfg)) {
    throw new Error('Connect GitHub Repo & Admin Token in Profile settings first.');
  }

  onStatus?.('Connecting to GitHub Release…', 5);
  const release = await ensureRelease(cfg);

  const extMatch = (bookRecord.fileName || '').match(/\.([a-z0-9]+)$/i);
  const ext = extMatch ? extMatch[1].toLowerCase() : (bookRecord.fileType || 'pdf').toLowerCase();
  const baseSlug = `${slugifyFilename(bookRecord.title)}-${bookRecord.id.slice(-5)}`;
  const assetName = `${baseSlug}.${ext}`;

  let fileUrl = bookRecord.pdfUrl || '';
  if (fileBlob) {
    onStatus?.(`Uploading ${bookRecord.fileType || 'PDF'} to GitHub Releases…`, 10);
    const uploaded = await uploadReleaseAsset(
      cfg,
      release,
      fileBlob,
      assetName,
      fileBlob.type || 'application/octet-stream',
      (pct) => {
        onStatus?.(`Uploading book… ${pct}%`, 10 + Math.round(pct * 0.68));
      }
    );
    fileUrl = uploaded.browser_download_url;
  }

  let coverUrl = bookRecord.coverUrl || '';
  if (!coverUrl && bookRecord.coverDataUrl) {
    const coverBlob = dataUrlToBlob(bookRecord.coverDataUrl);
    if (coverBlob) {
      onStatus?.('Uploading cover thumbnail…', 82);
      const coverUploaded = await uploadReleaseAsset(
        cfg,
        release,
        coverBlob,
        `${baseSlug}-cover.jpg`,
        coverBlob.type || 'image/jpeg'
      );
      coverUrl = coverUploaded.browser_download_url;
    }
  }

  const catalogEntry = {
    id: bookRecord.id,
    title: bookRecord.title,
    author: bookRecord.author,
    category: bookRecord.category,
    description: bookRecord.description || '',
    fileType: bookRecord.fileType,
    fileName: assetName,
    fileSize: bookRecord.fileSize || fileBlob?.size || 0,
    totalPages: bookRecord.totalPages,
    coverGradient: bookRecord.coverGradient,
    coverAccent: bookRecord.coverAccent,
    coverGlyph: bookRecord.coverGlyph,
    coverUrl: coverUrl || null,
    pdfUrl: fileUrl,
    chapters: bookRecord.chapters || [],
    rating: bookRecord.rating || 5.0,
    addedAt: bookRecord.addedAt || Date.now(),
    releaseTag: cfg.releaseTag || 'books-v1',
    isCloud: true,
  };

  onStatus?.('Publishing to books.json catalog…', 92);
  await updateBooksJson(
    cfg,
    (list) => {
      const idx = list.findIndex((item) => item.id === catalogEntry.id);
      if (idx >= 0) {
        const copy = [...list];
        copy[idx] = catalogEntry;
        return copy;
      }
      return [catalogEntry, ...list];
    },
    `Publish "${bookRecord.title}" to Estudy`
  );

  onStatus?.('Published successfully!', 100);
  return catalogEntry;
}

export async function removeBookFromGitHub(cfg, book) {
  if (!canAdminPublish(cfg)) return;
  try {
    const release = await ensureRelease(cfg);
    if (book.fileName) await deleteAssetByName(cfg, release, book.fileName);
    if (book.coverUrl && book.fileName) {
      const coverName = book.fileName.replace(/\.[^.]+$/, '') + '-cover.jpg';
      await deleteAssetByName(cfg, release, coverName);
    }
  } catch {
    // continue removing from books.json even if asset was already gone
  }
  await updateBooksJson(
    cfg,
    (list) => list.filter((item) => item.id !== book.id),
    `Remove "${book.title}" from Estudy`
  );
}
