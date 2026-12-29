// Records the real app with an invented club and edits it into announcement videos: video/*.mp4. Run: node make-video.js
const fs = require('node:fs'), path = require('node:path'), E = require('./engine.js'), { launch, wait } = require('./browser-driver.js'), sound = require('./video-sound.js'), { sampleClub } = require('./sample-club.js');
const NAMES = ['Лис', 'Сокіл', 'Ніка', 'Марс', 'Тінь', 'Зоря', 'Вітер', 'Тигр', 'Роза', 'Бурштин', 'Грім', 'Іскра'], CAST = ['citizen', 'mafia', 'citizen', 'sheriff', 'citizen', 'don', 'citizen', 'citizen', 'mafia', 'citizen'];
const TEXT = { intro: ['Новий застосунок', 'для інтелектуальної мафії'], seat: ['Розсадка й ролі', 'Уся гра готова за кілька дотиків'], day: ['Промови без хаосу', 'Таймер, виставлення, звичайні й технічні фоли'], vote: ['Голосування', 'Видно, хто за кого голосував і хто вибуває'], night: ['Ніч', 'Постріли мафії, перевірки дона й шерифа'], win: ['Бали рахуються самі', 'Кращий хід, бонуси, штрафи, протокол'], rating: ['Рейтинг і сезони', 'Середній бал, нагороди, найкращі за ролями'], player: ['Статистика гравця', 'Промови, голосування, друзі й суперники'], medals: ['Досягнення', 'Бронза, срібло й золото за гру та вечори'], share: ['Картинка для соцмереж', 'Підсумок вечора або сезону одним дотиком'], outro: ['Гарної гри!', 'Українською та англійською, на телефоні й ноутбуці'] };
const LOOK = { portrait: { W: 1080, H: 1920, vw: 400, vh: 720, k: 2.1, frame: [120, 356, 840, 1512] }, landscape: { W: 1920, H: 1080, vw: 1280, vh: 720, k: 1.2, frame: [192, 178, 1536, 864] } };

