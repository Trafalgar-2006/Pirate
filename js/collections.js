// ============================================================
// REWINDTV — CHILDHOOD COLLECTIONS ("Hall of Memories")
// Curated shelves, each one a filter over the real SHOWS catalog
// (no hand-picked lists that could drift out of sync with data.js).
// Plus a user-saved "Hall of Memories" favorites shelf via localStorage.
// ============================================================

const COLLECTIONS = [
  { id: 'saturday-morning', label: '📼 Saturday Morning Cartoons', filter: s => s.airtime === 'morning' },
  { id: 'after-school', label: '🎒 After School Specials', filter: s => s.airtime === 'afterschool' },
  { id: 'primetime-toonami', label: '🌙 Prime Time & Toonami Block', filter: s => s.airtime === 'evening' || s.airtime === 'toonami' },
  { id: 'cn-vault', label: '📺 Cartoon Network Vault', filter: s => s.channel === 'cartoon-network' },
  { id: 'indian-dubs', label: '🇮🇳 Old Indian Dubs', filter: s => s.languages.includes('hindi') },
  { id: '80s-kid', label: '📻 80s Kid', filter: s => s.era.includes('80s') },
  { id: '90s-kid', label: '📼 90s Kid', filter: s => s.era.includes('90s') },
  { id: '00s-kid', label: '📺 00s Kid', filter: s => s.era.includes('00s') },
  { id: '10s-kid', label: '🎮 10s Kid', filter: s => s.era.includes('10s') },
  { id: 'anime-block', label: '🎌 Anime Block', filter: s => s.type === 'anime' },
];

(function () {
  'use strict';

  const shelvesEl = document.getElementById('collection-shelves');
  const favShelfEl = document.getElementById('favorites-shelf');
  const detailEl = document.getElementById('collection-detail');
  const detailTitleEl = document.getElementById('collection-detail-title');
  const detailBodyEl = document.getElementById('collection-detail-body');
  const detailCloseEl = document.getElementById('collection-detail-close');

  function renderTape(label, count, onClick) {
    const tape = document.createElement('div');
    tape.className = 'vhs-tape' + (count === 0 ? ' empty' : '');
    tape.innerHTML = `
      <div class="vhs-label">${label}</div>
      <div class="vhs-count">${count} title${count === 1 ? '' : 's'}</div>
    `;
    if (count > 0 && onClick) tape.addEventListener('click', onClick);
    return tape;
  }

  function openDetail(title, shows) {
    detailTitleEl.textContent = title;
    if (!shows.length) {
      detailBodyEl.innerHTML = `<div class="no-favorites-note">Nothing here yet. Star a show from the TV Guide to add it.</div>`;
    } else {
      detailBodyEl.innerHTML = shows.map(s => `
        <div class="collection-show-row" data-show-id="${s.id}">
          <span>${s.title}</span>
          <span class="collection-show-meta">${DB.getChannel(s.channel)?.name || ''} • ${s.languages.join(', ').toUpperCase()}</span>
        </div>
      `).join('');

      detailBodyEl.querySelectorAll('.collection-show-row').forEach(row => {
        row.addEventListener('click', () => {
          localStorage.setItem('rewindtv_pending_play', row.dataset.showId);
          window.location.href = 'home.html';
        });
      });
    }
    detailEl.classList.add('open');
  }

  function renderShelves() {
    shelvesEl.innerHTML = '';
    COLLECTIONS.forEach(col => {
      const shows = SHOWS.filter(col.filter);
      const tape = renderTape(col.label, shows.length, () => openDetail(col.label, shows));
      shelvesEl.appendChild(tape);
    });
  }

  function renderFavorites() {
    favShelfEl.innerHTML = '';
    const favIds = Favorites.getAll();
    const shows = SHOWS.filter(s => favIds.includes(s.id));
    const tape = renderTape('💚 Hall of Memories', shows.length, () => openDetail('Hall of Memories', shows));
    favShelfEl.appendChild(tape);
  }

  detailCloseEl.addEventListener('click', () => detailEl.classList.remove('open'));

  renderShelves();
  renderFavorites();

})();
