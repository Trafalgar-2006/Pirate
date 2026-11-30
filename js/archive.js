// ============================================================
// REWINDTV — ARCHIVE / ON-DEMAND
// Everything that has already aired, permanently rewatchable.
// Fully derived from Schedule.getArchiveForChannel() — no separate
// persisted log needed, since the schedule engine is deterministic.
// ============================================================

(function () {
  'use strict';

  const channelTabsEl = document.getElementById('archive-channel-tabs');
  const bodyEl = document.getElementById('archive-body');

  const allChannels = DB.getEveryChannel();
  const params = new URLSearchParams(window.location.search);
  let activeChannelId = params.get('channel') || (allChannels[0] && allChannels[0].id);

  const REGION_LABEL = { india: '🇮🇳 India', global: '🌍 Global' };

  function renderTabs() {
    // Group channel tabs by region so the two worlds are visually distinct.
    const regions = ['india', 'global'];
    channelTabsEl.innerHTML = regions.map(region => {
      const chans = allChannels.filter(c => c.region === region);
      if (!chans.length) return '';
      const tabs = chans.map(ch => `
        <button class="archive-tab ${ch.id === activeChannelId ? 'active' : ''}" data-channel="${ch.id}">
          ${ch.name}
        </button>
      `).join('');
      return `<div class="archive-region-group">
        <div class="archive-region-label">${REGION_LABEL[region] || region}</div>
        <div class="archive-region-tabs">${tabs}</div>
      </div>`;
    }).join('');

    channelTabsEl.querySelectorAll('.archive-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        activeChannelId = btn.dataset.channel;
        renderTabs();
        renderBody();
      });
    });
  }

  function renderBody() {
    const channel = DB.getChannel(activeChannelId);
    const archive = Schedule.getArchiveForChannel(activeChannelId);

    if (!archive.length) {
      bodyEl.innerHTML = `<div class="archive-empty">Nothing has aired on ${channel ? channel.name : activeChannelId} yet.</div>`;
      return;
    }

    // Group by era, most recent era last-aired first
    const byEra = {};
    archive.forEach(entry => {
      (byEra[entry.era] = byEra[entry.era] || []).push(entry);
    });

    bodyEl.innerHTML = Object.keys(byEra).map(era => `
      <div class="archive-era-group">
        <div class="archive-era-label">${ERAS[era] ? ERAS[era].label : era}</div>
        ${byEra[era].map(entry => `
          <div class="archive-row" data-show-id="${entry.show.id}">
            <div class="archive-show-title">${entry.show.title}</div>
            <div class="archive-show-meta">${entry.episodesAvailable} episode${entry.episodesAvailable === 1 ? '' : 's'} available</div>
          </div>
        `).join('')}
      </div>
    `).join('');

    bodyEl.querySelectorAll('.archive-row').forEach(row => {
      row.addEventListener('click', () => {
        localStorage.setItem('rewindtv_pending_play', row.dataset.showId);
        window.location.href = 'home.html';
      });
    });
  }

  renderTabs();
  renderBody();

})();
