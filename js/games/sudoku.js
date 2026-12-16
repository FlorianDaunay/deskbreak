import { makeBoard, history, flash, el } from './common.js';
import { boxDims, getPeers } from '../gen/sudoku.js';
import { icons } from '../ui/icons.js';

export function mount(root, puz, ctx) {
  const n = puz.n, N = n * n;
  const [br, bc] = boxDims(n);
  const peers = getPeers(n);
  const { board, cells } = makeBoard(root, n, 's');
  const given = puz.givens.map(Boolean);
  let vals = puz.givens.slice();
  let notes = new Array(N).fill(0);
  let sel = vals.findIndex((v) => !v);
  let noteMode = false;
  let done = false;
  const hist = history(() => ({ v: vals.slice(), m: notes.slice() }), (s) => { vals = s.v; notes = s.m; render(); });

  cells.forEach((cell, i) => {
    const r = (i / n) | 0, c = i % n, sh = [];
    if (r % br === 0 && r) sh.push('inset 0 2.5px 0 var(--line)');
    if (c % bc === 0 && c) sh.push('inset 2.5px 0 0 var(--line)');
    cell.style.boxShadow = sh.join(',');
    cell.classList.toggle('given', given[i]);
  });

  // Pavé numérique
  const pad = el('div', 'pad');
  pad.style.gridTemplateColumns = `repeat(${Math.min(n, 9)}, 1fr)`;
  const digitBtns = [];
  for (let d = 1; d <= n; d++) {
    const b = el('button', 'btn', String(d));
    b.addEventListener('click', () => input(d));
    pad.append(b); digitBtns.push(b);
  }
  const pad2 = el('div', 'pad');
  pad2.style.gridTemplateColumns = '1fr 1fr';
  const noteBtn = el('button', 'btn', `${icons.pencil}<span>Notes</span>`);
  const eraseBtn = el('button', 'btn', `${icons.erase}<span>Effacer</span>`);
  noteBtn.style.fontSize = eraseBtn.style.fontSize = '15px';
  noteBtn.addEventListener('click', () => { noteMode = !noteMode; noteBtn.classList.toggle('on', noteMode); });
  eraseBtn.addEventListener('click', () => input(0));
  pad2.append(noteBtn, eraseBtn);
  root.append(pad, pad2);

  function input(d) {
    if (done || sel < 0 || given[sel]) return;
    if (noteMode && d) {
      if (vals[sel]) return;
      hist.push();
      notes[sel] ^= 1 << (d - 1);
    } else {
      if (vals[sel] === d && d) return;
      hist.push();
      vals[sel] = d;
      notes[sel] = 0;
      if (d) for (const p of peers[sel]) notes[p] &= ~(1 << (d - 1));
    }
    render();
  }

  function render() {
    const selVal = sel >= 0 ? vals[sel] : 0;
    const peerSet = sel >= 0 ? new Set(peers[sel]) : new Set();
    let full = true;
    for (let i = 0; i < N; i++) {
      const v = vals[i];
      const cell = cells[i];
      if (!v) full = false;
      let bad = false;
      if (v && !given[i]) for (const p of peers[i]) if (vals[p] === v) { bad = true; break; }
      if (v) cell.textContent = v;
      else if (notes[i]) {
        const box = el('div', 'notes');
        box.style.gridTemplateColumns = `repeat(${bc}, 1fr)`;
        for (let d = 1; d <= n; d++) box.append(el('span', '', notes[i] & (1 << (d - 1)) ? String(d) : ''));
        cell.replaceChildren(box);
      } else cell.textContent = '';
      cell.classList.toggle('user', !!v && !given[i]);
      cell.classList.toggle('bad', bad);
      cell.classList.toggle('sel', i === sel);
      cell.classList.toggle('peer', peerSet.has(i));
      cell.classList.toggle('same', !!selVal && v === selVal && i !== sel);
    }
    // chiffres terminés
    for (let d = 1; d <= n; d++) digitBtns[d - 1].disabled = vals.filter((v) => v === d).length >= n;
    if (!done && full && vals.every((v, i) => v === puz.solution[i])) { done = true; sel = -1; ctx.win(); render(); }
  }

  board.addEventListener('pointerdown', (e) => {
    const c = e.target.closest('.cell');
    if (!c || done) return;
    sel = +c.dataset.i;
    render();
  });
  const onKey = (e) => {
    if (done || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[1-9]$/.test(e.key) && +e.key <= n) { input(+e.key); e.preventDefault(); }
    else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') { input(0); e.preventDefault(); }
    else if (e.key === 'n' || e.key === 'N') { noteMode = !noteMode; noteBtn.classList.toggle('on', noteMode); }
    else if (e.key.startsWith('Arrow')) {
      if (sel < 0) sel = 0;
      const r = (sel / n) | 0, c = sel % n;
      const [dr, dc] = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
      sel = ((r + dr + n) % n) * n + ((c + dc + n) % n);
      render();
      e.preventDefault();
    }
  };
  addEventListener('keydown', onKey);
  render();

  return {
    undo: () => !done && hist.undo(),
    reset() { if (done) return; hist.push(); vals = puz.givens.slice(); notes.fill(0); render(); },
    hint() {
      if (done) return null;
      let t = vals.findIndex((v, i) => v && v !== puz.solution[i]);
      let msg = 'Erreur corrigée.';
      if (t < 0) { t = sel >= 0 && !vals[sel] ? sel : vals.findIndex((v) => !v); msg = 'Un chiffre révélé.'; }
      if (t < 0) return null;
      hist.push();
      vals[t] = puz.solution[t];
      notes[t] = 0;
      sel = t;
      render();
      flash(cells[t]);
      return msg;
    },
    destroy() { removeEventListener('keydown', onKey); },
  };
}
