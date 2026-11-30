// ============================================================
// REWINDTV — "WHAT'S ON NOW" TICKER
// Renders the minimal bottom rail from real DB data instead of
// the static placeholder markup, refreshed on era/lang/channel
// changes and every 30 minutes to mimic a live schedule.
// ============================================================

const Ticker = (() => {

  let trackEl = null;
  let refreshInterval = null;

  function init() {
    trackEl = document.getElementById('ticker-track');
  }

  function render(era, lang) {
    if (!trackEl) return;

    const onNow = DB.getOnNow(era, lang);
    if (!onNow.length) {
      trackEl.innerHTML = `<span class="ticker-item">📡 No memories scheduled for this era / language yet</span>`;
      return;
    }

    const items = onNow.map(show => {
      const channel = DB.getChannel(show.channel);
      const chNum = channel ? String(channel.number).padStart(2, '0') : '--';
      return `<span class="ticker-item">📡 <span class="ticker-ch">CH${chNum}:</span> ${channel ? channel.shortName : ''}<span class="ticker-dot"> • </span>${show.title}<span class="ticker-dot"> • </span></span>`;
    });

    // Duplicate the sequence once for the seamless CSS scroll loop
    trackEl.innerHTML = items.join('') + items.join('');
  }

  function start(era, lang) {
    init();
    render(era, lang);
    clearInterval(refreshInterval);
    refreshInterval = setInterval(() => render(era, lang), 30 * 60 * 1000);
  }

  return { start, render };

})();
