// ============================================================
// REWINDTV — AIRING CALENDAR CSV EXPORTER
//
// Produces docs/airing-calendar.csv: one row per channel per day,
// opens directly in Excel/Google Sheets. Columns: Day, Era, Channel
// Number, Channel Name, Show, Episode. Meant as your upload
// checklist — sort/filter by Channel or Show to plan your work.
//
// Usage: node tools/generate-calendar-csv.js [numberOfDays]
// Defaults to 90 days (3 months).
// ============================================================

const vm = require('vm');
const fs = require('fs');
const path = require('path');

const DAYS_TO_PRINT = parseInt(process.argv[2], 10) || 90;

const dataJsPath = path.join(__dirname, '..', 'js', 'data.js');
const scheduleJsPath = path.join(__dirname, '..', 'js', 'schedule.js');
const outPath = path.join(__dirname, '..', 'docs', 'airing-calendar.csv');

const sandbox = { console, Date };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(dataJsPath, 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(scheduleJsPath, 'utf8'), sandbox);

function csvEscape(value) {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

const builderScript = `
  const rows = [['Region', 'Day', 'Era', 'Channel Number', 'Channel Name', 'Show', 'Episode']];

  ['india', 'global'].forEach(region => {
    for (let day = 0; day < ${DAYS_TO_PRINT}; day++) {
      const lineup = Schedule.getLineupForDay(day, region);
      if (!lineup.era) {
        rows.push([region, day + 1, 'none', '', '', 'nothing scheduled', '']);
        continue;
      }
      lineup.channels.forEach(c => {
        rows.push([
          region,
          day + 1,
          lineup.era,
          c.channel.number,
          c.channel.name,
          c.show ? c.show.title : 'off air',
          c.show ? c.episode : '',
        ]);
      });
    }
  });

  globalThis.__ROWS__ = JSON.stringify(rows);
`;

vm.runInContext(builderScript, sandbox);
const rows = JSON.parse(sandbox.__ROWS__);

const csv = rows.map(row => row.map(csvEscape).join(',')).join('\r\n');

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, csv);

console.log(`[generate-calendar-csv] Wrote ${outPath} (${DAYS_TO_PRINT} days, ${rows.length - 1} rows)`);
