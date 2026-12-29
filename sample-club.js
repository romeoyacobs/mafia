// Invented games played by the real rules, for tests, the guide's pictures and the video. The same seed always gives the same club.
const E = require('./engine.js');
const RULES = { win: 2, lose: 1, best1: .2, best2: .5, best3: .8, kick: .5 }, CAST = ['don', 'mafia', 'mafia', 'sheriff', ...Array(6).fill('citizen')];
function dice(seed) { let x = seed; return () => { x = x + 0x6D2B79F5 | 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const mix = (a, r) => { a = [...a]; for (let i = a.length - 1; i; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// One full game. talk(playerId, day) gives the seconds somebody speaks.
function playGame(seats, r, talk = () => 40) {
  const s = E.start(seats, 3), acts = [], pick = a => a[Math.floor(r() * a.length)], go = a => { if (!E.apply(s, a)) return false; acts.push(a); return true; }, black = n => E.isBlack(E.seat(s, n).role);
  for (let i = 0; i < 900 && s.phase !== 'over'; i++) {
    const live = E.alive(s).map(x => x.n), me = E.speaker(s), next = { t: 'next' };
    if (s.phase === 'speech') {
      if (r() < .035) { go({ t: 'foul', n: pick(live) }); if (E.speaker(s) !== me || s.phase !== 'speech') continue; }
      const free = live.filter(n => n !== me && !E.cands(s).includes(n)), sure = free.filter(n => black(me) ? !black(n) : black(n));
      if (r() < .42 && free.length) go({ t: 'nom', n: pick(r() < .5 && sure.length ? sure : free) });
      if (!E.muted(s, me)) next.s = talk(E.seat(s, me).p, s.day, r);
    } else if (['lastword', 'debate'].includes(s.phase)) next.s = Math.round(15 + r() * 40);
    else if (s.phase === 'vote') { const c = s.ballot.cands[s.ballot.i]; if (s.ballot.i < s.ballot.cands.length - 1) for (const n of live) if (!s.ballot.votes[n] && r() < (black(n) === black(c) ? .15 : .5)) go({ t: 'vote', n }); }
    else if (s.phase === 'raise') { for (const n of live) if (r() < .4) go({ t: 'raise', n }); }
    else if (s.phase === 'mafia') { const red = live.filter(n => !black(n)), n = pick(red); go({ t: 'shot', n }); if (r() < .15) go({ t: 'shot', n: pick(red), by: pick(live.filter(black)) }); }
    else if (['don', 'sheriff'].includes(s.phase)) { const h = E.holder(s, s.phase); if (h.alive) go({ t: 'check', n: pick(live.filter(n => n !== h.n && (s.phase === 'sheriff' || !black(n)))) || (h.n % 10 + 1) }); }
    else if (s.phase === 'best') for (const n of mix(live.filter(n => n !== me), r).slice(0, 3)) go({ t: 'best', n });
    go(next);
  }
  return { actions: acts, s };
}
// Evenings of games for these players. ids are p0, p1, … in the order of names.
function sampleClub(names, { evenings = 12, perEvening = 3, seed = 7, first = '2026-09-04', host = '', season } = {}) {
  const r = dice(seed), players = Object.fromEntries(names.map((name, i) => ['p' + i, { name, created: 1 }])), games = {}, start = new Date(first + 'T12:00:00Z'); let k = 0;
  const talk = (p, d, q) => { const i = +p.slice(1), slow = i % 3 === 0 ? -k * .5 : i % 3 === 1 ? k * .3 : 0; return Math.max(6, Math.min(60, Math.round(28 + i * 7 % 26 + slow + (q() - .5) * 22 + d * 2))); };
  for (let e = 0; e < evenings; e++) {
    const date = new Date(+start + e * 7 * 864e5).toISOString().slice(0, 10), here = mix(names.keys(), r).slice(0, Math.min(names.length, 12));
    for (let g = 0; g < perEvening; g++) {
      const cast = mix(CAST, r), seats = mix(here, r).slice(0, 10).map((i, n) => ({ p: 'p' + i, name: names[i], role: cast[n] })), { actions, s } = playGame(seats, r, talk), adj = {};
      for (const n of mix([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], r).slice(0, 4)) adj[n] = { bonus: Math.ceil(r() * 6) / 10 };
      games['g' + k++] = { date, host, seats, actions, adj, v: 3, cfg: RULES, winner: s.winner, rows: E.score(s, adj, RULES), mins: 35 + Math.round(r() * 30), savedAt: k, ...(season ? { season } : {}) };
    }
  }
  return { players, games };
}
module.exports = { sampleClub, playGame, dice };
