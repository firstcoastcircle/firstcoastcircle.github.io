/* Animated picture for each feeling */
(() => {
  const n = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join('');
  const g = (cls, delay, body) => `<g class="${cls}" style="animation-delay:${delay}s">${body}</g>`;
  const heart = (x, y, s, fill) => `<path transform="translate(${x} ${y}) scale(${s})" fill="${fill}" d="M0 12C-22-2-20-22-8-22c5 0 8 4 8 7 0-3 3-7 8-7 12 0 14 20-8 34z"/>`;
  const star = (x, y, s, fill = '#f3c04b') => `<path transform="translate(${x} ${y}) scale(${s})" fill="${fill}" d="M0-12L3-3 12 0 3 3 0 12-3 3-12 0-3-3z"/>`;
  const wave = (y, c) => `<path fill="${c}" d="M-80 ${y}q20-14 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0V240H-80z"/>`;
  const burst = (x, y, c, d) => g('fx-pop', d, n(12, i => `<path stroke="${c}" stroke-width="5" stroke-linecap="round" d="M${x} ${y - 18}v-20" transform="rotate(${i * 30} ${x} ${y})"/>`));
  const cols = ['#f3c04b', '#e8556d', '#3fc1cf', '#fff', '#9b7be8'];
  const SCENES = {
    happy: ['#5fc6d8', '#fde6a8', g('fx-spin', 0, n(12, i => `<path stroke="#f3a81f" stroke-width="7" stroke-linecap="round" d="M120 45v-22" transform="rotate(${i * 30} 120 105)"/>`)) + g('fx-beat', 0, '<circle cx="120" cy="105" r="46" fill="#ffc933"/><g fill="none" stroke="#7a4b00" stroke-width="5" stroke-linecap="round"><path d="M102 96q6-8 12 0M126 96q6-8 12 0M98 114q22 24 44 0"/></g>') + wave(196, '#006778')],
    excited: ['#071c33', '#123f5c', burst(75, 80, '#f3c04b', 0) + burst(170, 65, '#e8556d', .45) + burst(130, 160, '#3fc1cf', .9)],
    grateful: ['#f7b76b', '#fbe6c4', g('fx-grow', 0, '<path stroke="#2f7d4f" stroke-width="7" fill="none" d="M120 220V120"/><path fill="#2f7d4f" d="M120 180q-40 0-46-30 36-2 46 30zM120 165q40 0 46-30-36-2-46 30z"/>' + n(8, i => `<ellipse cx="120" cy="76" rx="15" ry="30" fill="#e8556d" transform="rotate(${i * 45} 120 105)"/>`) + '<circle cx="120" cy="105" r="20" fill="#ffc933"/>') + star(52, 70, 1.2, '#fff') + star(192, 52, 1, '#fff')],
    relaxed: ['#f59e7a', '#fcd9a0', '<circle cx="150" cy="105" r="36" fill="#ffd45c"/>' + g('fx-sway', 0, '<path d="M55 190q10-55 2-100" stroke="#6b4a2b" stroke-width="10" fill="none"/><path fill="#1f6f4a" d="M57 92q-35-20-52 6 30-8 52-6zM57 92q30-30 60-8-34-4-60 8zM57 92q-10-40-42-40 28 14 42 40zM57 92q14-38 46-36-32 12-46 36z"/>') + g('fx-wave', 0, wave(166, '#2b9daa')) + g('fx-wave', -1, wave(188, '#006778'))],
    loved: ['#7a1f4b', '#f08aa0', n(9, i => g('fx-float', i * .28, heart(28 + (i * 47) % 190, 215, .6 + (i % 3) * .25, i % 2 ? '#fff' : '#ff5c7a'))) + g('fx-beat', 0, heart(120, 118, 2.8, '#e0294f'))],
    celebrating: ['#006778', '#0b8fa0', n(26, i => g('fx-fall', (i % 9) * .22, `<rect x="${(i * 53) % 230 + 4}" y="-14" width="8" height="14" rx="2" fill="${cols[i % 5]}"/>`)) + [[80, '#f3c04b', 0], [120, '#e8556d', .3], [162, '#fff', .6]].map(([x, c, d]) => g('fx-bob', d, `<path d="M${x} 130q-8 30 4 60" stroke="#fff" fill="none" stroke-width="2"/><ellipse cx="${x}" cy="98" rx="24" ry="31" fill="${c}"/>`)).join('')],
    motivated: ['#0b1f4d', '#3b6fb6', n(9, i => g('fx-fall', i * .2, `<path d="M${18 + (i * 61) % 205} -30v26" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`)) + g('fx-rise', 0, '<path fill="#ff9f1c" class="fx-flame" d="M106 160q14 55 28 0z"/><path fill="#e8556d" d="M97 130l-24 34 28-6zM143 130l24 34-28-6z"/><path fill="#fff" d="M120 40q34 36 24 118H96Q86 76 120 40z"/><circle cx="120" cy="100" r="13" fill="#3fc1cf" stroke="#006778" stroke-width="5"/>')],
    thoughtful: ['#2a2356', '#6b5ca5', n(7, i => g('fx-twinkle', i * .3, star(25 + (i * 71) % 195, 25 + (i * 43) % 90, .8))) + g('fx-bob', 0, '<path fill="#fff" d="M72 138a30 30 0 0 1 4-60 38 38 0 0 1 68-14 32 32 0 0 1 40 36 28 28 0 0 1-18 48z"/>') + g('fx-pop', .1, '<circle cx="82" cy="164" r="12" fill="#fff"/>') + g('fx-pop', .4, '<circle cx="64" cy="190" r="7" fill="#fff"/>') + [96, 122, 148].map((x, i) => g('fx-twinkle', i * .3, `<circle cx="${x}" cy="105" r="8" fill="#6b5ca5"/>`)).join('')],
    tired: ['#060d24', '#24376b', n(8, i => g('fx-twinkle', i * .25, star(20 + (i * 83) % 200, 22 + (i * 37) % 150, .6, '#fff'))) + g('fx-sway', 0, '<path fill="#f7d774" d="M112 62a66 66 0 1 0 62 98 56 56 0 0 1-62-98z"/><path d="M76 122q9 8 18 0" stroke="#7a5a12" stroke-width="4" fill="none" stroke-linecap="round"/>') + [[132, 100, 20], [154, 74, 27], [182, 46, 34]].map(([x, y, s], i) => g('fx-zzz', i * .5, `<text x="${x}" y="${y}" font-size="${s}" font-weight="800" fill="#fff">Z</text>`)).join('')],
    sad: ['#34485c', '#8aa0b3', n(16, i => g('fx-fall', (i % 8) * .2, `<path d="M${62 + (i * 37) % 118} 112l-4 14" stroke="#cfe8ff" stroke-width="4" stroke-linecap="round"/>`)) + g('fx-bob', 0, '<path fill="#e8eef4" d="M70 122a28 28 0 0 1 2-56 40 40 0 0 1 74-12 30 30 0 0 1 38 32 26 26 0 0 1-16 36z"/>') + wave(206, '#22384d')],
  };

  window.fccFeel = (name, onChange) => {
    const key = String(name || '').trim().toLowerCase(), s = SCENES[key];
    if (!s) return onChange?.();
    document.querySelector('.feel-show')?.remove();
    const box = document.createElement('div');
    box.className = 'feel-show';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Feeling ' + key);
    box.innerHTML = `<div class="feel-card"><svg viewBox="0 0 240 240" aria-hidden="true"><defs><linearGradient id="feel-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s[0]}"/><stop offset="1" stop-color="${s[1]}"/></linearGradient></defs><rect width="240" height="240" fill="url(#feel-bg)"/>${s[2]}</svg><h3>Feeling ${key}</h3>${onChange ? '<button type="button" class="smallbtn" data-fchange>Change</button> ' : ''}<button type="button" class="smallbtn" data-fclose>Close</button></div>`;
    box.addEventListener('click', e => {
      if (e.target.closest('[data-fchange]')) { box.remove(); onChange(); }
      else if (e.target === box || e.target.closest('[data-fclose]')) box.remove();
    });
    document.body.append(box);
  };
  addEventListener('hashchange', () => document.querySelector('.feel-show')?.remove());
})();
