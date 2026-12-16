export function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}

export function makeBoard(root, n, cls) {
  const wrap = el('div', 'board-wrap');
  const board = el('div', `board ${cls}`);
  board.style.setProperty('--n', n);
  const grid = el('div', 'grid');
  const cells = [];
  for (let i = 0; i < n * n; i++) {
    const c = el('div', 'cell');
    c.dataset.i = i;
    grid.append(c);
    cells.push(c);
  }
  board.append(grid);
  wrap.append(board);
  root.append(wrap);
  return { wrap, board, grid, cells };
}

// Index de la case sous le pointeur (-1 si dehors). `loose` : accepte la case la plus proche.
export function cellAt(board, n, e, loose = false) {
  const r = board.getBoundingClientRect();
  const x = (e.clientX - r.left - board.clientLeft) / board.clientWidth;
  const y = (e.clientY - r.top - board.clientTop) / board.clientHeight;
  if (!loose && (x < 0 || y < 0 || x >= 1 || y >= 1)) return -1;
  const c = Math.min(n - 1, Math.max(0, Math.floor(x * n)));
  const rr = Math.min(n - 1, Math.max(0, Math.floor(y * n)));
  return rr * n + c;
}

// Position fractionnaire (en cases) du pointeur
export function pointAt(board, n, e) {
  const r = board.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left - board.clientLeft) / board.clientWidth) * n,
    y: ((e.clientY - r.top - board.clientTop) / board.clientHeight) * n,
  };
}

export function flash(node) {
  if (!node) return;
  node.classList.remove('flash');
  void node.offsetWidth;
  node.classList.add('flash');
}

export function vibrate(ms = 8) {
  try { if (navigator.vibrate) navigator.vibrate(ms); } catch { /* ignore */ }
}

// Pile d'annulation simple (instantanés)
export function history(get, set) {
  const stack = [];
  return {
    push(snap) { stack.push(snap ?? get()); if (stack.length > 300) stack.shift(); },
    undo() { if (!stack.length) return false; set(stack.pop()); return true; },
    get size() { return stack.length; },
  };
}

export const PASTELS = ['#ffc9b9', '#ffe08a', '#b8e3c9', '#b9d4ff', '#e4c6ff', '#ffc2de', '#cdeba1', '#a9e6e6', '#ffd6a5', '#d9d3c3', '#f7b2ad', '#c4ccff'];
