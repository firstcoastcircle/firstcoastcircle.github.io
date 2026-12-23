/* Logo menu (top left) and the floating bottom bar that hides while you scroll down */
(() => {
let c;
const icon = n => `<x-i n=${n}></x-i>`;
const E = s => String(s ?? '').replace(/[&<>"']/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[x]));
const close = () => document.querySelector('.m-menu')?.remove();
const count = tab => document.querySelector(`.tabs [data-tab="${tab}"] .tab-count`)?.textContent || '';
const item = ([href, i, label, n]) => `<a href="${href}">${icon(i)}<span>${label}</span>${n ? `<b>${E(n)}</b>` : ''}</a>`;
function open() {
  close();
  const member = !!c?.user;
  const groups = member ? [
    ['You', [['#profile/me', 'users', 'My profile'], ['#dating/me', 'heart', 'My dating profile'], ['#account', 'edit', 'Edit profile']]],
    ['Connect', [['#groups', 'userplus', 'Groups', count('groups')], ['#dating', 'heartf', 'Dating', count('dating')], ['#dms', 'send', 'Messages', count('dms')], ['#chat', 'chat', 'Chat room']]],
    ['Explore', [['#updates', 'calendar', 'Local updates'], ['#resources', 'doc', 'Resources'], ['#cities', 'map', 'City circles'], ['#events', 'calendar', 'Events'], ['#market', 'bag', 'Market'], ['#businesses', 'star', 'Businesses'], ['#passport', 'map', 'Jax Passport']]],
    ['Fun', [['#games', 'trophy', 'Game Room'], ['#fun', 'grid', 'All fun stuff'], ['#picks', 'trophy', 'Game day picks'], ['#contest', 'camera', 'Photo contest'], ['#trivia', 'bulb', 'Jax trivia']]],
    ['More', [['#invite', 'userplus', 'Invite friends'], ['#rules', 'doc', 'Community rules'], ...(c.me?.is_admin ? [['#admin', 'lock', 'Admin', count('admin')]] : [])]]
  ] : [['Welcome', [['#signup', 'userplus', 'Create account'], ['#login', 'users', 'Log in'], ['#events', 'calendar', 'Events'], ['#resources', 'doc', 'Resources'], ['#rules', 'doc', 'Community rules']]]];
  const box = document.createElement('div'); box.className = 'm-menu';
  box.innerHTML = `<nav aria-label="Menu"><header><strong>First Coast Circle</strong><button type="button" data-mclose aria-label="Close menu">✕</button></header>${groups.map(([title, list]) => `<h4>${title}</h4><div>${list.map(item).join('')}</div>`).join('')}${member ? '<button type="button" class="m-wide" data-accounts>Switch account or sign out</button>' : ''}</nav>`;
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('a,[data-mclose],[data-accounts]')) box.remove(); });
  document.body.append(box);
  box.querySelector('[data-mclose]').focus();
}
document.addEventListener('click', e => {
  if (!e.target.closest('.top .brand, .top .fcc-logo-link')) return;
  e.preventDefault(); e.stopPropagation(); open();
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

// a gold dot on the logo when something in the menu is waiting
function dot() { document.querySelector('.top .brand')?.classList.toggle('m-new', ['groups', 'dating', 'admin'].some(count)); }

// your picture on the Profile button
let blank;
function face() {
  const span = document.querySelector('.tabs [data-tab="profile"] > span'); if (!span) return;
  blank ??= span.innerHTML;
  const me = c?.user && c.me, key = me ? me.avatar_url || me.username : '';
  if (span.dataset.face === key) return;
  span.dataset.face = key;
  span.classList.toggle('m-face', !!me);
  span.innerHTML = !me ? blank : me.avatar_url ? `<img src="${E(me.avatar_url)}" alt="">` : `<i>${E((me.username || '?')[0].toUpperCase())}</i>`;
}

let last = scrollY;
const show = () => document.body.classList.remove('nav-hide');
addEventListener('scroll', () => {
  const y = Math.max(0, scrollY), moved = y - last;
  if (Math.abs(moved) < 8) return;
  last = y;
  const atEnd = innerHeight + y >= document.documentElement.scrollHeight - 4;
  document.body.classList.toggle('nav-hide', moved > 0 && y > 90 && !atEnd && !document.querySelector('.h-chat, .dm-chat'));
}, { passive: true });
addEventListener('hashchange', () => { close(); show(); });
document.addEventListener('focusin', e => { if (e.target.closest?.('.tabs')) show(); });

const after = window.fccAfter;
window.fccAfter = async ctx => { await after?.(ctx); c = ctx; dot(); face(); };
})();
