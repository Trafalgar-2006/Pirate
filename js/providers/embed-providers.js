// ============================================================
// REWINDTV — CONCRETE MEDIA PROVIDER: PUBLIC EMBED CHAIN
//
// This is ONE implementation plugged into MediaRegistry (see
// media-provider.js) — nothing else in the app knows these hosts
// exist. To switch backends later (your own server, a partner
// API, StreamWish uploads), delete/replace this file and register
// new provider(s) with the same providerId names, or point shows
// at new ids via Admin.setMedia(). No other file needs to change.
//
// Each provider resolves using the SHOW's own metadata ids
// (tmdbMetaId / imdbId) passed in via context — never anything
// hardcoded per-show here.
// ============================================================

(function () {

  function isMovie(show) {
    return show.type === 'movie';
  }

  // vidlink.pro — TMDB-based
  MediaRegistry.register('vidlink', {
    async resolve(mediaRef, { show, season, episode }) {
      if (!show.tmdbMetaId) throw new Error('no tmdbMetaId');
      const url = isMovie(show)
        ? `https://vidlink.pro/movie/${show.tmdbMetaId}?primaryColor=39ff14&autoplay=true`
        : `https://vidlink.pro/tv/${show.tmdbMetaId}/${season}/${episode}?primaryColor=39ff14&autoplay=true`;
      return { url };
    },
  });

  // embed.su — IMDB-based
  MediaRegistry.register('embedsu', {
    async resolve(mediaRef, { show, season, episode }) {
      if (!show.imdbId) throw new Error('no imdbId');
      const url = isMovie(show)
        ? `https://embed.su/embed/movie/${show.imdbId}`
        : `https://embed.su/embed/tv/${show.imdbId}/${season}/${episode}`;
      return { url };
    },
  });

  // vidsrc.to — TMDB-based
  MediaRegistry.register('vidsrcto', {
    async resolve(mediaRef, { show, season, episode }) {
      if (!show.tmdbMetaId) throw new Error('no tmdbMetaId');
      const url = isMovie(show)
        ? `https://vidsrc.to/embed/movie/${show.tmdbMetaId}`
        : `https://vidsrc.to/embed/tv/${show.tmdbMetaId}/${season}/${episode}`;
      return { url };
    },
  });

  // vidsrc.xyz — TMDB-based fallback
  MediaRegistry.register('vidsrcxyz', {
    async resolve(mediaRef, { show, season, episode }) {
      if (!show.tmdbMetaId) throw new Error('no tmdbMetaId');
      const url = isMovie(show)
        ? `https://vidsrc.xyz/embed/movie?tmdb=${show.tmdbMetaId}`
        : `https://vidsrc.xyz/embed/tv?tmdb=${show.tmdbMetaId}&season=${season}&episode=${episode}`;
      return { url };
    },
  });

  // 2embed.cc — IMDB-based last resort
  MediaRegistry.register('twoembed', {
    async resolve(mediaRef, { show, season, episode }) {
      if (!show.imdbId) throw new Error('no imdbId');
      const url = isMovie(show)
        ? `https://www.2embed.cc/embed/${show.imdbId}`
        : `https://www.2embed.cc/embedtv/${show.imdbId}&s=${season}&e=${episode}`;
      return { url };
    },
  });

  // StreamWish — free upload host. Use for your own uploaded episodes.
  // mediaRef.ref is the StreamWish file code from the embed URL
  // StreamWish gives you after upload (streamwish.com/embed-<code>.html).
  MediaRegistry.register('streamwish', {
    async resolve(mediaRef) {
      if (!mediaRef.ref) throw new Error('streamwish provider requires a ref (file code)');
      return { url: `https://streamwish.com/embed-${mediaRef.ref}.html` };
    },
  });

  // archive.org — free, no API key, no signup. Use this for content you've
  // personally verified exists at https://archive.org/details/<identifier>.
  // mediaRef.ref is the archive.org item identifier itself (not a show-level
  // id), since one show might map to a specific uploaded item someone found.
  // Episode-aware: fetches the item's file list once (archive.org's
  // metadata API is CORS-enabled), sorts the video files naturally
  // (ep1, ep2, ... ep10 in the right order), and deep-links episode N
  // via archive.org's per-file embed. Falls back to the whole-item
  // playlist embed if metadata can't be fetched.
  const archiveFileCache = {};

  async function getArchiveVideoFiles(identifier) {
    if (archiveFileCache[identifier]) return archiveFileCache[identifier];
    const res = await fetch(`https://archive.org/metadata/${identifier}`);
    if (!res.ok) throw new Error(`archive.org metadata ${res.status}`);
    const data = await res.json();
    const all = (data.files || []).map(f => f.name);

    // Items often carry the same episode in several formats (.mp4 + .mkv
    // derivatives etc.). Mixing them would map "episode 2" to the wrong
    // file — so pick ONE extension, most browser-friendly first.
    let files = [];
    for (const ext of ['.mp4', '.m4v', '.ogv', '.mkv', '.avi']) {
      files = all.filter(n => n.toLowerCase().endsWith(ext));
      if (files.length) break;
    }
    files.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

    archiveFileCache[identifier] = files;
    return files;
  }

  MediaRegistry.register('archive', {
    async resolve(mediaRef, { episode } = {}) {
      if (!mediaRef.ref) throw new Error('archive provider requires a ref (archive.org identifier)');

      if (episode) {
        try {
          const files = await getArchiveVideoFiles(mediaRef.ref);
          if (files.length) {
            const file = files[Math.min(episode - 1, files.length - 1)];
            return { url: `https://archive.org/embed/${mediaRef.ref}/${encodeURIComponent(file)}` };
          }
        } catch (e) {
          console.warn('[archive] metadata fetch failed, falling back to playlist embed:', e.message);
        }
      }

      return { url: `https://archive.org/embed/${mediaRef.ref}?playlist=1` };
    },
  });

  // 2anime.xyz — free, no key, anime-specific aggregator. Matches by a
  // slugified title rather than TMDB/IMDB ids, since most anime-focused
  // free aggregators key off romanized titles, not TMDB.
  function slugify(title) {
    return title.toLowerCase().trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-');
  }

  MediaRegistry.register('twoanime', {
    async resolve(mediaRef, { show, episode }) {
      const slug = mediaRef.ref || slugify(show.title);
      return { url: `https://2anime.xyz/embed/${slug}-episode-${episode}` };
    },
  });

  // The default fallback chain new/updated shows can point at.
  const DEFAULT_MEDIA_CHAIN = [
    { providerId: 'vidlink' },
    { providerId: 'embedsu' },
    { providerId: 'vidsrcto' },
    { providerId: 'vidsrcxyz' },
    { providerId: 'twoembed' },
  ];

  // Anime gets one extra, anime-specific fallback tier appended, since
  // the mainstream chain above is sourced from Western TV/movie catalogs
  // and often has nothing for anime titles.
  const ANIME_MEDIA_CHAIN = [...DEFAULT_MEDIA_CHAIN, { providerId: 'twoanime' }];

  window.DEFAULT_MEDIA_CHAIN = DEFAULT_MEDIA_CHAIN;
  window.ANIME_MEDIA_CHAIN = ANIME_MEDIA_CHAIN;

  // Point every catalog show still on the placeholder at a real chain.
  // Shows explicitly wired (e.g. a verified archive.org item) keep their
  // primary source but get the chain APPENDED as fallback, so a dead
  // primary never leaves them with zero playable options.
  if (typeof SHOWS !== 'undefined') {
    SHOWS.forEach(show => {
      const chain = show.type === 'anime' ? ANIME_MEDIA_CHAIN : DEFAULT_MEDIA_CHAIN;
      if (!show.media || !show.media.length || show.media[0].providerId === 'placeholder') {
        show.media = chain;
      } else {
        const existing = new Set(show.media.map(m => m.providerId));
        show.media = [...show.media, ...chain.filter(m => !existing.has(m.providerId))];
      }
    });
  }

})();
