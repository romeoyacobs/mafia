// Opens the real app in a hidden Edge or Chrome for app.test.js. No packages needed: Node talks to the browser directly.
const { spawn } = require('node:child_process'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const wait = ms => new Promise(r => setTimeout(r, ms));
const BROWSERS = [process.env.BROWSER_PATH, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/usr/bin/google-chrome', '/usr/bin/chromium'];

// Runs inside the page before the app does.
function inject(o) {
  const clone = x => JSON.parse(JSON.stringify(x));
  const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
  if (!sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.clear(); for (const [k, v] of Object.entries(o.storage)) localStorage.setItem(k, JSON.stringify(v)); }
  const real = Date.now.bind(Date), skew = { ms: 0 };
  Date.now = () => real() + skew.ms;
  window.T = { skew, acts: new Set(), files: [], copied: '', writes: 0 };
  document.addEventListener('click', e => { const b = e.target.closest?.('button[data-act]'); if (b && !b.disabled) T.acts.add('act:' + b.dataset.act + (b.dataset.t ? ':' + b.dataset.t : '')); }, true);
  document.addEventListener('submit', e => { if (e.target.dataset.form) T.acts.add('form:' + e.target.dataset.form); }, true);
  for (const k of ['input', 'change']) document.addEventListener(k, e => { if (e.target.dataset?.in) T.acts.add('in:' + e.target.dataset.in); }, true);
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: async s => { T.copied = s; } } });
  HTMLAnchorElement.prototype.click = function () { if (this.download) fetch(this.href).then(r => r.blob()).then(async b => T.files.push({ name: this.download, text: new TextDecoder('utf-8', { ignoreBOM: true }).decode(await b.arrayBuffer()) })); else this.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); };
  if (!o.live) return;
  // A stand-in for the shared database: documents come back read-only, writes arrive a little later, and only plain JSON is accepted.
  const store = sessionStorage.db ? JSON.parse(sessionStorage.db) : clone(o.live), subs = {};
  const emit = col => { for (const f of subs[col] || []) f({ metadata: { fromCache: false, hasPendingWrites: false }, docs: Object.entries(store[col] || {}).map(([id, d]) => ({ id, data: () => freeze(clone(d)) })) }); };
  const write = async (p, data) => {
    await new Promise(r => setTimeout(r, 5));
    if (o.viewer) throw Object.assign(Error('no'), { code: 'invalid_argument' });
    const [col, id] = p.split('/'); T.writes++;
    if (data === null) delete store[col]?.[id];
    else { const bad = (x, k) => { if (x === undefined || typeof x === 'number' && !Number.isFinite(x)) throw Error('Not JSON: ' + p + ' ' + k); if (x && typeof x === 'object') for (const i in x) bad(x[i], k + '.' + i); }; bad(data, ''); (store[col] ||= {})[id] = clone(data); }
    sessionStorage.db = JSON.stringify(store); emit(col);
  };
  T.store = store;
  window.claude = { use: async k => ({
    db: { doc: p => ({ set: d => write(p, d), delete: () => write(p, null) }), collection: c => ({ onSnapshot(f) { (subs[c] ||= []).push(f); setTimeout(() => emit(c), 5); } }) },
    user: { canEdit: async () => !o.viewer },
    downloads: { save: async ({ filename, data }) => { if (data instanceof Blob) { const i = await createImageBitmap(data); T.files.push({ name: filename, type: data.type, size: data.size, w: i.width, h: i.height }); } else T.files.push({ name: filename, text: data }); } }
  })[k] };
}

