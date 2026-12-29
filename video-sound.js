// The soundtrack of the video, made from scratch in code, so nobody else has rights to it: a small noir swing band
// plus sounds for what happens on screen. Runs in the page. marks: [{ t, k }], scenes: [{ t, len, key }], end: when the last title begins.
module.exports = async function sound({ marks, scenes, end, seconds }) {
  const rate = 48000, c = new OfflineAudioContext(2, Math.ceil(seconds * rate), rate), out = c.createDynamicsCompressor(), hz = m => 440 * 2 ** ((m - 69) / 12);
  out.threshold.value = -14; out.ratio.value = 3; out.attack.value = .004; out.release.value = .18; out.connect(c.destination);
  let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const noise = c.createBuffer(1, rate * 2, rate), nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = rnd() * 2 - 1;
  // A small room, so it does not sound dry
  const ir = c.createBuffer(2, rate * 1.6, rate); for (const ch of [0, 1]) { const d = ir.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (rnd() * 2 - 1) * Math.exp(-i / rate * 4.2); }
  const room = c.createConvolver(); room.buffer = ir; const wet = c.createGain(); wet.gain.value = .22; room.connect(wet).connect(out);
  const band = c.createGain(), fx = c.createGain(); band.gain.value = .8; fx.gain.value = .95; band.connect(out); band.connect(room); fx.connect(out); fx.connect(room);
  const pan = (to, p) => { const n = c.createStereoPanner(); n.pan.value = p; n.connect(to); return n; };
  const env = (to, at, len, vol, a = .004) => { const g = c.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + a); g.gain.exponentialRampToValueAtTime(.0008, at + Math.max(a + .01, len)); g.connect(to); return g; };
  const osc = (to, type, f, at, len, vol, a, f2) => { if (at < 0 || at >= seconds) return; const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + len); o.connect(env(to, at, len, vol, a)); o.start(at); o.stop(at + len + .02); };
  const hiss = (to, type, f, q, at, len, vol, a, f2) => { if (at < 0 || at >= seconds) return; const s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, at); if (f2) b.frequency.exponentialRampToValueAtTime(f2, at + len); b.Q.value = q; s.connect(b); b.connect(env(to, at, len, vol, a)); s.start(at, rnd()); s.stop(at + len + .02); };
  const L = pan(band, -.35), R = pan(band, .35), M = pan(band, 0), V = pan(band, .18);
  const bass = (m, at, len) => { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 620; f.connect(M); osc(f, 'triangle', hz(m), at, len * 1.05, .5, .008); osc(f, 'sawtooth', hz(m), at, len * .5, .11, .008); osc(f, 'sine', hz(m + 12), at, len * .4, .1); hiss(M, 'bandpass', 900, 1.5, at, .025, .05); };
  const snap = (at, v = 1) => { hiss(L, 'bandpass', 2300, 3, at, .07, .5 * v, .001); hiss(R, 'bandpass', 3100, 4, at + .009, .05, .3 * v, .001); };
  const ride = (at, v) => { hiss(R, 'highpass', 7800, .7, at, .13, .1 * v, .001); osc(R, 'square', 5230, at, .05, .004 * v); }, brush = (at, v) => hiss(L, 'bandpass', 4200, .6, at, .16, .08 * v, .03), kick = (at, v = 1) => osc(M, 'sine', 105, at, .16, .4 * v, .002, 42);
  const vibes = (m, at, len, v = 1) => { osc(V, 'sine', hz(m), at, len + .7, .2 * v, .003); osc(V, 'sine', hz(m) * 4, at, .28, .045 * v, .002); };
  const keys = (ms, at, len, v = 1) => ms.forEach((m, i) => { osc(i % 2 ? L : R, 'triangle', hz(m), at, len, .085 * v, .006); osc(i % 2 ? L : R, 'sine', hz(m) * 2, at, len * .5, .03 * v, .004); });
  // D minor, four bars round and round: walking bass, chords, tune (beat, note, length)
  const WALK = [[38, 41, 45, 47], [43, 46, 50, 52], [40, 43, 46, 45], [45, 49, 47, 40], [38, 45, 50, 48], [46, 45, 43, 41], [40, 46, 43, 40], [45, 43, 41, 40]], CH = [[53, 57, 59, 64], [53, 58, 62, 64], [55, 58, 62, 64], [55, 58, 61, 65], [53, 57, 60, 64], [53, 57, 62, 65], [55, 58, 62, 64], [55, 61, 64, 65]];
  const TUNE = [[[0, 74, .6], [.67, 77, .3], [1, 81, 1], [2.67, 79, .3], [3, 77, .6]], [[.67, 76, .3], [1, 77, .6], [2, 74, 1.2]], [[0, 79, .6], [.67, 82, .3], [1, 81, .6], [2, 79, .6], [2.67, 76, .3], [3, 73, .7]], [[1, 76, .6], [1.67, 79, .3], [2, 81, 1.4]], [[0, 86, .8], [1, 84, .3], [1.67, 81, .5], [3, 77, .6]], [[0, 82, .6], [.67, 81, .3], [1, 77, .6], [2.67, 74, .8]], [[0, 76, .4], [.67, 77, .3], [1, 79, .4], [1.67, 82, .3], [2, 85, .9]], [[0, 81, .4], [.67, 79, .3], [1, 77, .3], [1.67, 76, .3], [2, 73, .5], [3, 69, .6]]];
  const bars = Math.round(end / (4 * 60 / 128)), bar = end / bars, beat = bar / 4, first = scenes[0].t, night = scenes.find(s => s.key === 'night'), at = t => scenes.findLast(s => s.t <= t + .02)?.key || 'intro';
  for (let b = 0; b < bars; b++) {
    const t0 = b * bar, key = at(t0 + beat), dark = key === 'night', quiet = t0 < first - .3, w = WALK[b % 8], ch = CH[b % 8], last = b === bars - 1, big = !dark && !quiet && (['win', 'rating', 'medals', 'share'].includes(key));
    for (let i = 0; i < 4; i++) {
      const t = t0 + i * beat, off = t + beat * .667, v = .92 + rnd() * .16;
      if (dark) { if (i % 2 === 0) bass(w[i] - (w[i] > 43 ? 12 : 0) + 0, t, beat * 1.8); if (i === 3) hiss(L, 'bandpass', 2300, 3, t, .07, .12, .001); continue; }
      if (!quiet || b) bass(w[i], t, beat * .95); if (!quiet && rnd() < .16) bass(w[i], off, beat * .3);
      if (i % 2) snap(t, v); if (quiet) continue;
      ride(t, v); if (i % 2) ride(off, v * .8); brush(t, i % 2 ? 1 : .6); if (i === 0 || big && i === 2) kick(t);
      if (last && i === 3) for (const k of [0, .333, .667]) snap(t + beat * k, .8);
    }
    if (dark) { for (const m of [38, 45, 53, 56]) osc(m % 2 ? L : R, 'triangle', hz(m), t0, bar * 1.1, .05, bar * .3); if (b % 2) vibes(80, t0 + beat * 2.5, 1.4, .35); }
    else if (!quiet) { keys(ch, t0, beat * .5); keys(ch, t0 + beat * 1.667, beat * .8, .9); if (big && b % 2) keys(ch.map(m => m + 12), t0 + beat * 3.667, beat * .3, .6); if (b % 8 > 1 || big) for (const [q, m, l] of TUNE[b % 8]) vibes(m, t0 + q * beat, l * beat, big ? 1 : .72); }
  }
  // The last chord lands on the closing title
  bass(38, end, 2.6); kick(end, 1.3); snap(end); keys([50, 53, 57, 59, 64, 69], end, 3, 1.5); vibes(81, end, 2.4); vibes(86, end + .09, 2.4, .8); vibes(88, end + .18, 2.4, .7); hiss(band, 'highpass', 5200, .5, end, 2.4, .11, .004);
  // What happens on screen
  for (const s of scenes) { hiss(fx, 'bandpass', 380, 1.1, s.t - .3, .55, .26, .3, 3200); }
  hiss(fx, 'bandpass', 380, 1.1, end - .35, .4, .26, .3, 3600);
  let votes = 0;
  for (const { t, k } of marks) {
    const tick = (f = 1250) => { osc(fx, 'sine', f, t, .06, .2, .001, f * .6); hiss(fx, 'highpass', 3000, .7, t, .02, .12, .001); };
    if (k === 'vote') tick(700 * 2 ** (votes++ * 2 / 12)); else if (k === 'gavel') { for (const d of [0, .26]) { osc(fx, 'sine', 210, t + d, .22, .75, .001, 60); osc(fx, 'triangle', 520, t + d, .06, .35, .001, 200); hiss(fx, 'bandpass', 1500, 1, t + d, .05, .4, .001); } }
    else if (k === 'shot') { hiss(fx, 'lowpass', 2600, .7, t, .5, 1, .001, 180); osc(fx, 'sine', 140, t, .4, .8, .001, 34); hiss(fx, 'highpass', 2500, .7, t, .05, .5, .001); }
    else if (k === 'check') [74, 80, 86].forEach((m, i) => { osc(fx, 'sine', hz(m), t + i * .1, .9, .13, .004); osc(fx, 'sine', hz(m) * 2.76, t + i * .1, .4, .03, .002); });
    else if (k === 'win') [62, 66, 69, 74, 78, 81].forEach((m, i) => { osc(fx, 'triangle', hz(m), t + i * .075, i > 3 ? 1.3 : .35, .17, .004); osc(fx, 'sine', hz(m + 12), t + i * .075, .5, .05, .004); });
    else if (k === 'medal') [86, 90, 93, 98].forEach((m, i) => osc(fx, 'sine', hz(m), t + i * .055, .7, .09, .002)); else if (k === 'foul') { osc(fx, 'square', 330, t, .1, .06, .002); osc(fx, 'square', 262, t + .1, .16, .06, .002); } else tick();
  }
  const mix = await c.startRendering(), ch = [0, 1].map(i => mix.getChannelData(i)); let peak = 0, sum = 0; for (const d of ch) for (const v of d) { peak = Math.max(peak, Math.abs(v)); sum += v * v; }
  // Even level, no clipping
  const rms = Math.sqrt(sum / ch[0].length / 2), up = Math.min(.158 / rms, 3 / peak), fade = Math.round(rate * .6), soft = v => Math.tanh(v * 1.02) * .92; for (const d of ch) for (let i = 0; i < d.length; i++) d[i] = soft(d[i] * up) * Math.min(1, (d.length - i) / fade);
  const pcks = []; let desc, failed; const enc = new AudioEncoder({ output: (p, m) => { if (m?.decoderConfig?.description) desc = new Uint8Array(m.decoderConfig.description).slice(); const b = new Uint8Array(p.byteLength); p.copyTo(b); pcks.push(b); }, error: e => { failed = e; } });
  enc.configure({ codec: 'mp4a.40.2', sampleRate: rate, numberOfChannels: 2, bitrate: 192000 });
  for (let i = 0; i < ch[0].length; i += 4096) { const n = Math.min(4096, ch[0].length - i), data = new Float32Array(n * 2); data.set(ch[0].subarray(i, i + n)); data.set(ch[1].subarray(i, i + n), n); enc.encode(new AudioData({ format: 'f32-planar', sampleRate: rate, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / rate * 1e6), data })); }
  await enc.flush(); if (failed) throw failed; window.track = { pcks, desc, rate, bitrate: 192000 };
  return { packets: pcks.length, bpm: (60 / beat).toFixed(1), rms: rms.toFixed(3), peak: peak.toFixed(2) };
};
