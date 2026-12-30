// Draws the guide's pictures (help/*.webp) from the real app with an invented club. Run after changing how the app looks: node make-guide-images.js
const fs = require('node:fs'), path = require('node:path'), E = require('./engine.js'), { PICS } = require('./guide.js'), { sampleClub } = require('./sample-club.js'), { launch, wait } = require('./browser-driver.js');
const only = process.argv[2]?.split(","); // node make-guide-images.js seat,history: remake just these pictures
const NICK = { en: ['Fox', 'Falcon', 'Nika', 'Mars', 'Shadow', 'Aurora', 'Breeze', 'Tiger', 'Rose', 'Amber', 'Thunder', 'Spark'], uk: ['Лис', 'Сокіл', 'Ніка', 'Марс', 'Тінь', 'Зоря', 'Вітер', 'Тигр', 'Роза', 'Бурштин', 'Грім', 'Іскра'] };
const ROLE = ['don', 'mafia', 'mafia', 'sheriff', ...Array(6).fill('citizen')], out = path.join(__dirname, 'help'), dir = f => path.join(out, f);
const u24 = n => Buffer.from([n & 255, n >> 8 & 255, n >> 16 & 255]), chunk = (id, b) => { const n = Buffer.alloc(4); n.writeUInt32LE(b.length); return Buffer.concat([Buffer.from(id), n, b, Buffer.alloc(b.length % 2)]); };
// Joins still WebP pictures into one moving WebP: [[picture, milliseconds], …]
function movie(frames, w, h) {
  const image = b => { for (let i = 12; i < b.length;) { const n = b.readUInt32LE(i + 4); if (b.toString('latin1', i, i + 4) === 'VP8 ') return b.subarray(i, i + 8 + n + n % 2); i += 8 + n + n % 2; } throw Error('Not a lossy WebP'); };
  const body = Buffer.concat([Buffer.from('WEBP'), chunk('VP8X', Buffer.concat([Buffer.from([2, 0, 0, 0]), u24(w - 1), u24(h - 1)])), chunk('ANIM', Buffer.alloc(6)), ...frames.map(([b, ms]) => chunk('ANMF', Buffer.concat([u24(0), u24(0), u24(w - 1), u24(h - 1), u24(ms), Buffer.from([2]), image(b)])))]);
  const n = Buffer.alloc(4); n.writeUInt32LE(body.length); return Buffer.concat([Buffer.from('RIFF'), n, body]);
}
(async () => {
  fs.mkdirSync(out, { recursive: true }); const B = await launch(), size = Object.fromEntries(Object.values(PICS).flat().map(x => [x[0], x]));
  for (const lang of ['en', 'uk']) {
    const N = NICK[lang], players = Object.fromEntries(N.map((name, i) => ['p' + i, { name, created: 1 }])), rules = { win: 2, lose: 1, best1: .2, best2: .5, best3: .8, kick: .5 }, host = lang === 'uk' ? 'Мирослава' : 'Morgan', games = {}, visits = {};
    ['2026-10-02', '2026-10-02', '2026-10-09', '2026-10-16', '2026-10-16', '2026-10-23', '2026-10-30', '2026-10-30'].forEach((date, g) => {
      const order = [...N.keys()].sort((a, b) => (a * 7 + g * 5) % 12 - (b * 7 + g * 5) % 12).filter(i => i !== 11 || g === 3).slice(0, 10), seats = order.map((k, i) => ({ p: 'p' + k, name: N[k], role: ROLE[(i * 3 + g) % 10] })), actions = [{ t: 'end', w: g % 3 ? 'red' : 'black' }], adj = { [g % 10 + 1]: { bonus: .6 }, [(g * 3 + 4) % 10 + 1]: { bonus: .4 }, [(g * 7 + 2) % 10 + 1]: { bonus: .3 }, [(g + 6) % 10 + 1]: { pen: .3 } };
      games['g' + g] = { date, host, seats, actions, adj, v: 2, cfg: rules, winner: g % 3 ? 'red' : 'black', rows: E.score(E.replay(seats, actions, 2), adj, rules), savedAt: g + 1, season: 's1' };
    });
    visits['2026-10-16_p11'] = { date: '2026-10-16', p: 'p11' };
    const club = (x = {}) => ({ players, games, visits, live: {}, club: { settings: { ...E.DEFAULTS, fx: false }, hosts: { names: [host, lang === 'uk' ? 'Оріон' : 'Orion'] } }, seasons: { s1: { name: lang === 'uk' ? 'Осінь 2026' : 'Autumn 2026', start: '2026-10-02', end: x.done ? '2026-10-31' : null, openedAt: 1 } }, ...x });
    const live = actions => ({ live: { current: { id: 'x', date: '2026-11-06', host, seats: ROLE.map((_, i) => ({ p: 'p' + i, name: N[i], role: ['citizen', 'mafia', 'citizen', 'sheriff', 'citizen', 'don', 'citizen', 'citizen', 'mafia', 'citizen'][i] })), actions, adj: {}, at: 1, v: 2 } } });
    const X = { t: 'next' }, nom = n => ({ t: 'nom', n }), save = (name, b, still) => fs.writeFileSync(dir(`${name}-${lang}${still ? '-still' : ''}.webp`), b);
    const film = async (name, x, hash, steps) => { if (only && !only.includes(name)) return;
      const [, w, h] = size[name], p = await B.open({ live: club(x), lang, hash, width: w, height: h, fonts: true }), frames = []; await p.eval(() => document.fonts.ready.then(() => 1)); await p.eval(() => { const s = document.createElement('style'); s.textContent = '::-webkit-scrollbar{display:none}'; document.head.append(s); }); await wait(1000);
      const shot = async ms => { await wait(120); frames.push([await p.pic(), ms]); };
      const tap = async sel => { await p.eval(q => { const r = document.querySelector(q).getBoundingClientRect(), d = document.createElement('div'); d.id = 'tapmark'; d.style.cssText = `position:fixed;z-index:99;left:${r.left + r.width / 2 - 24}px;top:${r.top + r.height / 2 - 24}px;width:48px;height:48px;border-radius:50%;background:#ffb30066;border:4px solid #ffb300;box-shadow:0 0 0 2px #0008`; document.body.append(d); }, sel); await shot(750); await p.eval(() => document.getElementById('tapmark').remove()); if (sel === '#next') await p.pass(400); await p.click(sel); };
      await steps(p, { shot, tap }); await p.close(); save(name, movie(frames, w, h)); save(name, frames.at(-1)[0], true);
    };
    const photo = async (name, x, hash, prepare = async () => {}) => { if (only && !only.includes(name)) return; const [, w, h] = size[name], p = await B.open({ live: club(x), lang, hash, width: w, height: h, fonts: true }); await p.eval(() => document.fonts.ready.then(() => 1)); await prepare(p); await p.eval(() => { const s = document.createElement('style'); s.textContent = '::-webkit-scrollbar{display:none}'; document.head.append(s); document.activeElement.blur(); }); await wait(1100); save(name, await p.pic()); await p.close(); };

    await photo('table', live([nom(6), X, nom(3), X, { t: 'foul', n: 8 }, { t: 'foul', n: 2 }, { t: 'foul', n: 8 }]), 'game');
    const uk = lang === 'uk', notes = { 2: { 1: { r: [], b: [], t: uk ? 'Дуже впевнено захищав 1 і 5' : 'Very sure about 1 and 5' } }, 3: { 1: { r: [], b: [], t: uk ? 'Грав із 2, 3, 4: усі мирні.\nПідозрював 10' : 'Played with 2, 3, 4: all citizens.\nSuspected 10' } } }, noted = (actions, n) => { const x = live(actions); return { live: { current: { ...x.live.current, notes: n } } }; };
    await photo('notes', noted([nom(6), X, nom(3), X], notes), 'game', async p => { await p.click('#note-3'); await p.type('#note-text', lang === 'uk' ? 'Грав із 2, 3, 4: усі мирні. Підозрює 10' : 'Plays with 2, 3, 4: all citizens. Suspects 10'); }); await photo('notes-end', noted([X, { t: 'end', w: 'red' }], notes), 'game', p => p.eval(() => { document.querySelector('.score').scrollIntoView(); scrollBy(0, -70); }));
    await film('seat', {}, 'game', async (p, { shot, tap }) => {
      await p.click('#same'); await p.type('#seat-0', ''); await p.eval(() => { document.activeElement.blur(); document.querySelector('.seats').scrollIntoView(); scrollBy(0, -70); }); await shot(900); await tap('#seat-0'); await p.type('#seat-0', N[11].slice(0, 2)); await shot(1200); await p.key('Enter'); await p.eval(() => document.activeElement.blur()); await shot(900);
      for (const s of ['#role-0-mafia', '#role-1-don', '#role-2-mafia', '#role-3-sheriff']) { await tap(s); await shot(s === '#role-3-sheriff' ? 2200 : 900); }
    });
    await film('day', live([]), 'game', async (p, { shot, tap }) => { await shot(1000); await tap('#nom-6'); await shot(1500); await tap('#next'); await shot(1100); await tap('#nom-3'); await shot(1500); await tap('#next'); await shot(1800); });
    await film('fouls', live([nom(6), X]), 'game', async (p, { shot, tap }) => { await shot(900); await tap('#foul-8'); await shot(1100); await tap('#tech-3'); await shot(1100); await tap('#kick-7'); await shot(1900); await tap('#ask-yes'); await shot(2600); });
    await film('vote', live([nom(6), X, nom(3), ...Array(9).fill(X)]), 'game', async (p, { shot, tap }) => { await shot(1800); await tap('#next'); await shot(900); for (const n of [1, 3, 4, 5, 7, 8]) { await p.click('#vote-' + n); await shot(350); } await shot(900); await tap('#next'); await shot(1500); await tap('#next'); await shot(2600); });
    await film('night', live([nom(6), ...Array(10).fill(X)]), 'game', async (p, { shot, tap }) => { await shot(1100); await tap('#shot-7'); await shot(1600); await tap('#next'); await tap('#check-4'); await wait(800); await shot(1600); await tap('#next'); await tap('#check-2'); await wait(800); await shot(1600); await tap('#next'); await shot(2600); });
    const long = live([nom(6), X, nom(3), ...Array(9).fill(X), { t: 'end', w: 'red' }]); long.live.current.adj = { 4: { bonus: .6 }, 1: { bonus: .3 }, 9: { pen: .3 } }; await photo('end', long, 'game');
    const see = (p, q, up = 14) => p.eval((s, y) => { scrollTo(0, document.querySelector(s).getBoundingClientRect().top + scrollY - y); }, q, up);
    await photo('history', {}, 'history', async p => { if (!await p.has('.evening.open')) await p.click('#eve-2026-10-30'); }); await photo('seasons', { done: true }, 'history', async p => { await p.click('#hist-seasons'); if (!await p.has('.podium')) await p.click('#season-s1'); await p.eval(() => { document.querySelector('#season-s1').scrollIntoView(); }); });
    await photo('rating', {}, 'rating', p => see(p, '#cols-main')); const big = sampleClub(N, { host, season: 's1' }), part = k => async p => { await p.click('[data-act=player][data-id=p3]'); if (k) { await p.click('#prof-' + k); await see(p, '.prof'); } }; await photo('players', big, 'players', part()); await photo('stats', big, 'players', part('play')); await photo('medals', big, 'players', part('medals')); await photo('attendance', {}, 'attendance', async p => { await p.click('#day-2026-10-16'); await see(p, '.checkin'); }); await photo('settings', { club: { settings: E.DEFAULTS, hosts: { names: [host] } } }, 'rules');
    console.log(lang, 'done');
  }
  await B.close();
  const all = fs.readdirSync(out); console.log(all.length + ' files, ' + Math.round(all.reduce((a, f) => a + fs.statSync(dir(f)).size, 0) / 1024) + ' KB');
})();
