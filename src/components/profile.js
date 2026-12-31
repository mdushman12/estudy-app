import { icons } from '../core/icons.js';
import { formatBytes } from '../core/db.js';
import { canAdminPublish, isCloudConfigured } from '../core/githubCloud.js';
import { escapeAttr } from './home.js';

export function renderProfile(state, actions) {
  const wrap = document.createElement('section');
  const s = state.settings;
  const c = state.cloudConfig || { owner: '', repo: '', releaseTag: 'books-v1', branch: 'main', pat: '' };
  const importedBooks = state.books.filter((b) => !b.isSeed && !b.isCloud).length;
  const cloudBooks = state.books.filter((b) => b.isCloud).length;

  wrap.innerHTML = `
    <div class="hero-header">
      <div>
        <div class="greeting">Preferences, Cloud &amp; Admin</div>
        <h1 class="page-title">Profile &amp; Settings</h1>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:22px;margin-bottom:22px;">
      <div class="card-panel">
        <div style="display:flex;align-items:center;gap:16px;margin-bottom:20px;">
          <div style="width:62px;height:62px;border-radius:18px;background:linear-gradient(145deg,#14b8a6,#0f766e);display:grid;place-items:center;color:#fff;font-family:var(--font-serif);font-size:26px;font-weight:700;">
            E
          </div>
          <div>
            <div style="font-weight:750;font-size:18px;">${state.adminMode ? 'Estudy Admin' : 'Estudy Student'}</div>
            <div style="font-size:13px;color:var(--text-muted);">${state.books.length} books • ${importedBooks} local • ${cloudBooks} cloud</div>
          </div>
        </div>

        <div class="setting-row">
          <div>
            <div style="font-weight:650;">Admin Publisher Mode</div>
            <div style="font-size:12.5px;color:var(--text-muted);">Enables in-app GitHub Releases upload &amp; chapter editing</div>
          </div>
          <button class="toggle ${state.adminMode ? 'on' : ''}" id="toggle-admin" aria-label="Toggle admin mode"></button>
        </div>

        <div class="setting-row">
          <div>
            <div style="font-weight:650;">App Theme</div>
            <div style="font-size:12.5px;color:var(--text-muted);">Switch between Dark slate-teal and Warm Light desk</div>
          </div>
          <button class="btn btn-secondary btn-sm" id="toggle-theme-btn">
            ${s.appTheme === 'light' ? `${icons.moon(15)} Dark` : `${icons.sun(15)} Light`}
          </button>
        </div>

        <div class="setting-row">
          <div>
            <div style="font-weight:650;">Page-Flip Sound FX</div>
            <div style="font-size:12.5px;color:var(--text-muted);">Subtle paper rustle synthesized offline when flipping pages</div>
          </div>
          <button class="toggle ${s.soundEnabled ? 'on' : ''}" id="toggle-sound" aria-label="Toggle page flip sound"></button>
        </div>

        <div class="setting-row">
          <div>
            <div style="font-weight:650;">Default Two-Page Book Spread</div>
            <div style="font-size:12.5px;color:var(--text-muted);">Open books as a side-by-side spread on wide screens</div>
          </div>
          <button class="toggle ${s.spreadMode ? 'on' : ''}" id="toggle-spread" aria-label="Toggle spread mode"></button>
        </div>
      </div>

      <div class="card-panel">
        <h2 class="section-heading">Reading Defaults &amp; Storage</h2>

        <div class="form-group">
          <label class="form-label" for="pref-paper">Default Reading Paper</label>
          <select id="pref-paper" class="form-control">
            <option value="paper" ${s.paperMode === 'paper' ? 'selected' : ''}>Warm Ivory Paper</option>
            <option value="sepia" ${s.paperMode === 'sepia' ? 'selected' : ''}>Classic Sepia</option>
            <option value="night" ${s.paperMode === 'night' ? 'selected' : ''}>Night Reading (Dark)</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label" for="pref-goal">Daily Page Reading Goal</label>
          <input id="pref-goal" type="number" min="5" max="200" class="form-control" value="${s.dailyGoal || 15}" />
        </div>

        <div class="setting-row">
          <div>
            <div style="font-weight:650;">Offline Browser Storage</div>
            <div style="font-size:12.5px;color:var(--text-muted);" id="storage-readout">Calculating local IndexedDB usage…</div>
          </div>
          <button class="btn btn-secondary btn-sm" id="replay-splash-btn">
            ${icons.refresh(15)} Replay Splash
          </button>
        </div>

        <div class="setting-row">
          <div>
            <div style="font-weight:650;">Estudy v1.0</div>
            <div style="font-size:12.5px;color:var(--text-muted);">GitHub Releases Cloud + 3D Flipbook Reader</div>
          </div>
          <button class="btn btn-primary btn-sm" id="go-upload-from-profile">${icons.upload(15)} Add File</button>
        </div>
      </div>
    </div>

    <!-- GITHUB RELEASES CLOUD SETUP CARD -->
    <div class="card-panel">
      <div class="section-heading" style="flex-wrap:wrap;gap:10px;margin-bottom:8px;">
        <span style="display:inline-flex;align-items:center;gap:8px;color:var(--accent);">
          ${icons.cloud(20)}
          <span style="color:var(--text);">GitHub Releases Cloud (5 GB+ Free, Zero Card)</span>
        </span>
        <span class="meta-pill" style="color:${canAdminPublish(c) ? 'var(--accent)' : isCloudConfigured(c) ? 'var(--amber)' : 'var(--text-muted)'};">
          ${canAdminPublish(c) ? 'Admin Connected' : isCloudConfigured(c) ? 'Student Read-Only' : 'Not Connected'}
        </span>
      </div>
      <p style="margin:0 0 16px;font-size:13px;color:var(--text-muted);">
        Students only need <strong>Username</strong> &amp; <strong>Repo</strong> (zero token, free reads &amp; downloads).
        Only the Admin adds a fine-grained <strong>Personal Access Token</strong> (<code>Contents: Read &amp; Write</code>) to publish PDFs directly from Estudy.
        Your token stays <strong>only on this device</strong> and is never placed inside code.
      </p>

      <form id="github-cloud-form">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="gh-owner">GitHub Username</label>
            <input id="gh-owner" class="form-control" placeholder="e.g. rahul-sharma" value="${escapeAttr(c.owner || '')}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="gh-repo">Public Repository Name</label>
            <input id="gh-repo" class="form-control" placeholder="e.g. estudy-books" value="${escapeAttr(c.repo || '')}" />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="gh-tag">Release Tag (for PDF uploads)</label>
            <input id="gh-tag" class="form-control" placeholder="books-v1" value="${escapeAttr(c.releaseTag || 'books-v1')}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="gh-branch">Branch (for books.json)</label>
            <input id="gh-branch" class="form-control" placeholder="main" value="${escapeAttr(c.branch || 'main')}" />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="gh-pat" style="display:flex;align-items:center;gap:6px;">
            ${icons.lock(14)} Admin Token (PAT) — Leave blank for Student Read-Only mode
          </label>
          <input id="gh-pat" type="password" class="form-control" autocomplete="off" placeholder="github_pat_... (stored locally on Admin device only)" value="${escapeAttr(c.pat || '')}" />
        </div>

        <div id="gh-status-msg" style="display:none;padding:10px 13px;border-radius:10px;font-size:13px;margin-bottom:14px;"></div>

        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <button type="submit" class="btn btn-primary btn-sm">${icons.check(16)} Save Cloud Config</button>
          <button type="button" class="btn btn-secondary btn-sm" id="gh-test-btn">${icons.shield(15)} Test Connection</button>
          <button type="button" class="btn btn-secondary btn-sm" id="gh-sync-btn">${icons.refresh(15)} Sync Catalog Now</button>
          ${
            c.pat
              ? `<button type="button" class="btn btn-danger btn-sm" id="gh-clear-pat-btn">${icons.trash(15)} Clear Admin Token</button>`
              : ''
          }
        </div>
      </form>
    </div>
  `;

  const readForm = () => ({
    owner: wrap.querySelector('#gh-owner').value.trim(),
    repo: wrap.querySelector('#gh-repo').value.trim(),
    releaseTag: wrap.querySelector('#gh-tag').value.trim() || 'books-v1',
    branch: wrap.querySelector('#gh-branch').value.trim() || 'main',
    pat: wrap.querySelector('#gh-pat').value.trim(),
  });

  const showStatus = (msg, ok = true) => {
    const el = wrap.querySelector('#gh-status-msg');
    if (!el) return;
    el.style.display = 'block';
    el.style.background = ok ? 'var(--accent-soft)' : 'var(--danger-soft)';
    el.style.border = ok ? '1px solid rgba(20,184,166,0.35)' : '1px solid rgba(248,113,113,0.35)';
    el.style.color = ok ? 'var(--accent)' : 'var(--danger)';
    el.textContent = msg;
  };

  wrap.querySelector('#toggle-admin').addEventListener('click', () => actions.toggleAdmin());
  wrap.querySelector('#toggle-theme-btn').addEventListener('click', () => actions.toggleAppTheme());
  wrap.querySelector('#toggle-sound').addEventListener('click', () => actions.updateSetting('soundEnabled', !s.soundEnabled));
  wrap.querySelector('#toggle-spread').addEventListener('click', () => actions.updateSetting('spreadMode', !s.spreadMode));
  wrap.querySelector('#pref-paper').addEventListener('change', (e) => actions.updateSetting('paperMode', e.target.value));
  wrap.querySelector('#pref-goal').addEventListener('change', (e) => actions.updateSetting('dailyGoal', Math.max(5, Math.min(200, Number(e.target.value) || 15))));
  wrap.querySelector('#replay-splash-btn').addEventListener('click', () => actions.replaySplash());
  wrap.querySelector('#go-upload-from-profile').addEventListener('click', () => actions.navigate('upload'));

  wrap.querySelector('#github-cloud-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const cfg = readForm();
    await actions.saveCloudConfig(cfg);
    showStatus('GitHub Cloud configuration saved locally on this device.', true);
  });

  wrap.querySelector('#gh-test-btn').addEventListener('click', async () => {
    const cfg = readForm();
    await actions.saveCloudConfig(cfg, true);
    try {
      const info = await actions.testCloudConnection(cfg);
      showStatus(
        `Connected to ${info.fullName} (${info.canPush ? 'Admin Push Enabled ✓' : 'Read-Only Mode'}).`,
        true
      );
    } catch (err) {
      showStatus(err.message || 'Connection failed.', false);
    }
  });

  wrap.querySelector('#gh-sync-btn').addEventListener('click', async () => {
    const cfg = readForm();
    await actions.saveCloudConfig(cfg, true);
    try {
      const count = await actions.syncCloudCatalog();
      showStatus(`Catalog synced! Found ${count} book${count === 1 ? '' : 's'} in books.json.`, true);
    } catch (err) {
      showStatus(err.message || 'Sync failed.', false);
    }
  });

  wrap.querySelector('#gh-clear-pat-btn')?.addEventListener('click', async () => {
    const cfg = { ...readForm(), pat: '' };
    await actions.saveCloudConfig(cfg);
  });

  actions.getStorageUsage().then(({ used, quota }) => {
    const el = wrap.querySelector('#storage-readout');
    if (el) {
      el.textContent = quota
        ? `${formatBytes(used)} used locally (offline ready)`
        : `${formatBytes(used)} stored in IndexedDB`;
    }
  });

  return wrap;
}
