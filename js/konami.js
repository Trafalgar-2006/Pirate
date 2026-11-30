// ============================================================
// REWINDTV — EASTER EGGS (konami.js)
// Konami Code → XP theme
// Type '1999' → Windows 98
// Type '2005' → CN City
// Type '2001' → Toonami
// ============================================================

(function () {
  'use strict';

  // ---- Konami code sequence ----
  const KONAMI = [
    'ArrowUp','ArrowUp','ArrowDown','ArrowDown',
    'ArrowLeft','ArrowRight','ArrowLeft','ArrowRight',
    'b','a'
  ];

  let konamiProgress = 0;
  let typeBuffer = '';
  let typeTimer = null;

  // Track key sequence for Konami
  document.addEventListener('keydown', (e) => {
    // Konami code check
    if (e.key === KONAMI[konamiProgress]) {
      konamiProgress++;
      if (konamiProgress === KONAMI.length) {
        konamiProgress = 0;
        activateXPTheme();
      }
    } else {
      konamiProgress = 0;
    }

    // Type buffer for secret codes (ignore if typing in input)
    if (e.target.tagName === 'INPUT') return;
    if (e.key.length === 1) {
      typeBuffer += e.key;
      clearTimeout(typeTimer);
      typeTimer = setTimeout(() => { typeBuffer = ''; }, 2000);
      checkTypeCodes();
    }
  });

  function checkTypeCodes() {
    if (typeBuffer.includes('1999')) {
      typeBuffer = '';
      activateWin98Theme();
    } else if (typeBuffer.includes('2005')) {
      typeBuffer = '';
      activateCNCity();
    } else if (typeBuffer.includes('2001')) {
      typeBuffer = '';
      activateToonamiTheme();
    }
  }

  // ============================================================
  // WINDOWS XP THEME
  // ============================================================

  function activateXPTheme() {
    Sound.konamiFanfare();
    showEasterEggToast('🖥️ KONAMI CODE ACTIVATED — Windows XP Mode', 5000);

    // XP-style overrides
    document.body.style.cssText += `
      --bg-void: #3a6ea5 !important;
      --bg-dark: #245edb !important;
      --phosphor-green: #000080 !important;
      --phosphor-dim: #00008b !important;
      --screen-bg: #ffffff !important;
      --remote-body: #d4d0c8 !important;
      --remote-face: #ece9d8 !important;
      --remote-button: #d4d0c8 !important;
      --remote-text: #000000 !important;
    `;

    // Add XP taskbar
    const taskbar = document.createElement('div');
    taskbar.id = 'xp-taskbar';
    taskbar.innerHTML = `
      <div style="
        position:fixed;bottom:0;left:0;right:0;
        height:30px;
        background:linear-gradient(to bottom, #245edb, #1e4dc4);
        border-top:1px solid #5a94e8;
        display:flex;align-items:center;
        z-index:9999;
        font-family:'Tahoma',sans-serif;font-size:11px;
        padding:0 4px;
        gap:4px;
      ">
        <div style="
          background:linear-gradient(to right, #3c9e3c, #2a8a2a);
          color:white;font-weight:bold;
          padding:2px 8px;border-radius:3px;
          cursor:pointer;
          font-size:12px;
        ">🏁 Start</div>
        <div style="flex:1;"></div>
        <div style="color:white;font-size:10px;padding:0 8px;">
          ${new Date().toLocaleTimeString()}
        </div>
      </div>
    `;
    document.body.appendChild(taskbar);

    // Add "Luna" style to channel info bar
    const infoBar = document.getElementById('channel-info-bar');
    if (infoBar) {
      infoBar.style.background = '#ece9d8';
      infoBar.style.border = '2px solid #0054e3';
      infoBar.style.color = '#000080';
    }

    // Remove after 20 seconds
    setTimeout(() => deactivateEasterEgg(taskbar), 20000);
  }

  // ============================================================
  // WINDOWS 98 THEME (type '1999')
  // ============================================================

  function activateWin98Theme() {
    Sound.startupChime();
    showEasterEggToast('💾 1999 UNLOCKED — Windows 98 Mode', 5000);

    document.body.style.cssText += `
      --bg-void: #008080 !important;
      --bg-dark: #008080 !important;
      --phosphor-green: #000000 !important;
      --phosphor-dim: #444444 !important;
      --screen-bg: #c0c0c0 !important;
      --remote-body: #c0c0c0 !important;
      --remote-face: #d4d0c8 !important;
      --remote-button: #c0c0c0 !important;
      --remote-text: #000000 !important;
      --crt-glow: rgba(0,0,0,0.1) !important;
    `;

    const win98bar = document.createElement('div');
    win98bar.id = 'win98-taskbar';
    win98bar.innerHTML = `
      <div style="
        position:fixed;bottom:0;left:0;right:0;
        height:28px;
        background:#c0c0c0;
        border-top:2px solid #fff;
        display:flex;align-items:center;
        z-index:9999;
        font-family:'MS Sans Serif','Arial',sans-serif;font-size:11px;
        padding:0 2px;
        gap:2px;
        box-shadow: inset -1px -1px #808080, inset 1px 1px #fff;
      ">
        <div style="
          background:#c0c0c0;
          color:black;font-weight:bold;
          padding:2px 6px;
          border:2px solid;
          border-color:white #808080 #808080 white;
          cursor:pointer;font-size:11px;
          display:flex;align-items:center;gap:4px;
        ">
          <span>⊞</span> Start
        </div>
        <div style="width:2px;height:20px;border-left:1px solid #808080;border-right:1px solid white;margin:0 4px;"></div>
        <div style="flex:1;"></div>
        <div style="
          border:2px solid;
          border-color:#808080 white white #808080;
          padding:1px 6px;
          font-size:10px;
        ">
          ${new Date().toLocaleTimeString()}
        </div>
      </div>
    `;
    document.body.appendChild(win98bar);

    setTimeout(() => deactivateEasterEgg(win98bar), 20000);
  }

  // ============================================================
  // CN CITY THEME (type '2005')
  // ============================================================

  function activateCNCity() {
    Sound.startupChime();
    showEasterEggToast('📺 2005 UNLOCKED — Cartoon Network City Era', 5000);

    document.body.style.cssText += `
      --bg-void: #000000 !important;
      --bg-dark: #0a0a0a !important;
      --phosphor-green: #ff6600 !important;
      --phosphor-dim: #aa3300 !important;
      --crt-glow: rgba(255,102,0,0.15) !important;
      --crt-glow-strong: rgba(255,102,0,0.4) !important;
      --era-tint: rgba(255,102,0,0.04) !important;
      --amber: #ff3300 !important;
    `;

    const cnBadge = document.createElement('div');
    cnBadge.id = 'cn-badge';
    cnBadge.innerHTML = `
      <div style="
        position:fixed;top:50px;right:16px;
        font-family:'Impact','Arial',sans-serif;
        font-size:2rem;
        color:#ff6600;
        text-shadow:2px 2px 0 #000,0 0 20px rgba(255,102,0,0.5);
        z-index:9999;
        letter-spacing:-2px;
        animation:crt-flicker 3s infinite;
        pointer-events:none;
      ">CN</div>
    `;
    document.body.appendChild(cnBadge);

    setTimeout(() => deactivateEasterEgg(cnBadge), 20000);
  }

  // ============================================================
  // TOONAMI THEME (type '2001')
  // ============================================================

  function activateToonamiTheme() {
    Sound.startupChime();
    showEasterEggToast('🚀 2001 UNLOCKED — Toonami Era', 5000);

    document.body.style.cssText += `
      --bg-void: #000010 !important;
      --bg-dark: #00001a !important;
      --phosphor-green: #4488ff !important;
      --phosphor-dim: #224488 !important;
      --crt-glow: rgba(68,136,255,0.15) !important;
      --crt-glow-strong: rgba(68,136,255,0.4) !important;
      --era-tint: rgba(68,136,255,0.05) !important;
    `;

    const tomWatermark = document.createElement('div');
    tomWatermark.id = 'toonami-mark';
    tomWatermark.innerHTML = `
      <div style="
        position:fixed;bottom:60px;right:16px;
        font-family:'Impact','Arial',sans-serif;
        font-size:1rem;
        color:rgba(68,136,255,0.25);
        z-index:9;
        letter-spacing:0.2em;
        text-transform:uppercase;
        pointer-events:none;
        writing-mode:vertical-rl;
      ">TOONAMI</div>
    `;
    document.body.appendChild(tomWatermark);

    setTimeout(() => deactivateEasterEgg(tomWatermark), 20000);
  }

  // ============================================================
  // DEACTIVATE — Restore default
  // ============================================================

  function deactivateEasterEgg(el) {
    if (el) el.remove();
    document.body.style.cssText = '';
    // Era is global/automatic (js/schedule.js) — restore whatever's
    // actually airing today, not a stale/unset localStorage value.
    const lineup = (typeof Schedule !== 'undefined') ? Schedule.getTodaysLineup() : null;
    const era = (lineup && lineup.era) || '90s';
    document.body.classList.add(`era-${era}`);
    showEasterEggToast('Back to normal...', 2000);
  }

  // ============================================================
  // EASTER EGG TOAST (special style)
  // ============================================================

  function showEasterEggToast(msg, duration = 4000) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = '⭐ ' + msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), duration);
  }

})();
