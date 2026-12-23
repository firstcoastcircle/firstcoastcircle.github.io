/* Game Room: word search, mini crossword, mancala, Coast Cards, mandala coloring, challenges and leaderboard */
(() => {
let c, timer, clock, turnKey = '';
const E = s => c.esc(s);
const icon = n => `<x-i n=${n}></x-i>`;
const app = () => c.app;
const face = p => `<span class="dm-face avi">${p?.avatar_url ? `<img src="${E(p.avatar_url)}" alt="">` : E((p?.username || '?')[0].toUpperCase())}</span>`;
const NAMES = { words: 'Word search', cross: 'Mini crossword', mancala: 'Mancala', cards: 'Coast Cards', mandala: 'Mandala coloring' };
const back = '<p><a href="#games">← Game Room</a></p>';
const secsText = s => s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`;
const stop = () => { clearInterval(timer); clearInterval(clock); timer = clock = null; };
addEventListener('hashchange', stop);

/* seeded random so two players get the same puzzle */
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const shuffle = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fail = e => alert(e?.message || 'Something went wrong. Please try again.');
const rpc = async (fn, args) => { const r = await c.db.rpc(fn, args); if (r.error) throw r.error; return r.data; };

/* ---------- lobby ---------- */
const TILES = [['words', 'search', 'Find the Jax words'], ['cross', 'edit', 'A new one every week'], ['mancala', 'grid', 'Capture the most stones'], ['cards', 'heartf', 'Match colors and numbers'], ['mandala', 'sunrise', 'Relax and color']];
function gameLine(g) {
  const me = c.user.id, vs = `<a class="who-link" href="#profile/${g.other_id}">${face({ username: g.other_name, avatar_url: g.other_avatar })}<span>@${E(g.other_name)}</span></a>`;
  let note, act = `<a class="g-btn" href="#games/m-${g.id}">Open</a>`;
  if (g.status === 'invited') {
    if (g.guest === me) { note = 'challenged you'; act = `<button type="button" class="g-btn go" data-gyes="${g.id}">Play</button><button type="button" class="g-btn" data-gno="${g.id}">No thanks</button>`; }
    else { note = 'hasn’t answered yet'; act = `<button type="button" class="g-btn" data-gquit="${g.id}">Cancel</button>`; }
  } else if (g.status === 'done') note = g.winner === me ? 'You won' : g.winner ? 'They won' : 'Tie';
  else if (g.game === 'words') note = g.state.times?.[me] ? 'Waiting on their time' : 'Your puzzle is ready';
  else note = g.turn === me ? 'Your turn' : 'Their turn';
  return `<li class="${g.status === 'active' && g.turn === me || g.status === 'invited' && g.guest === me ? 'hot' : ''}">${vs}<span class="g-note"><b>${NAMES[g.game]}</b> · ${note}</span><span class="g-acts">${act}</span></li>`;
}
async function lobby() {
  const [mine, top] = await Promise.all([rpc('my_games'), rpc('game_leaders')]).catch(() => [null, null]);
  const board = (title, rows, show) => `<h3>${title}</h3>${rows?.length ? `<ol class="h-board">${rows.map((r, i) => `<li><b>${i + 1}</b><a class="who-link" href="#profile/${r.user_id}">${face(r)}<span>@${E(r.username)}</span></a><em>${show(r)}</em></li>`).join('')}</ol>` : '<p class="mini">No one on the board yet. Be first.</p>'}`;
  app().innerHTML = `${c.head('Fun', 'Game Room', 'Play solo or challenge a neighbor.')}
  <div class="g-tiles">${TILES.map(([k, i, d]) => `<a class="card" href="#games/${k}">${icon(i)}<strong>${NAMES[k]}</strong><span class="mini">${d}</span></a>`).join('')}</div>
  <div class="card"><h3>Challenge someone</h3><form id="g-find" class="g-find"><select name="game" aria-label="Game"><option value="mancala">Mancala</option><option value="cards">Coast Cards</option><option value="words">Word search race</option></select><input name="who" placeholder="Their username" maxlength="30" autocomplete="off" autocapitalize="off" required><button class="primary">Send challenge</button></form><p class="mini" role="status"></p></div>
  <div class="card"><h3>Your matches</h3>${mine === null ? '<p class="mini">Could not load your matches.</p>' : mine.length ? `<ul class="g-list">${mine.map(gameLine).join('')}</ul>` : '<p class="mini">No matches yet.</p>'}</div>
  <div class="card"><p class="mini">This week, Monday to Sunday</p>${board('Most wins', top?.wins, r => `${r.n} ${r.n === 1 ? 'win' : 'wins'}`)}${board('Fastest word search', top?.words, r => secsText(r.secs))}${board('Fastest crossword', top?.cross, r => secsText(r.secs))}</div>`;
  turnKey = JSON.stringify((mine || []).map(g => [g.id, g.status, g.turn]));
  poll(async () => { const now = await rpc('my_games'); if (JSON.stringify(now.map(g => [g.id, g.status, g.turn])) !== turnKey && !app().querySelector('#g-find [name=who]')?.value) await lobby(); }, 8000);
}
function poll(fn, ms) { clearInterval(timer); const at = location.hash; timer = setInterval(() => { if (location.hash !== at) return stop(); if (!document.hidden) fn().catch(() => {}); }, ms); }

/* ---------- word search ---------- */
const WORDS = ['BEACH', 'PELICAN', 'JAGUARS', 'RIVERSIDE', 'AVONDALE', 'SANMARCO', 'MAYPORT', 'MANATEE', 'DOLPHIN', 'SHRIMP', 'FERRY', 'BRIDGE', 'DUVAL', 'SPRINGFIELD', 'NEPTUNE', 'ATLANTIC', 'RIVER', 'SUNSHINE', 'PALMETTO', 'SURFING', 'BOARDWALK', 'OSPREY', 'DOWNTOWN', 'MARKET', 'SKYLINE', 'SEASHELL', 'LIGHTHOUSE', 'ARLINGTON', 'MANDARIN', 'ORTEGA'];
function makeGrid(seed) {
  const r = rng(seed), N = 11, g = Array.from({ length: N * N }, () => ''), words = [];
  for (const w of shuffle(WORDS, r)) {
    if (words.length === 8) break;
    for (let t = 0; t < 200; t++) {
      const [dx, dy] = [[1, 0], [0, 1], [1, 1], [1, -1]][Math.floor(r() * 4)], x = Math.floor(r() * N), y = Math.floor(r() * N);
      const cells = [...w].map((_, i) => [x + dx * i, y + dy * i]);
      if (!cells.every(([a, b], i) => a >= 0 && a < N && b >= 0 && b < N && (!g[b * N + a] || g[b * N + a] === w[i]))) continue;
      cells.forEach(([a, b], i) => g[b * N + a] = w[i]); words.push(w); break;
    }
  }
  return { N, words, g: g.map(l => l || 'ABCDEFGHIKLMNOPRSTUVWY'[Math.floor(r() * 22)]) };
}
function runClock() { clearInterval(clock); const began = Date.now(), el = () => app().querySelector('.g-clock'); clock = setInterval(() => { const n = el(); if (!n) return clearInterval(clock); n.textContent = secsText(Math.floor((Date.now() - began) / 1000)); }, 1000); }
/* draws a puzzle into box; done() is called once every word is found */
function wordBoard(box, seed, done) {
  const { N, words, g } = makeGrid(seed), found = new Set(); let first = null;
  box.innerHTML = `<p class="mini">Tap the first letter of a word, then its last letter. <b class="g-clock">0s</b></p><div class="g-grid" style="--n:${N}">${g.map((l, i) => `<button type="button" data-i="${i}">${l}</button>`).join('')}</div><ul class="g-words">${words.map(w => `<li data-w="${w}">${w}</li>`).join('')}</ul><p class="g-msg" role="status"></p>`;
  runClock();
  const grid = box.querySelector('.g-grid');
  grid.onclick = e => {
    const b = e.target.closest('[data-i]'); if (!b) return;
    const i = +b.dataset.i;
    if (first === null) { first = i; b.classList.add('pick'); return; }
    const x1 = first % N, y1 = Math.floor(first / N), x2 = i % N, y2 = Math.floor(i / N), dx = x2 - x1, dy = y2 - y1, len = Math.max(Math.abs(dx), Math.abs(dy));
    grid.children[first].classList.remove('pick'); first = null;
    if (!len || (dx && dy && Math.abs(dx) !== Math.abs(dy))) return;
    const cells = Array.from({ length: len + 1 }, (_, k) => (y1 + Math.sign(dy) * k) * N + x1 + Math.sign(dx) * k), s = cells.map(k => g[k]).join(''), rev = [...s].reverse().join('');
    const w = words.find(x => !found.has(x) && (x === s || x === rev));
    if (!w) return;
    found.add(w); cells.forEach(k => grid.children[k].classList.add('hit')); box.querySelector(`[data-w="${w}"]`).classList.add('hit');
    if (found.size === words.length) { clearInterval(clock); done(box.querySelector('.g-msg')); }
  };
}
async function solo(kind, draw) {
  app().innerHTML = `${back}${c.head('Game Room', NAMES[kind], kind === 'words' ? 'Eight Jax words are hiding.' : 'This week’s Jax puzzle.')}<div class="card"><p>Your time starts when you tap Start.</p><button type="button" class="primary" data-gstart>Start</button></div>`;
  app().querySelector('[data-gstart]').onclick = async e => {
    e.target.disabled = true;
    const sid = await rpc('solo_start', { kind }).catch(() => null), began = Date.now();
    draw(app().querySelector('.card'), async msg => {
      const secs = (sid && await rpc('solo_finish', { sid }).catch(() => null)) || Math.round((Date.now() - began) / 1000);
      msg.innerHTML = `Solved in <b>${secsText(secs)}</b>. <a href="#games/${kind}" data-gagain>Play again</a> · <a href="#games">Leaderboard</a>`;
      msg.querySelector('[data-gagain]').onclick = ev => { ev.preventDefault(); solo(kind, draw); };
    });
  };
}
const words = () => solo('words', (box, done) => wordBoard(box, Math.floor(Math.random() * 1e6), done));

/* ---------- mini crossword (a new layout each week) ---------- */
const CLUES = [['MAYPORT', 'Fishing village known for its ferry'], ['JAGUARS', 'Jacksonville’s NFL team'], ['RIVERSIDE', 'Neighborhood that is home to Five Points'], ['SANMARCO', 'Square known for its lion statues'], ['DUVAL', 'The county Jacksonville is in'], ['NEPTUNE', '___ Beach, next to Atlantic Beach'], ['ATLANTIC', 'Ocean off our coast'], ['SHRIMP', 'Mayport boats haul this in'], ['PELICAN', 'Big-billed bird that dives for fish'], ['MANATEE', 'Gentle “sea cow” of the river'], ['DOLPHIN', 'Its fin often surfaces in the river'], ['FERRY', 'It carries cars across the river'], ['PIER', 'Walk out over the waves on one'], ['PALM', 'Tree with fronds'], ['TIDE', 'It comes in and goes out'], ['DUNE', 'Sandy hill behind the beach'], ['SURF', 'Ride the waves'], ['SAND', 'What gets stuck in your shoes'], ['RIVER', 'The St. Johns is one'], ['NORTH', 'Direction the St. Johns flows'], ['ORANGE', '___ Park, just south of Jax'], ['AVONDALE', 'Historic neighborhood beside Riverside'], ['SPRINGFIELD', 'Historic neighborhood just north of downtown'], ['BRIDGE', 'The Hart or the Acosta'], ['OSPREY', 'Fish hawk'], ['ZOO', 'See giraffes here on the Northside']];
function weekSeed() { return Math.floor((Date.now() - 5 * 3600e3 + 3 * 864e5) / (7 * 864e5)); }
function layout(seed) {
  let best = null;
  for (let a = 0; a < 40; a++) {
    const r = rng(seed * 100 + a), list = shuffle(CLUES, r), cells = new Map(), put = [];
    const at = (x, y) => cells.get(x + ',' + y);
    const fits = (w, x, y, d) => {
      const dx = d ? 0 : 1, dy = d ? 1 : 0; let cross = 0;
      if (at(x - dx, y - dy) || at(x + dx * w.length, y + dy * w.length)) return false;
      for (let i = 0; i < w.length; i++) {
        const px = x + dx * i, py = y + dy * i, v = at(px, py);
        if (v) { if (v !== w[i]) return false; if (put.some(p => p.d === d && px >= p.x && px <= p.x + (d ? 0 : p.w.length - 1) && py >= p.y && py <= p.y + (d ? p.w.length - 1 : 0))) return false; cross++; }
        else if (at(px + dy, py + dx) || at(px - dy, py - dx)) return false;
      }
      const xs = [...cells.keys()].map(k => +k.split(',')[0]).concat(x, x + dx * (w.length - 1)), ys = [...cells.keys()].map(k => +k.split(',')[1]).concat(y, y + dy * (w.length - 1));
      return Math.max(...xs) - Math.min(...xs) < 11 && Math.max(...ys) - Math.min(...ys) < 12 && cross > 0;
    };
    const add = (w, clue, x, y, d) => { [...w].forEach((l, i) => cells.set((x + (d ? 0 : i)) + ',' + (y + (d ? i : 0)), l)); put.push({ w, clue, x, y, d }); };
    for (const [w, clue] of list) {
      if (put.length === 7) break;
      if (!put.length) { if (w.length <= 9) add(w, clue, 0, 0, 0); continue; }
      let done = false;
      for (const p of shuffle(put, r)) {
        for (let i = 0; i < w.length && !done; i++) for (let j = 0; j < p.w.length && !done; j++) {
          if (w[i] !== p.w[j]) continue;
          const d = 1 - p.d, x = d ? p.x + j : p.x - i, y = d ? p.y - i : p.y + j;
          if (fits(w, x, y, d)) { add(w, clue, x, y, d); done = true; }
        }
        if (done) break;
      }
    }
    if (!best || put.length > best.put.length) best = { put, cells };
    if (put.length === 7) break;
  }
  const xs = best.put.map(p => p.x), ys = best.put.map(p => p.y), mx = Math.min(...xs), my = Math.min(...ys);
  const put = best.put.map(p => ({ ...p, x: p.x - mx, y: p.y - my })).sort((a, b) => a.y - b.y || a.x - b.x);
  let n = 0; const nums = new Map();
  for (const p of put) { const k = p.x + ',' + p.y; if (!nums.has(k)) nums.set(k, ++n); p.n = nums.get(k); }
  const sol = new Map(); put.forEach(p => [...p.w].forEach((l, i) => sol.set((p.x + (p.d ? 0 : i)) + ',' + (p.y + (p.d ? i : 0)), l)));
  return { put, sol, nums, W: Math.max(...put.map(p => p.x + (p.d ? 1 : p.w.length))), H: Math.max(...put.map(p => p.y + (p.d ? p.w.length : 1))) };
}
function crossBoard(box, done) {
  const { put, sol, nums, W, H } = layout(weekSeed()); let cur = put[0], finished = false;
  let cells = '';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = x + ',' + y; cells += sol.has(k) ? `<label>${nums.has(k) ? `<i>${nums.get(k)}</i>` : ''}<input data-k="${k}" maxlength="2" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" aria-label="Row ${y + 1} column ${x + 1}"></label>` : '<span></span>'; }
  const list = d => put.filter(p => p.d === d).map(p => `<li><button type="button" data-p="${put.indexOf(p)}"><b>${p.n}</b> ${p.clue} (${p.w.length})</button></li>`).join('');
  box.innerHTML = `<p class="mini">Tap a clue, then type. <b class="g-clock">0s</b></p><p class="g-now"></p><div class="g-cross" style="--n:${W}">${cells}</div><div class="g-clues"><div><h3>Across</h3><ul>${list(0)}</ul></div><div><h3>Down</h3><ul>${list(1)}</ul></div></div><p class="g-msg" role="status"></p>`;
  runClock();
  const get = k => box.querySelector(`[data-k="${k}"]`), keys = p => [...p.w].map((_, i) => (p.x + (p.d ? 0 : i)) + ',' + (p.y + (p.d ? i : 0)));
  const select = p => { cur = p; box.querySelectorAll('.g-cross input').forEach(i => i.classList.toggle('on', keys(p).includes(i.dataset.k))); box.querySelector('.g-now').textContent = `${p.n} ${p.d ? 'down' : 'across'}: ${p.clue}`; };
  select(cur);
  box.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; const p = put[+b.dataset.p]; select(p); (keys(p).map(get).find(i => !i.value) || get(keys(p)[0])).focus(); });
  box.addEventListener('focusin', e => { const k = e.target.dataset?.k; if (!k) return; e.target.select(); if (!keys(cur).includes(k)) select(put.find(p => keys(p).includes(k))); });
  box.addEventListener('keydown', e => { const k = e.target.dataset?.k; if (k && e.key === 'Backspace' && !e.target.value) { const list = keys(cur), prev = get(list[list.indexOf(k) - 1]); if (prev) { prev.value = ''; prev.focus(); e.preventDefault(); } } });
  box.addEventListener('input', e => {
    const k = e.target.dataset?.k; if (!k || finished) return;
    e.target.value = e.target.value.replace(/[^a-z]/gi, '').slice(-1).toUpperCase();
    if (e.target.value) get(keys(cur)[keys(cur).indexOf(k) + 1])?.focus();
    const all = [...sol].map(([key, l]) => [get(key).value, l]), msg = box.querySelector('.g-msg');
    if (all.every(([v, l]) => v === l)) { finished = true; clearInterval(clock); box.querySelectorAll('input').forEach(i => { i.readOnly = true; i.blur(); }); done(msg); }
    else msg.textContent = all.every(([v]) => v) ? 'Almost. Something isn’t right yet.' : '';
  });
}
const cross = () => solo('cross', crossBoard);

