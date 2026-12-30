// Tests of the whole app in a real browser. Run everything with: node --test
// Most tests use the stand-in for the shared database ("live"), where stored data is read-only; the rest use a local copy.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const E = require('./engine.js'), I = require('./i18n.js'), X = require('./insight.js'), { sampleClub } = require('./sample-club.js'), GUIDE = require('./guide.js'), { launch, wait } = require('./browser-driver.js');
const eq = assert.deepEqual, src = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');

/* ---------- A small club to test with ---------- */
const NAMES = ['Ann', 'Bob', 'Cat', 'Dan', 'Eve', 'Fox', 'Gus', 'Hal', 'Ivy', 'Jan', 'Kim', 'Leo'], ROLE = ['don', 'mafia', 'mafia', 'sheriff', ...Array(6).fill('citizen')];
const today = (add = 0) => { const d = new Date(Date.now() + add * 864e5); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); };
const people = (extra = []) => Object.fromEntries([...NAMES, ...extra].map((name, i) => ['p' + (i + 1), { name, created: 1 }]));
const RULES = { win: 2, lose: 1, best1: .2, best2: .5, best3: .8, kick: .5 };
// Seats p1..p10 with the roles above, unless "ids" says otherwise.
function game(date, w, { ids = NAMES.slice(0, 10).map((_, i) => 'p' + (i + 1)), adj = {}, season, at = 1, host = '', actions = [{ t: 'end', w }], v = 2 } = {}) {
  const seats = ids.map((p, i) => ({ p, name: NAMES[p.slice(1) - 1], role: ROLE[i] })), s = E.replay(seats, actions, v);
  return { date, host, seats, actions, adj, v, cfg: RULES, winner: s.winner, rows: E.score(s, adj, RULES), savedAt: at, ...(season ? { season } : {}) };
}
const club = (x = {}) => ({ players: people(), games: {}, visits: {}, live: {}, club: { hosts: { names: ['Belka', 'Argus'] } }, seasons: {}, ...x });
const played = (x = {}) => club({ games: { g1: game('2026-01-05', 'red', { at: 1, season: 's1', adj: { 5: { bonus: .4 }, 1: { pen: .3 } } }), g2: game('2026-01-05', 'black', { at: 2, season: 's1', adj: { 1: { bonus: .7 } } }), g3: game('2026-01-12', 'red', { at: 3, season: 's1', ids: ['p5', 'p2', 'p3', 'p4', 'p1', 'p6', 'p7', 'p8', 'p9', 'p11'], adj: { 4: { bonus: .5 } } }) }, seasons: { s1: { name: 'Season 1', start: '2026-01-05', end: null, openedAt: 1 } }, ...x });
const running = (actions = [], x = {}) => ({ current: { id: 'live1', date: today(), host: 'Belka', seats: ROLE.map((role, i) => ({ p: 'p' + (i + 1), name: NAMES[i], role })), actions, adj: {}, at: 1, v: 2, ...x } });

let B; const open = o => B.open(o);
test.before(async () => { B = await launch(); }, { timeout: 40000 });
test.after(async () => { await B?.close(); });
const T = (name, f) => test(name, { timeout: 90000 }, async () => { B.seed = null; await f(); });
const console_ = p => p.text('.console'), acts = async p => (await p.db()).live.current.actions;
const fill = async p => { for (let i = 0; i < 10; i++) await p.type('#seat-' + i, NAMES[i]); await p.eval(() => document.activeElement.blur()); };
const cast = async p => { for (const [i, r] of ['don', 'mafia', 'mafia', 'sheriff'].entries()) await p.click(`#role-${i}-${r}`); await p.click('#rest'); };
const roles = p => p.eval(() => [...document.querySelectorAll('.seats li')].map(l => (l.querySelector('[aria-pressed=true]')?.dataset.r || '-')[0]).join(''));

/* ---------- Texts ---------- */
test('texts: every key exists, both languages are filled in and use the same values', () => {
  const lost = [...src.matchAll(/\bt\('(\w+)'/g)].map(m => m[1]).filter(k => !I.keys.includes(k) && !/^(aw|md|mdt|mg)_$|^(lvl|stat)$/.test(k)); eq(lost, []);
  for (const [k,, g] of X.MEDALS) for (const w of ['md_' + k, 'mdt_' + k, 'mg_' + g]) assert(I.keys.includes(w), w);
  for (const k of ['mvp', 'citizen', 'sheriff', 'mafia', 'don', 'killed']) assert(I.keys.includes('aw_' + k));
  const raw = fs.readFileSync(path.join(__dirname, 'i18n.js'), 'utf8');
  const names = [...raw.slice(0, raw.indexOf('const N = ') > 0 ? raw.indexOf('const N = ') : undefined).matchAll(/(\w+): \['(?:[^'\\]|\\.)*', '/g)].map(m => m[1]); eq(names.filter((n, i) => names.indexOf(n) !== i), [], 'the same name twice');
  for (const m of raw.matchAll(/(\w+): \['((?:[^'\\]|\\.)*)', '((?:[^'\\]|\\.)*)'\]/g)) { assert(m[2] && m[3], m[1]); const v = s => [...new Set(s.match(/\{\w+\}/g))].sort().join(); assert.equal(v(m[2]), v(m[3]), 'values in ' + m[1]); }
});
test('guide: the same sections in both languages, and every button it names exists', () => {
  eq(GUIDE.en.map(x => x[0]), GUIDE.uk.map(x => x[0]));
  const marks = x => [...x.matchAll(/\[\[(\w+)\]\]|\{(\w+)\}/g)].map(m => m[1] || m[2]).sort();
  GUIDE.en.forEach((x, i) => { eq([...new Set(marks(x[2]))], [...new Set(marks(GUIDE.uk[i][2]))], 'section ' + x[0]); for (const k of x[2].matchAll(/\[\[(\w+)\]\]/g)) assert(I.keys.includes(k[1]), k[1]); });
});

test('the app and its guide never mention where it is hosted', () => { for (const f of ['i18n.js', 'guide.js']) assert(!/claude/i.test(fs.readFileSync(path.join(__dirname, f), 'utf8')), f); });
test('guide pictures: every file exists in both languages', () => { for (const [name, , , moving] of Object.values(GUIDE.PICS).flat()) for (const l of ['en', 'uk']) for (const x of moving ? ['', '-still'] : ['']) assert(fs.existsSync(path.join(__dirname, 'help', `${name}-${l}${x}.webp`)), name + l + x); });

/* ---------- Opening, pages, languages, sizes ---------- */
T('every page opens in both languages, on a computer and a phone, without sideways scrolling', async () => {
  const p = await open({ live: played({ visits: { '2026-01-12_p12': { date: '2026-01-12', p: 'p12' } } }) });
  for (const w of [1280, 768, 360]) for (const l of ['en', 'uk']) {
    await p.size(w); await p.click(`[data-act=lang][data-l=${l}]`); assert.equal(await p.eval(() => document.documentElement.lang), l);
    for (const h of ['game', 'rating', 'players', 'attendance', 'history', 'rules', 'help']) {
      await p.go(h); assert(await p.has('main h1'), h);
      const over = await p.eval(() => document.documentElement.scrollWidth - innerWidth); assert(over <= 0, `${h} ${l} ${w}: ${over}px too wide`);
    }
    await p.go('rating'); for (const k of ['main', 'roles', 'extra', 'awards']) { await p.click('#cols-' + k); assert(await p.eval(() => document.documentElement.scrollWidth <= innerWidth), k + w + l); }
    await p.go('players'); await p.click('.people [data-act=player]'); for (const k of ['play', 'people', 'medals', 'games', 'overview']) { await p.click('#prof-' + k); assert(await p.eval(() => document.documentElement.scrollWidth <= innerWidth), ['profile', k, w, l].join(' ')); } await p.click('#back');
  }
  await p.close();
});
T('an empty club opens on every page', async () => {
  for (const o of [{ data: {} }, { live: { players: {}, games: {}, visits: {}, live: {}, club: {}, seasons: {} } }]) { const p = await open(o); for (const h of ['game', 'rating', 'players', 'attendance', 'history', 'rules', 'help']) { await p.go(h); assert(await p.has('main h1'), h); } await p.close(); }
});
T('a viewer sees results but cannot change anything', async () => {
  const p = await open({ live: played({ live: running() }), viewer: true });
  assert(!(await p.all('#tabs a')).includes('Game')); await p.go('game'); assert.equal(await p.text('h1'), 'Rating');
  await p.go('rules'); assert(!await p.has('[data-form=cfg]')); assert(!await p.has('#b-load'));
  await p.go('attendance'); assert(!await p.has('#check')); await p.go('history'); await p.click('.match .game'); assert(!await p.has('[data-act=editGame]'));
  await p.go('players'); await p.click('.people [data-act=player]'); assert(!await p.has('[data-form=ban]')); await p.close();
});
T('the local copy loads data.js once, and later versions only add what is missing', async () => {
  const c = played(); B.seed = { app: 'coldborn-mafia', version: 1, savedAt: 'one', players: c.players, games: c.games, visits: {}, seasons: c.seasons, hosts: ['Belka'] };
  const p = await open({}); let d = await p.db();
  eq([Object.keys(d.players).length, Object.keys(d.games).length, d.club.hosts.names, await p.eval(() => location.hash = 'rating')], [12, 3, ['Belka'], 'rating']); await wait(60);
  assert.equal(await p.text('#period option:checked'), 'Season 1');
  await p.go('players'); await p.type('#find', 'Local'); await p.click('[data-form=addPlayer] button'); await p.load('players'); d = await p.db(); assert.equal(Object.keys(d.players).length, 13);
  B.seed = { ...B.seed, savedAt: 'two', players: { ...c.players, zz: { name: 'Zoe', created: 1 } }, hosts: ['Belka', 'Argus'] };
  await p.load('players'); d = await p.db(); eq([Object.keys(d.players).length, d.club.hosts.names], [14, ['Belka', 'Argus']]); await p.close();
});

