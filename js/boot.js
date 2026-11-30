// ============================================================
// REWINDTV — BOOT SEQUENCE CONTROLLER
// Handles: click → CRT on → static → logo → era selector → home
// ============================================================

(function() {
  'use strict';

  // ---- DOM refs ----
  const bootStage       = document.getElementById('boot-stage');
  const powerFlash      = document.getElementById('power-flash');
  const bootStaticEl    = document.getElementById('boot-static');
  const bootLogo        = document.getElementById('boot-logo');
  const bootLoading     = document.getElementById('boot-loading');
  const bootProgressWrap= document.getElementById('boot-progress-wrap');
  const bootProgressBar = document.getElementById('boot-progress-bar');
  const clickPrompt     = document.getElementById('click-prompt');
  const eraSelector     = document.getElementById('era-selector');
  const lineupTitle     = document.getElementById('lineup-era-title');
  const lineupSub       = document.getElementById('lineup-era-sub');
  const lineupOptions   = document.getElementById('lineup-options');
  const tuneInBtn       = document.getElementById('tune-in-btn');
  const bootStatus      = document.getElementById('boot-status');

  let hasStarted = false;

  // ---- Init static FX ----
  StaticFX.initBoot(bootStaticEl);

  // ============================================================
  // STEP 1 — Click anywhere to start
  // ============================================================

  document.addEventListener('click', function onFirstClick() {
    if (hasStarted) return;
    hasStarted = true;
    document.removeEventListener('click', onFirstClick);

    Sound.init();
    startBootSequence();
  }, { once: false });

  // ============================================================
  // BOOT SEQUENCE
  // ============================================================

  async function startBootSequence() {
    // Hide click prompt
    clickPrompt.style.opacity = '0';
    clickPrompt.style.transition = 'opacity 0.3s';

    await delay(300);

    // --- 1. Power-on click sound ---
    Sound.crtPowerOn();

    // --- 2. White flash (CRT turning on) ---
    powerFlash.style.opacity = '1';
    await delay(80);
    powerFlash.style.transition = 'opacity 0.4s ease-out';
    powerFlash.style.opacity = '0';

    // --- 3. Full static burst ---
    bootStaticEl.style.opacity = '1';
    StaticFX.startBootStatic(1.0);

    await delay(200);

    // --- 4. VHS tracking bars sweep ---
    StaticFX.animateTrackingBars(document.body, 4);

    await delay(800);

    // --- 5. Static fades, logo appears ---
    bootStaticEl.style.transition = 'opacity 0.6s ease-out';
    bootStaticEl.style.opacity = '0.3';

    await delay(300);

    StaticFX.stopBootStatic();
    bootStaticEl.style.opacity = '0';

    // --- 6. Logo fades in ---
    bootLogo.classList.add('visible');

    await delay(600);

    // --- 7. Loading text + progress bar ---
    bootLoading.classList.add('visible');
    bootProgressWrap.classList.add('visible');

    // Animate progress bar with ticks
    await animateProgress();

    // --- 8. Quick static flicker before era selector ---
    await delay(300);

    bootStaticEl.style.transition = 'opacity 0.1s';
    bootStaticEl.style.opacity = '0.7';
    StaticFX.startBootStatic(0.8);
    Sound.channelSwitch();

    await delay(200);

    bootStaticEl.style.opacity = '0';
    StaticFX.stopBootStatic();

    // --- 9. Era selector appears ---
    bootLogo.style.transition = 'opacity 0.4s, transform 0.4s';
    bootLogo.style.opacity = '0.15';
    bootLogo.style.transform = 'translateY(-12px) scale(0.95)';

    await delay(300);

    renderTonightsLineup();
    eraSelector.classList.add('visible');
    Sound.mechanicalClick();

    // Update status
    bootStatus.textContent = 'Tap Tune In to start watching';
  }

  // ---- Preview: the channel lineup for the saved region + decade ----
  // Looping-surf model — shows which channels have content ready to surf.
  function renderTonightsLineup() {
    const region = localStorage.getItem('rewindtv_region') || 'india';
    const era = localStorage.getItem('rewindtv_era') || '00s';
    DB.setRegion(region);

    const eraLabel = (ERAS[era] && ERAS[era].label) || era;
    lineupTitle.textContent = `${region.toUpperCase()} · ${eraLabel}`;
    lineupSub.textContent = 'Channel surf, any decade';

    const channels = DB.getAllChannels();
    lineupOptions.innerHTML = channels.map(ch => {
      const hasContent = typeof Playlists !== 'undefined' && Playlists.get(ch.id, era);
      return `
        <div class="era-option lineup-row" style="${hasContent ? '' : 'opacity:0.45;'}">
          <div class="era-emoji">${hasContent ? '📺' : '📴'}</div>
          <div class="era-text">
            <span class="era-label">CH ${ch.number} — ${ch.name}</span>
            <span class="era-years">${hasContent ? 'Signal ready' : 'No playlist yet'}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  // ---- Progress bar animation ----
  async function animateProgress() {
    const steps = [
      { target: 15, delay: 120, label: 'Rewinding tapes...' },
      { target: 32, delay: 200, label: 'Adjusting antenna...' },
      { target: 55, delay: 180, label: 'Tuning frequencies...' },
      { target: 71, delay: 150, label: 'Loading channel data...' },
      { target: 88, delay: 200, label: 'Almost there...' },
      { target: 100, delay: 250, label: 'Ready!' },
    ];

    for (const step of steps) {
      bootProgressBar.style.width = step.target + '%';
      bootLoading.textContent = step.label;
      Sound.bootTick();
      await delay(step.delay);
    }

    await delay(400);
  }

  // ---- Tune In button ----
  tuneInBtn.addEventListener('click', async () => {
    Sound.remoteClick();
    tuneInBtn.textContent = 'Tuning In...';
    tuneInBtn.disabled = true;

    localStorage.setItem('rewindtv_lang', localStorage.getItem('rewindtv_lang') || 'all');
    localStorage.setItem('rewindtv_first_visit', 'false');

    // Static flash transition
    bootStaticEl.style.transition = 'opacity 0.15s';
    bootStaticEl.style.opacity = '0.9';
    StaticFX.startBootStatic(1.0);
    Sound.channelSwitch();

    await delay(150);

    bootStaticEl.style.opacity = '1';

    await delay(250);

    // Navigate to home
    window.location.href = 'home.html';
  });

  // ---- Keyboard: Enter to tune in ----
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && eraSelector.classList.contains('visible')) {
      tuneInBtn.click();
    }
  });

  // ============================================================
  // UTILITY
  // ============================================================

  function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

})();