/* ---------- mancala ---------- */
function sow(pits, side, pit) {
  const p = pits.slice(), base = side ? 7 : 0, store = base + 6, skip = side ? 6 : 13;
  let i = base + pit, n = p[i]; p[i] = 0;
  while (n > 0) { i = (i + 1) % 14; if (i === skip) continue; p[i]++; n--; }
  const again = i === store;
  if (!again && i >= base && i < base + 6 && p[i] === 1 && p[12 - i] > 0) { p[store] += p[12 - i] + 1; p[i] = 0; p[12 - i] = 0; }
  const left = s => p.slice(s, s + 6).reduce((a, b) => a + b, 0);
  const over = !left(0) || !left(7);
  if (over) { p[6] += left(0); p[13] += left(7); for (let k = 0; k < 6; k++) p[k] = p[k + 7] = 0; }
  return { p, again, over };
}
const stones = n => `<span class="g-stones">${'<i></i>'.repeat(Math.min(n, 12))}</span><b>${n}</b>`;
function mancalaHtml(p, side, canPlay, them) {
  const mine = side ? 7 : 0, theirs = side ? 0 : 7;
  const pit = (i, on) => `<button type="button" class="g-pit" ${on ? `data-pit="${i - mine}"` : 'disabled'} aria-label="${p[i]} stones">${stones(p[i])}</button>`;
  return `<div class="g-mancala"><div class="g-store"><small>${E(them)}</small><b>${p[theirs + 6]}</b></div><div class="g-rows">${[0, 1, 2, 3, 4, 5].map(k => pit(theirs + 5 - k, false) + pit(mine + k, canPlay && p[mine + k] > 0)).join('')}</div><div class="g-store you"><small>You</small><b>${p[mine + 6]}</b></div></div><p class="mini">Your pits are on the right. Stones move down your side toward your store at the bottom. End in your store to go again. End in your own empty pit to capture the stones across from it.</p>`;
}
function botMancala(p) {
  const moves = [0, 1, 2, 3, 4, 5].filter(k => p[7 + k]);
  return moves.map(k => { const r = sow(p, 1, k); return [(r.p[13] - p[13]) * 3 + (r.again ? 4 : 0) - (r.p[6] - p[6]) + Math.random(), k]; }).sort((a, b) => b[0] - a[0])[0][1];
}
function mancala() {
  let p = [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], mine = true, over = false;
  app().innerHTML = `${back}${c.head('Game Room', 'Mancala', 'Practice against the computer.')}<div class="card" data-board></div>`;
  const box = app().querySelector('[data-board]');
  const draw = () => {
    const result = p[6] > p[13] ? 'You win' : p[13] > p[6] ? 'The computer wins' : 'It’s a tie';
    box.innerHTML = `<p class="g-turn">${over ? `${result}. <button type="button" class="g-btn go" data-new>Play again</button>` : mine ? 'Your turn' : 'Computer is thinking…'}</p>${mancalaHtml(p, 0, mine && !over, 'Computer')}`;
  };
  const move = (side, k) => {
    const r = sow(p, side, k); p = r.p; over = r.over; mine = r.again ? side === 0 : side === 1; draw();
    if (!over && !mine) setTimeout(() => box.isConnected && move(1, botMancala(p)), 900);
  };
  box.onclick = e => { if (e.target.closest('[data-new]')) return mancala(); const b = e.target.closest('[data-pit]'); if (b && mine && !over) move(0, +b.dataset.pit); };
  draw();
}

