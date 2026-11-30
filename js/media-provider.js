// ============================================================
// REWINDTV — MEDIA PROVIDER ABSTRACTION LAYER
//
// The app never knows or assumes how/where a video is hosted.
// A "provider" is just an object registered at runtime that can
// turn an abstract MediaRef into something playable. Swap in any
// backend (self-hosted CDN, a partner API, a local file server,
// whatever) later without touching player.js, tv.js, or data.js.
//
// MediaRef shape (lives on a show, see data.js):
//   { providerId: string, ref: string, season?: number, episode?: number }
//
// Provider contract — register with MediaRegistry.register(id, provider):
//   {
//     // Resolve a MediaRef into a playable descriptor.
//     // Must return { embedType: 'iframe' | 'video', url: string }
//     // or throw / reject if the ref cannot be resolved.
//     async resolve(mediaRef, context) { ... }
//   }
// ============================================================

const MediaRegistry = (() => {

  const providers = new Map();

  function register(id, provider) {
    if (!provider || typeof provider.resolve !== 'function') {
      throw new Error(`[MediaRegistry] Provider "${id}" must implement resolve(mediaRef, context)`);
    }
    providers.set(id, provider);
  }

  function unregister(id) {
    providers.delete(id);
  }

  function has(id) {
    return providers.has(id);
  }

  function list() {
    return [...providers.keys()];
  }

  // context: { show, season, episode } — passed through for providers
  // that need show-level metadata (title, language, etc.) to resolve.
  async function resolve(mediaRef, context = {}) {
    if (!mediaRef || !mediaRef.providerId) {
      throw new Error('[MediaRegistry] Invalid media reference');
    }
    const provider = providers.get(mediaRef.providerId);
    if (!provider) {
      throw new Error(`[MediaRegistry] No provider registered for "${mediaRef.providerId}"`);
    }
    const result = await provider.resolve(mediaRef, context);
    if (!result || !result.url) {
      throw new Error(`[MediaRegistry] Provider "${mediaRef.providerId}" failed to resolve a URL`);
    }
    return { embedType: 'iframe', ...result };
  }

  return { register, unregister, has, list, resolve };

})();

// ============================================================
// PLACEHOLDER PROVIDER
// Ships by default so the UI has something to render before any
// real backend is wired up. Always "resolves" to an informational
// placeholder page instead of a video — never a guess at a real host.
// ============================================================

MediaRegistry.register('placeholder', {
  async resolve(mediaRef, context) {
    const title = context?.show?.title || mediaRef.ref || 'This title';
    const msg = encodeURIComponent(`${title} — no media provider connected yet`);
    return {
      embedType: 'iframe',
      url: `about:blank#${msg}`,
      unresolved: true,
    };
  },
});
