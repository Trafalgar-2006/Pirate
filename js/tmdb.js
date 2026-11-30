// ============================================================
// REWINDTV — TMDB API INTEGRATION
// Fetches show metadata, episode counts, posters from TMDB
// Caches results in localStorage to avoid repeated requests
// ============================================================

const TMDB = (() => {

  const BASE = 'https://api.themoviedb.org/3';

  // ---- Auth headers ----
  function headers() {
    return {
      'Authorization': `Bearer ${CONFIG.TMDB_ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    };
  }

  // ---- Cache helpers ----
  function cacheKey(key) {
    return `rtv_tmdb_${key}`;
  }

  function getCache(key) {
    try {
      const raw = localStorage.getItem(cacheKey(key));
      if (!raw) return null;
      const { data, ts } = JSON.parse(raw);
      if (Date.now() - ts > CONFIG.CACHE_TTL) {
        localStorage.removeItem(cacheKey(key));
        return null;
      }
      return data;
    } catch { return null; }
  }

  function setCache(key, data) {
    try {
      localStorage.setItem(cacheKey(key), JSON.stringify({ data, ts: Date.now() }));
    } catch { /* localStorage full — skip cache */ }
  }

  // ---- Fetch with cache ----
  async function fetchTMDB(endpoint) {
    const cached = getCache(endpoint);
    if (cached) return cached;

    const res = await fetch(`${BASE}${endpoint}`, { headers: headers() });
    if (!res.ok) throw new Error(`TMDB ${res.status}: ${endpoint}`);

    const data = await res.json();
    setCache(endpoint, data);
    return data;
  }

  // ============================================================
  // PUBLIC API
  // ============================================================

  return {

    // ---- Get TV show details ----
    async getShow(tmdbId) {
      if (!tmdbId) return null;
      try {
        return await fetchTMDB(`/tv/${tmdbId}`);
      } catch (e) {
        console.warn('[TMDB] getShow failed:', e.message);
        return null;
      }
    },

    // ---- Get season details (episode list) ----
    async getSeason(tmdbId, seasonNum = 1) {
      if (!tmdbId) return null;
      try {
        return await fetchTMDB(`/tv/${tmdbId}/season/${seasonNum}`);
      } catch (e) {
        console.warn('[TMDB] getSeason failed:', e.message);
        return null;
      }
    },

    // ---- Get episode details ----
    async getEpisode(tmdbId, seasonNum, epNum) {
      if (!tmdbId) return null;
      try {
        return await fetchTMDB(`/tv/${tmdbId}/season/${seasonNum}/episode/${epNum}`);
      } catch (e) {
        console.warn('[TMDB] getEpisode failed:', e.message);
        return null;
      }
    },

    // ---- Enrich a show object with TMDB metadata (posters, overview, etc.) ----
    // This is purely a metadata lookup — it has no bearing on where the
    // show's actual video is served from (see media-provider.js for that).
    async enrichShow(show) {
      if (!show.tmdbMetaId) return show;

      const tmdbData = await this.getShow(show.tmdbMetaId);
      if (!tmdbData) return show;

      return {
        ...show,
        tmdb: {
          name:           tmdbData.name,
          overview:       tmdbData.overview,
          poster_path:    tmdbData.poster_path,
          backdrop_path:  tmdbData.backdrop_path,
          first_air_date: tmdbData.first_air_date,
          last_air_date:  tmdbData.last_air_date,
          number_of_seasons:  tmdbData.number_of_seasons,
          number_of_episodes: tmdbData.number_of_episodes,
          vote_average:   tmdbData.vote_average,
          genres:         (tmdbData.genres || []).map(g => g.name),
          status:         tmdbData.status,
          networks:       (tmdbData.networks || []).map(n => n.name),
        },
        // Override with real TMDB data
        seasons:       tmdbData.number_of_seasons || show.seasons,
        episode_count: tmdbData.number_of_episodes || show.episode_count,
        poster_url:    tmdbData.poster_path
                         ? `${CONFIG.TMDB_IMG_POSTER}${tmdbData.poster_path}`
                         : null,
        backdrop_url:  tmdbData.backdrop_path
                         ? `${CONFIG.TMDB_IMG_BACKDROP}${tmdbData.backdrop_path}`
                         : null,
      };
    },

    // ---- Enrich all shows in SHOWS array (call on startup) ----
    async enrichAllShows(maxConcurrent = 5) {
      console.log('[TMDB] Enriching show database...');

      // Process in batches to avoid rate limiting
      for (let i = 0; i < SHOWS.length; i += maxConcurrent) {
        const batch = SHOWS.slice(i, i + maxConcurrent);
        const enriched = await Promise.all(
          batch.map(show => this.enrichShow(show))
        );
        // Update the SHOWS array in-place
        enriched.forEach((enrichedShow, idx) => {
          Object.assign(SHOWS[i + idx], enrichedShow);
        });
        // Small delay between batches (TMDB rate limit: 40 req/10s)
        await new Promise(r => setTimeout(r, 300));
      }

      console.log('[TMDB] Enrichment complete ✓');
    },

    // ---- Get episode list for a show (for Marathon mode) ----
    async getEpisodeList(show) {
      if (!show.tmdbMetaId) {
        // Return dummy list based on episode_count
        return Array.from({ length: show.episode_count || 12 }, (_, i) => ({
          episode_number: i + 1,
          name: `Episode ${i + 1}`,
          overview: '',
          runtime: 22,
          still_path: null,
        }));
      }

      try {
        const season = await this.getSeason(show.tmdbMetaId, 1);
        if (!season || !season.episodes) return [];
        return season.episodes;
      } catch (e) {
        console.warn('[TMDB] getEpisodeList failed:', e.message);
        return [];
      }
    },

    // ---- Search TMDB for a show (useful for finding TMDB IDs) ----
    async searchShow(query) {
      if (!query) return [];
      try {
        const data = await fetchTMDB(
          `/search/tv?query=${encodeURIComponent(query)}&language=en-US&page=1`
        );
        return (data.results || []).slice(0, 5).map(r => ({
          tmdbMetaId: r.id,
          title: r.name,
          first_air: r.first_air_date,
          poster: r.poster_path ? `${CONFIG.TMDB_IMG_POSTER}${r.poster_path}` : null,
          overview: r.overview,
        }));
      } catch (e) {
        console.warn('[TMDB] searchShow failed:', e.message);
        return [];
      }
    },

    // ---- Build poster URL ----
    posterURL(path, size = 'w342') {
      if (!path) return null;
      return `https://image.tmdb.org/t/p/${size}${path}`;
    },

    // ---- Clear all cached TMDB data ----
    clearCache() {
      Object.keys(localStorage)
        .filter(k => k.startsWith('rtv_tmdb_'))
        .forEach(k => localStorage.removeItem(k));
      console.log('[TMDB] Cache cleared');
    },
  };

})();
