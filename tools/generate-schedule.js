// ============================================================
// REWINDTV — CATALOG REFERENCE GENERATOR
//
// Produces docs/schedule.md: the era timeline (which era airs when,
// on which channels) plus the full per-channel/per-era show catalog —
// a clean reference for what content exists, not a day-by-day list.
// For the literal Day 1/2/3... airing order, see
// tools/generate-calendar.js → docs/airing-calendar.md instead.
//
// Usage: node tools/generate-schedule.js
// (Re-run any time data.js changes.)
// ============================================================

const vm = require('vm');
const fs = require('fs');
const path = require('path');

const dataJsPath = path.join(__dirname, '..', 'js', 'data.js');
const scheduleJsPath = path.join(__dirname, '..', 'js', 'schedule.js');
const outPath = path.join(__dirname, '..', 'docs', 'schedule.md');

const sandbox = { console, Date };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(dataJsPath, 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(scheduleJsPath, 'utf8'), sandbox);

const builderScript = `
  let md = "# RewindTV — Catalog & Era Timeline\\n\\n";
  md += "Generated from \`js/data.js\`. Re-run \`node tools/generate-schedule.js\` after editing the catalog.\\n\\n";
  md += "Only ONE era airs site-wide at a time (80s → 90s → 00s → 10s, looping). Up to " + Schedule.CHANNEL_CAP + " channels air per day, each one episode, 4:30–6:30 PM. Rotation is capped at " + Schedule.SEASON_CAP + " episodes/show.\\n\\n";
  md += "For the literal day-by-day airing order, see \`docs/airing-calendar.md\`.\\n\\n";
  md += "---\\n\\n## Era Timeline\\n\\n";

  const { entries, totalDays } = Schedule.getEraTimeline();

  if (!entries.length) {
    md += "_No content catalogued yet for any era._\\n\\n";
  } else {
    md += "| Era | Days | Duration | Channels |\\n";
    md += "|---|---|---|---|\\n";
    entries.forEach(e => {
      const channelNames = e.activeChannels.map(c => c.name).join(', ');
      md += "| " + (ERAS[e.era] ? ERAS[e.era].label : e.era) + " | Day " + e.startDay + "–" + (e.startDay + e.durationDays - 1) + " | " + e.durationDays + " days | " + channelNames + " |\\n";
    });
    md += "\\n_Full cycle repeats every " + totalDays + " days._\\n\\n";

    Schedule.ERA_ORDER.forEach(era => {
      if (!entries.some(e => e.era === era)) {
        md += "_Note: " + (ERAS[era] ? ERAS[era].label : era) + " has zero shows catalogued — skipped until it has at least one._\\n\\n";
      }
    });
  }

  md += "---\\n\\n## Full Catalog\\n\\n";

  CHANNELS.forEach(channel => {
    md += "### " + channel.number + ". " + channel.name + "\\n\\n";

    Object.keys(ERAS).forEach(eraKey => {
      const eraLabel = ERAS[eraKey].label;
      const shows = SHOWS.filter(s =>
        (s.channel === channel.id || s.channel_alt.includes(channel.id)) &&
        s.era.includes(eraKey)
      );

      const banner = channel.banner ? channel.banner[eraKey] : '';
      md += "**" + eraLabel + "**";
      if (banner) md += " — _" + banner + "_";
      md += "\\n\\n";

      if (!shows.length) {
        md += "_No shows catalogued yet._\\n\\n";
        return;
      }

      md += "| Show | Type | Languages | Episodes | Rotation Cap |\\n";
      md += "|---|---|---|---|---|\\n";
      shows.forEach(s => {
        const cap = Math.min(s.episode_count || 12, Schedule.SEASON_CAP);
        md += "| " + s.title + " | " + s.type + " | " + s.languages.join(', ') + " | " + (s.episode_count || '?') + " | " + cap + " |\\n";
      });
      md += "\\n";
    });
  });

  globalThis.__OUTPUT_MD__ = md;
  globalThis.__CHANNEL_COUNT__ = CHANNELS.length;
  globalThis.__SHOW_COUNT__ = SHOWS.length;
`;

vm.runInContext(builderScript, sandbox);

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, sandbox.__OUTPUT_MD__);

console.log(`[generate-schedule] Wrote ${outPath}`);
console.log(`[generate-schedule] ${sandbox.__CHANNEL_COUNT__} channels, ${sandbox.__SHOW_COUNT__} shows`);
