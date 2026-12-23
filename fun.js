/* Stories, badges, photo contest, trivia, neighbor map, "I'm down" board, wheel, holiday effects */
(() => {
let c;
const E = s => c.esc(s);
const here = () => location.hash;
const need = (title, what) => { if (c.user) return false; c.app.innerHTML = c.head('Fun', title, 'Members only.') + c.gate(what); return true; };
const back = '<p><a href="#fun">← Fun stuff</a></p>';
const empty = t => `<div class="card empty">${t}</div>`;
const field = (label, html) => `<label class="c-field"><span>${label}</span>${html}</label>`;
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
const weekStart = back7 => { const d = new Date(today() + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) - (back7 ? 7 : 0)); return d.toISOString().slice(0, 10); };
const BADGES = {
  founder: ['<x-i n=sunrise></x-i>', 'Founding neighbor', 'Joined early'], first_post: ['<x-i n=edit></x-i>', 'First post', 'Shared a post'], regular: ['<x-i n=flame></x-i>', 'Regular', '10 posts'],
  welcomer: ['<x-i n=userplus></x-i>', 'Welcomer', 'Commented on 5 neighbors’ posts'], event_goer: ['<x-i n=ticket></x-i>', 'Event goer', 'RSVP’d going'], down: ['<x-i n=hand></x-i>', 'Always down', 'Joined a plan'],
  whiz: ['<x-i n=bulb></x-i>', 'Jax whiz', '5 out of 5 in trivia'], winner: ['<x-i n=trophy></x-i>', 'Photo winner', 'Won a weekly contest']
};
// what each badge means, shown when someone taps it
const MEANING = {
  founder: 'Joined First Coast Circle early, before April 1, 2027.', first_post: 'Has shared at least one post.', regular: 'Has shared 10 or more posts.',
  welcomer: 'Has commented on 5 or more posts by other neighbors.', event_goer: 'Has tapped Going on an event.', down: 'Has joined a plan on the I’m down board.',
  whiz: 'Scored 5 out of 5 on the daily Jax trivia.', winner: 'Got the most votes in a weekly photo contest.',
  creator: 'This person started First Coast Circle. Only the founder has this badge.', admin: 'Helps run First Coast Circle and reviews reports and requests.',
  page: 'This is the official page of First Coast Circle.',
  official: 'A checked, official First Coast Circle account.',
  auto: 'An official First Coast Circle updates account. Its posts are pulled automatically from public sources, not typed by a person, and nobody can log in to it.'
};
function badgeInfo(key) {
  const [icon, title] = key === 'page' ? ['<x-i n=check></x-i>', 'Official Page'] : key === 'creator' ? ['<x-i n=crown></x-i>', 'Founder &amp; Creator'] : key === 'admin' ? ['<x-i n=lock></x-i>', 'Admin'] : key === 'official' ? ['<x-i n=check></x-i>', 'Official account'] : key === 'auto' ? ['<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="2.6" fill="currentColor"/><path d="M7.4 16.6a6.5 6.5 0 0 1 0-9.2M16.6 7.4a6.5 6.5 0 0 1 0 9.2M4.4 19.6a10.8 10.8 0 0 1 0-15.2M19.6 4.4a10.8 10.8 0 0 1 0 15.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>', 'Official Updates'] : BADGES[key];
  document.querySelector('.sheet')?.remove();
  const box = document.createElement('div'); box.className = 'sheet';
  box.innerHTML = `<div class="card f-about" role="dialog" aria-label="About this badge"><b>${icon}</b><h3>${title}</h3><p>${MEANING[key]}</p><button type="button" class="smallbtn">Close</button></div>`;
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('button')) box.remove(); });
  document.body.append(box);
}
window.addEventListener('hashchange', () => document.querySelector('.f-about')?.closest('.sheet').remove());
document.addEventListener('click', e => {
  const tag = e.target.closest('[data-badge], .profile-hero .admin-tag, .profile-hero .verified-badge');
  if (!tag) return;
  e.preventDefault();
  badgeInfo(tag.dataset.badge || (tag.classList.contains('admin-tag') ? 'admin' : 'official'));
});
// @Leesh_leesh28 is the founder; @firstcoastcircle is the site's own page
const CREATORS = ['3c7b99e5-26d1-4707-a2f3-bde40e288600'];
const PAGE = '7fe3dddd-c990-4429-85c4-12090fba63ca';
const OFFICIAL = '<div class="f-creator" data-badge="page" role="button" tabindex="0"><b><x-i n=check></x-i></b><span><strong>Official Page</strong><small>The First Coast Circle account</small></span></div>';
const UPDATES = '<div class="f-creator" data-badge="auto" role="button" tabindex="0"><b><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="2.6" fill="currentColor"/><path d="M7.4 16.6a6.5 6.5 0 0 1 0-9.2M16.6 7.4a6.5 6.5 0 0 1 0 9.2M4.4 19.6a10.8 10.8 0 0 1 0-15.2M19.6 4.4a10.8 10.8 0 0 1 0 15.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></b><span><strong>Official Updates</strong><small>Run by First Coast Circle · posts are automated</small></span></div>';
const banner = id => CREATORS.includes(id) ? CROWN : id === PAGE ? OFFICIAL : String(id).startsWith('a0700000-') ? UPDATES : '';
const CROWN = '<div class="f-creator" data-badge="creator" role="button" tabindex="0"><b><x-i n=crown></x-i></b><span><strong>Founder &amp; Creator</strong><small>Started First Coast Circle</small></span></div>';
const AREAS = { 'Jacksonville': [46, 47], 'Jacksonville Beach': [77, 54], 'Neptune Beach': [78, 46], 'Atlantic Beach': [78, 38], 'Ponte Vedra': [78, 66], 'St. Augustine': [74, 86], 'Orange Park': [39, 62], 'Fleming Island': [40, 71], 'Middleburg': [22, 68], 'St. Johns': [55, 72], 'Fernandina Beach': [72, 9], 'Yulee': [52, 13], 'Callahan': [30, 19], 'Macclenny': [9, 39], 'Palatka': [34, 92] };
const SPOTS = ['Jacksonville Beach Pier', 'Cummer Museum', 'Jacksonville Zoo and Gardens', 'Riverside Arts Market', 'Little Talbot Island', 'Hanna Park', 'Jacksonville Arboretum', 'Treaty Oak', 'Friendship Fountain', 'Five Points', 'San Marco Square', 'Fort Caroline', 'Kingsley Plantation', 'Boneyard Beach at Big Talbot'];

