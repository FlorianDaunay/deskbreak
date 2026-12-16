import { makeBoard, cellAt, history, el, vibrate } from './common.js';

const wk = (a, b) => (a < b ? a * 1000 + b : b * 1000 + a);

export function mount(root, puz, ctx) {
  const n = puz.n, N = n * n;
  const { board, cells } = makeBoard(root, n, 'z');
  const nums = puz.numbers;
  const K = Math.max(...nums);
  const walls = new Set(puz.walls.map(([a, b]) => wk(a, b)));
  let path = [];
  let done = false;
  const hist = history(() => path.slice(), (p) => { path = p; render(); });

  const numNodes = [];
  nums.forEach((v, i) => {
    if (!v) return;
    const d = el('div', 'num', String(v));
    cells[i].append(d);
    numNodes[i] = d;
  });
  for (const [a0, b0] of puz.walls) {
    const a = Math.min(a0, b0), b = Math.max(a0, b0);
    const r = (a / n) | 0, c = a % n;
    const w = el('div', 'wall');
    const t = `max(4px, ${1.4 / n}cqw)`;
    if (b === a + 1) Object.assign(w.style, { left: `calc(${((c + 1) / n) * 100}% - ${t} / 2)`, top: `${(r / n) * 100}%`, width: t, height: `${100 / n}%` });
    else Object.assign(w.style, { top: `calc(${((r + 1) / n) * 100}% - ${t} / 2)`, left: `${(c / n) * 100}%`, height: t, width: `${100 / n}%` });
    board.append(w);
  }
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('class', 'path');
  svg.setAttribute('viewBox', `0 0 ${n} ${n}`);
  const line = document.createElementNS(svgNS, 'polyline');
  line.setAttribute('stroke-width', '0.36');
  svg.append(line);
  board.append(svg);

  function isWin() {
    if (path.length !== N || nums[path[N - 1]] !== K) return false;
    let next = 1;
    for (const c of path) if (nums[c]) { if (nums[c] !== next) return false; next++; }
    return true;
  }

  function render() {
    const on = new Set(path);
    line.setAttribute('points', path.map((i) => `${(i % n) + 0.5},${((i / n) | 0) + 0.5}`).join(' '));
    // un seul point -> petit trait pour qu'il soit visible
    if (path.length === 1) line.setAttribute('points', `${(path[0] % n) + 0.5},${((path[0] / n) | 0) + 0.5} ${(path[0] % n) + 0.501},${((path[0] / n) | 0) + 0.5}`);
    for (let i = 0; i < N; i++) {
      cells[i].classList.toggle('on', on.has(i));
      if (numNodes[i]) numNodes[i].classList.toggle('hit', on.has(i));
    }
    if (!done && isWin()) { done = true; ctx.win(); }
  }

  const adjacent = (a, b) => {
    const ra = (a / n) | 0, ca = a % n, rb = (b / n) | 0, cb = b % n;
    return Math.abs(ra - rb) + Math.abs(ca - cb) === 1;
  };

  function tryMove(x) {
    const head = path[path.length - 1];
    if (path.length >= 2 && x === path[path.length - 2]) { path.pop(); return true; }
    const idx = path.indexOf(x);
    if (idx >= 0) { path.length = idx + 1; return true; }
    if (!adjacent(head, x) || walls.has(wk(head, x))) return false;
    path.push(x);
    if (nums[x]) vibrate(10);
    return true;
  }

  function stepToward(t) {
    for (let guard = 0; guard < 2 * n && path.length; guard++) {
      const head = path[path.length - 1];
      if (head === t) return;
      const hr = (head / n) | 0, hc = head % n, tr = (t / n) | 0, tc = t % n;
      const dr = tr - hr, dc = tc - hc;
      let next;
      if (Math.abs(dc) >= Math.abs(dr)) next = head + Math.sign(dc);
      else next = head + Math.sign(dr) * n;
      if (!tryMove(next)) {
        // essai sur l'autre axe
        const alt = Math.abs(dc) >= Math.abs(dr) ? (dr ? head + Math.sign(dr) * n : -1) : (dc ? head + Math.sign(dc) : -1);
        if (alt < 0 || !tryMove(alt)) return;
      }
    }
  }

  let drag = null;
  board.addEventListener('pointerdown', (e) => {
    if (done) return;
    const i = cellAt(board, n, e);
    if (i < 0) return;
    const snap = path.slice();
    const idx = path.indexOf(i);
    if (idx >= 0) path.length = idx + 1;
    else if (nums[i] === 1) path = [i];
    else if (path.length && adjacent(path[path.length - 1], i)) tryMove(i);
    else return;
    board.setPointerCapture(e.pointerId);
    drag = { snap };
    render();
  });
  board.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const t = cellAt(board, n, e, true);
    stepToward(t);
    render();
  });
  const end = () => {
    if (!drag) return;
    if (drag.snap.join() !== path.join()) hist.push(drag.snap);
    drag = null;
  };
  board.addEventListener('pointerup', end);
  board.addEventListener('pointercancel', end);
  render();

  return {
    undo: () => !done && hist.undo(),
    reset() { if (done || !path.length) return; hist.push(); path = []; render(); },
    hint() {
      if (done) return null;
      const sol = puz.solution;
      let k = 0;
      while (k < path.length && path[k] === sol[k]) k++;
      const wasWrong = k < path.length;
      hist.push();
      let len = Math.max(k, 1);
      let added = 0;
      while (len < N && added < 4) { len++; added++; if (nums[sol[len - 1]]) break; }
      path = sol.slice(0, len);
      render();
      return wasWrong ? 'Fil corrigé et prolongé.' : 'Fil prolongé.';
    },
    destroy() {},
  };
}
