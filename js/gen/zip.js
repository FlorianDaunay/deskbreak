// Fil : un seul chemin qui passe par toutes les cases, relie les numéros dans l'ordre
// et se termine sur le dernier. Murs optionnels.

const ORTHO = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export function wallKey(a, b) { return a < b ? a * 1000 + b : b * 1000 + a; }

export function buildAdj(n, walls) {
  const wset = new Set(walls.map(([a, b]) => wallKey(a, b)));
  const adj = [];
  for (let i = 0; i < n * n; i++) {
    const r = (i / n) | 0, c = i % n, l = [];
    for (const [dr, dc] of ORTHO) {
      const rr = r + dr, cc = c + dc;
      if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
      const j = rr * n + cc;
      if (!wset.has(wallKey(i, j))) l.push(j);
    }
    adj.push(l);
  }
  return adj;
}

function randomPath(n, rng) {
  const N = n * n;
  let path = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) path.push(r * n + (r % 2 ? n - 1 - c : c));
  if (rng.chance(0.5)) path = path.map((i) => (i % n) * n + ((i / n) | 0));
  const adj = buildAdj(n, []);
  const pos = new Int32Array(N);
  const reindex = (from, to) => { for (let k = from; k <= to; k++) pos[path[k]] = k; };
  reindex(0, N - 1);
  const iters = N * 40;
  for (let it = 0; it < iters; it++) {
    if (rng.chance(0.5)) { path.reverse(); reindex(0, N - 1); }
    const end = path[N - 1];
    const nb = rng.pick(adj[end]);
    const i = pos[nb];
    if (i === N - 2) continue;
    // inverse path[i+1 .. N-1]
    let a = i + 1, b = N - 1;
    while (a < b) { const t = path[a]; path[a] = path[b]; path[b] = t; a++; b--; }
    reindex(i + 1, N - 1);
  }
  return path;
}

// puzzle: { n, numbers:[0|k], walls:[[a,b]] }
// retour: { sols, aborted }
export function solveZip(puz, limit = 2, budget = Infinity) {
  const { n, numbers, walls } = puz;
  const N = n * n;
  const adj = buildAdj(n, walls);
  let start = -1, end = -1, K = 0;
  for (let i = 0; i < N; i++) {
    if (numbers[i] === 1) start = i;
    if (numbers[i] > K) { K = numbers[i]; end = i; }
  }
  const vis = new Uint8Array(N);
  const path = [start];
  vis[start] = 1;
  const sols = [];
  let nodes = 0, aborted = false;
  const seen = new Int32Array(N);
  let stamp = 0;
  const stack = new Int32Array(N);

  function connected(cur, count) {
    // toutes les cases non visitées doivent être atteignables depuis cur
    stamp++;
    let sp = 0, reached = 0;
    stack[sp++] = cur; seen[cur] = stamp;
    while (sp) {
      const x = stack[--sp];
      for (const y of adj[x]) {
        if (vis[y] || seen[y] === stamp) continue;
        seen[y] = stamp; reached++; stack[sp++] = y;
      }
    }
    return reached === N - count;
  }
  function avail(u, cur) {
    let k = 0;
    for (const y of adj[u]) if (!vis[y] || y === cur) k++;
    return k;
  }
  function dfs(cur, prev, nextNum, count) {
    if (count === N) { if (cur === end) sols.push(path.slice()); return; }
    if (++nodes > budget) { aborted = true; return; }
    if (cur === end) return;
    // degrés : les voisins de l'ancienne tête ont perdu un accès
    if (prev >= 0) {
      for (const u of adj[prev]) {
        if (vis[u]) continue;
        const a = avail(u, cur);
        if (u === end ? a < 1 : a < 2) return;
      }
    }
    if (!connected(cur, count)) return;
    for (const nb of adj[cur]) {
      if (vis[nb]) continue;
      const num = numbers[nb];
      if (num && num !== nextNum) continue;
      if (nb === end && count + 1 < N) continue;
      vis[nb] = 1; path.push(nb);
      dfs(nb, cur, num ? nextNum + 1 : nextNum, count + 1);
      path.pop(); vis[nb] = 0;
      if (sols.length >= limit || aborted) return;
    }
  }
  dfs(start, -1, 2, 1);
  return { sols, aborted };
}

// params: { size: 4..9, difficulty: 1..3, walls: bool }
export function generate(params, rng) {
  const n = params.size;
  const N = n * n;
  const diff = params.difficulty || 2;
  const path = randomPath(n, rng);
  const pos = new Int32Array(N);
  path.forEach((c, k) => (pos[c] = k));
  const walls = [];
  if (params.walls) {
    const cands = [];
    for (let i = 0; i < N; i++) {
      const r = (i / n) | 0, c = i % n;
      if (c + 1 < n && Math.abs(pos[i] - pos[i + 1]) !== 1) cands.push([i, i + 1]);
      if (r + 1 < n && Math.abs(pos[i] - pos[i + n]) !== 1) cands.push([i, i + n]);
    }
    rng.shuffle(cands);
    const count = Math.round(n * (0.8 + rng.next() * 0.6));
    walls.push(...cands.slice(0, count));
  }
  // points de passage = indices dans le chemin
  const keep = new Uint8Array(N).fill(1);
  const target = diff === 1 ? Math.round(N * 0.26) : diff === 2 ? Math.round(N * 0.17) : 2;
  const budget = n <= 6 ? 20000 : n <= 7 ? 8000 : 4000;
  const numbersOf = () => {
    const nums = new Array(N).fill(0);
    let k = 0;
    for (let idx = 0; idx < N; idx++) if (keep[idx]) nums[path[idx]] = ++k;
    return nums;
  };
  let count = N;
  const order = rng.shuffle([...Array(N - 2).keys()].map((x) => x + 1));
  for (const idx of order) {
    if (count <= target) break;
    keep[idx] = 0;
    const res = solveZip({ n, numbers: numbersOf(), walls }, 2, budget);
    if (res.aborted || res.sols.length !== 1) keep[idx] = 1; else count--;
  }
  return { n, numbers: numbersOf(), walls, solution: path };
}
