// ============================================================
// REWINDTV — CONTENT DB EXPORTER
//
// Turns js/data.js (a browser <script> global) into a plain JSON
// file the Google Apps Script daily-email job can fetch over HTTP.
// Run this locally whenever data.js changes, then push data/content-db.json
// to GitHub (or anywhere with a public raw URL) — no server needed.
//
// Usage:  node tools/export-content-db.js
// ============================================================

const vm = require('vm');
const fs = require('fs');
const path = require('path');

const dataJsPath = path.join(__dirname, '..', 'js', 'data.js');
const outPath = path.join(__dirname, '..', 'data', 'content-db.json');

const sandbox = { console };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(dataJsPath, 'utf8'), sandbox);

const exportScript = `
  JSON.stringify({
    channels: CHANNELS,
    eras: ERAS,
    airtimeSlots: AIRTIME_SLOTS,
    shows: SHOWS.map(s => ({
      id: s.id, title: s.title, type: s.type,
      channel: s.channel, channel_alt: s.channel_alt,
      era: s.era, languages: s.languages, airtime: s.airtime,
      seasons: s.seasons, episode_count: s.episode_count,
    })),
  });
`;

const json = vm.runInContext(exportScript, sandbox);
fs.writeFileSync(outPath, json);

console.log(`[export-content-db] Wrote ${outPath}`);
console.log(`[export-content-db] ${JSON.parse(json).shows.length} shows, ${JSON.parse(json).channels.length} channels`);
