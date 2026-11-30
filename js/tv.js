// ============================================================
// REWINDTV — MAIN TV CONTROLLER (tv.js)
// Handles: channel switching, remote, guide, marathon, surprise,
//          sleep timer, screensaver, era/lang filters, time-lock
// ============================================================

(function () {
  'use strict';

  // ============================================================
  // STATE
  // ============================================================

  const state = {
    region: localStorage.getItem('rewindtv_region') || 'india',
    era: localStorage.getItem('rewindtv_era') || '00s',
    lang: localStorage.getItem('rewindtv_lang') || 'all',
    currentChannel: 1,
    sleepTimer: null,
    sleepMinutes: 30,
    idleTimer: null,
    screensaverActive: false,
    soundEnabled: true,
  };

  // ============================================================
  // DOM REFS
  // ============================================================

  const tvScreen         = document.getElementById('tv-screen');
  const idleScreen       = document.getElementById('idle-screen');
  const idleChNum        = document.getElementById('idle-ch-num');
  const screenStaticEl   = document.getElementById('screen-static-overlay');
  const screenStaticCanvas = document.getElementById('screen-static-canvas');
  const channelNumBadge  = document.getElementById('channel-number-badge');
  const channelNameEl    = document.getElementById('channel-name');
  const showTitleEl      = document.getElementById('show-title');
  const showTimeEl       = document.getElementById('show-time');
  const showRemainingEl  = document.getElementById('show-remaining');
  const screensaverEl    = document.getElementById('screensaver');
  const signOffCard      = document.getElementById('sign-off-card');
  const sleepIndicator   = document.getElementById('sleep-indicator');
  const sleepCountdown   = document.getElementById('sleep-countdown');
  const ledDisplay       = document.getElementById('led-display');
  const eraDial          = document.getElementById('era-dial');
  const eraReadout       = document.getElementById('era-readout');
  const regionDial       = document.getElementById('region-dial');
  const langDial         = document.getElementById('lang-dial');
  const topEraBadge      = document.getElementById('top-era-badge');
  const antenna          = document.getElementById('antenna');

  // Remote buttons
  const btnPower    = document.getElementById('btn-power');
  const btnChUp     = document.getElementById('btn-ch-up');
  const btnChDn     = document.getElementById('btn-ch-dn');
  const btnVolUp    = document.getElementById('btn-vol-up');
  const btnVolDn    = document.getElementById('btn-vol-dn');
  const btnNextClip = document.getElementById('btn-next-clip');
  const btnSurprise = document.getElementById('btn-surprise');
  const btnSleep    = document.getElementById('btn-sleep');
  const numpad      = document.getElementById('numpad');
  const soundToggle = document.getElementById('sound-toggle');
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');

  // ============================================================
  // INIT
  // ============================================================

  function init() {
    Sound.init();

    // Apply the saved region to the DB so all channel queries scope
    // correctly before anything else runs.
    DB.setRegion(state.region);

    // Looping-surf model: era is a user CHOICE (which decade's playlists),
    // not an automatic schedule. Use the saved era.
    applyEra(state.era);
    updateEraReadout();

    // Apply the active profile's remote color, if any ("Choose Your Remote")
    applyProfileRemoteColor();

    // Init static screen canvas
    StaticFX.initScreen(screenStaticCanvas);

    // Init the YouTube player (loads the IFrame API). It starts MUTED so
    // autoplay is allowed; the first user interaction unmutes it.
    YouTubePlayer.init('yt-player');
    YouTubePlayer.onError((code) => onYouTubeError(code));
    // Surface only PROBLEM statuses on-screen (errors / stuck states) — stays
    // invisible during normal playback. Console still logs everything.
    YouTubePlayer.onStatus((msg) => {
      const isProblem = /error|not ready/i.test(msg);
      let el = document.getElementById('yt-status');
      if (!isProblem) { if (el) el.style.display = 'none'; return; }
      if (!el) {
        el = document.createElement('div');
        el.id = 'yt-status';
        el.style.cssText = 'position:fixed;bottom:6px;left:6px;z-index:9999;font-family:monospace;font-size:11px;color:#ff6644;background:rgba(0,0,0,0.8);padding:3px 7px;border:1px solid #4a1a1a;pointer-events:none;';
        document.body.appendChild(el);
      }
      el.style.display = 'block';
      el.textContent = 'YT: ' + msg;
    });
    document.addEventListener('click', function unmuteOnce() {
      document.removeEventListener('click', unmuteOnce);
      YouTubePlayer.unmute();
      showToast('🔊 Sound on');
    }, { once: true });

    // Start ambient CRT hum
    Sound.startAmbient();

    // Populate + start the "What's On Now" ticker
    Ticker.start(state.era, state.lang);

    // Set current time display
    updateClock();
    setInterval(updateClock, 30000);

    // Wire up all controls
    wireRemote();
    wireDials();
    wireSearch();
    wireEasterEggs();

    // Set initial dials
    setDialActive(regionDial, state.region);
    setDialActive(eraDial, state.era);
    setDialActive(langDial, state.lang);
    topEraBadge.textContent = getEraLabel(state.era);

    // Start idle detector
    resetIdleTimer();

    // If arriving from a Collections/Search tape click, surf that show's
    // channel; may live in the other region, so switch if needed.
    const pendingShowId = localStorage.getItem('rewindtv_pending_play');
    if (pendingShowId) {
      localStorage.removeItem('rewindtv_pending_play');
      const show = SHOWS.find(s => s.id === pendingShowId);
      const channel = show ? DB.getShowChannelInRegion(show, state.region) ||
                             (DB.getChannel(show.channel)) : null;
      if (channel) {
        if (channel.region !== state.region) {
          state.region = channel.region;
          localStorage.setItem('rewindtv_region', channel.region);
          DB.setRegion(channel.region);
          setDialActive(regionDial, channel.region);
        }
        state.currentChannel = channel.number;
        setTimeout(() => tuneToChannel(channel.number), 500);
      } else {
        setTimeout(() => tuneToChannel(1), 500);
      }
    } else {
      setTimeout(() => tuneToChannel(1), 500);
    }

    // Reentry from boot — brief static
    playEntryStatic();
  }

  // ============================================================
  // ENTRY STATIC (arriving from boot)
  // ============================================================

  async function playEntryStatic() {
    const canvas = document.getElementById('static-canvas');
    canvas.style.opacity = '0.6';
    StaticFX.initBoot(canvas);
    StaticFX.startBootStatic(0.8);

    await delay(400);

    canvas.style.transition = 'opacity 0.5s';
    canvas.style.opacity = '0';

    setTimeout(() => StaticFX.stopBootStatic(), 600);
  }

  // ============================================================
  // CHANNEL TUNING
  // ============================================================

  // Looping-surf model (MyRetroTVs-style): tuning a channel loads its
  // YouTube playlist for the selected era, looping, joined mid-broadcast
  // via a time-derived offset. No schedule, no episodes.
  async function tuneToChannel(num) {
    const channel = DB.getChannelByNumber(num);
    if (!channel) return;

    state.currentChannel = num;

    // Sound + visual static (static also masks YouTube's buffering)
    Sound.channelSwitch();
    await playChannelSwitch();

    updateInfoBar(channel);

    const playlistId = Playlists.get(channel.id, state.era);

    if (!playlistId) {
      showNoSignal(channel);
      return;
    }

    // The player stays mounted underneath; we just lift the idle overlay
    // so the (already-playing) video shows through.
    idleScreen.classList.add('hidden');

    YouTubePlayer.play(playlistId, {
      live: true,
      lengthGuess: Playlists.lengthGuess(channel.id, state.era),
    });

    resetIdleTimer();
    showToast(`📺 ${channel.name} — ${getEraLabel(state.era)}`);
  }

  // No playlist configured for this channel+era: cover the player with the
  // idle "no signal" screen (player is stopped but stays mounted).
  function showNoSignal(channel) {
    YouTubePlayer.stop();
    idleScreen.classList.remove('hidden');
    showTitleEl.textContent = `No signal — no ${getEraLabel(state.era)} playlist for ${channel.name} yet`;
  }

  function channelUp() {
    const max = DB.getAllChannels().length;
    const next = state.currentChannel >= max ? 1 : state.currentChannel + 1;
    tuneToChannel(next);
  }

  function channelDown() {
    const max = DB.getAllChannels().length;
    const prev = state.currentChannel <= 1 ? max : state.currentChannel - 1;
    tuneToChannel(prev);
  }

  // ============================================================
  // CHANNEL SWITCH EFFECT
  // ============================================================

  async function playChannelSwitch() {
    // Show static on screen
    screenStaticEl.classList.add('active');
    StaticFX.startScreenStatic(500, 1.0);

    // Interference lines
    StaticFX.createInterferenceLine(tvScreen);

    await delay(500);

    screenStaticEl.classList.remove('active');
    StaticFX.stopScreenStatic();
  }

  // ============================================================
  // INFO BAR UPDATE
  // ============================================================

  function updateInfoBar(channel) {
    channelNumBadge.textContent = `CH ${String(channel.number).padStart(2, '0')}`;
    channelNameEl.textContent = channel.name;

    showTitleEl.textContent = `${getEraLabel(state.era)} · Now Surfing`;
    showRemainingEl.textContent = state.region.toUpperCase();

    idleChNum.textContent = String(channel.number).padStart(2, '0');
    if (ledDisplay) ledDisplay.textContent = `CH ${String(channel.number).padStart(2, '0')}`;

    topEraBadge.textContent = getEraLabel(state.era);

    const bannerEl = document.getElementById('channel-banner');
    if (bannerEl) {
      const line = channel.banner && channel.banner[state.era];
      bannerEl.textContent = line || '';
    }
  }

  // ============================================================
  // PLAYER CALLBACKS
  // ============================================================

  // YouTube error codes: 2 bad param, 5 html5 error, 100 removed,
  // 101/150 embedding disabled. Any of these = this clip is dead;
  // skip to the next in the playlist (MyRetroTVs hits this constantly).
  function onYouTubeError(code) {
    if (code === 101 || code === 150 || code === 100) {
      YouTubePlayer.nextClip();
      showToast('⚠ A clip was unavailable — skipping');
    }
  }

  // ============================================================
  // ERA & LANGUAGE FILTERS
  // ============================================================

  // Switch region (INDIA / GLOBAL). Each region has its own channel set,
  // so this re-scopes the DB and retunes to channel 1 of the new region.
  function setRegion(region) {
    if (region === state.region) return;
    state.region = region;
    localStorage.setItem('rewindtv_region', region);
    DB.setRegion(region);
    setDialActive(regionDial, region);
    Sound.channelSwitch();
    Ticker.render(state.era, state.lang);
    showToast(`🌍 Region: ${region.toUpperCase()}`);
    tuneToChannel(1);
  }

  // Switch era (which decade's playlists this channel plays). Retunes the
  // current channel to that era's content.
  function setEra(era) {
    state.era = era;
    localStorage.setItem('rewindtv_era', era);
    applyEra(era);
    updateEraReadout();
    setDialActive(eraDial, era);
    topEraBadge.textContent = getEraLabel(era);
    Sound.dialClick();
    Ticker.render(state.era, state.lang);
    tuneToChannel(state.currentChannel);
  }

  function updateEraReadout() {
    setDialActive(eraDial, state.era);
    if (eraReadout) eraReadout.textContent = getEraLabel(state.era);
  }

  // Language is a Search/Ticker filter only in the surf model.
  function setLang(lang) {
    state.lang = lang;
    localStorage.setItem('rewindtv_lang', lang);
    setDialActive(langDial, lang);
    Sound.dialClick();
    showToast(`🌐 Language filter: ${lang.toUpperCase()}`);
    Ticker.render(state.era, state.lang);
  }

  function applyProfileRemoteColor() {
    if (typeof Profiles === 'undefined') return;
    const profile = Profiles.getActive();
    if (!profile) return;
    const hex = Profiles.colorHex(profile.colorId);
    const remoteEl = document.getElementById('remote');
    if (remoteEl) {
      remoteEl.style.setProperty('--phosphor-dim', hex);
      remoteEl.style.setProperty('--crt-glow', hex + '33');
    }
  }

  function applyEra(era) {
    document.body.className = '';
    document.body.classList.add(`era-${era}`);
  }

  function getEraLabel(era) {
    return (typeof ERAS !== 'undefined' && ERAS[era]) ? ERAS[era].label : era;
  }

  function setDialActive(dialEl, value) {
    if (!dialEl) return;
    dialEl.querySelectorAll('.dial-opt').forEach(opt => {
      const optVal = opt.dataset.era || opt.dataset.lang || opt.dataset.lock || opt.dataset.region;
      opt.classList.toggle('active', optVal === value);
    });
  }

  // ============================================================
  // SURPRISE ME — jump to a random channel that has content
  // ============================================================

  async function surpriseMe() {
    Sound.surpriseMe();
    const remote = document.getElementById('remote');
    remote.classList.add('surprise-active');
    setTimeout(() => remote.classList.remove('surprise-active'), 500);

    // Brief rapid channel-number flash (visual only)
    const chans = DB.getAllChannels();
    for (let i = 0; i < 5; i++) {
      await delay(60);
      const fakeNum = chans[Math.floor(Math.random() * chans.length)].number;
      idleChNum.textContent = String(fakeNum).padStart(2, '0');
      channelNumBadge.textContent = `CH ${String(fakeNum).padStart(2, '0')}`;
    }
    await delay(100);

    // Channels in the active region with a playlist for the current era.
    const withContent = chans.filter(ch => Playlists.get(ch.id, state.era));
    if (!withContent.length) {
      showToast('⚠ No playlists set for this era yet — add some in js/playlists.js');
      return;
    }
    const pick = withContent[Math.floor(Math.random() * withContent.length)];
    tuneToChannel(pick.number);
    showToast(`🎲 Surprise: ${pick.name}`);
  }

  // ============================================================
  // SLEEP TIMER
  // ============================================================

  function startSleepTimer() {
    Sound.remoteClick();

    let minutes = state.sleepMinutes;
    let totalSeconds = minutes * 60;

    sleepIndicator.classList.add('active');
    updateSleepDisplay(totalSeconds);

    state.sleepTimer = setInterval(() => {
      totalSeconds--;
      updateSleepDisplay(totalSeconds);

      if (totalSeconds <= 0) {
        clearInterval(state.sleepTimer);
        triggerSignOff();
      }
    }, 1000);

    showToast(`😴 Sleep timer: ${minutes} minutes`);
  }

  function updateSleepDisplay(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    sleepCountdown.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  }

  function cancelSleepTimer() {
    if (state.sleepTimer) {
      clearInterval(state.sleepTimer);
      state.sleepTimer = null;
    }
    sleepIndicator.classList.remove('active');
    showToast('Sleep timer cancelled');
  }

  // ============================================================
  // SIGN-OFF
  // ============================================================

  async function triggerSignOff() {
    Sound.signOff();
    YouTubePlayer.stop();

    await delay(1000);

    Sound.crtPowerOff();
    signOffCard.classList.add('active');

    // Click anywhere to resume
    document.addEventListener('click', () => {
      signOffCard.classList.remove('active');
      cancelSleepTimer();
      tuneToChannel(state.currentChannel);
    }, { once: true });
  }

  // ============================================================
  // SCREENSAVER
  // ============================================================

  function resetIdleTimer() {
    clearTimeout(state.idleTimer);
    if (state.screensaverActive) {
      dismissScreensaver();
    }
    state.idleTimer = setTimeout(activateScreensaver, 15 * 60 * 1000); // 15 min
  }

  function activateScreensaver() {
    state.screensaverActive = true;
    screensaverEl.classList.add('active');
    Sound.crtPowerOff();
  }

  function dismissScreensaver() {
    state.screensaverActive = false;
    screensaverEl.classList.remove('active');
  }

  // ============================================================
  // CLOCK
  // ============================================================

  function updateClock() {
    const now = new Date();
    showTimeEl.textContent = now.toLocaleTimeString('en-IN', {
      hour: '2-digit', minute: '2-digit', hour12: true
    }).toUpperCase();
  }

  // ============================================================
  // TOAST
  // ============================================================

  let toastTimer = null;
  function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
  }

  // ============================================================
  // WIRE REMOTE CONTROLS
  // ============================================================

  function wireRemote() {
    btnPower.addEventListener('click', () => {
      Sound.mechanicalClick();
      if (state.sleepTimer) {
        cancelSleepTimer();
      } else {
        triggerSignOff();
      }
    });

    btnChUp.addEventListener('click', () => { Sound.remoteClick(); channelUp(); });
    btnChDn.addEventListener('click', () => { Sound.remoteClick(); channelDown(); });
    btnSurprise.addEventListener('click', surpriseMe);
    btnSleep.addEventListener('click', startSleepTimer);

    // NEXT CLIP — surf to the next video within the current channel's playlist.
    if (btnNextClip) {
      btnNextClip.addEventListener('click', () => {
        Sound.remoteClick();
        YouTubePlayer.nextClip();
        showToast('⏭ Next clip');
      });
    }

    // Volume controls the YouTube player.
    btnVolUp.addEventListener('click', () => {
      Sound.remoteClick();
      const v = YouTubePlayer.setVolume(YouTubePlayer.getVolume() + 10);
      showToast(`🔊 Volume ${v}`);
    });
    btnVolDn.addEventListener('click', () => {
      Sound.remoteClick();
      const v = YouTubePlayer.setVolume(YouTubePlayer.getVolume() - 10);
      showToast(`🔉 Volume ${v}`);
    });

    // Numpad
    numpad.querySelectorAll('[data-ch]').forEach(btn => {
      btn.addEventListener('click', () => {
        Sound.remoteClick();
        tuneToChannel(parseInt(btn.dataset.ch));
      });
    });

    // Sound toggle
    soundToggle.addEventListener('click', () => {
      const on = Sound.toggle();
      soundToggle.textContent = on ? '🔊 SFX' : '🔇 SFX';
      soundToggle.style.color = on ? 'var(--phosphor-dim)' : 'var(--phosphor-dim)';
    });

    // Antenna easter egg
    antenna.addEventListener('click', () => {
      Sound.remoteClick();
      StaticFX.startSignalDegrade(tvScreen, 0.8, 3000);
      antenna.style.transform = 'rotate(-15deg)';
      setTimeout(() => antenna.style.transform = '', 3000);
      showToast('📡 Signal degraded...');
    });

    // Any interaction resets idle timer
    document.addEventListener('click', resetIdleTimer);
    document.addEventListener('keydown', resetIdleTimer);
    screensaverEl.addEventListener('click', () => {
      dismissScreensaver();
      resetIdleTimer();
    });

    // Close sign-off on click
    signOffCard.addEventListener('click', () => {
      signOffCard.classList.remove('active');
    });

    // Power button rapid click (5x) → test card
    let powerClicks = 0;
    let powerTimer = null;
    btnPower.addEventListener('click', () => {
      powerClicks++;
      clearTimeout(powerTimer);
      powerTimer = setTimeout(() => { powerClicks = 0; }, 2000);
      if (powerClicks >= 5) {
        powerClicks = 0;
        showTestCard();
      }
    });
  }

  // ============================================================
  // WIRE DIALS
  // ============================================================

  function wireDials() {
    eraDial.querySelectorAll('.dial-opt').forEach(opt => {
      opt.addEventListener('click', () => setEra(opt.dataset.era));
    });

    regionDial.querySelectorAll('.dial-opt').forEach(opt => {
      opt.addEventListener('click', () => setRegion(opt.dataset.region));
    });

    langDial.querySelectorAll('.dial-opt').forEach(opt => {
      opt.addEventListener('click', () => setLang(opt.dataset.lang));
    });
  }

  // ============================================================
  // WIRE SEARCH — jumps to the channel a show surfs on
  // ============================================================

  function wireSearch() {
    let debounceTimer = null;

    searchInput.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        const q = searchInput.value.trim();
        if (q.length < 2) {
          searchResults.classList.remove('open');
          return;
        }

        const results = DB.search(q, state.era, state.lang);
        if (!results.length) {
          searchResults.innerHTML = `<div class="search-result-item" style="color:#334;">No memories found for "${q}"</div>`;
        } else {
          searchResults.innerHTML = results.map(show => `
            <div class="search-result-item" data-show-id="${show.id}">
              ${show.title}
              <span class="search-result-channel">${show.channel.toUpperCase()}</span>
            </div>
          `).join('');

          searchResults.querySelectorAll('.search-result-item[data-show-id]').forEach(item => {
            item.addEventListener('click', () => {
              const show = SHOWS.find(s => s.id === item.dataset.showId);
              if (show) {
                searchResults.classList.remove('open');
                searchInput.value = '';
                const channel = DB.getShowChannelInRegion(show, state.region);
                if (channel) tuneToChannel(channel.number);
                else showToast(`⚠ ${show.title} isn't on a ${state.region} channel`);
              }
            });
          });
        }

        searchResults.classList.add('open');
      }, 250);
    });

    searchInput.addEventListener('blur', () => {
      setTimeout(() => searchResults.classList.remove('open'), 200);
    });

    searchInput.addEventListener('focus', () => {
      if (searchInput.value.length >= 2) {
        searchResults.classList.add('open');
      }
    });
  }

  // ============================================================
  // TEST CARD (power button 5x)
  // ============================================================

  function showTestCard() {
    Sound.signOff();
    signOffCard.classList.add('active');
    setTimeout(() => signOffCard.classList.remove('active'), 5000);
  }

  // ============================================================
  // GLOBAL CALLBACKS (used by Collections/Favorites HTML onclick)
  // ============================================================

  window.toggleFavorite = function(showId, el) {
    const added = Favorites.toggle(showId);
    el.textContent = added ? '💚' : '🤍';
    Sound.remoteClick();
    showToast(added ? '💚 Saved to Hall of Memories' : '🤍 Removed from Hall of Memories');
  };

  // ============================================================
  // KEYBOARD SHORTCUTS
  // ============================================================

  document.addEventListener('keydown', (e) => {
    if (e.target === searchInput) return; // Don't interfere with search

    if (e.key === 'ArrowUp')   { e.preventDefault(); channelUp(); }
    if (e.key === 'ArrowDown') { e.preventDefault(); channelDown(); }
    if (e.key === 's' || e.key === 'S') surpriseMe();
    if (e.key === '/') { e.preventDefault(); searchInput.focus(); }
  });

  // ============================================================
  // WIRE EASTER EGGS (placeholder — hooks live in konami.js)
  // ============================================================

  function wireEasterEggs() {}

  // ============================================================
  // UTILITY
  // ============================================================

  function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // ============================================================
  // BOOT
  // ============================================================

  init();

})();
