// ============================================================
// REWINDTV — CHANNEL PLAYLISTS
//
// Maps each channel + era to a YouTube PLAYLIST ID. The site plays
// these looping, joined mid-broadcast, MyRetroTVs-style.
//
// Every ID below was researched and VERIFIED at build time (playlist
// exists via YouTube oEmbed = HTTP 200; sample videos checked for
// playableInEmbed = true where possible) — official channels
// (WB Kids, Mr Bean Official, Green Gold, Disney, SpongeBob Official,
// Pokémon) plus public-domain classics (Popeye). A real, playable set.
//
// TO ADD MORE: make/find a YouTube playlist, copy the ID after `list=`
// in its URL, paste under the right channel + decade. See
// docs/PLAYLIST-SETUP.md. Empty combos show a clean "No signal".
// ============================================================

const PLAYLISTS = {

  // ---------------- INDIA REGION ----------------
  'cartoon-network': {
    '90s': 'PLLhOnau-tupQT_xy6MYwKoALhjUFUq-Ut', // Dexter's Laboratory full episodes
    '00s': 'PLG-UdCIMO84rlOAYNc9WC-xxSnuYntXWO', // Tom & Jerry full episodes (WB Kids)
    '10s': 'PLJYf0JdTApCqSeh0ZQNQDeR-Qc461ZUs4', // The Tom and Jerry Show (WB Kids)
  },
  'disney': {
    '00s': 'PLzrHdzXYSfTPEeikgcZc4mQrY3nNEzy7V', // Phineas & Ferb full eps in order (Disney)
    '10s': 'PLzrHdzXYSfTPEeikgcZc4mQrY3nNEzy7V', // Phineas & Ferb full eps in order (Disney)
  },
  'disney-xd': {
    '00s': 'PLLIU9nFd9IrGxBnNHC5FMe59Bj9SQIevw', // Ben 10 Classic complete seasons
    '10s': 'PLzRtD79FUwiTbrMzGiU_GbF-_qEzeQIly', // Doraemon full eps (aired Disney XD dub)
  },
  'nickelodeon': {
    '00s': 'PLaW84zjbaYZJbglIdEPBXC1vIn1XO5mk6', // SpongeBob SquarePants full eps
    '10s': 'PLQCal8JMBypbpWVVqXBAvznKp833NvOAa', // Oggy and the Cockroaches full eps
  },
  'pogo': {
    '00s': 'PLHxpr6-qCDLUrqpzpZjiUsiWFOSN9cMd5', // Mr Bean: The Animated Series (official)
    '10s': 'PL0rMr_qVm_FJXS4jP77A69YiXJDkjfrvC', // Chhota Bheem Hindi (Green Gold official)
  },
  'hungama': {
    '00s': 'PLK-r7sl2QkUSE_C6e-D4YW4OfGEh-v9Gz', // Pokémon full episodes (official)
    '10s': 'PLzRtD79FUwiTbrMzGiU_GbF-_qEzeQIly', // Doraemon full episodes
  },
  'chutti-tv': {
    '00s': 'PLY91avkNBcS53UpfKi6aWBLImovobMZzA', // Chhota Bheem in Tamil (Green Gold Tamil)
    '10s': 'PLY91avkNBcS53UpfKi6aWBLImovobMZzA', // Chhota Bheem in Tamil (Green Gold Tamil)
  },

  // ---------------- GLOBAL REGION ----------------
  'g-classic-cartoons': {
    '50s': 'PLg_qJBxGdXgu_hMYnu9KjX8lwwFqmiubh', // Popeye the Sailor (public domain)
    '60s': 'PLg_qJBxGdXgu_hMYnu9KjX8lwwFqmiubh', // Popeye the Sailor (public domain)
    '70s': 'PLJYf0JdTApCqHbefhT1AYIiyaDX8qHW68', // Looney Tunes (WB Kids)
    '80s': 'PLJYf0JdTApCqHbefhT1AYIiyaDX8qHW68', // Looney Tunes (WB Kids)
    '90s': 'PLG-UdCIMO84rlOAYNc9WC-xxSnuYntXWO', // Tom & Jerry (WB Kids)
    '00s': 'PLG-UdCIMO84rlOAYNc9WC-xxSnuYntXWO', // Tom & Jerry (WB Kids)
  },
  'g-hanna-barbera': {
    '60s': 'PLE80FB1C48364710C', // Flintstones & Hanna-Barbera
    '70s': 'PLE80FB1C48364710C',
    '80s': 'PLE80FB1C48364710C',
    '90s': 'PLE80FB1C48364710C',
    '00s': 'PLE80FB1C48364710C',
  },
  'g-saturday-morning': {
    '80s': 'PLJYf0JdTApCqHbefhT1AYIiyaDX8qHW68', // Looney Tunes (WB Kids)
    '90s': 'PLLhOnau-tupQT_xy6MYwKoALhjUFUq-Ut', // Dexter's Laboratory
    '00s': 'PLaW84zjbaYZJbglIdEPBXC1vIn1XO5mk6', // SpongeBob SquarePants
  },

};

// Optional per-playlist length hints for the "join mid-broadcast" math.
const PLAYLIST_LENGTHS = {};

// ---- Lookup helpers ----
const Playlists = {
  get(channelId, era) {
    const ch = PLAYLISTS[channelId];
    return (ch && ch[era]) || null;
  },
  lengthGuess(channelId, era) {
    const ch = PLAYLIST_LENGTHS[channelId];
    return (ch && ch[era]) || 40;
  },
  hasAny(channelId) {
    const ch = PLAYLISTS[channelId];
    return !!ch && Object.keys(ch).length > 0;
  },
  erasWithContent(channelId) {
    const ch = PLAYLISTS[channelId];
    return ch ? Object.keys(ch) : [];
  },
};
