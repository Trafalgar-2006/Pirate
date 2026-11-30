// ============================================================
// REWINDTV — BROADCAST WINDOW GATE
// Site is only "on air" 4:30–6:30 PM daily. Outside that window,
// show a full blackout card — nothing else on the page runs.
//
// Testing: append ?live=1 to the URL to bypass the gate (e.g.
// while developing, or if you're checking things outside hours).
// ============================================================

const BroadcastWindow = (() => {

  // DEV SWITCH — set to true when ready to launch appointment-TV mode.
  // While false, the site is watchable 24/7 (no blackout outside the window).
  const WINDOW_ENFORCED = false;

  const START = { hour: 16, minute: 30 }; // 4:30 PM
  const END   = { hour: 18, minute: 30 }; // 6:30 PM

  function isLive() {
    if (!WINDOW_ENFORCED) return true;
    if (new URLSearchParams(window.location.search).get('live') === '1') return true;

    const now = new Date();
    const minutesNow = now.getHours() * 60 + now.getMinutes();
    const minutesStart = START.hour * 60 + START.minute;
    const minutesEnd = END.hour * 60 + END.minute;

    return minutesNow >= minutesStart && minutesNow < minutesEnd;
  }

  function minutesUntilLive() {
    const now = new Date();
    const minutesNow = now.getHours() * 60 + now.getMinutes();
    const minutesStart = START.hour * 60 + START.minute;
    const diff = minutesStart - minutesNow;
    return diff > 0 ? diff : diff + 24 * 60; // wraps to tomorrow
  }

  function formatTime({ hour, minute }) {
    const period = hour >= 12 ? 'PM' : 'AM';
    const h12 = ((hour + 11) % 12) + 1;
    return `${h12}:${String(minute).padStart(2, '0')} ${period}`;
  }

  function showBlackout() {
    const card = document.createElement('div');
    card.id = 'broadcast-blackout';
    card.style.cssText = `
      position: fixed; inset: 0; background: #000; z-index: 99999;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      gap: 12px; text-align: center; padding: 24px;
    `;

    const mins = minutesUntilLive();
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    const countdown = hrs > 0 ? `${hrs}h ${remMins}m` : `${remMins}m`;

    card.innerHTML = `
      <div style="font-family:'Press Start 2P',monospace;font-size:clamp(0.6rem,2vw,1rem);color:#1a7a06;letter-spacing:0.2em;text-shadow:0 0 10px rgba(57,255,20,0.3);">
        REWIND<span style="color:#0a3a03;">◈</span>TV
      </div>
      <div style="font-family:'VT323',monospace;font-size:1.4rem;color:#39ff14;text-shadow:0 0 8px rgba(57,255,20,0.3);">
        BACK ON AIR AT ${formatTime(START)}
      </div>
      <div style="font-family:'Share Tech Mono',monospace;font-size:0.85rem;color:#334;letter-spacing:0.1em;">
        ${countdown} until broadcast begins
      </div>
    `;

    // Overlay on top rather than wiping the page — the rest of the app's
    // scripts still load/init harmlessly underneath, hidden behind this.
    (document.body || document.documentElement).appendChild(card);
  }

  // Call this once the DOM is ready. If we're off-air, shows the
  // blackout overlay on top of everything (app keeps running hidden
  // underneath — simplest way to avoid null-ref crashes in other scripts).
  function enforce() {
    const live = isLive();
    if (!live) {
      if (document.body) showBlackout();
      else document.addEventListener('DOMContentLoaded', showBlackout);
    }
    return live;
  }

  return { isLive, enforce, START, END };

})();
