// ============================================================
// REWINDTV — YOUTUBE PLAYER (destroy-and-recreate model)
//
// Each channel+era maps to a YouTube PLAYLIST (see js/playlists.js).
// Tuning a channel DESTROYS the current YT.Player and creates a fresh
// one with the new playlist. This is the reliable combo:
//   • fresh player  = the content always swaps (loadPlaylist is flaky)
//   • YT.Player API = proper muted-autoplay + real play/mute/volume
//     control (raw iframe postMessage commands get ignored without the
//     API's handshake).
//
// Autoplay rule: browsers only allow autoplay when MUTED, so every
// player starts muted and plays; the first user click unmutes.
//
// The CSS (#yt-player iframe: scaled + pointer-events:none) crops out
// YouTube's chrome so only the video shows inside the CRT.
// ============================================================

const YouTubePlayer = (() => {

  let apiReady = false;
  let player = null;
  let pending = null;
  let mountId = 'yt-player';
  let volume = 80;
  let muted = true;
  let currentPlaylist = null;
  let onStatusCb = null;

  function status(msg) {
    console.log('[YouTubePlayer]', msg);
    if (onStatusCb) onStatusCb(msg);
  }

  function loadApi() {
    if (window.YT && window.YT.Player) { apiReady = true; return; }
    if (!document.getElementById('yt-iframe-api')) {
      const tag = document.createElement('script');
      tag.id = 'yt-iframe-api';
      tag.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(tag);
    }
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prev) { try { prev(); } catch (_) {} }
      apiReady = true;
      status('API ready');
      if (pending) { const p = pending; pending = null; doPlay(p.playlistId, p.opts); }
    };
  }

  function liveIndex(lengthGuess = 40) {
    const now = new Date();
    const cap = Math.max(Math.min(lengthGuess, 15), 1);
    return (now.getHours() * 60 + now.getMinutes()) % cap;
  }

  function doPlay(playlistId, opts = {}) {
    if (!apiReady) { pending = { playlistId, opts }; status('API not ready — queued'); return; }
    const mount = document.getElementById(mountId);
    if (!mount) return;

    const index = opts.live === false ? 0 : liveIndex(opts.lengthGuess);
    status(`loading playlist ${playlistId} @${index}`);
    currentPlaylist = playlistId;

    // Destroy the old player and give YT a fresh div to replace.
    if (player && player.destroy) { try { player.destroy(); } catch (_) {} player = null; }
    mount.innerHTML = '<div id="yt-inner"></div>';

    player = new YT.Player('yt-inner', {
      width: '100%',
      height: '100%',
      playerVars: {
        autoplay: 1,
        mute: 1,               // muted so autoplay is allowed
        controls: 0,
        modestbranding: 1,
        rel: 0,
        iv_load_policy: 3,
        disablekb: 1,
        fs: 0,
        playsinline: 1,
        listType: 'playlist',
        list: playlistId,
        index,
      },
      events: {
        onReady: (e) => {
          try {
            e.target.setVolume(volume);
            e.target.mute();
            e.target.playVideo();
          } catch (_) {}
          // If the user has opted into sound, unmute shortly after play starts.
          if (!muted) setTimeout(() => { try { e.target.unMute(); } catch (_) {} }, 600);
        },
        onStateChange: (e) => {
          const names = { '-1': 'unstarted', 0: 'ended', 1: 'playing', 2: 'paused', 3: 'buffering', 5: 'cued' };
          status('state: ' + (names[e.data] ?? e.data));
          // If it cued but didn't start, nudge it.
          if (e.data === YT.PlayerState.CUED) { try { e.target.playVideo(); } catch (_) {} }
        },
        onError: (e) => {
          const meanings = { 2: 'bad id', 5: 'html5 error', 100: 'removed/private', 101: 'embedding disabled', 150: 'embedding disabled' };
          status('ERROR ' + e.data + ': ' + (meanings[e.data] || 'unknown'));
          // Dead clip — skip to the next one in the playlist.
          try { player.nextVideo(); } catch (_) {}
        },
      },
    });
  }

  return {

    init(elementId) {
      if (elementId) mountId = elementId;
      loadApi();
    },

    onReady() { /* per-channel readiness handled internally */ },
    onError() { /* errors surface via onStatus */ },
    onStatus(cb) { onStatusCb = cb; },

    isReady() { return apiReady; },

    play(playlistId, opts = {}) { doPlay(playlistId, opts); return true; },

    stop() {
      if (player && player.stopVideo) { try { player.stopVideo(); } catch (_) {} }
      currentPlaylist = null;
    },

    setVolume(v) {
      volume = Math.max(0, Math.min(100, v));
      if (player && player.setVolume) { try { player.setVolume(volume); } catch (_) {} }
      return volume;
    },
    getVolume() { return volume; },

    mute()   { muted = true;  if (player && player.mute)   { try { player.mute(); } catch (_) {} } },
    unmute() { muted = false; if (player && player.unMute) { try { player.unMute(); } catch (_) {} } },
    toggleMute() { muted ? this.unmute() : this.mute(); return muted; },

    nextClip() { if (player && player.nextVideo)     { try { player.nextVideo(); } catch (_) {} } },
    prevClip() { if (player && player.previousVideo) { try { player.previousVideo(); } catch (_) {} } },

    getCurrentPlaylist() { return currentPlaylist; },
  };

})();
