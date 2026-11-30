/* ============================================================
   REWINDTV — DAILY AIRING EMAIL (Google Apps Script)

   100% free — runs inside your Google account, no server/hosting,
   sends via your own Gmail (free quota: 100 emails/day on a
   personal account, 1500/day on Workspace).

   Mirrors js/schedule.js exactly: only ONE era airs site-wide at a
   time (80s → 90s → 00s → 10s), and up to 4 channels each air one
   episode per day. This email just announces those, nothing else.

   SETUP (see email/README.md for full steps):
   1. Push data/content-db.json somewhere with a public raw URL
      (e.g. GitHub raw). Paste that URL into CONTENT_DB_URL below.
   2. Create a Google Sheet with one column: Email. Paste its ID
      into SUBSCRIBER_SHEET_ID below.
   3. Open script.google.com → New Project → paste this whole file
      in as Code.gs.
   4. Run `setupDailyTrigger` once (Apps Script will ask you to
      authorize Gmail + external requests — that's expected).
   5. Done. sendDailyGuide() now runs automatically every morning.
   ============================================================ */

const CONTENT_DB_URL = 'PASTE_YOUR_RAW_CONTENT_DB_JSON_URL_HERE';
const SUBSCRIBER_SHEET_ID = 'PASTE_YOUR_GOOGLE_SHEET_ID_HERE';
const SEND_HOUR_IST = 7; // 7 AM IST — announces that evening's 4:30–6:30 PM airing

const ERA_ORDER = ['50s', '60s', '70s', '80s', '90s', '00s', '10s'];
const CHANNEL_CAP = 4;
const SEASON_CAP = 26;
const EPOCH = new Date(2026, 0, 1);
// Which region's lineup this daily email announces. The India audience
// is primary; change to 'global' (or send two emails) if needed.
const EMAIL_REGION = 'india';

// ============================================================
// ENTRY POINT — call this once to install the daily trigger
// ============================================================
function setupDailyTrigger() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'sendDailyGuide')
    .forEach(t => ScriptApp.deleteTrigger(t));

  ScriptApp.newTrigger('sendDailyGuide')
    .timeBased()
    .atHour(SEND_HOUR_IST)
    .everyDays(1)
    .inTimezone('Asia/Kolkata')
    .create();

  Logger.log('Daily trigger installed for %s:00 IST', SEND_HOUR_IST);
}

// ============================================================
// MAIN JOB
// ============================================================
function sendDailyGuide() {
  const db = fetchContentDb();
  const subscribers = getSubscribers();

  if (!subscribers.length) {
    Logger.log('No subscribers found — skipping send.');
    return;
  }

  const dateStr = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'EEEE, d MMMM yyyy');
  const lineup = getTodaysLineup(db);
  const html = buildEmailHtml(lineup, dateStr);

  subscribers.forEach(sub => {
    GmailApp.sendEmail(sub.email, `📺 Today's RewindTV Airing — ${lineup.era || 'off'} era, 4:30–6:30 PM`, '', { htmlBody: html });
  });
  Logger.log('Sent daily airing email to %s recipient(s)', subscribers.length);
}

function fetchContentDb() {
  const res = UrlFetchApp.fetch(CONTENT_DB_URL, { muteHttpExceptions: true });
  return JSON.parse(res.getContentText());
}

function getSubscribers() {
  const sheet = SpreadsheetApp.openById(SUBSCRIBER_SHEET_ID).getSheets()[0];
  const rows = sheet.getDataRange().getValues();
  return rows.slice(1).filter(r => r[0]).map(r => ({ email: String(r[0]).trim() }));
}

// ============================================================
// SCHEDULE LOGIC — mirrors js/schedule.js exactly
// ============================================================
function dayIndex() {
  return Math.floor((new Date() - EPOCH) / 86400000);
}

function effectiveEpisodeCount(show) {
  return Math.min(show.episode_count || 12, SEASON_CAP);
}

function getRotationQueue(db, channelId, era) {
  return db.shows
    .filter(s => {
      const onChannel = s.channel === channelId || (s.channel_alt || []).includes(channelId);
      return onChannel && s.era.includes(era);
    })
    .slice()
    .sort((a, b) => a.id.localeCompare(b.id));
}

