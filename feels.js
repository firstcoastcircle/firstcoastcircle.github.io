/* Quick picture burst when a feeling is tapped (like the like/repost animations) */
(() => {
  const svg = body => `<svg viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;
  const rays = (k, c, a, b) => Array.from({ length: k }, (_, i) => `<path stroke="${c}" stroke-width="4" stroke-linecap="round" d="M32 ${a}V${b}" transform="rotate(${i * 360 / k} 32 32)"/>`).join('');
  const heart = c => `<path fill="${c}" d="M32 56C6 39 5 14 20 11c7-1 11 3 12 8 1-5 5-9 12-8 15 3 14 28-12 45z"/>`;
  const spark = c => `<path fill="${c}" d="M32 4l7 21 21 7-21 7-7 21-7-21-21-7 21-7z"/>`;
  const drop = c => `<path fill="${c}" d="M32 6c10 16 17 25 17 34a17 17 0 0 1-34 0c0-9 7-18 17-34z"/>`;
  const bit = c => `<rect x="22" y="10" width="20" height="44" rx="5" fill="${c}"/>`;
  const zed = `<path d="M14 14h36L14 50h36" fill="none" stroke="#6b7fd7" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
  // feeling: [big picture, little pieces]
  const ART = {
    happy: [rays(10, '#f3a81f', 3, 11) + '<circle cx="32" cy="32" r="16" fill="#ffc933"/><path d="M25 29q3-4 6 0M33 29q3-4 6 0M24 36q8 9 16 0" fill="none" stroke="#7a4b00" stroke-width="3" stroke-linecap="round"/>', [spark('#f3a81f')]],
    excited: [rays(12, '#e8556d', 4, 20) + rays(6, '#f3c04b', 22, 27), [spark('#f3c04b'), spark('#e8556d'), spark('#1fb3c4')]],
    grateful: [Array.from({ length: 8 }, (_, i) => `<ellipse cx="32" cy="17" rx="8" ry="15" fill="#e8556d" transform="rotate(${i * 45} 32 32)"/>`).join('') + '<circle cx="32" cy="32" r="10" fill="#ffc933"/>', ['<ellipse cx="32" cy="32" rx="14" ry="26" fill="#e8556d"/>']],
    relaxed: ['<path d="M22 60q8-18 3-34" stroke="#8a5a32" stroke-width="6" fill="none" stroke-linecap="round"/><path fill="#1f8a58" d="M25 27Q10 18 3 31q12-5 22-4zM25 27q12-14 30-4-17-2-30 4zM25 27Q19 6 4 9q13 6 21 18zM25 27q7-24 28-19-17 5-28 19z"/><path d="M6 60q7-6 13 0t13 0 13 0 13 0" stroke="#1fb3c4" stroke-width="5" fill="none" stroke-linecap="round"/>', [drop('#1fb3c4')]],
    loved: [heart('#e0294f'), [heart('#ff5c7a'), heart('#f08aa0')]],
    celebrating: ['<path fill="#d7a22a" d="M6 58L22 22l20 20z"/><path d="M14 40l10 10M19 30l15 15" stroke="#fff" stroke-width="3"/><path d="M34 26q2-14 16-18M40 32q10-8 20-4M28 18q-2-8 4-14" stroke="#006778" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="52" cy="20" r="4" fill="#e8556d"/><circle cx="56" cy="42" r="4" fill="#1fb3c4"/><circle cx="40" cy="8" r="4" fill="#9b7be8"/>', [bit('#f3c04b'), bit('#e8556d'), bit('#1fb3c4'), bit('#9b7be8')]],
    motivated: ['<path fill="#ff9f1c" d="M25 46q7 26 14 0z"/><path fill="#e8556d" d="M21 34L9 50l15-3zM43 34l12 16-15-3z"/><path fill="#006778" d="M32 3q18 18 12 45H20Q14 21 32 3z"/><circle cx="32" cy="25" r="7" fill="#fff"/>', [spark('#ff9f1c')]],
    thoughtful: ['<path fill="#8f7bd0" d="M17 40a12 12 0 0 1 1-24 16 16 0 0 1 28-5 13 13 0 0 1 13 16 11 11 0 0 1-8 17z"/><circle cx="19" cy="51" r="5" fill="#8f7bd0"/><circle cx="10" cy="60" r="3" fill="#8f7bd0"/><g fill="#fff"><circle cx="22" cy="28" r="3.500"/><circle cx="33" cy="28" r="3.500"/><circle cx="44" cy="28" r="3.500"/></g>', [spark('#8f7bd0')]],
    tired: ['<path fill="#f5c84c" d="M28 6a28 28 0 1 0 28 40A24 24 0 0 1 28 6z"/><path d="M14 36q4 4 9 0" stroke="#7a5a12" stroke-width="3" fill="none" stroke-linecap="round"/>', [zed]],
    sad: ['<path fill="#8fa6bd" d="M16 36a11 11 0 0 1 1-22 15 15 0 0 1 28-5 12 12 0 0 1 14 14 10 10 0 0 1-8 13z"/><path d="M20 43l-3 9M33 43l-4 14M46 43l-3 9" stroke="#3f8fd0" stroke-width="5" stroke-linecap="round"/>', [drop('#3f8fd0')]],
  };

  window.fccFeel = (name, el) => {
    const art = ART[String(name || '').trim().toLowerCase()];
    if (!art || !el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelector('.feel-burst')?.remove();
    const r = el.getBoundingClientRect(), box = document.createElement('div');
    box.className = 'burst feel-burst';
    box.setAttribute('aria-hidden', 'true');
    box.style.left = Math.min(Math.max(r.left + r.width / 2, 80), innerWidth - 80) + 'px';
    box.style.top = Math.max(r.top - 8, 140) + 'px';
    box.innerHTML = `<b>${svg(art[0])}</b>` + Array.from({ length: 8 }, (_, i) => `<i style="--a:${i * 45 + 22}deg">${svg(art[1][i % art[1].length])}</i>`).join('');
    document.body.append(box);
    setTimeout(() => box.remove(), 1100);
  };
  addEventListener('hashchange', () => document.querySelector('.feel-burst')?.remove());
})();