/* ---------- Seating ---------- */
T('seating: a full role is grayed out on the other seats until it is cleared', async () => {
  const p = await open({ live: played() }), off = () => p.eval(() => [...document.querySelectorAll('.seg button:disabled')].map(b => b.id.slice(5)));
  eq(await off(), []); await p.click('#role-0-mafia'); eq(await off(), []); await p.click('#role-1-mafia');
  eq(await off(), [2, 3, 4, 5, 6, 7, 8, 9].map(i => i + '-mafia')); // no third mafia, the two chosen stay on
  await p.click('#role-2-don'); await p.click('#role-3-sheriff'); await p.click('#rest'); assert.equal(await roles(p), 'mmdscccccc'); assert.equal((await off()).length, 30); // a complete table: only the chosen ones can be tapped
  await p.click('#role-2-don'); await p.click('#role-0-mafia'); assert.equal(await roles(p), '-m-scccccc'); assert(!(await off()).some(x => /don|mafia/.test(x)));
  await p.click('#role-0-don'); await p.click('#role-2-mafia'); assert.equal(await roles(p), 'dmmscccccc'); // moved by clearing first
  for (let i = 0; i < 5; i++) { await p.click('#deal'); assert.equal([...await roles(p)].sort().join(''), 'ccccccdmms'); }
  await p.close();
});
T('seating: search, keyboard, new players, doubles and the host', async () => {
  const p = await open({ live: played() }); await p.type('#seat-0', 'a');
  eq((await p.all('#menu li')).slice(0, 1), ['Ann']); await p.key('ArrowDown'); await p.key('ArrowUp'); await p.key('Enter');
  assert.equal(await p.eval(() => document.getElementById('seat-0').value), 'Ann'); assert.equal(await p.eval(() => document.activeElement.id), 'seat-1');
  assert(!(await p.all('#menu li')).includes('Ann')); // already seated
  await p.key('Escape'); assert(!await p.has('#menu'));
  await p.type('#seat-1', 'bo'); await p.eval(() => document.querySelector('#menu li').click()); assert.equal(await p.eval(() => document.getElementById('seat-1').value), 'Bob');
  await fill(p); await p.type('#seat-9', 'Ann'); assert.match(await p.text('#ready'), /Seated twice: Ann/); assert(await p.off('#start'));
  await p.type('#seat-9', 'Newbie'); assert.match(await p.text('#menu'), /New player “Newbie”/); await cast(p); assert.match(await p.text('#ready'), /New to the club: Newbie/);
  await p.type('#g-host', 'Argus'); await p.type('#seat-9', 'Argus'); assert.match(await p.text('#ready'), /Argus is hosting/); assert(await p.off('#start')); await p.type('#seat-9', 'Newbie');
  await p.type('#g-host', '+'); await p.eval(() => { document.getElementById('ask-text').value = 'Cosmo'; }); await p.yes(); assert.equal(await p.eval(() => document.getElementById('g-host').value), 'Cosmo');
  await p.type('#g-host', '+'); await p.click('#ask-no'); assert.equal(await p.eval(() => document.getElementById('g-host').value), 'Cosmo');
  await p.type('#g-date', '2026-02-03'); await p.eval(() => document.activeElement.blur()); await p.click('#start');
  const d = await p.db(), l = d.live.current; eq([l.host, l.date, l.v, l.seats.length, d.club.hosts.names], ['Cosmo', '2026-02-03', 3, 10, ['Belka', 'Argus', 'Cosmo']]);
  assert(Object.values(d.players).some(x => x.name === 'Newbie')); await p.close();
});
T('seating: last game, shuffle, clear with a question, banned players', async () => {
  const c = played(); c.players.p11.ban = { type: 'games', games: 2, from: Date.now(), why: '' };
  const p = await open({ live: c }), names = () => p.eval(() => [...document.querySelectorAll('[data-in=seat]')].map(x => x.value));
  await p.click('#same'); const first = await names(); assert.equal(first[9], 'Kim'); assert.match(await p.text('#ready'), /Kim is banned/); assert(await p.off('#start'));
  await p.click('#shuffle'); eq([...await names()].sort(), [...first].sort());
  await p.click('#clear'); await p.click('#ask-no'); assert.equal((await names()).filter(Boolean).length, 10); await p.click('#clear'); await p.key('Escape'); assert(!await p.has('#ask'));
  await p.click('#clear'); await p.yes(); assert.equal((await names()).filter(Boolean).length, 0);
  await p.type('#seat-0', 'Kim'); assert.equal(await p.eval(() => document.querySelector('#menu li').getAttribute('aria-disabled')), 'true'); await p.close();
});
T('a half-filled table survives closing the page', async () => { const p = await open({ live: played() }); await p.type('#seat-3', 'Dan'); await p.click('#role-3-don'); await p.load('game'); eq([await p.eval(() => document.getElementById('seat-3').value), await roles(p)], ['Dan', '---d------']); await p.close(); });

