/* Rules, invite, marketplace, businesses, polls, event suggestions, dating photos */
(() => {
const SITE = 'https://firstcoastcircle.com/';
let c; // app context: db, user, me, app, esc, head, gate, uploadFile, rich, render
const E = s => c.esc(s);
const isAdmin = () => c.me?.is_admin === true;
const link = u => /^https?:\/\//i.test(u || '') ? u : '';
const fixUrl = u => { u = String(u || '').trim(); return !u ? null : /^https?:\/\//i.test(u) ? u : 'https://' + u; };
const need = (title, what) => { if (c.user) return false; c.app.innerHTML = c.head('Community', title, 'Members only.') + c.gate(what); return true; };
const names = async ids => { ids = [...new Set(ids)]; if (!ids.length) return {}; const q = await c.db.from('profiles').select('id,username').in('id', ids); return Object.fromEntries((q.data || []).map(x => [x.id, x.username])); };
const by = (n, id) => `<a href="#profile/${id}">@${E(n[id] || 'member')}</a>`;
const photo = u => u ? `<img class="c-photo" src="${E(u)}" alt="" loading="lazy">` : '';
const field = (label, html) => `<label class="c-field"><span>${label}</span>${html}</label>`;
const formBox = (label, inner) => `<details class="card c-add"><summary>＋ ${label}</summary>${inner}</details>`;
const del = (table, id, label = 'Delete') => `<button type="button" class="smallbtn" data-cdel="${table}" data-id="${id}">${label}</button>`;
const approve = (table, id) => `<button type="button" class="smallbtn" data-capprove="${table}" data-id="${id}">✓ Approve</button>`;
const empty = t => `<div class="card empty">${t}</div>`;

function rules() {
  const li = a => '<ul>' + a.map(x => `<li>${x}</li>`).join('') + '</ul>';
  c.app.innerHTML = c.head('Community', 'Community rules', 'Short and plain.') +
    `<section class="card c-doc">${li([
      'Be kind. No harassment, bullying or hate.',
      'Be yourself. No fake or impersonation accounts.',
      'No scams, spam or anything illegal.',
      'No sexual or violent content.',
      'Don’t share other people’s private information.',
      'Dating is for adults 18 and over only.',
      'Meeting someone from the site or buying from a listing? Meet in a public place and tell someone where you’re going.'])}
    <p>Admins may remove content or ban accounts that break these rules. Use <b>Report</b> to flag a problem and <b>Block</b> to stop seeing someone.</p></section>`;
}

function contact() {
  const box = (mail, lead, items) => `<section class="card c-doc"><h3><a href="mailto:${mail}">${mail}</a></h3><p>${lead}</p><ul>${items.map(x => `<li>${x}</li>`).join('')}</ul><p><a class="c-mail" href="mailto:${mail}">Email us</a></p></section>`;
  c.app.innerHTML = c.head('Community', 'Contact Us', 'We’d love to hear from you. Pick the email that fits.') +
    box('hello@firstcoastcircle.com', 'For saying hi and working with us:', [
      'Questions about First Coast Circle',
      'Ideas for new features, groups or events',
      'Local businesses, event hosts or organizations that want to be featured or partner',
      'Press and community shout-outs']) +
    box('support@firstcoastcircle.com', 'For when you need help:', [
      'Trouble signing up, logging in or resetting your password',
      'Something on the site isn’t working',
      'Reporting a member, post or message',
      'Account or privacy concerns, including deleting your account',
      'Wrong info on an event, business or resource']) +
    `<section class="card c-doc"><p><b>When you write,</b> include your username, what happened and a screenshot if you have one. Never send your password.</p><p><b>In an emergency, call 911.</b> These inboxes aren’t monitored around the clock.</p></section>`;
}

function invite() {
  c.app.innerHTML = c.head('Community', 'Invite a neighbor', 'Grow your circle.') +
    `<section class="card c-center"><img class="c-qr" src="invite-qr.png" alt="QR code for First Coast Circle"><p>Scan to open First Coast Circle</p><p class="mini">${SITE}</p>
    <button type="button" class="primary" data-cshare>Share the link</button><p class="mini" role="status" id="c-shared"></p></section>
    <section class="card c-doc"><h3>Add it to your Home Screen</h3><p><b>iPhone:</b> open the site in Safari, tap the Share button, then <b>Add to Home Screen</b>.</p><p><b>Android:</b> open it in Chrome, tap ⋮, then <b>Add to Home screen</b>.</p></section>`;
}

async function market(kind) {
  if (need('Market and lost & found', 'use the market')) return;
  const q = await c.db.from('listings').select('*').order('created_at', { ascending: false }).limit(100);
  const all = q.data || [], n = await names(all.map(x => x.user_id));
  const kinds = { sale: 'For sale', free: 'Free', lost: 'Lost', found: 'Found' };
  const list = all.filter(x => !kinds[kind] || x.kind === kind);
  c.app.innerHTML = c.head('Community', 'Market and lost & found', 'Buy, give away, and help find things.') +
    `<div class="c-chips"><a href="#market" class="${kinds[kind] ? '' : 'on'}">All</a>${Object.entries(kinds).map(([k, v]) => `<a href="#market/${k}" class="${k === kind ? 'on' : ''}">${v}</a>`).join('')}</div>` +
    formBox('Post a listing', `<form data-cform="listings">
      ${field('Type', `<select name="kind">${Object.entries(kinds).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>`)}
      ${field('Title', '<input name="title" required maxlength="80">')}
      ${field('Details', '<textarea name="details" required maxlength="800" rows="4"></textarea>')}
      ${field('Price (optional)', '<input name="price" maxlength="30">')}
      ${field('Area (no home addresses)', '<input name="area" maxlength="80" placeholder="Riverside">')}
      ${field('Photo (optional)', '<input name="photo" type="file" accept="image/*">')}
      <button class="primary">Post listing</button><p role="status"></p></form>`) +
    (list.map(x => `<article class="card"><p><span class="c-tag">${kinds[x.kind]}</span>${x.status === 'closed' ? ' <span class="c-tag">Closed</span>' : ''}</p><h3>${E(x.title)}</h3>${x.price ? `<p><b>${E(x.price)}</b></p>` : ''}${photo(x.photo_url)}<p class="c-text">${c.rich(x.details)}</p><p class="mini">${x.area ? '<x-i n=pin></x-i>' + E(x.area) + ' · ' : ''}${by(n, x.user_id)} · ${new Date(x.created_at).toLocaleDateString()}</p><div class="c-row">${
      x.user_id === c.user.id
        ? `<button type="button" class="smallbtn" data-cstatus="${x.status === 'open' ? 'closed' : 'open'}" data-id="${x.id}">${x.status === 'open' ? 'Mark sold / found' : 'Reopen'}</button>`
        : `<button type="button" class="smallbtn" data-message="${x.user_id}"><x-i n=chat></x-i>Message</button><button type="button" class="smallbtn" data-report="profile" data-id="${x.user_id}"><x-i n=flag></x-i>Report</button>`
    }${x.user_id === c.user.id || isAdmin() ? del('listings', x.id) : ''}</div></article>`).join('') || empty(q.error ? 'Could not load listings.' : 'Nothing here yet.'));
}

const bizCard = (x, n, review) => `<article class="card">${photo(x.photo_url)}<h3>${E(x.name)}</h3>${x.category ? `<p><span class="c-tag">${E(x.category)}</span></p>` : ''}<p class="c-text">${c.rich(x.description)}</p>${x.address ? `<p><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.address + ' Jacksonville FL')}" target="_blank" rel="noopener"><x-i n=pin></x-i>${E(x.address)}</a></p>` : ''}${link(x.website) ? `<p><a href="${E(x.website)}" target="_blank" rel="noopener nofollow">Website ↗</a></p>` : ''}<p class="mini">Added by ${by(n, x.owner_id)}${x.status === 'pending' ? ' · Waiting for approval' : ''}</p><div class="c-row">${review ? approve('businesses', x.id) : ''}${x.owner_id === c.user.id || isAdmin() ? del('businesses', x.id, review ? 'Decline' : 'Delete') : ''}</div></article>`;

async function businesses() {
  if (need('Local business spotlight', 'see local businesses')) return;
  const q = await c.db.from('businesses').select('*').order('created_at', { ascending: false }).limit(100);
  const list = q.data || [], n = await names(list.map(x => x.owner_id));
  c.app.innerHTML = c.head('Community', 'Local business spotlight', 'Support Jacksonville neighbors.') +
    formBox('Add a business', `<form data-cform="businesses">
      ${field('Business name', '<input name="name" required maxlength="80">')}
      ${field('Category', '<input name="category" maxlength="40" placeholder="Coffee, salon, food truck…">')}
      ${field('What makes it great?', '<textarea name="description" required maxlength="600" rows="4"></textarea>')}
      ${field('Address or area (optional)', '<input name="address" maxlength="120">')}
      ${field('Website (optional)', '<input name="website" maxlength="290" autocapitalize="none">')}
      ${field('Photo (optional)', '<input name="photo" type="file" accept="image/*">')}
      <button class="primary">${isAdmin() ? 'Add business' : 'Send for approval'}</button><p role="status"></p></form>`) +
    (list.map(x => bizCard(x, n, false)).join('') || empty(q.error ? 'Could not load businesses.' : 'No businesses yet. Add the first one.'));
}

async function suggest() {
  if (need('Suggest an event', 'suggest events')) return;
  const q = await c.db.from('event_submissions').select('*').eq('user_id', c.user.id).order('created_at', { ascending: false });
  c.app.innerHTML = '<p><a href="#events">← All events</a></p>' + c.head('Events', 'Suggest an event', isAdmin() ? 'Your events go straight to the list.' : 'An admin approves it before it shows.') +
    `<form class="card" data-cform="event_submissions">
      ${field('Event name', '<input name="name" required maxlength="100">')}
      ${field('Date', `<input name="event_date" type="date" required min="${new Date().toLocaleDateString('en-CA')}">`)}
      ${field('Time (optional)', '<input name="event_time" maxlength="60" placeholder="6:00 PM">')}
      ${field('Place', '<input name="place" required maxlength="120">')}
      ${field('About', '<textarea name="info" required maxlength="600" rows="4"></textarea>')}
      ${field('Link (optional)', '<input name="url" maxlength="290" autocapitalize="none">')}
      <button class="primary">${isAdmin() ? 'Add event' : 'Send for approval'}</button><p role="status"></p></form>` +
    (q.data?.length ? `<section class="card"><h3>Your events</h3>${q.data.map(x => `<p>${E(x.name)} · <span class="c-tag">${x.status === 'approved' ? 'Live' : 'Waiting'}</span> ${del('event_submissions', x.id, 'Remove')}</p>`).join('')}</section>` : '');
}

async function approvals() {
  if (!isAdmin()) { c.app.innerHTML = c.head('Admin', 'Access restricted', 'Administrator access only.'); return; }
  const [b, e, p] = await Promise.all([
    c.db.from('businesses').select('*').eq('status', 'pending'),
    c.db.from('event_submissions').select('*').eq('status', 'pending'),
    c.db.from('polls').select('*').order('created_at', { ascending: false }).limit(10)]);
  const biz = b.data || [], ev = e.data || [], n = await names([...biz.map(x => x.owner_id), ...ev.map(x => x.user_id)]);
  c.app.innerHTML = '<p><a href="#admin">← Admin</a></p>' + c.head('Admin', 'Approvals and polls', 'Review submissions and ask a question.') +
    `<form class="card" data-cform="polls"><h3>New poll or question of the day</h3>
      ${field('Question', '<input name="question" required maxlength="200">')}
      ${field('Answers, one per line (2 to 6)', '<textarea name="options" required rows="4"></textarea>')}
      <button class="primary">Post poll</button><p role="status"></p></form>` +
    (p.data || []).map(x => `<section class="card"><p>${E(x.question)}</p><div class="c-row">${x.active ? '<span class="c-tag">On the feed</span>' : ''}${del('polls', x.id)}</div></section>`).join('') +
    `<h3>Events waiting · ${ev.length}</h3>` + (ev.map(x => `<section class="card"><h3>${E(x.name)}</h3><p>${E(x.event_date)} ${E(x.event_time || '')}<br>${E(x.place)}</p><p class="c-text">${c.rich(x.info)}</p>${link(x.url) ? `<p><a href="${E(x.url)}" target="_blank" rel="noopener nofollow">${E(x.url)}</a></p>` : ''}<p class="mini">From ${by(n, x.user_id)}</p><div class="c-row">${approve('event_submissions', x.id)}${del('event_submissions', x.id, 'Decline')}</div></section>`).join('') || empty('None')) +
    `<h3>Businesses waiting · ${biz.length}</h3>` + (biz.map(x => bizCard(x, n, true)).join('') || empty('None'));
}

async function pollCard() {
  const q = await c.db.from('polls').select('*').eq('active', true).order('created_at', { ascending: false }).limit(1);
  const p = q.data?.[0]; if (!p) return '';
  const [mine, res] = await Promise.all([
    c.db.from('poll_votes').select('choice').eq('poll_id', p.id).eq('user_id', c.user.id).maybeSingle(),
    c.db.rpc('poll_results', { target: p.id })]);
  const voted = mine.data?.choice, counts = {}; (res.data || []).forEach(r => counts[r.choice] = Number(r.votes));
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return `<section class="card c-poll"><p class="c-tag">Question of the day</p><h3>${E(p.question)}</h3>${p.options.map((o, i) => {
    if (voted === undefined || voted === null) return `<button type="button" class="c-option" data-cvote="${i}" data-id="${p.id}">${E(o)}</button>`;
    const pct = total ? Math.round((counts[i] || 0) * 100 / total) : 0;
    return `<div class="c-result"><i style="width:${pct}%"></i><span>${voted === i ? '✓ ' : ''}${E(o)}</span><b>${pct}%</b></div>`;
  }).join('')}<p class="mini">${total} vote${total === 1 ? '' : 's'}</p></section>`;
}

const GENDERS = ['Woman', 'Man', 'Non-binary'];
const signedUrls = async paths => paths.length ? ((await c.db.storage.from('fcc-dating').createSignedUrls(paths, 900)).data || []).map(s => s.signedUrl) : [];
const myDating = async () => (await c.db.from('dating_profiles').select('*').eq('user_id', c.user.id).maybeSingle()).data;
const here = () => location.hash;
const gallery = urls => urls.length ? `<div class="c-shots">${urls.map(u => `<img src="${E(u)}" alt="Dating photo">`).join('')}</div>` : '<div class="c-nophoto">No photo yet</div>';
const safety = id => `<div class="safety"><button type="button" data-block="${id}"><x-i n=ban></x-i>Block</button><button type="button" data-report="profile" data-id="${id}"><x-i n=flag></x-i>Report</button></div>`;

async function dating(sub) {
  if (need('Dating', 'use Dating')) return;
  const at = here(), me = await myDating();
  if (here() !== at) return;
  const tab = me?.dating_opted_in ? (sub || 'browse') : 'me';
  const top = c.head('Dating', 'Dating', 'Optional, and only for adults 18+.') + (me?.dating_opted_in
    ? `<div class="c-chips">${[['browse', '#dating', 'Browse'], ['matches', '#dating/matches', 'Matches'], ['me', '#dating/me', 'My profile']].map(([k, h, l]) => `<a href="${h}" class="${tab === k || (tab === 'chat' && k === 'matches') ? 'on' : ''}">${l}</a>`).join('')}</div>` : '');
  if (tab === 'me') return datingProfile(me, top, at);
  if (tab === 'matches') return datingMatches(top, at);
  if (tab === 'chat') return datingChat(at.split('/')[2], top, at);
  return datingBrowse(top, at);
}

async function datingProfile(me, top, at) {
  const paths = (me?.photo_urls || []).filter(p => p.startsWith(c.user.id + '/')), urls = await signedUrls(paths);
  if (here() !== at) return;
  const see = me?.who_to_see || [];
  c.app.innerHTML = top + `<form class="card" id="c-dform"><h3>${me ? 'Your dating profile' : 'Join Dating'}</h3><p class="mini">Members who join Dating will see your username, age, gender, bio and dating photos.</p>
    ${field('Age', `<input name="age" type="number" min="18" max="120" required value="${E(me?.age || '')}">`)}
    ${field('I am a', `<select name="gender" required><option value="">Choose…</option>${GENDERS.map(g => `<option ${me?.gender === g ? 'selected' : ''}>${g}</option>`).join('')}</select>`)}
    <fieldset class="c-checks"><legend>Show me (leave empty for everyone)</legend>${GENDERS.map(g => `<label><input type="checkbox" name="see" value="${g}" ${see.includes(g) ? 'checked' : ''}> ${g}</label>`).join('')}</fieldset>
    ${field('About me', `<textarea name="bio" required maxlength="300" rows="4">${E(me?.bio || '')}</textarea>`)}
    <label class="c-checks"><input type="checkbox" required ${me ? 'checked' : ''}> I am 18 or older</label>
    <button class="primary">${me ? 'Save' : 'Join Dating'}</button><p role="status"></p></form>` +
    (me ? `<section class="card" id="c-dating"><h3>Your dating photos</h3><p class="mini">Stored privately, for members who joined Dating. Up to 4.</p><div class="c-grid">${urls.map((u, i) => `<figure><img src="${E(u)}" alt="Dating photo ${i + 1}"><button type="button" class="smallbtn" data-cphoto="${E(paths[i])}">Remove</button></figure>`).join('')}</div>${paths.length < 4 ? '<label class="smallbtn c-upload">＋ Add photo<input type="file" accept="image/jpeg,image/png,image/webp" data-cdating hidden></label>' : ''}<p class="mini" role="status"></p></section>
    <p class="c-center"><button type="button" class="smallbtn" data-cleave>Leave Dating</button></p>` : '');
}

async function datingBrowse(top, at) {
  const q = await c.db.rpc('dating_candidates'), p = q.data?.[0];
  const urls = p ? await signedUrls(p.photo_urls || []) : [];
  if (here() !== at) return;
  c.app.innerHTML = top + (p ? `<article class="card c-date">${gallery(urls)}<h3><a href="#profile/${p.user_id}">@${E(p.username)}</a>, ${E(p.age)}</h3><p><span class="c-tag">${E(p.gender)}</span></p><p class="c-text">${E(p.bio)}</p>
    <div class="c-choose"><button type="button" data-dpass="${p.user_id}">Pass</button><button type="button" class="yes" data-dlike="${p.user_id}"><x-i n=heartf></x-i>Like</button></div>${safety(p.user_id)}</article>`
    : empty(q.error ? 'Could not load profiles.' : 'No one new right now. Check back soon.'));
}

async function datingMatches(top, at) {
  const q = await c.db.rpc('dating_matches_for_me'), list = q.data || [], n = await names(list.map(x => x.user_id));
  const faces = await Promise.all(list.map(x => signedUrls((x.photo_urls || []).slice(0, 1))));
  if (here() !== at) return;
  c.app.innerHTML = top + (list.map((x, i) => `<a class="card c-match" href="#dating/chat/${x.user_id}">${faces[i][0] ? `<img src="${E(faces[i][0])}" alt="">` : '<span class="c-face"><x-i n=heartf></x-i></span>'}<span><b>@${E(n[x.user_id] || 'member')}</b>, ${E(x.age)}<br><small>Tap to chat</small></span></a>`).join('') || empty('No matches yet. When you both like each other, they show up here.'));
}

const bubbles = list => list.map(m => `<div class="bubble${m.sender_id === c.user.id ? ' mine' : ''}"><span>${c.rich(m.body)}</span></div>`).join('') || '<p class="mini">Say hello</p>';

async function datingChat(other, top, at) {
  const [lo, hi] = [c.user.id, other].sort();
  const t = await c.db.from('dating_threads').select('id').eq('user_low', lo).eq('user_high', hi).maybeSingle();
  const m = await c.db.from('dating_matches').select('user_low').eq('user_low', lo).eq('user_high', hi).maybeSingle();
  if (!t.data || !m.data) { if (here() === at) c.app.innerHTML = top + empty('This match is no longer available.'); return; }
  const load = async () => (await c.db.from('dating_messages').select('*').eq('thread_id', t.data.id).order('created_at', { ascending: true }).limit(200)).data || [];
  const n = await names([other]), first = await load();
  if (here() !== at) return;
  c.app.innerHTML = top + `<section class="card"><h3><a href="#profile/${other}">@${E(n[other] || 'member')}</a></h3>${safety(other)}<button type="button" class="smallbtn" data-cunmatch="${other}">Unmatch</button>
    <div class="dm-list" id="c-dlist">${bubbles(first)}</div><form id="c-dchat" data-thread="${t.data.id}"><input name="body" required maxlength="1000" placeholder="Message…" autocomplete="off"><button class="primary">Send</button></form><p class="mini">Site admins can review dating messages.</p><p class="mini" role="status"></p></section>`;
  let seen = first.length;
  clearInterval(window.fccDatingTimer);
  window.fccDatingTimer = setInterval(async () => {
    const box = document.getElementById('c-dlist');
    if (here() !== at || !box) return clearInterval(window.fccDatingTimer);
    const list = await load();
    if (list.length !== seen && box.isConnected) { seen = list.length; box.innerHTML = bubbles(list); box.scrollTop = box.scrollHeight; }
  }, 4000);
  const box = document.getElementById('c-dlist'); box.scrollTop = box.scrollHeight;
}

document.addEventListener('click', async ev => {
  const t = ev.target.closest('[data-dlike],[data-dpass],[data-cunmatch],[data-cleave]');
  if (!t || !c?.user) return;
  const d = t.dataset;
  if (d.cunmatch && !confirm('Unmatch? You won’t be able to message each other in Dating.')) return;
  let r;
  t.disabled = true;
  if (d.dlike) r = await c.db.rpc('dating_like', { p_target: d.dlike });
  else if (d.dpass) r = await c.db.rpc('dating_pass', { p_target: d.dpass });
  else if (d.cunmatch) r = await c.db.rpc('dating_pass', { p_target: d.cunmatch });
  else {
    if (!confirm('Leave Dating? Your dating profile, photos and matches will be removed.')) { t.disabled = false; return; }
    const me = await myDating();
    if (me?.photo_urls?.length) await c.db.storage.from('fcc-dating').remove(me.photo_urls);
    r = await c.db.rpc('leave_dating');
  }
  if (r.error) { t.disabled = false; alert('That didn’t work. Please try again.'); return; }
  if (d.dlike && r.data === true) alert('It’s a match! Find them under Matches.');
  if (d.cunmatch) { location.hash = '#dating/matches'; return; }
  await c.render();
});

document.addEventListener('submit', async ev => {
  const form = ev.target.closest('#c-dform,#c-dchat');
  if (!form || !c?.user) return;
  ev.preventDefault();
  const f = new FormData(form), btn = form.querySelector('button.primary'), note = form.parentElement.querySelector('#c-dchat ~ [role="status"]') || form.querySelector('[role="status"]');
  btn.disabled = true;
  if (form.id === 'c-dchat') {
    const body = String(f.get('body')).trim();
    if (!body) { btn.disabled = false; return; }
    const r = await c.db.from('dating_messages').insert({ thread_id: form.dataset.thread, sender_id: c.user.id, body });
    btn.disabled = false;
    if (r.error) { note.textContent = 'Could not send.'; return; }
    await c.render();
    return;
  }
  const row = { age: Number(f.get('age')), gender: f.get('gender'), bio: String(f.get('bio')).trim(), who_to_see: f.getAll('see'), dating_opted_in: true, active: true };
  if (!(row.age >= 18) || !row.gender || !row.bio) { btn.disabled = false; note.textContent = 'Age (18+), gender and about me are required.'; return; }
  const existing = await myDating();
  const r = existing ? await c.db.from('dating_profiles').update(row).eq('user_id', c.user.id) : await c.db.from('dating_profiles').insert({ user_id: c.user.id, ...row });
  if (r.error) { btn.disabled = false; note.textContent = 'Could not save. Please try again.'; return; }
  if (!existing) location.hash = '#dating';
  await c.render();
});

async function after(ctx) {
  c = ctx;
  const [page = 'feed', sub] = location.hash.slice(1).split('/'), at = page || 'feed';
  if ((at === 'signup' || at === 'login') && !document.getElementById('c-rules'))
    c.app.insertAdjacentHTML('beforeend', '<p class="c-center" id="c-rules"><a href="#rules">Community rules</a></p>');
  if (at === 'events' && !sub && c.user && !document.getElementById('c-suggest'))
    c.app.insertAdjacentHTML('afterbegin', '<p id="c-suggest"><a class="smallbtn c-btn" href="#suggest">＋ Suggest an event</a></p>');
  if (at === 'account') c.app.insertAdjacentHTML('beforeend', '<p class="c-center"><a href="#rules">Community rules</a></p>');
  if (!c.user) return;
  if (at === 'feed' && !document.getElementById('c-hub')) {
    const poll = await pollCard();
    if ((location.hash.slice(1) || 'feed') !== 'feed' || document.getElementById('c-hub')) return;
    c.app.insertAdjacentHTML('afterbegin', `<div id="c-hub">${poll}</div>`);
  }
  if (at === 'admin' && !sub && isAdmin()) {
    const [b, e] = await Promise.all(['businesses', 'event_submissions'].map(t => c.db.from(t).select('id').eq('status', 'pending')));
    const waiting = (b.data?.length || 0) + (e.data?.length || 0);
    c.app.insertAdjacentHTML('afterbegin', `<a class="card note" href="#approvals"><strong><x-i n=check></x-i>Approvals and polls${waiting ? ' · ' + waiting + ' waiting' : ''}</strong><span class="mini">Events, businesses and the question of the day</span></a>`);
  }
}

document.addEventListener('click', async ev => {
  const t = ev.target.closest('[data-cshare],[data-cdel],[data-capprove],[data-cstatus],[data-cvote],[data-cphoto]');
  if (!t || !c) return;
  const d = t.dataset;
  if ('cshare' in d) {
    const note = document.getElementById('c-shared');
    try {
      if (navigator.share) await navigator.share({ title: 'First Coast Circle', text: 'Join me on First Coast Circle, a Jacksonville community.', url: SITE });
      else { await navigator.clipboard.writeText(SITE); note.textContent = 'Link copied ✓'; }
    } catch (e) { if (e.name !== 'AbortError') note.textContent = 'Copy this link: ' + SITE; }
    return;
  }
  if (!c.user) return;
  let r;
  if (d.cdel) { if (!confirm('Delete this?')) return; r = await c.db.from(d.cdel).delete().eq('id', d.id); }
  else if (d.capprove) r = await c.db.from(d.capprove).update({ status: 'approved' }).eq('id', d.id);
  else if (d.cstatus) r = await c.db.from('listings').update({ status: d.cstatus }).eq('id', d.id);
  else if (d.cvote) {
    r = await c.db.from('poll_votes').insert({ poll_id: d.id, user_id: c.user.id, choice: Number(d.cvote) });
    if (!r.error) { const box = t.closest('.c-poll'); box.outerHTML = await pollCard(); return; }
  } else {
    if (!confirm('Remove this photo?')) return;
    const q = await c.db.from('dating_profiles').select('photo_urls').eq('user_id', c.user.id).maybeSingle();
    r = await c.db.from('dating_profiles').update({ photo_urls: (q.data?.photo_urls || []).filter(p => p !== d.cphoto) }).eq('user_id', c.user.id);
    if (!r.error) await c.db.storage.from('fcc-dating').remove([d.cphoto]);
  }
  if (r.error) { alert('That didn’t work. Please try again.'); return; }
  await c.render();
});

document.addEventListener('change', async ev => {
  const input = ev.target.closest('[data-cdating]');
  if (!input || !c?.user) return;
  const file = input.files?.[0], note = input.closest('section').querySelector('[role="status"]');
  if (!file) return;
  if (file.size > 10 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { note.textContent = 'Choose a JPG, PNG or WebP under 10 MB.'; return; }
  note.textContent = 'Uploading…';
  const path = `${c.user.id}/${Date.now()}.${file.type.split('/')[1]}`;
  const up = await c.db.storage.from('fcc-dating').upload(path, file, { contentType: file.type });
  if (up.error) { note.textContent = 'Upload failed. Please try again.'; return; }
  const q = await c.db.from('dating_profiles').select('photo_urls').eq('user_id', c.user.id).maybeSingle();
  const r = await c.db.from('dating_profiles').update({ photo_urls: [...(q.data?.photo_urls || []), path].slice(0, 4) }).eq('user_id', c.user.id);
  if (r.error) { await c.db.storage.from('fcc-dating').remove([path]); note.textContent = 'Could not save the photo.'; return; }
  await c.render();
});

document.addEventListener('submit', async ev => {
  const form = ev.target.closest('[data-cform]');
  if (!form || !c?.user) return;
  ev.preventDefault();
  const table = form.dataset.cform, f = new FormData(form), btn = form.querySelector('button.primary'), note = form.querySelector('[role="status"]');
  const row = {};
  for (const [k, v] of f.entries()) if (k !== 'photo') row[k] = String(v).trim() || null;
  if ('website' in row) row.website = fixUrl(row.website);
  if ('url' in row) row.url = fixUrl(row.url);
  if (table === 'polls') {
    row.options = String(row.options || '').split('\n').map(s => s.trim()).filter(Boolean);
    if (row.options.length < 2 || row.options.length > 6) { note.textContent = 'Add 2 to 6 answers, one per line.'; return; }
  }
  btn.disabled = true; note.textContent = 'Saving…';
  try {
    const file = f.get('photo');
    if (file && file.size) row.photo_url = (await c.uploadFile(file, true)).url;
    if (table === 'listings') row.user_id = c.user.id;
    if (table === 'businesses') { row.owner_id = c.user.id; row.status = isAdmin() ? 'approved' : 'pending'; }
    if (table === 'event_submissions') { row.user_id = c.user.id; row.status = isAdmin() ? 'approved' : 'pending'; }
    if (table === 'polls') { const off = await c.db.from('polls').update({ active: false }).eq('active', true); if (off.error) throw off.error; }
    const r = await c.db.from(table).insert(row);
    if (r.error) throw r.error;
  } catch (e) { btn.disabled = false; note.textContent = 'Could not save. Check the fields and try again.'; return; }
  await c.render();
  if (row.status === 'pending') alert('Sent! An admin will review it.');
});

window.fccRoutes = {
  dating: (ctx, sub) => { c = ctx; return dating(sub); },
  rules: ctx => { c = ctx; rules(); },
  contact: ctx => { c = ctx; contact(); },
  invite: ctx => { c = ctx; invite(); },
  market: (ctx, sub) => { c = ctx; return market(sub); },
  businesses: ctx => { c = ctx; return businesses(); },
  suggest: ctx => { c = ctx; return suggest(); },
  approvals: ctx => { c = ctx; return approvals(); }
};
window.fccAfter = after;
window.fccEvents = async (ctx, list) => {
  if (!ctx.user) return;
  const q = await ctx.db.from('event_submissions').select('*').eq('status', 'approved').gte('event_date', new Date().toLocaleDateString('en-CA'));
  for (let i = list.length - 1; i >= 0; i--) if (list[i].member) list.splice(i, 1);
  for (const x of q.data || []) {
    const [y, m, d] = x.event_date.split('-').map(Number);
    list.push({ member: true, id: 'u-' + x.id, name: x.name, date: x.event_date, when: new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) + ' · ' + (x.event_time || 'Time not listed'), where: x.place, info: x.info, url: link(x.url) });
  }
  list.sort((a, b) => a.date.localeCompare(b.date));
};
})();
