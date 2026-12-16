// Sudoku 4×4, 6×6 (blocs 2×3) ou 9×9. Solveur bitmask + MRV.

export function boxDims(n) {
  if (n === 4) return [2, 2];
  if (n === 6) return [2, 3];
  return [3, 3];
}

function peersOf(n) {
  const [br, bc] = boxDims(n);
  const peers = [];
  for (let i = 0; i < n * n; i++) {
    const r = (i / n) | 0, c = i % n, s = new Set();
    for (let k = 0; k < n; k++) { s.add(r * n + k); s.add(k * n + c); }
    const r0 = r - (r % br), c0 = c - (c % bc);
    for (let a = 0; a < br; a++) for (let b = 0; b < bc; b++) s.add((r0 + a) * n + c0 + b);
    s.delete(i);
    peers.push(Int16Array.from(s));
  }
  return peers;
}
const peerCache = new Map();
export function getPeers(n) {
  if (!peerCache.has(n)) peerCache.set(n, peersOf(n));
  return peerCache.get(n);
}

const popcnt = (x) => { let c = 0; while (x) { x &= x - 1; c++; } return c; };

// grid: tableau de 0 (vide) ou 1..n
export function solveSudoku(n, grid, limit = 2, rng = null) {
  const peers = getPeers(n);
  const full = (1 << n) - 1;
  const g = grid.slice();
  const cand = new Int32Array(n * n);
  const sols = [];
  function dfs() {
    let best = -1, bc = 99;
    for (let i = 0; i < n * n; i++) {
      if (g[i]) continue;
      let m = full;
      for (const p of peers[i]) if (g[p]) m &= ~(1 << (g[p] - 1));
      const c = popcnt(m);
      if (c === 0) return;
      cand[i] = m;
      if (c < bc) { bc = c; best = i; if (c === 1) break; }
    }
    if (best < 0) { sols.push(g.slice()); return; }
    let m = cand[best];
    const digits = [];
    while (m) { const b = m & -m; digits.push(31 - Math.clz32(b) + 1); m ^= b; }
    if (rng) rng.shuffle(digits);
    for (const d of digits) {
      g[best] = d;
      dfs();
      g[best] = 0;
      if (sols.length >= limit) return;
    }
  }
  dfs();
  return sols;
}

// params: { size: 4|6|9, difficulty: 1..3 }
export function generate(params, rng) {
  const n = params.size;
  const diff = params.difficulty || 2;
  const sol = solveSudoku(n, new Array(n * n).fill(0), 1, rng)[0];
  const targets = { 4: [8, 6, 0], 6: [18, 14, 0], 9: [36, 30, 0] }[n];
  const target = targets[diff - 1];
  const grid = sol.slice();
  let count = n * n;
  const order = rng.shuffle([...Array(n * n).keys()]);
  for (const i of order) {
    if (count <= target) break;
    const v = grid[i];
    grid[i] = 0;
    if (solveSudoku(n, grid, 2).length !== 1) grid[i] = v; else count--;
  }
  return { n, givens: grid, solution: sol };
}
