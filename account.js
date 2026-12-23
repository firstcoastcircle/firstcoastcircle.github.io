/* Account switcher (hold the profile tab), delete account, photo cropping, song snippets */
(() => {
let c, watching = false;
const E = s => String(s ?? '').replace(/[&<>"']/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[x]));
const KEY = 'fcc-accounts';
const saved = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
const store = list => { try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, 5))); } catch (e) {} };
const forget = id => store(saved().filter(a => a.id !== id));
function remember(session, profile) {
  if (!session?.user || !session.refresh_token) return;
  const list = saved(), i = list.findIndex(a => a.id === session.user.id), old = list[i] || {};
  const entry = { id: session.user.id, username: profile?.username || old.username || 'member', avatar: profile ? profile.avatar_url || '' : old.avatar || '', access_token: session.access_token, refresh_token: session.refresh_token };
  if (i < 0) list.push(entry); else list[i] = entry;
  store(list);
}
const go = hash => { history.replaceState(null, '', hash); location.reload(); };

/* ---------- switch account / sign out ---------- */
const face = a => `<span class="dm-face avi">${a.avatar ? `<img src="${E(a.avatar)}" alt="">` : E((a.username || '?')[0].toUpperCase())}</span>`;
function sheet(html, label) {
  document.querySelector('.sheet')?.remove();
  const box = document.createElement('div'); box.className = 'sheet a-sheet';
  box.innerHTML = `<div class="card" role="dialog" aria-label="${label}">${html}</div>`;
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-aclose]')) box.remove(); });
  document.body.append(box);
  return box;
}
function accounts() {
  if (!c?.user) { location.hash = '#login'; return; }
  const list = saved();
  const box = sheet(`<h3>Accounts</h3>${list.map(a => `<button type="button" class="a-row" data-aswitch="${E(a.id)}">${face(a)}<b>@${E(a.username)}</b>${a.id === c.user.id ? '<x-i n=check></x-i>' : ''}</button>`).join('')}
    <button type="button" class="a-row" data-aadd><span class="dm-face avi">＋</span><b>Add account</b></button>
    <button type="button" class="a-row a-out" data-aout>Sign out of @${E(c.me?.username || 'member')}</button>
    <button type="button" class="smallbtn" data-aclose>Close</button>`, 'Accounts');
  box.addEventListener('click', async e => {
    const to = e.target.closest('[data-aswitch]');
    if (to) {
      if (to.dataset.aswitch === c.user.id) return box.remove();
      const a = saved().find(x => x.id === to.dataset.aswitch); if (!a) return;
      to.disabled = true;
      const r = await c.db.auth.setSession({ access_token: a.access_token, refresh_token: a.refresh_token });
      if (r.error) { forget(a.id); alert(`Please sign in to @${a.username} again.`); return go('#login'); }
      remember(r.data.session); return go('#feed');
    }
    if (e.target.closest('[data-aadd]')) { box.remove(); remember((await c.db.auth.getSession()).data.session, c.me); location.hash = '#login'; return; }
    if (e.target.closest('[data-aout]')) {
      const r = await c.db.auth.signOut({ scope: 'local' });
      if (r.error) return alert('Sign out failed. Please try again.');
      forget(c.user.id); go('#login');
    }
  });
}
// press and hold the profile tab (right-click on a computer)
let hold, held = false, start;
const tab = e => e.target.closest?.('.tabs [data-tab="profile"]');
document.addEventListener('pointerdown', e => {
  if (!tab(e) || !c?.user) return;
  held = false; start = [e.clientX, e.clientY];
  clearTimeout(hold); hold = setTimeout(() => { held = true; navigator.vibrate?.(15); accounts(); }, 480);
});
document.addEventListener('pointermove', e => { if (start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 12) clearTimeout(hold); });
['pointerup', 'pointercancel'].forEach(n => document.addEventListener(n, () => { clearTimeout(hold); start = null; }));
document.addEventListener('contextmenu', e => { if (tab(e) && c?.user) { e.preventDefault(); clearTimeout(hold); if (!document.querySelector('.a-sheet')) { held = true; accounts(); } } });
// swallow the tap that ends a long press, so it does not also open the profile or press a row
document.addEventListener('click', e => { if (held) { held = false; e.preventDefault(); e.stopPropagation(); } }, true);
document.addEventListener('pointerdown', e => { if (!tab(e)) held = false; }, true);
document.addEventListener('click', e => { if (e.target.closest('[data-accounts]')) accounts(); });

/* ---------- tap a feeling to change it ---------- */
const FEELS = ['happy', 'excited', 'grateful', 'relaxed', 'loved', 'celebrating', 'motivated', 'thoughtful', 'tired', 'sad'];
document.addEventListener('click', e => {
  const t = e.target.closest('[data-feel]'); if (!t) return;
  const { feel, id, now } = t.dataset;
  if (feel === 'view') return window.fccFeel(now, t);
  if (!c?.user) return;
  pickFeel(feel, id, now);
});

