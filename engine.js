// Mafia rules engine. A game is a list of actions; replay(seats, actions) rebuilds the whole state,
// so undo is "drop the last action" and a saved game keeps its full protocol.
const Engine = (() => {
  const DEFAULTS = { club: 'Coldborn Mafia Club Winnipeg', win: 2, lose: 1, best1: 0.2, best2: 0.5, best3: 0.8, kick: 0.5, share: 30, auto: true, fx: true, sound: true };
  const TIME = { speech: 60, debate: 30, lastword: 60, best: 20, don: 20, sheriff: 20, meet: 60, wave: 10 };
  const isBlack = r => r === 'mafia' || r === 'don';
  const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100;

  const REMOVED = ['fouls', 'tech', 'kick', 'left']; // 4 fouls, 2 technical fouls, broke the rules, walked away

  // v 2: a removal costs the table a vote. Games saved before that rule have no v and replay the old way.
  // v 3: the game opens at night: the mafia meets, then the sheriff waves to the host. Day 1 comes after that.
  function start(seats, v = 2) {
    const s = {
      v, off: [], gone: [], // off: days without a vote; gone: who was removed since the last step
      seats: seats.map((x, i) => ({ n: i + 1, p: x.p, name: x.name, role: x.role, fouls: 0, tech: 0, alive: true, out: null, muteDay: 0 })),
      day: 1, phase: '', order: [], turn: 0, ballot: null, queue: [], qi: 0, after: '',
      days: [], best: null, winner: null, note: null, log: []
    };
    if (v > 2) { rec(s); s.phase = 'meet'; } else startDay(s);
    return s;
  }

  const seat = (s, n) => s.seats[n - 1];
  const alive = s => s.seats.filter(x => x.alive);
  const rec = s => s.days[s.day - 1] || (s.days[s.day - 1] = { day: s.day, noms: [], rounds: [], raise: null, left: [], night: null });
  const cands = s => rec(s).noms.filter(x => !x.gone).map(x => x.c);
  const speaker = s => s.phase === 'speech' ? s.order[s.turn] : s.phase === 'debate' || s.phase === 'lastword' ? s.queue[s.qi] : s.phase === 'best' ? s.best.by : null;
  const muted = (s, n) => seat(s, n).muteDay === s.day;
  const isNight = s => ['mafia', 'don', 'sheriff', 'meet', 'wave'].includes(s.phase);
  const opening = s => s.phase === 'meet' || s.phase === 'wave';
  const holder = (s, role) => s.seats.find(x => x.role === role);
  // Messages are codes with values, k = key in i18n.js, so the page can say them in any language.
  const log = (s, k, v = {}) => s.log.push({ day: opening(s) ? 0 : s.day, night: isNight(s), k, ...v });

  function startDay(s) {
    rec(s);
    s.phase = 'speech';
    // Day N opens with seat N; if that seat is out, the next living seat opens.
    s.order = Array.from({ length: 10 }, (_, i) => (s.day - 1 + i) % 10 + 1).filter(n => seat(s, n).alive);
    s.turn = 0;
  }

  function startNight(s, note) {
    s.phase = 'mafia';
    s.ballot = null;
    rec(s).voted = true; // whatever happens from here on counts towards the next vote
    s.note = note || null;
    rec(s).night = { shots: {}, don: null, sheriff: null, killed: null };
    if (note) log(s, note.k, note);
  }

  function winnerNow(s) {
    const black = alive(s).filter(x => isBlack(x.role)).length, red = alive(s).length - black;
    return black === 0 ? 'red' : black >= red ? 'black' : null;
  }

  function checkWin(s) {
    if (s.winner) return true; // already decided, only the last minutes are left
    const w = winnerNow(s);
    if (w) finish(s, w);
    return !!w;
  }

  function finish(s, w, manual) {
    s.winner = w; s.phase = 'over'; s.note = null;
    log(s, manual ? 'endedBy' : 'wins', { w });
  }

  function putOut(s, ns, how) {
    for (const n of ns) {
      const x = seat(s, n);
      x.alive = false;
      x.out = { how, day: s.day };
      rec(s).left.push({ n, how });
    }
  }

  function speechesDone(s) {
    const c = cands(s);
    if (noVote(s)) return startNight(s, { k: 'voteOff' });
    if (!c.length) return startNight(s, { k: 'noVote' });
    if (c.length === 1 && s.day === 1) return startNight(s, { k: 'single', n: c[0] });
    openVote(s, c, 1);
  }

  function openVote(s, c, kind) { s.phase = 'vote'; s.ballot = { cands: c, i: 0, votes: {}, kind }; }

  function closeVote(s) {
    const b = s.ballot, last = b.cands[b.cands.length - 1], votes = {}, auto = [];
    for (const x of s.seats.filter(x => x.alive || b.votes[x.n])) { // a vote given before a removal still counts
      votes[x.n] = b.votes[x.n] || last;
      if (!b.votes[x.n]) auto.push(x.n);
    }
    const tally = b.cands.map(c => Object.values(votes).filter(v => v === c).length);
    const max = Math.max(...tally), top = b.sure ? [b.sure] : b.cands.filter((c, i) => tally[i] === max);
    rec(s).rounds.push({ kind: b.kind, cands: b.cands, votes, auto });
    log(s, 'tally', { kind: b.kind, got: b.cands.map((c, i) => [c, tally[i]]) });
    s.ballot = null;
    if (top.length === 1) return leave(s, top);
    s.queue = top; s.qi = 0;
    if (b.kind === 1) { s.phase = 'debate'; log(s, 'tie', { ns: top }); }
    else { s.phase = 'raise'; s.ballot = { cands: top, yes: [] }; log(s, 'tie', { ns: top }); }
  }

  function leave(s, ns) {
    putOut(s, ns, 'voted');
    rec(s).voted = true;
    log(s, 'votedOut', { ns });
    s.winner = winnerNow(s); // a decided game still gives its last minutes first
    s.phase = 'lastword'; s.queue = ns; s.qi = 0; s.after = s.winner ? 'over' : 'night';
  }

  function dawn(s) {
    const night = rec(s).night;
    const team = s.v > 1 ? night.team : alive(s).filter(x => isBlack(x.role)).map(x => x.n); // those who were at the table when the shots were fired
    const shots = team.map(n => night.shots[n] || 0);
    const t = shots[0], both = !!t && night.both === t, hit = t && shots.every(x => x === t) && (seat(s, t).alive || both);
    const firstBlood = s.day === 1 && s.seats.every(x => x.alive);
    if (both) { night.killed = t; log(s, 'killed', { ns: [t] }); } // killed and removed the same night: no last minute
    else if (hit) {
      night.killed = t;
      seat(s, t).alive = false;
      seat(s, t).out = { how: 'killed', day: s.day };
      log(s, 'killed', { ns: [t] });
      s.winner = winnerNow(s);
      if (s.winner) { s.phase = 'lastword'; s.queue = [t]; s.qi = 0; s.after = 'over'; s.note = null; return; }
    } else log(s, 'missed');
    s.day++;
    rec(s);
    s.note = null;
    if (!hit || both) return startDay(s);
    s.queue = [t]; s.qi = 0; s.after = 'day';
    if (firstBlood) { s.phase = 'best'; s.best = { by: t, picks: [] }; }
    else s.phase = 'lastword';
  }

  function nextSpeaker(s) {
    s.note = null;
    do s.turn++; while (s.turn < s.order.length && !seat(s, s.order[s.turn]).alive);
    if (s.turn >= s.order.length) speechesDone(s);
  }

  function next(s) {
    switch (s.phase) {
      case 'meet': if (holder(s, 'sheriff').alive) s.phase = 'wave'; else startDay(s); return true;
      case 'wave': return startDay(s), true;
      case 'speech': return nextSpeaker(s), true;
      case 'vote':
        if (s.ballot.i < s.ballot.cands.length - 1) s.ballot.i++; else closeVote(s);
        return true;
      case 'debate':
        if (s.qi < s.queue.length - 1) s.qi++; else openVote(s, s.queue, 2);
        return true;
      case 'raise': {
        const { cands: c, yes } = s.ballot, all = s.ballot.sure || yes.length > alive(s).length / 2;
        rec(s).raise = { cands: c, yes: [...yes], out: all };
        s.ballot = null;
        if (all) leave(s, c); else startNight(s, { k: 'stay', yes: yes.length, of: alive(s).length, ns: c });
        return true;
      }
      case 'lastword':
        if (s.qi < s.queue.length - 1) s.qi++;
        else if (s.after === 'over') finish(s, s.winner); else if (s.after === 'night') startNight(s); else { s.note = null; startDay(s); }
        return true;
      case 'mafia': s.note = null; rec(s).night.team ||= shooters(s); s.phase = 'don'; return true;
      case 'don': s.phase = 'sheriff'; return true;
      case 'sheriff': return dawn(s), true;
      case 'best':
        log(s, 'best', { n: s.best.by, ns: [...s.best.picks] });
        s.phase = 'lastword';
        return true;
    }
    return false;
  }

  function foul(s, n) {
    const x = seat(s, n);
    if (!x || !x.alive || s.phase === 'over') return false;
    x.fouls++;
    log(s, 'foul', { n, f: x.fouls });
    if (x.fouls === 3) {
      // The minute still ahead of them is the one they lose: today's if they have not spoken yet, else tomorrow's.
      const morning = opening(s) || s.phase === 'best' || (s.phase === 'lastword' && s.after === 'day');
      const waiting = s.phase === 'speech' && s.order.indexOf(n) > s.turn;
      x.muteDay = morning || waiting ? s.day : s.day + 1;
    }
    return x.fouls < 4 || remove(s, n, 'fouls');
  }

  function tech(s, n) {
    const x = seat(s, n);
    x.tech++;
    log(s, 'techLog', { n, f: x.tech });
    return x.tech < 2 || remove(s, n, 'tech');
  }

  const noVote = s => s.off.includes(s.day);
  const shooters = s => alive(s).filter(x => isBlack(x.role)).map(x => x.n);
  // The candidate who already has more than half of the table, so the vote counts whatever happens next.
  const settled = s => s.phase === 'vote' && s.ballot.cands.find(c => Object.values(s.ballot.votes).filter(v => v === c).length > alive(s).length / 2) || 0;

  // A removal uses up a vote: today's if it has no result yet, else the next one. More removals on the same day reach one day further, never more.
  function cancelVote(s) {
    const first = rec(s).voted ? s.day + 1 : s.day, d = [first, first + 1].find(k => !s.off.includes(k));
    if (d) s.off.push(d);
    return d || 0;
  }

  function remove(s, n, how) {
    if (s.v < 2) return removeOld(s, n, how);
    const speaking = speaker(s) === n, b = s.ballot, night = rec(s).night;
    const sure = settled(s), raised = s.phase === 'raise' && (b.sure || b.yes.length > alive(s).length / 2);
    const team = night && (night.team || shooters(s)), shot = night && s.phase !== 'speech' && team.length && team.every(k => night.shots[k] === n);
    putOut(s, [n], how);
    log(s, 'removed', { n, how });
    if (sure || raised) rec(s).voted = true;
    for (const k of rec(s).noms) if (k.c === n) k.gone = true;
    const g = { n, how, off: 0 };
    s.gone.push(g);
    if (shot) { night.team = team; night.both = n; } // already shot tonight: counts as killed too, and tomorrow's vote stands
    else if (night && s.phase === 'mafia') delete night.shots[n];
    if (checkWin(s)) return true;
    const leaving = sure === n || raised && b.cands.includes(n); // was on the way out by the vote anyway
    if (!shot && !leaving) g.off = cancelVote(s);
    if (s.phase === 'speech') { if (speaking) { nextSpeaker(s); } }
    else if (s.phase === 'vote') {
      if (sure === n) { rec(s).rounds.push({ kind: b.kind, cands: b.cands, votes: { ...b.votes }, auto: [] }); startNight(s); }
      else if (sure) b.sure = sure;
      else startNight(s, { k: 'voteOff' });
    } else if (s.phase === 'debate') startNight(s, { k: 'voteOff' });
    else if (s.phase === 'raise') {
      if (!raised) return startNight(s, { k: 'voteOff' }), true;
      b.sure = true;
      b.cands = b.cands.filter(c => c !== n);
      if (!b.cands.length) startNight(s);
    }
    return true;
  }

  function removeOld(s, n, how) {
    const speaking = speaker(s) === n;
    putOut(s, [n], how);
    log(s, 'removed', { n, how });
    s.gone.push({ n, how, off: 0 });
    if (checkWin(s)) return true;
    for (const k of rec(s).noms) if (k.c === n) k.gone = true;
    const night = rec(s).night;
    if (night) delete night.shots[n];
    if (s.phase === 'speech' && speaking) nextSpeaker(s);
    else if (s.phase === 'vote') {
      const b = s.ballot;
      delete b.votes[n];
      if (b.cands.includes(n)) reopen(s, b.cands.filter(c => c !== n), b.kind);
    } else if (s.phase === 'debate' && s.queue.includes(n)) {
      const at = s.queue.indexOf(n);
      s.queue = s.queue.filter(c => c !== n);
      if (s.queue.length === 1 && s.day === 1) startNight(s, { k: 'single', n: s.queue[0] });
      else {
        if (at < s.qi) s.qi--;
        if (s.qi >= s.queue.length) openVote(s, s.queue, 2);
      }
    } else if (s.phase === 'raise') {
      s.ballot.yes = s.ballot.yes.filter(v => v !== n);
      s.ballot.cands = s.ballot.cands.filter(c => c !== n);
      if (!s.ballot.cands.length) startNight(s, { k: 'noVote' });
    }
    return true;
  }

  function reopen(s, c, kind) {
    if (!c.length) return startNight(s, { k: 'noVote' });
    if (c.length === 1 && s.day === 1) return startNight(s, { k: 'single', n: c[0] });
    openVote(s, c, kind);
    s.note = { k: 'again' };
  }

  const toggle = (a, v) => { const i = a.indexOf(v); if (i < 0) a.push(v); else a.splice(i, 1); };

  // Applies one action in place. Returns false when the rules do not allow it.
  function apply(s, a) {
    if (s.phase === 'over') return false;
    if (a.t === 'next') s.gone = [];
    const live = n => Number.isInteger(n) && n >= 1 && n <= 10 && seat(s, n).alive;
    switch (a.t) {
      case 'next': return next(s);
      case 'foul': return foul(s, a.n);
      case 'tech': return live(a.n) && tech(s, a.n);
      case 'kick': case 'left': return live(a.n) && remove(s, a.n, a.t);
      case 'nom': {
        if (s.phase !== 'speech' || !live(a.n)) return false;
        const by = speaker(s), noms = rec(s).noms, mine = noms.findIndex(x => x.by === by);
        if (mine >= 0 && noms[mine].c === a.n) { noms.splice(mine, 1); return true; }
        if (noms.some(x => x.c === a.n && !x.gone)) return false;
        if (mine >= 0) noms.splice(mine, 1);
        noms.push({ c: a.n, by });
        return true;
      }
      case 'vote': {
        if (s.phase !== 'vote' || !live(a.n)) return false;
        const b = s.ballot, c = b.cands[b.i];
        if (b.i === b.cands.length - 1) return false; // the last candidate takes every remaining vote
        if (b.votes[a.n] === c) { if (b.sure === c) return false; delete b.votes[a.n]; }
        else if (b.votes[a.n]) return false;
        else b.votes[a.n] = c;
        return true;
      }
      case 'raise':
        if (s.phase !== 'raise' || !live(a.n)) return false;
        toggle(s.ballot.yes, a.n);
        return true;
      case 'skip':
        if (!['speech', 'vote', 'debate', 'raise'].includes(s.phase)) return false;
        startNight(s, { k: 'skipped' });
        return true;
      case 'shot': {
        if (s.phase !== 'mafia' || rec(s).night.both || (a.n && !(a.n >= 1 && a.n <= 10))) return false; // an empty chair is a fair target: a sure miss
        const team = alive(s).filter(x => isBlack(x.role) && (!a.by || x.n === a.by));
        if (!team.length) return false;
        for (const x of team) rec(s).night.shots[x.n] = a.n;
        return true;
      }
      case 'check':
        if (s.phase !== 'don' && s.phase !== 'sheriff') return false;
        if (!holder(s, s.phase).alive || !(a.n >= 1 && a.n <= 10)) return false;
        rec(s).night[s.phase] = a.n;
        return true;
      case 'best':
        if (s.phase !== 'best' || a.n === s.best.by || !(a.n >= 1 && a.n <= 10)) return false;
        if (!s.best.picks.includes(a.n) && s.best.picks.length >= 3) return false;
        toggle(s.best.picks, a.n);
        return true;
      case 'end':
        if (a.w !== 'red' && a.w !== 'black') return false;
        finish(s, a.w, true);
        return true;
    }
    return false;
  }

  function replay(seats, actions, v = 1) {
    const s = start(seats, v);
    for (const a of actions) apply(s, a);
    return s;
  }

  // Points for each seat. adj = { seatNumber: { bonus, pen } } from the referee.
  // src marks a game brought in from another site with results only: adj may then also hold best, and src.first is the seat killed first.
  function score(s, adj, cfg, src) {
    const c = { ...DEFAULTS, ...cfg };
    return s.seats.map(x => {
      const win = !!s.winner && (s.winner === 'black') === isBlack(x.role);
      const base = !s.winner ? 0 : win ? c.win : c.lose;
      let hits = 0;
      if (s.best && s.best.by === x.n && !isBlack(x.role)) hits = s.best.picks.filter(n => isBlack(seat(s, n).role)).length;
      const j = (adj && adj[x.n]) || {};
      if (src && j.best) hits = [1, 2, 3].find(k => c['best' + k] === j.best) || 0;
      const best = src ? +j.best || 0 : hits ? c['best' + hits] : 0, kicked = !!x.out && REMOVED.includes(x.out.how);
      const bonus = +j.bonus || 0, pen = j.pen === undefined ? (kicked ? c.kick : 0) : +j.pen || 0;
      return { n: x.n, p: x.p, name: x.name, role: x.role, win, base, best, hits, bonus, pen, total: r2(base + best + bonus - pen),
        fouls: x.fouls, tech: x.tech, out: src && src.first === x.n ? { how: 'killed', day: 1 } : x.out, first: src ? best > 0 : !!s.best && s.best.by === x.n };
    });
  }

  // Club statistics from saved games. games: [{ date, savedAt, rows }]
  function stats(players, games) {
    const by = {}, blank = () => ({ g: 0, w: 0, pts: 0 });
    for (const p of players) by[p.id] = { id: p.id, name: p.name, g: 0, w: 0, l: 0, citizen: blank(), sheriff: blank(), mafia: blank(), don: blank(), bonus: 0, pen: 0, best: 0, pts: 0, fouls: 0, tech: 0, kicks: 0, first: 0 };
    for (const g of games) for (const r of g.rows) {
      const x = by[r.p];
      if (!x) continue;
      x.g++; x[r.role].g++; x[r.role].pts = r2(x[r.role].pts + r.total);
      if (r.win) { x.w++; x[r.role].w++; } else x.l++;
      x.bonus += r.bonus; x.pen += r.pen; x.best += r.best; x.pts += r.total; x.fouls += r.fouls; x.tech += r.tech || 0;
      if (r.out && REMOVED.includes(r.out.how)) x.kicks++;
      if (r.first) x.first++;
    }
    return Object.values(by).map(x => ({ ...x, bonus: r2(x.bonus), pen: r2(x.pen), best: r2(x.best), pts: r2(x.pts),
      avg: x.g ? x.pts / x.g : 0, wr: x.g ? x.w / x.g : 0, part: games.length ? x.g / games.length : 0 }));
  }

  // Awards as iMafia counts them: the most extra points (bonus + best guess - penalties), over all games (mvp) or only
  // those played in a role; killed = times killed on night 1. Each list is best first, and only totals above zero count.
  function awards(games) {
    const m = { mvp: {}, citizen: {}, sheriff: {}, mafia: {}, don: {}, killed: {} };
    const add = (k, p, v) => { const x = m[k][p] ||= { p, v: 0, g: 0 }; x.v = r2(x.v + v); x.g++; };
    for (const g of games) for (const r of g.rows) {
      const v = r.bonus + r.best - r.pen;
      add('mvp', r.p, v); add(r.role, r.p, v);
      if (r.out && r.out.how === 'killed' && r.out.day === 1) add('killed', r.p, 1);
    }
    return Object.fromEntries(Object.entries(m).map(([k, x]) => [k, Object.values(x).filter(y => y.v > 0).sort((a, b) => b.v - a.v || a.g - b.g)]));
  }

  // null when the player may play, else what is left of the ban.
  function banLeft(p, games, today) {
    const b = p && p.ban;
    if (!b) return null;
    if (b.type === 'date') return today <= b.until ? { until: b.until } : null;
    const left = b.games - games.filter(g => g.savedAt > b.from).length;
    return left > 0 ? { games: left } : null;
  }

  return { REMOVED, noVote, DEFAULTS, TIME, isBlack, r2, start, apply, replay, score, stats, awards, banLeft, alive, cands, speaker, muted, isNight, opening, holder, rec, seat };
})();
if (typeof module !== 'undefined') module.exports = Engine;
