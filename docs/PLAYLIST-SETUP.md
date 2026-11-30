# RewindTV — Adding Content (YouTube Playlists)

The site now works like MyRetroTVs: **channels play looping YouTube
playlists, joined mid-broadcast** so it feels live. There is no
downloading, no uploading, no schedule. You add content by pointing each
channel+decade at a YouTube playlist.

## The one file you edit: `js/playlists.js`

```js
const PLAYLISTS = {
  'cartoon-network': {
    '90s': 'PLxxxxxxxxxxxxxxxx',   // <- your playlist ID here
    '00s': 'PLyyyyyyyyyyyyyyyy',
  },
  'g-classic-cartoons': {
    '50s': 'PLzzzzzzzzzzzzzzzz',
  },
  // ...
};
```

## How to get a playlist ID (2 minutes)

1. On YouTube, create a playlist — e.g. **"RewindTV — CN 90s"**.
2. Add videos to it: cartoons, old ads, channel bumpers, station IDs —
   whatever fits that channel and decade. Mixing them is what makes it
   feel like real TV (that's exactly what MyRetroTVs does).
3. Open the playlist. The URL looks like:
   `https://www.youtube.com/playlist?list=PLD1F4E9E7...`
   The part after `list=` is the **playlist ID**.
4. Paste it into `js/playlists.js` under the right channel + decade.
5. Reload the site. That channel now plays that playlist, looping,
   joined at a time-based offset so it feels live.

## Channel IDs (left column in playlists.js)

**India region:** `cartoon-network`, `disney`, `disney-xd`,
`nickelodeon`, `pogo`, `hungama`, `chutti-tv`

**Global region:** `g-classic-cartoons`, `g-hanna-barbera`,
`g-saturday-morning`

**Decades (keys):** `50s` `60s` `70s` `80s` `90s` `00s` `10s`
(50s–70s only make sense for the Global region; India content starts ~90s.)

## How it behaves

- **Region toggle** on the remote → switches between the India and Global
  channel sets.
- **DECADE dial** → picks which decade's playlist each channel plays.
- **CH ▲/▼ + number pad** → surf channels (static + audio between).
- **NEXT CLIP** → skip to the next video in the current channel's playlist.
- A channel with no playlist for the selected decade shows **"No signal"**.

## Notes / limitations (inherent to YouTube embeds — same as MyRetroTVs)

- **YouTube's own ads may play**, and YouTube branding shows on the
  player. You can't remove these from an embed.
- If a video is **taken down** on YouTube, that clip breaks — the player
  auto-skips to the next one when it can detect it.
- **Autoplay starts muted** (browser rule); the first click anywhere
  unmutes it. That's why you'll see a "🔊 Sound on" toast.
- Some videos have embedding disabled by their uploader; those get
  skipped. Prefer videos you've confirmed play in an embed.

## Tip: fill India 90s/00s first

Those are your core audience decades and where content is easiest to find.
Start with `cartoon-network`, `hungama`, `pogo` for `90s`/`00s`, then expand.
