/* Florida city circles: visit a city, ask a local, trip guides, hosts, city stamps and votes */
(() => {
let c;
const E = s => c.esc(s);
const icon = n => `<x-i n=${n}></x-i>`;
const CITIES = {
  jacksonville: { name: 'Jacksonville', tag: 'Home circle', art: ['#006778', '#d7a22a'], spots: ['Jacksonville Beach Pier', 'Riverside Arts Market', 'Friendship Fountain'] },
  'st-augustine': { name: 'St. Augustine', tag: 'First Coast', art: ['#7a3b2e', '#e0a85a'], spots: ['Castillo de San Marcos', 'St. George Street', 'St. Augustine Lighthouse', 'Bridge of Lions'] },
  fernandina: { name: 'Fernandina Beach', tag: 'First Coast', art: ['#0f4c5c', '#7fc8b8'], spots: ['Centre Street', 'Fort Clinch State Park', 'Main Beach Park'] },
  gainesville: { name: 'Gainesville', tag: 'North Central', art: ['#1f4d2b', '#f0a04b'], spots: ['Paynes Prairie Preserve State Park', 'Devil’s Millhopper', 'Florida Museum of Natural History'] },
  orlando: { name: 'Orlando', tag: 'Central Florida', art: ['#2d2a6e', '#e66a9d'], spots: ['Lake Eola Park', 'Harry P. Leu Gardens', 'Orlando Museum of Art'] },
  tampa: { name: 'Tampa', tag: 'Gulf Coast', art: ['#8a1c3a', '#f2b134'], spots: ['Tampa Riverwalk', 'Ybor City', 'Bayshore Boulevard'] }
};
const face = p => `<span class="dm-face avi">${p?.avatar_url ? `<img src="${E(p.avatar_url)}" alt="">` : E((p?.username || '?')[0].toUpperCase())}</span>`;
const person = p => `<a class="who-link" href="#profile/${p.id}">${face(p)}<b>@${E(p.username || 'member')}</b></a>`;
const banner = slug => { const x = CITIES[slug]; return `background:linear-gradient(135deg,${x.art[0]},${x.art[1]})`; };
const slugOf = s => String(s || '').replace(/^city-/, '');

async function index() {
  const at = location.hash;
  const [votes, mine, stamps] = await Promise.all([c.db.rpc('city_vote_counts'), c.db.from('city_votes').select('*').eq('user_id', c.user.id), c.db.from('passport_stamps').select('*').eq('user_id', c.user.id)]);
  if (location.hash !== at) return;
  const got = new Set((stamps.data || []).filter(x => String(x.spot).startsWith('city-')).map(x => slugOf(x.spot))), my = mine.data?.[0]?.city || '';
  c.app.innerHTML = c.head('Florida', 'City circles', 'Visit another city. Home stays Jacksonville.') +
    `<div class="v-grid">${Object.entries(CITIES).map(([slug, x]) => `<a href="#cities/${slug}" style="${banner(slug)}"><small>${E(x.tag)}</small><b>${E(x.name)}</b>${got.has(slug) ? `<i>${icon('check')}Visited</i>` : ''}</a>`).join('')}</div>` +
    `<section class="card"><h3>Vote for the next city</h3><p class="mini">Which city should we grow in next?</p><form id="v-vote"><input name="city" required maxlength="30" list="v-list" placeholder="Type a Florida city" aria-label="City" value="${E(my)}"><datalist id="v-list">${['St. Augustine', 'Fernandina Beach', 'Gainesville', 'Orlando', 'Tampa', 'Tallahassee', 'Ocala', 'Daytona Beach', 'Miami', 'Pensacola'].map(n => `<option>${n}</option>`).join('')}</datalist><button class="primary">${my ? 'Change vote' : 'Vote'}</button></form><ul class="v-votes">${(votes.data || []).slice(0, 8).map(v => `<li><span>${E(v.city)}</span><b>${v.votes}</b></li>`).join('') || '<li class="mini">No votes yet.</li>'}</ul></section>`;
}

async function cityPage(slug) {
  const at = location.hash, city = CITIES[slug];
  const [p, h, st] = await Promise.all([c.db.from('city_posts').select('*').eq('city', slug).order('created_at', { ascending: false }), c.db.from('city_hosts').select('*').eq('city', slug), c.db.from('passport_stamps').select('*').eq('user_id', c.user.id).eq('spot', 'city-' + slug)]);
  const posts = (p.data || []).filter(x => x.city === slug), hosts = (h.data || []).filter(x => x.city === slug);
  const rep = posts.length ? (await c.db.from('city_replies').select('*').in('post_id', posts.map(x => x.id)).order('created_at', { ascending: true })).data || [] : [];
  const ids = [...new Set([...posts, ...hosts, ...rep].map(x => x.user_id))];
  const people = ids.length ? Object.fromEntries(((await c.db.from('profiles').select('id,username,avatar_url').in('id', ids)).data || []).map(x => [x.id, x])) : {};
  if (location.hash !== at) return;
  const by = id => people[id] || { id, username: 'member' };
  const admin = !!c.me?.is_admin;
  const list = [...posts.map(x => ({ ...x, by: by(x.user_id), replies: rep.filter(r => r.post_id === x.id).map(r => ({ ...r, by: by(r.user_id) })) }))];
  const tools = (table, x) => x.user_id === c.user.id || admin ? `<button type="button" class="h-link" data-vdel="${table}" data-id="${x.id}">Delete</button>` : `<button type="button" class="h-link" data-report="profile" data-id="${x.user_id}">Report</button>`;
  const card = x => `<section class="card v-post"><p class="c-tag">${x.kind === 'guide' ? 'Trip guide' : 'Ask a local'}</p><h3>${E(x.title)}</h3>${x.body ? `<p class="c-text">${c.rich(x.body)}</p>` : ''}<div class="v-by">${person(x.by)} ${tools('city_posts', x)}</div>${x.replies.map(r => `<div class="v-reply">${person(r.by)}<p>${c.rich(r.body)}</p>${tools('city_replies', r)}</div>`).join('')}<form class="v-answer" data-vreply="${x.id}"><input name="body" required maxlength="500" placeholder="${x.kind === 'guide' ? 'Add a comment…' : 'Answer…'}" aria-label="Reply"><button class="smallbtn">Send</button></form></section>`;
  const allHosts = [...hosts.map(x => ({ ...by(x.user_id), hostId: x.user_id }))];
  const visited = !!(st.data || []).find(x => x.spot === 'city-' + slug);
  c.app.innerHTML = `<p><a href="#cities">← All cities</a></p><header class="v-hero" style="${banner(slug)}"><small>${E(city.tag)}</small><h1>${E(city.name)}</h1></header>` +
    `<section class="card"><h3>City host</h3>${allHosts.map(x => `<div class="v-by">${person(x)}${admin ? ` <button type="button" class="h-link" data-vunhost="${x.hostId}">Remove</button>` : ''}</div>`).join('') || '<p class="mini">No host yet. A host welcomes visitors and answers questions.</p>'}${admin ? '<form id="v-host"><input name="username" required maxlength="24" placeholder="Username to make host" aria-label="Host username"><button class="smallbtn">Add host</button></form>' : ''}</section>` +
    `<section class="card"><h3>Worth seeing</h3>${city.spots.map(s => `<p class="v-spot">${icon('pin')}<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s + ' ' + city.name + ' FL')}" target="_blank" rel="noopener">${E(s)}</a></p>`).join('')}${slug === 'jacksonville' ? '<p><a class="smallbtn c-btn" href="#passport">Open Jax Passport</a></p>' : `<button type="button" class="smallbtn" data-vstamp="${visited ? 1 : ''}">${visited ? '✓ City stamp collected' : 'I’m here: stamp my passport'}</button>`}</section>` +
    `<section class="card"><h3>Post to ${E(city.name)}</h3><form id="v-post"><select name="kind" aria-label="Type"><option value="question">Ask a local</option><option value="guide">Share a trip guide</option></select><input name="title" required maxlength="100" placeholder="Your question or guide title" aria-label="Title"><textarea name="body" maxlength="1500" rows="3" placeholder="Details" aria-label="Details"></textarea><button class="primary">Post</button></form></section>` +
    (list.map(card).join('') || '<div class="card empty">No posts yet. Ask the first question.</div>');
}