/* ---------- Coast Cards ---------- */
const COLORS = { r: 'Coral', t: 'Teal', y: 'Gold', n: 'Navy' };
const LABEL = { S: 'Skip', R: 'Flip', D: '+2', W: 'Wild', F: '+4' };
const cardText = k => { const [col, v] = k.split(':'); return `${col === 'w' ? '' : COLORS[col] + ' '}${LABEL[v] || v}`; };
const card = (k, attrs = '') => { const [col, v] = k.split(':'); return `<button type="button" class="g-card ${col}" ${attrs || 'disabled'} aria-label="${cardText(k)}"><b>${LABEL[v] || v}</b></button>`; };
const playable = (k, top, color) => { const [col, v] = k.split(':'); return col === 'w' || col === color || v === top.split(':')[1]; };
function cardsHtml(hand, top, color, canPlay, them, count, note) {
  return `<p class="mini">${E(them)} has <b>${count}</b> ${count === 1 ? 'card' : 'cards'}${note ? ' · ' + E(note) : ''}</p><div class="g-table">${card(top)}<div><span class="g-color ${color}">Color: ${COLORS[color]}</span>${canPlay ? '<button type="button" class="g-btn" data-draw>Draw a card</button>' : ''}</div></div><div class="g-hand">${hand.map((k, i) => card(k, canPlay && playable(k, top, color) ? `data-card="${i}"` : '')).join('')}</div><p class="mini">Match the color or the number. Skip, Flip, +2 and +4 give you another turn. No card to play? Draw one and your turn ends.</p>`;
}
const chooseColor = box => new Promise(res => {
  const el = document.createElement('div'); el.className = 'g-pick';
  el.innerHTML = `<div class="card"><p>Pick a color</p>${Object.entries(COLORS).map(([k, n]) => `<button type="button" class="g-color ${k}" data-c="${k}">${n}</button>`).join('')}<button type="button" class="g-btn" data-c="">Cancel</button></div>`;
  el.onclick = e => { const b = e.target.closest('[data-c]'); if (b || e.target === el) { el.remove(); res(b?.dataset.c || null); } };
  box.append(el);
});
function newDeck() {
  const d = [];
  for (const col of 'rtyn') for (const v of '0112233445566778899SSRRDD') d.push(col + ':' + v);
  for (let i = 0; i < 4; i++) d.push('w:W', 'w:F');
  return shuffle(d);
}
function cards() {
  let deck = newDeck(); const hands = [deck.splice(0, 7), deck.splice(0, 7)];
  let top = deck.splice(deck.findIndex(k => /:\d$/.test(k)), 1)[0], color = top[0], turn = 0, note = '', win = null;
  const pile = [top];
  app().innerHTML = `${back}${c.head('Game Room', 'Coast Cards', 'Practice against the computer. First to use every card wins.')}<div class="card" data-board></div>`;
  const box = app().querySelector('[data-board]');
  const take = (who, n) => { while (n--) { if (!deck.length) deck = shuffle(pile.splice(0, pile.length - 1)); if (deck.length) hands[who].push(deck.shift()); } };
  const draw = () => {
    box.innerHTML = `<p class="g-turn">${win !== null ? `${win === 0 ? 'You win' : 'The computer wins'}. <button type="button" class="g-btn go" data-new>Play again</button>` : turn === 0 ? 'Your turn' : 'Computer is thinking…'}</p>${cardsHtml(hands[0], top, color, turn === 0 && win === null, 'Computer', hands[1].length, note)}`;
  };
  const next = () => { draw(); if (win === null && turn === 1) setTimeout(() => box.isConnected && bot(), 1000); };
  const play = (who, i, pick) => {
    const k = hands[who].splice(i, 1)[0], [col, v] = k.split(':'); pile.push(k); top = k; color = col === 'w' ? pick : col;
    note = `${who ? 'computer' : 'you'} played ${cardText(k)}`;
    if (v === 'D') take(1 - who, 2); if (v === 'F') take(1 - who, 4);
    if (!hands[who].length) win = who; else if (!'SRDF'.includes(v)) turn = 1 - who;
    next();
  };
  const bot = () => {
    const i = hands[1].findIndex(k => playable(k, top, color) && k[0] !== 'w'), j = i >= 0 ? i : hands[1].findIndex(k => playable(k, top, color));
    if (j < 0) { take(1, 1); note = 'computer drew a card'; turn = 0; return next(); }
    const best = 'rtyn'.split('').sort((a, b) => hands[1].filter(k => k[0] === b).length - hands[1].filter(k => k[0] === a).length)[0];
    play(1, j, best);
  };
  box.onclick = async e => {
    if (e.target.closest('[data-new]')) return cards();
    if (turn !== 0 || win !== null) return;
    if (e.target.closest('[data-draw]')) { take(0, 1); note = 'you drew a card'; turn = 1; return next(); }
    const b = e.target.closest('[data-card]'); if (!b) return;
    const i = +b.dataset.card, pick = hands[0][i][0] === 'w' ? await chooseColor(box) : undefined;
    if (pick !== null) play(0, i, pick);
  };
  draw();
}

