// ============================================================
// REWINDTV — VIDEO PLAYER
// Plays whatever MediaRegistry resolves a show's media refs to.
// Has zero knowledge of specific hosts/backends — it only walks
// show.media (an ordered list of abstract MediaRefs) and asks
// MediaRegistry to resolve each one, falling back on failure.
// ============================================================

const Player = (() => {

  let currentShow = null;
  let currentSeason = 1;
  let currentEpisode = 1;
  let currentMediaIndex = 0;
  let iframeEl = null;
  let onLoadCallback = null;
  let onErrorCallback = null;

  // ---- Load a resolved URL into the iframe ----
  function loadIntoFrame(url) {
    if (!iframeEl) return Promise.reject(new Error('No iframe attached'));

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('iframe load timeout')), 12000);

      iframeEl.onload = () => { clearTimeout(timeout); resolve(); };
      iframeEl.onerror = () => { clearTimeout(timeout); reject(new Error('iframe error')); };

      iframeEl.src = url;
    });
  }

  // ---- Walk show.media in order until one resolves and loads ----
  async function tryMediaRefs(show, season, episode, index = 0) {
    const refs = show.media || [];

    if (index >= refs.length) {
      console.error('[Player] No playable media for:', show.title);
      if (onErrorCallback) onErrorCallback(show);
      return false;
    }

    const mediaRef = { ...refs[index], season, episode };

    try {
      const resolved = await MediaRegistry.resolve(mediaRef, { show, season, episode });

      if (resolved.unresolved) {
        // Provider explicitly says "nothing to play" — move to next ref
        return tryMediaRefs(show, season, episode, index + 1);
      }

      await loadIntoFrame(resolved.url);
      currentMediaIndex = index;
      if (onLoadCallback) onLoadCallback(show, season, episode, mediaRef.providerId);
      return true;
    } catch (e) {
      console.warn(`[Player] Provider "${mediaRef.providerId}" failed:`, e.message);
      return tryMediaRefs(show, season, episode, index + 1);
    }
  }

  // ============================================================
  // PUBLIC API
  // ============================================================

  return {

    setIframe(el) { iframeEl = el; },

    onLoad(cb) { onLoadCallback = cb; },
    onError(cb) { onErrorCallback = cb; },

    async play(show, season = 1, episode = 1) {
      currentShow = show;
      currentSeason = season;
      currentEpisode = episode;
      currentMediaIndex = 0;
      await tryMediaRefs(show, season, episode);
    },

    async nextEpisode() {
      if (!currentShow) return;

      currentEpisode++;
      if (currentEpisode > (currentShow.episode_count || 999)) {
        currentEpisode = 1;
        currentSeason++;
      }

      await tryMediaRefs(currentShow, currentSeason, currentEpisode);
    },

    // Manually skip to the next media ref (e.g. a "next source" button)
    async retryNextProvider() {
      if (!currentShow) return;
      await tryMediaRefs(currentShow, currentSeason, currentEpisode, currentMediaIndex + 1);
    },

    getCurrent() {
      return { show: currentShow, season: currentSeason, episode: currentEpisode };
    },

    // Where we are in the show's media fallback chain — lets the UI
    // show "Source 2 of 5" and know whether "next source" has anything left.
    getSourceProgress() {
      if (!currentShow) return { index: 0, total: 0 };
      return { index: currentMediaIndex + 1, total: (currentShow.media || []).length };
    },

    clear() {
      if (iframeEl) iframeEl.src = 'about:blank';
      currentShow = null;
      currentSeason = 1;
      currentEpisode = 1;
      currentMediaIndex = 0;
    },
  };

})();
