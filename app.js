{
const E = Engine, $ = id => document.getElementById(id), { t, n: count } = I18N;
const h = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const ROLES = ['citizen', 'sheriff', 'mafia', 'don'];
const NEED = { citizen: 6, sheriff: 1, mafia: 2, don: 1 };
const ICONS = {
  citizen: '<path d="M12 21.5C5 16 1.8 12.4 1.8 8.1A5.4 5.4 0 0 1 12 5.6a5.4 5.4 0 0 1 10.2 2.5c0 4.3-3.2 7.9-10.2 13.4z"/>',
  sheriff: '<path d="M12 1.2l3.1 7 7.6.8-5.700 5.100 1.600 7.500L12 17.800l-6.600 3.800L7 14.100 1.300 9l7.600-.8z"/>',
  mafia: '<path fill-rule="evenodd" d="M2 5h1.500V3.800h1.800V5h16.200v5.200H13.600v1.300A3.600 3.600 0 0 1 10 15.100H8.600L7.300 20.800H2.200l2-9.200L2 10.200zM9.500 10.200l-.6 3H10c1.100 0 1.800-.7 1.800-1.700v-1.300z"/>',
  don: '<path d="M6.300 9.300l1-5.800C7.600 1.800 9.300 1.300 10.500 2.100c.9.600 2.100.6 3 0 1.200-.8 2.900-.3 3.200 1.400l1 5.800c-3.600.7-7.800.7-11.400 0z"/><path d="M1 9.800c6.600 2.200 15.400 2.200 22 0-.6 3-5.200 4.900-11 4.900S1.600 12.800 1 9.800z"/><path d="M5 18.300h10.500v3.200H5a1.600 1.600 0 0 1 0-3.200zM16.500 18.300h2v3.200h-2z"/><path d="M20.300 19c1.800-.8-.3-1.900 1.500-3" fill="none" stroke="currentColor" stroke-width="1.300" stroke-linecap="round"/>',
  hand: '<path d="M6.200 12.500V6a1.500 1.500 0 0 1 3 0v4.500h.6V3.500a1.500 1.500 0 0 1 3 0v7h.6V4.800a1.500 1.500 0 0 1 3 0v7.700l1.700-2.300a1.500 1.500 0 0 1 2.500 1.700l-3.700 6.600A7 7 0 0 1 10.800 22C7.500 22 6.200 19 6.200 15.500z"/>',
  crown: '<path d="M3.500 19.500h17v-2.300h-17zM3 15.500h18l1.500-10-6 4.200L12 3 7.500 9.700l-6-4.200z"/>',
  flame: '<path d="M12.500 1.500c.8 4.300 6.500 6.600 6.500 12.700A7 7 0 0 1 12 22a7 7 0 0 1-7-7.500c0-3.600 2.300-4.900 2.600-8.300 2 .9 2.900 2.400 3 4.300 1.600-2.200 2.400-5.200 1.900-9z"/>',
  aim: '<path d="M11 1h2v4.100A7 7 0 0 1 18.900 11H23v2h-4.100a7 7 0 0 1-5.900 5.900V23h-2v-4.100A7 7 0 0 1 5.100 13H1v-2h4.100A7 7 0 0 1 11 5.100zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4z" fill-rule="evenodd"/>',
  door: '<path d="M4 21V3l9-2v22l-9-2zm7-9.500a1.300 1.300 0 1 0-2.600 0 1.300 1.300 0 0 0 2.600 0zM15 4h5v17h-5v-2h3V6h-3z" fill-rule="evenodd"/>',
  chair: '<path d="M6 2h12v11h1.500v9H17v-5H7v5H4.500v-9H6zm2.500 2.500V13h7V4.500z"/>',
  bolt: '<path d="M14 1L4 13.500h6L8.500 23 20 9.500h-6.500z"/>',
  shield: '<path d="M12 1l9 3.200v7.300c0 5.300-3.600 9.200-9 11.500-5.400-2.300-9-6.200-9-11.500V4.200zM10.700 16.300l6.100-6.600-1.800-1.600-4.400 4.800-2-2-1.700 1.700z" fill-rule="evenodd"/>',
  trophy: '<path d="M6.500 2h11v2H22c0 4.600-1.900 7.200-5.200 7.800A6 6 0 0 1 13.300 15v3H17v4H7v-4h3.700v-3a6 6 0 0 1-3.500-3.200C3.900 11.200 2 8.600 2 4h4.500zM4.300 6c.3 1.900 1.100 3.100 2.400 3.600L6.500 6zm15.400 0h-2.200l-.2 3.600c1.300-.5 2.100-1.700 2.400-3.600z"/>',
  clock: '<path fill-rule="evenodd" d="M12 1.500a10.500 10.500 0 1 1 0 21 10.500 10.500 0 0 1 0-21zm-1.300 4.500v6.600l4.800 3.200 1.400-2.100-3.600-2.400V6z"/>',
  link: '<path d="M8 11.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm8.500 0a3.300 3.300 0 1 0 0-6.600 3.300 3.300 0 0 0 0 6.600zM1 20.500C1 16 4 13 8 13s7 3 7 7.500zm15.300 0H23c0-4-2.400-7-6.200-7-1 0-1.800.2-2.600.6 1.400 1.600 2.200 3.800 2.100 6.400z"/>',
  pen: '<path d="M16.500 1.800l5.700 5.700-2.700 2.700-5.700-5.700zM12.400 5.900l5.700 5.700L7.700 22H2v-5.700z"/>',
  skull: '<path fill-rule="evenodd" d="M12 1.500c5.500 0 9.500 3.800 9.500 9 0 3.200-1.500 5.600-4 7V22H6.500v-4.500c-2.500-1.400-4-3.800-4-7 0-5.200 4-9 9.500-9zM8.300 9a2.300 2.300 0 1 0 0 4.600 2.300 2.300 0 0 0 0-4.600zm7.400 0a2.300 2.300 0 1 0 0 4.600 2.300 2.300 0 0 0 0-4.600zM12 13.500L10.500 17h3z"/>',
  moon: '<path d="M14.500 2A10.500 10.500 0 1 0 22 15.500 9 9 0 0 1 14.500 2z"/>',
  eye: '<path fill-rule="evenodd" d="M12 4.500c5 0 9 3 11 7.500-2 4.500-6 7.500-11 7.500S3 16.500 1 12c2-4.500 6-7.500 11-7.500zM12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zm0 2.300a2.200 2.200 0 1 1 0 4.400 2.200 2.200 0 0 1 0-4.400z"/>',
  mic: '<path d="M12 1.500a4 4 0 0 1 4 4V11a4 4 0 0 1-8 0V5.500a4 4 0 0 1 4-4zM4.500 10.500H7a5 5 0 0 0 10 0h2.500a7.500 7.500 0 0 1-6.200 7.400V20H17v2.500H7V20h3.700v-2.100a7.500 7.500 0 0 1-6.200-7.400z"/>',
  masks: '<path d="M2 6c3.500 1.600 6.500 1.900 10 .2C15.500 7.900 18.500 7.600 22 6c.6 7-2 12.500-6.300 12.500-2 0-2.700-1.600-3.700-1.600s-1.700 1.600-3.700 1.600C4 18.500 1.400 13 2 6zm3.200 4.800c.8 2 3.300 2.600 5 1.200-.8-1.600-3-2.200-5-1.200zm13.600 0c-2-1-4.200-.4-5 1.200 1.700 1.400 4.200.8 5-1.200z" fill-rule="evenodd"/>'
};
const icon = r => `<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONS[r]}</svg>`;
// Every player's own casino chip. Never on the live table, where colour means a role.
const CHIPS = ['#1c7d63', '#2b62b5', '#7443a6', '#a86a00', '#0f7c92', '#a8397a', '#4c5b6b'];
const chipColor = name => { let n = 7; for (const c of name) n = (n * 31 + c.codePointAt(0)) >>> 0; return CHIPS[n % CHIPS.length]; };
const avatar = (name, cls = '') => { return `<span class="av ${cls}" style="--c:${chipColor(name)}" aria-hidden="true"><i>${h([...name.trim()][0]?.toUpperCase() || '?')}</i></span>`; };
const badge = r => `<span class="role ${r}">${icon(r)}${t(r)}</span>`;
const day = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
const showDay = (s, o = { day: 'numeric', month: 'short', year: 'numeric' }) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(I18N.locale(), o); };
const pct = x => Math.round(x * 100) + '%';
const num = x => String(E.r2(x));
const uid = () => crypto.randomUUID();

/* ---------- Data: one map per collection, kept in step with the shared database ---------- */
const COLS = ['players', 'games', 'visits', 'live', 'club', 'seasons'];
const D = Object.fromEntries(COLS.map(c => [c, {}]));
let files = null, incoming = null; // files: how this page may save files; incoming: a checked backup waiting for a choice
let db = null, mode = 'loading', canEdit = true;
const pending = new Map();
const EXAMPLE = !!window.CLUB_EXAMPLE, shelf = k => (EXAMPLE ? 'example-' : '') + k; // example.html: an invented club, kept apart from the real one
const local = { get(k, d) { try { return JSON.parse(localStorage.getItem(shelf(k))) ?? d; } catch { return d; } }, set(k, v) { try { v === null ? localStorage.removeItem(shelf(k)) : localStorage.setItem(shelf(k), JSON.stringify(v)); } catch {} } };

const cfg = () => ({ ...E.DEFAULTS, ...D.club.settings });
const players = () => Object.entries(D.players).map(([id, p]) => ({ ...p, id }));
const games = () => Object.entries(D.games).map(([id, g]) => ({ ...g, id })).sort((a, b) => b.date.localeCompare(a.date) || b.savedAt - a.savedAt);
const pname = (id, old) => D.players[id]?.name ?? old ?? t('gone');
// Who can host. Kept apart from the settings, so saving those never touches the list.
const hosts = () => D.club.hosts?.names || [];
const saveHosts = names => save('club/hosts', { names });
const isHost = (n, l = hosts()) => l.some(x => x.toLowerCase() === n.trim().toLowerCase());
const findPlayer = name => players().find(p => p.name.toLowerCase() === name.trim().toLowerCase());

function put(col, id, data) { if (data === null) delete D[col][id]; else D[col][id] = data; }
function save(path, data) {
  const [col, id] = path.split('/');
  put(col, id, data);
  if (path === 'live/current') local.set('mafia-live', data);
  if (mode === 'local') return local.set('mafia-data', D);
  const q = pending.get(path) || { busy: false };
  q.data = data; q.dirty = true;
  pending.set(path, q);
  if (!q.busy) flush(path, q);
}
async function flush(path, q) {
  q.busy = true;
  while (q.dirty) {
    q.dirty = false;
    try { q.data === null ? await db.doc(path).delete() : await db.doc(path).set(q.data); status(''); }
    catch (e) {
      if (e.code === 'invalid_argument') { canEdit = false; status('viewOnly'); toast(t('noEdit')); render(); break; }
      status(e.code === 'quota_exceeded' ? 'full' : 'retry');
      q.dirty = true;
      await new Promise(r => setTimeout(r, 3000));
    }
  }
  pending.delete(path);
}
let statusKey = '';
const status = k => { statusKey = k; $('status').textContent = k && k !== 'localOnly' ? t(k) : EXAMPLE ? t('exampleOn') : ''; }; // where a local copy keeps its data is said in Settings

async function connect() {
  if (!window.claude?.use) return openLocal();
  const slow = setTimeout(() => { if (mode === 'loading') $('main').innerHTML = `<p class="loading">${t('slow')}</p>`; }, 10000);
  db = await window.claude.use('db');
  if (!db) { clearTimeout(slow); return openLocal(); }
  window.claude.use('downloads').then(x => { files = x; if (ui.tab === 'rules') later(); }).catch(() => {});
  const user = await window.claude.use('user').catch(() => null);
  try { if (user && await user.canEdit() === false) canEdit = false; } catch {}
  const fresh = new Set(), seen = new Set();
  const open = () => { if (mode === 'loading') { mode = 'db'; clearTimeout(slow); recover(); render(); } };
  setTimeout(() => { if (mode === 'loading' && seen.size === COLS.length) { status('stale'); open(); } }, 10000);
  for (const col of COLS) db.collection(col).onSnapshot(snap => {
    seen.add(col);
    if (snap.metadata.fromCache && fresh.has(col) && !snap.metadata.hasPendingWrites) return;
    const map = {};
    for (const d of snap.docs) map[d.id] = d.data();
    D[col] = map;
    for (const [path, q] of pending) { const [c, id] = path.split('/'); if (c === col) put(c, id, q.data); }
    if (!snap.metadata.fromCache) { fresh.add(col); if (fresh.size === COLS.length) { if (statusKey === 'stale') status(''); open(); } }
    if (mode !== 'loading') later();
  }, () => { status('lostConn'); if (mode === 'loading') $('main').innerHTML = `<p class="loading">${t('lostConn')}</p>`; });
}
function openLocal() {
  Object.assign(D, local.get('mafia-data', {}));
  D.seasons ||= {};
  mode = 'local';
  files = { async save({ filename, data }) { const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([data])); l.download = filename; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 60000); } };
  status('localOnly');
  // data.js beside index.html brings the club's data along. Each new version of it is loaded once: into an empty copy whole,
  // otherwise only what is missing, so games saved in this browser always stay.
  const s = document.createElement('script'), done = () => {
    const raw = window.CLUB_DATA, x = raw && raw.savedAt !== local.get('mafia-seed', '') && readBackup(raw);
    if (x) {
      const empty = !players().length && !games().length && !D.live.current;
      for (const [path, v] of empty ? replacePlan(x) : mergePlan(x)) put(...path.split('/'), v);
      local.set('mafia-data', D); local.set('mafia-seed', raw.savedAt);
    }
    recover(); render();
  };
  s.src = EXAMPLE ? 'example/club-data.js' : 'data.js'; s.onload = s.onerror = done;
  document.head.append(s);
}
// A game in progress is also kept on this device, in case the last moves never reached the database.
function recover() {
  const b = local.get('mafia-live', null), cur = D.live.current;
  if (!b || !canEdit) return;
  if (D.games[b.id]) local.set('mafia-live', null);
  else if (!cur || (cur.id === b.id && b.at > cur.at)) save('live/current', b);
}

/* ---------- View state ---------- */
const TABS = ['game', 'rating', 'players', 'history'];
const ROUTES = [...TABS, 'attendance', 'numbers', 'rules', 'help'];
const ui = { tab: '', player: null, game: null, sort: 'avg', dir: -1, period: null, cols: 'main', find: '', hide: false, check: null, hist: 'evenings', psort: 'name', pdir: 1, open: {}, lang: null, ...local.get('mafia-ui', {}), play: 'table' };
I18N.lang = ui.lang || (/^uk/i.test(navigator.language) ? 'uk' : 'en');
const RULES = 3, rulesOf = l => l.v === 3 ? 3 : 2; // new games open at night; a game begun before that keeps its own start
const blankDraft = () => ({ date: '', host: '', seats: Array.from({ length: 10 }, () => ({ name: '', role: '' })) });
let draft = local.get('mafia-draft', null) || blankDraft();
const roleCount = r => draft.seats.filter(s => s.role === r).length;
if (ROLES.some(r => roleCount(r) > NEED[r])) for (const s of draft.seats) s.role = ''; // a draft from before roles had limits
const keepDraft = () => { local.set('mafia-draft', draft); lastHtml = ''; }; // what was typed isn't in lastHtml, so the next render must redraw
let S = null, lastHtml = '', dirty = false, shown = '';

function route() {
  let k = location.hash.slice(1);
  if (k === 'games') k = 'history';
  ui.tab = ROUTES.includes(k) && (k !== 'game' || canEdit) ? k : canEdit ? 'game' : 'rating';
}
const typing = () => document.activeElement?.matches('main input, main select, main textarea');
function later() { if (typing()) dirty = true; else render(); }
addEventListener('focusout', () => setTimeout(() => { if (dirty && !typing()) render(); }, 400));

function render() {
  if (mode === 'loading') return;
  dirty = false;
  route();
  if (ui.play !== 'table' && (!D.live.current || ui.hide && ui.play === 'points')) ui.play = 'table';
  document.documentElement.lang = I18N.lang;
  $('club').textContent = cfg().club;
  status(statusKey);
  const at = ['attendance', 'numbers'].includes(ui.tab) ? 'players' : ui.tab;
  $('tabs').innerHTML = TABS.filter(k => k !== 'game' || canEdit).map(k => `<a href="#${k}"${k === at ? ' aria-current="page"' : ''}>${t(k)}${k === 'game' && D.live.current ? `<i class="live" title="${t('liveNow')}"></i>` : ''}</a>`).join('');
  $('gear').setAttribute('aria-label', t('rules')); $('gear').title = t('rules');
  $('gear').toggleAttribute('aria-current', ui.tab === 'rules');
  $('help').setAttribute('aria-label', t('guide')); $('help').title = t('guide');
  $('help').toggleAttribute('aria-current', ui.tab === 'help');
  for (const b of document.querySelectorAll('[data-act=lang]')) b.setAttribute('aria-pressed', b.dataset.l === I18N.lang);
  fixPeriod();
  const live = D.live.current;
  S = live ? E.replay(live.seats, live.actions, rulesOf(live)) : null;
  if (!S || S.phase === 'over') { ui.note = 0; ui.noteText = ''; }
  FX.set(cfg().fx, cfg().sound);
  document.documentElement.classList.toggle('play', ui.tab === 'game' && !!S && S.phase !== 'over');
  document.documentElement.classList.toggle('nite', ui.tab === 'game' && !!S && S.phase !== 'over' && E.isNight(S));
  const html = ({ game: () => live ? hostView(live) : setupView(), rating: ratingView, players: playersView, attendance: attendanceView, numbers: numbersView, history: gamesView, rules: rulesView, help: helpView })[ui.tab]();
  if (html !== lastHtml || !$('main').firstElementChild) {
    const f = document.activeElement?.id, scrolls = [...document.querySelectorAll('main .scroll')].map(x => x.scrollLeft);
    $('main').innerHTML = lastHtml = html;
    document.querySelectorAll('main .scroll').forEach((x, i) => { x.scrollLeft = scrolls[i] || 0; });
    if (f && $(f) && $('main').contains($(f))) $(f).focus({ preventScroll: true });
    for (const x of document.querySelectorAll('.stack td')) x.dataset.l = x.closest('table').rows[0].cells[x.cellIndex]?.textContent || '';
  }
  if (ui.tab === 'game' && !live) setupBits();
  const page = ui.tab + (ui.tab === 'players' && ui.player || ''); // pages arrive with a small move, but only when they change
  if (page !== shown) { shown = page; FX.mark($('main'), 'enter'); setTimeout(() => $('main').classList.remove('enter'), 900); }
  syncTimer();
  local.set('mafia-ui', { sort: ui.sort, dir: ui.dir, period: ui.period, term: ui.term, from: ui.from, to: ui.to, cols: ui.cols, hist: ui.hist, psort: ui.psort, pdir: ui.pdir, hide: ui.hide, open: ui.open, lang: ui.lang });
}
let toastT;
function toast(x) { const b = $('toast'); b.textContent = x; b.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { b.hidden = true; }, 3500); }
// A section that folds away and remembers whether it was open.
const fold = (id, title, body, open) => `<details class="fold" data-keep="${id}" ${ui.open[id] ?? open ? 'open' : ''}><summary>${title}</summary><div>${body}</div></details>`;
const tabs = (act, list, cur) => `<div class="switch">${list.map(([k, l]) => `<button id="${act}-${k}" data-act="${act}" data-k="${k}" aria-pressed="${k === cur}">${l}</button>`).join('')}</div>`;