/* ---------- mandala coloring ---------- */
const PAINT = ['#e4572e', '#f3a712', '#f7d65a', '#76b041', '#00839c', '#1d4e89', '#7b4bb7', '#e86a92', '#8d5a3b', '#101820', '#ffffff'];
function mandalaSvg(n) {
  const r = rng(n * 977 + 11), slices = [8, 10, 12][n % 3], step = 360 / slices; let out = '', id = 0;
  const pt = (rad, deg) => `${(Math.sin(deg * Math.PI / 180) * rad).toFixed(1)} ${(-Math.cos(deg * Math.PI / 180) * rad).toFixed(1)}`;
  const rings = [190, 152, 112, 74, 40];
  rings.forEach((R, ri) => {
    const inner = rings[ri + 1] || 18, offset = ri % 2 ? step / 2 : 0, style = Math.floor(r() * 3);
    out += `<circle data-f="${id++}" r="${R}"/>`;
    for (let s = 0; s < slices; s++) {
      const a = s * step + offset, mid = (R + inner) / 2, half = step * (0.3 + r() * 0.02);
      if (style === 0) out += `<path data-f="p${ri}-${s}" d="M${pt(inner, a)}Q${pt(mid, a - half * 1.3)} ${pt(R - 3, a)}Q${pt(mid, a + half * 1.3)} ${pt(inner, a)}Z"/><circle data-f="q${ri}-${s}" transform="rotate(${a})" cy="${-mid}" r="${(R - inner) / 8}"/>`;
      else if (style === 1) out += `<path data-f="p${ri}-${s}" d="M${pt(inner, a - step / 2)}Q${pt(R + 4, a - step / 3)} ${pt(R - 3, a)}Q${pt(R + 4, a + step / 3)} ${pt(inner, a + step / 2)}Z"/><path data-f="q${ri}-${s}" d="M${pt(inner, a)}L${pt(mid, a - half / 2)}L${pt(R - 10, a)}L${pt(mid, a + half / 2)}Z"/>`;
      else out += `<path data-f="p${ri}-${s}" d="M${pt(mid, a - half)}L${pt(R - 2, a)}L${pt(mid, a + half)}L${pt(inner + 2, a)}Z"/><circle data-f="q${ri}-${s}" transform="rotate(${a + step / 2})" cy="${-mid}" r="${(R - inner) / 5}"/>`;
    }
  });
  return `<svg class="g-mandala" viewBox="-195 -195 390 390" role="img" aria-label="Mandala to color">${out}<circle data-f="c" r="18"/><circle data-f="d" r="8"/></svg>`;
}
function mandala(n = 0) {
  const key = 'fcc-mandala-' + n; let saved = {}, color = PAINT[0];
  try { saved = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
  app().innerHTML = `${back}${c.head('Game Room', 'Mandala coloring', 'Pick a color, then tap a shape. It saves on this phone.')}<div class="card"><div class="g-paints">${PAINT.map((p, i) => `<button type="button" data-paint="${p}" style="--p:${p}" class="${i ? '' : 'on'}" aria-label="${p === '#ffffff' ? 'Eraser' : 'Color ' + (i + 1)}"></button>`).join('')}</div>${mandalaSvg(n)}<p class="g-acts"><button type="button" class="g-btn" data-next>Next design</button><button type="button" class="g-btn" data-clear>Start over</button></p></div>`;
  const box = app().querySelector('.card');
  box.querySelectorAll('[data-f]').forEach(el => { if (saved[el.dataset.f]) el.style.fill = saved[el.dataset.f]; });
  box.onclick = e => {
    const p = e.target.closest('[data-paint]'), f = e.target.closest('[data-f]');
    if (p) { color = p.dataset.paint; box.querySelectorAll('[data-paint]').forEach(x => x.classList.toggle('on', x === p)); }
    else if (f) { f.style.fill = color; saved[f.dataset.f] = color; try { localStorage.setItem(key, JSON.stringify(saved)); } catch {} }
    else if (e.target.closest('[data-next]')) mandala((n + 1) % 6);
    else if (e.target.closest('[data-clear]') && confirm('Clear this design?')) { try { localStorage.removeItem(key); } catch {} mandala(n); }
  };
}

/* ---------- a match against a member ---------- */
async function match(id) {
  const list = await rpc('my_games').catch(() => null), g = list?.find(x => x.id === id);
  if (!g) { app().innerHTML = `${back}<div class="card empty">This match isn’t available.</div>`; return; }
  const me = c.user.id, them = '@' + g.other_name;
  app().innerHTML = `${back}${c.head('Game Room', NAMES[g.game], 'You vs ' + them)}<div class="card" data-board></div>${g.status === 'active' ? '<p><button type="button" class="g-btn" data-gresign>Forfeit this match</button></p>' : ''}`;
  const box = app().querySelector('[data-board]');
  const resign = app().querySelector('[data-gresign]');
  if (resign) resign.onclick = async () => { if (confirm('Forfeit? ' + them + ' will get the win.')) { await rpc('game_quit', { mid: id }).catch(fail); await match(id); } };
  const result = g.status === 'done' ? (g.winner === me ? 'You won' : g.winner ? them + ' won' : 'It’s a tie') : '';
  const again = `<button type="button" class="g-btn go" data-rematch>Rematch</button>`;
  const rematch = () => { const b = box.querySelector('[data-rematch]'); if (b) b.onclick = async () => { b.disabled = true; try { await rpc('game_challenge', { opponent: g.other_id, kind: g.game }); location.hash = '#games'; } catch (e) { b.disabled = false; fail(e); } }; };
  const watch = () => { const stamp = g.updated_at; poll(async () => { const now = (await rpc('my_games')).find(x => x.id === id); if (!now || now.updated_at !== stamp) await match(id); }, 4000); };
  clearInterval(timer);
  if (g.status === 'invited') {
    box.innerHTML = g.guest === me ? `<p>${E(them)} challenged you.</p><button type="button" class="primary" data-gyes="${id}">Play</button> <button type="button" class="g-btn" data-gno="${id}">No thanks</button>` : `<p>Waiting for ${E(them)} to accept. You’ll get a notification.</p>`;
    return watch();
  }
  const send = async (fn, args) => { box.style.pointerEvents = 'none'; await rpc(fn, args).catch(fail); box.style.pointerEvents = ''; if (location.hash === '#games/m-' + id) await match(id); };
  if (g.game === 'mancala') {
    const myTurn = g.status === 'active' && g.turn === me;
    box.innerHTML = `<p class="g-turn">${result ? `${E(result)}. ${again}` : myTurn ? 'Your turn' : E(them) + '’s turn'}</p>${g.state.pits ? mancalaHtml(g.state.pits, g.host === me ? 0 : 1, myTurn, them) : ''}`;
    box.onclick = e => { const b = e.target.closest('[data-pit]'); if (b) send('mancala_move', { mid: id, pit: +b.dataset.pit }); };
  } else if (g.game === 'cards') {
    const myTurn = g.status === 'active' && g.turn === me, hand = await rpc('cards_hand', { mid: id }).catch(() => null) || [];
    const note = myTurn && g.state.last === 'drew a card' ? them + ' drew a card' : '';
    box.innerHTML = `<p class="g-turn">${result ? `${E(result)}. ${again}` : myTurn ? 'Your turn' : E(them) + '’s turn'}</p>${g.state.top ? cardsHtml(hand, g.state.top, g.state.color, myTurn, them, g.state.counts?.[g.other_id] ?? 0, note) : ''}`;
    box.onclick = async e => {
      if (e.target.closest('[data-draw]')) return send('cards_play', { mid: id, idx: null });
      const b = e.target.closest('[data-card]'); if (!b) return;
      const i = +b.dataset.card, pick = hand[i][0] === 'w' ? await chooseColor(box) : undefined;
      if (pick !== null) send('cards_play', { mid: id, idx: i, pick: pick || null });
    };
  } else {
    const times = g.state.times || {}, mine = times[me], theirs = times[g.other_id];
    if (g.status === 'done' || mine) {
      box.innerHTML = `<p class="g-turn">${result ? `${E(result)}. ${again}` : `Your time: ${secsText(mine)}. Waiting on ${E(them)}.`}</p>${result ? `<p>You: <b>${mine ? secsText(mine) : 'no time'}</b><br>${E(them)}: <b>${theirs ? secsText(theirs) : 'no time'}</b></p>` : ''}`;
    } else {
      box.innerHTML = `<p>You both get the same puzzle. Fastest time wins. Your clock starts when you tap Start and keeps going if you leave.</p><button type="button" class="primary" data-go>Start</button>`;
      box.querySelector('[data-go]').onclick = async () => {
        try { await rpc('words_start', { mid: id }); } catch (e) { return fail(e); }
        clearInterval(timer);
        wordBoard(box, g.state.seed, async msg => { msg.textContent = 'Saving your time…'; try { await rpc('words_finish', { mid: id }); await match(id); } catch (e) { fail(e); } });
      };
    }
  }
  rematch();
  if (g.status === 'active' && (g.game === 'words' ? g.state.times?.[me] : g.turn !== me)) watch();
}

/* ---------- challenge buttons and forms ---------- */
document.addEventListener('click', async e => {
  if (!c?.user) return;
  const yes = e.target.closest('[data-gyes]'), no = e.target.closest('[data-gno]'), quit = e.target.closest('[data-gquit]'), open = e.target.closest('[data-gchallenge]');
  if (open) {
    const who = open.dataset.gchallenge, el = document.createElement('div'); el.className = 'g-pick';
    el.innerHTML = `<div class="card"><p>Challenge to what?</p>${['mancala', 'cards', 'words'].map(k => `<button type="button" class="primary" data-k="${k}">${k === 'words' ? 'Word search race' : NAMES[k]}</button>`).join('')}<button type="button" class="g-btn" data-k="">Cancel</button></div>`;
    el.onclick = async ev => {
      const b = ev.target.closest('[data-k]'); if (!b && ev.target !== el) return;
      el.remove(); if (!b?.dataset.k) return;
      try { const mid = await rpc('game_challenge', { opponent: who, kind: b.dataset.k }); location.hash = '#games/m-' + mid; } catch (err) { fail(err); }
    };
    return document.body.append(el);
  }
  const btn = yes || no || quit; if (!btn) return;
  btn.disabled = true;
  try {
    if (quit) await rpc('game_quit', { mid: quit.dataset.gquit });
    else await rpc('game_respond', { mid: (yes || no).dataset.gyes || (yes || no).dataset.gno, accept: !!yes });
    if (yes) { const to = '#games/m-' + yes.dataset.gyes; if (location.hash === to) await match(yes.dataset.gyes); else location.hash = to; }
    else if (location.hash === '#games') await lobby(); else location.hash = '#games';
  } catch (err) { btn.disabled = false; fail(err); }
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'g-find') return;
  e.preventDefault();
  const f = e.target, note = f.parentElement.querySelector('[role=status]'), name = f.elements.who.value.trim().replace(/^@/, '');
  const q = await c.db.from('profiles').select('id').ilike('username', name.replace(/[\\%_]/g, '\\$&')).maybeSingle();
  if (!q.data) { note.textContent = 'No member with that username.'; return; }
  try { await rpc('game_challenge', { opponent: q.data.id, kind: f.elements.game.value }); f.reset(); await lobby(); } catch (err) { note.textContent = err.message || 'Could not send that challenge.'; }
});

function games(ctx, id) {
  c = ctx; stop();
  if (!c.user) { c.app.innerHTML = c.head('Fun', 'Game Room', 'Members only.') + c.gate('play'); return; }
  if (id?.startsWith('m-')) return match(id.slice(2));
  return ({ words, cross, mancala, cards, mandala: () => mandala() }[id] || lobby)();
}
(window.fccRoutes ||= {}).games = games;

const after = window.fccAfter;
window.fccAfter = async ctx => {
  await after?.(ctx); c = ctx;
  const [page, id] = location.hash.slice(1).split('/');
  if (page === 'profile' && ctx.user && id && id !== 'me' && id !== ctx.user.id && !id.startsWith('f1000000-') && !ctx.app.querySelector('[data-gchallenge]'))
    ctx.app.querySelector('.card')?.insertAdjacentHTML('beforeend', `<button type="button" class="g-btn go g-wide" data-gchallenge="${E(id)}">Challenge to a game</button>`);
};
})();
