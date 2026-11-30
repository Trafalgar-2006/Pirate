// ============================================================
// REWINDTV — CONTENT DATABASE
//
// Shows carry metadata (for search, guide, recommendations) and a
// `media` array — an ordered list of abstract MediaRefs consumed by
// MediaRegistry (see media-provider.js). This file makes no
// assumption about how/where any episode is actually hosted; it
// only points at a providerId + ref that some registered provider
// knows how to resolve. Everything defaults to the 'placeholder'
// provider until a real backend is registered — see
// js/providers/README or MediaRegistry.register(...).
//
// `tmdbMetaId` / `imdbId` are metadata identifiers only (used by
// tmdb.js to fetch posters/descriptions/episode counts) — they are
// NOT used to construct streaming URLs.
// ============================================================

// Channels belong to a REGION — 'india' (real Indian broadcast channels,
// content from ~90s on) or 'global' (myretrotvs-style thematic blocks of
// classic Western TV, reaching back to the 50s). Only one region is
// "on" at a time (the Region toggle on the remote). Channel `number` is
// scoped within its region, so both regions start at 1.
// `banner` is a short per-era line shown when you tune in.
const CHANNELS = [

  // ---------------------- INDIA REGION ----------------------
  {
    id: 'cartoon-network', region: 'india', number: 1, name: 'Cartoon Network', shortName: 'CN', color: '#111',
    banner: {
      '80s': 'Before CN existed — this slot plays classic reruns from the era.',
      '90s': 'Home of Tom & Jerry, Powerpuff Girls, and after-school cartoon binges.',
      '00s': 'Ben 10, Toonami, Samurai Jack — the golden run of Indian CN.',
      '10s': 'The last stretch of appointment-viewing cartoons before streaming took over.',
    },
  },
  {
    id: 'disney', region: 'india', number: 2, name: 'Disney Channel', shortName: 'DISNEY', color: '#1a2a6c',
    banner: {
      '80s': 'Not yet on Indian TV — placeholder era for this channel.',
      '90s': 'Just arriving in India — early Disney afternoon blocks.',
      '00s': 'Kim Possible and the start of Disney’s live-action + cartoon mix.',
      '10s': 'Phineas & Ferb, Gravity Falls — Disney’s animated peak in India.',
    },
  },
  {
    id: 'disney-xd', region: 'india', number: 3, name: 'Disney XD', shortName: 'XD', color: '#8b0000',
    banner: {
      '80s': 'Predates Disney XD — no programming this era.',
      '90s': 'Predates Disney XD — this era plays what would later become its lineup, under other names.',
      '00s': 'Action-adventure afternoons — the slot that would soon rebrand into Disney XD.',
      '10s': 'Home of the action/adventure block, carrying on from the old Jetix/Fox Kids lineup.',
    },
  },
  {
    id: 'nickelodeon', region: 'india', number: 4, name: 'Nickelodeon', shortName: 'NICK', color: '#ff6400',
    banner: {
      '80s': 'Pre-dates Nick’s India launch.',
      '90s': 'Just landing in India — early orange-splat energy.',
      '00s': 'SpongeBob, Fairly OddParents — Nick hits its stride.',
      '10s': 'Avatar reruns and the last wave of Nick’s classic cartoon block.',
    },
  },
  {
    id: 'pogo', region: 'india', number: 5, name: 'Pogo TV', shortName: 'POGO', color: '#4b0082',
    banner: {
      '80s': 'Doesn’t exist yet — Pogo launches in 2004.',
      '90s': 'Doesn’t exist yet — Pogo launches in 2004.',
      '00s': 'Shin Chan, Roll No. 21 energy — "Roz Nayi Masti."',
      '10s': 'Chhota Bheem takes over as Pogo’s flagship.',
    },
  },
  {
    id: 'hungama', region: 'india', number: 6, name: 'Hungama TV', shortName: 'HUNG', color: '#006400',
    banner: {
      '80s': 'Doesn’t exist yet — Hungama TV launches in 2004.',
      '90s': 'Doesn’t exist yet — Hungama TV launches in 2004.',
      '00s': 'Doraemon, Beyblade, and anime dubs — appointment viewing for a generation.',
      '10s': 'Doraemon still going strong, joined by more anime-adjacent dubs.',
    },
  },
  {
    id: 'chutti-tv', region: 'india', number: 7, name: 'Chutti TV', shortName: 'CHUTTI', color: '#663300',
    banner: {
      '80s': 'Predates Chutti TV — no programming this era.',
      '90s': 'Predates Chutti TV — the channel launches in the mid-2000s.',
      '00s': 'Tamil-dubbed Doraemon, Shin Chan, and classics — Sun Network’s cartoon home.',
      '10s': 'Still the go-to for Tamil-dubbed cartoons and reruns.',
    },
  },

  // ---------------------- GLOBAL REGION ----------------------
  // Thematic blocks of classic Western TV (myretrotvs-style), reaching
  // back to the 50s. Not real broadcast channels — curated era buckets.
  {
    id: 'g-classic-cartoons', region: 'global', number: 1, name: 'Classic Cartoons', shortName: 'CLASSIC', color: '#3a2a10',
    banner: {
      '50s': 'Theatrical shorts making the jump to the small screen — Tom, Jerry & friends.',
      '60s': 'The golden age of the TV cartoon short.',
      '70s': 'Saturday morning staples and endless reruns.',
      '80s': 'The classics keep rolling, now in colour everywhere.',
      '90s': 'Still airing between the new stuff — comfort cartoons.',
      '00s': 'Nostalgia reruns for a new generation.',
    },
  },
  {
    id: 'g-hanna-barbera', region: 'global', number: 2, name: 'Hanna-Barbera', shortName: 'H-B', color: '#2a1a3a',
    banner: {
      '60s': 'The Flintstones, Yogi Bear — prime-time animation is born.',
      '70s': 'Scooby-Doo and the mystery-solving era.',
      '80s': 'The H-B empire at its widest reach.',
      '90s': 'Reruns anchoring the classic-cartoon blocks.',
      '00s': 'The archive that Boomerang was built on.',
    },
  },
  {
    id: 'g-saturday-morning', region: 'global', number: 3, name: 'Saturday Morning', shortName: 'SAT-AM', color: '#1a2a3a',
    banner: {
      '80s': 'The sacred Saturday morning cartoon block.',
      '90s': 'Animaniacs, Tiny Toons — the WB Saturday golden run.',
      '00s': 'The last real Saturday morning blocks before streaming.',
    },
  },
];

