/* Where To Next? Opening hours, a live closing countdown and a member-reported crowd meter */
(() => {
  let c, venues = [], busy = {}, q = '', timer, ticks = 0;
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const LEVELS = ['Quiet', 'Steady', 'Packed'];
  const zone = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
  const eastern = () => Object.fromEntries(zone.formatToParts(new Date()).map(p => [p.type, Number(p.value)]));
  const mins = t => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const clock = m => { const x = ((m % 1440) + 1440) % 1440, h = Math.floor(x / 60), mm = x % 60; return `${h % 12 || 12}${mm ? ':' + String(mm).padStart(2, '0') : ''} ${h < 12 ? 'AM' : 'PM'}`; };
  const span = m => m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`;

  // Is it open now, and when does that change? Times are Jacksonville time.
  function status(v) {
    const t = eastern(), now = t.hour * 60 + t.minute, open = [];
    for (let o = -1; o <= 7; o++) {
      const d = new Date(Date.UTC(t.year, t.month - 1, t.day + o)), iso = d.toISOString().slice(0, 10), dow = d.getUTCDay();
      const thanksgiving = d.getUTCMonth() === 10 && dow === 4 && d.getUTCDate() >= 22 && d.getUTCDate() <= 28;
      const shut = (v.closed_dates || []).some(x => x === iso || x === iso.slice(5) || (x === 'TG' && thanksgiving));
      const special = v.special?.[iso], h = special || v.hours?.[dow];
      if (!h || (shut && !special)) continue;
      const a = o * 1440 + mins(h[0]);
      let b = o * 1440 + mins(h[1]);
      if (b <= a) b += 1440;
      open.push({ a, b, o, dow, special: !!special });
    }
    const on = open.find(x => now >= x.a && now < x.b);
    if (on) { const left = on.b - now; return { open: true, holiday: on.special, soon: left <= 60, main: `Closes in ${span(left)}`, sub: `Open until ${clock(on.b)}` }; }
    const next = open.find(x => x.a > now);
    if (!next) return { open: false, main: 'Closed', sub: '' };
    const when = next.o === 0 ? 'today' : next.o === 1 ? 'tomorrow' : DAYS[next.dow];
    return { open: false, main: 'Closed now', sub: next.a - now <= 120 ? `Opens in ${span(next.a - now)}` : `Opens ${when} at ${clock(next.a)}` };
  }

  // the like-o-meter: a half dial with a needle
  function meter(v, open) {
    const b = open ? busy[v.id] : null;
    const level = b ? Number(b.level) : 0, pick = b ? Math.min(2, Math.max(0, Math.round(level) - 1)) : -1;
    const arc = (from, to, color) => { const p = a => [60 - 46 * Math.cos(a * Math.PI / 180), 58 - 46 * Math.sin(a * Math.PI / 180)].map(n => n.toFixed(1)).join(' '); return `<path d="M${p(from)}A46 46 0 0 1 ${p(to)}" stroke="${color}" stroke-width="12" fill="none"/>`; };
    const ago = b ? Math.max(0, Math.round((Date.now() - new Date(b.latest)) / 60000)) : 0;
    return `<div class="w-meter${b ? '' : ' off'}" role="group" aria-label="Busy-o-Meter"><span class="w-label">Busy-o-Meter</span><svg viewBox="0 0 120 66" aria-hidden="true">${arc(0, 58, '#2bb3a3')}${arc(61, 119, '#e9b23c')}${arc(122, 180, '#e2555f')}${b ? `<g class="w-needle" style="transform:rotate(${(level - 1) * 60 - 60}deg)"><path d="M57 58L60 20l3 38z" fill="currentColor"/></g>` : ''}<circle cx="60" cy="58" r="6" fill="currentColor"/></svg><p class="w-ends"><span>Quiet</span><span>Packed</span></p>
      <strong>${b ? LEVELS[pick] : open ? 'No recent reports' : 'Closed'}</strong>${b ? `<small>${b.reports} report${Number(b.reports) === 1 ? '' : 's'} · latest ${ago < 1 ? 'just now' : ago + 'm ago'}</small>` : ''}</div>`;
  }

  function card(v) {
    const s = status(v), esc = c.esc;
    const week = DAYS.map((d, i) => `<li><span>${d}</span><span>${v.hours[i] ? `${clock(mins(v.hours[i][0]))} – ${clock(mins(v.hours[i][1]))}` : 'Closed'}</span></li>`).join('');
    return `<article class="card w-card" id="w-${v.id}"><header><div><h3>${esc(v.name)}</h3><p class="mini">${esc(v.category)}${v.address ? ' · ' + esc(v.address) : ''}</p></div><span class="w-pill ${s.open ? s.soon ? 'soon' : 'open' : 'shut'}">${s.open ? s.soon ? 'Closing soon' : 'Open' : 'Closed'}</span></header>
      <div class="w-row"><div class="w-time"><b>${s.main}</b><span>${s.sub}</span>${s.holiday ? '<em>Holiday hours today</em>' : ''}</div>${meter(v, s.open)}</div>
      ${s.open ? `<p class="w-ask">There now? How busy is it?</p><div class="w-report">${LEVELS.map((l, i) => `<button type="button" data-wlevel="${i + 1}" data-id="${v.id}">${l}</button>`).join('')}</div>` : ''}
      <details><summary>Weekly hours</summary><ul>${week}</ul><p class="mini">Hours checked ${new Date(v.checked_on + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}${v.source_url ? ` · <a href="${esc(v.source_url)}" target="_blank" rel="noopener noreferrer">Source</a>` : ''}</p>
      <a class="smallbtn" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.name + ' ' + v.address)}"><x-i n=pin></x-i>Directions</a>
      ${c.me?.is_admin ? `<button type="button" class="smallbtn" data-wedit="${v.id}">Edit</button> <button type="button" class="smallbtn" data-wdel="${v.id}">Remove</button>` : ''}</details></article>`;
  }

  const matches = () => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return venues.filter(v => words.every(w => `${v.name} ${v.category} ${v.address}`.toLowerCase().includes(w)))
      .sort((a, b) => status(b).open - status(a).open || a.name.localeCompare(b.name));
  };
  function paint() {
    const list = document.querySelector('.w-list'); if (!list) return;
    const open = new Set([...list.querySelectorAll('details[open]')].map(d => d.closest('.w-card').id));
    list.innerHTML = matches().map(card).join('') || '<section class="card empty">No places match that yet.</section>';
    open.forEach(id => document.getElementById(id)?.querySelector('details')?.setAttribute('open', ''));
  }
  async function load() {
    const [v, b] = await Promise.all([c.db.from('venues').select('*').order('name'), c.db.rpc('venue_busy')]);
    if (!v.error) venues = v.data || [];
    busy = Object.fromEntries((b.data || []).map(x => [x.venue_id, x]));
    return v.error;
  }

  const adminForm = () => `<details class="card w-admin"><summary><b id="w-form-title">Add a place</b></summary><form id="w-form"><input type="hidden" name="id">
    <label>Name<input name="name" required maxlength="80"></label><label>Type<input name="category" maxlength="40" placeholder="Coffee, Food, Shopping…" required></label><label>Address<input name="address" maxlength="120"></label><label>Where the hours came from<input name="source_url" type="url" maxlength="300" placeholder="https://"></label>
    <p class="mini">Leave both times blank for a closed day.</p>${DAYS.map((d, i) => `<div class="w-day"><span>${d.slice(0, 3)}</span><input type="time" name="a${i}" aria-label="${d} opens"><input type="time" name="b${i}" aria-label="${d} closes"></div>`).join('')}
    <button class="primary">Save place</button> <button type="reset" class="smallbtn">Clear</button><p class="mini" role="status"></p></form></details>`;

  window.fccRoutes ||= {};
  window.fccRoutes.where = async ctx => {
    c = ctx; clearInterval(timer);
    const top = c.head('Jacksonville', 'Where To Next?', 'See what’s open and how busy it is.');
    if (!c.user) { c.app.innerHTML = top + c.gate('see where to go'); return; }
    const error = await load();
    const t = eastern(), holiday = (t.month === 12 && t.day >= 20) || (t.month === 1 && t.day <= 2) || (t.month === 7 && t.day >= 3 && t.day <= 5) || (t.month === 11 && t.day >= 22 && t.day <= 28);
    c.app.innerHTML = top + '<p class="w-help">The <b>Busy-o-Meter</b> shows how crowded a place is, based on reports from members there in the last 90 minutes.</p>' + (holiday ? '<p class="w-note">Holiday week: hours can change, so check before you go.</p>' : '') +
      `<div class="people-search"><label><x-i n=search></x-i><input type="search" id="w-search" placeholder="Search name, type or ZIP" aria-label="Search places by name, type, town or ZIP code" autocomplete="off" maxlength="60" value="${c.esc(q)}"></label></div>` +
      (error ? '<section class="card empty">Could not load places. Please try again.</section>' : '<div class="w-list"></div>') + (c.me?.is_admin ? adminForm() : '');
    paint();
    timer = setInterval(async () => {
      if (!location.hash.startsWith('#where')) return clearInterval(timer);
      if (++ticks % 4 === 0) await load();
      paint();
    }, 15000);
  };

  document.addEventListener('input', e => { if (e.target.id === 'w-search') { q = e.target.value; paint(); } });
  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-wlevel],[data-wedit],[data-wdel]'); if (!t || !c?.user) return;
    const d = t.dataset;
    if (d.wlevel) {
      t.disabled = true;
      const r = await c.db.rpc('report_busy', { venue: d.id, level: Number(d.wlevel) });
      if (r.error) { t.disabled = false; return alert('Could not save that. Please try again.'); }
      await load(); paint();
    } else if (d.wedit) {
      const v = venues.find(x => x.id === d.wedit), f = document.getElementById('w-form');
      f.reset();
      for (const k of ['id', 'name', 'category', 'address', 'source_url']) f.elements[k].value = v[k] || '';
      v.hours.forEach((h, i) => { f.elements['a' + i].value = h?.[0] || ''; f.elements['b' + i].value = h?.[1] || ''; });
      f.closest('details').open = true; f.scrollIntoView({ behavior: 'smooth' });
    } else if (confirm('Remove this place?')) {
      const r = await c.db.from('venues').delete().eq('id', d.wdel);
      if (r.error) return alert('Could not remove it. Please try again.');
      await load(); paint();
    }
  });
  document.addEventListener('submit', async e => {
    if (e.target.id !== 'w-form') return;
    e.preventDefault();
    const f = e.target, val = k => f.elements[k].value.trim(), out = f.querySelector('[role="status"]');
    const hours = DAYS.map((_, i) => val('a' + i) && val('b' + i) ? [val('a' + i), val('b' + i)] : null);
    if (DAYS.some((_, i) => !val('a' + i) !== !val('b' + i))) { out.textContent = 'Each open day needs an opening and a closing time.'; return; }
    const d = new Date(), today = `${eastern().year}-${String(eastern().month).padStart(2, '0')}-${String(eastern().day).padStart(2, '0')}`;
    const row = { name: val('name'), category: val('category'), address: val('address'), source_url: val('source_url') || null, hours, checked_on: today };
    const r = val('id') ? await c.db.from('venues').update(row).eq('id', val('id')) : await c.db.from('venues').insert(row);
    if (r.error) { out.textContent = 'Could not save. Check the name and that the link starts with https://'; return; }
    f.reset(); f.elements.id.value = ''; out.textContent = 'Saved ✓'; await load(); paint();
  });
})();