function club(live) {
  const players = Object.fromEntries(NAMES.map((name, i) => ['p' + i, { name, created: 1 }])), games = {}, cfg = { win: 2, lose: 1, best1: .2, best2: .5, best3: .8, kick: .5 };
  ['2026-10-02', '2026-10-02', '2026-10-09', '2026-10-16', '2026-10-16', '2026-10-23', '2026-10-30', '2026-10-30'].forEach((date, g) => {
    const seats = [...NAMES.keys()].sort((a, b) => (a * 7 + g * 5) % 12 - (b * 7 + g * 5) % 12).filter(i => i !== 11 || g === 3).slice(0, 10).map((k, i) => ({ p: 'p' + k, name: NAMES[k], role: ['don', 'mafia', 'mafia', 'sheriff', ...Array(6).fill('citizen')][(i * 3 + g) % 10] })), w = g % 3 ? 'red' : 'black', actions = [{ t: 'end', w }];
    const adj = {}; seats.forEach((s, i) => { if ((i + g) % 3 === 0) adj[i + 1] = { bonus: ((i * 7 + g * 3) % 6 + 1) / 10 }; }); games['g' + g] = { date, host: 'Мирослава', seats, actions, adj, v: 2, cfg, winner: w, rows: E.score(E.replay(seats, actions, 2), adj, cfg), savedAt: g + 1, season: 's1' };
  });
  return { players, games, visits: {}, club: { settings: { ...E.DEFAULTS, sound: false }, hosts: { names: ['Мирослава'] } }, seasons: { s1: { name: 'Осінь 2026', start: '2026-10-02', end: null, openedAt: 1 } }, live: live ? { current: { id: 'v', date: '2026-11-06', host: 'Мирослава', seats: CAST.map((role, i) => ({ p: 'p' + i, name: NAMES[i], role })), actions: live, adj: {}, at: 1, v: 2 } } : {} };
}
const X = { t: 'next' }, nom = n => ({ t: 'nom', n });
// Each scene: [text, live actions or null, page, what happens]. tap() shows where the finger goes.
const SCENES = [
  ['seat', null, 'game', async (p, { tap, rest }) => { await rest(500); await tap('#same'); await rest(900); await tap('#shuffle'); await rest(700); await tap('#deal'); await rest(700); await p.eval(() => document.querySelector('.seats').scrollIntoView({ behavior: 'smooth' })); await rest(1500); }],
  ['day', [nom(6), X], 'game', async (p, { tap, rest }) => { await rest(700); await tap('#nom-3'); await rest(900); await tap('#next'); await rest(700); await tap('#nom-9'); await rest(700); await tap('#foul-8'); await rest(1100); await tap('#tech-4'); await rest(1100); }],
  ['vote', [nom(6), X, nom(3), ...Array(9).fill(X)], 'game', async (p, { tap, rest, mark }) => { await rest(1400); await tap('#next'); await rest(300); for (const n of [1, 3, 4, 5, 7, 8]) await tap('#vote-' + n, 90); await rest(400); await tap('#next'); await rest(600); await tap('#next'); mark('gavel'); await rest(2300); }],
  ['night', [nom(6), ...Array(9).fill(X)], 'game', async (p, { tap, rest }) => { await rest(300); await tap('#next', 300); await rest(2900); await tap('#shot-7'); await rest(1100); await tap('#next'); await rest(500); await tap('#check-4'); await rest(1300); await tap('#next'); await rest(400); await tap('#check-2'); await rest(1300); await tap('#next'); await rest(2000); }],
  ['win', [{ t: 'nom', n: 6 }, X, nom(3), ...Array(9).fill(X)], 'game', async (p, { tap, rest, mark }) => { await rest(300); await p.click('#play-menu'); await p.click('#endr'); mark('win'); await p.click('#ask-yes'); await rest(2000); await p.eval(() => document.querySelector('.score').scrollIntoView({ behavior: 'smooth', block: 'center' })); await rest(700); await p.type('#bonus-4', '0.6'); await rest(600); await p.type('#bonus-1', '0.3'); await rest(1100); }],
  ['rating', null, 'rating', async (p, { tap, rest }) => { await rest(1700); await p.eval(() => document.querySelector('#cols-main').scrollIntoView({ behavior: 'smooth' })); await rest(1300); await tap('#cols-awards'); await rest(1900); }],
  ['player', null, 'players', async (p, { tap, rest }) => { await p.eval(() => [...document.querySelectorAll('[data-act=player]')].find(b => b.textContent.includes('Роза')).click()); await rest(1300); await p.eval(() => { document.querySelector('.seatcols').parentNode.scrollIntoView({ behavior: 'smooth', block: 'center' }); }); await rest(1900); await tap('#prof-play'); await p.eval(() => document.querySelector('.prof').scrollIntoView({ behavior: 'smooth' })); await rest(1500); await p.eval(() => scrollBy({ top: 430, behavior: 'smooth' })); await rest(1900); }],
  ['medals', null, 'players', async (p, { tap, rest }) => { await p.eval(() => { [...document.querySelectorAll('[data-act=player]')].find(b => b.textContent.includes('Роза')).click(); document.querySelector('.prof').scrollIntoView(); }); await rest(500); await tap('#prof-medals'); await p.eval(() => document.querySelector('.prof').scrollIntoView({ behavior: 'smooth' })); await rest(1500); await p.eval(() => scrollBy({ top: 380, behavior: 'smooth' })); await rest(1700); }],
  ['share', null, 'history', async (p, { tap, rest }) => { await rest(700); await tap('#share-2026-10-30'); await rest(2900); }]
];

