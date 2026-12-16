// Fusion : glisser un nombre sur un voisin (orthogonal) identique -> la cible devient la somme,
// la case de départ se vide. Gagné quand il ne reste qu'une tuile.
// Génération à rebours : on part d'une tuile et on la "casse" en deux moitiés voisines.

export function neighbors(n, i) {
  const r = (i / n) | 0, c = i % n, out = [];
  if (r > 0) out.push(i - n);
  if (r < n - 1) out.push(i + n);
  if (c > 0) out.push(i - 1);
  if (c < n - 1) out.push(i + 1);
  return out;
}

export function legalMoves(n, cells) {
  const moves = [];
  for (let i = 0; i < cells.length; i++) {
    if (!cells[i]) continue;
    for (const j of neighbors(n, i)) if (cells[j] === cells[i]) moves.push([i, j]);
  }
  return moves;
}

// Cherche une suite de coups gagnante depuis l'état donné (ou null).
export function solveFusion(n, cells, budget = 300000) {
  const dead = new Set();
  let nodes = 0;
  const state = cells.slice();
  const moves = [];
  function dfs(tiles) {
    if (tiles === 1) return true;
    if (++nodes > budget) return false;
    const key = state.join(',');
    if (dead.has(key)) return false;
    for (const [i, j] of legalMoves(n, state)) {
      const vi = state[i], vj = state[j];
      state[j] = vi + vj; state[i] = 0;
      moves.push([i, j]);
      if (dfs(tiles - 1)) return true;
      moves.pop();
      state[i] = vi; state[j] = vj;
    }
    dead.add(key);
    return false;
  }
  const tiles = cells.filter((v) => v).length;
  return dfs(tiles) ? moves : null;
}

// Part des états atteignables depuis lesquels on peut encore gagner (1 = impossible de se piéger).
function winnableRatio(n, cells, cap = 5000) {
  const memo = new Map();
  const state = cells.slice();
  function win(tiles) {
    if (tiles === 1) return true;
    const key = state.join(',');
    const m = memo.get(key);
    if (m !== undefined) return m;
    if (memo.size >= cap) return true;
    let w = false;
    for (const [i, j] of legalMoves(n, state)) {
      const vi = state[i], vj = state[j];
      state[j] = vi + vj; state[i] = 0;
      if (win(tiles - 1)) w = true;
      state[i] = vi; state[j] = vj;
    }
    memo.set(key, w);
    return w;
  }
  win(cells.filter((v) => v).length);
  let good = 0;
  for (const v of memo.values()) if (v) good++;
  return memo.size ? good / memo.size : 1;
}

function buildOne(n, T, rng) {
  const N = n * n;
  const cells = new Array(N).fill(0);
  const m = Math.ceil(Math.log2(T)) + 1;
  const base = rng.pick([1, 1, 1, 2, 3]);
  const start = rng.int(N);
  cells[start] = base * 2 ** m;
  const moves = [];
  let tiles = 1;
  let guard = 0;
  while (tiles < T && guard++ < 5000) {
    const opts = [];
    for (let i = 0; i < N; i++) {
      const v = cells[i];
      if (!v || v % 2 || v / 2 < base) continue;
      const empties = neighbors(n, i).filter((j) => !cells[j]);
      if (empties.length) opts.push([i, empties]);
    }
    if (!opts.length) return null;
    // préférence pour les grosses valeurs -> distribution équilibrée
    let total = 0;
    for (const [i] of opts) total += Math.sqrt(cells[i]);
    let t = rng.next() * total, pick = opts[0];
    for (const o of opts) { t -= Math.sqrt(cells[o[0]]); if (t <= 0) { pick = o; break; } }
    const [i, empties] = pick;
    const j = rng.pick(empties);
    cells[i] /= 2; cells[j] = cells[i];
    moves.push([j, i]);
    tiles++;
  }
  if (tiles < T) return null;
  return { cells, solution: moves.reverse() };
}

// params: { size: 4..6, difficulty: 1..3 }
export function generate(params, rng) {
  const n = params.size;
  const diff = params.difficulty || 2;
  const T = Math.min(n * n - 3, Math.round(n * [1.4, 2.0, 2.5][diff - 1]));
  const pool = [];
  for (let k = 0; k < 40 && pool.length < 6; k++) {
    const p = buildOne(n, T, rng);
    if (!p) continue;
    p.ease = winnableRatio(n, p.cells);
    pool.push(p);
  }
  pool.sort((a, b) => b.ease - a.ease);
  const pick = diff === 1 ? pool[0] : diff === 3 ? pool[pool.length - 1] : pool[Math.floor(pool.length / 2)];
  return { n, cells: pick.cells, solution: pick.solution, ease: pick.ease };
}
