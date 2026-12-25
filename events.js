/* Events list and event pages: covers, countdown, details, who's going, photos, comments, calendar */
(() => {
let c;
const E = s => c.esc(s);
const SITE = 'https://firstcoastcircle.com/';
const icon = n => `<x-i n=${n}></x-i>`;
// Details below were taken from each event's official or listing page in December 2026.
const INFO = {
  c1: { cat: 'Fitness', art: ['#2f7d5b', '#9ccf8a', 'flame'], start: null, facts: [['Price', 'Free'], ['Time', 'Not announced yet']] },
  mlk: { cat: 'Community', art: ['#2a2350', '#b8861b', 'star'], start: '07:00', end: '09:30', address: '1000 Water St, Jacksonville, FL 32204', facts: [['Tickets', '$80 plus fees, or $800 for a table of ten. Buy ahead; none sold at the door.'], ['Parking', 'Free for ticket holders, West Lot, 1130 W Bay St'], ['Speaker', 'Heather McGhee, author of The Sum of Us']], schedule: [['6:15 AM', 'Doors and community booths'], ['7:00 AM', 'Buffet breakfast'], ['8:00 AM', 'Program and keynote']] },
  c2: { cat: 'Food & social', art: ['#6b4226', '#d7a22a', 'chat'], start: '11:00', end: '13:00', facts: [['Price', 'Free drink'], ['Where', 'Ace Outpost at Hotel Palms']] },
  cello: { cat: 'Music', art: ['#10324a', '#5aa9c4', 'music'], start: '16:00', end: '17:30', address: '465 11th Ave N, Jacksonville Beach, FL 32250', facts: [['Series', 'Beaches Fine Arts Series'], ['Performers', 'Galvin Cello Quartet']] },
  donna: { cat: 'Run & fitness', art: ['#8a2f5c', '#f0a3bd', 'heartf'], last: '2027-02-07', where: 'Seawalk Pavilion · Jacksonville Beach', facts: [['Races', '5K, family Dash, half, full and ultra marathon'], ['Start', 'Seawalk Pavilion, Jacksonville Beach'], ['Packets', 'Pick up at the Friday expo for Saturday events'], ['Milestone', '20th running, raising money to end breast cancer']] },
  wang: { cat: 'Music', art: ['#1b1b3a', '#8a7fd0', 'music'], start: '19:00', end: '21:00', address: '465 11th Ave N, Jacksonville Beach, FL 32250', facts: [['Performer', 'Angel Stanislav Wang, classical piano'], ['Honors', 'Silver Medal, 17th Tchaikovsky Competition; First Prize, Rachmaninoff Piano Competition']] },
  spartan: { cat: 'Run & fitness', art: ['#3d2b1f', '#c8702a', 'flame'], last: '2027-02-28', facts: [['Races', 'Sprint 5K (20 obstacles), Super 10K (25), kids 1–3K, trail 10K and half'], ['Course', 'Working ranch with mud and marsh'], ['Price', 'Varies by race and date'], ['Spectators', 'Passes available']] },
  gate: { cat: 'Run & fitness', art: ['#00566a', '#35b0c4', 'pin'], start: '08:00', end: '12:00', facts: [['15K', '8:00 AM wave start at Ford on Bay'], ['5K', '8:45 AM at Riverfront Plaza'], ['Mile', '10:00 AM at Riverfront Plaza'], ['Kids', 'Junior River Run and Diaper Dashes, 11:00 AM'], ['Packets', 'Race day from 6:30 AM at Riverfront Plaza']] },
  players: { cat: 'Sports', art: ['#14532d', '#6fbf73', 'flag'], last: '2027-03-14', address: '110 Championship Way, Ponte Vedra Beach, FL 32082', tickets: 'https://www.theplayers.com/tickets', facts: [['Tickets', 'Mobile only, from THE PLAYERS or its Ticketmaster page'], ['Parking', 'Sold separately and can sell out'], ['Bikes and carts', 'Free parking'], ['Military', 'Appreciation ceremony Tuesday at 4 PM']] },
  collective: { cat: 'Festivals', art: ['#3b1d6e', '#e0569b', 'star'], last: '2027-03-21', address: '1000 Water St, Jacksonville, FL 32204', facts: [['What', 'Anime, comics, sci-fi and pop culture convention'], ['Hours', 'Check the official page']] },
  ironman: { cat: 'Sports', art: ['#0b2a4a', '#d7a22a', 'globe'], facts: [['Course', 'City streets and along the St. Johns River'], ['Edition', 'Second year in Jacksonville']] }
};
const ART = { Holiday: ['#14532d', '#b3243b', 'star'], Markets: ['#2f7d5b', '#d7a22a', 'bag'], Music: ['#1b1b3a', '#8a7fd0', 'music'], Comedy: ['#4a1d4f', '#e0569b', 'ticket'], 'Food & social': ['#6b4226', '#d7a22a', 'chat'], Community: ['#006778', '#d7a22a', 'users'], Festivals: ['#3b1d6e', '#e0569b', 'star'], Sports: ['#14532d', '#6fbf73', 'flag'], 'Run & fitness': ['#00566a', '#35b0c4', 'flame'], Family: ['#1f5f8b', '#f0b35a', 'heart'], Arts: ['#5a2a27', '#d98c5f', 'camera'] };
const info = e => INFO[e.id] || (e.pub ? { cat: e.cat, art: ART[e.cat], start: e.start, end: e.end || (e.start && (e.start >= '23:00' ? '23:59' : String(+e.start.slice(0, 2) + 1).padStart(2, '0') + e.start.slice(2))), address: e.address, facts: e.checked ? [['Listing checked', e.checked]] : [] } : { cat: 'Member events', art: ['#006778', '#d7a22a', 'users'], facts: [] });
const addDay = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const long = d => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
const clock = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'AM' : 'PM'}`; };
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
// database listings: repeating ones roll forward to their next date on their own
function fromRow(r) {
  let date = r.date;
  if (r.days?.length) {
    if (date < today()) date = today();
    for (let i = 0; i < 7 && !r.days.includes(new Date(date + 'T12:00:00Z').getUTCDay()); i++) date = addDay(date, 1);
    if (r.last_date && date > r.last_date) return null;
  }
  const end = r.days?.length ? date : r.last_date || date;
  if (end < today()) return null;
  const time = r.time_note || (r.start_time ? clock(r.start_time) + (r.end_time ? '–' + clock(r.end_time) : '') : 'Time not listed');
  const repeats = r.days?.length && r.days.length < 7 && !r.last_date ? `Every ${r.days.map(d => DAY[d]).join(' and ')} · next ` : r.days?.length === 7 ? 'Open daily · ' : '';
  const when = (end !== date ? (date <= today() ? 'Through ' + long(end) : long(date) + ' to ' + long(end)) : repeats + long(date)) + ' · ' + time;
  return { pub: true, id: r.days?.length ? `${r.id}-${date}` : r.id, name: r.name, cat: r.category, date, last: end, when, where: r.place, address: r.address, info: r.info, url: /^https?:/i.test(r.url || '') ? r.url : '', start: r.start_time, end: r.end_time, checked: r.checked_on };
}
const where = e => info(e).where || e.where;
const today = () => new Date().toLocaleDateString('en-CA');
const last = e => e.last || info(e).last || e.date;
const days = d => Math.round((new Date(d + 'T12:00:00') - new Date(today() + 'T12:00:00')) / 864e5);
const countdown = e => { const n = days(e.date); return n > 1 ? `In ${n} days` : n === 1 ? 'Tomorrow' : n === 0 ? 'Today' : days(last(e)) >= 0 ? 'Happening now' : 'Ended'; };
const isFree = e => /^free\b/i.test(e.info || '') || (info(e).facts || []).some(f => f[0] === 'Price' && /^free/i.test(f[1]));
const monthDay = e => { const d = new Date(e.date + 'T12:00:00'); return `<span class="e-date"><b>${d.getDate()}</b>${d.toLocaleDateString('en-US', { month: 'short' })}</span>`; };
const cover = (e, photo, big) => {
  const [a, b, i] = info(e).art;
  return `<div class="e-cover ${big ? 'big' : ''}" style="background:linear-gradient(135deg,${a},${b})">${photo ? `<img src="${E(photo)}" alt="${E(e.name)}">` : `<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="310" cy="62" r="34" fill="#fff" opacity=".18"/><circle cx="310" cy="62" r="54" fill="#fff" opacity=".08"/><path d="M20 140Q80 60 140 140T260 140M60 140V100M100 140V82M180 140V180" stroke="#fff" stroke-width="3" fill="none" opacity=".25"/><path d="M0 150q50-18 100 0t100 0 100 0 100 0v50H0z" fill="#000" opacity=".18"/><path d="M0 172q50-16 100 0t100 0 100 0 100 0v28H0z" fill="#000" opacity=".22"/></svg><span class="e-mark">${icon(i)}</span>`}${monthDay(e)}<span class="e-count">${countdown(e)}</span></div>`;
};
const rsvp = (e, rows) => {
  if (!c.user) return c.gate('RSVP');
  const own = rows.find(x => x.event_id === e.id && x.user_id === c.user.id);
  return `<div class="event-choices">${[['going', 'Going'], ['thinking', 'Interested'], ['not_going', 'Not going']].map(([s, l]) => `<button class="smallbtn ${own?.status === s ? 'selected' : ''}" aria-pressed="${own?.status === s}" data-act="rsvp" data-event="${e.id}" data-status="${s}">${own?.status === s ? '✓ ' : ''}${l} · ${rows.filter(x => x.event_id === e.id && x.status === s).length}</button>`).join('')}</div>`;
};
const mapLink = e => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(info(e).address || (where(e).startsWith('See ') ? e.name + ' Jacksonville' : where(e) + ' Jacksonville FL'));
const stamp = (d, t) => d.replace(/-/g, '') + (t ? 'T' + t.replace(':', '') + '00' : '');
const nextDay = d => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10); };
const span = e => { const i = info(e); return i.start ? [stamp(e.date, i.start), stamp(e.date, i.end)] : [stamp(e.date), stamp(nextDay(last(e)))]; };
const google = e => `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.name)}&dates=${span(e).join('/')}&ctz=America/New_York&location=${encodeURIComponent(info(e).address || where(e))}&details=${encodeURIComponent(e.url || SITE + '#events/' + e.id)}`;
const clean = s => String(s).replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, ' ');
function ics(e) {
  const [a, b] = span(e), allDay = a.length === 8;
  const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//First Coast Circle//EN', 'BEGIN:VEVENT', `UID:${e.id}@firstcoastcircle`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART${allDay ? ';VALUE=DATE' : ''}:${a}`, `DTEND${allDay ? ';VALUE=DATE' : ''}:${b}`, `SUMMARY:${clean(e.name)}`, `LOCATION:${clean(info(e).address || where(e))}`, `URL:${e.url || SITE}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })); link.download = e.id + '.ics';
  document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

let filter = 'All', term = '';
const FILTERS = ['All', 'This week', 'This month', 'Holiday', 'Markets', 'Free', 'Music', 'Comedy', 'Family', 'Arts', 'Run & fitness', 'Sports', 'Food & social', 'Community', 'Festivals', 'Fitness', 'Member events'];
const matches = e => (filter === 'All' || (filter === 'This week' ? days(e.date) <= 7 : filter === 'This month' ? days(e.date) <= 31 : filter === 'Free' ? isFree(e) : filter === 'Run & fitness' ? /fitness/i.test(info(e).cat) : info(e).cat === filter)) && (!term || `${e.name} ${where(e)} ${e.info} ${info(e).cat}`.toLowerCase().includes(term));

async function list(all) {
  const at = location.hash, soon = e => e.date > today() ? e.date : today(), ongoing = e => e.date < today() ? 1 : 0;
  const upcoming = all.filter(e => last(e) >= today()).sort((a, b) => soon(a).localeCompare(soon(b)) || ongoing(a) - ongoing(b) || a.date.localeCompare(b.date));
  const [r, p] = c.user ? await Promise.all([c.db.from('event_rsvps').select('*').in('event_id', upcoming.map(e => e.id)), c.db.from('event_photos').select('event_id,photo_url,user_id').in('event_id', upcoming.map(e => e.id)).order('created_at', { ascending: true })]) : [{ data: [] }, { data: [] }];
  if (location.hash !== at) return;
  const rows = r.data || [], covers = await adminCovers(p.data || []);
  const used = FILTERS.filter(f => ['All', 'This week', 'This month', 'Free'].includes(f) || upcoming.some(e => info(e).cat === f));
  const chips = used.filter(f => f !== 'Fitness');
  const draw = () => {
    const grid = document.getElementById('e-grid'); if (!grid) return;
    grid.innerHTML = upcoming.filter(matches).map(e => `<article class="card e-card"><a href="#events/${e.id}">${cover(e, covers[e.id])}</a><div class="e-body"><p class="c-tag">${E(info(e).cat)}${isFree(e) ? ' · Free' : ''}</p><h3><a href="#events/${e.id}">${E(e.name)}</a></h3><div class="event-meta">${icon('calendar')}${E(e.when)}<br>${icon('pin')}${E(where(e))}</div>${rsvp(e, rows)}</div></article>`).join('') || '<div class="card empty">No events match. Try another filter.</div>';
  };
  c.app.innerHTML = c.head('Make a little plan', 'Things to do', 'Upcoming Jacksonville-area events. Tap one for details.') +
    (c.user ? '<p id="c-suggest"><a class="smallbtn c-btn" href="#suggest">＋ Suggest an event</a></p>' : '') +
    `<input class="e-search" type="search" placeholder="Search events" aria-label="Search events" value="${E(term)}"><div class="e-filters">${chips.map(f => `<button type="button" class="${f === filter ? 'on' : ''}" data-efilter="${E(f)}">${E(f)}</button>`).join('')}</div><div id="e-grid"></div>`;
  draw();
  c.app.querySelector('.e-search').addEventListener('input', ev => { term = ev.target.value.trim().toLowerCase(); draw(); });
  c.app.querySelector('.e-filters').addEventListener('click', ev => { const b = ev.target.closest('[data-efilter]'); if (!b) return; filter = b.dataset.efilter; c.app.querySelectorAll('[data-efilter]').forEach(x => x.classList.toggle('on', x === b)); draw(); });
}
// a photo added by a site admin becomes that event's cover
async function adminCovers(photos) {
  if (!photos.length) return {};
  const q = await c.db.from('profiles').select('id').eq('is_admin', true), admins = new Set((q.data || []).map(x => x.id)), out = {};
  for (const p of photos) if (admins.has(p.user_id)) out[p.event_id] = p.photo_url;
  return out;
}

async function detail(e) {
  const at = location.hash, i = info(e);
  let rows = [], going = [], photos = [], comments = [], people = {}, covers = {};
  if (c.user) {
    const [r, g, p, m] = await Promise.all([c.db.from('event_rsvps').select('*').eq('event_id', e.id), c.db.rpc('event_going', { target: e.id }), c.db.from('event_photos').select('*').eq('event_id', e.id).order('created_at', { ascending: true }), c.db.from('event_comments').select('*').eq('event_id', e.id).order('created_at', { ascending: true })]);
    rows = r.data || []; going = g.data || []; photos = p.data || []; comments = m.data || [];
    const ids = [...new Set([...comments, ...photos].map(x => x.user_id))];
    if (ids.length) people = Object.fromEntries(((await c.db.from('profiles').select('id,username,avatar_url').in('id', ids)).data || []).map(x => [x.id, x]));
    covers = await adminCovers(photos);
  }
  if (location.hash !== at) return;
  const face = p => `<span class="dm-face">${p?.avatar_url ? `<img src="${E(p.avatar_url)}" alt="">` : E((p?.username || '?')[0].toUpperCase())}</span>`;
  const canRemove = x => x.user_id === c.user?.id || c.me?.is_admin;
  c.app.innerHTML = `<p><a href="#events">← All events</a></p><article class="card e-page">${cover(e, covers[e.id], true)}<div class="e-body"><p class="c-tag">${E(i.cat)}${isFree(e) ? ' · Free' : ''}</p><h1>${E(e.name)}</h1>
    <div class="event-meta">${icon('calendar')}${E(e.when)}<br>${icon('pin')}${E(where(e))}${i.address ? `<br><small>${E(i.address)}</small>` : ''}</div>${rsvp(e, rows)}
    <div class="e-actions"><button type="button" data-ecal>${icon('calendar')}<span>Calendar</span></button><a href="${E(mapLink(e))}" target="_blank" rel="noopener">${icon('pin')}<span>Directions</span></a><button type="button" data-eshare>${icon('send')}<span>Share</span></button>${e.url ? `<a href="${E(i.tickets || e.url)}" target="_blank" rel="noopener">${icon('ticket')}<span>${i.tickets ? 'Tickets' : 'Official page'}</span></a>` : ''}</div>
    <p class="mini" role="status" id="e-note"></p><p class="mini"><a href="${E(google(e))}" target="_blank" rel="noopener">Add to Google Calendar instead</a></p>
    <h3>About</h3><p class="c-text">${c.rich(e.info)}</p>
    ${i.facts.length ? `<h3>Good to know</h3><dl class="e-facts">${i.facts.map(([k, v]) => `<div><dt>${E(k)}</dt><dd>${E(v)}</dd></div>`).join('')}</dl>` : ''}
    ${i.schedule ? `<h3>Schedule</h3><ol class="e-times">${i.schedule.map(([t, w]) => `<li><b>${E(t)}</b><span>${E(w)}</span></li>`).join('')}</ol>` : ''}
    <p class="mini">Details can change. Check the official page before you go.</p></div></article>` +
    (!c.user ? c.gate('see who’s going and join the conversation') : `
    <section class="card"><h3>Who’s going</h3>${going.length ? `<div class="e-going">${going.map(g => `<a href="#profile/${g.user_id}">${face(g)}<small>${E(g.username)}</small></a>`).join('')}</div>` : '<p class="mini">No one yet. Tap Going to be first.</p>'}</section>
    <section class="card"><h3>Photos</h3>${photos.length ? `<div class="e-gallery">${photos.map(p => `<figure><img src="${E(p.photo_url)}" alt="Photo from ${E(people[p.user_id]?.username || 'member')}" data-ezoom><figcaption>@${E(people[p.user_id]?.username || 'member')}${canRemove(p) ? ` <button type="button" data-edel="event_photos" data-id="${p.id}">Remove</button>` : ` <button type="button" data-report="profile" data-id="${p.user_id}">Report</button>`}</figcaption></figure>`).join('')}</div>` : '<p class="mini">No photos yet.</p>'}<label class="smallbtn c-upload">＋ Add photo<input type="file" accept="image/jpeg,image/png,image/webp" data-eadd="${E(e.id)}" hidden></label><p class="mini">Only add photos you took or have permission to share.</p></section>
    <section class="card"><h3>Comments · ${comments.length}</h3>${comments.map(m => `<div class="e-comment">${face(people[m.user_id])}<div><a href="#profile/${m.user_id}"><b>${E(people[m.user_id]?.username || 'member')}</b></a> <span class="c-text">${c.rich(m.body)}</span><p class="mini">${new Date(m.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })} ${canRemove(m) ? `<button type="button" data-edel="event_comments" data-id="${m.id}">Delete</button>` : `<button type="button" data-report="profile" data-id="${m.user_id}">Report</button>`}</p></div></div>`).join('') || '<p class="mini">Ask a question or find someone to go with.</p>'}<form id="e-form" data-event="${E(e.id)}"><input name="body" required maxlength="500" placeholder="Add a comment…" aria-label="Comment" autocomplete="off"><button class="primary">Post</button></form><p class="mini" role="status"></p></section>`);
  c.app.querySelector('[data-ecal]').addEventListener('click', () => ics(e));
  c.app.querySelector('[data-eshare]').addEventListener('click', async () => {
    const url = SITE + '#events/' + e.id, note = document.getElementById('e-note');
    try { if (navigator.share) await navigator.share({ title: e.name, text: `${e.name} · ${e.when}`, url }); else { await navigator.clipboard.writeText(url); note.textContent = 'Link copied'; } }
    catch (err) { if (err.name !== 'AbortError') note.textContent = url; }
  });
}

document.addEventListener('click', async ev => {
  const zoom = ev.target.closest('[data-ezoom]');
  if (zoom) { const v = document.createElement('div'); v.className = 'f-view'; v.innerHTML = `<header><button type="button" aria-label="Close">✕</button></header><img src="${zoom.src.replace(/"/g, '%22')}" alt="">`; v.addEventListener('click', () => v.remove()); document.body.append(v); return; }
  const del = ev.target.closest('[data-edel]');
  if (!del || !c?.user || !confirm('Delete this?')) return;
  const r = await c.db.from(del.dataset.edel).delete().eq('id', del.dataset.id);
  if (r.error) return alert('That didn’t work. Please try again.');
  await c.render();
});
document.addEventListener('change', async ev => {
  const input = ev.target.closest('[data-eadd]'); if (!input || !c?.user) return;
  const file = input.files?.[0]; if (!file) return;
  try {
    const url = (await c.uploadFile(file, true)).url;
    const r = await c.db.from('event_photos').insert({ event_id: input.dataset.eadd, user_id: c.user.id, photo_url: url });
    if (r.error) throw r.error;
  } catch (e) { alert(e.message || 'Could not add the photo.'); }
  await c.render();
});
document.addEventListener('submit', async ev => {
  const form = ev.target.closest('#e-form'); if (!form || !c?.user) return;
  ev.preventDefault();
  const body = form.elements.body.value.trim(), btn = form.querySelector('button'); if (!body) return;
  btn.disabled = true;
  const r = await c.db.from('event_comments').insert({ event_id: form.dataset.event, user_id: c.user.id, body });
  if (r.error) { btn.disabled = false; form.parentElement.querySelector('[role="status"]').textContent = 'Could not post. Please try again.'; return; }
  await c.render();
});

window.fccRoutes.events = async (ctx, id) => {
  c = ctx;
  if (!c.user) { c.app.innerHTML = c.head('Jacksonville', 'Events', 'Sign in to see local events.') + c.gate('see events'); return; }
  const all = window.fccEventList;
  await window.fccEvents?.(ctx, all);
  const q = await ctx.db.from('public_events').select('*').limit(500);
  for (let i = all.length - 1; i >= 0; i--) if (all[i].pub) all.splice(i, 1);
  for (const row of q.data || []) { const e = fromRow(row); if (e) all.push(e); }
  const one = all.find(e => e.id === id);
  return one ? detail(one) : list(all);
};
})();