/* ---------- The game ---------- */
for (const kind of ['live', 'data']) T(`a whole game from seating to history (${kind === 'live' ? 'live app' : 'local copy'})`, async () => {
  const p = await open({ [kind]: played() }); await fill(p); await cast(p); await p.type('#g-host', 'Belka'); await p.click('#start');
  assert.match(await console_(p), /Night 0.*The mafia meets.*1 Ann.*2 Bob.*3 Cat/); assert.equal(await p.text('#time'), '60'); assert(await p.eval(() => document.documentElement.classList.contains('nite'))); await p.next();
  assert.match(await console_(p), /Night 0.*Sheriff, wave to me.*4 Dan/); assert.match(await p.text('#time'), /^(10|9)$/); await p.next();
  assert.match(await console_(p), /Day 1.*1 Ann/); await p.click('#nom-5'); await p.next(); await p.click('#nom-6'); await p.next(9);
  assert.match(await console_(p), /2 candidates.*5 Eve.*by 1.*6 Fox.*by 2.*Start the vote/); await p.next();
  for (const n of [1, 2, 3, 4, 7, 8]) await p.click('#vote-' + n); assert.equal(await p.text('.big-n'), '6'); await p.next(); assert.equal(await p.text('.big-n'), '4'); await p.next();
  assert.match(await console_(p), /Voted out.*5.*Eve/); await p.next(); assert.match(await console_(p), /Last minute.*5 Eve/); await p.next();
  assert.match(await console_(p), /Night 1.*Mafia shoots/); assert(await p.eval(() => document.documentElement.classList.contains('nite')));
  await p.click('#shot-7'); assert.match(await console_(p), /7 Gus is hit/); await p.next(); await p.click('#check-4'); assert.match(await p.text('.flip'), /4: Yes/); assert.equal(await p.eval(() => document.querySelectorAll('[id^=check-]:not(:disabled)').length), 0); await p.click('#undo'); assert.match(await console_(p), /Sheriff\?/i); await p.click('#check-9'); assert.match(await p.text('.flip'), /9: No/); assert(await p.off('#check-4')); await p.next(); await p.click('#check-2'); assert.match(await p.text('.flip'), /2: Yes/); assert(await p.off('#check-3')); await p.next();
  assert.match(await console_(p), /Killed in the night.*7.*Gus/); await p.next(); await p.next(); // no best guess: Eve left earlier
  assert.match(await console_(p), /Day 2.*2 Bob/); await p.click('#nom-6'); await p.next(8); await p.next(); await p.next(); await p.next(); await p.next();
  assert.match(await console_(p), /Night 2/); await p.click('#shot-8'); await p.next(3); assert.match(await console_(p), /Night 2.*Killed in the night.*8.*Hal/); await p.next(); // 3 mafia against 3
  assert.match(await console_(p), /Last minute.*mafia wins/i); await p.next(); assert.match(await p.text('.verdict'), /Mafia wins/);
  await p.type('#bonus-1', '0.6'); assert.equal(await p.text('#total-1'), '2.6'); await p.type('#pen-4', '0.4'); await p.eval(() => document.activeElement.blur()); await wait(450); await p.click('#save');
  const d = await p.db(), g = Object.values(d.games).find(x => x.host === 'Belka'); assert(!d.live.current); eq([g.winner, g.season, g.v, g.rows[0].total, g.rows[3].total], ['black', 's1', 3, 2.6, .6]);
  assert.equal(await p.text('h1'), 'History'); await p.click('.match .game'); const det = await p.text('.match .detail'); assert.match(det, /5, put up by player 1/); assert.match(det, /Against 6: 9, 10|Against 6: 5, 6, 9, 10/); assert.match(det, /At 7: 1, 2, 3/); assert(!det.includes('←'));
  await p.go('rating'); assert.match(await p.text('.rating'), /Ann/); await p.close();
});
T('nominations: one each, final, only Undo takes them back', async () => {
  const p = await open({ live: played({ live: running() }) }), off = () => p.eval(() => [...document.querySelectorAll('[id^=nom-]')].filter(b => b.disabled).length);
  await p.click('#nom-3'); assert.equal(await off(), 10); assert.equal((await acts(p)).length, 1); await p.next(); assert(await p.off('#nom-3')); assert.equal(await off(), 1);
  await p.click('#nom-8'); assert.equal(await off(), 10); eq(await p.all('.onvote li'), ['3 Cat', '8 Hal']); await p.click('#undo'); eq(await p.all('.onvote li'), ['3 Cat']); assert.equal(await off(), 1);
  assert.match(await p.text('#s-3'), /On vote by 1/); await p.close();
});
T('a removal cancels the vote, also in a game started before that rule', async () => {
  const N = n => ({ t: 'nom', n }), X = { t: 'next' }, old = running([N(3), N(3), N(3), N(4), N(3), X, N(9), X, N(8)]); delete old.current.v; // the game this was reported from
  const p = await open({ live: played({ live: old }) }); await p.click('#kick-3'); assert.match(await p.text('#ask'), /Remove 3 Cat\? No vote on day 1/);
  await p.click('#ask-no'); assert.equal((await acts(p)).length, 9); await p.click('#kick-3'); await p.yes(); assert.match(await p.text('.gone'), /3 Cat Removed.*No vote on day 1/);
  assert(!await p.has('#nom-5')); await p.next(7); assert.match(await console_(p), /Night 1/); assert.equal((await p.db()).live.current.v, 2);
  await p.load('game'); assert.match(await console_(p), /Night 1/); await p.close();
});
T('removals: four fouls, two technical fouls, leaving, and how many days they cost', async () => {
  const p = await open({ live: played({ live: running() }) });
  for (let i = 0; i < 3; i++) await p.click('#foul-7'); assert.match(await p.text('#s-7'), /No speech/); await p.click('#foul-7'); assert.match(await p.text('#s-7'), /4 fouls/);
  await p.click('#tech-8'); assert(await p.has('#tech-8')); await p.click('#tech-8'); assert.match(await p.text('#s-8'), /2 technical fouls/); assert.match(await p.text('.gone'), /No vote on day 1\. No vote on day 2/);
  await p.click('#kick-9'); assert.match(await p.text('#ask'), /No further vote/); await p.click('#ask-other'); assert.match(await p.text('#s-9'), /Left the table/);
  await p.click('#undo'); assert(await p.has('#kick-9')); await p.next(8); await p.next(3); assert.match(await console_(p), /Nobody died/); await p.next(); assert.match(await console_(p), /Day 2.*No vote on day 2/);
  await p.click('#kick-5'); await p.yes(); assert.match(await p.text('.console'), /No vote on day 3/);
  await p.click('#kick-6'); assert.match(await p.text('#ask'), /game ends: mafia wins/); await p.yes(); assert.match(await p.text('.verdict'), /Mafia wins/);
  eq(await p.eval(() => [5, 6, 7, 8, 10].map(n => document.getElementById('pen-' + n).value)), ['0.5', '0.5', '0.5', '0.5', '']); await p.click('#save'); await wait(60);
  for (const [id, why] of [['p7', '4 fouls'], ['p8', '2 technical fouls'], ['p5', 'Removed']]) { await p.go('players'); await p.click(`[data-act=player][data-id=${id}]`); await p.click('#prof-games'); assert.match(await p.text('main'), new RegExp(why)); await p.click('#back'); }
  await p.go('rating'); await p.click('#cols-extra'); assert.match(await p.text('.rating thead'), /Technical fouls/); await p.close();
});
T('ties: debate, revote, and the question about removing them all', async () => {
  const p = await open({ live: played({ live: running() }) }), five = async () => { for (const n of [1, 2, 3, 4, 5]) await p.click('#vote-' + n); await p.next(2); };
  await p.click('#nom-5'); await p.next(); await p.click('#nom-6'); await p.next(9); await p.next(); await five(); assert.match(await console_(p), /tie/i); await p.next();
  assert.match(await console_(p), /Debate.*5 Eve/); assert.equal(await p.text('#time'), '30'); await p.next(2); await five(); await p.next(); assert.match(await console_(p), /Remove 5, 6\?/);
  for (const n of [1, 2, 3, 4, 5]) await p.click('#raise-' + n); assert.equal(await p.text('#next'), 'Everyone stays'); await p.click('#raise-6'); assert.equal(await p.text('#next'), 'They all leave'); await p.next();
  assert.match(await console_(p), /5 Eve.*6 Fox/); await p.close();
});
T('skipping the vote, hiding roles, and undo back through result screens', async () => {
  const p = await open({ live: played({ live: running() }) }), menu = () => p.click('#play-menu');
  assert(await p.has('#s-1 .mark')); await menu(); await p.click('#hide'); assert(!await p.has('#s-1 .mark')); assert(!await p.has('.seat.black')); await menu(); assert(!await p.has('#play-points')); await p.click('#hide'); await menu();
  await p.click('#skip'); assert.match(await console_(p), /Day ended without a vote/); await p.next(3); assert.match(await console_(p), /Nobody died/); await p.next(); assert.match(await console_(p), /Speech/);
  await p.click('#undo'); assert.match(await console_(p), /Nobody died/); for (let i = 0; i < 4; i++) await p.click('#undo'); assert.match(await console_(p), /Day 1.*1 Ann/); eq(await acts(p), []); assert(await p.off('#undo')); await p.close();
});
T('night: nobody shoots, one holds fire, nobody checks', async () => {
  const p = await open({ live: played({ live: running(Array(10).fill({ t: 'next' })) }) }); assert.match(await console_(p), /Nobody shoots: a miss/);
  await p.click('#shot1-5'); await p.click('#shot2-5'); assert.match(await console_(p), /Miss.*don’t shoot: 3/); await p.next();
  assert.match(await p.text('#next'), /^No check\. Sheriff wakes up/); await p.click('#check-4'); assert.match(await p.text('#next'), /^Sheriff wakes up/); await p.next(); assert.match(await p.text('#next'), /^No check\. Morning/); await p.next();
  assert.match(await console_(p), /Nobody died/); assert.match(await p.text('.under'), /don’t shoot: 3 4 ✓ – Miss/); await p.close();
});
T('opening night: undo, a reload and a sheriff who left; a game begun before it keeps its start', async () => {
  let p = await open({ live: played({ live: running([], { v: 3 }) }) }); await p.next(); await p.load('game'); assert.match(await console_(p), /wave to me/); await p.click('#undo'); assert.match(await console_(p), /mafia meets/);
  await p.click('#kick-4'); assert.match(await p.text('#ask'), /No vote on day 1/); await p.yes(); assert.match(await p.text('#next'), /Start day 1/); await p.next(); assert.match(await console_(p), /Day 1.*1 Ann/); assert.equal((await p.db()).live.current.v, 3); await p.close();
  p = await open({ live: played({ live: running([{ t: 'next' }]) }) }); assert.match(await console_(p), /Day 1.*2 Bob/); await p.next(); assert.match(await console_(p), /3 Cat/); assert.equal((await p.db()).live.current.v, 2); await p.close();
});
T('night: the mafia can shoot an empty chair and miss', async () => {
  const p = await open({ live: played({ live: running([{ t: 'kick', n: 5 }, ...Array(9).fill({ t: 'next' })]) }) }); assert.match(await console_(p), /Mafia shoots/);
  assert(await p.has('#shot-5.empty')); await p.click('#shot-5'); assert.match(await console_(p), /Empty chair 5: a miss/); assert(!await p.has('.blast')); await p.next(3); assert.match(await console_(p), /Nobody died/); await p.close();
});
T('night: guns on the target, split shots, best guess', async () => {
  const p = await open({ live: played({ live: running(Array(10).fill({ t: 'next' })) }) }), guns = n => p.eval(k => document.querySelectorAll(`#s-${k} .sight svg`).length, n);
  await p.click('#shot1-5'); await p.click('#shot2-5'); await p.click('#shot3-6'); eq([await guns(5), await guns(6)], [2, 1]); assert.match(await console_(p), /Miss/);
  await p.click('#shot-5'); eq([await guns(5), await guns(6)], [3, 0]); await p.click('#shot-5'); assert.equal(await guns(5), 0); await p.click('#shot-5'); await p.next();
  assert.equal(await guns(5), 0); await p.click('#check-1'); assert.match(await p.text('.flip'), /1: No/); await p.next(); await p.click('#check-4'); assert.match(await p.text('.flip'), /4: No/); await p.next(); assert.match(await console_(p), /Killed in the night.*Eve/); await p.next();
  assert.equal(await p.text('#time'), '20'); for (const n of [1, 2, 9]) await p.click('#best-' + n); assert(await p.off('#best-3')); assert(await p.off('#best-5')); await p.next(); assert.match(await console_(p), /Last minute/);
  await p.click('#play-menu'); await p.click('#endr'); await p.yes(); assert.match(await p.text('.score'), /0\.5 \(2\/3\)/); await p.close();
});
T('the whole table fits a laptop screen at every step of the game', async () => {
  const long = NAMES.map((n, i) => i % 3 ? n : n + ' the Very Long Nickname'), bad = [];
  for (const [w, h] of [[1366, 625], [1280, 585], [1093, 500], [1024, 640], [900, 600], [1536, 730], [1600, 820], [1920, 950]]) for (const lang of ['uk', 'en']) {
    const live = running([], { notes: { 5: { 0: { r: [2, 3, 4, 6], b: [9, 10], t: 'A long remark about the way this player spoke, looked and voted during the round' } } } }); live.current.seats.forEach((s, i) => { s.name = long[i]; }); const c = played({ live }); c.club.settings = { ...E.DEFAULTS, fx: false }; NAMES.forEach((n, i) => { c.players['p' + (i + 1)].name = long[i]; });
    const p = await open({ live: c, lang, width: w, height: h });
    const fit = async step => { for (const x of await p.eval(() => { const out = [], H = innerHeight, box = q => document.querySelector(q).getBoundingClientRect(), in_ = (a, b) => a.top >= b.top - 1 && a.bottom <= b.bottom + 1 && a.left >= b.left - 1 && a.right <= b.right + 1;
        if (scrollY || box('.table').bottom > H) out.push('table ends at ' + Math.round(box('.table').bottom) + ' of ' + H); const m = document.querySelector('.mid'); if (m.scrollHeight > m.clientHeight + 1) out.push('console middle ' + m.scrollHeight + ' in ' + m.clientHeight); if (!in_(box('#next'), box('.console'))) out.push('next is outside');
        if (document.documentElement.scrollWidth > innerWidth) out.push('sideways'); const hd = [...document.querySelectorAll('header a, header button, .switch button')].map(x => x.getBoundingClientRect()).filter(r => r.width); if (hd.some((r, i) => hd.some((q, j) => j > i && r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1))) out.push('header buttons overlap');
        for (const s of document.querySelectorAll('.seat')) { const kids = [...s.querySelectorAll('.top, .chipset, .fouls, .kick, .stamp')], b = s.getBoundingClientRect(), r = kids.map(k => k.getBoundingClientRect()); if (r.some((k, i) => k.bottom > b.bottom + (kids[i].matches('.stamp') ? 6 : 1) || k.right > b.right + 2)) out.push(s.id + ' overflows'); if (r.some((k, i) => r.some((q, j) => j > i && !kids[i].contains(kids[j]) && k.top < q.bottom - 1 && q.top < k.bottom - 1 && k.left < q.right - 1 && q.left < k.right - 1)) && !s.querySelector('.stamp')) out.push(s.id + ' overlaps'); }
        // Moving to the next step marks the console "fresh" for its animation: that must never change the layout. The chosen tab must be readable, day and night.
        const con = document.querySelector('.console'), had = con.classList.contains('fresh'), spots = () => [...con.querySelectorAll('*')].map(x => [x.offsetLeft, x.offsetTop, x.offsetWidth, x.offsetHeight].join()).join(' '); con.classList.remove('fresh'); const calm = spots(); con.classList.add('fresh'); if (spots() !== calm) out.push('the step animation moves the layout'); con.classList.toggle('fresh', had);
        const tab = getComputedStyle(document.querySelector('.switch [aria-pressed=true]')), light = c => c.match(/\d+/g).slice(0, 3).reduce((n, x) => n + +x, 0); if (Math.abs(light(tab.color) - light(tab.backgroundColor)) < 380) out.push('the chosen tab is unreadable');
        return out; })) bad.push(`${w}x${h} ${lang} ${step}: ${x}`); if (process.env.SHOTS) await p.shot(`${process.env.SHOTS}/${w}x${h}-${lang}-${step.replace(/\W+/g, '-')}.png`); };
    if (lang === 'uk') { live.current.v = 3; live.current.id = 'live2'; const q = await open({ live: { ...c, live }, lang, width: w, height: h }), old = p.eval; p.eval = q.eval; await fit('meet'); await q.next(); await fit('wave'); p.eval = old; await q.close(); }
    await fit('start'); await p.click('#note-5'); await fit('note'); await p.click('#note-no'); for (let i = 1; i <= 10; i++) { await p.click('#nom-' + (i % 10 + 1)); if (i === 9) { await p.click('#foul-3'); await fit('nominated'); } if (i < 10) await p.next(); }
    await p.next(); await fit('announce'); await p.next(); for (const n of [1, 2, 3, 4, 5]) await p.click('#vote-' + n); await fit('vote'); await p.next(); for (const n of [6, 7, 8, 9, 10]) await p.click('#vote-' + n); await p.next(9); await fit('tie'); await p.next(); await fit('debate'); await p.next(2);
    for (const n of [1, 2, 3, 4, 5]) await p.click('#vote-' + n); await p.next(2); await fit('tie again'); await p.next(); await p.click('#raise-1'); await fit('raise'); await p.next();
    await fit('night'); await p.click('#shot1-5'); await p.click('#shot2-5'); await p.click('#shot3-6'); await fit('split shots'); await p.click('#shot-5'); await fit('shots'); await p.next(); await p.click('#check-4'); await fit('don'); await p.next(); await p.click('#check-2'); await fit('sheriff'); await p.next(); await fit('killed'); await p.next(); await p.click('#best-2'); await fit('best guess'); await p.next(); await fit('last minute'); await p.next(); await fit('day 2');
    await p.click('#kick-6'); await p.click('#ask-yes'); await fit('removed'); await p.click('#kick-7'); await p.click('#ask-other'); await fit('two removed');
    for (const k of ['points', 'menu']) { await p.click('#play-' + k); assert.match(await p.text('h1'), k === 'points' ? /Points|Бали/ : /Game menu|Меню гри/); assert(await p.eval(() => document.documentElement.scrollWidth <= innerWidth), k); } await p.key('Enter'); assert(!await p.has('.console')); await p.click('#tabs a'); assert(await p.has('.console')); await p.close();
  }
  eq(bad, []);
});
T('timer: starts by itself, pauses, warns, ends, resets, and a removal does not restart it', async () => {
  const p = await open({ live: played({ live: running() }) }), t = async () => +await p.text('#time');
  assert.equal(await p.text('#run'), 'Start'); await p.next(); assert.equal(await p.text('#run'), 'Pause'); await p.pass(20000); await wait(260); assert(Math.abs(await t() - 40) <= 1);
  await p.click('#kick-9'); await p.yes(); assert(await t() <= 40); await p.click('#run'); const at = await t(); await p.pass(5000); await wait(260); assert.equal(await t(), at); assert.equal(await p.text('#run'), 'Resume');
  await p.click('#run'); await p.pass(at * 1000 - 8000); await wait(260); assert(await p.has('#time.blink')); await p.pass(9000); await wait(260); assert.equal(await t(), 0); assert.equal(await p.text('#run'), 'Again');
  await p.click('#reset'); assert.equal(await t(), 60); await p.close();
  const q = await open({ live: played({ live: running(), club: { settings: { ...E.DEFAULTS, auto: false } } }) }); await q.next(); assert.equal(await q.text('#run'), 'Start'); await q.close();
});
T('keyboard: Enter, Space and U; a double tap does not skip a step', async () => {
  const p = await open({ live: played({ live: running() }) }); await p.pass(400); await p.key('Enter'); assert.match(await console_(p), /2 Bob/); await p.key(' ', 'Space'); assert.equal(await p.text('#run'), 'Resume'); await p.key('u', 'KeyU'); assert.match(await console_(p), /1 Ann/);
  await p.pass(400); await p.eval(() => { document.getElementById('next').click(); document.getElementById('next').click(); }); assert.match(await console_(p), /2 Bob/); await p.close();
});
T('a game continues after the page is closed, and can be thrown away', async () => {
  const p = await open({ live: played({ live: running() }) }); await p.click('#nom-4'); await p.next(3); await wait(40); await p.load('game'); assert.match(await console_(p), /4 Dan.*4 Dan/); assert.equal(await p.text('#run'), 'Start');
  await p.click('#play-menu'); await p.click('#drop'); await p.click('#ask-no'); assert(await p.has('.gamemenu')); await p.click('#drop'); await p.yes(); assert.equal(await p.text('h1'), 'Seat the table'); assert(!(await p.db()).live.current); await p.load('game'); assert.equal(await p.text('h1'), 'Seat the table'); await p.close();
});
T('animations can be turned off', async () => { const p = await open({ live: played({ live: running(), club: { settings: { ...E.DEFAULTS, fx: false } } }) }); await p.next(10); assert.match(await console_(p), /Night 1/); assert(!await p.has('.curtain')); await p.close(); });