/* ---------- hub ---------- */
function fun() {
  if (need('Fun stuff', 'join the fun')) return;
  const tiles = [['#games', '<x-i n=trophy></x-i>', 'Game Room', 'Play solo or with neighbors'], ['#chat', '<x-i n=chat></x-i>', 'Chat room', 'Talk with everyone'], ['#passport', '<x-i n=pin></x-i>', 'Jax Passport', 'Collect local stamps'], ['#picks', '<x-i n=trophy></x-i>', 'Game day picks', 'Call the Jaguars score'], ['#contest', '<x-i n=camera></x-i>', 'Photo contest', 'Post and vote weekly'], ['#trivia', '<x-i n=bulb></x-i>', 'Jax trivia', '5 questions a day'], ['#down', '<x-i n=hand></x-i>', 'I’m down', 'Make plans together'], ['#map', '<x-i n=map></x-i>', 'Neighbor map', 'Where members are from'], ['#wheel', '<x-i n=wheel></x-i>', 'Spin the wheel', 'Pick a Jax spot'], ['#badges', '<x-i n=award></x-i>', 'Badges', 'See what you’ve earned']];
  c.app.innerHTML = c.head('Fun', 'Fun stuff', 'Play, plan and meet neighbors.') + `<div class="f-tiles">${tiles.map(([h, i, t, s]) => `<a class="card" href="${h}"><b>${i}</b><strong>${t}</strong><small>${s}</small></a>`).join('')}</div>`;
}

/* ---------- badges ---------- */
const badgeList = async id => (await c.db.rpc('user_badges', { target: id })).data || [];
async function badges() {
  if (need('Badges', 'earn badges')) return;
  const at = here(), mine = await badgeList(c.user.id);
  if (here() !== at) return;
  c.app.innerHTML = back + c.head('Fun', 'Badges', `You have ${mine.length} of ${Object.keys(BADGES).length}.`) + banner(c.user.id) +
    Object.entries(BADGES).map(([k, [i, t, h]]) => `<section class="card f-badge ${mine.includes(k) ? '' : 'locked'}" data-badge="${k}" role="button" tabindex="0"><b>${i}</b><span><strong>${t}</strong><small>${h}${mine.includes(k) ? ' · Earned ✓' : ''}</small></span></section>`).join('');
}