async function record(B, look) {
  const L = LOOK[look], out = [];
  for (const [key, live, hash, act] of SCENES) {
    const p = await B.open({ live: ['player', 'medals'].includes(key) ? { ...club(null), ...sampleClub(NAMES, { host: 'Мирослава', season: 's1' }) } : club(live), lang: 'uk', hash, width: L.vw, height: L.vh, fonts: true });
    await p.scale(L.vw, L.vh, L.k); await p.eval(() => document.fonts.ready.then(() => 1));
    await p.eval(() => { const s = document.createElement('style'); s.textContent = '::-webkit-scrollbar{display:none}.tapmark{position:fixed;z-index:2147483647;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:#ffb30080;border:4px solid #ffb300;box-shadow:0 0 0 2px #0007;pointer-events:none;animation:tapm .45s ease-out both}@keyframes tapm{from{scale:2;opacity:0}}'; document.head.append(s); });
    if (key === 'seat') await p.eval(() => document.activeElement.blur()); await wait(700);
    const marks = [], kind = q => /^#vote/.test(q) ? 'vote' : /^#shot/.test(q) ? 'shot' : /^#check/.test(q) ? 'check' : /^#(foul|tech)/.test(q) ? 'foul' : q === '#prof-medals' ? 'medal' : 'tap', rest = ms => wait(ms), tap = async (sel, ms = 420) => {
      await p.eval(async q => { const b = document.querySelector(q), r = b.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 10) { b.scrollIntoView({ block: 'center', behavior: 'smooth' }); await new Promise(x => setTimeout(x, 550)); } }, sel);
      await p.eval(q => { const r = document.querySelector(q).getBoundingClientRect(), d = document.createElement('div'); d.className = 'tapmark'; d.style.left = r.left + r.width / 2 + 'px'; d.style.top = r.top + r.height / 2 + 'px'; document.body.append(d); setTimeout(() => d.remove(), 520); }, sel);
      await wait(ms); if (sel === '#next') await p.pass(400); marks.push({ t: Date.now() / 1000, k: kind(sel) }); await p.click(sel);
    };
    await p.record(); const t0 = Date.now() / 1000; await act(p, { tap, rest, mark: k => marks.push({ t: Date.now() / 1000, k }) }); const t1 = Date.now() / 1000; const cast = await p.stop(); p.errors.length = 0; await p.close();
    if (!cast.length) throw Error('Nothing recorded: ' + key); out.push({ key, cast, t0, len: t1 - t0, marks: marks.map(m => ({ ...m, t: m.t - t0 })) }); console.log(look, key, cast.length + ' pictures', (t1 - t0).toFixed(1) + ' s');
  }
  return out;
}