async function launch() {
  const exe = BROWSERS.find(x => x && fs.existsSync(x));
  if (!exe) throw Error('Edge or Chrome is needed. Set BROWSER_PATH to its program file.');
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png' }, me = { seed: null, done: new Set() };
  const server = http.createServer((q, r) => {
    const n = new URL(q.url, 'http://x').pathname.slice(1).replace(/\.\./g, '') || 'index.html';
    if (n === 'data.js') { r.writeHead(me.seed ? 200 : 404, { 'content-type': types['.js'] }); return r.end(me.seed ? 'window.CLUB_DATA = ' + JSON.stringify(me.seed) : ''); }
    if (n === 'favicon.ico') { r.writeHead(204); return r.end(); }
    fs.readFile(path.join(__dirname, n), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(n)] || 'text/plain', 'cache-control': 'no-store' }); r.end(b); });
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mafia-test-'));
  const proc = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
  const file = path.join(dir, 'DevToolsActivePort');
  for (let i = 0; i < 150 && !fs.existsSync(file); i++) await wait(100);
  await wait(100);
  const [port, ws] = fs.readFileSync(file, 'utf8').split('\n'), sock = new WebSocket(`ws://127.0.0.1:${port}${ws.trim()}`);
  await new Promise((r, x) => { sock.onopen = r; sock.onerror = x; });
  let seq = 0; const waiting = new Map(), pages = new Map();
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { const id = ++seq; waiting.set(id, { ok, no, method }); sock.send(JSON.stringify({ id, method, params, sessionId })); });
  sock.onmessage = m => {
    const d = JSON.parse(m.data);
    if (d.id) { const w = waiting.get(d.id); waiting.delete(d.id); return d.error ? w.no(Error(w.method + ': ' + d.error.message)) : w.ok(d.result); }
    const p = pages.get(d.sessionId); if (!p) return;
    if (d.method === 'Page.screencastFrame') { p.cast?.push([d.params.metadata.timestamp, d.params.data]); send('Page.screencastFrameAck', { sessionId: d.params.sessionId }, d.sessionId).catch(() => {}); return; }
    if (d.method === 'Runtime.exceptionThrown') { const e = d.params.exceptionDetails; p.errors.push(e.exception?.description || e.text); }
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') p.errors.push(d.params.args.map(a => a.value ?? a.description).join(' '));
  };

  // open({ data, live, viewer, storage, lang, hash, width }): data = a local copy's data, live = the live app's collections
  me.open = async ({ data, live, viewer, storage = {}, lang = 'en', hash = '', width = 1280, height = 900, fonts, folder, page = 'index.html' } = {}) => {
    const { browserContextId } = await send('Target.createBrowserContext'), { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId }), { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const s = (m, x) => send(m, x, sessionId), p = { errors: [] };
    pages.set(sessionId, p);
    await Promise.all([s('Page.enable'), s('Runtime.enable'), s('Network.enable')]);
    if (!fonts) await s('Network.setBlockedURLs', { urls: ['*fonts.googleapis.com*', '*fonts.gstatic.com*'] });
    const set = { storage: { 'mafia-ui': { lang }, ...(data ? { 'mafia-data': data } : {}), ...storage }, live, viewer };
    await s('Page.addScriptToEvaluateOnNewDocument', { source: `(${inject})(${JSON.stringify(set)})` });
    p.eval = async (f, ...a) => {
      const r = await s('Runtime.evaluate', { expression: typeof f === 'string' ? f : `(${f})(...${JSON.stringify(a)})`, awaitPromise: true, returnByValue: true, userGesture: true });
      if (r.exceptionDetails) throw Error((r.exceptionDetails.exception?.description || r.exceptionDetails.text) + '\nin ' + String(f).slice(0, 200));
      return r.result.value;
    };
    p.until = async (f, ...a) => { for (let i = 0; i < 100; i++) { try { const v = await p.eval(f, ...a); if (v) return v; } catch (e) { if (i > 95) throw e; } await wait(30); } throw Error('Never happened: ' + f + ' ' + JSON.stringify(a)); };
    p.size = (w, hgt = 900) => s('Emulation.setDeviceMetricsOverride', { width: w, height: hgt, deviceScaleFactor: 1, mobile: w < 700 });
    p.go = async h => { await p.eval(x => { location.hash = x; }, h); await wait(40); };
    p.load = async h => { await p.keep(); await s('Page.navigate', { url: `${folder ? require('node:url').pathToFileURL(path.join(__dirname, page)) : base + (page === 'index.html' ? '' : page)}?${++seq}#${h}` }); await wait(80); await p.until(() => !document.querySelector('#main .loading') && !!document.querySelector('#main h1')); };
    p.keep = async () => { for (const k of await p.eval(() => window.T ? [...T.acts] : [])) me.done.add(k); };
    // Taps like a person: the button has to be there and switched on.
    p.click = async (sel, n = 0) => { await p.eval((q, i) => { const b = document.querySelectorAll(q)[i]; if (!b) throw Error('Not on the page: ' + q); if (b.disabled) throw Error('Switched off: ' + q); b.click(); }, sel, n); await wait(12); };
    p.type = async (sel, v) => { await p.eval((q, x) => { const b = document.querySelector(q); if (!b) throw Error('Not on the page: ' + q); b.focus(); if (b.type === 'checkbox') b.checked = x; else b.value = x; b.dispatchEvent(new Event('input', { bubbles: true })); b.dispatchEvent(new Event('change', { bubbles: true })); }, sel, v); await wait(12); };
    p.text = sel => p.eval(q => document.querySelector(q)?.innerText.replace(/\s+/g, ' ').trim() ?? null, sel);
    p.all = sel => p.eval(q => [...document.querySelectorAll(q)].map(x => x.innerText.replace(/\s+/g, ' ').trim()), sel);
    p.has = sel => p.eval(q => !!document.querySelector(q), sel);
    p.off = sel => p.eval(q => document.querySelector(q).disabled, sel);
    p.pass = ms => p.eval(x => { T.skew.ms += x; }, ms);
    p.next = async (k = 1) => { while (k--) { await p.pass(400); await p.click('#next'); } };
    p.key = async (key, code = key) => { const x = { key, code, windowsVirtualKeyCode: { Enter: 13, Escape: 27, ' ': 32, ArrowDown: 40, ArrowUp: 38, u: 85 }[key] }; await s('Input.dispatchKeyEvent', { type: 'keyDown', ...x, ...(key.length === 1 || key === 'Enter' ? { text: key === 'Enter' ? '\r' : key } : {}) }); await s('Input.dispatchKeyEvent', { type: 'keyUp', ...x }); await wait(20); };
    p.yes = async () => { await p.click('#ask-yes'); await wait(15); };
    p.toast = () => p.eval(() => document.getElementById('toast').hidden ? '' : document.getElementById('toast').textContent);
    p.db = async () => { await wait(40); return live ? p.eval(() => T.store) : p.eval(() => JSON.parse(localStorage.getItem('mafia-data') || '{}')); };
    p.file = async (sel, name, text) => p.eval((q, n, x) => { const d = new DataTransfer(), f = document.querySelector(q); d.items.add(new File([x], n)); f.files = d.files; f.dispatchEvent(new Event('change', { bubbles: true })); }, sel, name, text).then(() => wait(60));
    p.pic = async () => Buffer.from((await s('Page.captureScreenshot', { format: 'webp', quality: 82 })).data, 'base64');
    p.scale = (w, hgt, k) => s('Emulation.setDeviceMetricsOverride', { width: w, height: hgt, deviceScaleFactor: k, mobile: w < 700 });
    p.record = async () => { p.cast = []; await s('Page.bringToFront'); await s('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1 }); };
    p.stop = async () => { await s('Page.stopScreencast'); const c = p.cast; p.cast = null; return c; }; // [[seconds, picture], …]
    p.shot = async file => { await wait(900); fs.writeFileSync(file, Buffer.from((await s('Page.captureScreenshot', { format: 'png' })).data, 'base64')); };
    p.close = async () => { await p.keep(); pages.delete(sessionId); await send('Target.disposeBrowserContext', { browserContextId }); if (p.errors.length) throw Error('Errors on the page:\n' + p.errors.join('\n')); };
    await p.size(width, height);
    await p.load(hash);
    return p;
  };
  me.close = async () => {
    await send('Browser.close').catch(() => {}); sock.close(); server.close(); server.closeAllConnections();
    await Promise.race([new Promise(r => proc.exitCode !== null ? r() : proc.once('exit', r)), wait(4000)]);
    for (let i = 0; i < 10; i++) try { fs.rmSync(dir, { recursive: true, force: true }); break; } catch { await wait(200); }
  };
  return me;
}
module.exports = { launch, wait };
