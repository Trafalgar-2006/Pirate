// ============================================================
// REWINDTV — CONFIGURATION
// Paste your TMDB credentials here
// DO NOT commit this file to GitHub or share publicly
// ============================================================

const CONFIG = {

  // From TMDB Settings → API → API Key (v3)
  TMDB_API_KEY: '65c29c9b133a04f8bfc60c7cdeffd1cd',

  // From TMDB Settings → API → API Read Access Token (v4 Bearer)
  TMDB_ACCESS_TOKEN: 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI2NWMyOWM5YjEzM2EwNGY4YmZjNjBjN2NkZWZmZDFjZCIsIm5iZiI6MTc4NDIyOTU5OS44NDcwMDAxLCJzdWIiOiI2YTU5MmVkZmU2YWZiNmI0Zjg0M2U3MTUiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.Td4n05C9uozEDmSozYaTtRfw-r62K9pt0UfakvYGqrQ',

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
