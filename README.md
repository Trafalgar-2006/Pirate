# RewindTV

A retro TV website. Pick an era, flip through classic cartoon channels, and watch shows that play from looping YouTube playlists, joined mid-broadcast so it feels like live TV.

## What's in it

- **Channels by era**: only one era airs site-wide at a time (50s through 10s, looping), with up to four channels a day.
- **Live-feeling playback**: each channel plays a YouTube playlist and joins it partway through, like tuning in to a broadcast.
- **TV extras**: boot screen, static effects, channel bumpers, a news ticker, sound effects and a Konami-code easter egg.
- **Archive, collections, profiles and favorites** pages.
- **Show details from TMDB**: posters, episode counts and metadata.
- **Daily airing email** (optional): a Google Apps Script that emails subscribers what's on today. See [email/README.md](email/README.md).

## Run it locally

1. Copy the config template and add your own TMDB credentials (TMDB → Settings → API):

   ```bash
   cp js/config.example.js js/config.js
   ```

   `js/config.js` is git-ignored, so your keys stay on your machine.
2. Add YouTube playlist IDs for each channel and era in `js/playlists.js`. See [docs/PLAYLIST-SETUP.md](docs/PLAYLIST-SETUP.md).
3. Serve the folder over HTTP instead of opening the file directly, so the YouTube embeds work:

   ```bash
   npx serve .
   ```

## Schedule tools

The catalog lives in `js/data.js`. After editing it, regenerate the docs:

```bash
node tools/generate-schedule.js        # docs/schedule.md
node tools/generate-calendar.js 60     # docs/airing-calendar.md (days to cover)
node tools/generate-calendar-csv.js    # docs/airing-calendar.csv
node tools/export-content-db.js        # data/content-db.json (used by the email)
```

## Notes

All video streams from YouTube; this site hosts none. Show and channel names belong to their owners.

## License

MIT for the code. See [LICENSE](LICENSE).
