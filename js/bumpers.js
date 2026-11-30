// ============================================================
// REWINDTV — CHANNEL BUMPERS
// The 5-15s "station ID" interstitials that played between shows
// on real channels. Built as an in-page overlay (logo + jingle),
// not a hosted video clip — so it works with zero media backend
// and never assumes a hosting source. If a real bumper clip is
// ever registered as a MediaRef, playBumper() will prefer that.
// ============================================================

const Bumpers = (() => {

  let overlayEl = null;

  function ensureOverlay() {
    if (overlayEl) return overlayEl;

    overlayEl = document.createElement('div');
    overlayEl.id = 'bumper-overlay';
    overlayEl.style.cssText = `
      position:absolute; inset:0; z-index:35;
      display:flex; align-items:center; justify-content:center;
      background:#000; opacity:0; pointer-events:none;
      transition:opacity 0.25s;
    `;
    overlayEl.innerHTML = `<div id="bumper-text" style="
      font-family: var(--font-pixel);
      letter-spacing:0.2em;
      text-transform:uppercase;
      text-align:center;
      animation: crt-flicker 1.5s infinite;
    "></div>`;

    const screen = document.getElementById('tv-screen');
    if (screen) screen.appendChild(overlayEl);
    return overlayEl;
  }

  function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

  // Play a short in-screen station ID for `channel`, tinted by `era`.
  // Returns a promise that resolves once the bumper has finished.
  async function play(channel, era) {
    const overlay = ensureOverlay();
    const textEl = overlay.querySelector('#bumper-text');

    const eraColors = {
      '80s': { color: '#ff8844', size: '0.75rem' },
      '90s': { color: '#cc8833', size: '0.7rem' },
      '00s': { color: '#39ff14', size: '0.6rem' },
      '10s': { color: '#88aaff', size: '0.55rem' },
    };
    const tint = eraColors[era] || eraColors['90s'];

    textEl.style.color = tint.color;
    textEl.style.fontSize = tint.size;
    textEl.style.textShadow = `0 0 12px ${tint.color}`;
    textEl.innerHTML = `${channel.name}<br><span style="font-size:0.5em;opacity:0.7;">You're watching ${channel.shortName}</span>`;

    Sound.bumperTone();
    overlay.style.pointerEvents = 'auto';
    overlay.style.opacity = '1';

    await delay(1400);

    overlay.style.opacity = '0';
    await delay(300);
    overlay.style.pointerEvents = 'none';
  }

  return { play };

})();
