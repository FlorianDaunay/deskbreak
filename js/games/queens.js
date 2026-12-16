import { makeBoard, cellAt, history, flash, vibrate, PASTELS } from './common.js';
import { crown, xmark } from '../ui/icons.js';

export function mount(root, puz, ctx) {
  const n = puz.n, N = n * n;
  const { board, cells } = makeBoard(root, n, 'q');
  const sol = new Set(puz.solution);
  const reg = puz.regions;
  const W = '2.5px';

  cells.forEach((cell, i) => {
    const r = (i / n) | 0, c = i % n;
    cell.style.backgroundColor = PASTELS[reg[i] % PASTELS.length];
    cell.style.color = '#16150f';
    const sh = [];
    if (r > 0 && reg[i - n] !== reg[i]) sh.push(`inset 0 ${W} 0 #16150f`);
    if (r < n - 1 && reg[i + n] !== reg[i]) sh.push(`inset 0 -${W} 0 #16150f`);
    if (c > 0 && reg[i - 1] !== reg[i]) sh.push(`inset ${W} 0 0 #16150f`);
    if (c < n - 1 && reg[i + 1] !== reg[i]) sh.push(`inset -${W} 0 0 #16150f`);
    cell.style.boxShadow = sh.join(',');
  });

  let state = new Array(N).fill(0); // 0 vide, 1 croix, 2 couronne
  let done = false;
  const hist = history(() => state.slice(), (s) => { state = s; render(); });

  function conflicts() {
    const qs = [];
    for (let i = 0; i < N; i++) if (state[i] === 2) qs.push(i);
    const bad = new Set();
    for (let a = 0; a < qs.length; a++) for (let b = a + 1; b < qs.length; b++) {
      const i = qs[a], j = qs[b];
      const ri = (i / n) | 0, ci = i % n, rj = (j / n) | 0, cj = j % n;
      if (ri === rj || ci === cj || reg[i] === reg[j] || (Math.abs(ri - rj) <= 1 && Math.abs(ci - cj) <= 1)) { bad.add(i); bad.add(j); }
    }
    return { qs, bad };
  }

  const shown = new Array(N).fill(-1);
  function render() {
    const { qs, bad } = conflicts();
    for (let i = 0; i < N; i++) {
      if (shown[i] !== state[i]) {
        cells[i].innerHTML = state[i] === 2 ? crown : state[i] === 1 ? xmark : '';
        shown[i] = state[i];
      }
      cells[i].classList.toggle('bad', bad.has(i));
    }
    if (!done && qs.length === n && bad.size === 0) { done = true; ctx.win(); }
  }

  let drag = null;
  const onDown = (e) => {
    if (done) return;
    const i = cellAt(board, n, e);
    if (i < 0) return;
    board.setPointerCapture(e.pointerId);
    drag = { start: i, last: i, moved: false, mode: state[i] === 0 ? 'add' : state[i] === 1 ? 'erase' : null, snap: state.slice() };
  };
  const apply = (i) => {
    if (drag.mode === 'add' && state[i] === 0) state[i] = 1;
    else if (drag.mode === 'erase' && state[i] === 1) state[i] = 0;
  };
  const onMove = (e) => {
    if (!drag || !drag.mode) return;
    const i = cellAt(board, n, e);
    if (i < 0 || i === drag.last) return;
    drag.last = i;
    if (!drag.moved) { drag.moved = true; hist.push(drag.snap); apply(drag.start); }
    apply(i);
    render();
  };
  const onUp = () => {
    if (!drag) return;
    if (!drag.moved) {
      hist.push(drag.snap);
      state[drag.start] = (state[drag.start] + 1) % 3;
      if (state[drag.start] === 2) vibrate();
      render();
    }
    drag = null;
  };
  board.addEventListener('pointerdown', onDown);
  board.addEventListener('pointermove', onMove);
  board.addEventListener('pointerup', onUp);
  board.addEventListener('pointercancel', onUp);
  render();

  return {
    undo: () => !done && hist.undo(),
    reset() { if (done) return; hist.push(); state = new Array(N).fill(0); render(); },
    hint() {
      if (done) return null;
      let target = -1, msg = '';
      for (let i = 0; i < N && target < 0; i++) if (state[i] === 2 && !sol.has(i)) { target = i; msg = 'Cette couronne était mal placée.'; }
      for (let i = 0; i < N && target < 0; i++) if (state[i] === 1 && sol.has(i)) { target = i; msg = 'Cette croix cachait une couronne.'; }
      if (target >= 0) { hist.push(); state[target] = sol.has(target) ? 2 : 0; }
      else {
        const missing = puz.solution.filter((i) => state[i] !== 2);
        if (!missing.length) return null;
        target = missing[0]; msg = 'Une couronne de plus !';
        hist.push(); state[target] = 2;
      }
      render();
      flash(cells[target]);
      return msg;
    },
    destroy() {},
  };
}
