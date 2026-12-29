// What saved games say about a player. Results, seats and points exist for every game; speeches, nominations, votes and
// nights only for games run in this app ("recorded"). Nothing here is stored: it is worked out from the games each time.
const Insight = (E => {
  const DAYS = 6, TALK = ['speech', 'lastword', 'debate'], cache = new WeakMap(), black = E.isBlack;

  // One recorded game taken apart, or null when it only has results.
  function facts(g) {
    if (g.src || !g.actions.some(a => a.t === 'next')) return null;
    if (cache.has(g.actions)) return cache.get(g.actions);
    const s = E.start(g.seats, g.v || 1), f = { talks: [], turns: [], noms: [], votes: [], outs: [], stayed: [], checks: [], shots: [], days: 0 };
    for (const a of g.actions) {
      if (a.t === 'next' && TALK.includes(s.phase)) {
        const n = E.speaker(s);
        if (s.phase === 'speech') f.turns.push(n);
        if (a.s > 0) f.talks.push({ n, day: s.day, kind: s.phase, sec: a.s });
      }
      E.apply(s, a);
    }
    const role = n => E.seat(s, n).role, gone = s.seats.filter(x => x.out);
    for (const d of s.days.filter(Boolean)) {
      const out = d.left.filter(x => x.how === 'voted').map(x => x.n), last = d.rounds.at(-1);
      for (const x of d.noms) f.noms.push({ by: x.by, c: x.c, day: d.day, black: black(role(x.c)), out: out.includes(x.c) });
      for (const r of d.rounds) for (const [n, c] of Object.entries(r.votes)) f.votes.push({ by: +n, c, day: d.day, black: black(role(c)), out: out.includes(c) });
      if (last) for (const c of new Set(d.rounds.flatMap(r => r.cands))) if (!out.includes(c)) f.stayed.push(c);
      for (const n of out) { const all = d.raise?.out && d.raise.cands.includes(n); f.outs.push({ n, day: d.day, how: 'voted', got: all ? d.raise.yes.length : last ? Object.values(last.votes).filter(c => c === n).length : 0, of: last ? Object.keys(last.votes).length : 0, by: last ? Object.keys(last.votes).filter(k => last.votes[k] === n).map(Number) : [] }); }
      if (d.night) {
        const { shots, don, sheriff, killed } = d.night, team = Object.keys(shots).filter(k => shots[k]);
        if (team.length) f.shots.push({ day: d.day, team: team.map(Number), hit: !!killed });
        if (don) f.checks.push({ role: 'don', n: don, day: d.day, hit: role(don) === 'sheriff' });
        if (sheriff) f.checks.push({ role: 'sheriff', n: sheriff, day: d.day, hit: black(role(sheriff)) });
      }
    }
    for (const x of gone) if (x.out.how !== 'voted') f.outs.push({ n: x.n, day: x.out.day, how: x.out.how });
    f.days = s.day; f.seats = s.seats.map(x => ({ n: x.n, role: x.role, alive: x.alive, fouls: x.fouls, tech: x.tech })); f.winner = s.winner; f.best = s.best;
    f.dry = s.winner === 'black' && s.seats.every(x => !black(x.role) || x.alive);
    cache.set(g.actions, f);
    return f;
  }

  const blank = () => ({ g: 0, sN: 0, sSec: 0, sMax: 0, sMin: 0, full: 0, short: 0, redN: 0, redSec: 0, blackN: 0, blackSec: 0, talk: 0, dayN: Array(DAYS).fill(0), daySec: Array(DAYS).fill(0),
    turns: 0, noms: 0, nomRed: 0, nomHit: 0, nomOut: 0, caught: 0, on: 0, stayed: 0, votes: 0, voteRed: 0, voteHit: 0, voteOut: 0,
    voted: 0, votedGot: 0, votedOf: 0, votedDay: Array(DAYS).fill(0), killed: 0, killedDay: Array(DAYS).fill(0), removed: 0, alive: 0, days: 0,
    shN: 0, shHit: 0, trio: 0, donN: 0, donHit: 0, donFirst: 0, shots: 0, hits: 0, picks: 0, pickHit: 0, fouls: 0, tech: 0, clean: 0, dry: 0, mins: 0, minG: 0 });
  const at = d => Math.min(DAYS, d) - 1;

  // Counts for one seat of one recorded game, added to x.
  function add(x, g, f, n) {
    const me = f.seats[n - 1], red = !black(me.role); x.g++;
    for (const k of f.talks) if (k.n === n) {
      x.talk += k.sec; if (k.kind !== 'speech') continue;
      x.sN++; x.sSec += k.sec; x.sMax = Math.max(x.sMax, k.sec); x.sMin = x.sMin ? Math.min(x.sMin, k.sec) : k.sec; if (k.sec >= 55) x.full++; if (k.sec <= 20) x.short++;
      x[red ? 'redN' : 'blackN']++; x[red ? 'redSec' : 'blackSec'] += k.sec; x.dayN[at(k.day)]++; x.daySec[at(k.day)] += k.sec;
    }
    x.turns += f.turns.filter(k => k === n).length;
    for (const k of f.noms) { if (k.c === n) x.on++; if (k.by === n) { x.noms++; if (k.out) x.nomOut++; if (red) { x.nomRed++; if (k.black) { x.nomHit++; if (k.out) x.caught++; } } } }
    x.stayed += f.stayed.filter(k => k === n).length;
    for (const k of f.votes) if (k.by === n) { x.votes++; if (k.out) x.voteOut++; if (red) { x.voteRed++; if (k.black) x.voteHit++; } }
    const o = f.outs.find(k => k.n === n);
    if (!o) x.alive++; else if (o.how === 'voted') { x.voted++; x.votedGot += o.got; x.votedOf += o.of; x.votedDay[at(o.day)]++; } else if (o.how === 'killed') { x.killed++; x.killedDay[at(o.day)]++; } else x.removed++;
    x.days += o ? o.day : f.days;
    if (me.role === 'sheriff') { const c = f.checks.filter(k => k.role === 'sheriff'), hit = new Set(c.filter(k => k.hit).map(k => k.n)).size; x.shN += c.length; x.shHit += hit; if (hit === 3) x.trio++; }
    if (me.role === 'don') { const c = f.checks.filter(k => k.role === 'don'); x.donN += c.length; if (c.some(k => k.hit)) x.donHit++; if (c.some(k => k.hit && k.day === 1)) x.donFirst++; }
    if (!red) { const k = f.shots.filter(z => z.team.includes(n)); x.shots += k.length; x.hits += k.filter(z => z.hit).length; if (f.dry) x.dry++; }
    if (f.best?.by === n) { x.picks += f.best.picks.length; x.pickHit += f.best.picks.filter(k => black(f.seats[k - 1].role)).length; }
    x.fouls += me.fouls; x.tech += me.tech; if (!me.fouls && !me.tech) x.clean++;
    if (g.mins) { x.mins += g.mins; x.minG++; }
  }

  // Everyone who played, and "club" for all of them together.
  function table(games) {
    const by = {}, club = blank();
    for (const g of games) { const f = facts(g); if (f) g.seats.forEach((s, i) => { add(by[s.p] ||= blank(), g, f, i + 1); add(club, g, f, i + 1); }); }
    return { by, club };
  }

  const bump = (m, k, w) => { const x = m[k] ||= { g: 0, w: 0 }; x.g++; if (w) x.w++; };
  // Seats, partners, rivals and progress of one player. Games come newest first; known(id) tells whether that player is still in the club.
  function player(id, games, known = () => true) {
    const mine = games.filter(g => g.rows.some(r => r.p === id)).reverse(), seats = Array.from({ length: 10 }, (_, i) => ({ n: i + 1, g: 0, w: 0, pts: 0 })), mates = {}, foes = {}, put = {}, putBy = {}, votedBy = {}, progress = [];
    for (const g of mine) {
      const me = g.rows.find(r => r.p === id), s = seats[me.n - 1], f = facts(g); s.g++; s.pts += me.total; if (me.win) s.w++;
      for (const r of g.rows) if (r.p !== id && known(r.p)) bump(black(r.role) === black(me.role) ? mates : foes, r.p, me.win);
      const talk = f ? f.talks.filter(k => k.n === me.n && k.kind === 'speech') : [];
      progress.push({ id: g.id, date: g.date, role: me.role, win: me.win, pts: me.total, sec: talk.length ? talk.reduce((a, k) => a + k.sec, 0) / talk.length : null });
      if (f) {
        const p = n => g.seats[n - 1].p, inc = (m, k) => { if (known(k) && k !== id) m[k] = (m[k] || 0) + 1; };
        for (const k of f.noms) { if (k.by === me.n) inc(put, p(k.c)); if (k.c === me.n) inc(putBy, p(k.by)); }
        for (const k of f.votes) if (k.c === me.n) inc(votedBy, p(k.by));
      }
    }
    const people = [...new Set([...Object.keys(mates), ...Object.keys(foes)])].map(p => ({ p, mate: mates[p] || { g: 0, w: 0 }, foe: foes[p] || { g: 0, w: 0 } }));
    // A few games prove little, so rates are pulled towards one half before they are compared.
    const fair = x => (x.w + 2) / (x.g + 4), pick = (k, dir) => people.filter(x => x[k].g >= 3).sort((a, b) => (fair(b[k]) - fair(a[k])) * dir || b[k].g - a[k].g)[0] || null, top = m => Object.entries(m).sort((a, b) => b[1] - a[1])[0] || null;
    const friend = pick('mate', 1), rival = pick('foe', -1), prey = pick('foe', 1);
    return { games: mine.length, seats, best: seats.filter(s => s.g >= 2 && s.w * 2 > s.g).sort((a, b) => fair(b) - fair(a) || b.g - a.g)[0] || null, people,
      friend: friend && friend.mate.w * 2 > friend.mate.g ? friend : null, rival: rival && rival.foe.w * 2 < rival.foe.g ? rival : null, prey: prey && prey.foe.w * 2 > prey.foe.g ? prey : null,
      often: [...people].sort((a, b) => b.mate.g + b.foe.g - a.mate.g - a.foe.g)[0] || null, put: top(put), putBy: top(putBy), votedBy: top(votedBy), progress };
  }

  /* ---------- Achievements: [key, icon, group, steps for bronze, silver and gold, needs recorded games] ---------- */
  const MEDALS = [
    ['mvp', 'crown', 'win', [1, 5, 15]], ['streak', 'flame', 'win', [3, 5, 8]], ['heart', 'citizen', 'win', [5, 20, 60]], ['lawman', 'sheriff', 'win', [2, 8, 25]], ['shooter', 'mafia', 'win', [5, 20, 60]], ['boss', 'don', 'win', [2, 8, 25]],
    ['master', 'masks', 'win', [1, 3, 10]], ['seats', 'chair', 'win', [4, 7, 10]], ['perfect', 'bolt', 'win', [1, 3, 10]], ['comeback', 'shield', 'win', [1, 3, 8]], ['best', 'trophy', 'win', [3, 15, 50]], ['podium', 'trophy', 'win', [1, 3, 6]], ['champion', 'crown', 'win', [1, 2, 4]],
    ['veteran', 'chair', 'club', [10, 50, 150]], ['soul', 'door', 'club', [5, 20, 60]], ['loyal', 'clock', 'club', [3, 6, 12]], ['circle', 'link', 'club', [15, 30, 60]], ['host', 'masks', 'club', [1, 10, 50]],
    ['first', 'skull', 'play', [1, 5, 20]], ['guess', 'aim', 'play', [1, 3, 10]],
    ['clean', 'shield', 'play', [5, 25, 100], 1], ['alive', 'moon', 'play', [3, 15, 60], 1], ['stayed', 'flame', 'play', [3, 15, 50], 1], ['detective', 'eye', 'play', [3, 15, 50], 1], ['trio', 'sheriff', 'play', [1, 3, 8], 1], ['nose', 'don', 'play', [1, 5, 20], 1], ['donfirst', 'bolt', 'play', [1, 3, 10], 1],
    ['caught', 'hand', 'play', [1, 10, 40], 1], ['judge', 'eye', 'play', [10, 50, 200], 1], ['dry', 'mafia', 'play', [1, 5, 20], 1], ['orator', 'mic', 'play', [10, 50, 200], 1], ['laconic', 'clock', 'play', [5, 25, 100], 1]
  ];
  // evenings: { date: { playerId: games } }; ended: finished seasons as lists of player ids, best first; name: the player's nickname
  function medals(id, games, { evenings = {}, ended = [], name = '', known = () => true } = {}) {
    const mine = games.filter(g => g.rows.some(r => r.p === id)).reverse(), row = g => g.rows.find(r => r.p === id), x = table(mine).by[id] || blank(), wins = r => mine.filter(g => row(g).win && row(g).role === r).length;
    let run = 0, longest = 0, lost = 0, back = 0; for (const g of mine) if (row(g).win) { if (lost >= 3) back++; lost = 0; longest = Math.max(longest, ++run); } else { run = 0; lost++; }
    const dates = [...new Set(mine.map(g => g.date))], on = d => mine.filter(g => g.date === d); let row_ = 0, loyal = 0; for (const d of Object.keys(evenings).sort()) { row_ = id in evenings[d] ? row_ + 1 : 0; loyal = Math.max(loyal, row_); }
    const w = Object.fromEntries(['citizen', 'sheriff', 'mafia', 'don'].map(r => [r, wins(r)]));
    const v = {
      mvp: dates.filter(d => { const top = E.awards(games.filter(g => g.date === d)).mvp.filter(z => known(z.p)); return top.some(z => z.p === id && z.v === top[0].v); }).length,
      streak: longest, heart: w.citizen, lawman: w.sheriff, shooter: w.mafia, boss: w.don, master: Math.min(...Object.values(w)), seats: new Set(mine.filter(g => row(g).win).map(g => row(g).n)).size,
      perfect: dates.filter(d => on(d).length >= 3 && on(d).every(g => row(g).win)).length, comeback: back, best: mine.filter(g => { const m = Math.max(...g.rows.map(r => r.total)); return row(g).total === m && row(g).bonus + row(g).best > 0; }).length,
      podium: ended.filter(l => l.slice(0, 3).includes(id)).length, champion: ended.filter(l => l[0] === id).length,
      veteran: mine.length, soul: Object.values(evenings).filter(d => id in d).length, loyal, circle: new Set(mine.flatMap(g => g.rows.map(r => r.p)).filter(p => p !== id && known(p))).size, host: name ? games.filter(g => g.host && g.host.trim().toLowerCase() === name.trim().toLowerCase()).length : 0,
      first: mine.filter(g => row(g).out?.how === 'killed' && row(g).out.day === 1).length, guess: mine.filter(g => row(g).hits === 3).length,
      clean: x.clean, alive: x.alive, stayed: x.stayed, detective: x.shHit, trio: x.trio, nose: x.donHit, donfirst: x.donFirst, caught: x.caught, judge: x.voteHit, dry: x.dry, orator: x.full, laconic: x.short
    };
    return MEDALS.map(([k, icon, group, steps, rec]) => { const level = steps.filter(n => v[k] >= n).length; return { k, icon, group, n: v[k], level, next: steps[level] || null, step: steps[Math.max(0, level - 1)], rec: !!rec }; });
  }
  return { facts, table, player, medals, blank, MEDALS, DAYS };
})(typeof module !== 'undefined' ? require('./engine.js') : Engine);
if (typeof module !== 'undefined') module.exports = Insight;
