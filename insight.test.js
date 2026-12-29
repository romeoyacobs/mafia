// The players' statistics, checked against games small enough to count by hand. Run: node --test
const test = require('node:test'), assert = require('node:assert/strict'), E = require('./engine.js'), X = require('./insight.js'), { sampleClub } = require('./sample-club.js'), eq = assert.deepEqual;
const ROLE = ['don', 'mafia', 'mafia', 'sheriff', ...Array(6).fill('citizen')], seats = ROLE.map((role, i) => ({ p: 'p' + (i + 1), name: 'N' + (i + 1), role })), CFG = E.DEFAULTS;
const next = s => s ? { t: 'next', s } : { t: 'next' }, nom = n => ({ t: 'nom', n }), vote = n => ({ t: 'vote', n }), shot = n => ({ t: 'shot', n }), check = n => ({ t: 'check', n });
const make = (actions, x = {}) => { const s = E.replay(x.seats || seats, actions, 2); return { id: x.id || 'g', date: x.date || '2026-01-05', host: x.host || '', seats: x.seats || seats, actions, adj: {}, v: 2, cfg: CFG, winner: s.winner, rows: E.score(s, x.adj || {}, CFG), savedAt: x.at || 1, ...(x.more || {}) }; };
// Day 1: 1 puts up 5, 4 puts up 2. Votes: 1, 2, 3 for 5, the other seven for 2, who leaves. Night: 1 and 3 kill 4, the don finds the sheriff, the sheriff finds the don.
const DAY1 = [nom(5), next(60), next(20), next(30), nom(2), next(40), ...Array(6).fill(next(50)), vote(1), vote(2), vote(3), next(), next(), next(25), shot(4), next(), check(4), next(), check(1), next()];
const G = make([...DAY1, next(), { t: 'end', w: 'red' }]);

