// ============================================================
// REWINDTV — AIRING CALENDAR GENERATOR
//
// Produces docs/airing-calendar.md: a literal DAY-BY-DAY calendar
// (Day 1, Day 2, Day 3...) showing exactly which show + episode airs
// on which channel each day. Follow this directly while downloading/
// uploading, in order. For the catalog/era-timeline reference instead,
// see tools/generate-schedule.js → docs/schedule.md.
//
// Usage: node tools/generate-calendar.js [numberOfDays]
// Defaults to 45 days.
// ============================================================

const vm = require('vm');
const fs = require('fs');
const path = require('path');

const DAYS_TO_PRINT = parseInt(process.argv[2], 10) || 45;

const dataJsPath = path.join(__dirname, '..', 'js', 'data.js');
const scheduleJsPath = path.join(__dirname, '..', 'js', 'schedule.js');
const outPath = path.join(__dirname, '..', 'docs', 'airing-calendar.md');

const sandbox = { console, Date };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(dataJsPath, 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(scheduleJsPath, 'utf8'), sandbox);

const builderScript = `
  let md = "# RewindTV — Day-by-Day Airing Calendar\\n\\n";
  md += "Generated from \`js/data.js\` + \`js/schedule.js\`. Re-run \`node tools/generate-calendar.js [days]\` after editing the catalog.\\n\\n";
  md += "**Follow this table in order** — it's exactly what will air, Day 1 onward. For the catalog reference, see \`docs/schedule.md\`.\\n\\n";
  md += "---\\n\\n";

  const first = Schedule.getLineupForDay(0);
  if (!first.era) {
    md += "_Nothing will air yet — every era has zero shows catalogued._\\n\\n";
  } else {
    let lastChannelKey = null;
    let lastEra = null;

    for (let day = 0; day < ${DAYS_TO_PRINT}; day++) {
      const lineup = Schedule.getLineupForDay(day);
      const channelKey = lineup.channels.map(c => c.channel.id).join(',');

      if (channelKey !== lastChannelKey || lineup.era !== lastEra) {
        if (lastChannelKey !== null) md += "\\n";
        md += "## " + (ERAS[lineup.era] ? ERAS[lineup.era].label : lineup.era) + " era — " +
          lineup.channels.map(c => c.channel.name).join(', ') + "\\n\\n";
        md += "| Day | " + lineup.channels.map(c => "CH" + c.channel.number).join(' | ') + " |\\n";
        md += "|---|" + lineup.channels.map(() => '---').join('|') + "|\\n";
        lastChannelKey = channelKey;
        lastEra = lineup.era;
      }

      const cells = lineup.channels.map(c => c.show ? (c.show.title + " Ep." + c.episode) : 'off air');
      md += "| " + (day + 1) + " | " + cells.join(' | ') + " |\\n";
    }
    md += "\\n";
  }

  globalThis.__OUTPUT_MD__ = md;
`;

vm.runInContext(builderScript, sandbox);

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, sandbox.__OUTPUT_MD__);

console.log(`[generate-calendar] Wrote ${outPath} (${DAYS_TO_PRINT} days)`);
