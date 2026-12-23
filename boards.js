/* Checkers, four in a row, tic-tac-toe, dots and boxes. Rules here mirror board_move in the database. */
(() => {
const START = '.g.g.g.gg.g.g.g..g.g.g.g................h.h.h.h..h.h.h.hh.h.h.h.';
const set = (s, i, ch) => s.slice(0, i) + ch + s.slice(i + 1);
const low = ch => ch.toLowerCase();

/* checkers */
const targets = (b, i, jump) => {
  const p = b[i], out = []; if (p === '.') return out;
  const d = jump ? 2 : 1;
  for (const dr of p === 'h' ? [-1] : p === 'g' ? [1] : [-1, 1]) for (const dc of [-1, 1]) {
    const r = (i >> 3) + dr * d, c = i % 8 + dc * d;
    if (r < 0 || r > 7 || c < 0 || c > 7 || b[r * 8 + c] !== '.') continue;
    const mid = jump ? b[((i >> 3) + dr) * 8 + i % 8 + dc] : '';
    if (!jump || (mid !== '.' && low(mid) !== low(p))) out.push(r * 8 + c);
  }
  return out;
};
const checkerMoves = (s, side) => {
  const mine = [...s.b].map((p, i) => low(p) === side ? i : -1).filter(i => i >= 0 && (s.chain == null || i === s.chain));
  const list = jump => mine.flatMap(a => targets(s.b, a, jump).map(b => [a, b]));
  const jumps = list(true);
  return jumps.length || s.chain != null ? jumps : list(false);
};

/* lines for four in a row and tic-tac-toe */
const winCells = (b, w, k) => {
  const h = b.length / w;
  for (let i = 0; i < b.length; i++) {
    if (b[i] === '.') continue;
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const cells = [];
      for (let n = 0; n < k; n++) { const r = Math.floor(i / w) + dr * n, c = i % w + dc * n; if (r < 0 || r >= h || c < 0 || c >= w || b[r * w + c] !== b[i]) break; cells.push(r * w + c); }
      if (cells.length === k) return cells;
    }
  }
  return null;
};
const drop = (b, col) => { for (let r = 5; r >= 0; r--) if (b[r * 7 + col] === '.') return r * 7 + col; return -1; };
const sides = bx => { const l = 20 + (bx >> 2) * 5 + bx % 4; return [bx, bx + 4, l, l + 1]; };

const G = {
  four: { start: () => ({ b: '.'.repeat(42) }) },
  ttt: { start: () => ({ b: '.'.repeat(9) }) },
  dots: { start: () => ({ e: '0'.repeat(40), b: '.'.repeat(16) }) },
  checkers: { start: () => ({ b: START, chain: null, quiet: 0 }) }
};

/* apply a legal move for side 'h' or 'g': returns { s, again, over, win } */
function apply(game, s, side, a, to) {
  const foe = side === 'h' ? 'g' : 'h';
  if (game === 'four' || game === 'ttt') {
    const b = set(s.b, game === 'four' ? drop(s.b, a) : a, side), won = winCells(b, game === 'four' ? 7 : 3, game === 'four' ? 4 : 3);
    return { s: { b }, again: false, over: !!won || !b.includes('.'), win: won ? side : null };
  }
  if (game === 'dots') {
    const e = set(s.e, a, '1'); let b = s.b, again = false;
    for (let bx = 0; bx < 16; bx++) if (b[bx] === '.' && sides(bx).every(k => e[k] === '1')) { b = set(b, bx, side); again = true; }
    const over = !b.includes('.'), h = [...b].filter(x => x === 'h').length;
    return { s: { e, b }, again, over, win: over && h !== 8 ? (h > 8 ? 'h' : 'g') : null };
  }
  const p = s.b[a], took = Math.abs((to >> 3) - (a >> 3)) === 2;
  let b = set(s.b, a, '.'), again = false; if (took) b = set(b, (a + to) / 2, '.');
  const crown = (p === 'h' && to < 8) || (p === 'g' && to >= 56);
  b = set(b, to, crown ? p.toUpperCase() : p);
  if (took && !crown) again = targets(b, to, true).length > 0;
  const quiet = took || p === low(p) ? 0 : s.quiet + 1, next = { b, chain: again ? to : null, quiet };
  let over = false, win = null;
  if (!again) { if (!checkerMoves(next, foe).length) { over = true; win = side; } else if (quiet >= 80) over = true; }
  return { s: next, again, over, win };
}
const moves = (game, s, side) => game === 'checkers' ? checkerMoves(s, side)
  : game === 'four' ? [0, 1, 2, 3, 4, 5, 6].filter(c => drop(s.b, c) >= 0).map(c => [c])
  : [...(game === 'dots' ? s.e : s.b)].map((v, i) => v === (game === 'dots' ? '0' : '.') ? [i] : null).filter(Boolean);
/* a simple computer player: win, block, avoid giving things away */
function bot(game, s, side) {
  const foe = side === 'h' ? 'g' : 'h', score = ([a, to]) => {
    const r = apply(game, s, side, a, to); let n = Math.random();
    if (r.win === side) return 1000;
    if (game === 'four' || game === 'ttt') {
      if (apply(game, s, foe, a).win === foe) n += 100;
      if (moves(game, r.s, foe).some(([x]) => apply(game, r.s, foe, x).win === foe)) n -= 50;
      n += game === 'four' ? 3 - Math.abs(a - 3) : a === 4 ? 4 : a % 2 === 0 ? 2 : 0;
    } else if (game === 'dots') {
      if (r.again) n += 100;
      else if ([...r.s.b].some((v, bx) => v === '.' && sides(bx).filter(k => r.s.e[k] === '1').length === 3)) n -= 50;
    } else {
      if (r.again) n += 30;
      if (Math.abs((to >> 3) - (a >> 3)) === 2) n += 20;
      if (!r.over && !r.again && checkerMoves(r.s, foe).some(([x, y]) => Math.abs((y >> 3) - (x >> 3)) === 2)) n -= 15;
      if (r.s.b[to] !== s.b[a]) n += 8;
    }
    return n;
  };
  return moves(game, s, side).map(m => [score(m), m]).sort((x, y) => y[0] - x[0])[0][1];
}

/* draw the board into el. side is the viewer's mark, onMove(a, to) is called for a tap (null when it isn't your turn) */
const last = new Map();
function animateChanges(el, game, was, s, side) {
  if (!was || !el.animate) return;
  if (game === 'ttt' || game === 'four') {
    const cells = el.querySelectorAll(game === 'ttt' ? '.b-ttt button' : '.b-four button');
    [...s.b].forEach((v, i) => {
      if (v === '.' || was.b[i] === v) return;
      if (game === 'ttt') cells[i].animate([{ transform: 'scale(.2) rotate(-90deg)', opacity: 0 }, { transform: 'scale(1.25)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
      else { const rows = Math.floor(i / 7) + 1; cells[i].firstChild.animate([{ transform: `translateY(-${rows * 125}%)` }, { transform: 'none', offset: .62, easing: 'ease-out' }, { transform: `translateY(-${18 + rows * 4}%)`, offset: .78, easing: 'ease-in' }, { transform: 'none' }], { duration: 300 + rows * 80, easing: 'ease-in' }); }
    });
  } else if (game === 'dots') {
    el.querySelectorAll('.b-dots button').forEach(b => { const e = +b.dataset.a; if (s.e[e] === '1' && was.e[e] !== '1') b.firstChild.animate([{ transform: b.classList.contains('v') ? 'scaleY(0)' : 'scaleX(0)', boxShadow: '0 0 12px #f7d65a' }, { transform: 'none', boxShadow: '0 0 12px #f7d65a', offset: .6 }, { transform: 'none' }], { duration: 500, easing: 'ease-out' }); });
    el.querySelectorAll('.b-dots .box').forEach((x, i) => { if (s.b[i] !== '.' && was.b[i] === '.') x.animate([{ transform: 'scale(0) rotate(45deg)' }, { transform: 'scale(1.18)', offset: .7 }, { transform: 'none' }], { duration: 520, delay: 250, easing: 'ease-out', fill: 'backwards' }); });
  } else {
    const cell = i => el.querySelector(`[data-i="${i}"]`), gone = [], came = [];
    for (let i = 0; i < 64; i++) { if (was.b[i] !== '.' && s.b[i] === '.') gone.push(i); if (was.b[i] === '.' && s.b[i] !== '.') came.push(i); }
    for (const to of came) {
      const from = gone.find(i => low(was.b[i]) === low(s.b[to])), piece = cell(to).querySelector('i');
      if (from === undefined || !piece) continue;
      const a = cell(from).getBoundingClientRect(), b = cell(to).getBoundingClientRect();
      piece.style.position = 'relative'; piece.style.zIndex = 3;
      piece.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: `translate(${(a.left - b.left) / 2}px,${(a.top - b.top) / 2}px) scale(1.4)` }, { transform: 'none' }], { duration: 520, easing: 'ease-in-out' });
      if (was.b[from] !== s.b[to]) piece.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(2.2) drop-shadow(0 0 8px #f7d65a)' }, { filter: 'brightness(1)' }], { duration: 700, delay: 500 });
    }
    for (const i of gone) if (!came.some(t => low(s.b[t]) === low(was.b[i]))) {
      const ghost = document.createElement('i'); ghost.className = low(was.b[i]) === side ? 'me' : 'them'; cell(i).append(ghost);
      ghost.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(1.4)', opacity: 1, offset: .4 }, { transform: 'scale(0) rotate(180deg)', opacity: 0 }], { duration: 620, delay: 300, fill: 'forwards' }).finished.then(() => ghost.remove()).catch(() => {});
    }
  }
}
function draw(el, game, s, side, onMove, key) {
  const cls = v => v === '.' ? '' : low(v) === side ? 'me' : 'them';
  let picked = game === 'checkers' && s.chain != null && onMove ? s.chain : null;
  const paint = () => {
    let h = '', hint = '';
    if (game === 'ttt') {
      const won = winCells(s.b, 3, 3) || [];
      h = `<div class="b-ttt">${[...s.b].map((v, i) => `<button type="button" data-a="${i}" class="${cls(v)}${won.includes(i) ? ' won' : ''}" ${onMove && v === '.' ? '' : 'disabled'} aria-label="Square ${i + 1}">${v === 'h' ? '✕' : v === 'g' ? '○' : ''}</button>`).join('')}</div>`;
      hint = 'Get three in a row.';
    } else if (game === 'four') {
      const won = winCells(s.b, 7, 4) || [];
      h = `<div class="b-four">${[...s.b].map((v, i) => `<button type="button" data-a="${i % 7}" class="${cls(v)}${won.includes(i) ? ' won' : ''}" ${onMove && drop(s.b, i % 7) >= 0 ? '' : 'disabled'} aria-label="Column ${i % 7 + 1}"><i></i></button>`).join('')}</div>`;
      hint = 'Tap a column to drop your piece. Four in a row wins.';
    } else if (game === 'dots') {
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
        if (y % 2 === 0 && x % 2 === 0) h += '<span class="dot"></span>';
        else if (y % 2 && x % 2) h += `<span class="box ${cls(s.b[(y >> 1) * 4 + (x >> 1)])}"></span>`;
        else { const e = y % 2 === 0 ? (y / 2) * 4 + (x >> 1) : 20 + (y >> 1) * 5 + x / 2; h += `<button type="button" data-a="${e}" class="${y % 2 ? 'v' : 'h'}${s.e[e] === '1' ? ' on' : ''}" ${onMove && s.e[e] === '0' ? '' : 'disabled'} aria-label="Line ${e + 1}"><i></i></button>`; }
      }
      const mine = [...s.b].filter(v => v === side).length, theirs = 16 - mine - [...s.b].filter(v => v === '.').length;
      h = `<p class="b-score"><span class="me">You ${mine}</span><span class="them">Them ${theirs}</span></p><div class="b-dots">${h}</div>`;
      hint = 'Tap a line. Close a box to score and go again.';
    } else {
      const legal = onMove ? checkerMoves(s, side) : [], flip = side === 'g';
      const to = legal.filter(m => m[0] === picked).map(m => m[1]);
      for (let v = 0; v < 64; v++) {
        const i = flip ? 63 - v : v, p = s.b[i], dark = ((i >> 3) + i) % 2 === 1;
        h += `<button type="button" data-i="${i}" class="${dark ? 'dark' : ''}${picked === i ? ' pick' : ''}${to.includes(i) ? ' to' : ''}${picked === null && legal.some(m => m[0] === i) ? ' can' : ''}" ${onMove && dark ? '' : 'disabled'} aria-label="Square ${v + 1}">${p === '.' ? '' : `<i class="${cls(p)}">${p === low(p) ? '' : '★'}</i>`}</button>`;
      }
      h = `<div class="b-checkers">${h}</div>`;
      hint = 'Tap your piece, then where it goes. You have to jump when you can. Reach the far side to be crowned.';
    }
    el.innerHTML = `${h}<p class="mini">You are the <b class="b-key">teal</b> player${game === 'ttt' ? ` (${side === 'h' ? '✕' : '○'})` : ''}. ${hint}</p>`;
  };
  el.onclick = e => {
    if (!onMove) return;
    if (game === 'checkers') {
      const b = e.target.closest('[data-i]'); if (!b) return;
      const i = +b.dataset.i;
      if (b.classList.contains('to')) { const from = picked; picked = null; return onMove(from, i); }
      if (checkerMoves(s, side).some(m => m[0] === i)) { picked = i; paint(); }
      return;
    }
    const b = e.target.closest('[data-a]'); if (b && !b.disabled) onMove(+b.dataset.a);
  };
  paint();
  if (key) { animateChanges(el, game, last.get(key), s, side); last.set(key, s); }
}
window.fccBoards = { games: Object.keys(G), start: g => G[g].start(), apply, moves, bot, draw };
})();
