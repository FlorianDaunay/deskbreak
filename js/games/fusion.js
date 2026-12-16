import { makeBoard, cellAt, history, el, vibrate } from './common.js';
import { neighbors, legalMoves, solveFusion } from '../gen/fusion.js';

const RAMP = ['#fff1c9', '#ffe08a', '#ffc266', '#ff9f59', '#ff7a59', '#ff5b6e', '#f06bb0', '#c58cff', '#8fa8ff', '#6fd3e0', '#7fe0a8', '#d8f27a'];

export function mount(root, puz, ctx) {
  const n = puz.n, N = n * n;
  const { board, cells } = makeBoard(root, n, 'f');
  const base = Math.min(...puz.cells.filter(Boolean));
  let state = puz.cells.slice();
  let done = false;
  let sel = -1;
  let lastMerge = -1;
  const hist = history(() => state.slice(), (s) => { state = s; sel = -1; render(); });
  const stuck = el('div', 'stuck hidden', 'Impasse ! Plus aucune fusion possible — annule un coup.');
  root.append(stuck);

  const colorOf = (v) => RAMP[Math.min(RAMP.length - 1, Math.max(0, Math.round(Math.log2(v / base))))];

  function render() {
    for (let i = 0; i < N; i++) {
      const v = state[i];
      let t = cells[i].querySelector('.tile');
      if (!v) { if (t) t.remove(); continue; }
      if (!t) { t = el('div', 'tile'); cells[i].append(t); }
      t.textContent = v;
      t.style.background = colorOf(v);
      t.style.fontSize = v >= 100 ? `calc(30cqw / var(--n))` : '';
      t.classList.toggle('sel', i === sel);
      t.style.transform = '';
      t.classList.remove('drag');
      if (i === lastMerge) { t.classList.remove('merge'); void t.offsetWidth; t.classList.add('merge'); }
    }
    lastMerge = -1;
    const tiles = state.filter(Boolean).length;
    stuck.classList.toggle('hidden', done || tiles <= 1 || legalMoves(n, state).length > 0);
    if (!done && tiles === 1) { done = true; ctx.win(); }
  }

  function merge(from, to) {
    if (!state[from] || state[from] !== state[to] || !neighbors(n, from).includes(to)) return false;
    hist.push();
    board.querySelectorAll('.tile.hint').forEach((t) => t.classList.remove('hint'));
    state[to] += state[from];
    state[from] = 0;
    sel = -1;
    lastMerge = to;
    vibrate(12);
    render();
    return true;
  }

  let drag = null;
  board.addEventListener('pointerdown', (e) => {
    if (done) return;
    const i = cellAt(board, n, e);
    if (i < 0) return;
    if (sel >= 0 && sel !== i && state[i]) {
      if (merge(sel, i)) return;
    }
    if (!state[i]) { sel = -1; render(); return; }
    board.setPointerCapture(e.pointerId);
    drag = { i, x: e.clientX, y: e.clientY, moved: false, tile: cells[i].querySelector('.tile') };
  });
  board.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true;
    const size = board.clientWidth / n;
    // on contraint le déplacement à un axe et une case
    const ax = Math.abs(dx) > Math.abs(dy);
    const lim = size * 1.05;
    const tx = ax ? Math.max(-lim, Math.min(lim, dx)) : 0;
    const ty = ax ? 0 : Math.max(-lim, Math.min(lim, dy));
    drag.tile.classList.add('drag');
    drag.tile.style.transform = `translate(${tx}px, ${ty}px) scale(1.06)`;
    const t = target(drag, dx, dy);
    cells.forEach((c, k) => c.classList.toggle('target', k === t && state[k] === state[drag.i]));
  });
  function target(d, dx, dy) {
    const size = board.clientWidth / n;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < size * 0.35) return -1;
    const r = (d.i / n) | 0, c = d.i % n;
    if (Math.abs(dx) > Math.abs(dy)) { const cc = c + Math.sign(dx); return cc >= 0 && cc < n ? r * n + cc : -1; }
    const rr = r + Math.sign(dy);
    return rr >= 0 && rr < n ? rr * n + c : -1;
  }
  const end = (e) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    cells.forEach((c) => c.classList.remove('target'));
    if (!d.moved) { sel = sel === d.i ? -1 : d.i; render(); return; }
    const t = target(d, e.clientX - d.x, e.clientY - d.y);
    if (t < 0 || !merge(d.i, t)) render();
  };
  board.addEventListener('pointerup', end);
  board.addEventListener('pointercancel', () => { drag = null; render(); });
  render();

  return {
    undo: () => !done && hist.undo(),
    reset() { if (done) return; hist.push(); state = puz.cells.slice(); sel = -1; render(); },
    hint() {
      if (done) return null;
      const moves = solveFusion(n, state, 150000);
      if (!moves) return 'Impasse : annule quelques coups pour t’en sortir.';
      const [a, b] = moves[0];
      board.querySelectorAll('.tile.hint').forEach((t) => t.classList.remove('hint'));
      for (const i of [a, b]) {
        const t = cells[i].querySelector('.tile');
        t.classList.remove('hint'); void t.offsetWidth; t.classList.add('hint');
      }
      sel = a;
      render();
      return 'Fusionne ces deux tuiles.';
    },
    destroy() {},
  };
}