/* ---------- photo contest ---------- */
async function contest() {
  if (need('Photo contest', 'enter and vote')) return;
  const at = here();
  const [now, last, vote] = await Promise.all([c.db.rpc('contest_board', { target: weekStart() }), c.db.rpc('contest_board', { target: weekStart(true) }), c.db.from('contest_votes').select('entry_id').eq('user_id', c.user.id).eq('week', weekStart()).maybeSingle()]);
  if (here() !== at) return;
  const list = now.data || [], mine = list.find(x => x.user_id === c.user.id), winner = (last.data || [])[0];
  c.app.innerHTML = back + c.head('Fun', 'Weekly photo contest', 'Your best Jax photo. A new round every Monday.') +
    (winner && Number(winner.votes) > 0 ? `<section class="card"><p class="c-tag">Last week’s winner</p><img class="c-photo" src="${E(winner.photo_url)}" alt=""><p><a href="#profile/${winner.user_id}">@${E(winner.username)}</a> · ${winner.votes} vote${Number(winner.votes) === 1 ? '' : 's'}</p></section>` : '') +
    (mine ? '' : `<form class="card" data-fform="contest_entries"><h3>Enter this week</h3>${field('Photo', '<input name="photo" type="file" accept="image/*" required>')}${field('Caption (optional)', '<input name="caption" maxlength="120">')}<button class="primary">Enter</button><p role="status"></p></form>`) +
    (list.map(x => `<article class="card"><img class="c-photo" src="${E(x.photo_url)}" alt=""><p>${E(x.caption || '')}</p><p class="mini"><a href="#profile/${x.user_id}">@${E(x.username)}</a> · ${x.votes} vote${Number(x.votes) === 1 ? '' : 's'}</p><div class="c-row">${
      x.user_id === c.user.id ? `<span class="c-tag">Your entry</span>` : `<button type="button" class="smallbtn ${vote.data?.entry_id === x.id ? 'selected' : ''}" data-fvote="${x.id}">${vote.data?.entry_id === x.id ? '✓ Your vote' : 'Vote'}</button><button type="button" class="smallbtn" data-report="profile" data-id="${x.user_id}"><x-i n=flag></x-i>Report</button>`
    }${x.user_id === c.user.id || c.me?.is_admin ? `<button type="button" class="smallbtn" data-fdel="contest_entries" data-id="${x.id}">Delete</button>` : ''}</div></article>`).join('') || empty('No entries yet this week.'));
}

/* ---------- trivia ---------- */
async function trivia() {
  if (need('Jax trivia', 'play trivia')) return;
  const at = here();
  const [t, board] = await Promise.all([c.db.rpc('trivia_today'), c.db.rpc('trivia_board')]);
  if (here() !== at) return;
  const d = t.data, played = d && d.score !== null && d.score !== undefined;
  c.app.innerHTML = back + c.head('Fun', 'Jax trivia', 'Five questions a day.') +
    (!d?.questions ? empty('Could not load trivia.') : `<form class="card" id="f-trivia">${played ? `<h3>You got ${d.score} of 5</h3><p class="mini">New questions tomorrow.</p>` : ''}${d.questions.map((q, i) => `<fieldset class="f-q"><legend>${i + 1}. ${E(q.q)}</legend>${q.choices.map((o, j) => ({ o, j })).sort(() => Math.random() - 0.5).map(({ o, j }) => {
      const cls = !played ? '' : j === q.answer ? 'right' : d.mine?.[i] === j ? 'wrong' : '';
      return `<label class="${cls}"><input type="radio" name="q${i}" value="${j}" required ${played ? 'disabled' : ''} ${played && d.mine?.[i] === j ? 'checked' : ''}> ${E(o)}</label>`;
    }).join('')}</fieldset>`).join('')}${played ? '' : '<button class="primary">Check my answers</button><p role="status"></p>'}</form>`) +
    `<section class="card"><h3>Leaderboard · last 7 days</h3>${(board.data || []).map((x, i) => `<p class="f-rank"><span>${i + 1 + '.'} <a href="#profile/${x.user_id}">@${E(x.username)}</a></span><b>${x.points}</b></p>`).join('') || '<p class="mini">No scores yet.</p>'}</section>`;
}

