// ============================================================
// REWINDTV — ADMIN WORKFLOWS
//
// A minimal content-ops surface, decoupled from any specific media
// backend. It only ever talks to SHOWS/CHANNELS (data.js) and
// MediaRegistry (media-provider.js) — never a hosting API directly.
// Open with the keyboard shortcut Ctrl+Shift+A, or call Admin.open()
// from the console.
// ============================================================

const Admin = (() => {

  let panelEl = null;

  function ensurePanel() {
    if (panelEl) return panelEl;

    panelEl = document.createElement('div');
    panelEl.id = 'admin-panel';
    panelEl.style.cssText = `
      position:fixed; top:0; right:0; width:420px; height:100%;
      background:#0a0a12; border-left:1px solid #1a1a2a; z-index:9999;
      overflow-y:auto; font-family:var(--font-mono, monospace);
      color:#39ff14; padding:16px; display:none; font-size:0.75rem;
    `;
    document.body.appendChild(panelEl);
    return panelEl;
  }

  function render() {
    const panel = ensurePanel();
    const unresolved = DB.getUnresolvedShows();
    const providers = MediaRegistry.list();

    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <strong>REWINDTV ADMIN</strong>
        <span id="admin-close" style="cursor:pointer;">✕</span>
      </div>

      <div style="margin-bottom:16px;">
        <div style="opacity:0.7;margin-bottom:4px;">REGISTERED PROVIDERS (${providers.length})</div>
        ${providers.map(id => `<div>• ${id}</div>`).join('') || '<div>none</div>'}
      </div>

      <div style="margin-bottom:16px;">
        <div style="opacity:0.7;margin-bottom:4px;">SHOWS NEEDING MEDIA (${unresolved.length})</div>
        ${unresolved.map(s => `<div>• ${s.title}</div>`).join('') || '<div>all shows have a media ref</div>'}
      </div>

      <div style="margin-bottom:16px;">
        <div style="opacity:0.7;margin-bottom:4px;">TOTAL SHOWS: ${SHOWS.length}</div>
        <div style="opacity:0.7;">TOTAL CHANNELS: ${CHANNELS.length}</div>
      </div>

      <div style="opacity:0.5;font-size:0.68rem;line-height:1.5;">
        Use Admin.addShow(show) to append a new catalog entry, or
        Admin.setMedia(showId, mediaRefs) to point an existing show at
        a real provider once one is registered via MediaRegistry.register(...).
      </div>
    `;

    panel.querySelector('#admin-close').addEventListener('click', close);
  }

  function open() {
    const panel = ensurePanel();
    render();
    panel.style.display = 'block';
  }

  function close() {
    if (panelEl) panelEl.style.display = 'none';
  }

  function toggle() {
    if (panelEl && panelEl.style.display === 'block') close();
    else open();
  }

  // ---- Content workflow: add a new show to the catalog ----
  function addShow(show) {
    if (!show || !show.id || !show.title) {
      throw new Error('[Admin] Show requires at least { id, title }');
    }
    if (SHOWS.some(s => s.id === show.id)) {
      throw new Error(`[Admin] Show id "${show.id}" already exists`);
    }
    const normalized = {
      channel_alt: [],
      era: [],
      languages: [],
      media: window.DEFAULT_MEDIA_CHAIN || [{ providerId: 'placeholder', ref: show.id }],
      ...show,
    };
    SHOWS.push(normalized);
    return normalized;
  }

  // ---- Content workflow: point a show at real media refs ----
  function setMedia(showId, mediaRefs) {
    const show = SHOWS.find(s => s.id === showId);
    if (!show) throw new Error(`[Admin] Unknown show "${showId}"`);
    if (!Array.isArray(mediaRefs) || !mediaRefs.length) {
      throw new Error('[Admin] mediaRefs must be a non-empty array of { providerId, ref }');
    }
    for (const ref of mediaRefs) {
      if (!MediaRegistry.has(ref.providerId)) {
        console.warn(`[Admin] Provider "${ref.providerId}" is not registered yet — ref stored, but will fail to resolve until it is.`);
      }
    }
    show.media = mediaRefs;
    return show;
  }

  // ---- Provider workflow: register a backend at runtime ----
  function registerProvider(id, provider) {
    MediaRegistry.register(id, provider);
  }

  // ---- Free-content workflow: pin a verified archive.org item to a show ----
  // Find the identifier from the item's URL: archive.org/details/<identifier>
  // It's tried FIRST, before the public embed-site fallback chain.
  function setArchiveSource(showId, archiveIdentifier) {
    const show = SHOWS.find(s => s.id === showId);
    if (!show) throw new Error(`[Admin] Unknown show "${showId}"`);
    const rest = (show.media || []).filter(m => m.providerId !== 'archive');
    show.media = [{ providerId: 'archive', ref: archiveIdentifier }, ...rest];
    return show;
  }

  // ---- Your-own-upload workflow: pin a StreamWish file code to a show ----
  // Find the code from the embed URL StreamWish gives you after upload:
  // streamwish.com/embed-<CODE>.html — it's tried FIRST, ahead of everything else.
  function setStreamwishSource(showId, fileCode) {
    const show = SHOWS.find(s => s.id === showId);
    if (!show) throw new Error(`[Admin] Unknown show "${showId}"`);
    const rest = (show.media || []).filter(m => m.providerId !== 'streamwish');
    show.media = [{ providerId: 'streamwish', ref: fileCode }, ...rest];
    return show;
  }

  return { open, close, toggle, render, addShow, setMedia, registerProvider, setArchiveSource, setStreamwishSource };

})();

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
    e.preventDefault();
    Admin.toggle();
  }
});