// ============================================================
// ERA DEFINITIONS
// ============================================================

const ERAS = {
  '50s': { label: '50s', years: [1950, 1959], emoji: '📻' },
  '60s': { label: '60s', years: [1960, 1969], emoji: '📺' },
  '70s': { label: '70s', years: [1970, 1979], emoji: '📺' },
  '80s': { label: '80s', years: [1980, 1989], emoji: '📼' },
  '90s': { label: '90s', years: [1990, 1999], emoji: '📼' },
  '00s': { label: '00s', years: [2000, 2009], emoji: '📺' },
  '10s': { label: '10s', years: [2010, 2019], emoji: '🎮' },
};

// ============================================================
// AIRTIME SLOTS (for Time-Locked Content mode)
// ============================================================

const AIRTIME_SLOTS = {
  'morning':    { days: [0,6],           hours: [8, 11],  label: 'Saturday Morning' },
  'afterschool':{ days: [1,2,3,4,5],     hours: [16, 18], label: 'After School' },
  'evening':    { days: [1,2,3,4,5],     hours: [18, 21], label: 'Prime Evening' },
  'toonami':    { days: [1,2,3,4,5],     hours: [18, 21], label: 'Toonami Block' },
  'weekend':    { days: [0,6],           hours: [9, 12],  label: 'Weekend Morning' },
  'anytime':    { days: [0,1,2,3,4,5,6], hours: [0, 24],  label: 'Anytime' },
};

// ============================================================
// SHOWS DATABASE
//
// `media: [{ providerId, ref }]` — an ordered fallback chain.
// `ref` is an opaque string a provider knows how to interpret
// (could be an internal catalog key, a partner asset id, a file
// path — the app doesn't care). Wire up a real provider and swap
// providerId/ref per show, or drive this whole array from a CMS.
// ============================================================

