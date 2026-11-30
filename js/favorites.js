// ============================================================
// REWINDTV — FAVORITES ("Hall of Memories")
// Shared between home.html (star a show from the Guide) and
// collections.html (browse the saved shelf). Plain localStorage,
// no backend needed.
// ============================================================

const FAVORITES_KEY = 'rewindtv_favorites';

const Favorites = {
  getAll() {
    try {
      return JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
    } catch { return []; }
  },
  has(showId) {
    return Favorites.getAll().includes(showId);
  },
  toggle(showId) {
    const list = Favorites.getAll();
    const idx = list.indexOf(showId);
    if (idx >= 0) list.splice(idx, 1);
    else list.push(showId);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(list));
    return idx < 0; // true if just added
  },
};
