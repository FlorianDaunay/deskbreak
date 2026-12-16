// Préférences et statistiques, stockées uniquement sur l'appareil (localStorage).

const KEY = 'deskbreak.v1';

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && typeof d === 'object') return d;
  } catch { /* stockage indisponible */ }
  return {};
}
const data = Object.assign({ prefs: {}, params: {}, stats: {}, days: {}, daily: {} }, load());

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* quota / navigation privée */ }
}

export function today(d = new Date()) {
  const p = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export const store = {
  pref(k, def) { return k in data.prefs ? data.prefs[k] : def; },
  setPref(k, v) { data.prefs[k] = v; save(); },
  params(game, defaults) { return Object.assign({}, defaults, data.params[game] || {}); },
  setParams(game, p) { data.params[game] = p; save(); },

  gameStats(game) {
    return data.stats[game] || { wins: 0, totalMs: 0, hints: 0, best: {}, recent: [] };
  },
  dailyDone(game, date = today()) { return data.daily[game]?.[date]; },

  recordWin(game, cfg, ms, hints, isDaily) {
    const s = (data.stats[game] ||= { wins: 0, totalMs: 0, hints: 0, best: {}, recent: [] });
    const prev = s.best[cfg];
    const isBest = hints === 0 && (prev === undefined || ms < prev);
    s.wins++;
    s.totalMs += ms;
    s.hints += hints;
    if (isBest) s.best[cfg] = ms;
    s.recent.push({ ms, cfg, d: today(), h: hints });
    if (s.recent.length > 30) s.recent.shift();
    const t = today();
    data.days[t] = (data.days[t] || 0) + 1;
    if (isDaily) (data.daily[game] ||= {})[t] = ms;
    save();
    return { isBest, prev, wins: s.wins };
  },

  streak() {
    const d = new Date();
    if (!data.days[today(d)]) d.setDate(d.getDate() - 1);
    let n = 0;
    while (data.days[today(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  },
  bestStreak() {
    const keys = Object.keys(data.days).sort();
    let best = 0, cur = 0, prev = null;
    for (const k of keys) {
      const dt = new Date(k + 'T12:00:00');
      if (prev && (dt - prev) / 864e5 < 1.5) cur++; else cur = 1;
      best = Math.max(best, cur);
      prev = dt;
    }
    return best;
  },
  days() { return data.days; },
  totals() {
    let wins = 0, ms = 0;
    for (const s of Object.values(data.stats)) { wins += s.wins; ms += s.totalMs; }
    return { wins, ms };
  },
  resetStats() { data.stats = {}; data.days = {}; data.daily = {}; save(); },
};