/* ---------- Timer ---------- */
const timer = { key: '', dur: 0, left: 0, end: 0, from: 0, used: 0 }; // used: how long it has run so far, without pauses
let audio, moved = false;
function beep(times) {
  if (!audio) return;
  for (let i = 0; i < times; i++) {
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.28;
    o.frequency.value = times > 1 ? 660 : 880; o.connect(g); g.connect(audio.destination);
    g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.start(t); o.stop(t + 0.24);
  }
}
function syncTimer() {
  const key = S && S.phase !== 'over' && !news() ? [D.live.current.id, S.day, S.phase, S.turn, S.qi].join() : '';
  if (key !== timer.key) {
    const silent = S && S.phase === 'speech' && E.muted(S, E.speaker(S));
    Object.assign(timer, { key, dur: key && !silent ? (E.TIME[S.phase] || 0) * 1000 : 0, end: 0, used: 0 });
    timer.left = timer.dur;
    if (cfg().auto && timer.dur && moved) runTimer(true); // never on page load or undo
  }
  moved = false;
  paint();
}
function runTimer(on) {
  if (on) {
    timer.used = spoken(); timer.from = Date.now();
    try { audio ||= new AudioContext(); audio.resume(); } catch {}
    if (timer.left <= 0) timer.left = timer.dur;
    timer.end = Date.now() + timer.left;
  } else if (timer.end) { timer.used = spoken(); timer.left = Math.max(0, timer.end - Date.now()); timer.end = 0; }
  paint();
}
const spoken = () => timer.used + (timer.end ? Math.max(0, Math.min(Date.now(), timer.end) - timer.from) : 0);
function paint() {
  const x = $('time');
  if (!x) return;
  const left = timer.end ? Math.max(0, timer.end - Date.now()) : timer.left, sec = Math.ceil(left / 1000);
  x.textContent = sec;
  x.classList.toggle('low', sec <= 10);
  x.classList.toggle('blink', !!timer.end && sec <= 10);
  $('bar').style.width = (timer.dur ? left / timer.dur * 100 : 0) + '%';
  $('run').textContent = I18N.t(timer.end ? 'pause' : left <= 0 ? 'again1' : left < timer.dur ? 'resume' : 'run');
}
setInterval(() => {
  if (!timer.end) return;
  const before = timer.left, now = Math.max(0, timer.end - Date.now());
  timer.left = now;
  if (before > 10000 && now <= 10000 && now > 0) beep(1);
  if (now === 0) { timer.used = spoken(); timer.end = 0; beep(3); }
  paint();
}, 200);


/* ---------- Setup ---------- */
function setupView() {
  const full = r => roleCount(r) >= NEED[r];
  return `<h1>${t('seat')}</h1><div class="setup">
    <div class="tools"><div role="group" aria-label="${t('players')}"><span>${t('players')}</span><button id="same" data-act="same" ${games().length ? '' : 'disabled'}>${t('same')}</button><button id="shuffle" data-act="shuffle" ${draft.seats.some(s => s.name.trim()) ? '' : 'disabled'}>${t('shuffle')}</button></div>
      <div role="group" aria-label="${t('rolesWord')}"><span>${t('rolesWord')}</span><button id="deal" data-act="deal">${t('deal')}</button><button id="rest" data-act="rest" ${ROLES.slice(1).every(full) && !full('citizen') ? '' : 'disabled'}>${t('rest')}</button></div></div>
    <div class="row between"><div class="tally">${ROLES.map(r => `<span class="${full(r) ? 'full' : ''}">${badge(r)} ${roleCount(r)}/${NEED[r]}</span>`).join('')}</div><button id="clear" class="link" data-act="clear">${t('clear')}</button></div>
    <ol class="seats">${draft.seats.map((s, i) => `<li><span class="no">${i + 1}</span>
      <span class="pick"><input id="seat-${i}" data-in="seat" data-i="${i}" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="menu" autocomplete="off" maxlength="40" placeholder="${t('pick')}" aria-label="${t('pickN', { n: i + 1 })}" value="${h(s.name)}"></span>
      <span class="seg" role="group" aria-label="${t('roleN', { n: i + 1 })}">${ROLES.map(r => `<button id="role-${i}-${r}" class="${E.isBlack(r) ? 'b' : 'r'}" data-act="role" data-i="${i}" data-r="${r}" aria-pressed="${s.role === r}" ${full(r) && s.role !== r ? 'disabled' : ''} aria-label="${t(r)}" title="${t(r)}">${icon(r)}</button>`).join('')}</span></li>`).join('')}</ol>
    <div class="row"><label>${t('host')}${hostPick('g-host', 'host', draft.host)}</label><label>${t('date')}<input id="g-date" type="date" data-in="date" value="${h(draft.date || day())}"></label></div>
    <p class="mute">${openSeason() ? t('countsIn', { x: `<b>${h(openSeason().name)}</b>` }) : `${t('noOpen')} <button class="link" data-act="goSeasons">${t('newSeason')}</button>`}</p>
    <div id="ready"></div></div>`;
}
// The hosts list, plus a name that is no longer on it if the game has one, plus a way to add another.
function hostPick(id, act, cur, extra = '') {
  const list = hosts(), names = cur && !isHost(cur) ? [...list, cur] : list;
  return `<select id="${id}" data-in="${act}" ${extra}><option value="">${t('pickHost')}</option>${names.map(n => `<option value="${h(n)}" ${n.toLowerCase() === (cur || '').toLowerCase() ? 'selected' : ''}>${h(n)}</option>`).join('')}<option value="+">${t('otherHost')}</option></select>`;
}
function addHost(n) { n = n.trim(); if (!n) { toast(t('typeName')); return ''; } const old = hosts().find(x => x.toLowerCase() === n.toLowerCase()); if (!old) saveHosts([...hosts(), n]); return old || n; }
function setupIssues() {
  const names = draft.seats.map(s => s.name.trim().toLowerCase()), out = [], empty = names.filter(n => !n).length, bare = roleCount('');
  if (empty) out.push(t('needPlayers', { x: count(empty, 'player') }));
  if (bare) out.push(t('needRoles', { x: count(bare, 'role') }));
  const twice = [...new Set(draft.seats.filter((s, i) => names[i] && names.indexOf(names[i]) !== i).map(s => s.name.trim()))];
  if (twice.length) out.push(t('twice', { x: twice.join(', ') }));
  if (draft.host.trim() && names.includes(draft.host.trim().toLowerCase())) out.push(t('hostSeated', { x: draft.host.trim() }));
  for (const s of draft.seats) { const p = s.name.trim() && findPlayer(s.name); if (p && E.banLeft(p, games(), day())) out.push(t('isBanned', { x: p.name })); }
  return out;
}
const banText = b => b.until ? t('banDate', { x: showDay(b.until) }) : t('banGames', { x: count(b.games, 'game') });
// Players who can still be seated: checked in today first, then most recent, banned last.
function roster(exceptSeat = -1) {
  const all = games(), t = day(), seated = new Set(draft.seats.filter((s, i) => i !== exceptSeat).map(s => s.name.trim().toLowerCase()));
  const last = {}; for (const g of all) for (const r of g.rows) last[r.p] ||= g.savedAt;
  if (draft.host.trim()) seated.add(draft.host.trim().toLowerCase()); // whoever hosts doesn't play
  return players().filter(p => !seated.has(p.name.toLowerCase())).map(p => ({ ...p, here: !!D.visits[t + '_' + p.id], b: E.banLeft(p, all, t) }))
    .sort((a, b) => !!a.b - !!b.b || b.here - a.here || (last[b.id] || 0) - (last[a.id] || 0) || a.name.localeCompare(b.name));
}

function setupBits() {
  if (!$('ready')) return;
  $('shuffle').disabled = !draft.seats.some(s => s.name.trim());
  const bad = setupIssues(), fresh = draft.seats.filter(s => s.name.trim() && !findPlayer(s.name)).map(s => s.name.trim());
  $('ready').innerHTML = `<button class="go wide" id="start" data-act="start" ${bad.length ? 'disabled' : ''}>${t('start')}</button><p class="mute">${h([...bad, ...(fresh.length ? [t('joins', { x: fresh.join(', ') })] : [])].join(' · '))}</p>`;
}
const shuffled = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* Searchable player list under a seat's field */
const menu = { i: -1, items: [], at: -1 };
function openMenu(x, q) {
  const i = +x.dataset.i, find = q.trim().toLowerCase();
  const starts = p => p.name.toLowerCase().startsWith(find);
  menu.i = i;
  menu.items = roster(i).filter(p => p.name.toLowerCase().includes(find)).sort((a, b) => !!a.b - !!b.b || (find ? starts(b) - starts(a) : 0));
  menu.at = find ? menu.items.findIndex(p => !p.b) : -1;
  $('menu')?.remove();
  const isNew = find && !findPlayer(q), taken = find && draft.seats.some((s, k) => k !== i && s.name.trim().toLowerCase() === find);
  const note = taken ? t('seated') : isNew ? h(t('newOne', { x: q.trim() })) : menu.items.length ? '' : t(players().length ? 'allSeated' : 'nobody');
  const box = document.createElement('div');
  box.id = 'menu';
  box.innerHTML = `<ul id="menu-list" role="listbox" aria-label="${t('players')}">${menu.items.map((p, k) => `<li id="opt-${k}" role="option" data-opt="${k}" aria-disabled="${!!p.b}" aria-selected="false"><span>${h(p.name)}</span>${p.b ? `<small>${banText(p.b)}</small>` : p.here ? `<small>${t('here')}</small>` : ''}</li>`).join('')}</ul>${note ? `<p>${note}</p>` : ''}`;
  x.parentNode.append(box);
  x.setAttribute('aria-expanded', 'true');
  mark(x);
}
function mark(x) {
  document.querySelectorAll('#menu [data-opt]').forEach((o, k) => { o.setAttribute('aria-selected', k === menu.at); if (k === menu.at) o.scrollIntoView({ block: 'nearest' }); });
  if (menu.at >= 0) x.setAttribute('aria-activedescendant', 'opt-' + menu.at); else x.removeAttribute('aria-activedescendant');
}
function closeMenu() { $('menu')?.remove(); if (menu.i >= 0) $('seat-' + menu.i)?.setAttribute('aria-expanded', 'false'); menu.i = -1; }
function choose(k) {
  const p = menu.items[k], i = menu.i;
  if (!p || p.b) return;
  draft.seats[i].name = $('seat-' + i).value = p.name;
  keepDraft(); setupBits(); closeMenu();
  const next = draft.seats.findIndex((s, j) => j > i && !s.name.trim());
  if (next >= 0) $('seat-' + next).focus(); else $('seat-' + i).blur();
}
document.addEventListener('focusin', e => { if (e.target.dataset.in === 'seat') { e.target.select(); openMenu(e.target, ''); } });
document.addEventListener('focusout', e => { if (e.target.dataset?.in === 'seat') closeMenu(); });
document.addEventListener('pointerdown', e => { if (e.target.dataset.in === 'seat' && e.target === document.activeElement && !$('menu')) openMenu(e.target, ''); });
// Keep the field focused while the list is tapped or scrolled.
document.addEventListener('mousedown', e => { if (e.target.closest('#menu')) e.preventDefault(); });
document.addEventListener('click', e => { const o = e.target.closest('[data-opt]'); if (o) choose(+o.dataset.opt); });
document.addEventListener('keydown', e => {
  const x = e.target;
  if (x.dataset?.in !== 'seat') return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    if (!$('menu')) return openMenu(x, '');
    const d = e.key === 'ArrowDown' ? 1 : -1, n = menu.items.length;
    let k = menu.at < 0 && d < 0 ? n : menu.at;
    do k += d; while (menu.items[k]?.b);
    if (k >= 0 && k < n) { menu.at = k; mark(x); }
  } else if (e.key === 'Enter' && $('menu')) {
    e.preventDefault();
    const exact = findPlayer(x.value);
    if (menu.at >= 0) choose(menu.at);
    else if (x.value.trim() && !exact) { const i = menu.i, j = draft.seats.findIndex((s, k) => k > i && !s.name.trim()); closeMenu(); if (j >= 0) $('seat-' + j).focus(); }
  } else if (e.key === 'Escape') closeMenu();
});


/* ---------- Host console ---------- */
const nameOf = n => { const x = E.seat(S, n); return pname(x.p, x.name); };
const who = n => `${n} ${nameOf(n)}`;
const dead = n => !E.seat(S, n).alive;
function pad(act, on, off, extra = '') {
  return `<div class="pad">${S.seats.map(x => `<button id="${act}${extra}-${x.n}" data-act="do" data-t="${act}" data-n="${x.n}" ${act === 'shot' && !x.alive ? 'class="empty"' : ''} ${extra ? `data-by="${extra}"` : ''} aria-label="${h(act === 'shot' && !x.alive ? t('chairN', { n: x.n }) : who(x.n))}" title="${h(who(x.n))}" aria-pressed="${!!on(x.n)}" ${off(x.n) ? 'disabled' : ''}>${x.n}</button>`).join('')}</div>`;
}
const clock = () => `<div class="clock"><div id="time" role="timer"></div><div class="bar"><i id="bar"></i></div><div class="row"><button id="run" class="ghost" data-act="run">${t('run')}</button><button id="reset" class="ghost" data-act="reset">${t('reset')}</button></div></div>`;
const noteText = x => t(x.k, { ...x, x: (x.ns || []).join(', ') });

// Results and announcements get a screen of their own before the game moves on.
// They are not game steps, so saved games replay unchanged. seen: news key -> number of actions when it was passed.
const seen = new Map();
function newsNow() {
  if (!S || S.phase === 'over') return null;
  const r = E.rec(S), round = r.rounds.at(-1), b = S.ballot, sp = E.speaker(S), id = D.live.current.id;
  const make = (type, x = {}) => ({ ...x, type, key: [id, S.day, type, ...(x.key || [])].join() });
  const before = S.days[S.day - 2]?.night;
  if (S.phase === 'vote' && b.kind === 1 && b.i === 0 && !Object.keys(b.votes).length) return make('ballot', { key: b.cands });
  if (S.phase === 'debate' && S.qi === 0) return make('tie', { round });
  if (S.phase === 'raise' && !b.yes.length) return make('tie2', { round });
  if (S.phase === 'best' && !S.best.picks.length) return make('killed', { ns: [sp], key: [sp] });
  if (S.phase === 'lastword' && S.qi === 0) return E.seat(S, sp).out.how === 'voted' ? make('out', { ns: S.queue, round: r.raise ? null : round }) : S.best?.by === sp ? null : make('killed', { ns: [sp], key: [sp] });
  if (S.phase === 'speech' && S.day > 1 && S.turn === 0 && !r.noms.length && before && !before.killed) return make('miss');
  if (S.phase === 'speech' && S.day > 1 && S.turn === 0 && !r.noms.length && before?.both && before.killed) return make('both', { ns: [before.killed] });
  return null;
}
function news() { const x = newsNow(); return x && !seen.has(x.key) ? x : null; }
function bars(round) {
  const got = c => Object.values(round.votes).filter(v => v === c).length, max = Math.max(...round.cands.map(got));
  return `<div class="bars">${round.cands.map(c => `<div class="${got(c) === max ? 'top' : ''}"><b>${c}</b><span>${h(nameOf(c))}</span><i><u style="width:${got(c) / max * 100}%"></u></i><strong>${got(c)}</strong></div>`).join('')}</div>`;
}
const fate = (ns, how) => `<div class="fate ${how}">${ns.map(n => `<div><b>${n}</b><span>${h(nameOf(n))}</span>${how === 'killed' ? FX.HOLE : `<em>${t('stampVoted')}</em>`}</div>`).join('')}</div>`;
function newsStage(x) {
  const r = E.rec(S), end = S.winner ? `<p class="note">${t(S.winner === 'red' ? 'endsRed' : 'endsBlack')}</p>` : '';
  switch (x.type) {
    case 'ballot': return { p: t('announce'), t: count(S.ballot.cands.length, 'candidate'), body: `<ol class="announce">${S.ballot.cands.map(k => `<li><b>${k}</b><span>${h(nameOf(k))}</span><small>${t('byN', { n: r.noms.find(z => z.c === k && !z.gone).by })}</small></li>`).join('')}</ol>`, go: t('startVote') };
    case 'out': return { p: t('vote'), t: t(x.ns.length > 1 ? 'outTitles' : 'outTitle'), body: fate(x.ns, 'voted') + (x.round ? bars(x.round) : '') + end, go: t('goLast') };
    case 'tie': return { p: t('vote'), t: t('tieTitle'), body: bars(x.round), go: t('goDebate') };
    case 'tie2': return { p: t('revote'), t: t('tieTitle'), body: bars(x.round), go: t('goRaise') };
    case 'killed': return { p: t('morning'), t: t('killedTitle'), body: fate(x.ns, 'killed') + end, go: t(S.phase === 'best' ? 'goBest' : 'goLast') };
    case 'both': return { p: t('morning'), t: t('killedTitle'), body: fate(x.ns, 'killed') + `<p class="note">${t('bothSub')}</p>`, go: t('startDay', { n: S.day }) };
    case 'miss': return { p: t('morning'), t: t('missTitle'), body: `<p class="answer">${t('missSub')}</p>`, go: t('startDay', { n: S.day }) };
  }
}
const candList = (list, cur = -1, extra = () => '') => `<ol class="cands">${list.map((k, i) => `<li class="${i === cur ? 'cur' : ''}"><b>${k}</b> ${h(nameOf(k))}${extra(k, i)}</li>`).join('')}</ol>`;

// Said out loud when somebody has to go: who, why, and which vote it costs.
const goneWhy = how => t({ fouls: 'stampFouls', tech: 'stampTech', kick: 'stampKick', left: 'stampLeft' }[how]);
const goneBox = () => S.gone.length ? `<div class="gone" role="status">${S.gone.map(g => `<p><b>${h(who(g.n))}</b> ${goneWhy(g.how)}</p>`).join('')}<small>${[t('leaveSilent'), ...S.gone.filter(g => g.off).map(g => t('offDay', { n: g.off }))].join('. ')}</small></div>` : '';