/* ---------- I'm down ---------- */
async function down() {
  if (need('I’m down', 'make plans')) return;
  const at = here();
  const q = await c.db.from('plans').select('*').gte('plan_date', today()).order('plan_date', { ascending: true }).limit(60);
  const plans = q.data || [];
  const j = plans.length ? (await c.db.from('plan_joins').select('*').in('plan_id', plans.map(p => p.id))).data || [] : [];
  const ids = [...new Set([...plans.map(p => p.user_id), ...j.map(x => x.user_id)])];
  const n = ids.length ? Object.fromEntries(((await c.db.from('profiles').select('id,username').in('id', ids)).data || []).map(x => [x.id, x.username])) : {};
  if (here() !== at) return;
  const by = id => `<a href="#profile/${id}">@${E(n[id] || 'member')}</a>`;
  c.app.innerHTML = back + c.head('Fun', 'I’m down', 'Post a plan. Neighbors tap to join.') +
    `<details class="card c-add"><summary>＋ Post a plan</summary><form data-fform="plans">${field('What’s the plan?', '<input name="title" required maxlength="100" placeholder="Beach Saturday?">')}${field('Date', `<input name="plan_date" type="date" required min="${today()}">`)}${field('Time (optional)', '<input name="plan_time" maxlength="40">')}${field('Public place (optional)', '<input name="place" maxlength="100">')}<button class="primary">Post plan</button><p role="status"></p></form></details>` +
    (plans.map(p => {
      const who = j.filter(x => x.plan_id === p.id), inIt = who.some(x => x.user_id === c.user.id), own = p.user_id === c.user.id;
      return `<article class="card"><h3>${E(p.title)}</h3><p><x-i n=calendar></x-i>${new Date(p.plan_date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}${p.plan_time ? ' · ' + E(p.plan_time) : ''}${p.place ? '<br><x-i n=pin></x-i>' + E(p.place) : ''}</p><p class="mini">From ${by(p.user_id)}</p><p>${who.length ? '<x-i n=hand></x-i>' + who.map(x => by(x.user_id)).join(', ') : 'Be the first to say you’re down.'}</p><div class="c-row">${own ? '' : `<button type="button" class="smallbtn ${inIt ? 'selected' : ''}" data-fjoin="${p.id}" data-in="${inIt ? 1 : ''}">${inIt ? '✓ I’m down' : '<x-i n=hand></x-i>I’m down'}</button><button type="button" class="smallbtn" data-message="${p.user_id}"><x-i n=chat></x-i>Message</button><button type="button" class="smallbtn" data-report="profile" data-id="${p.user_id}"><x-i n=flag></x-i>Report</button>`}${own || c.me?.is_admin ? `<button type="button" class="smallbtn" data-fdel="plans" data-id="${p.id}">Delete</button>` : ''}</div></article>`;
    }).join('') || empty(q.error ? 'Could not load plans.' : 'No plans yet. Start one.'));
}

/* ---------- map ---------- */
async function map() {
  if (need('Neighbor map', 'see the map')) return;
  const at = here(), q = await c.db.rpc('area_counts');
  if (here() !== at) return;
  const list = (q.data || []).map(x => ({ city: x.city, n: Number(x.members) })).sort((a, b) => b.n - a.n);
  c.app.innerHTML = back + c.head('Fun', 'Neighbor map', 'Counts by city only. No addresses or exact spots.') +
    `<section class="card"><svg class="f-map" viewBox="0 0 100 100" role="img" aria-label="Map of member cities around Jacksonville"><rect width="100" height="100" rx="5" fill="#e9e4cf"/><path d="M84 0C80 25 83 55 80 100H100V0Z" fill="#8cc7d6"/><path d="M36 100C34 85 45 70 45 58S55 44 62 37S76 33 83 31" fill="none" stroke="#8cc7d6" stroke-width="3.5" stroke-linecap="round"/><text x="92" y="50" font-size="3.6" fill="#006778" transform="rotate(90 92 50)" text-anchor="middle">Atlantic Ocean</text>${
      Object.entries(AREAS).map(([name, [x, y]]) => { const hit = list.find(a => a.city === name); return hit ? `<g><circle cx="${x}" cy="${y}" r="${Math.min(3 + Math.sqrt(hit.n), 9)}" fill="#006778" stroke="#d7a22a" stroke-width="1"/><text x="${x}" y="${y + 1.4}" font-size="4" font-weight="700" fill="#fff" text-anchor="middle">${hit.n}</text><text x="${x}" y="${y + Math.min(3 + Math.sqrt(hit.n), 9) + 4}" font-size="3.6" font-weight="700" fill="#101820" text-anchor="middle">${E(name)}</text><title>${E(name)}: ${hit.n}</title></g>` : `<circle cx="${x}" cy="${y}" r="1" fill="#9a947c"/>`; }).join('')
    }</svg></section><section class="card">${list.map(a => `<p class="f-rank"><span><x-i n=pin></x-i>${E(a.city)}</span><b>${a.n}</b></p>`).join('') || '<p class="mini">No members to show yet.</p>'}<p class="mini">Change your city under Edit profile.</p></section>`;
}

