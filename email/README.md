# RewindTV Daily Guide Email — Free Setup (Google Apps Script)

Zero cost, zero hosting. Runs entirely inside your Google account.

## 1. Get `content-db.json` onto a public URL

```bash
node tools/export-content-db.js
```

This writes `data/content-db.json`. Push your repo to GitHub (a free
public repo is fine — the JSON only contains show titles/metadata,
nothing sensitive), then your public URL is:

```
https://raw.githubusercontent.com/<your-username>/<your-repo>/main/data/content-db.json
```

Re-run the export + push a commit any time `js/data.js` changes.

## 2. Create the subscriber list (a Google Sheet)

1. Go to [sheets.new](https://sheets.new)
2. Row 1 (header): `Email` in column A
3. Add one row per subscriber, e.g. `you@gmail.com`
   (No era column needed anymore — every subscriber gets the same
   full 7-channel × 4-slot lineup, since that's what the site
   actually broadcasts 4:30–6:30 PM daily.)
4. Copy the Sheet ID from its URL:
   `docs.google.com/spreadsheets/d/`**`THIS_PART`**`/edit`

## 3. Create the Apps Script project

1. Go to [script.google.com](https://script.google.com) → **New Project**
2. Delete the placeholder code, paste in the entire contents of
   `email/Code.gs`
3. At the top of the file, fill in:
   ```js
   const CONTENT_DB_URL = 'https://raw.githubusercontent.com/.../content-db.json';
   const SUBSCRIBER_SHEET_ID = 'your-sheet-id-from-step-2';
   ```
4. Save the project (any name, e.g. "RewindTV Daily Guide")

## 4. Install the daily trigger (one-time)

1. In the Apps Script editor, select the function dropdown at the top → choose `setupDailyTrigger`
2. Click **Run**
3. Google will ask you to authorize — this is expected (it needs Gmail send + external URL fetch permission). Click through the "unverified app" warning (it's your own script, running only for you).
4. Done. `sendDailyGuide` now fires automatically every day at 7 AM IST.

## Sending a test email right now

Instead of waiting for tomorrow morning, select `sendDailyGuide` in the
function dropdown and click **Run** — it sends immediately using
whatever's in the Sheet right now.

## Costs / limits (all free tier)

- Gmail send quota: 100 emails/day on a personal @gmail.com account
- Apps Script triggers: free, no limit relevant to one daily job
- GitHub raw hosting: free for public repos

## Updating the show rotation

`pickTodaysShows()` in `Code.gs` does a simple day-of-year rotation
through each era's shows so the email doesn't repeat the same 6 shows
daily. Adjust the slice size or logic there if you want something
smarter later (e.g. matching real `airtime` slots).
