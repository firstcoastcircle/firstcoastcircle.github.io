/* Profile layout: square photo beside the name, Jax stamps, and Photos / Check-ins tabs */
(() => {
let c, view = 'all';
const E = s => c.esc(s);
const INK = ['#00616f', '#b23b2e', '#5b3f8c'];
const titled = s => s.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
function layout(hero) {
  hero.classList.add('pf-c');
  const cover = hero.querySelector('.profile-cover');
  if (cover && /url\((&quot;|['"])?(['"])?\)/.test(cover.getAttribute('style') || '')) cover.remove();
  const id = document.createElement('div'); id.className = 'pf-id';
  const info = document.createElement('div'); info.className = 'pf-info';
  const pic = hero.querySelector('.pic-wrap'); if (!pic) return;
  pic.before(id);
  id.append(pic, info);
  for (const s of [':scope > .real-name', ':scope > h2', ':scope > .city', ':scope > .profile-stats']) { const x = hero.querySelector(s); if (x) info.append(x); }
  const actions = document.createElement('div'); actions.className = 'pf-actions';
  const list = [...hero.querySelectorAll(':scope > [data-act="follow"], :scope > [data-message], :scope > a.smallbtn, :scope > [data-gchallenge]')];
  if (list.length) { list[0].before(actions); actions.append(...list); }
}
const SHORT = { pier: 'Beach Pier', hanna: 'Hanna Park', talbot: 'Little Talbot', kingsley: 'Kingsley', zoo: 'The Zoo', caroline: 'Fort Caroline', arboretum: 'Arbor\u00adetum', fountain: 'Friendship Fountain', treaty: 'Treaty Oak', sanmarco: 'San Marco', cummer: 'Cummer Museum', ram: 'Arts Market', memorial: 'Memorial Park', fivepoints: 'Five Points' };
async function names(spots) {
  const known = Object.fromEntries((window.fccSpots || []).map(x => [x[0], x[1]]));
  const ids = spots.filter(s => s.startsWith('v-')).map(s => s.slice(2));
  if (ids.length) for (const v of (await c.db.from('venues').select('id,name').in('id', ids)).data || []) known['v-' + v.id] = v.name;
  return spots.map(s => SHORT[s] || known[s] || (s.startsWith('city-') ? titled(s.slice(5)) : '')).filter(Boolean);
}
async function stamps(hero, who) {
  const own = who === c.user.id;
  const r = await c.db.rpc('profile_stamps', { target: who });
  if (r.error) return;
  const all = await names((r.data || []).map(x => typeof x === 'string' ? x : x.profile_stamps));
  const shown = own ? !!(await c.db.from('stamp_show').select('user_id').eq('user_id', who).maybeSingle()).data : true;
  if (!hero.isConnected || document.getElementById('pf-stamps') || (!own && !all.length)) return;
  const seals = all.slice(0, 3).map((n, i) => `<span class="pf-seal" style="--ink-c:${INK[i]}">${E(n)}</span>`).join('');
  hero.insertAdjacentHTML('beforeend', `<div id="pf-stamps"><div class="pf-head"><b>${own ? 'My Jax stamps' : 'Jax stamps'}</b>${own ? '<a href="#passport">See all</a>' : `<span>${all.length}</span>`}</div>
    <div class="pf-seals">${seals}${own ? '<a class="pf-seal next" href="#passport">Next?</a>' : ''}</div>
    ${own ? `<label class="pf-show"><input type="checkbox" ${shown ? 'checked' : ''}> Let others see my stamps</label>` : ''}</div>`);
  const box = hero.querySelector('#pf-stamps input');
  if (box) box.onchange = async () => {
    box.disabled = true;
    const q = box.checked ? await c.db.from('stamp_show').insert({ user_id: who }) : await c.db.from('stamp_show').delete().eq('user_id', who);
    box.disabled = false;
    if (q.error) { box.checked = !box.checked; alert('That didn’t save. Please try again.'); }
  };
}
/* Photos and Check-ins are filtered views of the person's posts */
function filter() {
  const box = document.getElementById('ptab'); if (!box) return;
  const posts = [...box.querySelectorAll(':scope > article')];
  let left = 0;
  for (const a of posts) {
    const keep = view === 'all' || (view === 'photos' ? !!a.querySelector('.post-media, img.post-media, video.post-media, [class*="carousel"]') : !!a.querySelector('.post-meta x-i[n="pin"], .post-meta [n="pin"]'));
    if (a.hidden === keep) a.hidden = !keep;
    if (keep) left++;
  }
  box.querySelector(':scope > .new-post')?.toggleAttribute('hidden', view !== 'all');
  const note = box.querySelector(':scope > .pf-none');
  const text = view === 'photos' ? 'No photos yet.' : 'No check-ins yet.';
  if (view !== 'all' && posts.length && !left) { if (!note) box.insertAdjacentHTML('beforeend', `<div class="card empty pf-none">${text}</div>`); }
  else note?.remove();
}
function tabs() {
  const nav = c.app.querySelector('.profile-tabs'), box = document.getElementById('ptab');
  if (!nav || !box || nav.querySelector('[data-pf]')) return;
  const first = nav.querySelector('a');
  first.insertAdjacentHTML('afterend', '<button type="button" data-pf="photos">Photos</button><button type="button" data-pf="places">Check-ins</button>');
  const paint = () => {
    nav.classList.toggle('pf-filtering', view !== 'all');
    nav.querySelectorAll('[data-pf]').forEach(b => b.classList.toggle('current', b.dataset.pf === view));
  };
  nav.addEventListener('click', e => {
    const b = e.target.closest('[data-pf]');
    if (b) { view = b.dataset.pf; if (!first.classList.contains('current')) { const keep = view; first.click(); view = keep; } }
    else if (e.isTrusted) view = 'all';
    paint(); filter();
  });
  new MutationObserver(filter).observe(box, { childList: true });
}
const before = window.fccAfter;
window.fccAfter = async ctx => {
  await before?.(ctx); c = ctx;
  const [page = 'feed', id] = location.hash.slice(1).split('/');
  if (!['profile', 'reposts', 'likes'].includes(page) || !ctx.user) return;
  const hero = ctx.app.querySelector('.profile-hero');
  if (!hero || hero.classList.contains('pf-c')) return;
  const who = !id || id === 'me' ? ctx.user.id : id;
  view = 'all';
  ctx.app.querySelector('.page-head')?.remove();
  layout(hero);
  tabs();
  if (!who.startsWith('a0700000-')) await stamps(hero, who);
};
})();