/* ---------- History and seasons ---------- */
T('history: edit points, host and season, delete a game', async () => {
  const p = await open({ live: played(), hash: 'history' }); await p.click('#eve-2026-01-05'); await p.click('#open-g1'); await p.click('#edit-g1');
  await p.type('#bonusg1-6', '0.9'); assert.equal(await p.text('#totalg1-6'), '2.9'); await p.type('#gh-g1', 'Argus'); await p.type('#gs-g1', ''); let g = (await p.db()).games.g1; eq([g.rows[5].total, g.adj[6].bonus, g.host, g.season, g.adj[5].bonus], [2.9, .9, 'Argus', undefined, .4]);
  await p.type('#gs-g1', 's1'); assert.equal((await p.db()).games.g1.season, 's1'); await p.type('#gh-g1', '+'); await p.eval(() => { document.getElementById('ask-text').value = 'Nova'; }); await p.yes(); assert.equal((await p.db()).games.g1.host, 'Nova');
  await p.click('#edit-g1'); assert(!await p.has('#del-g1')); await p.click('#edit-g1'); await p.click('#del-g1'); await p.click('#ask-no'); assert((await p.db()).games.g1); await p.click('#del-g1'); await p.yes(); eq(Object.keys((await p.db()).games).sort(), ['g2', 'g3']); await p.close();
});
T('seasons: end, summary, open the next with past games, rename, reopen, delete', async () => {
  const c = played(); c.games.g4 = game('2026-02-01', 'red', { at: 4 }); const p = await open({ live: c, hash: 'history' }); await p.click('#hist-seasons'); assert.match(await p.text('#season-s1'), /Season 1 Open|Season 1/);
  await p.click('#s-end'); await p.yes(); assert.equal((await p.db()).seasons.s1.end, today()); assert(await p.has('.podium')); assert.match(await p.text('.award.mvp'), /Ann/);
  await p.type('#season-name', 'season 1'); await p.click('[data-form=season] .go'); assert.equal(Object.keys((await p.db()).seasons).length, 1); // the same name twice
  await p.type('#season-name', 'Spring'); await p.type('#season-past', true); await p.click('[data-form=season] .go'); await wait(80); let d = await p.db(), id = Object.keys(d.seasons).find(k => k !== 's1'); eq([d.seasons[id].name, d.seasons[id].start, d.games.g4.season, d.games.g1.season], ['Spring', '2026-02-01', id, 's1']);
  await p.go('rating'); assert.equal(await p.text('#period option:checked'), 'Spring'); await p.go('history'); assert(!await p.has('[data-form=season]'));
  await p.click('#season-s1'); await p.eval(() => { document.querySelector('[data-keep=season]').open = true; }); assert(!await p.has('#s-re')); await p.type('#s-name', 'Winter'); await p.click('[data-form=seasonRename] button'); assert.equal((await p.db()).seasons.s1.name, 'Winter');
  await p.click('#s-rating'); await wait(40); assert.equal(await p.text('#period option:checked'), 'Winter'); await p.go('history'); await p.click('#season-' + id); await p.eval(() => { document.querySelector('[data-keep=season]').open = true; });
  await p.click('#s-del'); await p.yes(); await wait(120); d = await p.db(); eq([d.seasons[id], d.games.g4.season, Object.keys(d.games).length], [undefined, undefined, 4]);
  if (!await p.has('#s-name')) await p.click('#season-s1'); await p.eval(() => { document.querySelector('[data-keep=season]').open = true; }); await p.click('#s-re'); assert.equal((await p.db()).seasons.s1.end, null); await p.close();
});
T('pictures to share: an evening and a season, saved as PNG', async () => {
  for (const lang of ['en', 'uk']) { const p = await open({ live: played(), hash: 'history', lang }); if (!await p.has('#share-2026-01-12')) await p.click('#eve-2026-01-12'); await p.click('#share-2026-01-12'); await p.until(() => !!document.querySelector('dialog.share')); assert.match(await p.eval(() => document.querySelector('.share img').alt), /Dan/); await p.click('#pic-save'); await p.until(() => T.files.length === 1); await p.click('#pic-close'); await p.until(() => !document.querySelector('dialog.share'));
    await p.click('#hist-seasons'); if (!await p.has('#s-share')) await p.click('#season-s1'); await p.click('#s-share'); await p.until(() => !!document.querySelector('dialog.share')); await p.click('#pic-save'); await p.until(() => T.files.length === 2); eq(await p.eval(() => T.files.map(f => [f.name, f.type, f.w, f.h, f.size > 20000])), [['2026-01-12.png', 'image/png', 1080, 1350, true], ['Season-1.png', 'image/png', 1080, 1350, true]]); await p.key('Escape'); await p.close(); }
});
T('opened straight from the folder: pictures to share and the backup still work', async () => {
  const p = await open({ data: played(), folder: true, hash: 'history' }); assert.match(await p.eval(() => location.protocol), /file/); if (!await p.has('#share-2026-01-12')) await p.click('#eve-2026-01-12');
  await p.click('#share-2026-01-12'); await p.until(() => !!document.querySelector('dialog.share') || !document.getElementById('toast').hidden); assert.equal(await p.toast(), ''); await p.click('#pic-save'); await p.until(() => T.files.length === 1); await p.click('#pic-close');
  await p.go('rules'); await p.click('#b-save'); eq((await p.until(() => T.files.length === 2 && T.files.map(f => f.name.split('.').pop()))), ['png', 'json']); await p.close();
});
T('a season cannot end during a game, and seating points to seasons when none is open', async () => {
  const p = await open({ live: played({ live: running() }), hash: 'history' }); await p.click('#hist-seasons'); assert(await p.off('#s-end')); await p.close();
  const c = played(); c.seasons.s1.end = '2026-01-20'; const q = await open({ live: c }); await q.click('[data-act=goSeasons]'); await wait(40); assert(await q.has('#season-name')); await q.close();
});

