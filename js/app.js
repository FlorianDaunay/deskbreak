import { GAMES, byId, cfgKey, cfgLabel } from './games/index.js';
import { store, today } from './core/store.js';
import { generate, prefetch } from './core/gen-client.js';
import { randomSeed } from './core/rng.js';
import { confetti } from './core/confetti.js';
import { icons, art } from './ui/icons.js';
import { el } from './games/common.js';

const app = document.getElementById('app');
const root = document.documentElement;
let view = null; // vue courante (pour nettoyage)

/* ───────── Thème ───────── */
const mq = matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const t = store.pref('theme', 'auto');
  const dark = t === 'dark' || (t === 'auto' && mq.matches);
  root.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#12110e' : '#f3efe4');
}
mq.addEventListener?.('change', applyTheme);
applyTheme();
function toggleTheme() {
  store.setPref('theme', root.dataset.theme === 'dark' ? 'light' : 'dark');
  applyTheme();
}

/* ───────── Utilitaires ───────── */
export function fmt(ms) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}` : `${m}:${String(x).padStart(2, '0')}`;
}
function fmtLong(ms) {
  const m = Math.round(ms / 60000);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
}
let toastTimer;
function toast(msg) {
  document.querySelector('.toast')?.remove();
  const t = el('div', 'toast', msg);
  document.body.append(t);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.remove(), 2200);
}
function sheet(html, { onClose } = {}) {
  const back = el('div', 'sheet-back');
  const s = el('div', 'sheet', html);
  back.append(s);
  const close = () => { back.remove(); removeEventListener('keydown', esc); onClose?.(); };
  const esc = (e) => { if (e.key === 'Escape') close(); };
  back.addEventListener('click', (e) => { if (e.target === back) close(); });
  addEventListener('keydown', esc);
  document.body.append(back);
  return { el: s, close };
}
function setAccent(c) { root.style.setProperty('--accent', c); }

/* ───────── Routage ───────── */
function parseHash() {
  const h = location.hash.replace(/^#\/?/, '');
  const [path, qs] = h.split('?');
  return { parts: path.split('/').filter(Boolean), q: new URLSearchParams(qs || '') };
}
function route() {
  view?.destroy?.();
  view = null;
  document.querySelectorAll('.sheet-back').forEach((x) => x.remove());
  const { parts, q } = parseHash();
  if (parts[0] === 'play' && byId[parts[1]]) view = gameView(byId[parts[1]], q);
  else if (parts[0] === 'stats') view = statsView();
  else view = homeView();
  scrollTo(0, 0);
}
addEventListener('hashchange', route);

function topbar(extra = '') {
  const streak = store.streak();
  return `<header class="topbar">
    <a class="brand" href="#/"><span class="brand-mark">${icons.play.replace('fill="currentColor"', 'fill="#16150f"')}</span>deskbreak</a>
    <div class="spacer"></div>
    ${extra}
    <span class="chip" title="Jours d'affilée avec au moins une victoire">${icons.flame}${streak}</span>
    <a class="btn icon" href="#/stats" title="Statistiques" aria-label="Statistiques">${icons.chart}</a>
    <button class="btn icon" data-act="theme" title="Thème" aria-label="Changer de thème">${root.dataset.theme === 'dark' ? icons.sun : icons.moon}</button>
  </header>`;
}
function bindTopbar(node, rerender) {
  node.querySelector('[data-act="theme"]')?.addEventListener('click', () => { toggleTheme(); rerender(); });
}

/* ───────── Accueil ───────── */
function homeView() {
  setAccent('#ff5b35');
  document.title = 'deskbreak — casse-têtes à l’infini';
  const render = () => {
    const d = today();
    app.innerHTML = `<div class="wrap">
      ${topbar()}
      <section class="hero">
        <h1>Ta pause <em>cerveau</em>,<br>à l’infini.</h1>
        <p>Six casse-têtes logiques générés à la volée, chacun avec une solution unique. Sans compte ni limite : tes stats restent sur ton appareil.</p>
      </section>
      <section class="cards">
        ${GAMES.map((g) => {
          const s = store.gameStats(g.id);
          const p = store.params(g.id, g.defaults);
          const best = s.best[cfgKey(g.id, p)];
          const daily = store.dailyDone(g.id, d);
          return `<article class="card" style="--c:${g.color}">
            ${daily ? `<span class="done-badge">Défi du jour ✓ ${fmt(daily)}</span>` : ''}
            <div class="card-head">
              <div class="card-icon">${art[g.id]}</div>
              <div><h2>${g.name}</h2><p class="tag">${g.tag}</p></div>
            </div>
            <p class="desc">${g.desc}</p>
            <div class="card-meta">
              <span>${cfgLabel(g.id, p)}</span>·
              <span>Record <b>${best != null ? fmt(best) : '—'}</b></span>·
              <span><b>${s.wins}</b> victoire${s.wins > 1 ? 's' : ''}</span>
            </div>
            <div class="card-actions">
              <a class="btn primary" href="#/play/${g.id}">${icons.play} Jouer</a>
              <a class="btn" href="#/play/${g.id}?daily=${d}">${icons.calendar} Du jour</a>
            </div>
          </article>`;
        }).join('')}
      </section>
      <p class="footer">Fait pour les pauses café · Fonctionne hors-ligne · Aucune donnée envoyée</p>
    </div>`;
    bindTopbar(app, render);
  };
  render();
  return {};
}

/* ───────── Vue jeu ───────── */
function readParams(g, q) {
  const p = store.params(g.id, g.defaults);
  for (const spec of g.params) {
    if (!q.has(spec.key)) continue;
    const raw = q.get(spec.key);
    if (spec.type === 'bool') p[spec.key] = raw === '1';
    else {
      const v = Number(raw);
      if (spec.options.some((o) => o[0] === v)) p[spec.key] = v;
    }
  }
  return p;
}
function playHash(g, params, seed) {
  const q = new URLSearchParams();
  for (const spec of g.params) q.set(spec.key, spec.type === 'bool' ? (params[spec.key] ? '1' : '0') : params[spec.key]);
  q.set('seed', seed);
  return `#/play/${g.id}?${q}`;
}

