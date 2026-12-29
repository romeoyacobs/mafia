const test = require('node:test'), assert = require('node:assert/strict'), E = require('./engine.js');
// seats: 1 don, 2-3 mafia, 4 sheriff, 5-10 citizens
const roles = ['don', 'mafia', 'mafia', 'sheriff', ...Array(6).fill('citizen')];
const seats = roles.map((role, i) => ({ p: 'p' + (i + 1), name: 'P' + (i + 1), role }));
const G = () => { const s = E.start(seats); const f = (t, x = {}) => E.apply(s, { t, ...x }); return { s, f,
  next: (k = 1) => { while (k--) f('next'); },
  day: (noms = {}) => { while (s.phase === 'speech') { const c = noms[E.speaker(s)]; if (c) assert(f('nom', { n: c })); f('next'); } },
  votes: m => { while (s.phase === 'vote') { const c = s.ballot.cands[s.ballot.i]; if (s.ballot.i < s.ballot.cands.length - 1) for (const v of m[c] || []) assert(f('vote', { n: v })); f('next'); } },
  night: t => { f('shot', { n: t }); f('next'); f('next'); f('next'); },
  words: () => { while (s.phase === 'best' || s.phase === 'lastword') f('next'); } }; };

test('day N opens with seat N, or the next living seat', () => {
  const g = G(); assert.equal(g.s.order[0], 1); g.day(); g.night(2); g.words();
  assert.equal(g.s.day, 2); assert.equal(g.s.order[0], 3); assert.equal(g.s.order.at(-1), 1);
  g.day(); g.night(5); g.words(); assert.equal(g.s.order[0], 3);
});
test('one candidate on day 1 stays; on day 2 leaves', () => {
  const g = G(); g.day({ 1: 5 }); assert.equal(g.s.phase, 'mafia'); assert(E.seat(g.s, 5).alive);
  g.night(0); g.day({ 2: 5 }); assert.equal(g.s.phase, 'vote'); g.votes({});
  assert.deepEqual(E.seat(g.s, 5).out, { how: 'voted', day: 2 }); assert.equal(g.s.phase, 'lastword');
});
test('one nomination each, no duplicates, own nomination can change', () => {
  const g = G(); assert(g.f('nom', { n: 5 })); assert(g.f('nom', { n: 6 })); assert.deepEqual(E.cands(g.s), [6]);
  g.next(); assert(!g.f('nom', { n: 6 })); assert(g.f('nom', { n: 7 })); assert.deepEqual(E.cands(g.s), [6, 7]);
});
test('silent voters go to the last candidate; nobody votes twice', () => {
  const g = G(); g.day({ 1: 5, 2: 6 }); assert(g.f('vote', { n: 1 })); g.next();
  assert(!g.f('vote', { n: 1 })); g.next();
  const r = g.s.days[0].rounds[0]; assert.equal(r.votes[1], 5); assert.equal(r.votes[10], 6); assert.equal(r.auto.length, 9);
  assert.equal(g.s.seats[5].out.how, 'voted');
});
const tie = g => { g.day({ 1: 5, 2: 6 }); g.votes({ 5: [1, 2, 3, 4, 5] }); };
test('tie: debate, revote, then majority vote to remove all', () => {
  const g = G(); tie(g); assert.equal(g.s.phase, 'debate'); assert.equal(E.speaker(g.s), 5); g.next(2);
  assert.equal(g.s.phase, 'vote'); g.votes({ 5: [1, 2, 3, 4, 5] }); assert.equal(g.s.phase, 'raise');
  for (const n of [1, 2, 3, 4, 5]) g.f('raise', { n });
  const h = structuredClone(g.s); g.next(); assert.equal(g.s.phase, 'mafia'); assert.equal(E.alive(g.s).length, 10); // exactly half stays
  E.apply(h, { t: 'raise', n: 6 }); E.apply(h, { t: 'next' }); assert.equal(E.alive(h).length, 8); assert.deepEqual(h.queue, [5, 6]);
});
test('revote can settle a tie', () => { const g = G(); tie(g); g.next(2); g.votes({ 5: [1, 2, 3, 4, 6, 7] }); assert(!E.seat(g.s, 5).alive); assert.equal(g.s.phase, 'lastword'); });
test('an empty chair can be shot, even by the last mafia player: always a miss', () => {
  const g = G(); g.day(); g.night(5); g.next(2); g.f('kick', { n: 2 }); g.f('kick', { n: 3 }); while (g.s.phase !== 'mafia') g.next();
  const left = E.alive(g.s).length, was = JSON.stringify(E.seat(g.s, 5).out); assert.equal(E.alive(g.s).filter(x => E.isBlack(x.role)).length, 1);
  assert(!g.f('shot', { n: 11 })); assert(g.f('shot', { n: 5 })); g.next(3); assert.equal(E.alive(g.s).length, left); assert.equal(g.s.days[1].night.killed, null); assert.equal(JSON.stringify(E.seat(g.s, 5).out), was); assert.equal(g.s.phase, 'speech');
});
test('v 3 opens at night: the mafia meets, the sheriff waves, then day 1', () => {
  const s = E.start(seats, 3), f = (t, x = {}) => E.apply(s, { t, ...x }); assert.equal(s.phase, 'meet'); assert(E.isNight(s) && E.opening(s)); assert.deepEqual([E.TIME.meet, E.TIME.wave], [60, 10]);
  assert(!f('shot', { n: 5 }) && !f('check', { n: 5 }) && !f('nom', { n: 5 }) && !f('skip')); f('foul', { n: 6 }); f('foul', { n: 6 }); f('foul', { n: 6 }); assert.equal(E.seat(s, 6).muteDay, 1); assert.equal(s.log[0].day, 0);
  f('next'); assert.equal(s.phase, 'wave'); f('next'); assert.deepEqual([s.phase, s.day, E.speaker(s)], ['speech', 1, 1]);
  const old = Array(10).fill({ t: 'next' }); assert.equal(E.replay(seats, old, 2).phase, 'mafia'); assert.equal(E.replay(seats, [{ t: 'next' }, { t: 'next' }, ...old], 3).phase, 'mafia');
});
test('the don and the sheriff may check themselves', () => {
  const g = G(); g.day(); g.next(); const don = E.holder(g.s, 'don').n, sh = E.holder(g.s, 'sheriff').n; assert(g.f('check', { n: don })); g.next(); assert(g.f('check', { n: sh })); assert.deepEqual([g.s.days[0].night.don, g.s.days[0].night.sheriff], [don, sh]);
});
test('split shots or a silent shooter miss', () => {
  const g = G(); g.day(); g.f('shot', { n: 5 }); g.f('shot', { by: 2, n: 6 }); g.next(3); assert.equal(E.alive(g.s).length, 10);
  g.day(); g.f('shot', { by: 1, n: 5 }); g.f('shot', { by: 2, n: 5 }); g.next(3); assert.equal(E.alive(g.s).length, 10);
});
test('best guess only for a kill on night 1 with nobody gone before', () => {
  const g = G(); g.day(); g.night(5); assert.equal(g.s.phase, 'best'); for (const n of [1, 2, 9]) g.f('best', { n }); assert(!g.f('best', { n: 3 }));
  g.next(); assert.equal(g.s.phase, 'lastword'); const r = E.score(g.s, {}, {}); assert.equal(r[4].best, 0.5);
  const h = G(); h.day({ 1: 5, 2: 6 }); h.votes({}); h.words(); h.night(7); assert.equal(h.s.phase, 'lastword');
  const k = G(); for (let i = 0; i < 4; i++) k.f('foul', { n: 9 }); k.day(); k.night(7); assert.equal(k.s.phase, 'lastword');
  const m = G(); m.day(); m.night(0); m.day(); m.night(5); assert.equal(m.s.phase, 'lastword');
});
test('third foul mutes the next minute still ahead', () => {
  const f3 = (g, n) => { for (let i = 0; i < 3; i++) g.f('foul', { n }); return E.seat(g.s, n).muteDay; };
  let g = G(); assert.equal(f3(g, 5), 1); assert.equal(f3(g, 1), 2); // waiting / speaking now
  g = G(); g.next(3); assert.equal(f3(g, 2), 2); g.day(); assert.equal(f3(g, 6), 2); // already spoke / night
  g = G(); g.day(); g.night(5); assert.equal(f3(g, 6), 2); g.words(); assert(E.muted(g.s, 6)); g.day(); g.night(0); assert(!E.muted(g.s, 6)); // morning, one day only
});
const out4 = (g, n) => { for (let i = 0; i < 4; i++) g.f('foul', { n }); };
test('a removal before the result cancels today, a second one tomorrow too, a third nothing more', () => {
  for (const how of [g => out4(g, 9), g => { g.f('tech', { n: 9 }); assert(E.seat(g.s, 9).alive); g.f('tech', { n: 9 }); }, g => g.f('kick', { n: 9 }), g => g.f('left', { n: 9 })]) {
    const g = G(); how(g); assert(!E.seat(g.s, 9).alive); g.day({ 1: 5, 2: 6 }); assert.equal(g.s.phase, 'mafia'); assert.deepEqual(g.s.off, [1]);
    g.night(0); g.day({ 2: 6 }); assert.equal(g.s.phase, 'vote');
  }
  const g = G(); g.f('kick', { n: 9 }); g.f('kick', { n: 10 }); g.f('kick', { n: 2 }); assert.deepEqual(g.s.off, [1, 2]);
  g.day({ 1: 5, 3: 6 }); g.night(0); g.day({ 3: 5 }); assert.equal(g.s.phase, 'mafia'); g.night(0); g.day({ 3: 5 }); assert.equal(g.s.phase, 'vote');
});
test('a removed speaker passes the word on; fouls and technical fouls are separate', () => {
  const g = G(); out4(g, 1); assert.equal(E.speaker(g.s), 2); g.f('foul', { n: 3 }); g.f('foul', { n: 3 }); g.f('foul', { n: 3 }); g.f('tech', { n: 3 }); assert(E.seat(g.s, 3).alive);
  const r = E.score(g.s, {}, {}); assert.equal(r[0].pen, 0.5); assert.equal(r[2].tech, 1);
});
test('removal during the vote, debate and tie question', () => {
  let g = G(); g.day({ 1: 5, 2: 6 }); g.f('vote', { n: 1 }); g.f('kick', { n: 9 }); assert.equal(g.s.phase, 'mafia'); assert.deepEqual(g.s.off, [1]);
  g = G(); g.day({ 1: 5, 2: 6 }); for (const n of [1, 2, 3, 4, 7, 8]) g.f('vote', { n }); g.f('kick', { n: 8 }); // 6 of 10 is already a result
  assert.equal(g.s.phase, 'vote'); assert.deepEqual(g.s.off, [2]); assert(!g.f('vote', { n: 1 })); g.next(2); assert.deepEqual([g.s.phase, g.s.queue], ['lastword', [5]]);
  g = G(); g.day({ 1: 5, 2: 6 }); for (const n of [1, 2, 3, 4, 7, 8]) g.f('vote', { n }); g.f('kick', { n: 5 }); assert.deepEqual([g.s.phase, g.s.off], ['mafia', []]);
  g = G(); tie(g); g.f('kick', { n: 5 }); assert.deepEqual([g.s.phase, g.s.off], ['mafia', [1]]); assert(E.seat(g.s, 6).alive);
  const raise = k => { const g = G(); tie(g); g.next(2); g.votes({ 5: [1, 2, 3, 4, 5] }); for (let n = 1; n <= k; n++) g.f('raise', { n }); return g; };
  g = raise(5); g.f('kick', { n: 9 }); assert.deepEqual([g.s.phase, g.s.off], ['mafia', [1]]);
  g = raise(6); g.f('kick', { n: 9 }); assert.deepEqual([g.s.phase, g.s.off], ['raise', [2]]); g.next(); assert.deepEqual(g.s.queue, [5, 6]);
});
test('after the result or at night the next votes go: two removals, two days', () => {
  let g = G(); g.day({ 1: 5, 2: 6 }); g.votes({}); assert.equal(g.s.phase, 'lastword'); g.f('kick', { n: 9 }); assert.deepEqual(g.s.off, [2]);
  g = G(); g.day(); g.f('kick', { n: 9 }); g.f('left', { n: 10 }); assert.deepEqual(g.s.off, [2, 3]);
  g = G(); g.f('kick', { n: 9 }); g.day(); g.f('kick', { n: 10 }); assert.deepEqual(g.s.off, [1, 2]);
  g = G(); g.day(); g.night(5); g.f('kick', { n: 9 }); assert.deepEqual(g.s.off, [2]); // the morning belongs to the new day
});
test('removed before the shot: a miss and no vote; after it: killed too and the vote stands', () => {
  let g = G(); g.day(); g.f('kick', { n: 5 }); assert(g.f('shot', { n: 5 })); g.next(3); assert.deepEqual([g.s.days[0].night.killed, g.s.off, E.seat(g.s, 5).out.how], [null, [2], 'kick']); // the chair is empty by then
  for (const k of [0, 1, 2]) { g = G(); g.day(); g.f('shot', { n: 5 }); g.next(k); g.f('kick', { n: 5 }); g.next(3 - k); assert.deepEqual([g.s.phase, g.s.day, g.s.days[0].night.killed, g.s.off], ['speech', 2, 5, []]); }
  g = G(); g.day(); g.f('shot', { n: 5 }); g.f('kick', { n: 2 }); g.next(3); assert.equal(E.seat(g.s, 5).out.how, 'killed');
  g = G(); g.day(); g.f('shot', { n: 5 }); g.f('shot', { by: 2, n: 6 }); g.next(); g.f('kick', { n: 2 }); g.next(2); assert.equal(g.s.days[0].night.killed, null); // shots already fired stay as they were
});
test('games saved before the no-vote rule replay as they were played', () => {
  const acts = [...Array(4).fill({ t: 'foul', n: 9 }), { t: 'nom', n: 5 }, { t: 'next' }, { t: 'nom', n: 6 }, ...Array(8).fill({ t: 'next' })];
  assert.equal(E.replay(seats, acts).phase, 'vote'); assert.equal(E.replay(seats, acts, 2).phase, 'mafia');
});
test('wins: parity for mafia, no mafia left for citizens; points', () => {
  const kick = (g, n) => { for (let i = 0; i < 4; i++) g.f('foul', { n }); };
  let g = G(); [1, 2, 3].forEach(n => kick(g, n)); assert.equal(g.s.winner, 'red');
  const r = E.score(g.s, { 5: { bonus: 0.3 } }, {}); assert.equal(r[0].total, 0.5); assert.equal(r[4].total, 2.3);
  g = G(); [4, 5, 6].forEach(n => kick(g, n)); assert.equal(g.s.winner, null); kick(g, 7); assert.equal(g.s.winner, 'black');
});
test('checks stay with a living don and sheriff', () => {
  const g = G(); g.day(); g.next(); assert(g.f('check', { n: 4 })); g.next(); assert(g.f('check', { n: 1 })); g.next();
  assert.deepEqual([g.s.days[0].night.don, g.s.days[0].night.sheriff], [4, 1]);
  g.day({ 2: 4 }); g.votes({}); g.words(); g.next(2); assert(!g.f('check', { n: 1 }));
});
test('bans by date and by games', () => {
  assert(E.banLeft({ ban: { type: 'date', until: '2026-01-05' } }, [], '2026-01-05')); assert.equal(E.banLeft({ ban: { type: 'date', until: '2026-01-05' } }, [], '2026-01-06'), null);
  const p = { ban: { type: 'games', games: 2, from: 10 } }; assert.equal(E.banLeft(p, [{ savedAt: 5 }, { savedAt: 11 }], '').games, 1); assert.equal(E.banLeft(p, [{ savedAt: 11 }, { savedAt: 12 }], ''), null);
});
test('20,000 random games always finish, replay identically and stay legal', () => {
  let seed = 7; const rnd = n => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
  const types = ['nom', 'vote', 'raise', 'shot', 'check', 'best']; const wins = { red: 0, black: 0 };
  for (let k = 0; k < 20000; k++) {
    const s = E.start(seats), acts = [];
    for (let i = 0; s.phase !== 'over'; i++) {
      assert(i < 5000, 'stuck in ' + s.phase);
      const r = rnd(100), a = r < 40 ? { t: 'next' } : r < 42 ? { t: ['foul', 'foul', 'tech', 'kick', 'left'][rnd(5)], n: rnd(10) + 1 } : r < 55 && s.phase === 'mafia' ? { t: 'shot', n: rnd(11) } : { t: types[rnd(6)], n: rnd(10) + 1 };
      if (E.apply(s, a)) acts.push(a);
      const cur = E.speaker(s);
      if (s.phase === 'speech' || s.phase === 'debate') assert(E.seat(s, cur).alive, s.phase + ' by a dead seat');
      if (s.ballot) assert(s.ballot.cands.length && (s.ballot.sure || s.ballot.cands.every(n => E.seat(s, n).alive)));
    }
    wins[s.winner]++;
    if (k % 50 === 0) assert.deepEqual(E.replay(seats, acts, 2), s);
  }
  assert(wins.red && wins.black);
});