/* ---------- wheel ---------- */
function wheel() {
  const colors = ['#006778', '#d7a22a', '#101820', '#2b8c9a'], step = 360 / SPOTS.length;
  const slices = SPOTS.map((_, i) => `${colors[i % 4 === 3 && i === SPOTS.length - 1 ? 1 : i % 4]} ${i * step}deg ${(i + 1) * step}deg`).join(',');
  c.app.innerHTML = back + c.head('Fun', 'Spin the wheel', 'Can’t decide where to go?') +
    `<section class="card c-center"><div class="f-pin">▼</div><div class="f-wheel" id="f-wheel" style="background:conic-gradient(${slices})">${SPOTS.map((_, i) => `<i style="transform:rotate(${(i + 0.5) * step}deg)"><span>${i + 1}</span></i>`).join('')}</div><button type="button" class="primary" data-fspin>Spin</button><div id="f-result" role="status"></div></section>`;
}
let turned = 0;
function spin(btn) {
  const el = document.getElementById('f-wheel'), out = document.getElementById('f-result'), i = Math.floor(Math.random() * SPOTS.length), step = 360 / SPOTS.length;
  turned = turned - (turned % 360) + 1800 + (360 - (i + 0.5) * step);
  btn.disabled = true; out.textContent = '';
  el.style.transform = `rotate(${turned}deg)`;
  setTimeout(() => { btn.disabled = false; out.innerHTML = `<h3>${i + 1}. ${E(SPOTS[i])}</h3><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SPOTS[i] + ' Jacksonville FL')}" target="_blank" rel="noopener">Open in Maps ↗</a>`; }, 3200);
}

/* ---------- stories ---------- */
const fileOf = url => url.split('/fcc-media/')[1];
async function cleanStories() {
  const q = await c.db.from('stories').select('id,media_url').eq('user_id', c.user.id).lte('expires_at', new Date().toISOString());
  for (const s of q.data || []) {
    await c.db.storage.from('fcc-media').remove([decodeURIComponent(fileOf(s.media_url))]);
    await c.db.from('stories').delete().eq('id', s.id);
  }
}
async function storyStrip() {
  const [f, s] = await Promise.all([c.db.from('follows').select('following_id').eq('follower_id', c.user.id), c.db.from('stories').select('*').gt('expires_at', new Date().toISOString()).order('created_at', { ascending: true }).limit(100)]);
  const show = new Set([c.user.id, ...(f.data || []).map(x => x.following_id)]);
  const list = (s.data || []).filter(x => show.has(x.user_id)), ids = [...new Set(list.map(x => x.user_id))];
  const p = ids.length ? (await c.db.from('profiles').select('id,username,avatar_url').in('id', ids)).data || [] : [];
  const groups = p.map(u => ({ ...u, items: list.filter(x => x.user_id === u.id) })).sort((a, b) => (b.id === c.user.id) - (a.id === c.user.id));
  window.fccStories = Object.fromEntries(groups.map(g => [g.id, g]));
  return `<div id="f-stories"><label class="f-story add"><span>＋</span><small>Add story</small><input type="file" accept="image/*" data-fstory hidden></label>${groups.map(g => `<button type="button" class="f-story" data-fopen="${g.id}"><span>${g.avatar_url ? `<img src="${E(g.avatar_url)}" alt="">` : E((g.username || '?')[0].toUpperCase())}</span><small>${g.id === c.user.id ? 'Your story' : E(g.username)}</small></button>`).join('')}</div>`;
}
function viewStory(id, i = 0) {
  document.querySelector('.f-view')?.remove();
  const g = window.fccStories?.[id], s = g?.items[i]; if (!s) return;
  const hours = Math.max(1, Math.round((Date.now() - new Date(s.created_at)) / 36e5)), mine = id === c.user.id;
  const box = document.createElement('div'); box.className = 'f-view'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Story');
  box.innerHTML = `<header><a href="#profile/${id}">@${E(g.username)}</a> · ${hours}h · ${i + 1}/${g.items.length}<button type="button" data-x aria-label="Close">✕</button></header><img src="${E(s.media_url)}" alt="Story photo"><p>${E(s.caption || '')}</p><footer>${mine || c.me?.is_admin ? '<button type="button" data-rm>Delete</button>' : `<button type="button" data-report="profile" data-id="${id}"><x-i n=flag></x-i>Report</button>`}<button type="button" data-next>${i + 1 < g.items.length ? 'Next ›' : 'Done'}</button></footer>`;
  box.addEventListener('click', async e => {
    if (e.target.closest('[data-x],a,[data-report]')) return box.remove();
    if (e.target.closest('[data-rm]')) {
      if (!confirm('Delete this story?')) return;
      if (mine) await c.db.storage.from('fcc-media').remove([decodeURIComponent(fileOf(s.media_url))]);
      await c.db.from('stories').delete().eq('id', s.id); box.remove(); return c.render();
    }
    if (e.target.closest('[data-next]') || e.target.tagName === 'IMG') viewStory(id, i + 1);
  });
  document.body.append(box);
}