const CHEERS = ['Bravo !', 'Bien joué !', 'Magnifique !', 'Trop fort !', 'Impeccable !', 'Joli coup !', 'Chef !'];

function gameView(g, q) {
  setAccent(g.color);
  document.title = `${g.name} — deskbreak`;
  const daily = q.get('daily');
  const isDaily = !!daily;
  const params = isDaily ? { ...g.defaults } : readParams(g, q);
  const seed = isDaily ? `daily-${daily}` : q.get('seed') || randomSeed();
  if (!isDaily && !q.get('seed')) history.replaceState(null, '', playHash(g, params, seed));
  if (!isDaily) store.setParams(g.id, params);
  const nextSeed = randomSeed();

  app.innerHTML = `<div class="wrap">
    <div class="game">
      <div class="game-bar">
        <a class="btn icon" href="#/" aria-label="Accueil">${icons.back}</a>
        <div class="game-title"><i class="dot"></i><span>${g.name}</span></div>
        <div class="spacer"></div>
        <div class="timer" aria-live="off">0:00</div>
        <button class="btn icon" data-act="help" aria-label="Règles">${icons.help}</button>
        ${isDaily ? '' : `<button class="btn icon" data-act="settings" aria-label="Réglages">${icons.gear}</button>`}
      </div>
      <div class="subbar">
        ${isDaily ? `<span class="chip">${icons.calendar} Défi du ${new Date(daily + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}</span>` : ''}
        <span class="chip">${cfgLabel(g.id, params)}</span>
        <span class="gen-info"></span>
      </div>
      <div class="stage" style="display:grid;gap:14px;justify-items:center;width:100%"><div class="board-wrap"><div class="board" style="display:grid;place-items:center;background:var(--card)"><b style="color:var(--muted)">Génération…</b></div></div></div>
      <div class="tools">
        <button class="btn" data-act="undo">${icons.undo}<span class="lbl">Annuler</span></button>
        <button class="btn" data-act="reset">${icons.restart}<span class="lbl">Vider</span></button>
        <button class="btn" data-act="hint">${icons.bulb}<span class="lbl">Indice</span></button>
        <button class="btn primary" data-act="new">${icons.dice}<span class="lbl">Nouveau</span></button>
      </div>
    </div>
  </div>`;

  const stage = app.querySelector('.stage');
  const timerEl = app.querySelector('.timer');
  let ctrl = null;
  let alive = true;
  let elapsed = 0, startedAt = 0, running = false, hints = 0, won = false;

  const tick = () => { timerEl.textContent = fmt(elapsed + (running ? performance.now() - startedAt : 0)); };
  const interval = setInterval(tick, 250);
  const start = () => { if (!running && !won) { running = true; startedAt = performance.now(); } };
  const pause = () => { if (running) { elapsed += performance.now() - startedAt; running = false; } };
  const onVis = () => (document.hidden ? pause() : start());
  document.addEventListener('visibilitychange', onVis);

  const newPuzzle = () => { location.hash = playHash(g, isDaily ? store.params(g.id, g.defaults) : params, nextSeed); };

  const ctx = {
    win() {
      pause();
      won = true;
      tick();
      const ms = elapsed;
      const res = store.recordWin(g.id, cfgKey(g.id, params), ms, hints, isDaily);
      stage.querySelector('.board')?.classList.add('solved');
      confetti(true);
      try { navigator.vibrate?.([20, 40, 30]); } catch { /* ignore */ }
      setTimeout(() => { if (alive) showWin(ms, res); }, 700);
    },
  };

  function showWin(ms, res) {
    const best = store.gameStats(g.id).best[cfgKey(g.id, params)];
    const cheer = CHEERS[Math.floor(Math.random() * CHEERS.length)];
    const s = sheet(`<div class="win">
      <h3>${cheer}</h3>
      ${res.isBest ? `<span class="badge">${res.prev === undefined ? 'Premier record !' : 'Nouveau record !'}</span>` : ''}
      <div class="big">${fmt(ms)}</div>
      ${hints ? `<p style="color:var(--muted);margin:0">${hints} indice${hints > 1 ? 's' : ''} utilisé${hints > 1 ? 's' : ''} (hors record)</p>` : ''}
      <div class="mini">
        <div><b>${res.wins}</b><small>victoires</small></div>
        <div><b>${store.streak()}</b><small>jours de série</small></div>
        <div><b>${best != null ? fmt(best) : '—'}</b><small>record</small></div>
      </div>
      <div class="row">
        <button class="btn" data-act="share">${icons.share} Partager</button>
        <button class="btn primary" data-act="next">${icons.dice} Suivant</button>
      </div>
      <div class="row" style="margin-top:10px"><a class="btn ghost" href="#/">Retour à l’accueil</a></div>
    </div>`);
    s.el.querySelector('[data-act="next"]').addEventListener('click', () => { s.close(); newPuzzle(); });
    s.el.querySelector('[data-act="share"]').addEventListener('click', () => share(ms));
  }

  async function share(ms) {
    const url = location.href;
    const text = ms != null
      ? `J’ai résolu ${g.name}${isDaily ? ' (défi du jour)' : ''} en ${fmt(ms)} sur deskbreak. À toi !`
      : `Essaie ce puzzle ${g.name} sur deskbreak !`;
    try {
      if (navigator.share) { await navigator.share({ title: 'deskbreak', text, url }); return; }
    } catch { return; }
    try { await navigator.clipboard.writeText(`${text} ${url}`); toast('Lien copié !'); } catch { toast(url); }
  }

  function showRules() {
    const s = sheet(`<h3>${g.name} — règles</h3>${g.rules}<div class="row"><button class="btn primary" data-act="ok">C’est parti</button></div>`, { onClose: () => store.setPref(`seen:${g.id}`, true) });
    s.el.querySelector('[data-act="ok"]').addEventListener('click', s.close);
  }

  function showSettings() {
    const draft = { ...params };
    const s = sheet(`<h3>Réglages</h3>
      ${g.params.map((spec) => spec.type === 'bool'
        ? `<h4>${spec.label}</h4><label class="switch"><span>Activer les ${spec.label.toLowerCase()}</span><input type="checkbox" data-k="${spec.key}" ${draft[spec.key] ? 'checked' : ''}></label>`
        : `<h4>${spec.label}</h4><div class="seg" data-k="${spec.key}">${spec.options.map(([v, l]) => `<button data-v="${v}" aria-pressed="${draft[spec.key] === v}">${l}</button>`).join('')}</div>`).join('')}
      <h4>Graine (pour rejouer / partager un puzzle précis)</h4>
      <input class="seed-input" value="${seed}" maxlength="40" spellcheck="false" autocomplete="off">
      <div class="row">
        <button class="btn" data-act="share">${icons.share} Partager</button>
        <button class="btn primary" data-act="go">${icons.dice} Générer</button>
      </div>`);
    s.el.querySelectorAll('.seg').forEach((seg) => seg.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      draft[seg.dataset.k] = Number(b.dataset.v);
      seg.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    }));
    s.el.querySelectorAll('input[type=checkbox]').forEach((c) => c.addEventListener('change', () => { draft[c.dataset.k] = c.checked; }));
    const seedIn = s.el.querySelector('.seed-input');
    s.el.querySelector('[data-act="share"]').addEventListener('click', () => share(null));
    s.el.querySelector('[data-act="go"]').addEventListener('click', () => {
      const changed = g.params.some((p) => draft[p.key] !== params[p.key]);
      let sd = seedIn.value.trim().replace(/[^\w-]/g, '');
      if (!sd || (sd === seed && !changed)) sd = nextSeed;
      store.setParams(g.id, draft);
      s.close();
      location.hash = playHash(g, draft, sd);
    });
  }

  app.querySelector('[data-act="help"]').addEventListener('click', showRules);
  app.querySelector('[data-act="settings"]')?.addEventListener('click', showSettings);
  app.querySelector('[data-act="new"]').addEventListener('click', newPuzzle);
  app.querySelector('[data-act="undo"]').addEventListener('click', () => ctrl?.undo());
  app.querySelector('[data-act="reset"]').addEventListener('click', () => ctrl?.reset());
  app.querySelector('[data-act="hint"]').addEventListener('click', () => {
    if (!ctrl || won) return;
    const msg = ctrl.hint();
    if (msg) { hints++; toast(`${msg} (+1 indice)`); }
  });
  const onKey = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); ctrl?.undo(); }
  };
  addEventListener('keydown', onKey);

  Promise.all([generate(g.id, params, seed), g.load()]).then(([puz, mod]) => {
    if (!alive) return;
    stage.replaceChildren();
    ctrl = mod.mount(stage, puz, ctx);
    app.querySelector('.gen-info').textContent = `généré en ${Math.max(puz.genMs ?? 0, 1)} ms`;
    start();
    if (!store.pref(`seen:${g.id}`, false)) showRules();
    prefetch(g.id, isDaily ? store.params(g.id, g.defaults) : params, nextSeed);
  }).catch((err) => {
    stage.innerHTML = `<p class="stuck">Oups, la génération a échoué (${err.message}). Réessaie avec « Nouveau ».</p>`;
  });

  return {
    destroy() {
      alive = false;
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVis);
      removeEventListener('keydown', onKey);
      ctrl?.destroy?.();
    },
  };
}

