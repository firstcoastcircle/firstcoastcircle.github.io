/* Where To Next? Opening hours, a live closing countdown and a member-reported crowd meter */
(() => {
  let c, venues = [], busy = {}, q = '', timer, ticks = 0, tips = [], stamps = new Set();
  const drafts = {}, pick = { type: '', zip: '' };
  const SPIN = ['#006778', '#d7a22a', '#2bb3a3', '#9a6b12', '#10324a', '#c9661a', '#2f7d5b', '#8a2f5c'];
  const RANKS = [[1, 'First Stop'], [5, 'Explorer'], [10, 'Regular'], [20, 'Local Legend']];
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
      ${tips.filter(t => t.venue_id === v.id).slice(0, 3).map(t => `<p class="w-tip"><x-i n=chat></x-i><span>${esc(t.tip)}</span><small>${Math.max(0, Math.round((Date.now() - new Date(t.created_at)) / 60000))}m ago</small>${t.reporter ? `<button type="button" data-wtipdel="${v.id}" data-who="${t.reporter}" aria-label="Remove tip">✕</button>` : ''}</p>`).join('')}
      ${s.open ? `<p class="w-ask">There now? How busy is it?</p><div class="w-report">${LEVELS.map((l, i) => `<button type="button" data-wlevel="${i + 1}" data-id="${v.id}">${l}</button>`).join('')}</div>` : ''}
      ${s.open ? `<div class="w-tipbox"><input data-wdraft="${v.id}" maxlength="80" placeholder="Add a tip: “parking’s full”" aria-label="Quick tip about ${esc(v.name)}" value="${esc(drafts[v.id] || '')}"><button type="button" data-wtip="${v.id}">Share</button></div><p class="mini w-say" role="status"></p>` : ''}
      <button type="button" class="w-stamp ${stamps.has('v-' + v.id) ? 'got' : ''}" data-wstamp="${v.id}" aria-pressed="${stamps.has('v-' + v.id)}"><x-i n=${stamps.has('v-' + v.id) ? 'check' : 'pin'}></x-i>${stamps.has('v-' + v.id) ? 'Stamped' : 'I’m here · check my location'}</button><p class="mini w-stampsay" role="status"></p>
      <details><summary>Weekly hours</summary><ul>${week}</ul><p class="mini">Hours checked ${new Date(v.checked_on + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}${v.source_url ? ` · <a href="${esc(v.source_url)}" target="_blank" rel="noopener noreferrer">Source</a>` : ''}</p>
      <a class="smallbtn" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.name + ' ' + v.address)}"><x-i n=pin></x-i>Directions</a>
      ${c.me?.is_admin ? `<button type="button" class="smallbtn" data-wedit="${v.id}">Edit</button> <button type="button" class="smallbtn" data-wdel="${v.id}">Remove</button> <button type="button" class="smallbtn" data-wpin="${v.id}">Set map pin to where I am</button>` : ''}</details></article>`;
  }

  function stampCard() {
    const mine = venues.filter(v => stamps.has('v-' + v.id)), n = mine.length, next = RANKS.find(r => r[0] > n), rank = [...RANKS].reverse().find(r => n >= r[0]);
    const op = mine.filter(v => /orange park/i.test(v.address || '')).length;
    return `<header><h3>Your Jax stamp card</h3><b>${n}</b></header><div class="w-dots">${Array.from({ length: next ? Math.max(5, next[0]) : n }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>
      <p class="mini">${rank ? `Rank: <b>${rank[1]}</b>. ` : ''}${next ? `${next[0] - n} more to reach ${next[1]}.` : 'Top rank reached.'}${op >= 3 ? ' Badge: <b>Orange Park Regular</b>.' : ''}</p><p class="mini">Stamps need your location while you’re there. It’s checked once and not saved. Only you can see your stamps. <a href="#passport">Jax Passport</a></p>`;
  }
  const here = () => new Promise((ok, no) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => ok(p.coords), no, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }) : no());
  const paintCard = () => { const el = document.querySelector('.w-passcard'); if (el) el.innerHTML = stampCard(); };

  // spin where to next: up to 8 matching places, open ones when there are any
  function pool() {
    const all = venues.filter(v => (!pick.type || v.category === pick.type) && (!pick.zip || (v.address || '').includes(pick.zip)));
    const open = all.filter(v => status(v).open);
    return { list: [...(open.length ? open : all)].sort(() => Math.random() - .5).slice(0, 8), open: open.length > 0 };
  }
  let spun = [];
  function drawWheel() {
    const box = document.querySelector('.w-wheelbox'); if (!box) return;
    const p = pool(); spun = p.list;
    const n = spun.length, pt = (a, r) => [100 + r * Math.sin(a * Math.PI / 180), 100 - r * Math.cos(a * Math.PI / 180)].map(x => x.toFixed(2)).join(' ');
    const slices = spun.map((v, i) => { const a = i * 360 / n, b = (i + 1) * 360 / n; return (n === 1 ? `<circle cx="100" cy="100" r="96" fill="${SPIN[0]}"/>` : `<path d="M100 100L${pt(a, 96)}A96 96 0 ${b - a > 180 ? 1 : 0} 1 ${pt(b, 96)}Z" fill="${SPIN[i % 8]}"/>`) + `<text transform="rotate(${(a + b) / 2 - 90} 100 100)" x="190" y="103" text-anchor="end">${c.esc(v.name.length > 17 ? v.name.slice(0, 16) + '…' : v.name)}</text>`; }).join('');
    box.innerHTML = n ? `<div class="w-wheel"><i></i><svg viewBox="0 0 200 200" aria-hidden="true">${slices}<circle cx="100" cy="100" r="13" fill="#fff"/></svg></div>${p.open ? '' : '<p class="mini">Nothing matching is open right now, so these are ideas for later.</p>'}<button type="button" class="primary" data-wspin>Spin</button><div class="w-result" role="status"></div>` : '<p class="mini">No places match that. Try another type or ZIP.</p>';
  }
  function spin(btn) {
    const svg = document.querySelector('.w-wheel svg'), out = document.querySelector('.w-result'); if (!svg || !spun.length) return;
    const n = spun.length, i = Math.floor(Math.random() * n), base = Number(svg.dataset.turn || 0);
    const turn = Math.ceil(base / 360) * 360 + 1440 + 360 - (i + .5) * 360 / n;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    btn.disabled = true; out.innerHTML = '';
    svg.dataset.turn = turn; svg.style.transition = calm ? 'none' : 'transform 3.2s cubic-bezier(.15,.75,.15,1)'; svg.style.transform = `rotate(${turn}deg)`;
    setTimeout(() => {
      const v = spun[i], s = status(v); btn.disabled = false; btn.textContent = 'Spin again';
      out.innerHTML = `<p class="c-tag">Your next stop</p><h3>${c.esc(v.name)}</h3><p class="mini">${s.main}${s.sub ? ' · ' + s.sub : ''}</p><a class="smallbtn" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.name + ' ' + v.address)}">Directions</a> <button type="button" class="smallbtn" data-wshow="${v.id}">See crowd and tips</button>`;
    }, calm ? 0 : 3300);
  }
  const spinner = () => `<details class="card w-spin"><summary><x-i n=wheel></x-i><b>Spin Where To Next</b><small>Can’t decide? Let the wheel pick.</small></summary><div class="w-picks"><select id="w-type" aria-label="Type of place"><option value="">Any type</option>${[...new Set(venues.map(v => v.category))].sort().map(x => `<option ${x === pick.type ? 'selected' : ''}>${c.esc(x)}</option>`).join('')}</select><input id="w-zip" inputmode="numeric" maxlength="5" placeholder="ZIP (optional)" aria-label="ZIP code" value="${c.esc(pick.zip)}"></div><div class="w-wheelbox"></div></details>`;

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
    const [v, b, t, st] = await Promise.all([c.db.from('venues').select('*').order('name'), c.db.rpc('venue_busy'), c.db.rpc('venue_tips'), c.db.from('passport_stamps').select('spot').eq('user_id', c.user.id)]);
    tips = t.data || []; stamps = new Set((st.data || []).map(x => x.spot));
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
    c.app.innerHTML = top + '<p class="w-help">The <b>Busy-o-Meter</b> shows how crowded a place is, based on reports from members there in the last 90 minutes.</p>' + (holiday ? '<p class="w-note">Holiday week: hours can change, so check before you go.</p>' : '') + (error ? '' : spinner() + '<section class="card w-passcard"></section>') +
      `<div class="people-search"><label><x-i n=search></x-i><input type="search" id="w-search" placeholder="Search name, type or ZIP" aria-label="Search places by name, type, town or ZIP code" autocomplete="off" maxlength="60" value="${c.esc(q)}"></label></div>` +
      (error ? '<section class="card empty">Could not load places. Please try again.</section>' : '<div class="w-list"></div>') + (c.me?.is_admin ? adminForm() : '');
    paint(); paintCard();
    document.querySelector('.w-spin')?.addEventListener('toggle', e => { if (e.target.open) drawWheel(); });
    timer = setInterval(async () => {
      if (!location.hash.startsWith('#where')) return clearInterval(timer);
      if (++ticks % 4 === 0) await load();
      if (!document.activeElement?.matches('[data-wdraft]')) paint();
    }, 15000);
  };

  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'w-search') { q = t.value; paint(); }
    if (t.dataset?.wdraft) drafts[t.dataset.wdraft] = t.value;
    if (t.id === 'w-type') { pick.type = t.value; drawWheel(); }
    if (t.id === 'w-zip' && (t.value.length === 5 || !t.value)) { pick.zip = t.value; drawWheel(); }
  });
  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-wlevel],[data-wedit],[data-wdel],[data-wspin],[data-wshow],[data-wstamp],[data-wtip],[data-wtipdel],[data-wpin]'); if (!t || !c?.user) return;
    const d = t.dataset;
    const fail = () => { t.disabled = false; alert('Could not save that. Please try again.'); };
    if ('wspin' in d) return spin(t);
    if (d.wshow) { q = ''; const f = document.getElementById('w-search'); if (f) f.value = ''; paint(); return document.getElementById('w-' + d.wshow)?.scrollIntoView({ behavior: 'smooth' }); }
    if (d.wstamp) {
      const spot = 'v-' + d.wstamp, had = stamps.has(spot);
      if (had && !confirm('Remove this stamp?')) return;
      const say = t.closest('.w-card').querySelector('.w-stampsay');
      t.disabled = true;
      let r;
      if (had) r = await c.db.from('passport_stamps').delete().eq('user_id', c.user.id).eq('spot', spot);
      else {
        say.textContent = 'Checking your location…';
        let at;
        try { at = await here(); }
        catch (err) { t.disabled = false; say.textContent = err?.code === 1 ? 'Location is turned off. Allow it for this site in your phone or browser settings, then try again.' : 'Couldn’t get your location. Step outside or try again.'; return; }
        r = await c.db.rpc('stamp_venue', { venue: d.wstamp, at_lat: at.latitude, at_lng: at.longitude, accuracy: at.accuracy });
        if (r.error) {
          const m = r.error.message || '';
          t.disabled = false;
          say.textContent = /FAR/.test(m) ? 'You don’t seem to be there yet. Stamp it once you arrive.' : /WEAK/.test(m) ? 'Your location isn’t precise enough. Turn on precise location and try again.' : /NO_PIN/.test(m) ? 'This place isn’t set up for stamps yet.' : 'Could not stamp. Please try again.';
          return;
        }
      }
      if (r.error) return fail();
      had ? stamps.delete(spot) : stamps.add(spot); paint(); paintCard();
    } else if (d.wtip) {
      const words = (drafts[d.wtip] || '').trim(), say = t.closest('.w-card').querySelector('.w-say');
      if (!words) { say.textContent = 'Type a short tip first.'; return; }
      t.disabled = true;
      const r = await c.db.rpc('share_tip', { venue: d.wtip, words });
      if (r.error) { t.disabled = false; say.textContent = /busy/i.test(r.error.message) ? 'Tap Quiet, Steady or Packed first, then share your tip.' : 'Could not share that. Please try again.'; return; }
      delete drafts[d.wtip]; await load(); paint();
    } else if (d.wtipdel) {
      if (!confirm('Remove this tip?')) return;
      const r = await c.db.rpc('remove_tip', { venue: d.wtipdel, reporter: d.who });
      if (r.error) return fail();
      await load(); paint();
    } else if (d.wlevel) {
      t.disabled = true;
      const r = await c.db.rpc('report_busy', { venue: d.id, level: Number(d.wlevel) });
      if (r.error) { t.disabled = false; return alert('Could not save that. Please try again.'); }
      await load(); paint();
    } else if (d.wpin) {
      if (!confirm('Use your current location as this place’s map pin? Only do this while you’re standing there.')) return;
      let at; try { at = await here(); } catch { return alert('Couldn’t get your location.'); }
      if (at.accuracy > 100) return alert('Your location isn’t precise enough right now. Try again outside.');
      const r = await c.db.from('venues').update({ lat: at.latitude, lng: at.longitude }).eq('id', d.wpin);
      alert(r.error ? 'Could not save the pin.' : 'Map pin saved.');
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