const SHOWS = [

  // ----------------------------------------------------------------
  // CARTOON NETWORK
  // ----------------------------------------------------------------
  {
    id: 'tom-and-jerry',
    title: "Tom and Jerry",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: ['chutti-tv', 'g-classic-cartoons'],
    era: ['50s', '60s', '70s', '80s', '90s', '00s', '10s'],
    india_air_start: 1995,
    india_air_end: 2015,
    languages: ['english', 'hindi', 'telugu', 'tamil'],
    // Verified archive.org item (27 files) — NOTE: .avi-only, so browser
    // playback may fail; kept first but with the embed chain as fallback.
    media: [
      { providerId: 'archive', ref: 'Tom-and-Jerry-Cartoons-Complete-Collection-1940-2007' },
    ],
    tmdbMetaId: null,
    imdbId: 'tt0044803',
    airtime: 'afterschool',
    seasons: 1,
    episode_count: 164,
  },
  {
    id: 'dexters-laboratory',
    title: "Dexter's Laboratory",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: [],
    era: ['90s', '00s'],
    india_air_start: 1997,
    india_air_end: 2006,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'dexters-laboratory' }],
    tmdbMetaId: 2255,
    imdbId: 'tt0115157',
    airtime: 'afterschool',
    seasons: 4,
    episode_count: 78,
  },
  {
    id: 'powerpuff-girls',
    title: "The Powerpuff Girls",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: [],
    era: ['90s', '00s'],
    india_air_start: 1999,
    india_air_end: 2005,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'powerpuff-girls' }],
    tmdbMetaId: 1612,
    imdbId: 'tt0289010',
    airtime: 'afterschool',
    seasons: 6,
    episode_count: 78,
  },
  {
    id: 'johnny-bravo',
    title: "Johnny Bravo",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: [],
    era: ['90s', '00s'],
    india_air_start: 1998,
    india_air_end: 2004,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'johnny-bravo' }],
    tmdbMetaId: 2256,
    imdbId: 'tt0115140',
    airtime: 'afterschool',
    seasons: 4,
    episode_count: 67,
  },
  {
    id: 'courage-cowardly-dog',
    title: "Courage the Cowardly Dog",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: [],
    era: ['00s'],
    india_air_start: 2000,
    india_air_end: 2006,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'courage-cowardly-dog' }],
    tmdbMetaId: 2257,
    imdbId: 'tt0220880',
    airtime: 'evening',
    seasons: 4,
    episode_count: 52,
  },
  {
    id: 'ed-edd-eddy',
    title: "Ed, Edd n Eddy",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: [],
    era: ['00s', '10s'],
    india_air_start: 2001,
    india_air_end: 2009,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'ed-edd-eddy' }],
    tmdbMetaId: 2258,
    imdbId: 'tt0182629',
    airtime: 'afterschool',
    seasons: 6,
    episode_count: 69,
  },
  {
    id: 'ben-10',
    title: "Ben 10",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: ['chutti-tv'],
    era: ['00s', '10s'],
    india_air_start: 2006,
    india_air_end: 2010,
    languages: ['english', 'hindi', 'telugu', 'tamil'],
    media: [{ providerId: 'placeholder', ref: 'ben-10' }],
    tmdbMetaId: 886,
    imdbId: 'tt0465309',
    airtime: 'evening',
    seasons: 4,
    episode_count: 52,
  },
  {
    id: 'samurai-jack',
    title: "Samurai Jack",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: [],
    era: ['00s'],
    india_air_start: 2002,
    india_air_end: 2004,
    languages: ['english'],
    media: [{ providerId: 'placeholder', ref: 'samurai-jack' }],
    tmdbMetaId: 2259,
    imdbId: 'tt0278238',
    airtime: 'toonami',
    seasons: 5,
    episode_count: 52,
  },

  // ----------------------------------------------------------------
  // DISNEY CHANNEL
  // ----------------------------------------------------------------
  {
    id: 'kim-possible',
    title: "Kim Possible",
    type: 'cartoon',
    channel: 'disney',
    channel_alt: [],
    era: ['00s'],
    india_air_start: 2002,
    india_air_end: 2007,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'kim-possible' }],
    tmdbMetaId: 3291,
    imdbId: 'tt0306414',
    airtime: 'afterschool',
    seasons: 4,
    episode_count: 87,
  },
  {
    id: 'gravity-falls',
    title: "Gravity Falls",
    type: 'cartoon',
    channel: 'disney',
    channel_alt: [],
    era: ['10s'],
    india_air_start: 2012,
    india_air_end: 2016,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'gravity-falls' }],
    tmdbMetaId: 40075,
    imdbId: 'tt1865718',
    airtime: 'evening',
    seasons: 2,
    episode_count: 40,
  },
  {
    id: 'phineas-ferb',
    title: "Phineas and Ferb",
    type: 'cartoon',
    channel: 'disney',
    channel_alt: [],
    era: ['10s'],
    india_air_start: 2007,
    india_air_end: 2015,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'phineas-ferb' }],
    tmdbMetaId: 2771,
    imdbId: 'tt0852863',
    airtime: 'afterschool',
    seasons: 4,
    episode_count: 222,
  },

  // ----------------------------------------------------------------
  // ANIMAX / TOONAMI — ANIME
  // ----------------------------------------------------------------
  {
    id: 'naruto',
    title: "Naruto",
    type: 'anime',
    channel: 'hungama',
    channel_alt: [],
    era: ['00s', '10s'],
    india_air_start: 2005,
    india_air_end: 2010,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'naruto' }],
    tmdbMetaId: 46260,
    imdbId: 'tt0409591',
    airtime: 'evening',
    seasons: 9,
    episode_count: 220,
  },
  {
    id: 'dragon-ball-z',
    title: "Dragon Ball Z",
    type: 'anime',
    channel: 'hungama',
    channel_alt: ['cartoon-network'],
    era: ['90s', '00s'],
    india_air_start: 1999,
    india_air_end: 2008,
    languages: ['english', 'hindi', 'telugu'],
    // Verified archive.org item — 170 mp4 episodes (Westwood remaster)
    media: [{ providerId: 'archive', ref: 'dbz-westwood-remaster' }],
    tmdbMetaId: 12971,
    imdbId: 'tt0214341',
    airtime: 'toonami',
    seasons: 9,
    episode_count: 291,
  },
  {
    id: 'fullmetal-alchemist',
    title: "Fullmetal Alchemist",
    type: 'anime',
    channel: 'hungama',
    channel_alt: [],
    era: ['00s'],
    india_air_start: 2005,
    india_air_end: 2009,
    languages: ['english'],
    media: [{ providerId: 'placeholder', ref: 'fullmetal-alchemist' }],
    tmdbMetaId: 31911,
    imdbId: 'tt0421747',
    airtime: 'evening',
    seasons: 1,
    episode_count: 51,
  },
  {
    id: 'bleach',
    title: "Bleach",
    type: 'anime',
    channel: 'hungama',
    channel_alt: [],
    era: ['10s'],
    india_air_start: 2007,
    india_air_end: 2012,
    languages: ['english'],
    media: [{ providerId: 'placeholder', ref: 'bleach' }],
    tmdbMetaId: 30984,
    imdbId: 'tt0434665',
    airtime: 'evening',
    seasons: 16,
    episode_count: 366,
  },
  {
    id: 'pokemon',
    title: "Pokémon",
    type: 'anime',
    channel: 'hungama',
    channel_alt: ['cartoon-network'],
    era: ['90s', '00s'],
    india_air_start: 2000,
    india_air_end: 2012,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'pokemon' }],
    tmdbMetaId: 60572,
    imdbId: 'tt0168366',
    airtime: 'afterschool',
    seasons: 25,
    episode_count: 1000,
  },

  // ----------------------------------------------------------------
  // HUNGAMA / POGO — HINDI-FOCUSED
  // ----------------------------------------------------------------
  {
    id: 'shin-chan',
    title: "Crayon Shin-chan",
    type: 'anime',
    channel: 'hungama',
    channel_alt: ['pogo'],
    era: ['00s', '10s'],
    india_air_start: 2006,
    india_air_end: 2015,
    languages: ['hindi'],
    // Verified real free source found on archive.org (movie compilation,
    // not the TV series episodes, but confirms the pattern works).
    media: [
      { providerId: 'archive', ref: 'anime-time-crayon-shin-chan-movie-01-1993' },
      { providerId: 'twoanime' },
    ],
    tmdbMetaId: 46552,
    imdbId: 'tt0108508',
    airtime: 'afterschool',
    seasons: 30,
    episode_count: 1000,
  },
  {
    id: 'doraemon',
    title: "Doraemon",
    type: 'anime',
    channel: 'hungama',
    channel_alt: ['disney'],
    era: ['00s', '10s'],
    india_air_start: 2005,
    india_air_end: 2020,
    languages: ['hindi'],
    media: [{ providerId: 'placeholder', ref: 'doraemon' }],
    tmdbMetaId: 38009,
    imdbId: 'tt0169701',
    airtime: 'afterschool',
    seasons: 40,
    episode_count: 1787,
  },
  {
    id: 'beyblade',
    title: "Beyblade",
    type: 'anime',
    channel: 'hungama',
    channel_alt: ['cartoon-network'],
    era: ['00s'],
    india_air_start: 2002,
    india_air_end: 2006,
    languages: ['hindi', 'english'],
    media: [{ providerId: 'placeholder', ref: 'beyblade' }],
    tmdbMetaId: 31862,
    imdbId: 'tt0289094',
    airtime: 'afterschool',
    seasons: 3,
    episode_count: 51,
  },
  {
    id: 'chhota-bheem',
    title: "Chhota Bheem",
    type: 'cartoon',
    channel: 'pogo',
    channel_alt: [],
    era: ['10s'],
    india_air_start: 2008,
    india_air_end: 2020,
    languages: ['hindi'],
    media: [{ providerId: 'placeholder', ref: 'chhota-bheem' }],
    tmdbMetaId: null,
    imdbId: 'tt1734727',
    airtime: 'afterschool',
    seasons: 10,
    episode_count: 380,
  },

  // ----------------------------------------------------------------
  // NICKELODEON
  // ----------------------------------------------------------------
  {
    id: 'avatar-aang',
    title: "Avatar: The Last Airbender",
    type: 'cartoon',
    channel: 'nickelodeon',
    channel_alt: [],
    era: ['00s', '10s'],
    india_air_start: 2005,
    india_air_end: 2008,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'avatar-aang' }],
    tmdbMetaId: 246,
    imdbId: 'tt0417299',
    airtime: 'evening',
    seasons: 3,
    episode_count: 61,
  },
  {
    id: 'spongebob',
    title: "SpongeBob SquarePants",
    type: 'cartoon',
    channel: 'nickelodeon',
    channel_alt: [],
    era: ['00s', '10s'],
    india_air_start: 2002,
    india_air_end: 2015,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'spongebob' }],
    tmdbMetaId: 387,
    imdbId: 'tt0206512',
    airtime: 'afterschool',
    seasons: 14,
    episode_count: 280,
  },
  {
    id: 'fairly-odd-parents',
    title: "The Fairly OddParents",
    type: 'cartoon',
    channel: 'nickelodeon',
    channel_alt: [],
    era: ['00s'],
    india_air_start: 2002,
    india_air_end: 2010,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'fairly-odd-parents' }],
    tmdbMetaId: 1720,
    imdbId: 'tt0237123',
    airtime: 'afterschool',
    seasons: 10,
    episode_count: 172,
  },

  // ----------------------------------------------------------------
  // CLASSIC (Public domain / archival-friendly by nature)
  // ----------------------------------------------------------------
  {
    id: 'looney-tunes',
    title: "Looney Tunes",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: ['g-classic-cartoons'],
    era: ['50s', '60s', '70s', '80s', '90s', '00s'],
    india_air_start: 1995,
    india_air_end: 2010,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'looney-tunes' }],
    tmdbMetaId: null,
    imdbId: 'tt0031383',
    airtime: 'morning',
    seasons: 1,
    episode_count: 1000,
  },
  {
    id: 'the-flintstones',
    title: "The Flintstones",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: ['g-hanna-barbera'],
    era: ['60s', '70s', '80s', '90s'],
    india_air_start: 1993,
    india_air_end: 2001,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'the-flintstones' }],
    tmdbMetaId: 1996,
    imdbId: 'tt0053502',
    airtime: 'morning',
    seasons: 6,
    episode_count: 166,
  },
  {
    id: 'yogi-bear',
    title: "The Yogi Bear Show",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: ['g-hanna-barbera'],
    era: ['60s', '70s', '80s', '90s'],
    india_air_start: 1993,
    india_air_end: 2000,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'yogi-bear' }],
    tmdbMetaId: 30773,
    imdbId: 'tt0255768',
    airtime: 'morning',
    seasons: 3,
    episode_count: 100,
  },
  {
    id: 'popeye-the-sailor',
    title: "Popeye the Sailor",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: ['g-classic-cartoons'],
    era: ['60s', '70s', '80s', '90s'],
    india_air_start: 1994,
    india_air_end: 2003,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'popeye-the-sailor' }],
    tmdbMetaId: 8392,
    imdbId: 'tt0145628',
    airtime: 'morning',
    seasons: 4,
    episode_count: 231,
  },
  {
    id: 'spiderman-1994',
    title: "Spider-Man",
    type: 'cartoon',
    channel: 'disney-xd',
    channel_alt: ['cartoon-network'],
    era: ['90s'],
    india_air_start: 1997,
    india_air_end: 2003,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'spiderman-1994' }],
    tmdbMetaId: 888,
    imdbId: 'tt0112175',
    airtime: 'evening',
    seasons: 5,
    episode_count: 65,
  },
  {
    id: 'xmen-animated',
    title: "X-Men: The Animated Series",
    type: 'cartoon',
    channel: 'disney-xd',
    channel_alt: ['cartoon-network'],
    era: ['90s'],
    india_air_start: 1997,
    india_air_end: 2003,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'xmen-animated' }],
    tmdbMetaId: 4574,
    imdbId: 'tt0103584',
    airtime: 'evening',
    seasons: 5,
    episode_count: 76,
  },
  {
    id: 'swat-kats',
    title: "SWAT Kats: The Radical Squadron",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: [],
    era: ['90s'],
    india_air_start: 1995,
    india_air_end: 2001,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'swat-kats' }],
    tmdbMetaId: 590,
    imdbId: 'tt0126173',
    airtime: 'afterschool',
    seasons: 2,
    episode_count: 25,
  },
  {
    id: 'animaniacs',
    title: "Animaniacs",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: ['g-saturday-morning'],
    era: ['90s'],
    india_air_start: 1995,
    india_air_end: 2002,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'animaniacs' }],
    tmdbMetaId: 82,
    imdbId: 'tt0105941',
    airtime: 'afterschool',
    seasons: 5,
    episode_count: 99,
  },
  {
    id: 'tiny-toon-adventures',
    title: "Tiny Toon Adventures",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: ['g-saturday-morning'],
    era: ['90s'],
    india_air_start: 1993,
    india_air_end: 2000,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'tiny-toon-adventures' }],
    tmdbMetaId: 1830,
    imdbId: 'tt0098929',
    airtime: 'morning',
    seasons: 3,
    episode_count: 98,
  },
  {
    id: 'jungle-book-mowgli',
    title: "The Jungle Book: The Adventures of Mowgli",
    type: 'anime',
    channel: 'hungama',
    channel_alt: [],
    era: ['90s'],
    india_air_start: 1994,
    india_air_end: 2002,
    languages: ['hindi', 'english'],
    media: [{ providerId: 'placeholder', ref: 'jungle-book-mowgli' }],
    tmdbMetaId: 20214,
    imdbId: 'tt0283750',
    airtime: 'morning',
    seasons: 1,
    episode_count: 52,
  },

  // ----------------------------------------------------------------
  // MORE EARLY 00s
  // ----------------------------------------------------------------
  {
    id: 'lilo-and-stitch-series',
    title: "Lilo & Stitch: The Series",
    type: 'cartoon',
    channel: 'disney',
    channel_alt: [],
    era: ['00s'],
    india_air_start: 2003,
    india_air_end: 2008,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'lilo-and-stitch-series' }],
    tmdbMetaId: 2355,
    imdbId: 'tt0364774',
    airtime: 'afterschool',
    seasons: 2,
    episode_count: 65,
  },
  {
    id: 'yu-gi-oh-duel-monsters',
    title: "Yu-Gi-Oh! Duel Monsters",
    type: 'anime',
    channel: 'hungama',
    channel_alt: ['cartoon-network'],
    era: ['00s'],
    india_air_start: 2001,
    india_air_end: 2006,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'yu-gi-oh-duel-monsters' }],
    tmdbMetaId: 902,
    imdbId: 'tt0247902',
    airtime: 'afterschool',
    seasons: 5,
    episode_count: 224,
  },
  {
    id: 'power-rangers',
    title: "Power Rangers",
    type: 'cartoon',
    channel: 'disney-xd',
    channel_alt: ['cartoon-network'],
    era: ['90s', '00s'],
    india_air_start: 1994,
    india_air_end: 2008,
    languages: ['english', 'hindi'],
    // Verified archive.org item — 61 mp4 episodes (MMPR Season 1)
    media: [{ providerId: 'archive', ref: 'mighty-morphin-power-rangers-season-1' }],
    tmdbMetaId: 2328,
    imdbId: 'tt0106064',
    airtime: 'afterschool',
    seasons: 2,
    episode_count: 60,
  },
  {
    id: 'tmnt-1987',
    title: "Teenage Mutant Ninja Turtles",
    type: 'cartoon',
    channel: 'hungama',
    channel_alt: ['cartoon-network'],
    era: ['90s', '00s'],
    india_air_start: 1994,
    india_air_end: 2004,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'tmnt-1987' }],
    tmdbMetaId: 160,
    imdbId: 'tt0131613',
    airtime: 'afterschool',
    seasons: 10,
    episode_count: 193,
  },
  {
    id: 'static-shock',
    title: "Static Shock",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: [],
    era: ['00s'],
    india_air_start: 2001,
    india_air_end: 2006,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'static-shock' }],
    tmdbMetaId: 1487,
    imdbId: 'tt0247729',
    airtime: 'afterschool',
    seasons: 4,
    episode_count: 52,
  },
  {
    id: 'justice-league',
    title: "Justice League",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: [],
    era: ['00s'],
    india_air_start: 2002,
    india_air_end: 2006,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'justice-league' }],
    tmdbMetaId: 1618,
    imdbId: 'tt0275137',
    airtime: 'evening',
    seasons: 2,
    episode_count: 52,
  },

  // ----------------------------------------------------------------
  // MORE LATE 00s
  // ----------------------------------------------------------------
  {
    id: 'chowder',
    title: "Chowder",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: [],
    era: ['10s'],
    india_air_start: 2008,
    india_air_end: 2012,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'chowder' }],
    tmdbMetaId: 9907,
    imdbId: 'tt1140100',
    airtime: 'afterschool',
    seasons: 3,
    episode_count: 49,
  },
  {
    id: 'flapjack',
    title: "The Marvelous Misadventures of Flapjack",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: [],
    era: ['10s'],
    india_air_start: 2008,
    india_air_end: 2011,
    languages: ['english'],
    media: [{ providerId: 'placeholder', ref: 'flapjack' }],
    tmdbMetaId: 6673,
    imdbId: 'tt1178180',
    airtime: 'afterschool',
    seasons: 2,
    episode_count: 26,
  },
  {
    id: 'clone-wars',
    title: "Star Wars: The Clone Wars",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: [],
    era: ['10s'],
    india_air_start: 2008,
    india_air_end: 2014,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'clone-wars' }],
    tmdbMetaId: 4194,
    imdbId: 'tt0458290',
    airtime: 'evening',
    seasons: 7,
    episode_count: 133,
  },
  {
    id: 'one-piece',
    title: "One Piece",
    type: 'anime',
    channel: 'hungama',
    channel_alt: [],
    era: ['10s'],
    india_air_start: 2008,
    india_air_end: 2013,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'one-piece' }],
    tmdbMetaId: 37854,
    imdbId: 'tt0388629',
    airtime: 'toonami',
    seasons: 21,
    episode_count: 1000,
  },
  {
    id: 'bakugan',
    title: "Bakugan Battle Brawlers",
    type: 'anime',
    channel: 'cartoon-network',
    channel_alt: [],
    era: ['10s'],
    india_air_start: 2008,
    india_air_end: 2011,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'bakugan' }],
    tmdbMetaId: 34109,
    imdbId: 'tt1114855',
    airtime: 'afterschool',
    seasons: 1,
    episode_count: 52,
  },
  {
    id: 'ben-10-alien-force',
    title: "Ben 10: Alien Force",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: ['chutti-tv'],
    era: ['10s'],
    india_air_start: 2008,
    india_air_end: 2010,
    languages: ['english', 'hindi', 'telugu', 'tamil'],
    media: [{ providerId: 'placeholder', ref: 'ben-10-alien-force' }],
    tmdbMetaId: 6040,
    imdbId: 'tt1192169',
    airtime: 'evening',
    seasons: 3,
    episode_count: 46,
  },
  {
    id: 'spectacular-spiderman',
    title: "The Spectacular Spider-Man",
    type: 'cartoon',
    channel: 'disney',
    channel_alt: ['cartoon-network'],
    era: ['10s'],
    india_air_start: 2008,
    india_air_end: 2012,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'spectacular-spiderman' }],
    tmdbMetaId: 3854,
    imdbId: 'tt0976192',
    airtime: 'evening',
    seasons: 2,
    episode_count: 26,
  },
  {
    id: 'batman-brave-and-bold',
    title: "Batman: The Brave and the Bold",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: [],
    era: ['10s'],
    india_air_start: 2008,
    india_air_end: 2012,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'batman-brave-and-bold' }],
    tmdbMetaId: 15804,
    imdbId: 'tt1213218',
    airtime: 'evening',
    seasons: 3,
    episode_count: 65,
  },
  {
    id: 'scooby-doo',
    title: "Scooby-Doo, Where Are You!",
    type: 'cartoon',
    channel: 'cartoon-network',
    channel_alt: ['g-hanna-barbera'],
    era: ['70s', '80s', '90s', '00s'],
    india_air_start: 1995,
    india_air_end: 2012,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'scooby-doo' }],
    tmdbMetaId: 1622,
    imdbId: 'tt0064177',
    airtime: 'morning',
    seasons: 3,
    episode_count: 41,
  },

  // ----------------------------------------------------------------
  // POGO — sourced from Pogo's real broadcast history (launched 2004)
  // ----------------------------------------------------------------
  {
    id: 'mr-bean-animated',
    title: "Mr. Bean: The Animated Series",
    type: 'cartoon',
    channel: 'pogo',
    channel_alt: [],
    era: ['00s', '10s'],
    india_air_start: 2004,
    india_air_end: 2014,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'mr-bean-animated' }],
    tmdbMetaId: 2530,
    imdbId: 'tt0280277',
    airtime: 'afterschool',
    seasons: 5,
    episode_count: 96,
  },
  {
    id: 'wabbit-looney-tunes',
    title: "Wabbit: A Looney Tunes Production",
    type: 'cartoon',
    channel: 'pogo',
    channel_alt: ['cartoon-network'],
    era: ['10s'],
    india_air_start: 2015,
    india_air_end: 2018,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'wabbit-looney-tunes' }],
    tmdbMetaId: 65763,
    imdbId: 'tt4558858',
    airtime: 'afterschool',
    seasons: 2,
    episode_count: 68,
  },

  // ----------------------------------------------------------------
  // CHUTTI TV — sourced from Chutti TV's real broadcast history
  // (Sun Network, launched 2007)
  // ----------------------------------------------------------------
  {
    id: 'men-in-black-series',
    title: "Men in Black: The Series",
    type: 'cartoon',
    channel: 'chutti-tv',
    channel_alt: [],
    era: ['00s'],
    india_air_start: 2007,
    india_air_end: 2010,
    languages: ['tamil', 'english'],
    media: [{ providerId: 'placeholder', ref: 'men-in-black-series' }],
    tmdbMetaId: 1153,
    imdbId: 'tt0127385',
    airtime: 'evening',
    seasons: 4,
    episode_count: 53,
  },
  {
    id: 'code-lyoko',
    title: "Code Lyoko",
    type: 'cartoon',
    channel: 'chutti-tv',
    channel_alt: [],
    era: ['00s', '10s'],
    india_air_start: 2007,
    india_air_end: 2013,
    languages: ['tamil', 'english'],
    media: [{ providerId: 'placeholder', ref: 'code-lyoko' }],
    tmdbMetaId: 4622,
    imdbId: 'tt0417311',
    airtime: 'evening',
    seasons: 4,
    episode_count: 97,
  },

  // ----------------------------------------------------------------
  // DISNEY XD — sourced from Disney Channel/XD India's real broadcast
  // history (Disney XD launched Nov 2009, replacing Toon Disney)
  // ----------------------------------------------------------------
  {
    id: 'american-dragon-jake-long',
    title: "American Dragon: Jake Long",
    type: 'cartoon',
    channel: 'disney-xd',
    channel_alt: ['disney'],
    era: ['00s'],
    india_air_start: 2006,
    india_air_end: 2010,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'american-dragon-jake-long' }],
    tmdbMetaId: 346,
    imdbId: 'tt0429305',
    airtime: 'evening',
    seasons: 2,
    episode_count: 52,
  },
  {
    id: 'kid-vs-kat',
    title: "Kid vs. Kat",
    type: 'cartoon',
    channel: 'disney-xd',
    channel_alt: [],
    era: ['10s'],
    india_air_start: 2010,
    india_air_end: 2013,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'kid-vs-kat' }],
    tmdbMetaId: 17463,
    imdbId: 'tt1307224',
    airtime: 'afterschool',
    seasons: 2,
    episode_count: 52,
  },

  // ----------------------------------------------------------------
  // NICKELODEON — sourced from Nickelodeon India's real broadcast
  // history (launched 1999)
  // ----------------------------------------------------------------
  {
    id: 'ninja-hattori',
    title: "Ninja Hattori-kun",
    type: 'anime',
    channel: 'nickelodeon',
    channel_alt: ['hungama'],
    era: ['00s'],
    india_air_start: 2006,
    india_air_end: 2012,
    languages: ['hindi'],
    media: [{ providerId: 'placeholder', ref: 'ninja-hattori' }],
    tmdbMetaId: 80885,
    imdbId: 'tt2787558',
    airtime: 'afterschool',
    seasons: 1,
    episode_count: 695,
  },
  {
    id: 'invader-zim',
    title: "Invader Zim",
    type: 'cartoon',
    channel: 'nickelodeon',
    channel_alt: [],
    era: ['00s'],
    india_air_start: 2001,
    india_air_end: 2006,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'invader-zim' }],
    tmdbMetaId: 3793,
    imdbId: 'tt0235923',
    airtime: 'evening',
    seasons: 2,
    episode_count: 27,
  },
  {
    id: 'danny-phantom',
    title: "Danny Phantom",
    type: 'cartoon',
    channel: 'nickelodeon',
    channel_alt: [],
    era: ['00s'],
    india_air_start: 2004,
    india_air_end: 2009,
    languages: ['english', 'hindi'],
    media: [{ providerId: 'placeholder', ref: 'danny-phantom' }],
    tmdbMetaId: 2309,
    imdbId: 'tt0366005',
    airtime: 'evening',
    seasons: 3,
    episode_count: 53,
  },
  {
    id: 'motu-patlu',
    title: "Motu Patlu",
    type: 'cartoon',
    channel: 'nickelodeon',
    channel_alt: [],
    era: ['10s'],
    india_air_start: 2012,
    india_air_end: 2020,
    languages: ['hindi'],
    media: [{ providerId: 'placeholder', ref: 'motu-patlu' }],
    tmdbMetaId: 70058,
    imdbId: null,
    airtime: 'afterschool',
    seasons: 10,
    episode_count: 800,
  },
];