/* ───────── Statistiques ───────── */
function statsView() {
  setAccent('#2f5bff');
  document.title = 'Stats — deskbreak';
  const render = () => {
    const tot = store.totals();
    const days = store.days();
    // carte de chaleur : 20 semaines, colonnes = semaines (lundi en haut)
    const end = new Date();
    const start = new Date(end);
    start.setDate(start.getDate() - (7 * 19 + ((end.getDay() + 6) % 7)));
    let heat = '';
    const t = today();
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const k = today(d), v = days[k] || 0;
      const lvl = v === 0 ? '' : v < 2 ? 'l1' : v < 4 ? 'l2' : v < 7 ? 'l3' : 'l4';
      heat += `<i class="${lvl}${k === t ? ' today' : ''}" title="${k} : ${v} victoire${v > 1 ? 's' : ''}"></i>`;
    }
    app.innerHTML = `<div class="wrap">
      ${topbar()}
      <h1 class="section-title" style="margin-top:0;font-size:44px">Tes stats</h1>
      <p class="empty" style="margin:-6px 0 20px">Stockées uniquement sur cet appareil.</p>
      <div class="stat-grid">
        <div class="stat"><b>${tot.wins}</b><small>puzzles résolus</small></div>
        <div class="stat"><b>${store.streak()}</b><small>jours de série</small></div>
        <div class="stat"><b>${store.bestStreak()}</b><small>meilleure série</small></div>
        <div class="stat"><b>${fmtLong(tot.ms)}</b><small>de réflexion</small></div>
      </div>
      <div class="heat-wrap"><div class="heat">${heat}</div></div>
      <h2 class="section-title">Par jeu</h2>
      <div class="gstats">
        ${GAMES.map((g) => {
          const s = store.gameStats(g.id);
          const bests = Object.entries(s.best).map(([k, ms]) => {
            const p = Object.fromEntries(k.split(',').map((kv) => { const [a, b] = kv.split(':'); return [a, b === 'true' ? true : b === 'false' ? false : Number(b)]; }));
            return `<tr><td>${cfgLabel(g.id, p)}</td><td>${fmt(ms)}</td></tr>`;
          }).join('');
          const recent = s.recent.slice(-16);
          const max = Math.max(1, ...recent.map((r) => r.ms));
          return `<div class="gstat" style="--c:${g.color}">
            <h3><i></i>${g.name}</h3>
            ${s.wins ? `<div class="nums">
              <div><b>${s.wins}</b><small>victoires</small></div>
              <div><b>${fmt(s.totalMs / s.wins)}</b><small>temps moyen</small></div>
              <div><b>${s.hints}</b><small>indices</small></div>
            </div>
            ${bests ? `<table class="bests">${bests}</table>` : ''}
            <div class="spark" title="Derniers temps">${recent.map((r) => `<i style="height:${Math.max(8, (r.ms / max) * 100)}%" title="${fmt(r.ms)}"></i>`).join('')}</div>`
            : `<p class="empty">Pas encore de victoire. <a href="#/play/${g.id}">Lance une partie →</a></p>`}
          </div>`;
        }).join('')}
      </div>
      <div style="margin-top:30px;display:flex;justify-content:center"><button class="btn" data-act="wipe">${icons.erase} Réinitialiser les stats</button></div>
    </div>`;
    bindTopbar(app, render);
    app.querySelector('[data-act="wipe"]').addEventListener('click', () => {
      if (confirm('Effacer toutes tes statistiques ? C’est définitif.')) { store.resetStats(); render(); }
    });
  };
  render();
  return {};
}

route();

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
