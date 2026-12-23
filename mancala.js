/* Mancala on a wooden board with glass stones that travel pit to pit */
(() => {
const W = 300, H = 540;
const PIT = i => i === 6 ? null : i;
const HUES = ['#2f9e8f', '#3d6fd6', '#c8453c', '#d99a1c', '#7a4fc4', '#2e8b4a'];
/* where pit i sits for the player on side 0 or 1 (their row is on the right, their store at the bottom) */
function spot(i, side) {
  const j = (i - side * 7 + 14) % 14;
  if (j === 6) return { x: 150, y: 494, store: true };
  if (j === 13) return { x: 150, y: 46, store: true };
  return j < 6 ? { x: 201, y: 118 + j * 61 } : { x: 99, y: 118 + (12 - j) * 61 };
}
const wood = () => {
  const pit = (x, y) => `<ellipse cx="${x}" cy="${y + 2}" rx="33" ry="29" fill="#f0c98a" opacity=".55"/><ellipse cx="${x}" cy="${y}" rx="33" ry="28" fill="url(#p)"/>`;
  const store = y => `<rect x="42" y="${y - 31}" width="216" height="66" rx="33" fill="#f0c98a" opacity=".55"/><rect x="42" y="${y - 33}" width="216" height="64" rx="32" fill="url(#p)"/>`;
  let pits = ''; for (let k = 0; k < 6; k++) pits += pit(99, 118 + k * 61) + pit(201, 118 + k * 61);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 2}" height="${H * 2}" viewBox="0 0 ${W} ${H}"><defs>
<filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.09 0.006" numOctaves="4" seed="8"/><feColorMatrix values="0 0 0 0 0.25 0 0 0 0 0.11 0 0 0 0 0.02 0 0 0 1.5 -0.55"/></filter>
<linearGradient id="w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5326"/><stop offset=".22" stop-color="#c4874a"/><stop offset=".5" stop-color="#b0723a"/><stop offset=".78" stop-color="#c78b4e"/><stop offset="1" stop-color="#7d4a21"/></linearGradient>
<radialGradient id="p" cx=".5" cy=".62" r=".62"><stop offset="0" stop-color="#9a6231"/><stop offset=".7" stop-color="#70421c"/><stop offset="1" stop-color="#3d200b"/></radialGradient>
<clipPath id="c"><rect x="4" y="2" width="292" height="534" rx="46"/></clipPath></defs>
<rect x="4" y="6" width="292" height="534" rx="46" fill="#4a2a10"/><rect x="4" y="2" width="292" height="534" rx="46" fill="url(#w)"/>
<g clip-path="url(#c)"><rect width="${W}" height="${H}" filter="url(#g)"/></g>
<rect x="10" y="8" width="280" height="522" rx="41" fill="none" stroke="#f3d29a" stroke-width="2" opacity=".55"/><rect x="14" y="12" width="272" height="514" rx="38" fill="none" stroke="#5a3214" stroke-width="1.5" opacity=".7"/>
${store(46)}${store(494)}${pits}</svg>`;
  return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
};
let bg;
/* fixed resting places so stones pile like real ones */
function rest(p, n) {
  if (p.store) { const col = n % 12, row = Math.floor(n / 12); return { x: p.x - 82 + col * 15 + (row % 2) * 7, y: p.y - 12 + (col % 3) * 9 + (row % 3) * 4 }; }
  if (n === 0) return { x: p.x - 7, y: p.y + 2 };
  const a = n * 2.4, r = Math.min(17, 6 + 3.4 * Math.sqrt(n));
  return { x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r * .8 + 1 };
}
const seen = new Map();
/* the turns that lead from one board to another, so an opponent's move can be replayed */
function path(from, to, sow) {
  const same = (a, b) => a.every((v, i) => v === b[i]);
  const dfs = (p, depth) => {
    for (const side of [0, 1]) for (let k = 0; k < 6; k++) {
      if (!p[side * 7 + k]) continue;
      const r = sow(p, side, k), step = [{ side, k }];
      if (same(r.p, to)) return step;
      if (depth > 1 && r.again) { const rest = dfs(r.p, depth - 1); if (rest) return step.concat(rest); }
    }
    return null;
  };
  return dfs(from, 3);
}
/* box gets the board. o = { pits, side, them, key, sow, onPick } ; returns a promise that ends with the animation */
function mount(box, o) {
  bg ||= wood();
  const side = o.side, prev = seen.get(o.key);
  seen.set(o.key, o.pits.slice());
  const moves = prev && prev.some((v, i) => v !== o.pits[i]) ? path(prev, o.pits, o.sow) : null;
  let now = (moves ? prev : o.pits).slice(), busy = !!moves;
  box.innerHTML = `<div class="mc" style='background-image:${bg}'><span class="mc-name mc-top">${o.them}</span><span class="mc-name mc-bot">You</span></div><p class="mini">Your pits are on the right and your store is at the bottom. End in your store to go again. End in your own empty pit to capture the stones across from it.</p>`;
  const board = box.firstChild, at = (el, x, y, extra = '') => { el.style.left = x / W * 100 + '%'; el.style.top = y / H * 100 + '%'; };
  const pits = Array.from({ length: 14 }, () => []), labels = [], buttons = [];
  let made = 0;
  const stone = () => { const s = document.createElement('i'); s.className = 'mc-stone'; s.style.setProperty('--c', HUES[made++ % HUES.length]); board.append(s); return s; };
  now.forEach((n, i) => { const p = spot(i, side); for (let k = 0; k < n; k++) { const s = stone(), q = rest(p, k); at(s, q.x, q.y); pits[i].push(s); } });
  for (let i = 0; i < 14; i++) {
    const p = spot(i, side), mine = i >= side * 7 && i < side * 7 + 6, l = document.createElement('b');
    l.className = 'mc-n'; at(l, p.store ? 276 : p.x > 150 ? 263 : 37, p.y); board.append(l); labels[i] = l;
    if (mine) { const b = document.createElement('button'); b.type = 'button'; b.className = 'mc-hit'; at(b, p.x, p.y); b.setAttribute('aria-label', 'Your pit ' + (i - side * 7 + 1)); b.onclick = () => { if (!busy && o.onPick && pits[i].length) { buttons.forEach(x => x.classList.remove('can')); o.onPick(i - side * 7); } }; board.append(b); buttons.push(b); b.dataset.i = i; }
  }
  const count = i => { labels[i].textContent = pits[i].length; labels[i].classList.remove('bump'); void labels[i].offsetWidth; labels[i].classList.add('bump'); };
  for (let i = 0; i < 14; i++) labels[i].textContent = pits[i].length;
  const ready = () => { busy = false; if (o.onPick) buttons.forEach(b => b.classList.toggle('can', pits[+b.dataset.i].length > 0)); };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const fly = (s, to, ms, delay, glow) => {
    const q = rest(spot(to, side), pits[to].length); pits[to].push(s);
    const x0 = s.style.left, y0 = s.style.top, x1 = q.x / W * 100 + '%', y1 = q.y / H * 100 + '%';
    s.style.zIndex = 5;
    const mid = { left: `calc((${x0} + ${x1}) / 2)`, top: `calc((${y0} + ${y1}) / 2 - 4%)`, transform: 'translate(-50%,-50%) scale(1.7)', filter: glow ? 'drop-shadow(0 0 7px #ffd75e)' : 'drop-shadow(0 10px 5px rgba(0,0,0,.45))' };
    const a = s.animate?.([{ left: x0, top: y0, transform: 'translate(-50%,-50%) scale(1)' }, mid, { left: x1, top: y1, transform: 'translate(-50%,-50%) scale(1)' }], { duration: ms, delay, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'backwards' });
    s.style.left = x1; s.style.top = y1;
    return (a ? a.finished.catch(() => {}) : Promise.resolve()).then(() => { s.style.zIndex = ''; count(to); });
  };
  async function play({ side: who, k }) {
    const from = who * 7 + k, skip = who ? 6 : 13, store = who * 7 + 6, hand = pits[from].splice(0);
    if (!hand.length) return;
    hand.forEach(s => s.classList.add('lift')); count(from); await wait(260);
    let i = from; const flights = [];
    hand.forEach((s, n) => { i = (i + 1) % 14; if (i === skip) i = (i + 1) % 14; flights.push(fly(s, i, 460, n * 210)); setTimeout(() => s.classList.remove('lift'), n * 210 + 460); });
    await Promise.all(flights);
    const take = async (list, glow) => { const all = []; list.forEach(j => pits[j].splice(0).forEach(s => all.push(s))); list.forEach(count); await Promise.all(all.map((s, n) => fly(s, store, 620, n * 70, glow))); };
    if (i !== store && i >= who * 7 && i < who * 7 + 6 && pits[i].length === 1 && pits[12 - i].length) { await wait(180); await take([i, 12 - i], true); }
    const left = s => pits.slice(s * 7, s * 7 + 6).some(p => p.length);
    if (!left(0) || !left(1)) for (const s of [0, 1]) { const all = []; for (let j = s * 7; j < s * 7 + 6; j++) pits[j].splice(0).forEach(x => all.push([x, j])); all.forEach(([, j]) => count(j)); await Promise.all(all.map(([x], n) => fly(x, s * 7 + 6, 550, n * 60))); }
  }
  if (!moves) { ready(); return Promise.resolve(); }
  return (async () => { await wait(250); for (const m of moves) { if (!board.isConnected) return; await play(m); await wait(200); } ready(); })();
}
window.fccMancala = { mount, forget: key => seen.delete(key), path };
})();
