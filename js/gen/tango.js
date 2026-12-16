// Éclipse : grille de soleils (0) et lunes (1). Autant de chaque par ligne/colonne,
// jamais 3 identiques à la suite, signes "=" (identiques) et "×" (opposés) entre cases.
// Solveur par motifs de lignes (bitmasks) -> très rapide.

const lineCache = new Map();
export function validLines(n) {
  if (lineCache.has(n)) return lineCache.get(n);
  const out = [];
  for (let p = 0; p < 1 << n; p++) {
    let ones = 0;
    for (let i = 0; i < n; i++) ones += (p >> i) & 1;
    if (ones !== n / 2) continue;
    let ok = true;
    for (let i = 0; i + 2 < n; i++) {
      const t = (p >> i) & 7;
      if (t === 0 || t === 7) { ok = false; break; }
    }
    if (ok) out.push(p);
  }
  lineCache.set(n, out);
  return out;
}

// puzzle: { n, givens:[-1|0|1], edges:[{a,b,t:'='|'x'}] }
export function solveTango(puz, limit = 2, shuffleRng = null) {
  const { n, givens, edges } = puz;
  const full = (1 << n) - 1;
  const half = n / 2;
  const eqH = new Array(n).fill(0), dfH = new Array(n).fill(0);
  const eqV = new Array(n).fill(0), dfV = new Array(n).fill(0);
  for (const e of edges) {
    const a = Math.min(e.a, e.b), b = Math.max(e.a, e.b);
    const r = (a / n) | 0, c = a % n;
    if (b === a + 1) { if (e.t === '=') eqH[r] |= 1 << c; else dfH[r] |= 1 << c; }
    else { if (e.t === '=') eqV[r] |= 1 << c; else dfV[r] |= 1 << c; }
  }
  const lines = validLines(n);
  const compat = [];
  for (let r = 0; r < n; r++) {
    let km = 0, vm = 0;
    for (let c = 0; c < n; c++) {
      const g = givens[r * n + c];
      if (g >= 0) { km |= 1 << c; if (g) vm |= 1 << c; }
    }
    let list = lines.filter((p) => (p & km) === vm && (((p ^ (p >> 1)) & eqH[r]) === 0) && (((p ^ (p >> 1)) & dfH[r]) === dfH[r]));
    if (shuffleRng) list = shuffleRng.shuffle(list.slice());
    compat.push(list);
  }
  const rows = new Array(n);
  const ones = new Array(n).fill(0);
  const sols = [];
  function dfs(r) {
    if (r === n) { sols.push(rows.slice()); return; }
    for (const p of compat[r]) {
      if (r > 0) {
        const x = p ^ rows[r - 1];
        if ((x & eqV[r - 1]) !== 0 || (x & dfV[r - 1]) !== dfV[r - 1]) continue;
        if (r > 1) {
          const a = rows[r - 2], b = rows[r - 1];
          if ((a & b & p) !== 0 || ((~a & ~b & ~p) & full) !== 0) continue;
        }
      }
      let ok = true;
      for (let c = 0; c < n; c++) {
        const o = ones[c] + ((p >> c) & 1);
        if (o > half || r + 1 - o > half) { ok = false; break; }
      }
      if (!ok) continue;
      for (let c = 0; c < n; c++) ones[c] += (p >> c) & 1;
      rows[r] = p;
      dfs(r + 1);
      for (let c = 0; c < n; c++) ones[c] -= (p >> c) & 1;
      if (sols.length >= limit) return;
    }
  }
  dfs(0);
  return sols.map((rs) => {
    const g = new Array(n * n);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) g[r * n + c] = (rs[r] >> c) & 1;
    return g;
  });
}

// params: { size: 4|6|8, difficulty: 1..3 }
export function generate(params, rng) {
  const n = params.size;
  const diff = params.difficulty || 2;
  const sol = solveTango({ n, givens: new Array(n * n).fill(-1), edges: [] }, 1, rng)[0];
  // tous les indices possibles
  const allEdges = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const i = r * n + c;
    if (c + 1 < n) allEdges.push({ a: i, b: i + 1, t: sol[i] === sol[i + 1] ? '=' : 'x' });
    if (r + 1 < n) allEdges.push({ a: i, b: i + n, t: sol[i] === sol[i + n] ? '=' : 'x' });
  }
  const givens = sol.slice();
  const edgeOn = allEdges.map(() => rng.chance(0.35));
  const clues = [];
  for (let i = 0; i < n * n; i++) clues.push({ kind: 'g', i });
  allEdges.forEach((e, j) => { if (edgeOn[j]) clues.push({ kind: 'e', j }); });
  rng.shuffle(clues);
  const build = () => ({ n, givens, edges: allEdges.filter((_, j) => edgeOn[j]) });
  const removed = [];
  for (const cl of clues) {
    if (cl.kind === 'g') { const v = givens[cl.i]; givens[cl.i] = -1; if (solveTango(build(), 2).length !== 1) givens[cl.i] = v; else removed.push(cl); }
    else { edgeOn[cl.j] = false; if (solveTango(build(), 2).length !== 1) edgeOn[cl.j] = true; else removed.push(cl); }
  }
  // Facile/moyen : on remet quelques indices
  const addBack = diff === 1 ? Math.round(n * 1.3) : diff === 2 ? Math.round(n * 0.5) : 0;
  rng.shuffle(removed);
  for (let k = 0; k < addBack && k < removed.length; k++) {
    const cl = removed[k];
    if (cl.kind === 'g') givens[cl.i] = sol[cl.i]; else edgeOn[cl.j] = true;
  }
  const p = build();
  return { n, givens: p.givens, edges: p.edges, solution: sol };
}
