/* Chat room, Jax Passport and game day picks */
(() => {
let c, timer;
const E = s => c.esc(s);
const icon = n => `<x-i n=${n}></x-i>`;
const here = () => location.hash;
const face = p => `<span class="dm-face avi">${p?.avatar_url ? `<img src="${E(p.avatar_url)}" alt="">` : E((p?.username || '?')[0].toUpperCase())}</span>`;
const need = (title, what) => { if (c.user) return false; c.app.innerHTML = c.head('Community', title, '') + c.gate(what); return true; };
const back = '<p><a href="#fun">← Fun</a></p>';
const board = (rows, unit, key) => rows.length ? `<ol class="h-board">${rows.map((r, i) => `<li><b>${i + 1}</b><a class="who-link" href="#profile/${r.user_id}">${face(r)}<span>@${E(r.username)}</span></a><em>${r[key]} ${unit}</em></li>`).join('')}</ol>` : '<p class="mini">No one on the board yet.</p>';

/* ---------- chat room ---------- */
const people = {};
let seen = '';
async function drawChat(first) {
  const list = document.getElementById('h-msgs'); if (!list) return;
  const q = await c.db.from('chat_messages').select('*').order('created_at', { ascending: false }).limit(100);
  if (q.error) { if (first) list.innerHTML = '<p class="mini">Could not load the chat. Please try again.</p>'; return; }
  const rows = (q.data || []).slice().sort((a, b) => a.created_at < b.created_at ? -1 : 1);
  const unknown = [...new Set(rows.map(x => x.user_id))].filter(id => !people[id]);
  if (unknown.length) for (const p of (await c.db.from('profiles').select('id,username,avatar_url').in('id', unknown)).data || []) people[p.id] = p;
  const sig = rows.map(x => x.id).join();
  if ((sig === seen && !first) || !list.isConnected) return;
  seen = sig;
  const atEnd = first || innerHeight + scrollY >= document.body.scrollHeight - 160;
  list.innerHTML = rows.map(m => {
    const p = people[m.user_id], mine = m.user_id === c.user.id;
    return `<div class="h-msg ${mine ? 'mine' : ''}">${mine ? '' : `<a href="#profile/${m.user_id}">${face(p)}</a>`}<div>${mine ? '' : `<a class="h-name" href="#profile/${m.user_id}">@${E(p?.username || 'member')}</a>`}<p>${c.rich(m.body)}</p><small>${new Date(m.created_at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}${mine || c.me?.is_admin ? ` · <button type="button" data-hdel="${m.id}">Delete</button>` : ''}${mine ? '' : ` · <button type="button" data-report="profile" data-id="${m.user_id}">Report</button>`}</small></div></div>`;
  }).join('') || '<p class="dm-empty">No messages yet. Say hello.</p>';
  if (atEnd) scrollTo(0, document.body.scrollHeight);
}
async function chat() {
  if (need('Chat room', 'join the chat')) return;
  c.app.innerHTML = `<div class="h-chat"><header><a href="#feed" aria-label="Back">‹</a><span><b>Jacksonville chat</b><small>Everyone in the circle. Be kind.</small></span><a href="#rules">Rules</a></header><div id="h-msgs" aria-live="polite"><p class="mini">Loading…</p></div><form id="h-send"><input name="body" maxlength="500" required autocomplete="off" placeholder="Message everyone…" aria-label="Message"><button class="primary" aria-label="Send">${icon('send')}</button></form><p class="mini" role="status" id="h-note"></p></div>`;
  seen = '';
  await drawChat(true);
  const tick = async () => {
    if (!here().startsWith('#chat')) return;
    if (!document.hidden) await drawChat(false);
    clearTimeout(timer); timer = setTimeout(tick, 4000);
  };
  clearTimeout(timer); timer = setTimeout(tick, 4000);
}

/* ---------- Jax Passport ---------- */
const SPOTS = [
  ['pier', 'Jacksonville Beach Pier', 'Beaches'], ['hanna', 'Kathryn Abbey Hanna Park', 'Beaches'], ['talbot', 'Little Talbot Island State Park', 'Northside'], ['kingsley', 'Kingsley Plantation', 'Northside'],
  ['zoo', 'Jacksonville Zoo and Gardens', 'Northside'], ['caroline', 'Fort Caroline National Memorial', 'Arlington'], ['arboretum', 'Jacksonville Arboretum', 'Arlington'], ['fountain', 'Friendship Fountain', 'Southbank'],
  ['treaty', 'Treaty Oak', 'Southbank'], ['sanmarco', 'San Marco Square', 'San Marco'], ['cummer', 'Cummer Museum of Art and Gardens', 'Riverside'], ['ram', 'Riverside Arts Market', 'Riverside'],
  ['memorial', 'Memorial Park', 'Riverside'], ['fivepoints', 'Five Points', 'Riverside']
];
window.fccSpots = SPOTS;
async function passport() {
  if (need('Jax Passport', 'collect stamps')) return;
  const at = here(), [s, b] = await Promise.all([c.db.from('passport_stamps').select('*').eq('user_id', c.user.id), c.db.rpc('passport_board')]);
  if (here() !== at) return;
  const got = Object.fromEntries((s.data || []).map(x => [x.spot, x.created_at])), n = SPOTS.filter(x => got[x[0]]).length;
  c.app.innerHTML = back + c.head('Explore', 'Jax Passport', 'Visit a spot, then stamp it. Honor system.') +
    `<section class="card"><b>${n} of ${SPOTS.length} stamps</b><div class="h-bar"><i style="width:${n / SPOTS.length * 100}%"></i></div></section><div class="h-stamps">${SPOTS.map(([id, name, area]) => `<article class="h-stamp ${got[id] ? 'got' : ''}"><span class="h-seal">${icon(got[id] ? 'check' : 'pin')}</span><b>${E(name)}</b><small>${E(area)}${got[id] ? ' · ' + new Date(got[id]).toLocaleDateString([], { month: 'short', day: 'numeric' }) : ''}</small><button type="button" class="smallbtn" data-hstamp="${id}" data-on="${got[id] ? 1 : ''}">${got[id] ? 'Stamped' : 'I’m here'}</button><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name + ' Jacksonville FL')}" target="_blank" rel="noopener">Directions</a></article>`).join('')}</div>` +
    `<section class="card"><h3>Top explorers</h3>${board(b.data || [], 'stamps', 'stamps')}</section>`;
}

