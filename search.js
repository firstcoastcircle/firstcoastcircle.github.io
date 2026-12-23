/* Find people by username or name (search bar on the feed) */
(() => {
  // Lower is a better match; 9 means no match.
  const flat = t => String(t || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  // Fewest typos between q and any start of t (swapped letters count as one).
  const typos = (q, t) => {
    let two = null, one = Array.from({ length: t.length + 1 }, (_, j) => j);
    for (let i = 1; i <= q.length; i++) {
      const row = [i];
      for (let j = 1; j <= t.length; j++) {
        row[j] = Math.min(one[j] + 1, row[j - 1] + 1, one[j - 1] + (q[i - 1] === t[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && q[i - 1] === t[j - 2] && q[i - 2] === t[j - 1]) row[j] = Math.min(row[j], two[j - 2] + 1);
      }
      two = one; one = row;
    }
    return Math.min(...one);
  };
  const score = (raw, name) => {
    const q = flat(raw), t = flat(name);
    if (!q || !t) return 9;
    if (t.startsWith(q)) return 0;
    if (String(name).toLowerCase().split(/[ _.-]+/).some(w => w.startsWith(q))) return 1;
    if (q.length > 1 && t.includes(q)) return 2;
    if (q.length < 3) return 9;
    const d = typos(q, t);
    return d <= (q.length < 6 ? 1 : 2) ? 2 + d : 9;
  };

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
      const q = input.value.replace(/^\s*@/, '').trim().toLowerCase(), mine = ++run;
      if (!q) { out.innerHTML = ''; return; }
      timer = setTimeout(async () => {
        const [r, b] = await Promise.all([
          db.from('profiles').select('id,username,display_name,avatar_url,is_banned').limit(1000),
          db.from('blocks').select('blocked_id').eq('blocker_id', user.id),
        ]);
        if (mine !== run) return;
        if (r.error) { out.innerHTML = '<p class="mini">Search isn’t working right now. Try again.</p>'; return; }
        const gone = new Set((b.data || []).map(x => x.blocked_id));
        const list = (r.data || []).filter(p => !p.is_banned && !gone.has(p.id))
          .map(p => ({ ...p, score: Math.min(score(q, p.username), score(q, p.display_name)) }))
          .filter(p => p.score < 9).sort((x, y) => x.score - y.score || x.username.localeCompare(y.username)).slice(0, 8);
        out.innerHTML = list.map(p => `<a href="#profile/${p.id}">${p.avatar_url ? `<img src="${esc(p.avatar_url)}" alt="">` : `<span class="avatar">${esc(p.username.slice(0, 1).toUpperCase())}</span>`}<span>${p.display_name && p.display_name !== p.username ? `<strong>${esc(p.display_name)}</strong><small>@${esc(p.username)}</small>` : `<strong>@${esc(p.username)}</strong>`}</span></a>`).join('') || '<p class="mini">No one found.</p>';
      }, 200);
    });
  };
})();
