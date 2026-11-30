// ============================================================
// REWINDTV — PROFILE SYSTEM ("Choose Your Remote")
// No backend/accounts — profiles are local-only, stored in
// localStorage. Each profile just remembers a name, a remote
// color, and a default era, and applies them on home.html.
// ============================================================

const PROFILES_KEY = 'rewindtv_profiles';
const ACTIVE_PROFILE_KEY = 'rewindtv_active_profile';

const REMOTE_COLORS = [
  { id: 'green',  label: 'Phosphor Green', hex: '#39ff14' },
  { id: 'amber',  label: 'Amber',          hex: '#ffb300' },
  { id: 'blue',   label: 'Blue',           hex: '#4488ff' },
  { id: 'red',    label: 'Red',            hex: '#ff4466' },
  { id: 'purple', label: 'Purple',         hex: '#b366ff' },
];

const Profiles = {
  getAll() {
    try {
      return JSON.parse(localStorage.getItem(PROFILES_KEY) || '[]');
    } catch { return []; }
  },

  save(all) {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(all));
  },

  create(name, colorId) {
    const all = Profiles.getAll();
    if (all.length >= 4) throw new Error('Max 4 profiles');
    const profile = {
      id: 'p_' + Date.now(),
      name: name.slice(0, 20) || 'Guest',
      colorId,
    };
    all.push(profile);
    Profiles.save(all);
    return profile;
  },

  remove(id) {
    Profiles.save(Profiles.getAll().filter(p => p.id !== id));
    if (Profiles.getActiveId() === id) {
      localStorage.removeItem(ACTIVE_PROFILE_KEY);
    }
  },

  setActive(id) {
    localStorage.setItem(ACTIVE_PROFILE_KEY, id);
  },

  getActiveId() {
    return localStorage.getItem(ACTIVE_PROFILE_KEY);
  },

  getActive() {
    const id = Profiles.getActiveId();
    if (!id) return null;
    return Profiles.getAll().find(p => p.id === id) || null;
  },

  colorHex(colorId) {
    const c = REMOTE_COLORS.find(c => c.id === colorId);
    return c ? c.hex : '#39ff14';
  },
};