function stage() {
  const r = E.rec(S), night = r.night, sp = E.speaker(S), b = S.ballot, after = S.queue.slice(S.qi + 1);
  switch (S.phase) {
    case 'meet': return { ic: 'mafia', p: '', t: t('meetTitle'), body: `${ui.hide ? '' : `<ul class="cands">${E.alive(S).filter(x => E.isBlack(x.role)).map(x => `<li>${h(who(x.n))}</li>`).join('')}</ul>`}${clock()}`, go: E.holder(S, 'sheriff').alive ? t('goWave') : t('startDay', { n: 1 }) };
    case 'wave': return { ic: 'sheriff', p: '', t: t('waveTitle'), body: `${ui.hide ? '' : `<p class="answer">${h(who(E.holder(S, 'sheriff').n))}</p>`}${clock()}`, go: t('startDay', { n: 1 }) };
    case 'speech': {
      const mine = r.noms.find(x => x.by === sp && !x.gone), rest = S.order.slice(S.turn + 1).filter(n => !dead(n)), on = E.cands(S);
      return { p: t('speech'), t: who(sp), body: `${E.muted(S, sp) ? `<p class="note">${t('silent')}</p>` : clock()}`, side: `${E.noVote(S) ? S.gone.some(g => g.off === S.day) ? '' : `<p class="note">${t('offDay', { n: S.day })}</p>` : `<div class="ask"><p>${t('nominate')}</p>${pad('nom', n => mine?.c === n, n => dead(n) || !!mine || on.includes(n))}</div>
        <div class="ask onvote"><p>${t('onVote')}</p>${on.length ? candList(on) : `<span>${t('nobodyOn')}</span>`}</div>`}`,
        go: rest.length ? t('next', { x: who(rest[0]) }) : t(!E.noVote(S) && on.length > (S.day === 1 ? 1 : 0) ? 'toVote' : 'toNight') };
    }
    case 'vote': {
      const c = b.cands[b.i], last = b.i === b.cands.length - 1, got = k => Object.values(b.votes).filter(v => v === k).length;
      const left = E.alive(S).filter(x => !b.votes[x.n]).length;
      return { p: t(b.kind === 2 ? 'revote' : 'vote'), t: t('against', { x: who(c) }), body: `${candList(b.cands, b.i, (k, i) => i < b.i ? `: ${got(k)}` : '')}<p class="big-n">${last ? left : got(c)}</p>${last ? `<p>${t('restGo')}</p>` : ''}`, side: last ? '' : `<div class="ask"><p>${t('tapHands')}</p>${pad('vote', n => b.votes[n] === c, n => dead(n) || (b.votes[n] && b.votes[n] !== c))}</div>`,
        go: last ? t('count') : t('next', { x: who(b.cands[b.i + 1]) }) };
    }
    case 'debate': return { p: t('debate'), t: who(sp), body: clock(), go: after.length ? t('next', { x: who(after[0]) }) : t('revote') };
    case 'raise': {
      const n = E.alive(S).length;
      return { p: t('tieWord'), t: t('raiseTitle', { x: b.cands.join(', ') }), body: `<p class="big-n">${t('ofN', { a: b.yes.length, b: n })}</p><p>${t('needed', { n: Math.floor(n / 2) + 1 })}</p>`, side: `<div class="ask"><p>${t('raiseTap')}</p>${pad('raise', k => b.yes.includes(k), dead)}</div>`, go: t(b.sure || b.yes.length > n / 2 ? 'leaveAll' : 'stayAll') };
    }
    case 'lastword': return { p: t('lastword'), t: who(sp), body: clock() + (S.winner ? `<p class="note">${t(S.winner === 'red' ? 'endsRed' : 'endsBlack')}</p>` : ''),
      go: after.length ? t('next', { x: who(after[0]) }) : S.after === 'over' ? t('endGame') : S.after === 'night' ? t('toNight') : t('startDay', { n: S.day }) };
    case 'best': return { p: t('bestguess'), t: who(sp), body: clock(), side: `<div class="ask"><p>${t('suspects')}: ${S.best.picks.length}/3</p>${pad('best', n => S.best.picks.includes(n), n => n === sp || (S.best.picks.length >= 3 && !S.best.picks.includes(n)))}</div>`, go: t('goLast') };
    case 'mafia': {
      const team = night.team || E.alive(S).filter(x => E.isBlack(x.role)).map(x => x.n), sh = night.shots, any = team.some(n => sh[n]), same = team.every(n => sh[n] && sh[n] === sh[team[0]]);
      return { ic: 'mafia', p: '', t: t('shoots'), body: `<div class="ask"><p>${t('allShoot')}</p>${pad('shot', n => same && sh[team[0]] === n, () => night.both)}</div>
        ${team.length > 1 ? `<details data-keep="differ" ${any && !same ? 'open' : ''}><summary>${t('differ')}</summary>${team.map(m => `<div class="ask"><p>${h(t('shootsAt', { x: who(m) }))}</p>${pad('shot', n => sh[m] === n, () => night.both, m)}</div>`).join('')}</details>` : ''}
        <p class="answer">${same ? h(t(dead(sh[team[0]]) && !night.both ? 'chair' : 'hit', { x: who(sh[team[0]]), n: sh[team[0]] })) : any ? `${t('miss')}${team.every(n => sh[n]) ? '' : `<small>${t('holdFire', { x: team.filter(n => !sh[n]).join(', ') })}</small>`}` : t('noShot')}</p>`, go: t('donWakes') };
    }
    case 'don': case 'sheriff': {
      const don = S.phase === 'don', me = E.holder(S, S.phase), k = night[S.phase], yes = k && (don ? E.seat(S, k).role === 'sheriff' : E.isBlack(E.seat(S, k).role));
      return { ic: S.phase, p: who(me.n), t: t(don ? 'donAsk' : 'sheriffAsk'), body: clock() + (me.alive ? '' : `<p class="note">${t('roleOut')}</p>`), side: me.alive ? `<div class="ask">${pad('check', n => k === n, () => !!k)}</div><div class="flip ${k ? 'open' : ''}"><div><span class="back">?</span><span class="face ${yes ? don ? 'star' : 'gun' : don ? 'none' : 'heart'}">${k ? `${yes ? icon(don ? 'sheriff' : 'mafia') : don ? '' : icon('citizen')}<b>${k}: ${t(yes ? 'yes' : 'no')}</b>` : ''}</span></div></div>` : '', go: (me.alive && !k ? t('noCheck') + ' ' : '') + t(don ? 'sheriffWakes' : 'morningComes') };
    }
  }
}
/* The host's notes: { seat: { round: { t: text, one note per line } } }. Round 0 is the opening night. Written during the game, put away, and shown with the points.
   They are not game steps, so Undo and the rules never touch them. r and b (seats called citizens or mafia) exist only in games noted with the first version. */
const roundName = d => t(+d ? 'day' : 'night', { n: d });
function setNote(n, d, text) {
  const all = D.live.current.notes || {}, old = { r: [], b: [], ...all[n]?.[d] }, x = { ...old, t: text.trim() }, mine = { ...all[n] };
  if (x.t || x.r.length || x.b.length) mine[d] = x; else delete mine[d];
  const notes = { ...all, [n]: mine }; if (!Object.keys(mine).length) delete notes[n];
  writeLive({ notes });
}
// Puts away what is being typed. Also called when the game moves on, so nothing typed is ever lost.
function keepNote() {
  const n = ui.note, x = (ui.noteText || '').trim(), d = n && S && (E.opening(S) ? 0 : S.day); ui.note = 0; ui.noteText = '';
  if (!n || !x || !D.live.current) return false;
  const old = D.live.current.notes?.[n]?.[d]?.t; setNote(n, d, old ? old + '\n' + x : x); toast(t('noteKept', { x: who(n) })); return true;
}
const noteBox = n => `<div class="notebox"><p><b>${icon('pen')} ${h(who(n))}</b></p><textarea id="note-text" data-in="note" rows="4" maxlength="500" placeholder="${t('noteText')}" aria-label="${h(t('noteFor', { x: who(n) }))}">${h(ui.noteText || '')}</textarea>
  <div class="row"><button id="note-add" data-act="noteAdd">${t('noteAdd')}</button><button id="note-no" class="ghost" data-act="noteNo">${t('cancel')}</button></div></div>`;