// ============================================================
// HELPER FUNCTIONS
// ============================================================

const DB = {

  // ---- Region state ('india' | 'global') ----
  // The active region scopes channel navigation, ticker, search, etc.
  // Only one region is "on air" at a time (Region toggle on the remote).
  currentRegion: 'india',

  setRegion(region) {
    if (region === 'india' || region === 'global') this.currentRegion = region;
    return this.currentRegion;
  },

  getRegion() {
    return this.currentRegion;
  },

  channelIdsForRegion(region = this.currentRegion) {
    return new Set(CHANNELS.filter(c => c.region === region).map(c => c.id));
  },

  // A show belongs to a region if any of its channels is in that region.
  showInRegion(show, region = this.currentRegion) {
    const ids = this.channelIdsForRegion(region);
    if (ids.has(show.channel)) return true;
    return (show.channel_alt || []).some(id => ids.has(id));
  },

  // The channel object a show should air on WITHIN a region (its primary
  // channel if that's in-region, else the first in-region channel_alt).
  getShowChannelInRegion(show, region = this.currentRegion) {
    const ids = this.channelIdsForRegion(region);
    if (ids.has(show.channel)) return this.getChannel(show.channel);
    const alt = (show.channel_alt || []).find(id => ids.has(id));
    return alt ? this.getChannel(alt) : null;
  },

  getChannel(id) {
    return CHANNELS.find(c => c.id === id) || null;
  },

  // Channel number is scoped WITHIN a region — resolve against the
  // active region so both regions can use 1..N.
  getChannelByNumber(num, region = this.currentRegion) {
    return CHANNELS.find(c => c.region === region && c.number === num) || null;
  },

  // Get shows for a channel, filtered by era and language.
  // channelId is globally unique, so region is implicit here.
  getShowsForChannel(channelId, era, language = 'all') {
    return SHOWS.filter(show => {
      const onChannel = show.channel === channelId || show.channel_alt.includes(channelId);
      if (!onChannel) return false;

      if (!show.era.includes(era)) return false;
      if (language !== 'all' && !show.languages.includes(language)) return false;

      return true;
    });
  },

  // Search across all shows in the active region
  search(query, era, language = 'all') {
    const q = query.toLowerCase().trim();
    if (!q) return [];

    return SHOWS.filter(show => {
      if (!this.showInRegion(show)) return false;
      if (language !== 'all' && !show.languages.includes(language)) return false;
      if (!show.era.includes(era)) return false;
      return show.title.toLowerCase().includes(q);
    }).slice(0, 8);
  },

  // Get a random show from era + language within the active region
  getRandom(era, language = 'all') {
    const filtered = SHOWS.filter(show => {
      if (!this.showInRegion(show)) return false;
      if (!show.era.includes(era)) return false;
      if (language !== 'all' && !show.languages.includes(language)) return false;
      return true;
    });

    if (!filtered.length) return null;
    return filtered[Math.floor(Math.random() * filtered.length)];
  },

  // Simple content-based recommendations: same channel or overlapping
  // era/language/type, ranked by how many attributes match.
  getRecommendations(show, limit = 6) {
    if (!show) return [];

    return SHOWS
      .filter(s => s.id !== show.id)
      .map(s => {
        let score = 0;
        if (s.channel === show.channel) score += 3;
        if (s.type === show.type) score += 2;
        score += s.era.filter(e => show.era.includes(e)).length;
        score += s.languages.filter(l => show.languages.includes(l)).length;
        return { show: s, score };
      })
      .filter(entry => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(entry => entry.show);
  },

  // Get one representative show per channel for the ticker/guide —
  // picks across as many different channels as possible for the given
  // era, instead of just the first N shows in catalog order.
  getOnNow(era, language = 'all') {
    const eligible = SHOWS.filter(show => {
      if (!this.showInRegion(show)) return false;
      if (!show.era.includes(era)) return false;
      if (language !== 'all' && !show.languages.includes(language)) return false;
      return true;
    });

    const seenChannels = new Set();
    const perChannel = [];
    eligible.forEach(show => {
      if (!seenChannels.has(show.channel)) {
        seenChannels.add(show.channel);
        perChannel.push(show);
      }
    });

    return perChannel.length ? perChannel : eligible.slice(0, 8);
  },

  // Channels in the active region, ordered by their region-local number.
  getAllChannels(region = this.currentRegion) {
    return CHANNELS.filter(c => c.region === region).sort((a, b) => a.number - b.number);
  },

  // Every channel regardless of region (for the Archive tabs, etc.)
  getEveryChannel() {
    return CHANNELS;
  },

  // Shows that have no working media source resolved yet — useful
  // for an admin dashboard to see what still needs a real provider.
  getUnresolvedShows() {
    return SHOWS.filter(s => !s.media || !s.media.length);
  },
};