test('statistics: one game counted by hand', () => {
  const { by, club } = X.table([G]), a = by.p1, b = by.p2, s = by.p4, c = by.p5;
  eq([a.sN, a.sSec, a.blackN, a.redN, a.full, a.short], [1, 60, 1, 0, 1, 0]); eq([b.sSec, b.talk, b.short], [20, 45, 1]);
  eq([a.noms, a.turns, a.nomRed, a.nomOut], [1, 1, 0, 0]); eq([s.noms, s.nomRed, s.nomHit, s.nomOut, s.caught], [1, 1, 1, 1, 1]);
  eq([b.on, b.voted, b.votedGot, b.votedOf, b.votedDay[0], b.stayed], [1, 1, 7, 10, 1, 0]); eq([c.on, c.stayed, c.voted, c.alive], [1, 1, 0, 1]);
  eq([c.votes, c.voteRed, c.voteHit, c.voteOut], [1, 1, 1, 1]); eq([a.votes, a.voteRed, a.voteOut], [1, 0, 0]);
  eq([s.killed, s.killedDay[0], s.shN, s.shHit, s.picks], [1, 1, 1, 1, 0]); eq([a.donN, a.donHit, a.donFirst, a.shots, a.hits], [1, 1, 1, 1, 1]); eq([club.g, club.sN, club.votes], [10, 10, 10]);
});
test('statistics: speech length only counts speeches, and by day', () => {
  const { by } = X.table([make([...DAY1, next(30), next(33), { t: 'end', w: 'red' }])]); // 4's last minute, then 3 opens day 2 after 2 has gone
  eq([by.p4.sN, by.p4.sSec, by.p4.talk], [1, 40, 70]); eq([by.p3.dayN.slice(0, 2), by.p3.daySec.slice(0, 2)], [[1, 1], [30, 33]]);
});
test('statistics: imported results give wins and seats but nothing about speeches or votes', () => {
  const g = make([{ t: 'end', w: 'red' }], { more: { src: { site: 'imafia', no: 1 } } }); eq(X.facts(g), null); eq(X.table([g]).by, {}); assert.equal(X.facts(make([{ t: 'end', w: 'red' }])), null);
  const p = X.player('p5', [g]); eq([p.games, p.seats[4].g, p.seats[4].w, p.put], [1, 1, 1, null]);
});
test('statistics: friends win with you, rivals beat you, and it takes three games', () => {
  const g = (w, i) => make([{ t: 'end', w }], { id: 'g' + i, at: i }), way = n => X.player('p5', Array.from({ length: n }, (_, i) => g('red', i)));
  eq([way(2).friend, way(2).prey], [null, null]); const p = way(3); assert.equal(p.friend.mate.w, 3); assert(['p4', 'p6', 'p7', 'p8', 'p9', 'p10'].includes(p.friend.p)); assert(['p1', 'p2', 'p3'].includes(p.prey.p)); eq(p.rival, null);
  const lost = X.player('p5', [1, 2, 3].map(i => g('black', i))); assert(['p1', 'p2', 'p3'].includes(lost.rival.p)); eq(lost.friend, null); eq(X.player('p5', [g('red', 1)], id => id !== 'p6').people.some(x => x.p === 'p6'), false);
});
test('statistics: best seat needs two games there', () => {
  const swap = seats.map((s, i) => i === 4 ? { ...seats[9] } : i === 9 ? { ...seats[4] } : s), one = make([{ t: 'end', w: 'red' }]), two = make([{ t: 'end', w: 'black' }], { seats: swap });
  eq(X.player('p5', [one, two]).best, null); eq([X.player('p5', [one, one, two, two]).best.n, X.player('p5', [one, two]).seats[9].w], [5, 0]);
});
test('statistics: who puts whom up and who votes against whom', () => {
  eq([X.player('p1', [G]).put, X.player('p5', [G]).putBy, X.player('p2', [G]).putBy], [['p5', 1], ['p1', 1], ['p4', 1]]); assert(['p1', 'p2', 'p3'].includes(X.player('p5', [G]).votedBy[0]));
});
test('achievements: levels, progress and the hand-counted game', () => {
  const m = (id, list, o) => Object.fromEntries(X.medals(id, list, o).map(x => [x.k, x])); const a = m('p1', [G]), s = m('p4', [G]);
  eq([a.donfirst.n, a.donfirst.level, a.donfirst.next], [1, 1, 3]); eq([s.caught.level, s.detective.n, s.detective.level, s.first.level], [1, 1, 0, 1]);
  const wins = Array.from({ length: 8 }, (_, i) => make([{ t: 'end', w: 'red' }], { id: 'g' + i, at: 9 - i, date: '2026-01-0' + (i < 4 ? 6 : 5) })), w = m('p5', wins, { evenings: { '2026-01-05': { p5: 1 }, '2026-01-06': { p5: 1 } }, ended: [['p5', 'p1'], ['p2', 'p3', 'p5']] });
  eq([w.streak.level, w.streak.next, w.heart.level, w.perfect.n, w.loyal.n, w.podium.n, w.champion.n], [3, null, 1, 2, 2, 2, 1]);
  const back = m('p5', ['red', 'black', 'black', 'black'].map((x, i) => make([{ t: 'end', w: x }], { id: 'b' + i, at: 9 - i }))); eq([back.comeback.n, back.streak.n], [1, 1]);
  eq(m('p5', [make([{ t: 'end', w: 'red' }], { host: ' anna ' })], { name: 'Anna' }).host.n, 1); assert(X.MEDALS.length >= 30); eq(new Set(X.MEDALS.map(x => x[0])).size, X.MEDALS.length);
});
test('statistics: totals agree with the games over a whole invented season', () => {
  const c = sampleClub(Array.from({ length: 13 }, (_, i) => 'N' + i), { evenings: 12, perEvening: 4 }), list = Object.entries(c.games).map(([id, g]) => ({ ...g, id })).sort((a, b) => b.savedAt - a.savedAt), { by, club } = X.table(list);
  eq(list.every(g => g.winner), true); eq(club.g, list.length * 10); const sum = k => Object.values(by).reduce((n, x) => n + x[k], 0); for (const k of ['sSec', 'noms', 'votes', 'voted', 'killed', 'alive', 'removed']) eq(sum(k), club[k], k);
  eq(club.voted + club.killed + club.removed + club.alive, club.g); const out = list.flatMap(g => g.rows).filter(r => r.out); eq([club.voted, club.killed], ['voted', 'killed'].map(h => out.filter(r => r.out.how === h).length));
  for (const id in by) { const p = X.player(id, list); eq(p.seats.reduce((n, s) => n + s.g, 0), by[id].g); eq(p.people.reduce((n, x) => n + x.mate.g + x.foe.g, 0), by[id].g * 9); assert(by[id].voteHit <= by[id].voteRed && by[id].sMin <= by[id].sMax); }
  eq(E.replay(list[0].seats, list[0].actions, 2), E.replay(list[0].seats, list[0].actions.map(({ s, ...a }) => a), 2)); // speech times change nothing in the game
});
test('statistics: the best guess', () => {
  const g = make([...Array(10).fill(next(30)), shot(4), next(), next(), next(), ...[1, 3, 5].map(n => ({ t: 'best', n })), next(), next(), { t: 'end', w: 'red' }]); eq([X.table([g]).by.p4.picks, X.table([g]).by.p4.pickHit], [3, 2]);
});
