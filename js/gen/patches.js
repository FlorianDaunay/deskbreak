// Parcelles : découper la grille en rectangles. Chaque rectangle contient exactement un indice,
// sa surface = le nombre, et sa forme respecte l'icône (carré, large, haut, libre).

export function shapeOf(w, h) { return w === h ? 'square' : w > h ? 'wide' : 'tall'; }
export function shapeOk(shape, w, h) { return shape === 'any' || shape === shapeOf(w, h); }

function candidates(n, clue, clueAt) {
  const out = [];
  const cr = (clue.cell / n) | 0, cc = clue.cell % n;
  for (let h = 1; h <= n; h++) {
    if (clue.area % h) continue;
    const w = clue.area / h;
    if (w > n || !shapeOk(clue.shape, w, h)) continue;
    for (let r0 = Math.max(0, cr - h + 1); r0 <= Math.min(cr, n - h); r0++) {
      for (let c0 = Math.max(0, cc - w + 1); c0 <= Math.min(cc, n - w); c0++) {
        const cells = [];
        let ok = true;
        for (let r = r0; r < r0 + h && ok; r++) for (let c = c0; c < c0 + w; c++) {
          const i = r * n + c;
          if (i !== clue.cell && clueAt[i] >= 0) { ok = false; break; }
          cells.push(i);
        }
        if (ok) out.push({ r: r0, c: c0, w, h, cells });
      }
    }
  }
  return out;
}

// puzzle: { n, clues:[{cell,area,shape}] } -> solutions: tableaux de rectangles (index = indice)
export function solvePatches(puz, limit = 2) {
  const { n, clues } = puz;
  const clueAt = new Int16Array(n * n).fill(-1);
  clues.forEach((cl, k) => (clueAt[cl.cell] = k));
  const cands = clues.map((cl) => candidates(n, cl, clueAt));
  const occ = new Uint8Array(n * n);
  const chosen = new Array(clues.length).fill(null);
  const sols = [];
  const free = (rect) => rect.cells.every((i) => !occ[i]);
  function dfs(left) {
    if (left === 0) { sols.push(chosen.slice()); return; }
    let best = -1, bestList = null;
    for (let k = 0; k < clues.length; k++) {
      if (chosen[k]) continue;
      const list = cands[k].filter(free);
      if (list.length === 0) return;
      if (!bestList || list.length < bestList.length) { best = k; bestList = list; if (list.length === 1) break; }
    }
    for (const rect of bestList) {
      for (const i of rect.cells) occ[i] = 1;
      chosen[best] = rect;
      dfs(left - 1);
      chosen[best] = null;
      for (const i of rect.cells) occ[i] = 0;
      if (sols.length >= limit) return;
    }
  }
  dfs(clues.length);
  return sols;
}

function partition(n, rng) {
  const occ = new Int16Array(n * n).fill(-1);
  const rects = [];
  const maxA = Math.ceil(n * 1.45);
  for (let i = 0; i < n * n; i++) {
    if (occ[i] >= 0) continue;
    const r = (i / n) | 0, c = i % n;
    const opts = [];
    let maxW = 0;
    while (c + maxW < n && occ[r * n + c + maxW] < 0) maxW++;
    for (let h = 1; r + h <= n; h++) {
      // largeur max libre sur la ligne r+h-1
      let wLim = 0;
      while (wLim < maxW && occ[(r + h - 1) * n + c + wLim] < 0) wLim++;
      maxW = wLim;
      if (!maxW) break;
      for (let w = 1; w <= maxW; w++) {
        const a = w * h;
        if (a > maxA) break;
        let wt = a === 1 ? 0.04 : a === 2 ? 0.5 : 1;
        if (Math.max(w, h) > 5) wt *= 0.3;
        opts.push({ w, h, wt });
      }
    }
    let total = 0;
    for (const o of opts) total += o.wt;
    let t = rng.next() * total, pick = opts[opts.length - 1];
    for (const o of opts) { t -= o.wt; if (t <= 0) { pick = o; break; } }
    const k = rects.length;
    rects.push({ r, c, w: pick.w, h: pick.h });
    for (let a = 0; a < pick.h; a++) for (let b = 0; b < pick.w; b++) occ[(r + a) * n + c + b] = k;
  }
  return rects;
}

// params: { size: 4..10, difficulty: 1..3 }
export function generate(params, rng) {
  const n = params.size;
  const diff = params.difficulty || 2;
  for (let attempt = 0; attempt < 500; attempt++) {
    const rects = partition(n, rng);
    if (rects.filter((r) => r.w * r.h === 1).length > Math.max(1, n / 4)) continue;
    for (let tryPos = 0; tryPos < 6; tryPos++) {
      const clues = rects.map((rc) => ({
        cell: (rc.r + rng.int(rc.h)) * n + rc.c + rng.int(rc.w),
        area: rc.w * rc.h,
        shape: shapeOf(rc.w, rc.h),
      }));
      if (solvePatches({ n, clues }, 2).length !== 1) continue;
      // difficulté : on masque des formes ("libre") tant que la solution reste unique
      const ratio = diff === 1 ? 0.2 : diff === 2 ? 0.55 : 1;
      const maxAny = Math.round(clues.length * ratio);
      let anyCount = 0;
      for (const k of rng.shuffle([...clues.keys()])) {
        if (anyCount >= maxAny) break;
        const prev = clues[k].shape;
        clues[k].shape = 'any';
        if (solvePatches({ n, clues }, 2).length !== 1) clues[k].shape = prev; else anyCount++;
      }
      return { n, clues, solution: rects.map((rc) => ({ r: rc.r, c: rc.c, w: rc.w, h: rc.h })) };
    }
  }
  return null;
}