function pickFeel(feel, id, now) {
  const box = sheet(`<h3>How are you feeling?</h3><div class="feel-list">${FEELS.map(f => `<button type="button" data-pick="${f}" class="${f === now ? 'on' : ''}">${f}</button>`).join('')}</div>${now ? '<button type="button" class="smallbtn" data-pick="">Remove feeling</button> ' : ''}<button type="button" class="smallbtn" data-aclose>Close</button><p class="mini" role="status"></p>`, 'Feeling');
  box.addEventListener('click', async ev => {
    const pick = ev.target.closest('[data-pick]'); if (!pick) return;
    const value = pick.dataset.pick;
    const r = feel === 'post' ? await c.db.rpc('set_post_feeling', { post: id, value }) : await c.db.from('profiles').update({ mood: value }).eq('id', c.user.id);
    if (r.error) { box.querySelector('[role="status"]').textContent = value ? 'Could not save. Please try again.' : 'This post only has a feeling, so delete the post instead.'; return; }
    box.remove();
    const y = scrollY; await c.render(); scrollTo(0, y);
    if (value) { const again = document.querySelector(feel === 'post' ? `[data-feel="post"][data-id="${id}"]` : '[data-feel="profile"]'); window.fccFeel(value, again?.previousElementSibling || again); }
  });
}

/* ---------- delete account ---------- */
async function emptyFolder(bucket, id) {
  for (let i = 0; i < 20; i++) {
    const l = await c.db.storage.from(bucket).list(id, { limit: 100 });
    if (l.error) throw l.error;
    if (!l.data?.length) return;
    const r = await c.db.storage.from(bucket).remove(l.data.map(f => `${id}/${f.name}`));
    if (r.error) throw r.error;
    if (!r.data?.length) return;
  }
}
function deleteSheet() {
  if (c.me?.is_admin) return alert('This is the site’s admin account, so it can’t be deleted from the app.');
  const box = sheet(`<h3>Delete @${E(c.me?.username || 'member')}?</h3><p>This permanently removes your profile, posts, photos, comments, messages and matches. It can’t be undone.</p>
    <form id="a-delete"><input name="password" type="password" required autocomplete="current-password" placeholder="Your password" aria-label="Your password"><button class="a-danger">Delete my account</button></form><p class="mini" role="status"></p><button type="button" class="smallbtn" data-aclose>Keep my account</button>`, 'Delete account');
  box.querySelector('form').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = e.target.querySelector('button'), note = box.querySelector('[role="status"]'), id = c.user.id;
    btn.disabled = true; note.textContent = 'Checking…';
    const check = await c.db.auth.signInWithPassword({ email: c.user.email, password: e.target.elements.password.value });
    if (check.error || check.data.user.id !== id) { btn.disabled = false; note.textContent = 'That password isn’t right.'; return; }
    try {
      note.textContent = 'Deleting…';
      await emptyFolder('fcc-media', id); await emptyFolder('fcc-dating', id);
      const r = await c.db.rpc('delete_my_account'); if (r.error) throw r.error;
    } catch (err) { btn.disabled = false; note.textContent = 'Could not delete the account. Please try again.'; return; }
    forget(id); await c.db.auth.signOut({ scope: 'local' }); alert('Your account has been deleted.'); go('#signup');
  });
}
document.addEventListener('click', e => { if (e.target.closest('[data-adelete]') && c?.user) deleteSheet(); });

