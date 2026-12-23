/* Find people by username or name (search bar on the feed) */
(() => {
  const prev = window.fccAfter;
  window.fccAfter = async ctx => {
    await prev?.(ctx);
    const { db, user, app, esc } = ctx;
    if (!user || !/^(#(feed)?)?$/.test(location.hash) || app.querySelector('.people-search')) return;
    const box = document.createElement('div');
    box.className = 'people-search';
    box.innerHTML = '<label><x-i n=search></x-i><input type="search" maxlength="40" placeholder="Search name or username" aria-label="Search name or username" autocomplete="off" autocapitalize="off" enterkeyhint="search"></label><div class="ps-results" role="status"></div>';
    app.prepend(box);
    const input = box.querySelector('input'), out = box.querySelector('.ps-results');
    let timer, run = 0;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      const q = input.value.replace(/[^\p{L}\p{N}_ .'-]/gu, '').replace(/^\s*@?/, '').trim(), mine = ++run;
      if (!q) { out.innerHTML = ''; return; }
      timer = setTimeout(async () => {
        const [r, b] = await Promise.all([
          db.from('profiles').select('id,username,display_name,avatar_url,is_banned').or(`username.ilike."%${q}%",display_name.ilike."%${q}%"`).limit(20),
          db.from('blocks').select('blocked_id').eq('blocker_id', user.id),
        ]);
        if (mine !== run) return;
        if (r.error) { out.innerHTML = '<p class="mini">Search isn’t working right now. Try again.</p>'; return; }
        const gone = new Set((b.data || []).map(x => x.blocked_id));
        const list = (r.data || []).filter(p => !p.is_banned && !gone.has(p.id));
        out.innerHTML = list.map(p => `<a href="#profile/${p.id}">${p.avatar_url ? `<img src="${esc(p.avatar_url)}" alt="">` : `<span class="avatar">${esc(p.username.slice(0, 1).toUpperCase())}</span>`}<span>${p.display_name && p.display_name !== p.username ? `<strong>${esc(p.display_name)}</strong><small>@${esc(p.username)}</small>` : `<strong>@${esc(p.username)}</strong>`}</span></a>`).join('') || '<p class="mini">No one found.</p>';
      }, 250);
    });
  };
})();
