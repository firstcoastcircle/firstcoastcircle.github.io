/* Battle games you take turns at: 8-ball pool and cup pong */
(() => {
const set = (s, i, ch) => s.slice(0, i) + ch + s.slice(i + 1);
const other = s => s === 'h' ? 'g' : 'h';
const wait = ms => new Promise(r => setTimeout(r, ms));
const seenGet = k => { try { return +localStorage.getItem('fcc-seen-' + k) || 0; } catch { return 0; } };
const seenSet = (k, n) => { try { localStorage.setItem('fcc-seen-' + k, n); } catch {} };
const animate = (ms, step) => new Promise(done => { const t0 = performance.now(); const f = now => { const t = Math.min(1, (now - t0) / ms); step(t); t < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
function canvas(box, w, h, cls) {
  const el = document.createElement('canvas'), d = Math.min(3, devicePixelRatio || 1);
  el.width = w * d; el.height = h * d; el.className = cls; box.append(el);
  const x = el.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0);
  const at = e => { const r = el.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * w, y: (e.clientY - r.top) / r.height * h }; };
  return { el, x, at, d };
}
const circle = (x, cx, cy, r, fill) => { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = fill; x.fill(); };
const oval = (x, cx, cy, rx, ry, fill) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fillStyle = fill; x.fill(); };

/* ---------- 8-ball pool ---------- */
const PW = 280, PH = 540, R = 9, RAIL = 22, POCKETS = [[0, 0], [PW, 0], [0, PH / 2], [PW, PH / 2], [0, PH], [PW, PH]];
const BALL = ['#fdfdf6', '#f2b90f', '#1f55c4', '#d5292b', '#5d2d91', '#ee6a12', '#127a48', '#861c2e', '#141414'];
const kind = n => n === 8 ? 'eight' : n < 8 ? 'solid' : 'stripe';
function rack() {
  const b = Array(16).fill(null); b[0] = [140, 405];
  [[1], [9, 2], [10, 8, 3], [11, 7, 14, 4], [5, 13, 15, 6, 12]].forEach((row, i) => row.forEach((n, j) => { b[n] = [140 + (j - i / 2) * (2 * R + .4), 150 - i * (2 * R * .87 + .3)]; }));
  return b;
}
function world(balls, ang, power) {
  const w = balls.map((p, n) => p && { n, x: p[0], y: p[1], vx: 0, vy: 0 }), v = 150 + power * 1350;
  w[0].vx = Math.cos(ang) * v; w[0].vy = Math.sin(ang) * v;
  return { w, potted: [], first: null, hits: [] };
}
function step(s, dt) {
  let moving = false; const w = s.w;
  for (const b of w) {
    if (!b || b.out) continue;
    const v = Math.hypot(b.vx, b.vy); if (!v) continue;
    const nv = Math.max(0, v - (110 + v * .55) * dt);
    b.vx *= nv / v; b.vy *= nv / v;
    if (nv < 3) b.vx = b.vy = 0; else moving = true;
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (POCKETS.some(([px, py]) => Math.hypot(b.x - px, b.y - py) < 17.5)) { b.out = true; s.potted.push(b.n); continue; }
    const mouth = POCKETS.some(([px, py]) => Math.hypot(b.x - px, b.y - py) < 23);
    if (!mouth || b.x < 0 || b.x > PW || b.y < 0 || b.y > PH) {
      if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx) * .8; } if (b.x > PW - R) { b.x = PW - R; b.vx = -Math.abs(b.vx) * .8; }
      if (b.y < R) { b.y = R; b.vy = Math.abs(b.vy) * .8; } if (b.y > PH - R) { b.y = PH - R; b.vy = -Math.abs(b.vy) * .8; }
    }
  }
  for (let i = 0; i < 16; i++) for (let j = i + 1; j < 16; j++) {
    const a = w[i], b = w[j]; if (!a || !b || a.out || b.out) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= 2 * R || !d) continue;
    const nx = dx / d, ny = dy / d, push = (2 * R - d) / 2;
    a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
    const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (rel > 0) { const k = rel * .975; a.vx -= k * nx; a.vy -= k * ny; b.vx += k * nx; b.vy += k * ny; if (i === 0 && s.first === null) s.first = j; moving = true; }
  }
  return moving;
}
const after = s => s.w.map(b => b && !b.out ? [Math.round(b.x * 100) / 100, Math.round(b.y * 100) / 100] : null);
function freeSpot(balls, want) {
  for (let k = 0; k < 400; k++) {
    const a = k * 2.4, d = 3 * Math.sqrt(k), x = Math.max(R, Math.min(PW - R, want[0] + Math.cos(a) * d)), y = Math.max(R, Math.min(PH - R, want[1] + Math.sin(a) * d));
    if (balls.every((p, n) => !n || !p || Math.hypot(p[0] - x, p[1] - y) > 2 * R + .5) && POCKETS.every(([px, py]) => Math.hypot(px - x, py - y) > 24)) return [x, y];
  }
  return want;
}
const left = (balls, g) => balls.filter((p, n) => p && n && kind(n) === g).length;
/* one shot under the rules; returns the new state plus again / result */
function shoot(st, side, { ang, power, cue }) {
  const from = st.balls.slice(); if (st.hand && cue) from[0] = cue;
  const s = world(from, ang, power); let n = 0; while (step(s, 1 / 240) && n++ < 6000);
  const balls = after(s), mine = st.groups[side] || null, scratch = s.potted.includes(0), eight = s.potted.includes(8);
  const cleared = mine && !left(from, mine);
  const wrong = s.first !== null && (mine ? (cleared ? s.first !== 8 : kind(s.first) !== mine) : s.first === 8);
  const foul = scratch || s.first === null || wrong;
  let groups = { ...st.groups }, again = false, result = null, note = foul ? (scratch ? 'Scratch' : s.first === null ? 'Missed every ball' : 'Hit the wrong ball first') : '';
  if (eight) result = cleared && !foul ? 'win' : 'loss';
  else {
    const first = s.potted.find(b => b);
    if (!mine && !foul && first) { groups = { [side]: kind(first), [other(side)]: kind(first) === 'solid' ? 'stripe' : 'solid' }; again = true; }
    else if (mine && !foul && s.potted.some(b => b && kind(b) === mine)) again = true;
  }
  if (scratch) balls[0] = freeSpot(balls, [140, 405]);
  return { s: { balls, from, ang, power, groups, hand: foul && !result, note, by: side, n: (st.n || 0) + 1 }, again, result, win: result ? (result === 'win' ? side : other(side)) : null, over: !!result, move: { from, ang, power, balls, groups, again, hand: foul && !result, result, note } };
}
function tableArt(x) {
  const W = PW + 2 * RAIL, H = PH + 2 * RAIL, rr = (a, b, c, d, r, f) => { x.beginPath(); x.roundRect(a, b, c, d, r); x.fillStyle = f; x.fill(); };
  const wood = x.createLinearGradient(0, 0, W, 0); ['#4d250f', '#8a4a22', '#6d3717', '#8a4a22', '#4d250f'].forEach((c, i) => wood.addColorStop(i / 4, c));
  rr(0, 0, W, H, 26, wood);
  x.strokeStyle = 'rgba(255,215,160,.18)'; x.lineWidth = 1;
  for (let i = 0; i < 26; i++) { x.beginPath(); x.moveTo(i * 13, 0); x.bezierCurveTo(i * 13 + 8, H / 3, i * 13 - 8, H * .66, i * 13 + 3, H); x.stroke(); }
  rr(RAIL - 8, RAIL - 8, PW + 16, PH + 16, 12, '#0c5c43');
  const felt = x.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, H * .6); felt.addColorStop(0, '#19a074'); felt.addColorStop(1, '#0f6f52');
  rr(RAIL, RAIL, PW, PH, 4, felt);
  x.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 2600; i++) x.fillRect(RAIL + (i * 97.3) % PW, RAIL + (i * 57.9) % PH, 1, 1);
  x.strokeStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.moveTo(RAIL, RAIL + 405); x.lineTo(RAIL + PW, RAIL + 405); x.stroke();
  for (const [px, py] of POCKETS) { circle(x, RAIL + px, RAIL + py, 18.5, '#c9a45a'); circle(x, RAIL + px, RAIL + py, 16, '#060606'); }
  x.fillStyle = '#f3e2bd'; for (const t of [.125, .25, .375, .625, .75, .875]) { circle(x, 11, RAIL + PH * t, 2.2, '#f3e2bd'); circle(x, W - 11, RAIL + PH * t, 2.2, '#f3e2bd'); }
  for (const t of [.25, .5, .75]) { circle(x, RAIL + PW * t, 11, 2.2, '#f3e2bd'); circle(x, RAIL + PW * t, H - 11, 2.2, '#f3e2bd'); }
}
function ball(x, n, px, py, r = R) {
  oval(x, px + 2.5, py + 3.5, r, r * .85, 'rgba(0,0,0,.35)');
  x.save(); x.beginPath(); x.arc(px, py, r, 0, 7); x.clip();
  x.fillStyle = n > 8 ? '#f7f3e6' : BALL[n]; x.fillRect(px - r, py - r, 2 * r, 2 * r);
  if (n > 8) { x.fillStyle = BALL[n - 8]; x.fillRect(px - r, py - r * .6, 2 * r, r * 1.2); }
  const g = x.createRadialGradient(px - r * .4, py - r * .45, r * .1, px, py, r * 1.1); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.35, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)');
  x.fillStyle = g; x.fillRect(px - r, py - r, 2 * r, 2 * r); x.restore();
  if (n) { circle(x, px, py, r * .5, '#fff'); x.fillStyle = '#111'; x.font = `700 ${r * .72}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, px, py + .5); }
  circle(x, px - r * .38, py - r * .42, r * .17, 'rgba(255,255,255,.85)');
}
function poolView(box, o) {
  const st = o.st, side = o.side, W = PW + 2 * RAIL, H = PH + 2 * RAIL;
  const mine = st.groups[side], info = document.createElement('p'); info.className = 'a-info'; box.append(info);
  const dots = (g, balls) => g ? balls.map((p, n) => p && n && kind(n) === g ? `<i class="a-pip${n > 8 ? ' stripe' : ''}" style="--c:${BALL[n > 8 ? n - 8 : n]}">${n}</i>` : '').join('') || '<i class="a-pip" style="--c:#111">8</i>' : '';
  const label = balls => info.innerHTML = mine ? `<span>You: ${mine}s ${dots(mine, balls)}</span>` : '<span>Open table. Sink a ball to claim solids or stripes.</span>';
  const cv = canvas(box, W, H, 'a-pool'), x = cv.x, table = document.createElement('canvas');
  table.width = cv.el.width; table.height = cv.el.height; const tx = table.getContext('2d'); tx.setTransform(cv.d, 0, 0, cv.d, 0, 0); tableArt(tx);
  const hint = document.createElement('p'); hint.className = 'mini'; box.append(hint);
  let balls = st.balls.map(p => p && p.slice()), aim = null, placing = false, busy = true, cue = null;
  const paint = (list, stick) => {
    x.drawImage(table, 0, 0, W, H);
    if (aim && aim.power > .05) {
      const [cx, cy] = list[0], dx = Math.cos(aim.ang), dy = Math.sin(aim.ang); let far = 600;
      list.forEach((p, n) => { if (!n || !p) return; const rx = p[0] - cx, ry = p[1] - cy, along = rx * dx + ry * dy, off = Math.abs(rx * dy - ry * dx); if (along > 0 && off < 2 * R) far = Math.min(far, along - Math.sqrt(4 * R * R - off * off)); });
      for (const [lim, o1, k] of [[PW - R, cx, dx], [R, cx, dx], [PH - R, cy, dy], [R, cy, dy]]) { const t = (lim - o1) / k; if (t > 0) far = Math.min(far, t); }
      x.setLineDash([5, 5]); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(RAIL + cx, RAIL + cy); x.lineTo(RAIL + cx + dx * far, RAIL + cy + dy * far); x.stroke(); x.setLineDash([]);
      x.beginPath(); x.arc(RAIL + cx + dx * far, RAIL + cy + dy * far, R, 0, 7); x.stroke();
    }
    list.forEach((p, n) => p && ball(x, n, RAIL + p[0], RAIL + p[1]));
    if (stick) {
      const [cx, cy] = list[0]; x.save(); x.translate(RAIL + cx, RAIL + cy); x.rotate(stick.ang);
      const s = -R - 3 - stick.pull; const g = x.createLinearGradient(s - 190, 0, s, 0); g.addColorStop(0, '#3b1d0c'); g.addColorStop(.35, '#3b1d0c'); g.addColorStop(.36, '#d9a35b'); g.addColorStop(1, '#f0cf93');
      x.fillStyle = g; x.beginPath(); x.moveTo(s - 190, -4.5); x.lineTo(s, -2.2); x.lineTo(s, 2.2); x.lineTo(s - 190, 4.5); x.fill();
      x.fillStyle = '#f7f3e6'; x.fillRect(s - 6, -2.3, 4, 4.6); x.fillStyle = '#2b6fd6'; x.fillRect(s - 2, -2.2, 2, 4.4); x.restore();
    }
    if (aim) { x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(W - 14, H / 2 - 80, 7, 160); x.fillStyle = `hsl(${120 - aim.power * 120} 85% 52%)`; x.fillRect(W - 14, H / 2 + 80 - 160 * aim.power, 7, 160 * aim.power); }
  };
  const roll = async (from, ang, power) => {
    await animate(420, t => paint(from, { ang, pull: t < .7 ? 8 + power * 50 * (t / .7) : (8 + power * 50) * (1 - (t - .7) / .3) }));
    const s = world(from, ang, power), sinking = []; let t0 = performance.now(), n = 0;
    await new Promise(done => {
      const f = now => {
        let k = Math.min(20, Math.max(1, Math.round((now - t0) / 1000 * 240))); t0 = now; let moving = true;
        while (k-- && moving) { const before = s.potted.length; moving = step(s, 1 / 240) && n++ < 6000; if (s.potted.length > before) for (const id of s.potted.slice(before)) { const b = s.w[id]; const [px, py] = POCKETS.reduce((a, p) => Math.hypot(b.x - p[0], b.y - p[1]) < Math.hypot(b.x - a[0], b.y - a[1]) ? p : a); sinking.push({ id, px, py, t: now }); } }
        paint(after(s));
        for (const p of sinking) { const q = (now - p.t) / 350; if (q < 1) { ball(x, p.id, RAIL + p.px, RAIL + p.py, R * (1 - q * .8)); x.strokeStyle = `rgba(255,220,120,${1 - q})`; x.lineWidth = 2; x.beginPath(); x.arc(RAIL + p.px, RAIL + p.py, 14 + q * 16, 0, 7); x.stroke(); } }
        moving || sinking.some(p => now - p.t < 350) ? requestAnimationFrame(f) : done();
      };
      requestAnimationFrame(f);
    });
  };
  const ready = () => {
    busy = false; label(balls);
    hint.textContent = o.canPlay ? (st.hand ? 'Ball in hand: drag the white ball anywhere, then pull back to shoot.' : 'Put your finger on the table, pull back away from where you want to shoot, and let go.') : '';
    paint(balls, o.canPlay ? { ang: -Math.PI / 2, pull: 6 } : null);
  };
  let start = null;
  cv.el.onpointerdown = e => {
    if (busy || !o.canPlay) return; const p = cv.at(e); cv.el.setPointerCapture(e.pointerId);
    if (st.hand && Math.hypot(p.x - RAIL - balls[0][0], p.y - RAIL - balls[0][1]) < 26) placing = true; else start = p;
  };
  cv.el.onpointermove = e => {
    if (busy) return; const p = cv.at(e);
    if (placing) { cue = balls[0] = freeSpot(balls, [p.x - RAIL, p.y - RAIL]); return paint(balls); }
    if (!start) return; const dx = start.x - p.x, dy = start.y - p.y, len = Math.hypot(dx, dy);
    aim = { ang: Math.atan2(dy, dx), power: Math.min(1, len / 170) }; paint(balls, { ang: aim.ang, pull: 6 + aim.power * 55 });
  };
  cv.el.onpointerup = cv.el.onpointercancel = e => {
    placing = false; const a = aim; aim = null; start = null;
    if (busy || !o.canPlay) return;
    if (!a || a.power < .08 || e.type === 'pointercancel') return paint(balls, { ang: -Math.PI / 2, pull: 6 });
    busy = true; const from = balls.slice();
    roll(from, a.ang, a.power).then(() => o.move({ ang: a.ang, power: a.power, cue }));
  };
  const replay = st.n && st.from && st.by !== side && seenGet(o.key) < st.n;
  seenSet(o.key, st.n || 0);
  label(replay ? st.from : balls);
  if (replay) { info.innerHTML = `<span>${o.them} is shooting…</span>`; paint(st.from); return wait(500).then(() => roll(st.from, st.ang, st.power)).then(() => { ready(); if (st.note) hint.textContent = st.note + '. ' + hint.textContent; }); }
  ready(); if (st.note) hint.textContent = st.note + '. ' + hint.textContent;
  return Promise.resolve();
}
function poolBot(st, side) {
  const balls = st.balls.slice(), mine = st.groups[side];
  if (st.hand) balls[0] = freeSpot(balls, [60 + Math.random() * 160, 300 + Math.random() * 180]);
  let targets = balls.map((p, n) => p && n ? n : 0).filter(n => n && (mine ? (left(balls, mine) ? kind(n) === mine : n === 8) : n !== 8));
  const [cx, cy] = balls[0]; let best = null;
  const blocked = (ax, ay, bx, by, skip) => balls.some((p, n) => { if (!p || !n || n === skip) return false; const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - ax - dx * t, p[1] - ay - dy * t) < 2 * R - 1; });
  for (const n of targets) for (const [px, py] of POCKETS) {
    const [bx, by] = balls[n], d2 = Math.hypot(px - bx, py - by), gx = bx - (px - bx) / d2 * 2 * R, gy = by - (py - by) / d2 * 2 * R, d1 = Math.hypot(gx - cx, gy - cy);
    const cut = Math.acos(Math.max(-1, Math.min(1, ((gx - cx) * (px - bx) + (gy - cy) * (py - by)) / (d1 * d2 || 1))));
    if (cut > 1.2 || blocked(cx, cy, gx, gy, n) || blocked(bx, by, px, py, n)) continue;
    const score = cut * 250 + d1 + d2; if (!best || score < best.score) best = { score, ang: Math.atan2(gy - cy, gx - cx), power: Math.min(.85, .22 + (d1 + d2) / 1100 + cut * .15) };
  }
  if (!best) { const n = targets[0] || 8, p = balls[n] || [140, 150]; best = { ang: Math.atan2(p[1] - cy, p[0] - cx), power: .5 }; }
  return { ang: best.ang + (Math.random() - .5) * .045, power: best.power, cue: st.hand ? balls[0] : null };
}

/* ---------- cup pong ---------- */
const CUPS = [[106, 96], [150, 96], [194, 96], [128, 130], [172, 130], [150, 164]];
function pongThrow(st, side, { cup, x, y }) {
  const foe = other(side), cups = { ...st.cups }; let throws = st.throws, hits = st.hits;
  const hit = cup != null && cups[foe][cup] === '1';
  if (hit) { cups[foe] = set(cups[foe], cup, '0'); hits++; }
  throws--; const log = (st.by === side ? st.log : []).concat([{ x, y, cup: hit ? cup : null }]).slice(-6);
  const over = !cups[foe].includes('1'); let again = throws > 0;
  if (!throws) { if (hits === 2) again = true; throws = 2; hits = 0; }
  return { s: { cups, throws, hits, log, by: side, n: (st.n || 0) + 1 }, again, over, win: over ? side : null };
}
function drawCup(x, cx, cy, alpha = 1, sink = 0) {
  x.save(); x.globalAlpha = alpha; const y = cy + sink;
  oval(x, cx + 5, y + 36, 17, 7, 'rgba(0,0,0,.28)');
  const g = x.createLinearGradient(cx - 20, 0, cx + 20, 0); g.addColorStop(0, '#7d0f14'); g.addColorStop(.35, '#e8323a'); g.addColorStop(.5, '#ff6a6f'); g.addColorStop(.75, '#c81e27'); g.addColorStop(1, '#6b0a0f');
  x.fillStyle = g; x.beginPath(); x.moveTo(cx - 20, y); x.lineTo(cx - 14, y + 34); x.quadraticCurveTo(cx, y + 41, cx + 14, y + 34); x.lineTo(cx + 20, y); x.fill();
  x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 1.5; for (const h of [12, 24]) { x.beginPath(); x.ellipse(cx, y + h, 20 - h * .17, 8, 0, .25, Math.PI - .25); x.stroke(); }
  oval(x, cx, y, 20, 10, '#f6f4ef'); oval(x, cx, y + 1, 17, 8, '#8e1218'); oval(x, cx, y + 3, 15, 6, '#d99b2b'); oval(x, cx - 4, y + 2, 5, 2, 'rgba(255,240,190,.8)');
  x.restore();
}
function pongBall(x, px, py, r) {
  const g = x.createRadialGradient(px - r * .4, py - r * .4, 1, px, py, r); g.addColorStop(0, '#fff'); g.addColorStop(.7, '#f3efe6'); g.addColorStop(1, '#b9b2a2');
  circle(x, px, py, r, g);
}
function pongView(box, o) {
  const st = o.st, side = o.side, info = document.createElement('p'); info.className = 'a-info'; box.append(info);
  const cv = canvas(box, 300, 470, 'a-pong'), x = cv.x, hint = document.createElement('p'); hint.className = 'mini'; box.append(hint);
  const replay = st.n && st.by && st.by !== side && seenGet(o.key) < st.n; seenSet(o.key, st.n || 0);
  const count = s => [...s].filter(c => c === '1').length;
  const label = () => info.innerHTML = `<span>Their cups: <b>${count(st.cups[other(side)])}</b></span><span>Your cups: <b>${count(st.cups[side])}</b></span>`;
  let target = other(side), up = st.cups[target], drag = null, busy = true;
  const scene = (ballAt, gone) => {
    const bg = x.createLinearGradient(0, 0, 0, 470); bg.addColorStop(0, '#171a2c'); bg.addColorStop(1, '#2c2140'); x.fillStyle = bg; x.fillRect(0, 0, 300, 470);
    const t = x.createLinearGradient(40, 0, 260, 0); t.addColorStop(0, '#8a5a30'); t.addColorStop(.5, '#c89055'); t.addColorStop(1, '#8a5a30');
    x.fillStyle = t; x.beginPath(); x.moveTo(52, 50); x.lineTo(248, 50); x.lineTo(298, 470); x.lineTo(2, 470); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3; x.beginPath(); x.moveTo(62, 60); x.lineTo(238, 60); x.lineTo(284, 462); x.lineTo(16, 462); x.closePath(); x.stroke();
    x.strokeStyle = 'rgba(60,30,8,.25)'; x.lineWidth = 1; for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo(52 + i * 24.5, 50); x.lineTo(2 + i * 37, 470); x.stroke(); }
    CUPS.forEach(([cx, cy], i) => { if (gone?.i === i) drawCup(x, cx, cy, 1 - gone.t, gone.t * 16); else if (up[i] === '1') drawCup(x, cx, cy); });
    if (ballAt) { oval(x, ballAt.x, ballAt.gy + 6, ballAt.r * .9, ballAt.r * .4, 'rgba(0,0,0,.3)'); pongBall(x, ballAt.x, ballAt.y, ballAt.r); }
    if (drag) { x.setLineDash([4, 6]); x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 2; x.beginPath(); x.moveTo(150, 420); x.lineTo(150 + drag.dx * .7, 420 + drag.dy * .7); x.stroke(); x.setLineDash([]); }
  };
  const rest = () => scene(o.canPlay ? { x: 150, y: 420, gy: 420, r: 13 } : null);
  const flight = async ({ x: tx, y: ty, cup }) => {
    const miss = cup == null;
    await animate(720, t => { const gy = 420 + (ty - 420) * t; scene({ x: 150 + (tx - 150) * t, y: gy - Math.sin(t * Math.PI) * 170, gy, r: 13 - 5 * t }); });
    if (miss) { const bx = tx + (tx - 150) * .35; await animate(480, t => { const gy = ty - 46 * t; scene({ x: tx + (bx - tx) * t, y: gy - Math.abs(Math.sin(t * Math.PI * 2)) * 34 * (1 - t), gy, r: 8 }); }); }
    else {
      const [cx, cy] = CUPS[cup];
      await animate(520, t => { scene(); for (let k = 0; k < 14; k++) { const a = -Math.PI * (k + .5) / 14, d = 10 + t * (34 + k % 3 * 14); circle(x, cx + Math.cos(a) * d, cy + Math.sin(a) * d + t * t * 40, 3.4 * (1 - t), '#ffd978'); } x.fillStyle = `rgba(255,255,255,${1 - t})`; x.font = '800 24px sans-serif'; x.textAlign = 'center'; x.fillText('SPLASH!', 150, 230 - t * 20); });
      await animate(380, t => scene(null, { i: cup, t }));
      up = set(up, cup, '0');
    }
  };
  const ready = () => { busy = false; target = other(side); up = st.cups[target]; label(); rest(); hint.textContent = o.canPlay ? `${st.throws} ${st.throws === 1 ? 'ball' : 'balls'} left. Swipe up from the ball to throw. Sink both and you get them back.` : ''; };
  let start = null;
  cv.el.onpointerdown = e => { if (busy || !o.canPlay) return; start = cv.at(e); cv.el.setPointerCapture(e.pointerId); };
  cv.el.onpointermove = e => { if (!start || busy) return; const p = cv.at(e); drag = { dx: p.x - start.x, dy: p.y - start.y }; rest(); };
  cv.el.onpointerup = cv.el.onpointercancel = e => {
    const d = drag; drag = null; start = null; if (busy || !o.canPlay) return;
    if (!d || d.dy > -30 || e.type === 'pointercancel') return rest();
    busy = true;
    const tx = Math.max(10, Math.min(290, 150 + d.dx * 1.9 + (Math.random() - .5) * 7)), ty = Math.max(30, Math.min(400, 420 + d.dy * 1.9 + (Math.random() - .5) * 9));
    let cup = null, near = 18; CUPS.forEach(([cx, cy], i) => { const q = Math.hypot(tx - cx, (ty - cy) * 1.1); if (up[i] === '1' && q < near) { near = q; cup = i; } });
    const m = { x: cup == null ? tx : CUPS[cup][0], y: cup == null ? ty : CUPS[cup][1], cup };
    flight(m).then(() => o.move(m));
  };
  label();
  if (replay) {
    target = side; up = st.cups[side]; for (const t of st.log) if (t.cup != null) up = set(up, t.cup, '1');
    info.innerHTML = `<span>${o.them} is throwing at your cups…</span>`; scene();
    return (async () => { await wait(500); for (const t of st.log) { await flight(t); await wait(250); } ready(); })();
  }
  ready(); return Promise.resolve();
}
function pongBot(st, side) {
  const up = [...st.cups[other(side)]].map((v, i) => v === '1' ? i : -1).filter(i => i >= 0), pick = up[Math.random() * up.length | 0];
  const [cx, cy] = CUPS[pick];
  if (Math.random() < .34) return { x: cx, y: cy, cup: pick };
  return { x: cx + (Math.random() < .5 ? -1 : 1) * (24 + Math.random() * 20), y: cy + 20 + Math.random() * 40, cup: null };
}

const G = {
  pool: { name: '8-ball pool', start: () => ({ balls: rack(), groups: {}, hand: false, n: 0 }), view: poolView, bot: poolBot, apply: shoot },
  pong: { name: 'Cup pong', start: () => ({ cups: { h: '111111', g: '111111' }, throws: 2, hits: 0, log: [], by: null, n: 0 }), view: pongView, bot: pongBot, apply: pongThrow }
};

/* against the computer. line shows whose turn it is, box holds the game */
function practice(game, box, line, restart) {
  const g = G[game]; let st = g.start(), turn = 'h', over = false, win = null; const key = 'bot-' + game + Date.now();
  const paint = async () => {
    line.textContent = over ? '' : turn === 'h' ? 'Your turn' : 'Computer’s turn';
    box.innerHTML = '';
    await g.view(box, {
      st, side: 'h', them: 'Computer', key, canPlay: turn === 'h' && !over,
      move: m => act('h', m)
    });
    if (!box.isConnected) return;
    if (over) { line.innerHTML = `${win === 'h' ? 'You win' : 'The computer wins'}. <button type="button" class="g-btn go" data-new>Play again</button>`; line.querySelector('[data-new]').onclick = restart; if (win === 'h') window.fccConfetti?.(); }
    else if (turn === 'g') setTimeout(() => box.isConnected && act('g', g.bot(st, 'g')), 500);
  };
  const act = (who, m) => { const r = g.apply(st, who, m); st = r.s; over = r.over; win = r.win; turn = r.again ? who : other(who); paint(); };
  paint();
}

/* against a member. rpc talks to the database, send makes a move and reloads the match */
async function match(box, x, me, them, send) {
  const side = x.host === me ? 'h' : 'g', myTurn = x.status === 'active' && x.turn === me, raw = x.state, g = G[x.game];
  const st = x.game === 'pool' ? { ...raw, balls: raw.balls || rack() } : raw;
  box.innerHTML = '';
  return g.view(box, {
    st, side, them, key: x.id, canPlay: myTurn,
    move: m => x.game === 'pool' ? send('pool_shot', { mid: x.id, shot: shoot(st, side, m).move })
      : send('pong_throw', { mid: x.id, cup: m.cup, x: m.x, y: m.y })
  });
}
window.fccArcade = { games: Object.keys(G), practice, match, G };
window.fccConfetti = () => {
  const box = document.createElement('div'); box.className = 'a-confetti';
  box.innerHTML = Array.from({ length: 70 }, (_, i) => `<i style="left:${Math.random() * 100}%;--d:${Math.random() * .6}s;--t:${1.8 + Math.random() * 1.4}s;--r:${Math.random() * 900 - 450}deg;background:${['#00a5b8', '#f3734f', '#f7d65a', '#7b4bb7', '#76b041'][i % 5]}"></i>`).join('');
  document.body.append(box); setTimeout(() => box.remove(), 3800);
};
})();
