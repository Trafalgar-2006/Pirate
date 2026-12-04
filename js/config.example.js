// ============================================================
// REWINDTV — CONFIGURATION
// Copy this file to js/config.js and paste your TMDB credentials there
// DO NOT commit this file to GitHub or share publicly
// ============================================================

const CONFIG = {

  // From TMDB Settings → API → API Key (v3)
  TMDB_API_KEY: 'YOUR_TMDB_API_KEY',

  // From TMDB Settings → API → API Read Access Token (v4 Bearer)
  TMDB_ACCESS_TOKEN: 'YOUR_TMDB_READ_ACCESS_TOKEN',

  // TMDB Image base URL
  TMDB_IMG_BASE: 'https://image.tmdb.org/t/p/',
  TMDB_IMG_POSTER: 'https://image.tmdb.org/t/p/w342',
  TMDB_IMG_BACKDROP: 'https://image.tmdb.org/t/p/w780',
  TMDB_IMG_THUMB: 'https://image.tmdb.org/t/p/w185',

  // App settings
  APP_NAME: 'RewindTV',
  APP_VERSION: '1.0',

  // Cache duration (ms) — avoid re-fetching same data
  CACHE_TTL: 24 * 60 * 60 * 1000, // 24 hours

};
