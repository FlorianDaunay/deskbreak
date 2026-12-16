// Couronnes : une couronne par ligne, colonne et région, sans contact (même en diagonale).
// Génération : placement aléatoire -> croissance des régions -> réparation jusqu'à unicité.

function buildUnits(n, regions) {
  const units = [];
  for (let r = 0; r < n; r++) units.push(Array.from({ length: n }, (_, c) => r * n + c));
  for (let c = 0; c < n; c++) units.push(Array.from({ length: n }, (_, r) => r * n + c));
  for (let k = 0; k < n; k++) units.push([]);
  for (let i = 0; i < n * n; i++) units[2 * n + regions[i]].push(i);
  const cellUnits = [];
  for (let i = 0; i < n * n; i++) {
    const r = (i / n) | 0, c = i % n;
    cellUnits.push([r, n + c, 2 * n + regions[i]]);
  }
  const around = [];
  for (let i = 0; i < n * n; i++) {
    const r = (i / n) | 0, c = i % n, list = [];
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const rr = r + dr, cc = c + dc;
      if (rr >= 0 && rr < n && cc >= 0 && cc < n) list.push(rr * n + cc);
    }
    around.push(list);
  }
  return { units, cellUnits, around };
}

function place(cand, done, cell, S) {
  for (const u of S.cellUnits[cell]) { done[u] = 1; for (const x of S.units[u]) cand[x] = 0; }
  for (const x of S.around[cell]) cand[x] = 0;
}

// Renvoie jusqu'à `limit` solutions (tableaux de cellules).
export function solveQueens(n, regions, limit = 2) {
  const S = buildUnits(n, regions);
  const sols = [];
  const queens = [];
  function dfs(cand, done) {
    if (queens.length === n) { sols.push(queens.slice()); return; }
    let best = -1, bestCount = 1e9;
    for (let u = 0; u < 3 * n; u++) {
      if (done[u]) continue;
      let cnt = 0;
      for (const x of S.units[u]) cnt += cand[x];
      if (cnt === 0) return;
      if (cnt < bestCount) { bestCount = cnt; best = u; if (cnt === 1) break; }
    }
    for (const cell of S.units[best]) {
      if (!cand[cell]) continue;
      const c2 = cand.slice(), d2 = done.slice();
      place(c2, d2, cell, S);
      queens.push(cell);
      dfs(c2, d2);
      queens.pop();
      if (sols.length >= limit) return;
      cand[cell] = 0;
    }
  }
  dfs(new Uint8Array(n * n).fill(1), new Uint8Array(3 * n));
  return sols;
}

// Note de difficulté par déductions "humaines" : 1 simple … 4 très dur.
export function gradeQueens(n, regions) {
  const S = buildUnits(n, regions);
  const cand = new Uint8Array(n * n).fill(1);
  const done = new Uint8Array(3 * n);
  let placed = 0, level = 1;
  const unitCands = (u) => S.units[u].filter((x) => cand[x]);
  while (placed < n) {
    let progress = false;
    // T1 : unité avec un seul candidat
    for (let u = 0; u < 3 * n && !progress; u++) {
      if (done[u]) continue;
      const cs = unitCands(u);
      if (cs.length === 0) return 5;
      if (cs.length === 1) { place(cand, done, cs[0], S); placed++; progress = true; }
    }
    if (progress) continue;
    // T2 : confinement (tous les candidats d'une unité dans une autre unité)
    for (let u = 0; u < 3 * n && !progress; u++) {
      if (done[u]) continue;
      const cs = unitCands(u);
      const common = S.cellUnits[cs[0]].filter((v) => v !== u && !done[v] && cs.every((x) => S.cellUnits[x].includes(v)));
      for (const v of common) {
        for (const x of S.units[v]) if (cand[x] && !cs.includes(x)) { cand[x] = 0; progress = true; }
      }
      // T2b : cellule qui voit toutes les cases d'une unité (adjacence)
    }
    if (progress) { level = Math.max(level, 2); continue; }
    // T3 : anticipation — poser ici viderait une unité
    for (let i = 0; i < n * n && !progress; i++) {
      if (!cand[i]) continue;
      const c2 = cand.slice(), d2 = done.slice();
      place(c2, d2, i, S);
      for (let u = 0; u < 3 * n; u++) {
        if (d2[u]) continue;
        if (!S.units[u].some((x) => c2[x])) { cand[i] = 0; progress = true; break; }
      }
    }
    if (progress) { level = Math.max(level, 3); continue; }
    return 4;
  }
  return level;
}