/* ---------- Rating ---------- */
T('rating: averages, the line, sorting, roles, awards, periods and copying', async () => {
  const p = await open({ live: played({ club: { settings: { ...E.DEFAULTS, share: 40 } } }), hash: 'rating' }), names = () => p.eval(() => [...document.querySelectorAll('.rating tbody tr:not(.cut) .name .link')].map(x => x.textContent)), below = () => p.eval(() => [...document.querySelectorAll('.rating tr.below .name .link')].map(x => x.textContent));
  const c = played(), avg = id => { const r = Object.values(c.games).flatMap(g => g.rows).filter(x => x.p === id); return r.reduce((a, x) => a + x.total, 0) / r.length; };
  const shown = await p.eval(() => [...document.querySelectorAll('.rating tbody tr:not(.cut)')].map(r => [r.querySelector('.name .link').dataset.id, r.querySelector('.avg').textContent])); assert.equal(shown.length, 11); for (const [id, a] of shown) assert.equal(a, avg(id).toFixed(2), id);
  eq((await below()).sort(), ['Jan', 'Kim'].filter(n => n === 'Kim' || true).filter(n => ({ Jan: 2, Kim: 1 })[n] / 3 <= .4)); 
  await p.click('#sort-name'); const a = await names(); eq(a.slice(0, 10), [...a.slice(0, 10)].sort()); await p.click('#sort-name'); eq((await names()).slice(0, 10), [...a.slice(0, 10)].reverse()); await p.click('#sort-w'); assert.match(await p.text('[aria-sort]'), /Wins/);
  await p.click('#cols-roles'); await p.click('#sort-sheriffA'); assert.equal((await names())[0], 'Dan'); await p.click('#cols-awards'); assert.match(await p.text('.award.mvp'), /Dan|Ann|Eve/);
  await p.type('#period', 'dates'); await p.type('#p-from', '2026-01-10'); await p.type('#p-to', '2026-01-31'); assert.match(await p.text('.hall'), /1 game, 1 evening/); await p.type('#period', 'all'); assert.match(await p.text('.hall'), /3 games, 2 evenings/);
  await p.click('#cols-main'); await p.click('#copy'); const t = await p.eval(() => T.copied); assert.equal(t.split('\n').length, 12); assert.match(t, /\tAnn\t/); await p.load('rating'); assert.equal(await p.eval(() => document.getElementById('period').value), 'all'); await p.close();
});