/* ---------- game day picks ---------- */
const when = g => new Date(g.kickoff).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric', ...(g.time_tbd ? {} : { hour: 'numeric', minute: '2-digit' }) }) + (g.time_tbd ? ' · time to be announced' : ' ET');
const num = (name, label, v) => `<label>${label}<input name="${name}" type="number" inputmode="numeric" min="0" max="99" required value="${v ?? ''}"></label>`;
async function picks() {
  if (need('Game day picks', 'make picks')) return;
  const at = here(), [g, p, b] = await Promise.all([c.db.from('games').select('*').order('kickoff', { ascending: true }), c.db.from('game_picks').select('*').eq('user_id', c.user.id), c.db.rpc('pick_board')]);
  if (here() !== at) return;
  const mine = Object.fromEntries((p.data || []).map(x => [x.game_id, x])), games = (g.data || []).slice().sort((a, z) => new Date(a.kickoff) - new Date(z.kickoff));
  const open = x => new Date(x.kickoff) > new Date();
  const card = x => {
    const m = mine[x.id], done = x.jax_score != null && x.opp_score != null;
    return `<section class="card h-game"><p class="c-tag">${done ? 'Final' : open(x) ? 'Open' : 'Locked'}</p><h3>Jaguars ${x.home ? 'vs' : 'at'} ${E(x.opponent)}</h3><p class="mini">${E(when(x))}</p>${done ? `<p class="h-score">Jaguars ${x.jax_score} · ${E(x.opponent)} ${x.opp_score}</p>` : ''}${open(x) ? `<form data-hpick="${x.id}">${num('jax', 'Jaguars', m?.jax)}${num('opp', E(x.opponent.split(' ').pop()), m?.opp)}<button class="primary">${m ? 'Update pick' : 'Lock it in'}</button></form>${m ? '<p class="mini">Saved. You can change it until kickoff.</p>' : ''}` : `<p>${m ? `Your pick: ${m.jax} to ${m.opp}` : 'You didn’t pick this one.'}</p>`}${c.me?.is_admin && !open(x) ? `<form class="h-admin" data-hfinal="${x.id}">${num('jax', 'Final Jaguars', x.jax_score)}${num('opp', 'Final opponent', x.opp_score)}<button class="smallbtn">Save final score</button></form>` : ''}${c.me?.is_admin ? `<button type="button" class="h-link" data-hgame="${x.id}">Remove game</button>` : ''}</section>`;
  };
  const upcoming = games.filter(open), past = games.filter(x => !open(x)).reverse();
  c.app.innerHTML = back + c.head('Duval', 'Game day picks', 'Guess the score before kickoff.') +
    `<p class="mini">Right winner: 3 points. Exact score: 5 more. Just for fun, no money or prizes. Not affiliated with the Jaguars or the NFL.</p>` +
    (upcoming.map(card).join('') || '<div class="card empty">No games to pick right now.</div>') +
    `<section class="card"><h3>Leaderboard</h3>${board(b.data || [], 'pts', 'points')}</section>` + past.map(card).join('') +
    (c.me?.is_admin ? `<section class="card"><h3>Add a game</h3><form id="h-add"><input name="opponent" required maxlength="60" placeholder="Opponent" aria-label="Opponent"><input name="kickoff" type="datetime-local" required aria-label="Kickoff"><label class="h-check"><input type="checkbox" name="home" checked> Home game</label><button class="primary">Add game</button></form></section>` : '');
}