// Runs in the page: draws every frame and encodes it (H.264), then packs an MP4.
async function edit({ L, list, TEXT, fps }) {
  const { W, H, frame: [fx, fy, fw, fh] } = L, cv = new OffscreenCanvas(W, H), x = cv.getContext('2d', { alpha: false }), tall = H > W, HEAD = '"Fira Sans Extra Condensed",sans-serif', BODY = '"Fira Sans",sans-serif';
  await Promise.all([document.fonts.load(`700 40px ${HEAD}`, 'Аб Ab'), document.fonts.load(`400 40px ${BODY}`, 'Аб Ab')]);
  const load = async u => createImageBitmap(await (await fetch(u)).blob()), logo = await load('logo.webp'), chunks = []; let desc, failed;
  const enc = new VideoEncoder({ output: (c, m) => { if (m?.decoderConfig?.description) desc = new Uint8Array(m.decoderConfig.description).slice(); const b = new Uint8Array(c.byteLength); c.copyTo(b); chunks.push({ b, key: c.type === 'key', ts: c.timestamp }); }, error: e => { failed = e; } });
  enc.configure({ codec: 'avc1.640033', width: W, height: H, bitrate: 9e6, framerate: fps, avc: { format: 'avc' } });
  const ease = t => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3, fit = (s, max, px, f, w) => { x.font = `${w} ${px}px ${f}`; while (x.measureText(s).width > max) x.font = `${w} ${--px}px ${f}`; };
  const back = t => { let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d2d49'); g.addColorStop(.6, '#061420'); g.addColorStop(1, '#03070b'); x.fillStyle = g; x.fillRect(0, 0, W, H); for (const [k, a, s] of [[.3, .14, 1], [.72, -.12, -1]]) { x.save(); x.translate(W * k, -60); x.rotate(a + Math.sin(t * .6 + k * 9) * .09 * s); g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffffff2b'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.beginPath(); x.moveTo(-20, 0); x.lineTo(20, 0); x.lineTo(H * .22, H); x.lineTo(-H * .22, H); x.fill(); x.restore(); } };
  const words = (key, t, a) => { const [one, two] = TEXT[key]; x.save(); x.globalAlpha = a; x.textAlign = 'center'; x.fillStyle = '#fff'; const up = (1 - ease(t / .5)) * 40; fit(one, W - 120, tall ? 116 : 84, HEAD, 700); x.fillText(one, W / 2, (tall ? 190 : 92) + up); x.fillStyle = '#d0dbe4'; fit(two, W - 120, tall ? 42 : 36, BODY, 400); x.fillText(two, W / 2, (tall ? 268 : 146) + up); x.restore(); };
  const plate = (key, t, a) => { const [one, two] = TEXT[key], s = tall ? 460 : 380, y = H / 2 - s * .95, k = .8 + .2 * ease(t / .6); x.save(); x.globalAlpha = a; x.translate(W / 2, y + s / 2); x.scale(k, k); x.beginPath(); x.roundRect(-s / 2, -s / 2, s, s, 56); x.clip(); x.drawImage(logo, -s / 2, -s / 2, s, s); x.restore(); x.save(); x.globalAlpha = a * ease((t - .35) / .5); x.textAlign = 'center'; x.fillStyle = '#fff'; fit(one, W - 140, tall ? 128 : 120, HEAD, 700); x.fillText(one, W / 2, y + s + 150); x.fillStyle = '#d0dbe4'; fit(two, W - 140, 48, BODY, 400); x.fillText(two, W / 2, y + s + 226); x.fillStyle = '#ffc93d'; fit('Coldborn Mafia Club Winnipeg', W - 140, 44, HEAD, 700); x.fillText('Coldborn Mafia Club Winnipeg', W / 2, y + s + 320); x.restore(); };
  let n = 0; const push = async () => { if (failed) throw failed; const f = new VideoFrame(cv, { timestamp: Math.round(n * 1e6 / fps), duration: Math.round(1e6 / fps) }); enc.encode(f, { keyFrame: n % (fps * 2) === 0 }); f.close(); n++; while (enc.encodeQueueSize > 8) await new Promise(r => setTimeout(r, 4)); };
  const still = async (key, len) => { for (let i = 0; i < len * fps; i++) { const t = i / fps; back(n / fps); plate(key, t, Math.min(1, key === 'outro' ? 1 : (len - t) / .35)); await push(); } };
  await still('intro', 2.8);
  for (const s of list) {
    const N = Math.round(s.len * fps); let at = -1, img = null;
    for (let i = 0; i < N; i++) {
      const t = i / fps; let k = Math.max(0, at); while (k + 1 < s.at.length && s.at[k + 1] <= t) k++; if (k !== at) { img?.close(); img = await load(`${s.dir}/${k}.jpg`); at = k; }
      const a = Math.min(1, t / .3, (N - i) / fps / .3), up = (1 - ease(t / .55)) * 90; back(n / fps); x.save(); x.globalAlpha = a; x.translate(0, up); x.shadowColor = '#000a'; x.shadowBlur = 60; x.shadowOffsetY = 24; x.fillStyle = '#0a0f14'; x.beginPath(); x.roundRect(fx - 12, fy - 12, fw + 24, fh + 24, tall ? 52 : 26); x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = '#3b5163'; x.lineWidth = 3; x.stroke(); x.beginPath(); x.roundRect(fx, fy, fw, fh, tall ? 42 : 16); x.clip(); x.imageSmoothingQuality = 'high'; x.drawImage(img, fx, fy, fw, fh); x.restore(); words(s.key, t, a); await push();
    }
    img?.close();
  }
  await still('outro', 3.4); await enc.flush(); if (failed) throw failed;
  if (chunks.some((c, i) => i && c.ts <= chunks[i - 1].ts)) throw Error('Frames out of order');
  const u32 = (...v) => { const b = new Uint8Array(v.length * 4), d = new DataView(b.buffer); v.forEach((q, i) => d.setUint32(i * 4, q)); return b; }, u16 = (...v) => { const b = new Uint8Array(v.length * 2), d = new DataView(b.buffer); v.forEach((q, i) => d.setUint16(i * 2, q)); return b; }, z = k => new Uint8Array(k), str = s => new TextEncoder().encode(s);
  const join = a => { const b = new Uint8Array(a.reduce((q, c) => q + c.length, 0)); let o = 0; for (const c of a) { b.set(c, o); o += c.length; } return b; }, atom = (id, ...a) => { const b = join(a); return join([u32(b.length + 8), str(id), b]); }, mat = u32(65536, 0, 0, 0, 65536, 0, 0, 0, 0x40000000), D = 1000, T = chunks.length * D;
  const AT = track.pcks.length * 1024, AB = track.pcks.reduce((q, c) => q + c.length, 0), VB = chunks.reduce((q, c) => q + c.b.length, 0), AS = Math.round(AT / track.rate * fps * D);
  const u8 = (...v) => new Uint8Array(v), tag = (id, ...b) => { const d = join(b); return join([u8(id, 0x80, 0x80, 0x80, d.length), d]); }, esds = atom('esds', u32(0), tag(3, u8(0, 2, 0), tag(4, u8(0x40, 0x15, 0, 0, 0), u32(track.bitrate, track.bitrate), tag(5, track.desc)), tag(6, u8(2))));
  const heard = off => atom('trak', atom('tkhd', u32(3, 0, 0, 2, 0, AS, 0, 0, 0), u16(0x100, 0), mat, u32(0, 0)), atom('mdia', atom('mdhd', u32(0, 0, 0, track.rate, AT), u16(0x55c4, 0)), atom('hdlr', u32(0, 0), str('soun'), z(12), str('Sound\0')), atom('minf', atom('smhd', u32(0, 0)), atom('dinf', atom('dref', u32(0, 1), atom('url ', u32(1)))), atom('stbl', atom('stsd', u32(0, 1), atom('mp4a', z(6), u16(1), z(8), u16(2, 16, 0, 0), u32(track.rate * 65536), esds)), atom('stts', u32(0, 1, track.pcks.length, 1024)), atom('stsc', u32(0, 1, 1, track.pcks.length, 1)), atom('stsz', u32(0, 0, track.pcks.length, ...track.pcks.map(c => c.length))), atom('stco', u32(0, 1, off + VB))))));
  const moov = off => { const keys = chunks.flatMap((c, i) => c.key ? [i + 1] : []), avc1 = atom('avc1', z(6), u16(1), z(16), u16(W, H), u32(0x480000, 0x480000, 0), u16(1), z(32), u16(24, 65535), atom('avcC', desc));
    const stbl = atom('stbl', atom('stsd', u32(0, 1), avc1), atom('stts', u32(0, 1, chunks.length, D)), atom('stss', u32(0, keys.length, ...keys)), atom('stsc', u32(0, 1, 1, chunks.length, 1)), atom('stsz', u32(0, 0, chunks.length, ...chunks.map(c => c.b.length))), atom('stco', u32(0, 1, off)));
    return atom('moov', atom('mvhd', u32(0, 0, 0, fps * D, T, 65536), u16(256, 0), z(8), mat, z(24), u32(3)), atom('trak', atom('tkhd', u32(3, 0, 0, 1, 0, T, 0, 0, 0, 0), mat, u32(W * 65536, H * 65536)), atom('mdia', atom('mdhd', u32(0, 0, 0, fps * D, T), u16(0x55c4, 0)), atom('hdlr', u32(0, 0), str('vide'), z(12), str('Video\0')), atom('minf', atom('vmhd', u32(1), z(8)), atom('dinf', atom('dref', u32(0, 1), atom('url ', u32(1)))), stbl))), heard(off)); };
  const ftyp = atom('ftyp', str('isom'), u32(512), str('isomiso2avc1mp41')), size = ftyp.length + moov(0).length + 8; window.movie = join([ftyp, moov(size), atom('mdat', ...chunks.map(c => c.b), ...track.pcks)]); return { bytes: movie.length, seconds: n / fps };
}

(async () => {
  const B = await launch(), out = path.join(__dirname, 'video'), tmp = path.join(__dirname, 'video-frames'); fs.mkdirSync(out, { recursive: true });
  try {
    for (const look of process.argv[2] ? [process.argv[2]] : Object.keys(LOOK)) {
      const takes = await record(B, look); fs.rmSync(tmp, { recursive: true, force: true });
      const list = takes.map(({ key, cast, t0, len, marks }) => { const dir = path.join(tmp, key); fs.mkdirSync(dir, { recursive: true }); cast.forEach(([, d], i) => fs.writeFileSync(path.join(dir, i + '.jpg'), Buffer.from(d, 'base64'))); return { key, marks, dir: 'video-frames/' + key, len, at: cast.map(c => c[0] - t0) }; });
      const p = await B.open({ live: club(null), hash: 'rules', fonts: true }); let t = 2.8; const scenes = list.map(s => { const x = { key: s.key, t, len: Math.round(s.len * 30) / 30 }; t += x.len; return x; });
      console.log('sound', await p.eval(sound, { scenes, marks: list.flatMap((s, i) => s.marks.map(m => ({ k: m.k, t: m.t + scenes[i].t }))), end: t, seconds: t + 3.4 }));
      console.log(look, await p.eval(edit, { L: LOOK[look], list, TEXT, fps: 30 }));
      const f = fs.openSync(path.join(out, `coldborn-${look}.mp4`), 'w'), size = await p.eval(() => movie.length); for (let i = 0; i < size; i += 3e6) fs.writeSync(f, Buffer.from(await p.eval(async (a, b) => new Promise(r => { const q = new FileReader(); q.onload = () => r(q.result.split(',')[1]); q.readAsDataURL(new Blob([movie.subarray(a, b)])); }), i, i + 3e6), 'base64')); fs.closeSync(f);
      await p.close();
    }
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); await B.close(); }
})();