// One player's notes from every round together. While points are being given they can still be corrected.
function noteLines(mine, s, n, edit) {
  const say = (list, k) => list?.length ? `<span class="says ${k}">${icon(k)} ${list.map(c => `${c} ${E.isBlack(E.seat(s, c).role) === (k === 'mafia') ? '✓' : '✗'}`).join(', ')}</span>` : '';
  return Object.keys(mine).sort((a, b) => a - b).map(d => { const x = mine[d]; return `<div class="round"><b>${roundName(d)}</b><div>${say(x.r, 'citizen')}${say(x.b, 'mafia')}${edit ? `<textarea id="noted-${n}-${d}" data-in="noted" data-n="${n}" data-d="${d}" rows="${x.t.split('\n').length}" maxlength="2000" aria-label="${h(t('noteFor', { x: who(n) }))}, ${roundName(d)}">${h(x.t)}</textarea>` : `<p>${h(x.t)}</p>`}</div></div>`; }).join('');
}
function seatCard(x) {
  const r = E.rec(S), chips = [], nom = r.noms.find(k => k.c === x.n && !k.gone), day = !E.isNight(S);
  if (x.alive && x.muteDay >= S.day) chips.push(`<span class="chip warn">${t('muted')}</span>`);
  if (day && nom && x.alive) chips.push(`<span class="chip on">${t('isOn')} <small>${t('byN', { n: nom.by })}</small></span>`);
  const round = S.ballot?.votes ? { votes: S.ballot.votes } : r.rounds.at(-1);
  if (day && round?.votes[x.n]) chips.push(`<span class="chip" title="${h(t('against', { x: round.votes[x.n] }))}">${icon('hand')}${round.votes[x.n]}</span>`);
  if (!ui.hide) for (const d of S.days) for (const k of ['don', 'sheriff']) if (d.night?.[k] === x.n) {
    const y = k === 'don' ? x.role === 'sheriff' : E.isBlack(x.role), l = t('checked', { x: t(k), n: d.day, y: t(y ? 'yes' : 'no') });
    chips.push(`<span class="chip chk" title="${l}" aria-label="${l}">${icon(k)}${d.day} ${y ? '✓' : '✗'}</span>`);
  }
  const how = x.out && (E.REMOVED.includes(x.out.how) ? 'fouls' : x.out.how), stamp = x.out && (how === 'fouls' ? goneWhy(x.out.how) : t(how === 'voted' ? 'stampVoted' : 'stampKilled'));
  const guns = S.phase === 'mafia' ? Object.values(r.night.shots).filter(n => n === x.n).length : 0;
  const aimed = E.isNight(S) && (S.phase === 'mafia' ? guns > 0 : r.night?.[S.phase] === x.n);
  return `<div id="s-${x.n}" class="seat ${aimed ? S.phase === 'mafia' ? 'aim' : 'scan' : ''} ${x.out ? 'by-' + how : ''} ${ui.hide ? '' : E.isBlack(x.role) ? 'black' : 'red'} ${E.speaker(S) === x.n ? 'now' : ''} ${x.alive ? '' : 'out'}" style="grid-area:s${x.n}">${x.out?.how === 'killed' ? `<span class="hole" aria-hidden="true">${FX.HOLE}</span>` : ''}<div class="top"><span class="no">${x.n}</span>${aimed ? `<span class="sight" ${guns ? `role="img" aria-label="${t('gunsOn', { n: guns })}"` : 'aria-hidden="true"'}>${guns ? icon('mafia').repeat(guns) : icon('aim')}</span>` : ''}<span class="who" title="${h(pname(x.p, x.name))}">${h(pname(x.p, x.name))}</span>${E.speaker(S) === x.n && !news() ? '<span class="talk" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' : ''}<button class="pen ${D.live.current.notes?.[x.n] ? 'on' : ''}" id="note-${x.n}" data-act="note" data-n="${x.n}" aria-pressed="${ui.note === x.n}" title="${t('note')}" aria-label="${h(t('noteFor', { x: who(x.n) }))}">${icon('pen')}</button>${ui.hide ? '' : `<span class="mark" title="${t(x.role)}">${icon(x.role)}</span>`}</div>
    ${chips.length ? `<div class="chipset">${chips.join('')}</div>` : ''}
    ${stamp ? `<div class="stamp ${how}">${stamp}<small>${t(x.out.how === 'killed' ? 'night' : 'day', { n: x.out.day })}</small></div>` : S.phase === 'over' ? '' : `<button class="fouls" id="foul-${x.n}" data-act="do" data-t="foul" data-n="${x.n}" aria-label="${h(t('foulFor', { x: who(x.n) }))}, ${count(x.fouls, 'foul')}"><span>${t('foul')}</span>${[1, 2, 3, 4].map(i => `<i class="${x.fouls >= i ? 'on' : ''}"></i>`).join('')}</button><div class="penal"><button class="fouls tech" id="tech-${x.n}" data-act="do" data-t="tech" data-n="${x.n}" title="${t('techFull')}" aria-label="${h(t('techFor', { x: who(x.n) }))}, ${x.tech}/2"><span>${t('tech')}</span>${[1, 2].map(i => `<i class="${x.tech >= i ? 'on' : ''}"></i>`).join('')}</button><button class="kick" id="kick-${x.n}" data-act="kick" data-n="${x.n}" title="${t('kickBtn')}" aria-label="${h(t('qKick', { x: who(x.n) }))}">✕</button></div>`}</div>`;
}
function hostView(live) {
  const drop = `<div class="dropgame"><button id="drop" data-act="discard">${t('discard')}</button><span class="small mute">${t('discardHint')}</span></div>`; // acts on the whole game, so it stays apart from the game's own buttons
  if (S.phase === 'over') return `<div class="verdict ${S.winner}">${icon(S.winner === 'red' ? 'citizen' : 'mafia')}<h1>${t(S.winner + 'Win')}</h1><div class="team">${S.seats.filter(x => E.isBlack(x.role) === (S.winner === 'black')).map(x => `<span>${icon(x.role)}${h(pname(x.p, x.name))}</span>`).join('')}</div><div class="row"><button id="save" class="main" data-act="saveGame">${t('saveGame')}</button><button id="undo" class="ghost" data-act="undo">${t('undo')}</button></div></div>
    <section><h2>${t('points')}</h2>${scoreTable(S, live.adj, cfg(), true, '', null, live.notes)}</section>${fold('protocol', t('protocol'), protocol(S))}${drop}`;
  const x = news(), st = x ? newsStage(x) : stage(), night = E.isNight(S), dark = night || ['killed', 'both', 'miss'].includes(x?.type);
  // The table fills the screen on a laptop; what is needed less often has its own page.
  const pages = [['table', t('table')], ...(ui.hide ? [] : [['points', t('points')]]), ['menu', t('menu')]], bar = tabs('play', pages, ui.play);
  if (ui.play === 'points') return `${bar}<h1>${t('points')}</h1>${scoreTable(S, live.adj, cfg(), true, '', null, live.notes)}`;
  if (ui.play === 'menu') return `${bar}<div class="gamemenu"><h1>${t('menu')}</h1><div class="row"><button id="hide" data-act="hide">${t(ui.hide ? 'show' : 'hide')}</button>${night || ['lastword', 'best'].includes(S.phase) ? '' : `<button id="skip" data-act="do" data-t="skip">${t('skip')}</button>`}</div>
      <h3>${t('endEarly')}</h3><div class="row"><button id="endr" data-act="do" data-t="end" data-w="red">${t('endRed')}</button><button id="endb" data-act="do" data-t="end" data-w="black">${t('endBlack')}</button></div><p class="small mute keys">${t('keys')}</p>${drop}</div>`;
  return `${bar}<div class="table"><div class="console ${dark ? 'night' : ''} ${x ? 'news' : ''}"><div class="stage"><strong>${t(night || x?.type === 'killed' && S.after === 'over' ? 'night' : 'day', { n: E.opening(S) ? 0 : S.day })}</strong><span>${h(st.p)}</span></div>${goneBox()}<div class="mid"><div class="half">${st.ic ? `<div class="big">${icon(st.ic)}</div>` : ''}<h1>${h(st.t)}</h1>${S.note && !x ? `<p class="note">${noteText(S.note)}</p>` : ''}${st.body}</div>${ui.note ? `<div class="half">${noteBox(ui.note)}</div>` : st.side ? `<div class="half">${st.side}</div>` : ''}</div>
      <div class="last"><button id="next" class="main" data-act="${x ? 'ack' : 'do'}" data-t="next">${h(st.go)}</button><button id="undo" class="ghost" data-act="undo" ${live.actions.length || seen.size ? '' : 'disabled'}>↶ ${t('undo')}</button></div></div>${S.seats.map(seatCard).join('')}</div>
    <section class="under"><h2>${t('protocol')}</h2>${protocol(S, ui.hide)}</section>`;
}
function protocol(s, hide) {
  const black = n => E.isBlack(E.seat(s, n).role), mark = y => y ? '✓' : '✗';
  const rows = s.days.filter(Boolean).map(d => {
    const rounds = d.rounds.map(r => `<div>${r.cands.map(c => t('votedFor', { n: `<b>${c}</b>`, x: Object.keys(r.votes).filter(k => r.votes[k] === c).join(', ') || t('none') })).join('<br>')}</div>`);
    if (d.raise) rounds.push(`<div>${t('all4', { x: `${d.raise.yes.join(', ') || t('none')} ${mark(d.raise.out)}` })}</div>`);
    const n = d.night, done = n && (s.days[d.day] || s.phase === 'over'), idle = done && n.team ? n.team.filter(k => !n.shots[k]) : [], sh = n ? Object.entries(n.shots).filter(x => x[1]) : [];
    return `<tr><td><b>${d.day}</b></td><td>${d.noms.map(x => t('nomBy', { n: `<b>${x.c}</b>`, by: x.by })).join('<br>')}</td><td>${rounds.join('')}${s.off.includes(d.day) ? t('voteOff') : ''}</td><td>${d.left.map(x => `<b>${x.n}</b>${E.REMOVED.includes(x.how) ? ` (${goneWhy(x.how)})` : ''}`).join(' ')}</td>
      ${hide ? '' : `<td>${[...new Set(sh.map(x => x[1]))].map(c => t('shotAt', { n: `<b>${c}</b>`, x: sh.filter(x => x[1] === c).map(x => x[0]).join(', ') })).concat(idle.length ? t('holdFire', { x: idle.join(', ') }) : []).join('<br>')}</td><td>${n?.don ? `${n.don} ${mark(E.seat(s, n.don).role === 'sheriff')}` : done ? '–' : ''}</td><td>${n?.sheriff ? `${n.sheriff} ${mark(black(n.sheriff))}` : done ? '–' : ''}</td>`}<td>${n?.killed ? `<b class="bad">${n.killed}</b>` : s.days[d.day] || s.phase === 'over' && n ? t('miss') : ''}</td></tr>`;
  });
  return `<table class="stack"><thead><tr>${['colDay', 'colNom', 'colVotes', 'colOut', ...(hide ? [] : ['colShots', 'don', 'sheriff']), 'colKilled'].map(k => `<th>${t(k)}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>
    ${s.best ? `<p>${t('best', { n: s.best.by, x: s.best.picks.join(', ') || t('none') })}</p>` : ''}`;
}
function logText(l) {
  if (l.k === 'tally') return t('tally', { x: l.got.map(([c, v]) => `${c} (${v})`).join(', ') });
  if (l.k === 'foul') return t('foulLog', l);
  if (l.k === 'removed') return `${l.n}: ${goneWhy(l.how)}`;
  if (l.k === 'wins' || l.k === 'endedBy') return t(l.w + 'Win');
  return t(l.k, { ...l, x: l.ns ? l.ns.join(', ') || t('none') : '' });
}
function scoreTable(s, adj, c, edit, gid = '', src, notes) {
  const cell = (r, k) => edit ? `<input id="${k}${gid}-${r.n}" type="number" step="0.1" min="0" inputmode="decimal" data-in="adj" data-k="${k}" data-n="${r.n}" data-g="${gid}" value="${r[k] || ''}" placeholder="0" aria-label="${t(k)}, ${r.n}">` : r[k] ? num(r[k]) : '';
  return `<table class="stack score"><thead><tr>${['colSeat', 'pick', 'colRole', 'colResult', 'bestguess', 'bonus', 'pen', 'total'].map(k => `<th>${t(k)}</th>`).join('')}</tr></thead><tbody>${E.score(s, adj, c, src).map(r => `<tr><td><b>${r.n}</b></td><td>${h(pname(r.p, r.name))}</td><td>${badge(r.role)}</td><td>${s.winner ? `${t(r.win ? 'won' : 'lost')}: ${num(r.base)}` : ''}</td><td>${r.first ? `${num(r.best)} (${r.hits}/3)` : ''}</td><td>${cell(r, 'bonus')}</td><td>${cell(r, 'pen')}</td><td><b id="total${gid}-${r.n}">${num(r.total)}</b></td></tr>${notes?.[r.n] ? `<tr class="notes"><td></td><td colspan="7">${noteLines(notes[r.n], s, r.n, edit && !gid)}</td></tr>` : ''}`).join('')}</tbody></table>`;
}

/* ---------- Rating ---------- */
// Seasons are opened and ended by the club, one open at a time. A game belongs to the season that was open when it was saved.
const seasons = () => Object.entries(D.seasons).map(([id, s]) => ({ ...s, id })).sort((x, y) => !!x.end - !!y.end || y.openedAt - x.openedAt);
const openSeason = () => seasons().find(s => !s.end);
const seasonGames = id => games().filter(g => g.season === id);
const homeless = () => games().filter(g => !D.seasons[g.season]);
function inPeriod(g) {
  if (ui.period === 'dates') return (!ui.from || g.date >= ui.from) && (!ui.to || g.date <= ui.to);
  return ui.period === 'all' || g.season === ui.period;
}
// An evening is in a season through its games; one with only a check-in goes by the season's dates.
function dayInPeriod(d) {
  const s = D.seasons[ui.period], played = games().filter(g => g.date === d);
  if (!s) return inPeriod({ date: d });
  return played.length ? played.some(inPeriod) : d >= s.start && (!s.end || d <= s.end);
}
function fixPeriod() {
  const now = openSeason()?.id;
  if (now && ui.term !== now) { ui.term = now; ui.period = now; } // a new season is shown at once, then the choice is yours
  if (!['all', 'dates'].includes(ui.period) && !D.seasons[ui.period]) ui.period = openSeason()?.id || 'all'; }
function periodPick() {
  const list = [...seasons().map(s => [s.id, h(s.name)]), ['all', t('all')], ['dates', t('dates')]];
  return `<select id="period" data-in="period" aria-label="${t('period')}">${list.map(([k, l]) => `<option value="${k}" ${k === ui.period ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
}
const AWARDS = ['mvp', 'citizen', 'sheriff', 'mafia', 'don', 'killed'];
const periodDates = () => ui.period === 'dates' ? `<div class="row"><label>${t('from')}<input id="p-from" type="date" data-in="from" value="${h(ui.from || '')}"></label><label>${t('to')}<input id="p-to" type="date" data-in="to" value="${h(ui.to || '')}"></label></div>` : '';
function awardsView(set) {
  const all = E.awards(set), link = x => `<button class="link" data-act="player" data-id="${x.p}">${h(pname(x.p))}</button>`;
  return `<div class="awards">${AWARDS.map(k => {
    const list = all[k].filter(x => D.players[x.p]), top = list.filter(x => x.v === list[0].v), rest = list.slice(top.length, 3), val = v => k === 'killed' ? '×' + v : '+' + num(v);
    return `<div class="award ${k === 'mvp' ? 'mvp' : k === 'mafia' || k === 'don' || k === 'killed' ? 'black' : 'red'}"><h3>${ICONS[k] ? icon(k) : ''}${t('aw_' + k)}</h3><div class="win">${top.length ? `<div>${top.slice(0, 4).map(link).join(', ')}${top.length > 4 ? ' …' : ''}</div><b>${val(top[0].v)}</b>` : '–'}</div>${rest.length ? `<p>${rest.map(x => `${link(x)} ${val(x.v)}`).join(', ')}</p>` : ''}</div>`;
  }).join('')}</div><p class="small mute">${t('awHint')}</p>`;
}
// One evening's awards: the MVP large, the rest as a short list.
function eveAwards(set) {
  const all = E.awards(set), link = x => `<button class="link" data-act="player" data-id="${x.p}">${h(pname(x.p))}</button>`, val = (k, v) => k === 'killed' ? '×' + v : '+' + num(v);
  const [mvp, ...rest] = AWARDS.map(k => { const list = all[k].filter(x => D.players[x.p]), top = list.filter(x => x.v === list[0].v); return { k, top, next: list.slice(top.length, 3) }; }), names = l => l.slice(0, 4).map(link).join(', ') + (l.length > 4 ? ' …' : ''), after = x => x.next.length ? `<small>${x.next.map(z => `${link(z)} ${val(x.k, z.v)}`).join(', ')}</small>` : '';
  return `<div class="prizes"><div class="best">${mvp.top.length ? avatar(D.players[mvp.top[0].p].name) : icon('crown')}<div><span>${t('aw_mvp')}</span><b>${mvp.top.length ? names(mvp.top) : '–'}</b>${after(mvp)}</div>${mvp.top.length ? `<strong>${val('mvp', mvp.top[0].v)}</strong>` : ''}</div>
    <ul>${rest.map(x => `<li class="${['mafia', 'don', 'killed'].includes(x.k) ? 'blk' : ''}"><i>${icon(ICONS[x.k] ? x.k : 'skull')}</i><span>${t('aw_' + x.k)}</span><b>${x.top.length ? names(x.top) : '–'}</b>${after(x)}<strong>${x.top.length ? val(x.k, x.top[0].v) : ''}</strong></li>`).join('')}</ul></div><p class="small mute">${t('awHint')}</p>`;
}
const roleAvg = x => x.g ? (x.pts / x.g).toFixed(2) : '–';
const COLS_BY = { // [key, text, value, format, role group]
  main: [['pts', 'pts', x => x.pts, num], ['g', 'g', x => x.g], ['w', 'w', x => x.w], ['l', 'l', x => x.l], ['wr', 'wr', x => x.wr, pct], ['part', 'part', x => x.part, pct]],
  roles: ROLES.flatMap(r => [[r + 'A', 'ravg', x => x[r].g ? x[r].pts / x[r].g : null, x => roleAvg(x[r]), r], [r + 'G', 'g', x => x[r].g, null, r], [r + 'W', 'w', x => x[r].w, null, r]]),
  extra: [['bonus', 'bonus', x => x.bonus, num], ['best', 'bestPts', x => x.best, num], ['first', 'first', x => x.first], ['pen', 'pen', x => x.pen, num], ['fouls', 'fouls', x => x.fouls], ['tech', 'techCol', x => x.tech], ['kicks', 'kicks', x => x.kicks]]
};
const AVG = ['avg', 'avg', x => x.avg, x => x.avg.toFixed(2)];
const ALL_COLS = [AVG, ...Object.values(COLS_BY).flat()];
const show = (c, x) => c[3] ? c[3](c[3] === num || c[3] === pct ? c[2](x) : x) : c[2](x);
function ratingData() {
  const set = games().filter(inPeriod), limit = cfg().share / 100;
  const get = ui.sort === 'name' ? x => x.name.toLowerCase() : (ALL_COLS.find(c => c[0] === ui.sort) || AVG)[2];
  const cmp = (a, b) => { const p = get(a), q = get(b); if (p === null || q === null) return (p === null) - (q === null) || b.avg - a.avg; /* never played the role: always last */ return (p < q ? -1 : p > q ? 1 : 0) * ui.dir || b.avg - a.avg || b.pts - a.pts || a.name.localeCompare(b.name); };
  const rows = E.stats(players(), set).filter(x => x.g).sort(cmp);
  return { set, top: rows.filter(x => x.part > limit), low: rows.filter(x => !(x.part > limit)) };
}
const podium = top => top.length ? `<div class="podium">${top.map((x, i) => `<div class="p${i + 1}">${i ? '' : icon('crown')}${avatar(x.name, i ? 'm' : 'l')}<button class="link" data-act="player" data-id="${x.id}">${h(x.name)}</button><span>${x.avg.toFixed(2)}</span><small>${count(x.g, 'game')}</small><b>${i + 1}</b></div>`).join('')}</div>` : '';
// Wins in a row up to now, and the longest run ever. Games come newest first.
function streaks(list) {
  const out = {};
  for (const g of list) for (const r of g.rows) { const x = out[r.p] ||= { now: 0, best: 0, run: 0, hot: true }; if (r.win) { x.run++; if (x.hot) x.now++; x.best = Math.max(x.best, x.run); } else { x.run = 0; x.hot = false; } }
  return out;
}
const hot = x => x?.now >= 3 ? ` <span class="hot" title="${t('hotTitle', { n: x.now })}">${icon('flame')}${x.now}</span>` : '';
function ratingView() {
  const { set, top, low } = ratingData(), red = set.filter(g => g.winner === 'red').length, black = set.length - red;
  const aw = ui.cols === 'awards';
  if (!aw && !COLS_BY[ui.cols]) ui.cols = 'main';
  const stars = !aw && ui.cols === 'main' ? E.stats(players(), set).filter(x => x.g && x.part > cfg().share / 100).sort((x, y) => y.avg - x.avg || y.pts - x.pts).slice(0, 3) : [];
  const head = `<div class="hall ${stars.length ? '' : 'low'}"><div class="brand"><img src="logo.webp" alt="" width="150" height="150"><div><h1>${t('rating')}</h1>${set.length ? `<p>${count(set.length, 'game')}, ${count(new Set(set.map(g => g.date)).size, 'evening')}</p>` : ''}</div></div>${podium(stars)}</div>`;
  if (!games().length) return `${head}<p class="mute">${t('noGames')}</p>${canEdit ? `<p><a class="btn" href="#game">${t('firstTable')}</a></p>` : ''}`;
  const cols = [AVG, ...(COLS_BY[ui.cols] || [])], arrow = k => ui.sort === k ? (ui.dir < 0 ? ' ↓' : ' ↑') : '', aria = k => ui.sort === k ? `aria-sort="${ui.dir < 0 ? 'descending' : 'ascending'}"` : '', edge = c => c[4] && c[0].endsWith('A') ? 'edge' : '';
  const run = streaks(games());
  const tr = (x, i, below) => `<tr class="${below ? 'below' : ''}"><td>${below ? '' : i + 1}</td><td class="name"><span class="who3">${avatar(x.name)}<button class="link" data-act="player" data-id="${x.id}">${h(x.name)}</button>${hot(run[x.id])}</span></td>${cols.map(c => `<td class="${c === AVG ? 'avg' : c[1] === 'ravg' ? 'ravg' : ''} ${edge(c)}">${show(c, x)}</td>`).join('')}</tr>`;
  const need = Math.floor(set.length * cfg().share / 100 + 1e-9) + 1;
  return `${head}<div class="row between">${tabs('cols', [['main', t('main')], ['roles', t('roles')], ['extra', t('extra')], ['awards', t('awards')]], ui.cols)}<div class="row">${periodPick()}${aw ? '' : `<button id="copy" data-act="copy">${t('copyTable')}</button>`}</div></div>
    ${periodDates()}
    ${!set.length ? `<p class="mute">${t('noGames')}</p>` : aw ? awardsView(set) : `<div class="split">${red ? `<div class="r" style="flex:${red} 1 0">${icon('citizen')} <span class="wide-only">${t('redWins')}</span><span class="phone-only">${t('red')}</span>: ${red}</div>` : ''}${black ? `<div class="b" style="flex:${black} 1 0"><span class="wide-only">${t('blackWins')}</span><span class="phone-only">${t('black')}</span>: ${black} ${icon('mafia')}</div>` : ''}</div>
    <div class="scroll"><table class="rating"><thead>${ui.cols === 'roles' ? `<tr><th class="group"></th><th class="group name"></th><th class="group"></th>${ROLES.map(r => `<th class="group edge" colspan="3">${badge(r)}</th>`).join('')}</tr>` : ''}
      <tr><th>#</th><th class="name" ${aria('name')}><button id="sort-name" data-act="sort" data-k="name">${t('pick')}${arrow('name')}</button></th>${cols.map(c => `<th class="${edge(c)}" ${aria(c[0])}><button id="sort-${c[0]}" data-act="sort" data-k="${c[0]}">${t(c[1])}${arrow(c[0])}</button></th>`).join('')}</tr></thead>
      <tbody>${top.map((x, i) => tr(x, i)).join('')}<tr class="cut"><td colspan="${cols.length + 2}"><span>${need > set.length ? t('noLine') : t('line', { x: count(need, 'game') })}</span></td></tr>${low.map((x, i) => tr(x, i, true)).join('')}</tbody></table></div>`}`;
}

/* ---------- Players and attendance ---------- */
function evenings(list = games(), until = '9') {
  const m = {};
  for (const g of list) for (const r of g.rows) { (m[g.date] ||= {})[r.p] = (m[g.date][r.p] || 0) + 1; }
  for (const v of Object.values(D.visits)) if (v.date < until) { (m[v.date] ||= {})[v.p] ||= 0; }
  return m;
}
function attendanceOf(id, ev) { const d = Object.keys(ev), came = d.filter(k => id in ev[k]).length; return { came, of: d.length, part: d.length ? came / d.length : 0 }; }
// Sorting shared by the player list and attendance: names start A to Z, numbers start highest first, ties go by name.
const byPlayer = get => (a, b) => { const k = ui.psort, p = k === 'name' ? 0 : get(a, k), q = k === 'name' ? 0 : get(b, k); return (p - q) * ui.pdir || a.name.localeCompare(b.name, I18N.lang) * (k === 'name' ? ui.pdir : 1); };
const sortHead = (k, label, cls = '') => { const on = ui.psort === k; return `<th class="sortable ${cls}" ${on ? `aria-sort="${ui.pdir < 0 ? 'descending' : 'ascending'}"` : ''}><button id="psort-${k}" data-act="psort" data-k="${k}">${label}${on ? (ui.pdir < 0 ? ' ↓' : ' ↑') : ''}</button></th>`; };
const playerTabs = () => tabs('sub', [['players', t('list')], ['numbers', t('numbers')], ['attendance', t('attendance')]], ui.tab);
function attendanceView() {
  const ev = evenings(), dates = Object.keys(ev).filter(dayInPeriod).sort().reverse(), inside = Object.fromEntries(dates.map(d => [d, ev[d]]));
  if (!['name', 'came'].includes(ui.psort)) { ui.psort = 'came'; ui.pdir = -1; }
  // Streaks count evenings in a row, inside the chosen period.
  const best = id => { let run = 0, top = 0; for (const d of dates) { run = id in ev[d] ? run + 1 : 0; top = Math.max(top, run); } return top; };
  const all = players().map(p => ({ ...p, a: attendanceOf(p.id, inside), run: best(p.id) })), list = all.filter(p => p.a.came).sort(byPlayer(p => p.a.part)), away = all.length - list.length;
  const known = d => Object.keys(ev[d]).filter(id => D.players[id]).length;
  const top = (get, min) => { const m = Math.max(0, ...list.map(get)), who = list.filter(p => get(p) === m); return m >= min ? [h(who[0].name) + (who.length > 1 ? ` +${who.length - 1}` : ''), m] : ['–', 0]; };
  const loyal = top(p => p.a.came, 1), streak = top(p => p.run, 2);
  const box = (n, came) => n ? `<span class="day g${Math.min(n, 4)}">${n}</span>` : came ? '<span class="day came">✓</span>' : '<span class="day"></span>';
  return `<h1>${t('players')}</h1><div class="row between">${playerTabs()}<div class="row">${periodPick()}${canEdit && !ui.check ? `<button id="check" class="go" data-act="check">${t('checkIn')}</button>` : ''}</div></div>${periodDates()}
    ${canEdit && ui.check ? checkIn(ev) : ''}
    ${!dates.length ? `<p class="mute">${t('noEvenings')}</p>` : `<div class="facts"><div><b>${dates.length}</b>${count(dates.length, 'evening').split(' ')[1]}</div><div><b>${Math.round(dates.reduce((n, d) => n + known(d), 0) / dates.length)}</b>${t('perEvening')}</div><div class="who2"><b>${loyal[0]}</b>${t('loyal', { a: loyal[1], b: dates.length })}</div><div class="who2"><b>${streak[0]}</b>${t('streak', { n: streak[1] })}</div></div>
    <div class="legend"><span>${[1, 2, 3, 4].map(n => box(n)).join('')} ${t('lgGames')}</span><span>${box(0, true)} ${t('lgCame')}</span><span>${box(0)} ${t('lgAway')}</span></div>
    <div class="scroll"><table class="grid"><thead><tr>${sortHead('name', t('pick'), 'name')}${sortHead('came', t('cameHead'))}${dates.map(d => { const l = `${showDay(d, { day: 'numeric', month: 'short' })}<small>${count(known(d), 'player')}</small>`; return `<th class="date">${canEdit ? `<button id="day-${d}" data-act="check" data-d="${d}" title="${t('checkIn')}">${l}</button>` : l}</th>`; }).join('')}</tr></thead>
      <tbody>${list.map(p => `<tr><td class="name"><span class="who3">${avatar(p.name)}<button class="link" data-act="player" data-id="${p.id}">${h(p.name)}</button></span></td><td class="share"><b>${pct(p.a.part)}</b><small>${t('ofN', { a: p.a.came, b: dates.length })}</small></td>${dates.map(d => { const n = ev[d][p.id], came = n !== undefined; return `<td title="${h(p.name)}, ${showDay(d)}: ${n ? count(n, 'game') : t(came ? 'lgCame' : 'lgAway')}">${box(n, came)}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>
    ${away ? `<p class="small mute">${t('awayN', { x: count(away, 'player') })}</p>` : ''}`}`;
}
// Mark who came on one evening. Anyone with a saved game that day is already in.
function checkIn(ev) {
  const d = ui.check, here = ev[d] || {}, often = {};
  for (const x in ev) if (x !== d) for (const id in ev[x]) often[id] = (often[id] || 0) + 1; // regulars first; this evening is left out so names don't jump while tapping
  const list = players().sort((a, b) => (often[b.id] || 0) - (often[a.id] || 0) || a.name.localeCompare(b.name));
  return `<div class="panel checkin"><div class="row between"><h2>${t('whoCame')}</h2><input id="check-date" type="date" data-in="checkDate" max="${day()}" value="${d}" aria-label="${t('evening')}"></div>
    <div class="chips">${list.map(p => { const n = here[p.id], on = n !== undefined; return `<button id="in-${p.id}" data-act="visit" data-d="${d}" data-id="${p.id}" aria-pressed="${on}" ${n ? `disabled title="${t('played')}"` : ''}>${on ? '✓ ' : ''}${h(p.name)}${n ? ` <small>${count(n, 'game')}</small>` : ''}</button>`; }).join('')}</div>
    <div class="row between"><b>${t('cameN', { x: count(list.filter(p => p.id in here).length, 'player') })}</b><button id="check-done" class="go" data-act="checkDone">${t('done')}</button></div></div>`;
}
function playersView() {
  if (ui.player && D.players[ui.player]) return profile(ui.player);
  if (!['name', 'g', 'w', 'came'].includes(ui.psort)) { ui.psort = 'name'; ui.pdir = 1; }
  const all = games(), ev = evenings(), st = Object.fromEntries(E.stats(players(), all).map(x => [x.id, x])), q = ui.find.trim().toLowerCase(), run = streaks(all);
  const list = players().sort(byPlayer((p, k) => k === 'came' ? attendanceOf(p.id, ev).part : st[p.id][k]));
  return `<h1>${t('players')}</h1><div class="row between">${playerTabs()}<form class="row" data-form="addPlayer"><input id="find" data-in="find" maxlength="40" autocomplete="off" value="${h(ui.find)}" placeholder="${t('findAdd')}" aria-label="${t('findAdd')}">${canEdit ? `<button class="go">${t('add')}</button>` : ''}</form></div>
    ${list.length ? `<table class="people"><thead><tr>${sortHead('name', t('pick'))}${sortHead('g', t('g'))}${sortHead('w', t('w'))}${sortHead('came', t('came'))}</tr></thead><tbody>${list.map(p => { const b = E.banLeft(p, all, day()), s = st[p.id]; return `<tr data-name="${h(p.name.toLowerCase())}" ${q && !p.name.toLowerCase().includes(q) ? 'style="display:none"' : ''}><td><span class="who3">${avatar(p.name)}<button class="link" data-act="player" data-id="${p.id}"><b>${h(p.name)}</b></button>${hot(run[p.id])}</span>${b ? ` <span class="bad small">${banText(b)}</span>` : ''}</td><td>${s.g}</td><td>${s.w}</td><td>${pct(attendanceOf(p.id, ev).part)}</td></tr>`; }).join('')}</tbody></table>` : `<p class="mute">${t('nobody')}</p>`}`;
}
/* ---------- What the games say about a player ---------- */
const X = Insight, isMember = id => !!D.players[id];
const secs = n => n === null || !isFinite(n) ? '–' : t('sec', { n: Math.round(n) }), one = n => isFinite(n) ? n.toFixed(1) : '–', part = (a, b) => b ? pct(a / b) : '–';
const fact = (v, label, sub = '') => `<div><b>${v}</b>${label}${sub ? `<small>${sub}</small>` : ''}</div>`;
// Columns for games or seats: [value 0..1, text above, text below, tooltip, class, icon on top, filled part 0..1]. line: [height 0..1, its label]
const columns = (list, label, line, cls = '') => `<div class="cols ${cls}" role="img" aria-label="${h(label)}"><div class="plot">${line ? `<i class="mean" style="bottom:${line[0] * 100}%">${line[1] ? `<span>${line[1]}</span>` : ''}</i>` : ''}${list.map(([v, , , tip, c, sign, fill]) => `<span class="col ${c || ''}" data-tip="${h(tip)}">${sign ? icon(sign) : ''}<i style="height:${v === null ? 0 : Math.max(1.5, v * 100)}%">${fill === undefined ? '' : `<i style="height:${fill * 100}%"></i>`}</i></span>`).join('')}</div>${list.some(x => x[1] || x[2]) ? `<div class="base">${list.map(x => `<span><b>${x[1]}</b><small>${x[2]}</small></span>`).join('')}</div>` : ''}</div>`;
const rowBars = (list, max = Math.max(1, ...list.map(x => x[1]))) => `<div class="hbars">${list.map(([k, v, txt]) => `<span>${k}</span><i><i style="width:${v / max * 100}%"></i></i><b>${txt ?? v}</b>`).join('')}</div>`;
const dayLabel = i => t('day', { n: i + 1 }) + (i + 1 === X.DAYS ? '+' : '');

function overviewPart(way, s) {
  const pts = way.progress.slice(-40), top = Math.max(1, ...pts.map(x => x.pts)), b = way.best, person = (x, k, sub, title) => x ? `<button class="link" data-act="player" data-id="${x.p}">${avatar(D.players[x.p].name)}<span>${t(title)}<b>${h(D.players[x.p].name)}</b><small>${t(sub, x[k])}</small></span></button>` : '';
  return `${b || way.friend || way.rival ? `<div class="tiles">${b ? `<div><span class="no">${b.n}</span><span>${t('bestSeat')}<b>${pct(b.w / b.g)}</b><small>${t('wonOf', b)}</small></span></div>` : ''}${person(way.friend, 'mate', 'mateSub', 'friendT')}${person(way.rival, 'foe', 'foeSub', 'rivalT')}${person(way.prey, 'foe', 'foeSub', 'preyT')}</div>` : ''}
    <section class="scroll"><table class="byrole"><thead><tr>${['colRole', 'avg', 'g', 'w', 'l', 'wr'].map(k => `<th>${t(k)}</th>`).join('')}</tr></thead><tbody>${ROLES.map(r => `<tr><td>${badge(r)}</td><td><b>${roleAvg(s[r])}</b></td><td>${s[r].g}</td><td>${s[r].w}</td><td>${s[r].g - s[r].w}</td><td>${s[r].g ? pct(s[r].w / s[r].g) : ''}</td></tr>`).join('')}</tbody></table></section>
    <section><h2>${t('bySeat')}</h2><p class="mute">${t('bySeatHint')}</p>${columns(way.seats.map(x => [x.g ? x.g / Math.max(...way.seats.map(y => y.g)) : null, x.g ? pct(x.w / x.g) : '–', count(x.g, 'game'), t('seatTip', { ...x, p: x.g ? (x.pts / x.g).toFixed(2) : 0 }), '', '', x.g ? x.w / x.g : 0]), t('bySeat'), null, 'seatcols').replace('<div class="base">', `<div class="base nos">${way.seats.map(x => `<span class="no ${b && b.n === x.n ? 'top' : ''}">${x.n}</span>`).join('')}</div><div class="base">`)}</section>
    ${pts.length > 1 ? `<section><h2>${t('ptsTime')}</h2><p class="mute">${t('olderNewer')}</p>${columns(pts.map(x => [Math.max(0, x.pts) / top, '', '', t('ptsTip', { d: showDay(x.date), r: t(x.role), p: num(x.pts) }), E.isBlack(x.role) ? 'blk' : '', ['sheriff', 'don'].includes(x.role) ? x.role : '']), t('ptsTime'), [s.avg > 0 ? s.avg / top : 0, ''], 'games')}<p class="legend"><span><i></i>${t('redGames')}</span><span><i class="blk"></i>${t('blackGames')}</span><span>${icon('sheriff')}${t('sheriff')}</span><span>${icon('don')}${t('don')}</span><span><i class="dash"></i>${t('avgLine', { x: s.avg.toFixed(2) })}</span></p></section>` : ''}`;
}
function playPart(way, x, club) {
  if (!x) return `<p class="mute">${t('recNone')}</p>`;
  const cl = v => t('clubAvg', { x: v }), said = way.progress.filter(p => p.sec !== null), last = said.slice(-40), mean = a => a.reduce((n, p) => n + p.sec, 0) / a.length, now = said.slice(-5), was = said.slice(0, -5), diff = was.length >= 3 ? Math.round(mean(now)) - Math.round(mean(was)) : 0, top = Math.max(60, ...last.map(p => p.sec));
  const days = x.dayN.map((n, i) => [dayLabel(i), n ? x.daySec[i] / n : 0, secs(n ? x.daySec[i] / n : null)]).filter((d, i) => x.dayN[i]), when = (a, k) => a.map((n, i) => [k === 'night' ? t('night', { n: i + 1 }) + (i + 1 === X.DAYS ? '+' : '') : dayLabel(i), n]);
  return `<p class="mute">${t('recFrom', { n: x.g })}</p>
    <section><h2>${t('speeches')}</h2>${x.sN ? `<div class="facts">${fact(secs(x.sSec / x.sN), t('spAvg'), cl(secs(club.sSec / club.sN)))}${fact(`${x.sMin}–${secs(x.sMax)}`, t('spRange'))}${x.redN ? fact(secs(x.redSec / x.redN), t('spRed'), cl(secs(club.redSec / club.redN))) : ''}${x.blackN ? fact(secs(x.blackSec / x.blackN), t('spBlack'), cl(secs(club.blackSec / club.blackN))) : ''}${fact(x.talk < 120 ? secs(x.talk) : t('minsLong', { n: Math.round(x.talk / 60) }), t('spTotal'))}</div>
      <div class="pair"><section><h3>${t('spTime')}</h3><p class="mute">${Math.abs(diff) >= 3 ? t(diff > 0 ? 'trendUp' : 'trendDown', { a: Math.round(mean(now)), b: Math.round(mean(was)) }) : t('olderNewer')}</p>${columns(last.map(p => [p.sec / top, '', '', t('spTip', { d: showDay(p.date), n: Math.round(p.sec) }), '']), t('spTime'), [mean(last) / top, t('avgLine', { x: secs(mean(last)) })])}</section><section><h3>${t('spDay')}</h3>${rowBars(days, 60)}</section></div>` : `<p class="mute">${t('spNone')}</p>`}</section>
    <section><h2>${t('voting')}</h2><div class="facts">${fact(part(x.noms, x.turns), t('nomRate'), `${t('ofSpeeches', { a: x.noms, b: x.turns })}, ${cl(part(club.noms, club.turns))}`)}${x.nomRed ? fact(part(x.nomHit, x.nomRed), t('nomRight'), `${t('timesOf', { a: x.nomHit, b: x.nomRed })}, ${cl(part(club.nomHit, club.nomRed))}`) : ''}${x.voteRed ? fact(part(x.voteHit, x.voteRed), t('voteRight'), `${t('timesOf', { a: x.voteHit, b: x.voteRed })}, ${cl(part(club.voteHit, club.voteRed))}`) : ''}${x.votes ? fact(part(x.voteOut, x.votes), t('voteLuck'), `${t('timesOf', { a: x.voteOut, b: x.votes })}, ${cl(part(club.voteOut, club.votes))}`) : ''}${fact(one(x.on / x.g), `${t('wasUp')}, ${t('perG')}`, x.stayed ? t('stayedIn', { n: x.stayed }) : cl(one(club.on / club.g)))}</div></section>
    <section><h2>${t('leaving')}</h2><div class="facts">${fact(part(x.voted, x.g), t('outVoted'), x.voted ? `${t('ofGames', { a: x.voted, b: x.g })}, ${t('votesTaken', { a: one(x.votedGot / x.voted), b: one(x.votedOf / x.voted) })}` : cl(part(club.voted, club.g)))}${fact(part(x.killed, x.g), t('outKilled'), `${t('ofGames', { a: x.killed, b: x.g })}, ${cl(part(club.killed, club.g))}`)}${fact(part(x.alive, x.g), t('outAlive'), `${t('ofGames', { a: x.alive, b: x.g })}, ${cl(part(club.alive, club.g))}`)}${x.removed ? fact(x.removed, t('outRemoved')) : ''}${fact(one(x.days / x.g), t('life'), cl(one(club.days / club.g)))}${fact(one(x.fouls / x.g), t('fairPlay'), x.tech ? t('techs', { n: x.tech }) : cl(one(club.fouls / club.g)))}</div>
      ${x.voted || x.killed ? `<div class="pair">${x.voted ? `<section><h3>${t('votedWhen')}</h3>${rowBars(when(x.votedDay))}</section>` : ''}${x.killed ? `<section><h3>${t('killedWhen')}</h3>${rowBars(when(x.killedDay, 'night'))}</section>` : ''}</div>` : ''}</section>
    ${x.shN || x.donN || x.shots || x.picks || x.minG ? `<section><h2>${t('nightWork')}</h2><div class="facts">${x.shN ? fact(part(x.shHit, x.shN), t('shChecks'), t('ofChecks', { a: x.shHit, b: x.shN })) : ''}${x.donN ? fact(part(x.donHit, x.donN), t('donChecks'), t('ofChecks', { a: x.donHit, b: x.donN })) : ''}${x.shots ? fact(part(x.hits, x.shots), t('shotsHit'), t('timesOf', { a: x.hits, b: x.shots })) : ''}${x.picks ? fact(part(x.pickHit, x.picks), t('guessHit'), t('timesOf', { a: x.pickHit, b: x.picks })) : ''}${x.minG ? fact(t('minsLong', { n: Math.round(x.mins / x.minG) }), t('gameLen'), cl(t('minsLong', { n: Math.round(club.mins / club.minG) }))) : ''}</div></section>` : ''}`;
}
const PSORT = { name: x => D.players[x.p].name.toLowerCase(), mg: x => x.mate.g, mw: x => x.mate.g ? x.mate.w / x.mate.g : null, fg: x => x.foe.g, fw: x => x.foe.g ? x.foe.w / x.foe.g : null };
const sorted = (list, get, dir) => [...list].sort((a, b) => { const p = get(a), q = get(b); return p === null || q === null ? (p === null) - (q === null) : (typeof p === 'string' ? p.localeCompare(q, I18N.lang) : p - q) * dir; });
function peoplePart(way) {
  if (!way.people.length) return `<p class="mute">${t('nobody')}</p>`;
  if (!PSORT[ui.fsort]) { ui.fsort = 'mg'; ui.fdir = -1; }
  const tile = (title, id, sub) => `<${id ? `button class="link" data-act="player" data-id="${id}"` : 'div'}>${id ? avatar(D.players[id].name) : ''}<span>${t(title)}<b>${id ? h(D.players[id].name) : '–'}</b><small>${id ? sub : t('notYet')}</small></span></${id ? 'button' : 'div'}>`, who = (title, x, k, sub) => tile(title, x?.p, x && t(sub, x[k])), n = (title, x) => x ? tile(title, x[0], t('timesN', { n: x[1] })) : '', o = way.often;
  const th = (k, l) => `<th class="sortable" ${ui.fsort === k ? `aria-sort="${ui.fdir < 0 ? 'descending' : 'ascending'}"` : ''}><button id="fsort-${k}" data-act="fsort" data-k="${k}">${l}${ui.fsort === k ? (ui.fdir < 0 ? ' ↓' : ' ↑') : ''}</button></th>`;
  return `<div class="tiles">${who('friendT', way.friend, 'mate', 'mateSub')}${who('rivalT', way.rival, 'foe', 'foeSub')}${who('preyT', way.prey, 'foe', 'foeSub')}${tile('oftenT', o.p, count(o.mate.g + o.foe.g, 'game'))}${n('putT', way.put)}${n('putByT', way.putBy)}${n('votedByT', way.votedBy)}</div><p class="mute">${t('peopleHint')}</p>
    <table class="people mates"><thead><tr><th></th><th colspan="2">${t('sameTeam')}</th><th colspan="2">${t('otherTeam')}</th></tr><tr>${th('name', t('pick'))}${th('mg', t('gm'))}${th('mw', t('wn'))}${th('fg', t('gm'))}${th('fw', t('wn'))}</tr></thead><tbody>${sorted(way.people, PSORT[ui.fsort], ui.fdir).map(x => `<tr><td><span class="who3">${avatar(D.players[x.p].name)}<button class="link" data-act="player" data-id="${x.p}"><b>${h(D.players[x.p].name)}</b></button></span></td><td>${x.mate.g}</td><td>${part(x.mate.w, x.mate.g)}</td><td>${x.foe.g}</td><td>${part(x.foe.w, x.foe.g)}</td></tr>`).join('')}</tbody></table>`;
}
// Finished seasons as lists of players, best first, by the same rule as the rating.
const endedSeasons = () => seasons().filter(s => s.end).map(s => E.stats(players(), seasonGames(s.id)).filter(x => x.g && x.part > cfg().share / 100).sort((a, b) => b.avg - a.avg || b.pts - a.pts).map(x => x.id));
const medalsOf = (id, list = games(), ev = evenings(), ended = endedSeasons()) => X.medals(id, list, { evenings: ev, ended, name: D.players[id].name, known: isMember });
const coin = m => `<span class="coin l${m.level}">${icon(m.icon)}</span>`;
function medalsPart(list, some) {
  return `<p class="mute">${t('medalHint')}</p>${['win', 'club', 'play'].map(g => { const set = list.filter(m => m.group === g).sort((a, b) => b.level - a.level); return `<section><h2>${t('mg_' + g)} <span class="mute">${set.filter(m => m.level).length}/${set.length}</span></h2><div class="medals">${set.map(m => `<div class="${m.level ? 'got' : ''} l${m.level}">${coin(m)}<b>${t('md_' + m.k)}</b>${m.level ? `<small class="lvl">${t('lvl' + m.level)}</small>` : ''}<small>${t('mdt_' + m.k, { n: m.next || m.step })}</small><small class="n">${m.next ? t('nextAt', { a: m.n, b: m.next }) : `${t('lvlTop')} · ${m.n}`}</small><i style="width:${m.next ? Math.min(100, m.n / m.next * 100) : 100}%"></i></div>`).join('')}</div></section>`; }).join('')}${some ? '' : `<p class="mute">${t('recNone')}</p>`}`;
}
// Achievements first reached, or raised a level, on one evening.
function newMedals(d) {
  const all = games(), upto = all.filter(g => g.date <= d), before = all.filter(g => g.date < d), a = evenings(upto, d + '~'), b = evenings(before, d), out = [];
  for (const id of new Set(upto.filter(g => g.date === d).flatMap(g => [...g.rows.map(r => r.p), ...players().filter(p => g.host && p.name.toLowerCase() === g.host.toLowerCase()).map(p => p.id)]))) if (isMember(id)) {
    const old = medalsOf(id, before, b, []), won = medalsOf(id, upto, a, []).filter((m, i) => m.level > old[i].level); if (won.length) out.push([id, won]);
  }
  return out.sort((x, y) => y[1].length - x[1].length);
}
// The three rarest of them are shown, one per player; easy first-level ones come to everybody sooner or later and wait behind a tap.
function freshMedals(d) {
  const list = newMedals(d), n = list.reduce((k, x) => k + x[1].length, 0); if (!n) return '';
  const upto = games().filter(g => g.date <= d), ev = evenings(upto, d + '~'), have = {}, link = id => `<button class="link who3" data-act="player" data-id="${id}">${avatar(D.players[id].name)}<b>${h(D.players[id].name)}</b></button>`;
  for (const id of new Set(upto.flatMap(g => g.rows.map(r => r.p)))) if (isMember(id)) for (const m of medalsOf(id, upto, ev, [])) for (let l = 1; l <= m.level; l++) have[m.k + l] = (have[m.k + l] || 0) + 1;
  const rare = m => have[m.k + m.level] || 0, better = (x, y) => y[1].level - x[1].level || rare(x[1]) - rare(y[1]);
  const top = list.map(([id, won]) => won.map(m => [id, m]).sort(better)[0]).sort(better).slice(0, 3);
  return `<section class="newest"><h3>${t('newMedals')}</h3><div class="stars got">${top.map(([id, m]) => `<div>${coin(m)}<div><b>${t('md_' + m.k)}</b> <span class="mute">${t('lvl' + m.level)}</span><small>${t('mdt_' + m.k, { n: m.step })}</small>${link(id)}</div></div>`).join('')}</div>
    ${n > top.length ? fold('fresh-' + d, t('allMedals', { n }), `<div class="newmedals">${list.map(([id, won]) => `<div>${link(id)}<span>${won.map(m => `<span class="won">${coin(m)}<span>${t('md_' + m.k)}<small>${t('lvl' + m.level)}</small></span></span>`).join('')}</span></div>`).join('')}</div>`) : ''}</section>`;
}

const NUMS = { // [heading, value, text]
  sp: ['nSpeech', x => x.r?.sN ? x.r.sSec / x.r.sN : null, secs], put: ['nNoms', x => x.r?.turns ? x.r.noms / x.r.turns : null, pct], hit: ['nRight', x => x.r?.voteRed ? x.r.voteHit / x.r.voteRed : null, pct], out: ['nVoted', x => x.r ? x.r.voted / x.r.g : null, pct], kill: ['nKilled', x => x.r ? x.r.killed / x.r.g : null, pct], life: ['nAlive', x => x.r ? x.r.alive / x.r.g : null, pct],
  seat: ['nBest', x => x.best?.n ?? null, x => x], md: ['nMedals', x => x.medals, x => x]
};
function numbersView() {
  if (ui.psort !== 'name' && !NUMS[ui.psort]) { ui.psort = 'md'; ui.pdir = -1; }
  const all = games(), { by, club } = X.table(all), ev = evenings(), ended = endedSeasons(), played = new Set(all.flatMap(g => g.rows.map(r => r.p)));
  const list = sorted(players().filter(p => played.has(p.id)).sort((a, b) => a.name.localeCompare(b.name, I18N.lang)).map(p => ({ ...p, r: by[p.id], best: X.player(p.id, all, isMember).best, medals: medalsOf(p.id, all, ev, ended).filter(m => m.level).length })), ui.psort === 'name' ? x => x.name : NUMS[ui.psort][1], ui.pdir);
  return `<h1>${t('players')}</h1><div class="row between">${playerTabs()}</div><p class="mute">${club.g ? `${t('recFrom', { n: club.g / 10 })} ${t('numbersHint')}` : t('recNone')}</p>
    ${list.length ? `<div class="scroll"><table class="people nums"><thead><tr>${sortHead('name', t('pick'))}${Object.entries(NUMS).map(([k, c]) => sortHead(k, t(c[0]))).join('')}</tr></thead><tbody>${list.map(p => `<tr><td><span class="who3">${avatar(p.name)}<button class="link" data-act="player" data-id="${p.id}"><b>${h(p.name)}</b></button></span></td>${Object.values(NUMS).map(c => { const v = c[1](p); return `<td>${v === null ? '–' : c[2](v)}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>` : `<p class="mute">${t('nobody')}</p>`}`;
}

function profile(id) {
  const p = D.players[id], all = games(), s = E.stats([{ ...p, id }], all)[0], a = attendanceOf(id, evenings()), b = E.banLeft(p, all, day()), mine = all.filter(g => g.rows.some(r => r.p === id)), full = mine.some(g => !g.src), fav = ROLES.filter(r => s[r].g >= 2).sort((x, y) => s[y].pts / s[y].g - s[x].pts / s[x].g)[0]; // imported results don't say who left how
  const way = X.player(id, all, isMember), { by, club } = X.table(all), x = by[id], md = medalsOf(id, all), talked = way.progress.some(g => g.sec !== null), parts = ['overview', 'play', 'people', 'medals', 'games'];
  if (!parts.includes(ui.prof)) ui.prof = 'overview';
  return `<div><button class="link" id="back" data-act="back">← ${t(ui.backTo || 'players')}</button></div>
    <div class="hero">${avatar(p.name, 'xl')}<div><h1>${h(p.name)}</h1>${fav ? `<p>${t('bestRole')} ${badge(fav)}</p>` : ''}${mine.length ? `<div class="form10" role="img" aria-label="${t('lastGames')}"><span>${t('lastGames')}</span>${mine.slice(0, 10).reverse().map(g => { const r = g.rows.find(x => x.p === id); return `<i class="${r.win ? 'w' : ''}" title="${showDay(g.date)}: ${t(r.win ? 'won' : 'lost')}">${icon(r.role)}</i>`; }).join('')}</div>` : ''}</div>${s.g ? `<div class="ring" style="--p:${Math.round(s.wr * 100)}"><b>${pct(s.wr)}</b><span>${t('w')}</span></div>` : ''}</div>
    <div>${b ? `<p class="bad">${banText(b)}${p.ban.why ? ` (${h(p.ban.why)})` : ''}</p>` : ''}</div>
    <div class="facts">${[[s.avg.toFixed(2), 'avg'], [s.g, 'g'], [s.w, 'w'], [s.l, 'l'], [pct(a.part), 'attendance']].map(([v, k]) => `<div><b>${v}</b>${t(k)}</div>`).join('')}</div>
    ${tabs('prof', parts.map(k => [k, t('stat' + k[0].toUpperCase() + k.slice(1)) + (k === 'medals' ? ` ${md.filter(m => m.level).length}/${md.length}` : '')]), ui.prof).replace('class="switch"', 'class="switch prof"')}
    ${ui.prof === 'play' ? playPart(way, x, club) : ui.prof === 'people' ? peoplePart(way) : ui.prof === 'medals' ? medalsPart(md, !!x) : ui.prof === 'games' ? `${mine.length ? `<section><h2>${t('history')}</h2><table class="stack"><thead><tr>${['date', 'colRole', 'colResult', ...(full ? ['leftGame'] : []), ...(talked ? ['nSpeech'] : []), 'points'].map(k => `<th>${t(k)}</th>`).join('')}</tr></thead><tbody>${mine.slice(0, 200).map(g => { const r = g.rows.find(x => x.p === id); return `<tr><td><button class="link" data-act="openGame" data-id="${g.id}">${showDay(g.date)}</button></td><td>${badge(r.role)}</td><td>${t(r.win ? 'won' : 'lost')}</td>${full ? `<td>${r.out ? `${E.REMOVED.includes(r.out.how) ? goneWhy(r.out.how) : t(r.out.how === 'voted' ? 'stampVoted' : 'stampKilled')}, ${t(r.out.how === 'killed' ? 'night' : 'day', { n: r.out.day })}` : g.src ? '' : t('survived')}</td>` : ''}${talked ? `<td>${secs(way.progress.find(x => x.id === g.id).sec)}</td>` : ''}<td>${num(r.total)}</td></tr>`; }).join('')}</tbody></table></section>` : ''}` : overviewPart(way, s)}
    ${ui.prof === 'overview' ? `${canEdit ? `<div class="folds">${fold('ban', t('ban'), b ? `<button type="button" id="unban" data-act="unban">${t('unban')}</button>` : `<form data-form="ban"><div class="form"><label>${t('length')}<select id="ban-type" data-in="banType"><option value="games">${t('forGames')}</option><option value="date">${t('untilDate')}</option></select></label>
      <label id="ban-g">${t('howMany')}<input id="ban-games" type="number" min="1" step="1" value="5"></label><label id="ban-d" hidden style="display:none">${t('lastDay')}<input id="ban-until" type="date" min="${day()}"></label><label>${t('reason')}<input id="ban-why" maxlength="120"></label></div><button class="go">${t('banGo')}</button></form>`)}
    ${fold('edit', t('edit'), `<form class="row" data-form="rename"><input id="rename" maxlength="40" aria-label="${t('edit')}" value="${h(p.name)}"><button>${t('rename')}</button>${mine.length ? '' : `<button type="button" id="del-p" data-act="delPlayer">${t('del')}</button>`}</form>`)}</div>` : ''}` : ''}`;
}

/* ---------- Saved games ---------- */
function gamesView() {
  const all = games();
  const head = `<h1>${t('history')}</h1><div class="row">${tabs('hist', [['evenings', t('hEvenings')], ['seasons', t('hSeasons')]], ui.hist)}</div>`;
  if (ui.hist === 'seasons') return head + seasonsView();
  if (!all.length) return `${head}<p class="mute">${t('noGames')}</p>`;
  const eves = [...new Set(all.map(g => g.date))];
  if (ui.eve === undefined) ui.eve = eves[0]; // the latest evening starts open
  const mark = g => icon(g.winner === 'red' ? 'citizen' : 'mafia'), hostOf = set => new Set(set.map(g => g.host || '')).size === 1 && set[0].host || '';
  // Games of an evening are numbered and listed in the order they were played. One host for all of them is named once, in the evening's header.
  const row = (g, i, host) => { const open = ui.game === g.id; return `<div class="match ${g.winner} ${open ? 'open' : ''}"><button class="game" id="open-${g.id}" data-act="openGame" data-id="${g.id}" aria-expanded="${open}"><b>${t('gameN', { n: i + 1 })}</b><span class="role ${g.winner === 'red' ? 'citizen' : 'mafia'}">${mark(g)}${t(g.winner + 'Win')}</span>${g.host && !host ? `<span>${t('host')}: ${h(g.host)}</span>` : ''}${g.mins ? `<span class="mute">${t('minsLong', { n: g.mins })}</span>` : ''}${g.src ? `<span class="mute">iMafia #${g.src.no}</span>` : ''}<span class="chev" aria-hidden="true"></span></button>${open ? gameDetail(g) : ''}</div>`; };
  const evening = d => {
    const set = all.filter(g => g.date === d).reverse(), open = ui.eve === d, host = hostOf(set), who = new Set(set.flatMap(g => g.rows.map(r => r.p))).size;
    return `<article class="evening ${open ? 'open' : ''}"><button class="game eve" id="eve-${d}" data-act="eve" data-d="${d}" aria-expanded="${open}"><span class="cal"><b>${+d.slice(8)}</b>${showDay(d, { month: 'short' })}</span><span class="about"><b>${showDay(d, { weekday: 'long' })}</b><small>${count(set.length, 'game')} · ${count(who, 'player')}${host ? ` · ${t('host')}: ${h(host)}` : ''}</small></span><span class="results">${set.map(g => `<i class="${g.winner}" title="${t(g.winner + 'Win')}">${mark(g)}</i>`).join('')}</span><span class="chev" aria-hidden="true"></span></button>${open ? `<div class="inside"><section><div class="row between"><h3>${t('evAwards')}</h3><button id="share-${d}" data-act="share" data-d="${d}">${t('shareTitle')}</button></div>${eveAwards(set)}</section><section><h3>${t('evGames')}</h3><div class="matches">${set.map((g, i) => row(g, i, host)).join('')}</div></section>${freshMedals(d)}</div>` : ''}</article>`;
  };
  const months = [...new Set(eves.map(d => d.slice(0, 7)))];
  return `${head}${months.map(m => `<section class="month"><h2>${showDay(m + '-01', { month: 'long', year: 'numeric' }).replace(/ р\.$/, '')}</h2>${eves.filter(d => d.startsWith(m)).map(evening).join('')}</section>`).join('')}`;
}
function seasonsView() {
  const list = seasons(), open = openSeason(), free = homeless().length;
  if (ui.season === undefined) ui.season = list[0]?.id;
  const span = s => `${showDay(s.start, { day: 'numeric', month: 'short' })} – ${s.end ? showDay(s.end) : '…'}`;
  return `${!open && canEdit ? `<form class="panel" data-form="season"><h2>${t('newSeason')}</h2><p>${t('seasonHow')}</p><div class="row"><label>${t('seasonName')}<input id="season-name" maxlength="40" value="${t('seasonN', { n: list.length + 1 })}"></label></div>
      ${free ? `<label class="check"><input id="season-past" type="checkbox" ${list.length ? '' : 'checked'}>${t('takePast', { x: count(free, 'game') })}</label>` : ''}<div><button class="go">${t('openSeason')}</button></div></form>` : ''}
    ${list.length ? `<div class="month">${list.map(s => { const on = ui.season === s.id; return `<article class="evening ${on ? 'open' : ''}"><button class="game eve" id="season-${s.id}" data-act="season" data-id="${s.id}" aria-expanded="${on}"><b>${h(s.name)}</b><span class="tag ${s.end ? '' : 'on'}">${t(s.end ? 'ended' : 'running')}</span><span class="mute">${span(s)}</span><span class="mute">${count(seasonGames(s.id).length, 'game')}</span><span class="chev" aria-hidden="true"></span></button>${on ? seasonDetail(s) : ''}</article>`; }).join('')}</div>` : canEdit ? '' : `<p class="mute">${t('noSeasons')}</p>`}`;
}
function seasonDetail(s) {
  const set = seasonGames(s.id), red = set.filter(g => g.winner === 'red').length, busy = !!D.live.current;
  const st = E.stats(players(), set).filter(x => x.g), top = st.filter(x => x.part > cfg().share / 100).sort((x, y) => y.avg - x.avg || y.pts - x.pts).slice(0, 3);
  return `<div class="inside">${!set.length ? `<p class="mute">${t('noSeasonGames')}</p>` : `<div class="hall">${podium(top)}</div>
      <div class="facts"><div><b>${set.length}</b>${count(set.length, 'game').split(' ')[1]}</div><div><b>${new Set(set.map(g => g.date)).size}</b>${count(new Set(set.map(g => g.date)).size, 'evening').split(' ')[1]}</div><div><b>${st.length}</b>${count(st.length, 'player').split(' ')[1]}</div><div><b>${red} : ${set.length - red}</b>${t('redBlack')}</div></div>
      ${awardsView(set)}`}
    <div class="row">${set.length ? `<button id="s-rating" data-act="seasonRating" data-id="${s.id}">${t('fullRating')}</button><button id="s-share" data-act="share" data-id="${s.id}">${t('shareTitle')}</button>` : ''}${canEdit && !s.end ? `<button id="s-end" class="go" data-act="endSeason" data-id="${s.id}" ${busy ? 'disabled' : ''}>${t('endSeason')}</button>${busy ? `<span class="small mute">${t('endBusy')}</span>` : ''}` : ''}</div>
    ${canEdit ? fold('season', t('editSeason'), `<form class="row" data-form="seasonRename"><input id="s-name" maxlength="40" aria-label="${t('seasonName')}" value="${h(s.name)}"><button>${t('rename')}</button>${s.end && !openSeason() ? `<button type="button" id="s-re" data-act="reopenSeason" data-id="${s.id}">${t('reopen')}</button>` : ''}<button type="button" id="s-del" data-act="delSeason" data-id="${s.id}">${t('delSeason')}</button></form><p class="small mute">${t('delSeasonHint')}</p>`) : ''}</div>`;
}
function gameDetail(g) {
  const s = E.replay(g.seats, g.actions, g.v);
  return `<div class="detail">${scoreTable(s, g.adj, g.cfg, ui.edit === g.id, g.id, g.src, canEdit && g.notes)}${g.src ? `<p class="mute">${t('fromSite', { n: g.src.no })}${g.src.first ? ` ${t('firstKilled', { n: g.src.first })}` : ''}</p>` : `<h2>${t('protocol')}</h2>${protocol(s)}
    ${fold('steps', t('steps'), `<ol class="small">${s.log.map(l => `<li>${t(l.night ? 'night' : 'day', { n: l.day })}: ${h(logText(l))}</li>`).join('')}</ol>`)}`}
    ${!canEdit ? '' : ui.edit !== g.id ? `<div><button id="edit-${g.id}" data-act="editGame" data-id="${g.id}">${t('editGame')}</button></div>` : `<div class="panel"><h2>${t('editGame')}</h2><p>${t('editGameHint')}</p><label>${t('host')}${hostPick('gh-' + g.id, 'ghost', g.host, `data-g="${g.id}"`)}</label>${seasons().length ? `<label>${t('seasonWord')}<select id="gs-${g.id}" data-in="gseason" data-g="${g.id}"><option value="">${t('noSeason')}</option>${seasons().map(s => `<option value="${s.id}" ${s.id === g.season ? 'selected' : ''}>${h(s.name)}</option>`).join('')}</select></label>` : ''}<div class="row between"><button id="edit-${g.id}" class="go" data-act="editGame" data-id="${g.id}">${t('done')}</button><button id="del-${g.id}" class="danger" data-act="delGame" data-id="${g.id}">${t('delGame')}</button></div></div>`}</div>`;
}

/* ---------- Club rules ---------- */
function rulesView() {
  const c = cfg(), f = (k, step = 0.1) => `<label>${t(k)}<input id="cfg-${k}" data-cfg="${k}" type="number" step="${step}" min="0" value="${c[k]}"></label>`;
  return `<h1>${t('rules')}</h1>${canEdit ? `<form class="panel" data-form="cfg"><label class="clubname">${t('clubName')}<input id="cfg-club" data-cfg="club" maxlength="60" value="${h(c.club)}"></label>
      <label class="check"><input id="cfg-auto" type="checkbox" data-cfg="auto" ${c.auto ? 'checked' : ''}>${t('auto')}</label>
      <label class="check"><input id="cfg-fx" type="checkbox" data-cfg="fx" ${c.fx ? 'checked' : ''}>${t('fx')}</label>
      <label class="check"><input id="cfg-sound" type="checkbox" data-cfg="sound" ${c.sound ? 'checked' : ''}>${t('sound')}</label>
      <h2>${t('pointsPer')}</h2><div class="form">${f('win')}${f('lose')}${f('best1')}${f('best2')}${f('best3')}${f('kick')}</div><p class="small mute">${t('newOnly')}</p>
      <h2>${t('rating')}</h2><div class="form one">${f('share', 1)}</div><div><button class="go">${t('saveRules')}</button></div></form>` : ''}
    ${canEdit ? `<section class="panel"><h2>${t('hosts')}</h2>${hosts().length ? `<div class="hostlist">${hosts().map((n, i) => `<span>${avatar(n)}${h(n)}<button id="host-${i}" data-act="delHost" data-i="${i}" aria-label="${h(t('dropHost', { x: n }))}" title="${h(t('dropHost', { x: n }))}">×</button></span>`).join('')}</div>` : `<p class="mute">${t('noHosts')}</p>`}<form class="row" data-form="addHost"><input id="host-new" maxlength="40" autocomplete="off" placeholder="${t('nick')}" aria-label="${t('newHost')}"><button>${t('add')}</button></form></section>` : ''}
    ${fold('files', t('filesTitle'), backupView(), true)}
    <p><a class="btn" href="#help">${t('guide')}</a></p>`;
}

/* ---------- Pictures to share: card.js draws them ---------- */
function cardData(set, season) {
  const st = E.stats(players(), set).filter(x => x.g), all = E.awards(set), best = k => { const l = all[k].filter(x => D.players[x.p]), top = l.filter(x => x.v === l[0].v); return top.length ? { label: t('aw_' + k), names: top.slice(0, 3).map(x => pname(x.p)).join(', ') + (top.length > 3 ? ' …' : ''), value: (k === 'killed' ? '×' : '+') + num(top[0].v), first: pname(top[0].p) } : null; };
  const tiles = AWARDS.filter(k => k !== 'mvp').map(k => { const b = best(k); return b && { ...b, icon: ICONS[k] ? k : '', black: ['mafia', 'don', 'killed'].includes(k) }; }).filter(Boolean), mvp = best('mvp');
  const base = { club: cfg().club };
  if (season) {
    const top = st.filter(x => x.part > cfg().share / 100).sort((x, y) => y.avg - x.avg || y.pts - x.pts).slice(0, 3), red = set.filter(g => g.winner === 'red').length;
    return { ...base, title: season.name, sub: `${showDay(season.start, { day: 'numeric', month: 'short' })} – ${showDay(season.end || set[0].date)} · ${count(set.length, 'game')} · ${count(st.length, 'player')}`, pills: [{ red: true, text: `${red}` }, { red: false, text: `${set.length - red}` }].map((p, i) => ({ ...p, text: `${t(i ? 'blackShort' : 'redShort')}: ${p.text}` })), podium: top.map(x => ({ name: x.name, value: `${x.avg.toFixed(2)} · ${count(x.g, 'game')}`, color: chipColor(x.name) })), tiles: [...(mvp ? [{ ...mvp, icon: 'crown', black: false }] : []), ...tiles] };
  }
  const hostsOf = [...new Set(set.map(g => g.host).filter(Boolean))];
  return { ...base, title: showDay(set[0].date, { day: 'numeric', month: 'long', year: 'numeric' }), sub: [count(set.length, 'game'), count(st.length, 'player'), ...(hostsOf.length ? [`${t('host')}: ${hostsOf.join(', ')}`] : [])].join(' · '), pills: [...set].reverse().slice(0, 8).map((g, i) => ({ red: g.winner === 'red', text: t('gameN', { n: i + 1 }) })),
    hero: mvp && { ...mvp, color: chipColor(mvp.first) }, tiles, topTitle: t('topPts'), top: [...st].sort((x, y) => y.pts - x.pts || y.avg - x.avg).slice(0, tiles.length > 4 ? 3 : 5).map(x => ({ name: x.name, value: num(x.pts) })) };
}
async function sharePicture(set, season) {
  const c = cardData(set, season), name = `${(season ? season.name : set[0].date).replace(/[^\p{L}\p{N}-]+/gu, '-')}.png`; let blob;
  try { blob = await Card.draw(c, ICONS); } catch { return toast(t('noPic')); }
  const file = new File([blob], name, { type: 'image/png' }), url = URL.createObjectURL(blob), d = document.createElement('dialog'); let can = false; try { can = !!navigator.canShare?.({ files: [file] }); } catch {}
  d.className = 'share'; d.setAttribute('aria-label', t('shareTitle'));
  d.innerHTML = `<img src="${url}" width="1080" height="1350" alt="${h([c.title, c.sub, c.hero ? `${c.hero.label}: ${c.hero.names}` : ''].filter(Boolean).join('. '))}"><div><div class="row">${files ? `<button class="go" id="pic-save">${t('savePic')}</button>` : ''}${can ? `<button id="pic-send">${t('sendPic')}</button>` : ''}<button id="pic-close">${t('close')}</button></div>${files ? '' : `<p>${t('holdPic')}</p>`}</div>`;
  d.onclose = () => { d.remove(); URL.revokeObjectURL(url); }; document.body.append(d); d.showModal();
  $('pic-close').onclick = () => d.close(); if ($('pic-save')) $('pic-save').onclick = () => offer(name, blob);
  if ($('pic-send')) $('pic-send').onclick = () => navigator.share({ files: [file] }).catch(() => {});
}

/* ---------- The guide: guide.js ---------- */
function picture([name, w, h_, moving, text]) {
  const f = `help/${name}-${I18N.lang}`, say = text[I18N.lang === 'uk' ? 1 : 0];
  return `<figure><button data-act="zoom" aria-label="${t('zoom')}: ${say}"><picture>${moving ? `<source media="(prefers-reduced-motion: reduce)" srcset="${f}-still.webp">` : ''}<img src="${f}.webp" width="${w}" height="${h_}" alt="${say}" loading="lazy"></picture></button><figcaption>${say}</figcaption></figure>`;
}
function helpView() {
  const c = cfg(), g = GUIDE[I18N.lang], fill = x => x.replace(/\[\[(\w+)\]\]/g, (_, k) => `<b class="ui">${t(k)}</b>`).replace(/\{(\w+)\}/g, (_, k) => num(c[k]));
  return `<h1>${t('guide')}</h1><div class="guide"><nav aria-label="${t('guide')}">${g.map(([id, title]) => `<button class="link" id="to-${id}" data-act="guide" data-k="${id}">${title}</button>`).join('')}</nav>
    <div>${g.map(([id, title, body]) => `<section id="guide-${id}"><h2 tabindex="-1">${title}</h2>${(PICS[id] || []).map(picture).join('')}${fill(body)}</section>`).join('')}</div></div>`;
}
// "?" opens the guide at the part about the screen it was pressed on.
function guideFor() {
  if (ui.tab !== 'game') return { rules: 'settings', history: ui.hist === 'seasons' ? 'seasons' : 'history', numbers: 'stats' }[ui.tab] || ui.tab;
  return !S ? 'seat' : { speech: 'day', lastword: 'day', vote: 'vote', debate: 'vote', raise: 'vote', over: 'end' }[S.phase] || 'night';
}
const showGuide = k => { const x = $('guide-' + k); if (x) { x.scrollIntoView({ block: 'start' }); x.querySelector('h2').focus({ preventScroll: true }); } };

/* ---------- Files: a full backup as JSON, plus tables for a spreadsheet as CSV ---------- */
function backupView() {
  const x = incoming;
  return `<p class="mute">${t(mode === 'local' ? 'whereLocal' : 'whereDb')}</p>
    <div class="row">${files ? `<button id="b-save" class="go" data-act="backup">${t('saveFile')}</button>` : ''}${canEdit ? `<button id="b-load" data-act="pickFile">${t('loadFile')}</button><input type="file" id="b-file" accept=".json,application/json" hidden>` : ''}</div>
    ${x ? `<div class="panel"><b>${h(x.name)}</b><span>${count(Object.keys(x.players).length, 'player')}, ${count(Object.keys(x.games).length, 'game')}</span>${x.bad ? `<span class="bad">${t('skipped2', { n: x.bad })}</span>` : ''}
      <div class="row"><button id="b-add" class="go" data-act="addFile">${t('addFile')}</button><button id="b-rep" data-act="replaceFile" ${D.live.current ? 'disabled' : ''}>${t('replaceFile')}</button><button id="b-no" data-act="cancelFile">${t('cancel')}</button></div><span class="small mute">${t('addHint')} ${t(D.live.current ? 'finishFirst' : 'replaceHint')}</span></div>` : ''}
    ${files ? `<div class="row"><button id="c-rating" data-act="csvRating">${t('csvRating')}</button><button id="c-games" data-act="csvGames">${t('csvGames')}</button></div>` : ''}`;
}
async function offer(filename, data) {
  try { await files.save({ filename, data }); }
  catch (e) { if (e.code !== 'declined') toast(t('noSave')); }
}
// A cell starting with = + - @ would run as a formula in a spreadsheet.
const csv = rows => '\ufeff' + rows.map(r => r.map(v => { v = String(v ?? ''); if (/^[=+\-@\t\r]/.test(v) && isNaN(v)) v = "'" + v; return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(',')).join('\r\n');

// A file can come from anyone, so every record is rebuilt from checked values. Returns null when it is not a backup.
function readBackup(raw) {
  if (raw?.app !== 'coldborn-mafia' || typeof raw.players !== 'object') return null;
  const out = { players: {}, games: {}, visits: {}, seasons: {}, hosts: [], settings: null, live: null, bad: 0 };
  const okId = s => typeof s === 'string' && /^[\w-]{1,80}$/.test(s) && !['__proto__', 'constructor', 'prototype'].includes(s), okDay = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(new Date(s));
  const text = (s, n) => String(s ?? '').slice(0, n), n0 = x => Number.isFinite(+x) ? Math.max(0, +x) : 0;
  const each = (o, f) => { for (const [id, x] of Object.entries(o || {})) { try { if (!okId(id) || !f(id, x)) out.bad++; } catch { out.bad++; } } };
  const rules = c => Object.fromEntries(['win', 'lose', 'best1', 'best2', 'best3', 'kick'].map(k => [k, n0(c?.[k] ?? E.DEFAULTS[k])]));
  const table = g => {
    if (!okDay(g.date) || g.seats.length !== 10 || !g.seats.every(s => okId(s.p) && ROLES.includes(s.role)) || !ROLES.every(r => g.seats.filter(s => s.role === r).length === NEED[r])) return null;
    const adj = {};
    const src = g.src && Number.isInteger(g.src.no) ? { site: 'imafia', no: g.src.no, first: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].includes(g.src.first) ? g.src.first : 0 } : null;
    for (let n = 1; n <= 10; n++) if (g.adj?.[n]) adj[n] = Object.fromEntries(['bonus', 'pen', ...(src ? ['best'] : [])].filter(k => g.adj[n][k] !== undefined).map(k => [k, n0(g.adj[n][k])]));
    const notes = {}, seats10 = a => Array.isArray(a) ? [...new Set(a)].filter(v => Number.isInteger(v) && v > 0 && v < 11) : [];
    for (let n = 1; n <= 10; n++) for (const [d, x] of Object.entries(g.notes?.[n] || {})) if (/^\d{1,2}$/.test(d) && x && typeof x === 'object') (notes[n] ||= {})[d] = { r: seats10(x.r), b: seats10(x.b), t: text(x.t, 2000) };
    const seat = v => { if (!Number.isInteger(v) || v < 0 || v > 10) throw Error('seat'); return v; };
    const actions = g.actions.map(a => { if (!/^[a-z]{1,10}$/.test(a.t)) throw Error('step'); const b = { t: a.t }; if (a.n !== undefined) b.n = seat(a.n); if (a.by !== undefined) b.by = seat(a.by); if (a.w === 'red' || a.w === 'black') b.w = a.w; if (Number.isInteger(a.s) && a.s > 0 && a.s <= 3600) b.s = a.s; return b; });
    return { date: g.date, host: text(g.host, 40), seats: g.seats.map(s => ({ p: s.p, name: text(s.name, 40), role: s.role })), actions, adj, ...(Object.keys(notes).length ? { notes } : {}), ...(g.v === 2 || g.v === 3 ? { v: g.v } : {}), ...(Number.isInteger(g.mins) && g.mins > 0 && g.mins < 600 ? { mins: g.mins } : {}), ...(src ? { src } : {}) };
  };
  each(raw.players, (id, p) => {
    const name = text(p.name, 40).trim(), b = p.ban; if (!name) return false;
    out.players[id] = { name, created: n0(p.created) };
    if (b?.type === 'date' && okDay(b.until)) out.players[id].ban = { type: 'date', until: b.until, from: n0(b.from), why: text(b.why, 120) };
    if (b?.type === 'games' && b.games > 0) out.players[id].ban = { type: 'games', games: Math.floor(n0(b.games)), from: n0(b.from), why: text(b.why, 120) };
    return true;
  });
  each(raw.seasons, (id, s) => { const name = text(s.name, 40).trim(); if (!name || !okDay(s.start) || (s.end && !okDay(s.end))) return false; out.seasons[id] = { name, start: s.start, end: s.end || null, openedAt: n0(s.openedAt) }; return true; });
  const running = Object.keys(out.seasons).filter(id => !out.seasons[id].end); // only one may be open: keep the newest
  running.sort((x, y) => out.seasons[y].openedAt - out.seasons[x].openedAt).slice(1).forEach(id => { out.seasons[id].end = day(); });
  each(raw.games, (id, g) => {
    const x = table(g); if (!x) return false;
    const s = E.replay(x.seats, x.actions, x.v), c = rules(g.cfg); if (!s.winner) return false; // older games stop at the deciding vote, before the last minute
    out.games[id] = { ...x, cfg: c, winner: s.winner, rows: E.score(s, x.adj, c, x.src), ...(okId(g.season) && out.seasons[g.season] ? { season: g.season } : {}), savedAt: n0(g.savedAt) }; // points are worked out again, not trusted
    return true;
  });
  each(raw.visits, (id, v) => okDay(v.date) && okId(v.p) && !!(out.visits[v.date + '_' + v.p] = { date: v.date, p: v.p }));
  if (Array.isArray(raw.hosts)) for (const n of raw.hosts.slice(0, 100)) { const v = typeof n === 'string' ? text(n, 40).trim() : ''; if (v && !isHost(v, out.hosts)) out.hosts.push(v); }
  if (raw.settings && typeof raw.settings === 'object') out.settings = { ...rules(raw.settings), share: n0(raw.settings.share ?? 30), auto: raw.settings.auto !== false, fx: raw.settings.fx !== false, sound: raw.settings.sound !== false, club: text(raw.settings.club, 60).trim() || E.DEFAULTS.club };
  if (raw.live) try { const x = table(raw.live); if (x && okId(raw.live.id)) { const v = rulesOf(raw.live); E.replay(x.seats, x.actions, v); out.live = { id: raw.live.id, ...x, v, at: n0(raw.live.at), ...(n0(raw.live.began) ? { began: n0(raw.live.began) } : {}), ...(n0(raw.live.done) ? { done: n0(raw.live.done) } : {}) }; } } catch {}
  return out;
}
// Adding keeps everything already here. The same nickname means the same player, even when the ids differ.
function mergePlan(x) {
  const ids = {}, put = [], mine = new Map(players().map(p => [p.name.toLowerCase(), p.id])), to = id => ids[id] || id;
  for (const [id, p] of Object.entries(x.players)) {
    const old = D.players[id] ? id : mine.get(p.name.toLowerCase());
    if (old) ids[id] = old; else { put.push(['players/' + id, p]); mine.set(p.name.toLowerCase(), id); }
  }
  const terms = {}, byName = new Map(seasons().map(s => [s.name.toLowerCase(), s.id]));
  for (const [id, s] of Object.entries(x.seasons)) {
    const old = D.seasons[id] ? id : byName.get(s.name.toLowerCase());
    terms[id] = old || id;
    if (!old) put.push(['seasons/' + id, !s.end && openSeason() ? { ...s, end: day() } : s]); // yours stays the open one
  }
  const swap = l => l.map(r => ({ ...r, p: to(r.p) }));
  for (const [id, g] of Object.entries(x.games)) if (!D.games[id]) put.push(['games/' + id, { ...g, seats: swap(g.seats), rows: swap(g.rows), ...(g.season ? { season: terms[g.season] } : {}) }]);
  for (const [id, g] of Object.entries(x.games)) if (g.season && D.games[id] && !D.seasons[D.games[id].season]) put.push(['games/' + id, { ...D.games[id], season: terms[g.season] }]); // a game already here only gains the season it lacked
  const more = x.hosts.filter(n => !isHost(n)); if (more.length) put.push(['club/hosts', { names: [...hosts(), ...more] }]);
  for (const v of Object.values(x.visits)) { const k = v.date + '_' + to(v.p); if (!D.visits[k]) put.push(['visits/' + k, { date: v.date, p: to(v.p) }]); }
  return put;
}
function replacePlan(x) {
  const put = [];
  for (const c of ['players', 'seasons', 'games', 'visits']) {
    for (const [id, v] of Object.entries(x[c])) put.push([c + '/' + id, v]);
    for (const id of Object.keys(D[c])) if (!x[c][id]) put.push([c + '/' + id, null]); // removed last, after the new data is in
  }
  if (x.settings) put.push(['club/settings', x.settings]);
  if (x.hosts.length) put.push(['club/hosts', { names: x.hosts }]);
  if (x.live && !x.games[x.live.id]) put.push(['live/current', x.live]);
  return put;
}
async function applyPlan(list, msg = 'loaded') {
  incoming = null;
  if (mode === 'local') {
    for (const [path, v] of list) put(...path.split('/'), v);
    local.set('mafia-data', D);
    if (localStorage.getItem(shelf('mafia-data')) !== JSON.stringify(D)) { render(); return toast(t('full')); }
  } else {
    status('loadingFile');
    for (const [path, v] of list) { save(path, v); while (pending.size > 8) await new Promise(r => setTimeout(r, 40)); }
    while (pending.size) await new Promise(r => setTimeout(r, 60));
    if (statusKey === 'loadingFile') status('');
  }
  render(); toast(t(msg));
}

/* ---------- Theatre: what the table sees after a step ---------- */
const scene = () => S && { night: S.phase !== 'over' && E.isNight(S), over: S.phase === 'over', key: [S.day, S.phase, S.turn, S.qi, S.ballot?.i, news()?.key].join() };
function theatre(was, a) {
  if (!S || ui.tab !== 'game') return;
  const now = scene(), x = news(), box = document.querySelector('.console'), seat = n => $('s-' + n);
  if (now.over) {
    if (was && !was.over) { FX.rain(S.winner === 'red' ? [icon('citizen'), icon('citizen'), icon('sheriff')] : [icon('mafia'), icon('don'), icon('mafia')]); FX.mark(document.querySelector('.verdict'), 'fresh'); FX.play(audio, S.winner); }
    return;
  }
  if (!was || was.key !== now.key) FX.mark(box, 'fresh');
  if (now.night && !was?.night) FX.curtain('night', t('night', { n: E.opening(S) ? 0 : S.day }), t('citySleeps'));
  else if (!was || was.night && !now.night) FX.curtain('dawn', t('day', { n: S.day }), t('cityWakes'));
  if (x?.type === 'out' && was?.key !== now.key) { FX.play(audio, 'gavel'); FX.mark(document.querySelector('.table'), 'thud'); }
  if (a.t === 'foul') { const s = E.seat(S, a.n); if (s.fouls) FX.card(seat(a.n), s.fouls); }
  if (a.t === 'tech') FX.card(seat(a.n), 'T' + E.seat(S, a.n).tech, E.seat(S, a.n).tech > 1);
  if (a.t === 'kick' || a.t === 'left') FX.card(seat(a.n), '✕', true);
  if (a.t === 'shot') { const sh = E.rec(S).night?.shots || {}, team = E.alive(S).filter(k => E.isBlack(k.role)); if (a.n && !dead(a.n) && team.every(k => sh[k.n] === a.n)) FX.shot(seat(a.n)); }
  if (a.t === 'check') FX.mark(document.querySelector('.flip.open'), 'go');
  if (a.t === 'vote' || a.t === 'raise') { FX.mark(document.querySelector('.big-n'), 'bump'); FX.mark(seat(a.n), 'wave'); }
  if (a.t === 'nom') FX.mark(seat(a.n), 'wave');
}

/* ---------- Actions ---------- */
// A game in progress always follows today's rules, whatever page it was started on. Only finished games keep the rules they were played by.
// Never set fields on D's own objects: in the live app they are read-only and the change is lost without an error.
function writeLive(patch) { const l = { ...D.live.current, ...patch, v: rulesOf(D.live.current), at: Date.now() }; save('live/current', l); return l; }
let lastNext = 0;
const tooSoon = () => { const n = Date.now(), y = n - lastNext < 350; if (!y) lastNext = n; return y; }; // a double click must not skip a step
const ACT = {
  do(b) {
    const a = { t: b.dataset.t }; let live = D.live.current;
    if (b.dataset.n) a.n = +b.dataset.n;
    if (b.dataset.by) a.by = +b.dataset.by;
    if (b.dataset.w) a.w = b.dataset.w;
    if (a.t === 'next' && tooSoon()) return;
    if (a.t === 'nom') { // said once, it stands: only Undo takes it back. The engine still knows the old switch, for games saved with it.
      const by = E.speaker(S);
      if (E.rec(S).noms.some(x => !x.gone && (x.by === by || x.c === a.n))) return;
    }
    if (a.t === 'shot') { // tapping the same target again takes the shot back
      const sh = E.rec(S).night.shots, team = a.by ? [a.by] : E.alive(S).filter(x => E.isBlack(x.role)).map(x => x.n);
      if (team.every(n => sh[n] === a.n)) a.n = 0;
    }
    if (a.t === 'next' && ['speech', 'lastword', 'debate'].includes(S.phase)) { const s = Math.round(spoken() / 1000); if (s > 0) a.s = s; } // for the players' statistics
    const s = E.replay(live.seats, live.actions, rulesOf(live));
    if (E.apply(s, a)) { if (a.t === 'next') keepNote(); const was = scene(); live = D.live.current; writeLive({ actions: [...live.actions, a], ...(s.phase === 'over' ? { done: Date.now() } : {}) }); moved = true; ui.play = 'table'; render(); theatre(was, a); if (a.t === 'next') toTop(); }
  },
  ack() { if (tooSoon()) return; const x = news(), was = scene(); if (x) seen.set(x.key, D.live.current.actions.length); moved = true; keepNote(); render(); theatre(was, {}); toTop(); },
  note(b) { const n = +b.dataset.n, same = ui.note === n; keepNote(); if (!same) ui.note = n; render(); if (ui.note) { toTop(); $('note-text').focus({ preventScroll: true }); } },
  noteAdd() { keepNote(); render(); },
  noteNo() { ui.note = 0; ui.noteText = ''; render(); },
  undo() {
    FX.clear();
    const l = D.live.current, x = newsNow();
    if (x && seen.get(x.key) === l.actions.length) { seen.delete(x.key); return render(); } // back to the result screen
    if (l.actions.length) { writeLive({ actions: l.actions.slice(0, -1) }); render(); }
  },
  backup() { offer(`${EXAMPLE ? 'example' : 'coldborn'}-mafia-${day()}.json`, JSON.stringify({ app: 'coldborn-mafia', version: 1, savedAt: new Date().toISOString(), settings: cfg(), players: D.players, games: D.games, visits: D.visits, seasons: D.seasons, hosts: hosts(), live: D.live.current || null }, null, 1)); },
  csvRating() { const { top, low } = ratingData(), line = (x, i) => [i, x.name, ...ALL_COLS.map(c => { const v = c[2](x); return v === null ? '' : E.r2(v); })]; offer(`coldborn-rating-${day()}.csv`, csv([['#', t('pick'), ...ALL_COLS.map(c => (c[4] ? t(c[4]) + ': ' : '') + t(c[1]))], ...top.map((x, i) => line(x, i + 1)), ...low.map(x => line(x, ''))])); },
  csvGames() { offer(`coldborn-games-${day()}.csv`, csv([['date', 'host', 'colSeat', 'pick', 'colRole', 'colResult', 'bestguess', 'bonus', 'pen', 'total'].map(k => t(k)), ...games().flatMap(g => g.rows.map(r => [g.date, g.host, r.n, pname(r.p, r.name), t(r.role), t(r.win ? 'won' : 'lost'), r.best || 0, r.bonus || 0, r.pen || 0, E.r2(r.total)]))])); },
  pickFile() { $('b-file').click(); },
  cancelFile() { incoming = null; render(); },
  addFile() { applyPlan(mergePlan(incoming)); },
  replaceFile() { if (!D.live.current) applyPlan(replacePlan(incoming)); },
  run() { runTimer(!timer.end); },
  reset() { timer.end = 0; timer.used = 0; timer.left = timer.dur; paint(); },
  kick(b) {
    const n = +b.dataset.n, live = D.live.current, s = E.replay(live.seats, live.actions, rulesOf(live));
    E.apply(s, { t: 'kick', n });
    const off = s.gone.at(-1)?.off;
    confirmBox({ title: t('qKick', { x: who(n) }), text: `${s.phase === 'over' ? t(s.winner === 'red' ? 'endsRed' : 'endsBlack') : off ? t('offDay', { n: off }) : t('kickNoVote')}. ${t('qKickText')}`, yes: t('kickRules'), other: t('kickLeft') }, v => ACT.do({ dataset: { t: v === 'other' ? 'left' : 'kick', n } }));
  },
  guide(b) { showGuide(b.dataset.k); },
  share(b) { const s = b.dataset.id && { ...D.seasons[b.dataset.id] }; sharePicture(s ? seasonGames(b.dataset.id) : games().filter(g => g.date === b.dataset.d), s); },
  zoom(b) { // the same picture over the whole window; any tap or Escape closes it
    const d = document.createElement('dialog'); d.className = 'zoom'; d.append(b.firstElementChild.cloneNode(true)); d.onclick = () => d.close(); d.onclose = () => { d.remove(); b.focus(); };
    document.body.append(d); d.showModal();
  },
  hide() { ui.hide = !ui.hide; ui.play = 'table'; render(); },
  play(b) { ui.play = b.dataset.k; render(); scrollTo(0, 0); },
  lang(b) { ui.lang = I18N.lang = b.dataset.l; render(); },
  cols(b) { ui.cols = b.dataset.k; ui.sort = 'avg'; ui.dir = -1; render(); },
  sub(b) { go(b.dataset.k); },
  prof(b) { ui.prof = b.dataset.k; render(); },
  fsort(b) { const k = b.dataset.k; if (ui.fsort === k) ui.fdir *= -1; else { ui.fsort = k; ui.fdir = k === 'name' ? 1 : -1; } render(); },
  discard() { save('live/current', null); seen.clear(); render(); },
  saveGame() {
    const { id, date, host, seats, actions, adj, notes, began, done } = D.live.current, mins = Math.round((done - began) / 6e4), c = cfg(), rules = Object.fromEntries(['win', 'lose', 'best1', 'best2', 'best3', 'kick'].map(k => [k, c[k]]));
    save('games/' + id, { date, host, seats, actions, adj, v: S.v, ...(notes && Object.keys(notes).length ? { notes } : {}), cfg: rules, winner: S.winner, rows: E.score(S, adj, rules), ...(mins > 0 && mins < 600 ? { mins } : {}), ...(openSeason() ? { season: openSeason().id } : {}), savedAt: Date.now() });
    save('live/current', null); seen.clear();
    ui.hist = 'evenings'; ui.eve = date; ui.game = null; toast(t('saved')); go('history'); // the evening's games and awards so far
  },
  role(b) {
    const me = draft.seats[+b.dataset.i], r = b.dataset.r;
    if (me.role === r) me.role = ''; // a second tap clears it
    else if (roleCount(r) < NEED[r]) me.role = r;
    keepDraft(); render();
  },
  rest() { for (const s of draft.seats) s.role ||= 'citizen'; keepDraft(); render(); },
  deal() { const r = shuffled(ROLES.flatMap(k => Array(NEED[k]).fill(k))); draft.seats.forEach((s, i) => { s.role = r[i]; }); keepDraft(); render(); FX.mark(document.querySelector('.seats'), 'dealt'); },
  shuffle() { const n = shuffled(draft.seats.map(s => s.name)); draft.seats.forEach((s, i) => { s.name = n[i]; }); keepDraft(); render(); FX.mark(document.querySelector('.seats'), 'mixed'); },
  clear() { draft = { ...blankDraft(), host: draft.host }; keepDraft(); render(); },
  same() { draft.seats = games()[0].rows.map(r => ({ name: pname(r.p, r.name), role: '' })); keepDraft(); render(); },
  start() {
    if (setupIssues().length) return;
    const seats = draft.seats.map(s => {
      let p = findPlayer(s.name);
      if (!p) { p = { id: uid(), name: s.name.trim() }; save('players/' + p.id, { name: p.name, created: Date.now() }); }
      return { p: p.id, name: p.name, role: s.role };
    });
    save('live/current', { id: uid(), date: draft.date || day(), host: draft.host.trim(), seats, actions: [], adj: {}, v: RULES, at: Date.now(), began: Date.now() });
    draft = { ...blankDraft(), host: draft.host }; keepDraft(); moved = true; render(); theatre(null, {}); scrollTo(0, 0);
  },
  sort(b) { const k = b.dataset.k; if (ui.sort === k) ui.dir *= -1; else { ui.sort = k; ui.dir = k === 'name' ? 1 : -1; } render(); },
  psort(b) { const k = b.dataset.k; if (ui.psort === k) ui.pdir *= -1; else { ui.psort = k; ui.pdir = k === 'name' ? 1 : -1; } render(); },
  copy() {
    const { top, low } = ratingData(), line = (x, i) => [i, x.name, ...ALL_COLS.map(c => show(c, x))].join('\t');
    const text = [['#', t('pick'), ...ALL_COLS.map(c => (c[4] ? t(c[4]) + ': ' : '') + t(c[1]))].join('\t'), ...top.map((x, i) => line(x, i + 1)), ...low.map(x => line(x, ''))].join('\n');
    navigator.clipboard.writeText(text).then(() => toast(t('copied')), () => toast(t('noCopy')));
  },
  player(b) { ui.backTo = ui.tab; ui.player = b.dataset.id; go('players'); },
  back() { ui.player = null; go(ui.backTo || 'players'); },
  eve(b) { ui.edit = null; ui.eve = ui.eve === b.dataset.d ? null : b.dataset.d; ui.game = null; stay(b); },
  hist(b) { ui.hist = b.dataset.k; render(); },
  goSeasons() { ui.hist = 'seasons'; go('history'); },
  season(b) { ui.season = ui.season === b.dataset.id ? null : b.dataset.id; stay(b); },
  seasonRating(b) { ui.period = b.dataset.id; ui.cols = 'main'; ui.sort = 'avg'; ui.dir = -1; go('rating'); },
  endSeason(b) { if (D.live.current) return; const id = b.dataset.id, last = seasonGames(id)[0]?.date || day(); save('seasons/' + id, { ...D.seasons[id], end: last > day() ? last : day() }); ui.season = id; toast(t('seasonEnded')); render(); },
  reopenSeason(b) { if (openSeason()) return; save('seasons/' + b.dataset.id, { ...D.seasons[b.dataset.id], end: null }); render(); },
  delSeason(b) { const id = b.dataset.id; ui.season = undefined; applyPlan([...seasonGames(id).map(g => { const { id: k, season, ...x } = g; return ['games/' + k, x]; }), ['seasons/' + id, null]], 'seasonDeleted'); },
  openGame(b) { ui.edit = null; ui.hist = 'evenings'; ui.eve = D.games[b.dataset.id].date; ui.game = ui.game === b.dataset.id && ui.tab === 'history' ? null : b.dataset.id; if (ui.tab !== 'history') go('history'); else stay(b); },
  delHost(b) { saveHosts(hosts().filter((n, i) => i !== +b.dataset.i)); render(); }, // games they hosted keep the name
  editGame(b) { ui.edit = ui.edit === b.dataset.id ? null : b.dataset.id; render(); },
  delGame(b) { save('games/' + b.dataset.id, null); ui.edit = null; toast(t('gameDeleted')); render(); },
  delPlayer() { const id = ui.player; for (const [k, v] of Object.entries(D.visits)) if (v.p === id) save('visits/' + k, null); save('players/' + id, null); ui.player = null; render(); },
  unban() { const { ban, ...p } = D.players[ui.player]; save('players/' + ui.player, p); render(); },
  visit(b) { const k = b.dataset.d + '_' + b.dataset.id; save('visits/' + k, D.visits[k] ? null : { date: b.dataset.d, p: b.dataset.id }); render(); },
  check(b) { ui.check = b.dataset.d || day(); render(); document.querySelector('.checkin').scrollIntoView({ block: 'nearest' }); },
  checkDone() { ui.check = null; render(); }
};
// Actions that ask first: what will happen, in words, and a button named after it. Returns nothing when there is no need to ask.
const ASK = {
  do: b => b.dataset.t === 'end' && { title: t('qEnd', { x: t(b.dataset.w + 'Win') }), text: t('qEndText'), yes: t('endGame') },
  discard: () => ({ title: t('qDiscard'), text: `${t('discardHint')} ${t('noUndo')}`, yes: t('discard') }),
  delGame: b => { const g = D.games[b.dataset.id]; return { title: t('qDelGame'), text: `${showDay(g.date)}, ${t(g.winner + 'Win')}. ${t('qDelGameText')} ${t('noUndo')}`, yes: t('delGame') }; },
  delPlayer: () => ({ title: t('qDelPlayer', { x: D.players[ui.player].name }), text: `${t('qDelPlayerText')} ${t('noUndo')}`, yes: t('del') }),
  endSeason: b => ({ title: t('qEndSeason', { x: D.seasons[b.dataset.id].name }), text: t('qEndSeasonText'), yes: t('endSeason') }),
  delSeason: b => ({ title: t('qDelSeason', { x: D.seasons[b.dataset.id].name }), text: `${t('delSeasonHint')} ${t('noUndo')}`, yes: t('delSeason') }),
  replaceFile: () => ({ title: t('qReplace'), text: `${t('qReplaceText', { x: incoming.name })} ${t('noUndo')}`, yes: t('replaceFile') }),
  clear: () => draft.seats.some(s => s.name.trim() || s.role) && { title: t('qClear'), text: t('qClearText'), yes: t('clear') }
};
function confirmBox({ title, text, yes, field, other }, then) {
  const d = document.createElement('dialog');
  d.id = 'ask'; d.setAttribute('aria-labelledby', 'ask-title');
  d.innerHTML = `<form method="dialog"><h2 id="ask-title">${h(title)}</h2>${field ? `<label>${field}<input id="ask-text" maxlength="40" autocomplete="off" autofocus></label>` : `<p>${h(text)}</p>`}<div class="row"><button id="ask-no" type="button" ${field ? '' : 'autofocus'}>${t('cancel')}</button>${other ? `<button id="ask-other" value="other">${h(other)}</button>` : ''}<button id="ask-yes" class="go" value="yes">${h(yes)}</button></div></form>`;
  const end = ok => { if (!d.isConnected) return; const v = field ? d.querySelector('input').value : ok; d.close(); d.remove(); if (ok) then(v); };
  d.querySelector('#ask-no').addEventListener('click', () => end());
  d.addEventListener('click', e => { if (e.target === d) end(); }); // a tap outside cancels
  d.addEventListener('submit', e => { e.preventDefault(); end(e.submitter?.value); });
  d.addEventListener('cancel', e => { e.preventDefault(); end(); }); // Escape
  document.body.append(d); d.showModal();
}
const FORM = {
  addHost() { const n = $('host-new').value; if (n.trim() && isHost(n)) return toast(t('hostExists', { x: n.trim() })); if (addHost(n)) { $('host-new').value = ''; lastHtml = ''; render(); $('host-new').focus(); } },
  season() {
    if (openSeason()) return;
    const name = $('season-name').value.trim(), past = $('season-past')?.checked ? homeless() : []; if (!name) return toast(t('typeSeason'));
    if (seasons().some(s => s.name.toLowerCase() === name.toLowerCase())) return toast(t('seasonExists'));
    const id = uid(), start = past.map(g => g.date).concat(day()).sort()[0];
    ui.season = ui.period = id;
    applyPlan([['seasons/' + id, { name, start, end: null, openedAt: Date.now() }], ...past.map(({ id: k, ...g }) => ['games/' + k, { ...g, season: id }])], 'seasonOpened');
  },
  seasonRename() { const n = $('s-name').value.trim(), id = ui.season; if (!n) return toast(t('typeSeason')); if (seasons().some(s => s.id !== id && s.name.toLowerCase() === n.toLowerCase())) return toast(t('seasonExists')); save('seasons/' + id, { ...D.seasons[id], name: n }); toast(t('renamed')); render(); },
  addPlayer() { if (!canEdit) return; const n = $('find').value.trim(); if (!n) return toast(t('typeName')); if (findPlayer(n)) return toast(t('exists', { x: n })); save('players/' + uid(), { name: n, created: Date.now() }); ui.find = ''; $('find').value = ''; lastHtml = ''; render(); $('find').focus(); },
  rename() { const n = $('rename').value.trim(), o = findPlayer(n); if (!n) return toast(t('typeName')); if (o && o.id !== ui.player) return toast(t('exists', { x: o.name })); const was = D.players[ui.player].name; save('players/' + ui.player, { ...D.players[ui.player], name: n }); if (isHost(was)) saveHosts(hosts().map(x => x.toLowerCase() === was.toLowerCase() ? n : x)); toast(t('renamed')); render(); },
  ban() {
    const why = $('ban-why').value.trim(), date = $('ban-type').value === 'date', until = $('ban-until').value, n = Math.floor(+$('ban-games').value);
    if (date ? !until || until < day() : !(n > 0)) return toast(t(date ? 'badDate' : 'badNum'));
    save('players/' + ui.player, { ...D.players[ui.player], ban: date ? { type: 'date', until, from: Date.now(), why } : { type: 'games', games: n, from: Date.now(), why } }); render();
  },
  cfg() {
    const c = {};
    for (const x of document.querySelectorAll('[data-cfg]')) c[x.dataset.cfg] = x.type === 'checkbox' ? x.checked : x.type === 'number' ? Math.max(0, +x.value || 0) : x.value.trim() || E.DEFAULTS.club;
    save('club/settings', c); toast(t('rulesSaved')); render();
  }
};
function go(tab) { if (location.hash === '#' + tab) render(); else location.hash = tab; scrollTo(0, 0); }
// On a phone the console is above the seats: bring it back after each step.
// Opening one evening closes another above it: the header that was tapped keeps its place on the screen.
function stay(b) { const id = b.id, y = b.getBoundingClientRect().top; render(); const x = id && $(id)?.closest('article, .match'); if (x) scrollBy(0, x.getBoundingClientRect().top + x.clientTop - y); } // the card, because its header may be stuck to the top of the window
function toTop() { const c = document.querySelector('.console, .verdict'); if (c && c.getBoundingClientRect().top < 0) c.scrollIntoView({ block: 'start' }); }

document.addEventListener('click', e => {
  const b = e.target.closest('button[data-act]');
  if (!b || b.disabled) return;
  if (e.detail) b.blur(); // so Space and Enter stay shortcuts after a mouse click
  const q = ASK[b.dataset.act]?.(b);
  if (q) confirmBox(q, () => ACT[b.dataset.act](b)); else ACT[b.dataset.act](b);
});
document.addEventListener('toggle', e => { const k = e.target.dataset?.keep; if (k && k !== 'differ' && e.target.isConnected && ui.open[k] !== e.target.open) { ui.open[k] = e.target.open; local.set('mafia-ui', { ...local.get('mafia-ui', {}), open: ui.open }); } }, true);
document.addEventListener('submit', e => { if (e.target.closest('dialog')) return; e.preventDefault(); FORM[e.target.dataset.form]?.(); });
document.addEventListener('input', e => {
  const x = e.target, k = x.dataset.in;
  if (k === 'note') ui.noteText = x.value;
  else if (k === 'noted') { setNote(+x.dataset.n, x.dataset.d, x.value); dirty = true; }
  else if (k === 'seat') { draft.seats[+x.dataset.i].name = x.value; keepDraft(); setupBits(); openMenu(x, x.value); }
  else if (k === 'date') { draft.date = x.value; keepDraft(); }
  else if (k === 'period') { ui.period = x.value; render(); }
  else if (k === 'find') { ui.find = x.value; const q = x.value.trim().toLowerCase(); for (const r of document.querySelectorAll('tr[data-name]')) r.style.display = r.dataset.name.includes(q) ? '' : 'none'; }
  else if (k === 'banType') { const d = x.value === 'date'; $('ban-d').hidden = !d; $('ban-d').style.display = d ? '' : 'none'; $('ban-g').style.display = d ? 'none' : ''; }
});
document.addEventListener('change', e => {
  const x = e.target;
  if (x.id === 'b-file') {
    const f = x.files[0]; x.value = '';
    if (f) f.text().then(s => { incoming = readBackup(JSON.parse(s)); if (!incoming) throw 0; incoming.name = f.name; }).catch(() => { incoming = null; toast(t('notBackup')); }).finally(render);
    return;
  }
  if (x.dataset.in === 'checkDate') { if (x.value && x.value <= day()) ui.check = x.value; else toast(t('pastDate')); lastHtml = ''; render(); return; }
  if (x.dataset.in === 'from' || x.dataset.in === 'to') { ui[x.dataset.in] = x.value; render(); return; }
  if (x.dataset.in === 'host' || x.dataset.in === 'ghost') {
    const set = v => { if (x.dataset.g) save('games/' + x.dataset.g, { ...D.games[x.dataset.g], host: v }); else { draft.host = v; keepDraft(); } lastHtml = ''; render(); };
    if (x.value !== '+') return set(x.value);
    lastHtml = ''; render(); // the list goes back to the old choice unless a name is given
    return confirmBox({ title: t('newHost'), field: t('nick'), yes: t('add') }, v => { v = addHost(v); if (v) set(v); });
  }
  if (x.dataset.in === 'gseason') { const { season, ...g } = D.games[x.dataset.g]; save('games/' + x.dataset.g, x.value ? { ...g, season: x.value } : g); render(); return; }
  if (x.dataset.in !== 'adj') return;
  const gid = x.dataset.g, n = x.dataset.n, src = gid ? D.games[gid] : D.live.current;
  const adj = { ...src.adj, [n]: { ...src.adj?.[n], [x.dataset.k]: Math.max(0, +x.value || 0) } };
  const s = E.replay(src.seats, src.actions, gid ? src.v : rulesOf(src)), rows = E.score(s, adj, gid ? src.cfg : cfg(), src.src);
  if (gid) save('games/' + gid, { ...src, adj, rows }); else writeLive({ adj });
  $(`total${gid}-${n}`).textContent = num(rows[n - 1].total);
  dirty = true;
});
document.addEventListener('keydown', e => {
  if (ui.tab !== 'game' || ui.play !== 'table' || !S || S.phase === 'over' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,select,textarea,button,summary,a')) return;
  if (e.code === 'Space') { e.preventDefault(); if (timer.dur) runTimer(!timer.end); }
  else if (e.key === 'Enter') $('next')?.click();
  else if (e.code === 'KeyU') ACT.undo();
  else if (e.code === 'KeyN' && E.speaker(S)) { e.preventDefault(); ACT.note({ dataset: { n: E.speaker(S) } }); }
});
// In a note Enter puts it away, Shift+Enter starts a new line, Escape drops it.
document.addEventListener('keydown', e => { if (e.target.id !== 'note-text' || e.isComposing) return; if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ACT.noteAdd(); } else if (e.key === 'Escape') ACT.noteNo(); });
addEventListener('pagehide', () => keepNote());
// Tapping the current tab goes back to its first page, e.g. from a player to the list.
// One tooltip for every chart: follows the pointer, and a tap on a phone.
const tip = Object.assign(document.createElement('div'), { id: 'tip', hidden: true }); document.body.append(tip);
addEventListener('pointerover', e => { const c = e.target.closest?.('[data-tip]'); tip.hidden = !c; if (!c) return; tip.textContent = c.dataset.tip; const r = c.getBoundingClientRect(); tip.style.left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, r.left + r.width / 2 - tip.offsetWidth / 2)) + 'px'; tip.style.top = Math.max(8, r.top - tip.offsetHeight - 6) + 'px'; });
addEventListener('scroll', () => { tip.hidden = true; }, true);
$('tabs').addEventListener('click', e => { const l = e.target.closest('a'); if (l && l.hash === location.hash && (ui.player || ui.tab === 'game' && ui.play !== 'table')) { ui.player = null; ui.play = 'table'; render(); scrollTo(0, 0); } });
$('help').addEventListener('click', () => { if (ui.tab !== 'help') ui.ask = guideFor(); });
addEventListener('hashchange', () => { if (location.hash !== '#players') ui.player = null; ui.play = 'table'; render(); if (ui.tab === 'help' && ui.ask) showGuide(ui.ask); ui.ask = null; });
const boot = document.querySelector('.loading p'); if (boot) boot.textContent = t('opening');
connect();
}