/* ---------- holiday effects (by device date) ---------- */
function holiday() {
  const d = new Date(), m = d.getMonth() + 1, day = d.getDate();
  if ((m === 12 && day === 31) || (m === 1 && day === 1) || (m === 7 && day === 4)) return { name: 'fireworks', kind: 'burst' };
  if (m === 10 && day >= 24) return { name: 'Halloween', kind: 'fall halloween' };
  if (m === 2 && day === 14) return { name: 'hearts', kind: 'fall hearts' };
  if (m === 3 && day === 17) return { name: 'clovers', kind: 'fall clovers' };
  return null;
}
function holidayStart() {
  const h = holiday(); if (!h) return;
  const get = () => { try { return localStorage.getItem('fcc-holiday-off') === '1'; } catch (e) { return false; } };
  let off = get();
  const layer = document.createElement('div'); layer.className = 'f-holiday ' + h.kind; layer.setAttribute('aria-hidden', 'true');
  const r = n => Math.random() * n;
  layer.innerHTML = Array.from({ length: h.kind === 'burst' ? 14 : 28 }, (_, i) => `<i style="left:${r(96)}%;${h.kind === 'burst' ? `top:${8 + r(65)}%;` : ''}width:${h.kind === 'burst' ? 4 + r(2) : 3 + r(5)}px;animation-duration:${h.kind === 'burst' ? 2 + r(2) : 7 + r(9)}s;animation-delay:-${r(12)}s"></i>`).join('');
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'f-toggle';
  const apply = () => { layer.hidden = off; btn.textContent = `${h.name[0].toUpperCase() + h.name.slice(1)} ${off ? 'on' : 'off'}`; btn.setAttribute('aria-label', `Turn ${h.name} ${off ? 'on' : 'off'}`); };
  btn.addEventListener('click', () => { off = !off; try { localStorage.setItem('fcc-holiday-off', off ? '1' : '0'); } catch (e) {} apply(); });
  apply(); document.body.append(layer, btn);
}

