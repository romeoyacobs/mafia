const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), os = require('node:os'), { spawnSync } = require('node:child_process');
const U = require('./update-data.js');
const club = (x = {}) => ({ app: 'coldborn-mafia', version: 1, savedAt: '2026-01-02T00:00:00.000Z', settings: null, players: { p1: { name: 'Ann', created: 1 } }, games: { g1: { date: '2026-01-01' } }, visits: {}, seasons: {}, hosts: [], live: null, ...x });
const later = (x = {}) => club({ savedAt: '2026-01-09T00:00:00.000Z', ...x }), run = (old, x) => U.update(old, JSON.stringify(x));

test('the published data.js can be read and written back unchanged', () => { const js = fs.readFileSync(path.join(__dirname, 'data.js'), 'utf8'); assert.equal(U.write(U.readData(js)), js); });
test('new games and their notes go in, a game in progress stays out', () => {
  const g2 = { date: '2026-01-08', notes: { 3: { 1: { r: [], b: [], t: 'Says }; <b>10</b>\nis mafia' } } } }, x = later({ games: { ...club().games, g2 }, live: { id: 'g3' } }), r = run(club(), x);
  assert.deepEqual(r, { data: { ...x, live: null }, problems: [], unfinished: true }); assert.deepEqual(U.readData(U.write(r.data)), r.data);
});
test('an old file, or one that lacks published games or players, is held back', () => {
  assert.match(run(later(), club()).problems.join(), /older/); assert.match(run(club(), later({ games: {} })).problems.join(), /1 published game.*2026-01-01/); assert.match(run(club(), later({ players: {} })).problems.join(), /1 published player.*Ann/);
  assert.deepEqual(run(club(), later({ players: { other: { name: 'ANN', created: 2 } } })).problems, []); // the same nickname is the same player
});
test('anything else is refused', () => { for (const s of ['nonsense', '{}', 'null', '{"app":"coldborn-mafia"}']) assert.throws(() => U.update(null, s), /isn’t a file saved from the app/); assert.throws(() => U.readData('window.CLUB_DATA = '), /damaged/); });
test('from the command line: stops without touching data.js, and --force goes on', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mafia-update-')), at = n => path.join(dir, n), go = (...a) => spawnSync(process.execPath, [at('update-data.js'), ...a], { encoding: 'utf8' });
  try {
    fs.copyFileSync(path.join(__dirname, 'update-data.js'), at('update-data.js')); fs.writeFileSync(at('data.js'), U.write(later())); fs.writeFileSync(at('x.json'), JSON.stringify(club({ games: {} })));
    const js = () => fs.readFileSync(at('data.js'), 'utf8'), was = js();
    assert.equal(go().status, 1); assert.equal(go(at('none.json')).status, 1); const r = go(at('x.json')); assert.equal(r.status, 1); assert.match(r.stderr, /not changed/); assert.equal(js(), was);
    assert.equal(go(at('x.json'), '--force').status, 0); assert.deepEqual(U.readData(js()).games, {});
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
