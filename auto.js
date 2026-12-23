/* The automated local-update accounts: follow page, labels and the admin editor */
(() => {
let c;
const E = s => c.esc(s);
const BOT = 'a0700000-';
const ORDER = ['weather', 'storm', 'tides', 'jaguars', 'city', 'weekend'];
const face = p => `<img class="au-face" src="${E(p.avatar_url || '')}" alt="">`;
async function bots() {
  const a = await c.db.from('auto_accounts').select('*');
  if (!a.data?.length) return [];
  const p = await c.db.from('profiles').select('id,username,display_name,bio,avatar_url,cover_url').in('id', a.data.map(x => x.user_id));
  return a.data.sort((x, y) => ORDER.indexOf(x.key) - ORDER.indexOf(y.key)).map(x => ({ ...x, p: (p.data || []).find(q => q.id === x.user_id) })).filter(x => x.p);
}
async function updates() {
  c.app.innerHTML = c.head('Jacksonville', 'Local updates', 'Automated accounts. Follow the ones you want in your feed.') + (c.user ? '<div class="au-list"></div>' : c.gate('follow local updates'));
  if (!c.user) return;
  const [list, f] = await Promise.all([bots(), c.db.from('follows').select('following_id').eq('follower_id', c.user.id)]);
  const mine = new Set((f.data || []).map(x => x.following_id)), box = c.app.querySelector('.au-list');
  if (!box) return;
  box.innerHTML = list.filter(x => x.enabled || mine.has(x.user_id)).map(x => `<section class="card au-row"><a href="#profile/${x.user_id}">${face(x.p)}</a><div><a href="#profile/${x.user_id}"><b>${E(x.p.display_name || x.p.username)}</b></a> <span class="auto-tag" data-badge="auto" role="button" tabindex="0" title="First Coast Circle automated updates"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="2.6" fill="currentColor"/><path d="M7.4 16.6a6.5 6.5 0 0 1 0-9.2M16.6 7.4a6.5 6.5 0 0 1 0 9.2M4.4 19.6a10.8 10.8 0 0 1 0-15.2M19.6 4.4a10.8 10.8 0 0 1 0 15.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Automated</span><p class="mini">${E((x.p.bio || '').replace(/^Automated account[^.]*\.\s*/, ''))}</p></div><button type="button" class="${mine.has(x.user_id) ? 'outline' : 'primary'}" data-aufollow="${x.user_id}">${mine.has(x.user_id) ? 'Following' : 'Follow'}</button></section>`).join('');
  box.onclick = async e => {
    const b = e.target.closest('[data-aufollow]'); if (!b) return;
    b.disabled = true;
    const id = b.dataset.aufollow, on = mine.has(id);
    const r = on ? await c.db.from('follows').delete().eq('follower_id', c.user.id).eq('following_id', id) : await c.db.from('follows').insert({ follower_id: c.user.id, following_id: id });
    b.disabled = false;
    if (r.error) return alert('That didn’t work. Please try again.');
    on ? mine.delete(id) : mine.add(id);
    b.textContent = on ? 'Follow' : 'Following'; b.className = on ? 'primary' : 'outline';
  };
}
/* admin: edit each automated account's page */
async function editor() {
  if (c.me?.is_admin !== true) { c.app.innerHTML = c.head('Admin', 'Access restricted', 'Administrator access only.'); return; }
  c.app.innerHTML = '<p><a href="#admin">← Admin</a></p>' + c.head('Admin', 'Automated accounts', 'Edit each page, or turn its posting off.') + '<div class="au-edit"></div>';
  const list = await bots(), box = c.app.querySelector('.au-edit');
  if (!box) return;
  const when = t => t ? new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'not yet';
  box.innerHTML = list.map(x => `<details class="card au-card"><summary>${face(x.p)}<span><b>${E(x.p.display_name)}</b><small>${x.enabled ? 'Posting on' : 'Posting off'} · checked ${when(x.last_run)}${x.last_note?.startsWith('error') ? ' · had a problem' : ''}</small></span></summary>
    <form data-auedit="${x.user_id}">${x.p.cover_url ? `<img class="au-cover" src="${E(x.p.cover_url)}" alt="">` : ''}
    <label>Name<input name="name" maxlength="40" required value="${E(x.p.display_name || '')}"></label>
    <label>Bio<textarea name="bio" maxlength="200" rows="3">${E(x.p.bio || '')}</textarea></label>
    <label>New profile picture<input type="file" name="avatar" accept="image/jpeg,image/png,image/webp"></label>
    <label>New cover photo<input type="file" name="cover" accept="image/jpeg,image/png,image/webp"></label>
    <label class="au-on"><input type="checkbox" name="on" ${x.enabled ? 'checked' : ''}> Post automatically</label>
    <button class="primary">Save</button> <a class="smallbtn" href="#profile/${x.user_id}">View page</a><p class="mini" role="status"></p></form></details>`).join('');
  box.onsubmit = async e => {
    e.preventDefault();
    const f = e.target, note = f.querySelector('[role=status]'), btn = f.querySelector('button');
    btn.disabled = true; note.textContent = 'Saving…';
    try {
      const up = async k => f.elements[k].files[0] ? (await c.uploadFile(f.elements[k].files[0], true)).url : null;
      const r = await c.db.rpc('auto_edit', { target: f.dataset.auedit, new_name: f.elements.name.value, new_bio: f.elements.bio.value, new_avatar: await up('avatar'), new_cover: await up('cover'), is_on: f.elements.on.checked });
      if (r.error) throw r.error;
      note.textContent = 'Saved.';
      f.closest('details').querySelector('summary b').textContent = f.elements.name.value;
    } catch (err) { note.textContent = err.message || 'Could not save. Please try again.'; }
    btn.disabled = false;
  };
}
window.fccRoutes ||= {};
window.fccRoutes.updates = ctx => { c = ctx; return updates(); };
window.fccRoutes.autopages = ctx => { c = ctx; return editor(); };
const before = window.fccAfter;
window.fccAfter = async ctx => {
  await before?.(ctx); c = ctx;
  const [page = 'feed', id] = location.hash.slice(1).split('/');
  if (page === 'admin' && !id && ctx.me?.is_admin && !document.getElementById('au-admin'))
    ctx.app.insertAdjacentHTML('afterbegin', '<a class="card note" id="au-admin" href="#autopages"><strong>Automated accounts</strong><span class="mini">Edit each page and turn posting on or off</span></a>');
  if (page === 'profile' && id?.startsWith(BOT)) {
    ctx.app.querySelectorAll('[data-message],[data-gchallenge]').forEach(x => x.remove());
    if (ctx.me?.is_admin && !document.getElementById('au-this')) ctx.app.querySelector('.profile-stats')?.insertAdjacentHTML('afterend', '<a class="smallbtn" id="au-this" href="#autopages">Edit this page</a>');
  }
  if ((page === '' || page === 'feed') && ctx.user && !document.getElementById('au-nudge')) {
    const r = await c.db.from('follows').select('following_id').eq('follower_id', ctx.user.id);
    if (!r.error && !(r.data || []).some(x => x.following_id.startsWith(BOT)) && !document.getElementById('au-nudge') && ['', '#feed'].includes(location.hash))
      ctx.app.insertAdjacentHTML('afterbegin', '<a class="card note" id="au-nudge" href="#updates"><strong>Get local updates</strong><span class="mini">Follow weather, tides, Jaguars, city hall and weekend events</span></a>');
  }
};
})();