document.addEventListener('click', async ev => {
  const t = ev.target.closest('[data-hdel],[data-hstamp],[data-hgame]');
  if (!t || !c?.user) return;
  const d = t.dataset; let r;
  if (d.hdel) { if (!confirm('Delete this message?')) return; r = await c.db.from('chat_messages').delete().eq('id', d.hdel); if (!r.error) return drawChat(false); }
  if (d.hstamp) {
    if (d.on && !confirm('Remove this stamp?')) return;
    t.disabled = true;
    r = d.on ? await c.db.from('passport_stamps').delete().eq('user_id', c.user.id).eq('spot', d.hstamp) : await c.db.from('passport_stamps').insert({ user_id: c.user.id, spot: d.hstamp });
  }
  if (d.hgame) { if (!confirm('Remove this game and everyone’s picks for it?')) return; r = await c.db.from('games').delete().eq('id', d.hgame); }
  if (r?.error) { t.disabled = false; return alert('That didn’t work. Please try again.'); }
  const y = scrollY; await c.render(); scrollTo(0, y);
});
document.addEventListener('submit', async ev => {
  const f = ev.target.closest('#h-send,[data-hpick],[data-hfinal],#h-add');
  if (!f || !c?.user) return;
  ev.preventDefault();
  const btn = f.querySelector('button'), v = n => f.elements[n].value.trim();
  let r;
  if (f.id === 'h-send') {
    const body = v('body'); if (!body) return;
    btn.disabled = true;
    r = await c.db.from('chat_messages').insert({ user_id: c.user.id, body });
    btn.disabled = false;
    const note = document.getElementById('h-note');
    if (r.error) { note.textContent = /slow down/i.test(r.error.message) ? r.error.message : 'Could not send. Please try again.'; return; }
    note.textContent = ''; f.reset(); await drawChat(false); scrollTo(0, document.body.scrollHeight); return;
  }
  btn.disabled = true;
  if (f.dataset.hpick) r = await c.db.from('game_picks').upsert({ game_id: f.dataset.hpick, user_id: c.user.id, jax: +v('jax'), opp: +v('opp') }, { onConflict: 'game_id,user_id' });
  else if (f.dataset.hfinal) r = await c.db.from('games').update({ jax_score: +v('jax'), opp_score: +v('opp') }).eq('id', f.dataset.hfinal);
  else r = await c.db.from('games').insert({ opponent: v('opponent'), home: f.elements.home.checked, kickoff: new Date(v('kickoff')).toISOString() });
  if (r.error) { btn.disabled = false; return alert(f.dataset.hpick ? 'Could not save. Picks close at kickoff.' : 'Could not save. Please try again.'); }
  const y = scrollY; await c.render(); scrollTo(0, y);
});

Object.assign(window.fccRoutes, Object.fromEntries(Object.entries({ chat, passport, picks }).map(([k, fn]) => [k, ctx => { c = ctx; return fn(); }])));
const after = window.fccAfter;
window.fccAfter = async ctx => {
  await after?.(ctx);
  const nav = document.getElementById('c-hub');
  if (nav && !nav.querySelector('[href="#chat"]')) nav.querySelector('.c-chips')?.insertAdjacentHTML('afterbegin', `<a href="#chat">${icon('chat')}Chat room</a>`);
};
})();
