// Stage effects. Pictures only: nothing here changes the game, waits for an animation or blocks a tap.
// Nothing sounds at night, because the table would hear who is awake.
const FX = (() => {
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  let on = true, loud = true;
  const live = () => on && !still.matches;
  const add = (cls, html, ms, parent = document.body) => {
    const x = document.createElement('div');
    x.className = 'fx ' + cls; x.setAttribute('aria-hidden', 'true'); x.innerHTML = html;
    parent.append(x); setTimeout(() => x.remove(), ms);
    return x;
  };
  const mark = (x, cls) => { if (!x || !live()) return; x.classList.remove(cls); void x.offsetWidth; x.classList.add(cls); };

  // The town, falling asleep and waking up
  const town = (() => {
    const near = [[0, 150], [70, 210], [130, 120], [215, 250], [285, 170], [370, 130], [440, 230], [500, 160], [590, 270], [650, 140], [735, 200], [800, 240], [865, 130], [950, 180]], far = [[20, 250], [110, 310], [190, 230], [330, 330], [410, 260], [540, 340], [620, 280], [700, 330], [840, 300], [920, 350]];
    const block = ([x, y], w) => `<path d="M${x} 400V${400 - y}h${w}V400z"/>`;
    const lights = near.flatMap(([x, y], i) => [0, 1, 2, 3].map(k => `<rect class="l${(i + k) % 4}" x="${x + 12 + (k % 2) * 26}" y="${400 - y + 18 + Math.floor(k / 2) * 34}" width="11" height="15"/>`));
    return `<svg class="town" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMax slice"><g class="far">${far.map(b => block(b, 74)).join('')}</g><g class="near">${near.map(b => block(b, 68)).join('')}</g><g class="lights">${lights.join('')}</g></svg>`;
  })();
  function curtain(kind, title, sub) {
    if (!live()) return;
    document.querySelectorAll('.curtain').forEach(x => x.remove());
    const x = add('curtain ' + kind, `<i class="orb"></i>${town}<div class="words"><b></b><span></span></div>`, 1900);
    x.querySelector('b').textContent = title; x.querySelector('span').textContent = sub;
  }
  // The host is never kept waiting: any touch or key clears the curtain, and still does its job underneath.
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => document.querySelectorAll('.curtain').forEach(x => x.remove()), true);

  const HOLE = '<svg viewBox="-50 -50 100 100"><g stroke="currentColor" stroke-width="2" fill="none"><path d="M0 0L-12-44M0 0L30-36M0 0L46-4M0 0L32 32M0 0L4 46M0 0L-34 30M0 0L-46-10"/><path d="M-9-31L20-25L34-3L23 24L3 33L-25 22L-33-7z" opacity=".6"/></g><circle r="10" fill="#000"/><circle r="10" fill="none" stroke="currentColor" stroke-width="2.500"/></svg>';
  function shot(seat) { if (!seat || !live()) return; add('blast', HOLE, 900, seat); mark(seat, 'hit'); }
  function card(seat, n, red = n > 2) { if (!seat || !live()) return; const c = add('foulcard' + (red ? ' r' : ''), '', 1100, seat); c.textContent = n; mark(seat, 'shake'); }
  const clear = () => document.querySelectorAll('.rain,.curtain').forEach(x => x.remove());
  function rain(html, n = 42) {
    clear();
    if (!live()) return;
    const r = (a, b) => (a + Math.random() * (b - a)).toFixed(2);
    add('rain', Array.from({ length: n }, (_, i) => `<i style="left:${r(0, 100)}%;--s:${r(.7, 1.9)};--d:${r(0, 1.1)}s;--t:${r(2, 3.6)}s;--x:${r(-90, 90)}px;--r:${r(-540, 540)}deg">${html[i % html.length]}</i>`).join(''), 5200);
  }

  // Short sounds made on the spot, day only
  function play(audio, name) {
    if (!loud || !audio) return;
    const now = audio.currentTime, tone = (type, from, to, at, len, vol) => {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = type; o.frequency.setValueAtTime(from, now + at); o.frequency.exponentialRampToValueAtTime(to, now + at + len);
      g.gain.setValueAtTime(vol, now + at); g.gain.exponentialRampToValueAtTime(.001, now + at + len);
      o.connect(g); g.connect(audio.destination); o.start(now + at); o.stop(now + at + len + .02);
    };
    if (name === 'gavel') { tone('sine', 170, 45, .28, .3, .6); tone('triangle', 320, 90, .28, .08, .3); }
    if (name === 'red') [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, i * .13, i === 3 ? .8 : .2, .22));
    if (name === 'black') [294, 277, 220, 147].forEach((f, i) => tone('sawtooth', f, f * .99, i * .2, i === 3 ? 1 : .24, .1));
  }
  return { HOLE, clear, curtain, shot, card, rain, mark, play, set(a, b) { on = a; loud = b; document.documentElement.classList.toggle('nofx', !a); } };
})();
