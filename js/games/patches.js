import { makeBoard, cellAt, history, flash, el, vibrate, PASTELS } from './common.js';
import { shapeOk } from '../gen/patches.js';

const SHAPES = {
  square: '<rect x="10" y="10" width="80" height="80" rx="16"/>',
  wide: '<rect x="0" y="22" width="100" height="56" rx="14"/>',
  tall: '<rect x="22" y="0" width="56" height="100" rx="14"/>',
  any: '<rect x="10" y="10" width="80" height="80" rx="40" stroke-dasharray="12 9"/>',
};

export function mount(root, puz, ctx) {
  const n = puz.n, N = n * n;
  const { board, cells } = makeBoard(root, n, 'p');
  const clueAt = new Array(N).fill(-1);
  puz.clues.forEach((cl, k) => {
    clueAt[cl.cell] = k;
    const d = el('div', 'clue', `<svg viewBox="0 0 100 100"><g fill="${PASTELS[k % PASTELS.length]}" stroke="#16150f" stroke-width="7">${SHAPES[cl.shape]}</g></svg><b>${cl.area}</b>`);
    cells[cl.cell].append(d);
  });

  let patches = [];
  let fresh = null; // dernière parcelle posée (seule animée)
  let done = false;
  const hist = history(() => patches.map((p) => ({ ...p })), (s) => { patches = s; render(); });
  const layer = el('div');
  board.append(layer);
  const preview = el('div', 'patch preview hidden');
  board.append(preview);

  const place = (node, p) => {
    Object.assign(node.style, {
      left: `calc(${(p.c / n) * 100}% + 3px)`, top: `calc(${(p.r / n) * 100}% + 3px)`,
      width: `calc(${(p.w / n) * 100}% - 6px)`, height: `calc(${(p.h / n) * 100}% - 6px)`,
    });
  };
  const cellsOf = (p) => {
    const out = [];
    for (let r = p.r; r < p.r + p.h; r++) for (let c = p.c; c < p.c + p.w; c++) out.push(r * n + c);
    return out;
  };
  function evaluate(p) {
    const ks = cellsOf(p).map((i) => clueAt[i]).filter((k) => k >= 0);
    if (ks.length !== 1) return -1;
    const cl = puz.clues[ks[0]];
    return cl.area === p.w * p.h && shapeOk(cl.shape, p.w, p.h) ? ks[0] : -1;
  }

  function render() {
    layer.replaceChildren();
    let covered = 0, allOk = true;
    for (const p of patches) {
      const k = evaluate(p);
      const d = el('div', 'patch' + (k < 0 ? ' bad' : '') + (p === fresh ? ' new' : ''));
      if (k >= 0) d.style.background = PASTELS[k % PASTELS.length];
      else allOk = false;
      place(d, p);
      layer.append(d);
      covered += p.w * p.h;
    }
    if (!done && allOk && covered === N) { done = true; ctx.win(); }
  }

  const overlaps = (a, b) => a.c < b.c + b.w && b.c < a.c + a.w && a.r < b.r + b.h && b.r < a.r + a.h;
  function add(p) {
    hist.push();
    patches = patches.filter((q) => !overlaps(p, q));
    patches.push(p);
    fresh = p;
    if (evaluate(p) >= 0) vibrate(10);
    render();
  }
  const rectOf = (a, b) => {
    const ra = (a / n) | 0, ca = a % n, rb = (b / n) | 0, cb = b % n;
    return { r: Math.min(ra, rb), c: Math.min(ca, cb), w: Math.abs(ca - cb) + 1, h: Math.abs(ra - rb) + 1 };
  };

  let drag = null;
  board.addEventListener('pointerdown', (e) => {
    if (done) return;
    const i = cellAt(board, n, e);
    if (i < 0) return;
    board.setPointerCapture(e.pointerId);
    drag = { a: i, b: i };
  });
  board.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const b = cellAt(board, n, e, true);
    if (b === drag.b) return;
    drag.b = b;
    const p = rectOf(drag.a, drag.b);
    place(preview, p);
    preview.classList.remove('hidden');
  });
  const end = () => {
    if (!drag) return;
    preview.classList.add('hidden');
    const { a, b } = drag;
    drag = null;
    if (a === b) {
      const r = (a / n) | 0, c = a % n;
      const hit = patches.findIndex((p) => r >= p.r && r < p.r + p.h && c >= p.c && c < p.c + p.w);
      if (hit >= 0) { hist.push(); patches.splice(hit, 1); fresh = null; render(); return; }
    }
    add(rectOf(a, b));
  };
  board.addEventListener('pointerup', end);
  board.addEventListener('pointercancel', () => { drag = null; preview.classList.add('hidden'); });
  render();

  return {
    undo: () => !done && hist.undo(),
    reset() { if (done || !patches.length) return; hist.push(); patches = []; render(); },
    hint() {
      if (done) return null;
      const same = (a, b) => a.r === b.r && a.c === b.c && a.w === b.w && a.h === b.h;
      const missing = puz.solution.filter((s) => !patches.some((p) => same(p, s)));
      if (!missing.length) return null;
      // priorité aux zones où le joueur s'est trompé
      const wrong = patches.filter((p) => !puz.solution.some((s) => same(p, s)));
      const pick = missing.find((s) => wrong.some((w) => overlaps(w, s))) || missing[0];
      add({ ...pick });
      const k = puz.solution.indexOf(pick);
      flash(cells[puz.clues[k].cell]);
      return 'Une parcelle placée.';
    },
    destroy() {},
  };
}
