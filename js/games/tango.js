import { makeBoard, cellAt, history, flash, el } from './common.js';
import { sunPiece, moonPiece } from '../ui/icons.js';

export function mount(root, puz, ctx) {
  const n = puz.n, N = n * n, half = n / 2;
  const { board, cells } = makeBoard(root, n, 't');
  let state = puz.givens.slice();
  const given = puz.givens.map((g) => g >= 0);
  let done = false;
  const hist = history(() => state.slice(), (s) => { state = s; render(); });

  cells.forEach((c, i) => c.classList.toggle('given', given[i]));
  const signs = puz.edges.map((e) => {
    const a = Math.min(e.a, e.b), b = Math.max(e.a, e.b);
    const r = (a / n) | 0, c = a % n;
    const s = el('div', 'sign', e.t === '=' ? '=' : '×');
    if (b === a + 1) { s.style.left = `${((c + 1) / n) * 100}%`; s.style.top = `${((r + 0.5) / n) * 100}%`; }
    else { s.style.left = `${((c + 0.5) / n) * 100}%`; s.style.top = `${((r + 1) / n) * 100}%`; }
    board.append(s);
    return { a, b, t: e.t, node: s };
  });

  function errors() {
    const bad = new Set();
    const lines = [];
    for (let r = 0; r < n; r++) lines.push([...Array(n)].map((_, c) => r * n + c));
    for (let c = 0; c < n; c++) lines.push([...Array(n)].map((_, r) => r * n + c));
    for (const line of lines) {
      for (const v of [0, 1]) {
        const cnt = line.filter((i) => state[i] === v).length;
        if (cnt > half) line.forEach((i) => state[i] === v && bad.add(i));
      }
      for (let k = 0; k + 2 < n; k++) {
        const [a, b, c] = [line[k], line[k + 1], line[k + 2]];
        if (state[a] >= 0 && state[a] === state[b] && state[b] === state[c]) { bad.add(a); bad.add(b); bad.add(c); }
      }
    }
    const badSigns = new Set();
    for (const s of signs) {
      if (state[s.a] < 0 || state[s.b] < 0) continue;
      const same = state[s.a] === state[s.b];
      if ((s.t === '=') !== same) { badSigns.add(s); bad.add(s.a); bad.add(s.b); }
    }
    return { bad, badSigns };
  }

  const shown = new Array(N).fill(-2);
  function render() {
    const { bad, badSigns } = errors();
    let filled = 0;
    for (let i = 0; i < N; i++) {
      if (state[i] >= 0) filled++;
      if (shown[i] !== state[i]) {
        cells[i].innerHTML = state[i] === 0 ? sunPiece : state[i] === 1 ? moonPiece : '';
        shown[i] = state[i];
      }
      cells[i].classList.toggle('bad', bad.has(i));
    }
    for (const s of signs) s.node.classList.toggle('bad', badSigns.has(s));
    if (!done && filled === N && bad.size === 0) { done = true; ctx.win(); }
  }

  board.addEventListener('pointerdown', (e) => {
    if (done) return;
    const i = cellAt(board, n, e);
    if (i < 0 || given[i]) return;
    hist.push();
    state[i] = state[i] === -1 ? 0 : state[i] === 0 ? 1 : -1;
    render();
  });
  render();

  return {
    undo: () => !done && hist.undo(),
    reset() { if (done) return; hist.push(); state = puz.givens.slice(); render(); },
    hint() {
      if (done) return null;
      let t = state.findIndex((v, i) => v >= 0 && v !== puz.solution[i]);
      let msg = 'Case corrigée.';
      if (t < 0) { t = state.findIndex((v) => v < 0); msg = 'Une case révélée.'; }
      if (t < 0) return null;
      hist.push();
      state[t] = puz.solution[t];
      render();
      flash(cells[t]);
      return msg;
    },
    destroy() {},
  };
}