/* ---------- wiring ---------- */
async function after(ctx) {
  c = ctx;
  const [page = 'feed', id] = here().slice(1).split('/'), at = page || 'feed';
  if (!c.user) return;
  if (at === 'feed' && !document.getElementById('f-stories')) {
    const nav = document.querySelector('#c-hub .c-chips');
    if (nav && !nav.querySelector('[href="#fun"]')) (nav.querySelector('.c-chips') || nav).insertAdjacentHTML('afterbegin', '<a href="#fun"><x-i n=grid></x-i>Fun</a>');
    const strip = await storyStrip();
    if ((here().slice(1) || 'feed') === 'feed' && !document.getElementById('f-stories')) c.app.insertAdjacentHTML('afterbegin', strip);
    cleanStories();
  }
  if (['profile', 'reposts', 'likes'].includes(at)) {
    const who = !id || id === 'me' ? c.user.id : id, start = here(), mine = await badgeList(who);
    const card = c.app.querySelector('.profile-hero .city') || c.app.querySelector('.card');
    if (here() === start && card && banner(who) && !c.app.querySelector('.f-creator'))
      card.insertAdjacentHTML('afterend', banner(who));
    if (here() === start && mine.length && card && !document.getElementById('f-badges'))
      (c.app.querySelector('.f-creator') || card).insertAdjacentHTML('afterend', `<div id="f-badges">${mine.map(k => BADGES[k] ? `<button type="button" data-badge="${k}">${BADGES[k][0]} ${BADGES[k][1]}</button>` : '').join('')}</div>`);
  }
}

document.addEventListener('click', async ev => {
  const t = ev.target.closest('[data-fvote],[data-fjoin],[data-fdel],[data-fspin],[data-fopen]');
  if (!t || !c) return;
  const d = t.dataset;
  if ('fspin' in d) return spin(t);
  if (!c.user) return;
  if (d.fopen) return viewStory(d.fopen);
  let r;
  if (d.fvote) {
    await c.db.from('contest_votes').delete().eq('user_id', c.user.id).eq('week', weekStart());
    r = await c.db.from('contest_votes').insert({ week: weekStart(), user_id: c.user.id, entry_id: d.fvote });
  } else if (d.fjoin) {
    r = d.in ? await c.db.from('plan_joins').delete().eq('plan_id', d.fjoin).eq('user_id', c.user.id) : await c.db.from('plan_joins').insert({ plan_id: d.fjoin, user_id: c.user.id });
  } else {
    if (!confirm('Delete this?')) return;
    r = await c.db.from(d.fdel).delete().eq('id', d.id);
  }
  if (r.error) return alert('That didn’t work. Please try again.');
  await c.render();
});

document.addEventListener('change', async ev => {
  const input = ev.target.closest('[data-fstory]');
  if (!input || !c?.user) return;
  const file = input.files?.[0]; if (!file) return;
  const label = input.closest('label').querySelector('small');
  const caption = (prompt('Add a caption (optional). Your story shows for 24 hours.') ?? null);
  if (caption === null) { input.value = ''; return; }
  label.textContent = 'Posting…';
  try {
    const url = (await c.uploadFile(file, true)).url;
    const r = await c.db.from('stories').insert({ user_id: c.user.id, media_url: url, caption: caption.trim().slice(0, 150) || null });
    if (r.error) throw r.error;
  } catch (e) { alert(e.message || 'Could not post your story.'); }
  await c.render();
});

document.addEventListener('submit', async ev => {
  const form = ev.target.closest('[data-fform],#f-trivia');
  if (!form || !c?.user) return;
  ev.preventDefault();
  const f = new FormData(form), btn = form.querySelector('button.primary'), note = form.querySelector('[role="status"]');
  btn.disabled = true; note.textContent = 'Saving…';
  try {
    if (form.id === 'f-trivia') {
      const r = await c.db.rpc('trivia_submit', { picks: [0, 1, 2, 3, 4].map(i => Number(f.get('q' + i))) });
      if (r.error) throw r.error;
    } else {
      const table = form.dataset.fform, row = { user_id: c.user.id };
      for (const [k, v] of f.entries()) if (k !== 'photo') row[k] = String(v).trim() || null;
      const file = f.get('photo');
      if (table === 'contest_entries') { row.photo_url = (await c.uploadFile(file, true)).url; row.week = weekStart(); }
      const r = await c.db.from(table).insert(row);
      if (r.error) throw r.error;
    }
  } catch (e) { btn.disabled = false; note.textContent = 'Could not save. Please try again.'; return; }
  await c.render();
});

document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('div[data-badge], section[data-badge]')) e.target.click(); });
Object.assign(window.fccRoutes, Object.fromEntries(Object.entries({ fun, badges, contest, trivia, down, map, wheel }).map(([k, fn]) => [k, ctx => { c = ctx; return fn(); }])));
const before = window.fccAfter;
window.fccAfter = async ctx => { await before?.(ctx); await after(ctx); };
holidayStart();
})();