/* ---------- Players ---------- */
T('players: add, search, sort, rename, ban, unban, delete', async () => {
  const p = await open({ live: played(), hash: 'players' }), shown = () => p.eval(() => [...document.querySelectorAll('tr[data-name]')].filter(r => r.style.display !== 'none').map(r => r.querySelector('b').textContent));
  await p.type('#find', 'an'); eq(await shown(), ['Ann', 'Dan', 'Jan']); await p.type('#find', 'ann'); await p.click('[data-form=addPlayer] button'); assert.match(await p.toast(), /already in the club/);
  await p.type('#find', 'Zed'); await p.click('[data-form=addPlayer] button'); assert.equal(Object.keys((await p.db()).players).length, 13); eq((await shown()).at(-1), 'Zed'); await p.click('#psort-name'); assert.equal((await shown())[0], 'Zed'); await p.click('#psort-w'); await p.click('#psort-g'); await p.click('#psort-came'); assert.match(await p.text('[aria-sort]'), /↓/);
  await p.eval(() => [...document.querySelectorAll('.people .link')].find(b => b.textContent === 'Zed').click()); await wait(40); assert.equal(await p.text('.hero h1'), 'Zed'); const un = () => p.eval(() => { for (const x of document.querySelectorAll('.folds details')) x.open = true; }); await un();
  await p.type('#rename', 'Ann'); await p.click('[data-form=rename] button'); assert.match(await p.toast(), /already/); await p.type('#rename', 'Zoe'); await p.click('[data-form=rename] button'); assert.equal(await p.text('.hero h1'), 'Zoe'); await un();
  await p.type('#ban-games', '0'); await p.click('[data-form=ban] .go'); assert(!Object.values((await p.db()).players).some(x => x.ban)); await p.type('#ban-games', '2'); await p.type('#ban-why', 'late'); await p.click('[data-form=ban] .go'); assert.match(await p.text('main'), /late/); await un(); await p.click('#unban'); await un();
  await p.type('#ban-type', 'date'); await p.click('[data-form=ban] .go'); assert.match(await p.toast(), /Pick a date/); await p.type('#ban-until', today(3)); await p.click('[data-form=ban] .go'); const z = Object.values((await p.db()).players).find(x => x.name === 'Zoe'); eq([z.ban.type, z.ban.until], ['date', today(3)]); await un();
  await p.click('#del-p'); await p.yes(); assert.equal(Object.keys((await p.db()).players).length, 12); await p.click('[data-act=player][data-id=p1]'); await un(); assert(!await p.has('#del-p')); assert.match(await p.text('main'), /Achievements/); await p.close();
});
T('renaming a player who hosts keeps the hosts list right, and strange names are shown as text', async () => {
  const c = played(); c.club.hosts.names.push('Leo'); const p = await open({ live: c, hash: 'players' }), bad = '<img src=x onerror=boom()>'; await p.click('[data-act=player][data-id=p12]'); await p.eval(() => { for (const x of document.querySelectorAll('.folds details')) x.open = true; }); await p.type('#rename', bad); await p.click('[data-form=rename] button');
  assert((await p.db()).club.hosts.names.includes(bad)); for (const h of ['players', 'rating', 'attendance', 'history', 'rules', 'game']) { await p.go(h); assert(!await p.has('main img[src=x]'), h); } await p.close();
});
T('attendance: check in, games mark themselves, sorting and dates', async () => {
  const p = await open({ live: played(), hash: 'attendance' }); await p.click('#check'); await p.click('#in-p12'); assert((await p.db()).visits[today() + '_p12']); assert.match(await p.text('.checkin'), /1 player/); await p.click('#in-p12'); assert(!(await p.db()).visits[today() + '_p12']); await p.click('#in-p12');
  await p.type('#check-date', today(2)); assert.match(await p.toast(), /today or an earlier/); await p.type('#check-date', '2026-01-12'); assert(await p.off('#in-p1')); await p.click('#check-done'); assert(!await p.has('.checkin'));
  await p.click('#psort-name'); await p.click('#psort-came'); assert.match(await p.text('.grid'), /Leo/); await p.click('#day-2026-01-05'); assert(await p.has('.checkin')); await p.click('#sub-players'); await wait(40); assert.equal(await p.eval(() => location.hash), '#players'); await p.click('#sub-attendance'); await p.go('game'); await p.eval(() => document.getElementById('seat-0').focus()); assert.match((await p.all('#menu li'))[0], /Leo.*here today/); await p.close();
});