/* ---------- crop profile and cover photos ---------- */
function crop(file, round, ratio, outW) {
  return new Promise(done => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onerror = () => { URL.revokeObjectURL(url); done(null); };
    img.onload = () => {
      const box = document.createElement('div'); box.className = 'a-crop';
      box.innerHTML = `<p>Drag to move. Pinch or slide to zoom.</p><div class="a-frame ${round ? 'round' : ''}" style="aspect-ratio:${ratio}"></div><input type="range" min="1" max="4" step="0.01" value="1" aria-label="Zoom"><div><button type="button" data-no>Cancel</button><button type="button" data-yes>Use photo</button></div>`;
      const frame = box.querySelector('.a-frame'), zoom = box.querySelector('input');
      frame.append(img); img.draggable = false; document.body.append(box);
      const W = frame.clientWidth, H = frame.clientHeight, base = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      let z = 1, x = (W - img.naturalWidth * base) / 2, y = (H - img.naturalHeight * base) / 2;
      const draw = () => {
        const w = img.naturalWidth * base * z, h = img.naturalHeight * base * z;
        x = Math.min(0, Math.max(W - w, x)); y = Math.min(0, Math.max(H - h, y));
        img.style.width = w + 'px'; img.style.height = h + 'px'; img.style.transform = `translate(${x}px,${y}px)`;
      };
      const setZoom = n => { n = Math.min(4, Math.max(1, n)); x = W / 2 - (W / 2 - x) * n / z; y = H / 2 - (H / 2 - y) * n / z; z = n; zoom.value = n; draw(); };
      const points = new Map(); let gap = 0;
      frame.addEventListener('pointerdown', e => { e.preventDefault(); frame.setPointerCapture?.(e.pointerId); points.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; });
      frame.addEventListener('pointermove', e => {
        const prev = points.get(e.pointerId); if (!prev) return;
        points.set(e.pointerId, [e.clientX, e.clientY]);
        if (points.size === 1) { x += e.clientX - prev[0]; y += e.clientY - prev[1]; draw(); return; }
        const [a, b] = [...points.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (gap) setZoom(z * d / gap); gap = d;
      });
      ['pointerup', 'pointercancel'].forEach(n => frame.addEventListener(n, e => { points.delete(e.pointerId); gap = 0; }));
      zoom.addEventListener('input', () => setZoom(+zoom.value));
      const close = result => { box.remove(); URL.revokeObjectURL(url); done(result); };
      box.querySelector('[data-no]').addEventListener('click', () => close(null));
      box.querySelector('[data-yes]').addEventListener('click', () => {
        const canvas = document.createElement('canvas'); canvas.width = outW; canvas.height = Math.round(outW / ratio);
        const g = canvas.getContext('2d'), s = base * z;
        g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height);
        g.drawImage(img, -x / s, -y / s, W / s, H / s, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(b => close(b ? new File([b], 'photo.jpg', { type: 'image/jpeg' }) : null), 'image/jpeg', 0.9);
      });
      draw();
    };
    img.src = url;
  });
}
document.addEventListener('change', async e => {
  const input = e.target.closest?.('#settings input[type="file"]');
  if (!input || !['avatar', 'cover'].includes(input.name)) return;
  const file = input.files?.[0]; if (!file) return;
  const isFace = input.name === 'avatar', out = await crop(file, isFace, isFace ? 1 : 1.9, isFace ? 600 : 1400);
  const preview = document.querySelector(input.dataset.preview);
  if (!out) { input.value = ''; if (preview) preview.innerHTML = ''; return; }
  const dt = new DataTransfer(); dt.items.add(out); input.files = dt.files;
  if (preview) { const i = document.createElement('img'); i.src = URL.createObjectURL(out); i.alt = 'Cropped photo'; preview.replaceChildren(i); }
});

/* ---------- song snippet ---------- */
const audio = new Audio();
let playing = null;
const found = {};
const flat = s => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
async function lookup(song, link) {
  const key = song + '|' + link;
  if (!(key in found)) found[key] = (async () => {
    const r = await window.fccSongSearch(song.replace(/\s[–-]\s/g, ' '));
    if (r.error) { delete found[key]; return null; }
    const list = (r.data?.results || []).filter(x => x.preview);
    // never play a different song: match the saved link, or the song's title
    return (list.find(x => link && x.url === link) || list.find(x => flat(song).includes(flat(x.title))))?.preview || null;
  })();
  return found[key];
}
function mark(btn, on) { if (!btn) return; btn.classList.toggle('on', on); btn.querySelector('.a-state').textContent = on ? 'Pause' : 'Play snippet'; }
function stop() { audio.pause(); mark(playing, false); playing = null; }
audio.addEventListener('ended', stop);
window.addEventListener('hashchange', () => { stop(); document.querySelectorAll('.a-sheet,.a-crop').forEach(x => x.remove()); });
function ready(btn) {
  lookup(btn.dataset.song, btn.dataset.link).then(src => { if (src) btn.dataset.src = src; else { btn.querySelector('.a-state').textContent = 'No snippet found'; btn.disabled = true; } }).catch(() => {});
}
document.addEventListener('click', async e => {
  const btn = e.target.closest('[data-song]'); if (!btn) return;
  if (playing === btn) return stop();
  stop();
  if (!btn.dataset.src) { ready(btn); btn.querySelector('.a-state').textContent = 'Loading, tap again'; return; }
  playing = btn; mark(btn, true);
  audio.src = btn.dataset.src;
  audio.play().catch(() => { stop(); btn.querySelector('.a-state').textContent = 'Tap again to play'; });
});

const after = window.fccAfter;
window.fccAfter = async ctx => {
  await after?.(ctx);
  c = ctx;
  if (!watching) {
    watching = true;
    ctx.db.auth.onAuthStateChange?.((ev, session) => { if (session && ev === 'TOKEN_REFRESHED') remember(session); });
  }
  if (!ctx.user) return;
  const s = (await ctx.db.auth.getSession()).data.session;
  if (s?.user?.id === ctx.user.id) remember(s, ctx.me);
  const btn = document.querySelector('[data-song]');
  if (btn && !btn.dataset.src) ready(btn);
};
})();