test('the player whose exit decides the game still gets a last minute', () => {
  const kick = (g, n) => { for (let i = 0; i < 4; i++) g.f('foul', { n }); };
  let g = G(); kick(g, 2); kick(g, 3); g.s.off = []; g.day({ 1: 5, 4: 1 }); g.votes({}); // the don is voted out last
  assert.equal(g.s.phase, 'lastword'); assert.deepEqual(g.s.queue, [1]); assert.equal(g.s.winner, 'red'); g.next(); assert.equal(g.s.phase, 'over');
  g = G(); [4, 5, 6].forEach(n => kick(g, n)); g.day(); g.night(7);
  assert.equal(g.s.phase, 'lastword'); assert.equal(g.s.winner, 'black'); kick(g, 1); assert.equal(g.s.winner, 'black'); g.next(); assert.equal(g.s.phase, 'over');
});

test('awards count extra points overall and by role', () => {
  const r = (p, role, bonus, best, pen, out) => ({ p, role, bonus, best, pen, out });
  const a = E.awards([{ rows: [r('a', 'don', .4, 0, 0), r('b', 'citizen', .2, .5, 0, { how: 'killed', day: 1 }), r('c', 'mafia', 0, 0, .5)] }, { rows: [r('a', 'citizen', .4, 0, .1), r('b', 'citizen', 0, 0, .1, { how: 'killed', day: 2 })] }]);
  assert.deepEqual(a.mvp.map(x => [x.p, x.v]), [['a', .7], ['b', .6]]); assert.deepEqual(a.citizen.map(x => x.p), ['b', 'a']); assert.deepEqual(a.mafia, []); assert.deepEqual(a.killed.map(x => [x.p, x.v]), [['b', 1]]);
});