function getActiveChannelsForEra(db, era) {
  return db.channels
    .filter(ch => ch.region === EMAIL_REGION)
    .sort((a, b) => a.number - b.number)
    .filter(ch => getRotationQueue(db, ch.id, era).length > 0)
    .slice(0, CHANNEL_CAP);
}

function eraDurationDays(db, era) {
  const channels = getActiveChannelsForEra(db, era);
  if (!channels.length) return 0;
  return Math.max.apply(null, channels.map(ch => {
    const queue = getRotationQueue(db, ch.id, era);
    return queue.reduce((sum, s) => sum + effectiveEpisodeCount(s), 0);
  }));
}

function getEraTimeline(db) {
  let cursor = 0;
  const timeline = ERA_ORDER.map(era => {
    const duration = eraDurationDays(db, era);
    const entry = { era, startDay: cursor, durationDays: duration, activeChannels: getActiveChannelsForEra(db, era) };
    cursor += duration;
    return entry;
  }).filter(entry => entry.durationDays > 0);
  return { entries: timeline, totalDays: cursor };
}

function resolveQueuePosition(db, channelId, era, localDay) {
  const queue = getRotationQueue(db, channelId, era);
  if (!queue.length) return null;
  const totalUnits = queue.reduce((sum, s) => sum + effectiveEpisodeCount(s), 0);
  if (totalUnits <= 0) return null;

  let position = ((localDay % totalUnits) + totalUnits) % totalUnits;
  for (let i = 0; i < queue.length; i++) {
    const count = effectiveEpisodeCount(queue[i]);
    if (position < count) return { show: queue[i], episode: position + 1 };
    position -= count;
  }
  return null;
}

function getTodaysLineup(db) {
  const { entries, totalDays } = getEraTimeline(db);
  if (!entries.length || totalDays <= 0) return { era: null, channels: [] };

  const today = dayIndex();
  const loopedDay = ((today % totalDays) + totalDays) % totalDays;
  const active = entries.find(e => loopedDay >= e.startDay && loopedDay < e.startDay + e.durationDays);
  if (!active) return { era: null, channels: [] };

  const localDay = loopedDay - active.startDay;
  const channels = active.activeChannels.map(channel => {
    const content = resolveQueuePosition(db, channel.id, active.era, localDay);
    return { channel, show: content ? content.show : null, episode: content ? content.episode : null };
  });

  return { era: active.era, channels };
}

// ============================================================
// EMAIL TEMPLATE — simple, matches the site's phosphor-green look
// ============================================================
function buildEmailHtml(lineup, dateStr) {
  if (!lineup.era || !lineup.channels.length) {
    return `
      <div style="background:#0a0a12;padding:24px;font-family:Verdana,sans-serif;color:#39ff14;max-width:500px;margin:0 auto;border:2px solid #1a7a06;text-align:center;">
        <div style="font-size:20px;font-weight:bold;">📺 REWIND TV</div>
        <div style="margin-top:10px;color:#7a5500;">Nothing scheduled yet — check back once more shows are catalogued.</div>
      </div>`;
  }

  const rows = lineup.channels.map(entry => {
    const title = entry.show ? `${entry.show.title} — Ep. ${entry.episode}` : '— off air today —';
    return `
      <tr>
        <td style="padding:8px 12px;color:#7a5500;font-family:monospace;font-size:12px;">CH ${entry.channel.number}</td>
        <td style="padding:8px 12px;color:#334;font-family:monospace;font-size:12px;">${entry.channel.name}</td>
        <td style="padding:8px 12px;color:#39ff14;font-family:monospace;font-size:13px;">${title}</td>
      </tr>`;
  }).join('');

  return `
  <div style="background:#0a0a12;padding:24px;font-family:Verdana,sans-serif;max-width:560px;margin:0 auto;border:2px solid #1a7a06;">
    <div style="text-align:center;margin-bottom:16px;">
      <div style="font-size:22px;font-weight:bold;color:#39ff14;text-shadow:0 0 6px #39ff14;">📺 REWIND TV</div>
      <div style="font-size:12px;color:#ffb300;">${dateStr} — ${lineup.era} era — 4:30–6:30 PM</div>
    </div>
    <table style="width:100%;border-collapse:collapse;background:#050508;">${rows}</table>
  </div>`;
}