const redraw = async () => { const y = scrollY; await c.render(); scrollTo(0, y); };
const current = () => location.hash.split('/')[1];
document.addEventListener('click', async ev => {
  const t = ev.target.closest('[data-vstamp],[data-vdel],[data-vunhost]');
  if (!t || !c?.user) return;
  const d = t.dataset; let r;
  if ('vstamp' in d) {
    const spot = 'city-' + current();
    if (d.vstamp && !confirm('Remove this stamp?')) return;
    r = d.vstamp ? await c.db.from('passport_stamps').delete().eq('user_id', c.user.id).eq('spot', spot) : await c.db.from('passport_stamps').insert({ user_id: c.user.id, spot });
  }
  if (d.vdel) { if (!confirm('Delete this?')) return; r = await c.db.from(d.vdel).delete().eq('id', d.id); }
  if (d.vunhost) r = await c.db.from('city_hosts').delete().eq('city', current()).eq('user_id', d.vunhost);
  if (r?.error) return alert('That didn’t work. Please try again.');
  await redraw();
});
document.addEventListener('submit', async ev => {
  const f = ev.target.closest('#v-vote,#v-post,#v-host,[data-vreply]');
  if (!f || !c?.user) return;
  ev.preventDefault();
  const btn = f.querySelector('button'), v = n => f.elements[n].value.trim();
  btn.disabled = true;
  let r;
  if (f.id === 'v-vote') r = await c.db.from('city_votes').upsert({ user_id: c.user.id, city: v('city') }, { onConflict: 'user_id' });
  else if (f.id === 'v-post') r = await c.db.from('city_posts').insert({ user_id: c.user.id, city: current(), kind: v('kind'), title: v('title'), body: v('body') });
  else if (f.id === 'v-host') {
    const found = await c.db.from('profiles').select('id,username').ilike('username', v('username').replace(/^@/, '').replace(/_/g, '\\_')).maybeSingle();
    if (!found.data) { btn.disabled = false; return alert('No member has that username.'); }
    r = await c.db.from('city_hosts').insert({ city: current(), user_id: found.data.id });
  } else r = await c.db.from('city_replies').insert({ user_id: c.user.id, post_id: f.dataset.vreply, body: v('body') });
  if (r.error) { btn.disabled = false; return alert('Could not save. Please try again.'); }
  await redraw();
});

window.fccRoutes.cities = (ctx, id) => {
  c = ctx;
  if (!c.user) { c.app.innerHTML = c.head('Florida', 'City circles', '') + c.gate('visit other cities'); return; }
  return CITIES[id] ? cityPage(id) : index();
};
const after = window.fccAfter;
window.fccAfter = async ctx => {
  await after?.(ctx);
  const chips = document.querySelector('#c-hub .c-chips');
  if (chips && !chips.querySelector('[href="#cities"]')) chips.insertAdjacentHTML('afterbegin', `<a href="#cities">${icon('map')}Cities</a>`);
};
})();