function placeQueens(n, rng) {
  const cols = new Array(n).fill(-1);
  const used = new Uint8Array(n);
  function bt(r) {
    if (r === n) return true;
    const order = rng.shuffle([...Array(n).keys()]);
    for (const c of order) {
      if (used[c]) continue;
      if (r > 0 && Math.abs(cols[r - 1] - c) <= 1) continue;
      used[c] = 1; cols[r] = c;
      if (bt(r + 1)) return true;
      used[c] = 0;
    }
    return false;
  }
  bt(0);
  return cols;
}

const ORTHO = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function growRegions(n, cols, rng) {
  const regions = new Int8Array(n * n).fill(-1);
  const frontier = [];
  const sizes = new Array(n).fill(1);
  const push = (cell, k) => {
    const r = (cell / n) | 0, c = cell % n;
    for (const [dr, dc] of ORTHO) {
      const rr = r + dr, cc = c + dc;
      if (rr >= 0 && rr < n && cc >= 0 && cc < n && regions[rr * n + cc] < 0) frontier.push([rr * n + cc, k]);
    }
  };
  // Poids aléatoire par région -> tailles variées (petites régions = indices forts)
  const weight = Array.from({ length: n }, () => 0.25 + rng.next() * 1.5);
  for (let r = 0; r < n; r++) { regions[r * n + cols[r]] = r; push(r * n + cols[r], r); }
  let left = n * n - n;
  while (left > 0) {
    // tirage pondéré parmi la frontière
    let total = 0;
    for (const [, k] of frontier) total += weight[k];
    let t = rng.next() * total, idx = 0;
    for (; idx < frontier.length - 1; idx++) { t -= weight[frontier[idx][1]]; if (t <= 0) break; }
    const [cell, k] = frontier[idx];
    frontier[idx] = frontier[frontier.length - 1]; frontier.pop();
    if (regions[cell] >= 0) continue;
    regions[cell] = k; sizes[k]++; left--;
    push(cell, k);
  }
  return regions;
}

function regionConnectedWithout(n, regions, k, skip) {
  let start = -1, count = 0;
  for (let i = 0; i < n * n; i++) if (regions[i] === k && i !== skip) { count++; if (start < 0) start = i; }
  if (count === 0) return false;
  const seen = new Uint8Array(n * n);
  const stack = [start]; seen[start] = 1; let reached = 0;
  while (stack.length) {
    const i = stack.pop(); reached++;
    const r = (i / n) | 0, c = i % n;
    for (const [dr, dc] of ORTHO) {
      const rr = r + dr, cc = c + dc;
      if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
      const j = rr * n + cc;
      if (j !== skip && !seen[j] && regions[j] === k) { seen[j] = 1; stack.push(j); }
    }
  }
  return reached === count;
}

function makeUnique(n, regions, cols, rng) {
  const isSol = new Uint8Array(n * n);
  for (let r = 0; r < n; r++) isSol[r * n + cols[r]] = 1;
  for (let iter = 0; iter < 600; iter++) {
    const sols = solveQueens(n, regions, 2);
    if (sols.length === 1) return true;
    const other = sols.find((s) => s.some((cell) => !isSol[cell]));
    const cands = rng.shuffle(other.filter((cell) => !isSol[cell]));
    let moved = false;
    for (const x of cands) {
      const r = (x / n) | 0, c = x % n;
      const nbr = new Set();
      for (const [dr, dc] of ORTHO) {
        const rr = r + dr, cc = c + dc;
        if (rr >= 0 && rr < n && cc >= 0 && cc < n && regions[rr * n + cc] !== regions[x]) nbr.add(regions[rr * n + cc]);
      }
      if (!nbr.size) continue;
      if (!regionConnectedWithout(n, regions, regions[x], x)) continue;
      regions[x] = rng.pick([...nbr]);
      moved = true; break;
    }
    if (!moved) return false;
  }
  return false;
}

// params: { size: 5..11, difficulty: 1..3 }
export function generate(params, rng) {
  const n = params.size;
  const want = params.difficulty || 2;
  let best = null, bestDist = 99;
  for (let attempt = 0; attempt < 40 || (!best && attempt < 500); attempt++) {
    const cols = placeQueens(n, rng);
    const regions = growRegions(n, cols, rng);
    if (!makeUnique(n, regions, cols, rng)) continue;
    const g = gradeQueens(n, regions);
    const d = g <= 1 ? 1 : g === 2 ? 1 : g === 3 ? 2 : 3;
    const dist = Math.abs(d - want);
    if (dist < bestDist) {
      bestDist = dist;
      best = { n, regions: Array.from(regions), solution: cols.map((c, r) => r * n + c), grade: g };
      if (dist === 0) break;
    }
  }
  return best;
}