/* ---------- Settings, hosts, files, guide ---------- */
T('settings and hosts are saved apart from each other', async () => {
  const p = await open({ live: played(), hash: 'rules' }); await p.type('#cfg-club', 'Test Club'); await p.type('#cfg-win', '3'); await p.type('#cfg-auto', false); await p.click('[data-form=cfg] .go'); assert.equal(await p.text('#club'), 'Test Club'); let c = (await p.db()).club; eq([c.settings.win, c.settings.auto, c.hosts.names], [3, false, ['Belka', 'Argus']]);
  await p.type('#host-new', 'argus'); await p.click('[data-form=addHost] button'); assert.match(await p.toast(), /already a host/); await p.type('#host-new', 'Nova'); await p.click('[data-form=addHost] button'); await p.click('#host-0'); eq((await p.db()).club.hosts.names, ['Argus', 'Nova']); await p.close();
});
T('a backup brings everything back, adds only what is missing, and refuses other files', async () => {
  const c = played({ visits: { '2026-01-12_p12': { date: '2026-01-12', p: 'p12' } } }), p = await open({ live: c, hash: 'rules' }); await p.click('#b-save'); await p.click('#c-rating'); await p.click('#c-games'); const f = await p.until(() => T.files.length === 3 && T.files); await p.close();
  assert.match(f[1].text, /^\ufeff#,Player/); assert.equal(f[2].text.trim().split('\r\n').length, 31); const raw = f[0].text;
  const q = await open({ data: { players: { x1: { name: 'ann', created: 1 }, x2: { name: 'Only here', created: 1 } }, games: {}, visits: {}, live: {}, club: {}, seasons: {} }, hash: 'rules' });
  await q.click('#b-load').catch(e => { throw e; }); await q.file('#b-file', 'x.json', '{"app":"other"}'); assert.match(await q.toast(), /isn’t a backup/); await q.file('#b-file', 'x.json', 'nonsense'); assert.match(await q.toast(), /isn’t a backup/);
  await q.file('#b-file', 'club.json', raw); assert.match(await q.text('main'), /12 players, 3 games/); await q.click('#b-no'); assert(!await q.has('#b-add')); await q.file('#b-file', 'club.json', raw); await q.click('#b-add'); let d = await q.db();
  eq([Object.keys(d.players).length, Object.keys(d.games).length, d.games.g1.seats[0].p, d.games.g1.season, d.club.hosts.names, Object.keys(d.visits).length], [13, 3, 'x1', 's1', ['Belka', 'Argus'], 1]);
  await q.file('#b-file', 'club.json', raw); await q.click('#b-rep'); await q.click('#ask-no'); await q.click('#b-rep'); await q.yes(); d = await q.db(); eq([d.players, d.games.g1.rows, d.seasons], [c.players, c.games.g1.rows, c.seasons]); await q.close();
});
T('a damaged record in a backup is left out and counted', async () => {
  const c = played(); c.games.bad = { date: 'never', seats: [] }; const p = await open({ data: club({ players: {} }), hash: 'rules' }); await p.file('#b-file', 'x.json', JSON.stringify({ app: 'coldborn-mafia', players: c.players, games: c.games, seasons: c.seasons, visits: {} })); assert.match(await p.text('main'), /Damaged records left out: 1/); await p.click('#b-add'); eq(Object.keys((await p.db()).games).sort(), ['g1', 'g2', 'g3']); await p.close();
});
T('older saved games with four fouls keep their votes', async () => {
  const X = { t: 'next' }, old = game('2026-01-02', 'red', { v: 1, actions: [...Array(4).fill({ t: 'foul', n: 9 }), { t: 'nom', n: 5 }, X, { t: 'nom', n: 6 }, ...Array(8).fill(X), X, X, { t: 'end', w: 'red' }] }); delete old.v; const c = played(); c.games.old = old;
  const p = await open({ live: c, hash: 'history' }); await p.click('#eve-2026-01-02'); await p.click('#open-old'); assert.match(await p.text('.match .detail'), /Against 6: 1, 2, 3/); await p.close();
});
T('the ? button opens the guide where it is needed, and its links work', async () => {
  const p = await open({ live: played({ live: running(Array(10).fill({ t: 'next' })) }) }), at = () => p.eval(() => document.activeElement.closest('section')?.id); await p.click('#help'); await wait(60); assert.equal(await at(), 'guide-night');
  for (const [id] of GUIDE.en) { await p.click('#to-' + id); assert.equal(await at(), 'guide-' + id); } assert(!/\[\[|\{\w/.test(await p.text('.guide')));
  for (const [h, s] of [['rules', 'settings'], ['rating', 'rating'], ['attendance', 'attendance'], ['players', 'players'], ['history', 'history']]) { await p.go(h); await p.click('#help'); await wait(60); assert.equal(await at(), 'guide-' + s); }
  await p.click('.guide figure button'); assert(await p.eval(async () => { const i = document.querySelector('dialog.zoom img'); await i.decode(); return i.naturalWidth > 500; })); await p.key('Escape'); await wait(40); assert(!await p.has('dialog.zoom'));
  eq(await p.eval(async () => { const bad = []; for (const i of document.querySelectorAll('.guide img')) { i.loading = 'eager'; await i.decode().catch(() => bad.push(i.src)); if (i.naturalWidth !== i.width && Math.abs(i.naturalWidth / i.naturalHeight - i.getAttribute('width') / i.getAttribute('height')) > .01) bad.push('shape ' + i.src); } return bad; }), []);
  await p.go('game'); assert.match(await console_(p), /Night 1/); await p.close();
});

/* ---------- Statistics ---------- */
const rich = () => ({ ...sampleClub(NAMES), visits: {}, live: {}, club: {}, seasons: {} });
T('speech times: the timer measures them without pauses, and they are saved with the game', async () => {
  const p = await open({ live: club({ live: running() }), hash: 'game' });
  if (/start/i.test(await p.text('#run'))) await p.click('#run'); await p.pass(20000); await p.click('#run'); await p.pass(30000); await p.click('#run'); await p.pass(5000); await p.next();
  const a = (await acts(p))[0]; assert.equal(a.t, 'next'); assert(a.s >= 24 && a.s <= 28, 'measured ' + a.s); assert((await p.db()).live.current.actions.length === 1);
  await p.pass(90000); await p.next(); const b = (await acts(p))[1]; assert(b.s >= 59 && b.s <= 61, 'stops at the end of the minute: ' + b.s); await p.close();
});
T('player page: every part shows the same numbers as the calculation', async () => {
  const c = rich(), list = Object.entries(c.games).map(([id, g]) => ({ ...g, id })).sort((a, b) => b.savedAt - a.savedAt), x = X.table(list).by.p3, way = X.player('p3', list), p = await open({ live: c, hash: 'players' });
  await p.click('[data-act=player][data-id=p3]'); const facts = () => p.eval(() => [...document.querySelectorAll('.facts > div')].map(d => d.innerText.replace(/\s+/g, ' ')));
  await p.click('#prof-overview'); eq(await p.eval(() => [...document.querySelectorAll('.seatcols .col > i')].map(i => [parseFloat(i.style.height), parseFloat(i.firstChild.style.height)].map(Math.round))), way.seats.map(s => [s.g / Math.max(...way.seats.map(x => x.g)) * 100, s.g ? s.w / s.g * 100 : 0].map(Math.round))); assert.match(await p.text('.tiles'), new RegExp('Best seat')); assert.equal(await p.text('.tiles .no'), String(way.best.n));
  eq(await p.eval(() => [document.querySelectorAll('.games .blk').length, document.querySelectorAll('.games .col .ico').length]), [way.progress.filter(g => E.isBlack(g.role)).length, way.progress.filter(g => ['don', 'sheriff'].includes(g.role)).length]); await p.click('#prof-play'); const f = (await facts()).join('|'); assert.match(f, new RegExp(Math.round(x.sSec / x.sN) + ' s Average speech')); assert.match(f, new RegExp(Math.round(x.noms / x.turns * 100) + '% Puts someone up ' + x.noms + ' of ' + x.turns)); assert.match(f, new RegExp(Math.round(x.voted / x.g * 100) + '% Voted out ' + x.voted + ' of ' + x.g));
  await p.eval(() => { const b = document.querySelector('.cols .col'); b.dispatchEvent(new PointerEvent('pointerover', { bubbles: true })); }); assert.match(await p.text('#tip'), /s on average/);
  await p.click('#prof-people'); eq(await p.eval(() => document.querySelectorAll('.mates tbody tr').length), way.people.length); await p.click('#fsort-fw'); const col = await p.eval(() => [...document.querySelectorAll('.mates tbody td:last-child')].map(d => parseInt(d.textContent))); const real = col.filter(n => !isNaN(n)); eq(real, [...real].sort((a, b) => b - a));
  await p.click('#prof-medals'); eq(await p.eval(() => document.querySelectorAll('.medals > div').length), X.MEDALS.length); assert(await p.has('.medals .got.l1')); await p.click('#prof-games'); assert.match(await p.text('.stack thead'), /Speech/); await p.close();
});
T('player page: only imported games, so it says what is missing and nothing breaks', async () => {
  const p = await open({ live: played(), hash: 'players' }); await p.click('[data-act=player][data-id=p1]'); await p.click('#prof-play'); assert.match(await p.text('main'), /first game run in this app/); for (const k of ['people', 'medals', 'games', 'overview']) await p.click('#prof-' + k);
  await p.click('#back'); await p.click('[data-act=player][data-id=p12]'); for (const k of ['play', 'people', 'medals', 'games', 'overview']) await p.click('#prof-' + k); await p.close();
});
T('statistics of the whole club: a row for each player who played, sortable by every column', async () => {
  const p = await open({ live: rich(), hash: 'players' }); await p.click('#sub-numbers'); eq(await p.eval(() => document.querySelectorAll('.nums tbody tr').length), 12);
  for (const [i, k] of ['sp', 'put', 'hit', 'out', 'kill', 'life', 'seat', 'md'].entries()) { await p.click('#psort-' + k); const v = await p.eval(n => [...document.querySelectorAll('.nums tbody tr')].map(r => parseInt(r.cells[n].textContent)), i + 1); const real = v.filter(n => !isNaN(n)); eq(real, [...real].sort((a, b) => b - a), k); }
  await p.click('#sub-players'); assert(await p.has('#psort-came')); await p.close();
});
T('history: every evening is its own card with only its own games, in the order played', async () => {
  const c = rich(), dates = [...new Set(Object.values(c.games).map(g => g.date))].sort().reverse(), p = await open({ live: c, hash: 'history' });
  eq(await p.eval(() => [...document.querySelectorAll('.evening .eve')].map(x => x.dataset.d)), dates); eq(await p.eval(() => [...document.querySelectorAll('.evening.open')].length), 1); await wait(950); // the page's entrance is over
  for (const d of [dates[1], dates.at(-1)]) {
    const y = await p.eval(k => { const b = document.getElementById('eve-' + k); b.scrollIntoView({ block: 'center' }); return b.getBoundingClientRect().top; }, d); await p.click('#eve-' + d);
    assert(Math.abs(await p.eval(k => document.getElementById('eve-' + k).getBoundingClientRect().top, d) - y) < 3 || await p.eval(k => scrollY === 0 && document.getElementById('eve-' + k).getBoundingClientRect().top >= 0, d), 'the tapped evening moved');
    const own = Object.entries(c.games).filter(x => x[1].date === d).sort((a, b) => a[1].savedAt - b[1].savedAt).map(x => 'open-' + x[0]); eq(await p.eval(() => [...document.querySelectorAll('.evening.open .match .game')].map(x => x.id)), own); eq(await p.eval(() => document.querySelectorAll('.evening:not(.open) .match').length), 0);
    assert((await p.text('.match .game')).startsWith('Game 1')); assert(await p.eval(() => document.querySelectorAll('.stars>div').length) <= 3); const who = await p.all('.stars .who3'); eq(new Set(who).size, who.length);
  }
  for (const w of [360, 1280]) { await p.size(w); await p.click('.match .game'); assert(await p.eval(() => document.documentElement.scrollWidth <= innerWidth), 'too wide ' + w); }
  await p.eval(() => scrollTo(0, document.querySelector('.evening.open').getBoundingClientRect().top + scrollY + 500)); assert.equal(await p.eval(() => Math.round(document.querySelector('.evening.open .eve').getBoundingClientRect().top)), 0); await p.close();
});
T('evening: new achievements are listed with their level', async () => {
  const c = rich(), first = Object.values(c.games).map(g => g.date).sort()[0], p = await open({ live: c, hash: 'history' }); if (!await p.has('#share-' + first)) await p.click('#eve-' + first);
  await p.eval(d => { document.querySelector(`[data-keep=fresh-${d}]`).open = true; }, first); assert.match(await p.text('.newmedals'), /Bronze/); await p.click('.newmedals [data-act=player]'); assert(await p.has('#prof-medals')); await p.close();
});
T('example club: opens with everything filled in and never touches the real club', async () => {
  const ex = require('./make-example.js'), file = fs.readFileSync(path.join(__dirname, 'example/example-club.json'), 'utf8'); eq(JSON.parse(file), ex.makeExample(), 'run make-example.js again'); assert(Object.values(JSON.parse(file).games).every(g => Object.keys(g.notes).length > 1)); assert.equal(fs.readFileSync(path.join(__dirname, 'example.html'), 'utf8'), ex.page(), 'run make-example.js again');
  const p = await open({ data: played(), folder: true, page: 'example.html', hash: 'players' }); eq(await p.eval(() => document.querySelectorAll('.people tbody tr').length), 16); assert.match(await p.text('#status'), /Example/);
  await p.click('[data-act=player][data-id=p3]'); await p.click('#prof-play'); assert.match(await p.text('main'), /Average speech/); await p.go('history'); await p.click('#hist-seasons'); assert.match(await p.text('main'), /Сезон 1/);
  eq(await p.eval(() => Object.keys(JSON.parse(localStorage.getItem('mafia-data')).games).sort()), ['g1', 'g2', 'g3']); await p.close();
  const q = await open({ data: { players: {} }, hash: 'rules' }); await q.file('#b-file', 'example-club.json', file); assert.match(await q.text('main'), /16 players, 48 games/); await q.click('#b-add'); eq(Object.keys((await q.db()).games).length, 48); await q.close();
});
T('backup: speech times and game length survive saving and loading', async () => {
  const c = rich(), p = await open({ data: { ...c, visits: {}, live: {}, club: {}, seasons: {} }, hash: 'rules' }); await p.click('#b-save'); await p.until(() => T.files.length === 1); const text = await p.eval(() => T.files[0].text); await p.close();
  const q = await open({ data: { players: {} }, hash: 'rules' }); await q.file('#b-file', 'x.json', text); await q.click('#b-add');
  const d = await q.db(); eq(d.games.g0.actions, c.games.g0.actions); eq(d.games.g0.mins, c.games.g0.mins); await q.close();
});
T('notes: typed during the game, put away, together with the points, saved and backed up', async () => {
  const p = await open({ data: played({ live: running([], { v: 3 }) }) }), note = async () => (await p.db()).live.current.notes, line = t => ({ r: [], b: [], t });
  await p.click('#note-4'); assert.equal(await p.eval(() => document.activeElement.id), 'note-text'); await p.type('#note-text', 'Nervous'); await p.click('#note-add'); eq(await note(), { 4: { 0: line('Nervous') } }); assert.match(await p.toast(), /Note added: 4 Dan/); assert(!await p.has('.notebox')); assert(!(await p.text('.table')).includes('Nervous')); await p.next(2);
  await p.click('#note-4'); assert.equal(await p.eval(() => document.getElementById('note-text').value), ''); await p.type('#note-text', 'Trusts 2, 3'); await p.key('Enter'); assert(!await p.has('.notebox')); assert.match(await console_(p), /Day 1.*1 Ann/); // Enter in a note is not the next step
  await p.click('#note-4'); await p.type('#note-text', 'Says 10 is <b>mafia</b>'); await p.next(); assert.match(await console_(p), /2 Bob/); assert(!await p.has('.notebox')); eq((await note())[4], { 0: line('Nervous'), 1: line('Trusts 2, 3\nSays 10 is <b>mafia</b>') }); // going on keeps what was typed
  await p.eval(() => document.activeElement.blur()); await p.key('n', 'KeyN'); assert.match(await p.text('.notebox'), /2 Bob/); assert.equal(await p.eval(() => document.getElementById('note-text').value), ''); await p.type('#note-text', 'no'); await p.click('#note-no'); assert(!(await note())[2]);
  await p.click('#note-3'); await p.type('#note-text', 'three'); await p.click('#note-5'); assert.match(await p.text('.notebox'), /5 Eve/); eq((await note())[3], { 1: line('three') }); await p.click('#note-5'); assert(await p.has('#note-4.on')); assert(!await p.has('#note-5.on'));
  const n = (await acts(p)).length; await p.click('#undo'); assert.equal((await acts(p)).length, n - 1); assert.equal((await note())[4][1].t.split('\n').length, 2);
  await p.click('#note-6'); await p.type('#note-text', 'half typed'); await p.load('game'); assert.equal((await note())[6][1].t, 'half typed');
  await p.click('#play-menu'); await p.click('#endr'); await p.yes(); assert.match(await p.text('.notes'), /Day 1/); assert.equal(await p.eval(() => document.getElementById('noted-4-0').value), 'Nervous'); await p.type('#noted-4-0', 'Calm'); await p.type('#noted-6-1', ''); await p.eval(() => document.activeElement.blur()); await wait(450); assert(!await p.has('#noted-6-1')); assert(!await p.has('main .round b b'));
  await p.click('#save'); const g = (await p.db()).games.live1; eq(g.notes, { 3: { 1: line('three') }, 4: { 0: line('Calm'), 1: line('Trusts 2, 3\nSays 10 is <b>mafia</b>') } });
  await p.click('#open-live1'); assert.match((await p.all('.match .notes')).join(), /three.*Night 0 Calm Day 1 Trusts 2, 3 Says 10 is <b>mafia<\/b>/); for (const w of [360, 1280]) { await p.size(w); assert(await p.eval(() => document.documentElement.scrollWidth <= innerWidth), 'wide ' + w); }
  await p.go('rules'); await p.click('#b-save'); await p.until(() => T.files.length === 1); const text = await p.eval(() => T.files[0].text); await p.close();
  const q = await open({ data: { players: {} }, hash: 'rules' }); await q.file('#b-file', 'x.json', text); await q.click('#b-add'); eq((await q.db()).games.live1.notes, g.notes); await q.close();
});
/* ---------- Nothing left out ---------- */
test('every action, form and field in the app was used by these tests', () => {
  const part = (a, b) => src.slice(src.indexOf(a), src.indexOf(b, src.indexOf(a))), names = s => [...s.matchAll(/^  (\w+)\(/gm)].map(m => m[1]), all = [];
  for (const k of names(part('const ACT = {', '\n};'))) if (k !== 'do') all.push('act:' + k);
  for (const k of ['next', 'nom', 'vote', 'raise', 'shot', 'check', 'best', 'foul', 'tech', 'skip', 'end']) all.push('act:do:' + k);
  for (const k of names(part('const FORM = {', '\n};'))) all.push('form:' + k);
  for (const m of src.matchAll(/data-in="(\w+)"/g)) all.push('in:' + m[1]);
  eq([...new Set(all)].filter(k => ![...B.done].some(d => d === k || d.startsWith(k + ':'))), []);
});

