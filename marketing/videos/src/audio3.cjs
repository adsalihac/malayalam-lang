/*
 * Soundtrack for the film: an original 120 BPM score, the interface sounds and the voiceover,
 * all placed from the same timeline the picture uses (film.js).
 *   node audio.cjs <L|P> <voiceDir> <out.wav>
 * Everything here is synthesised; nothing is sampled from anywhere else.
 */
const fs = require('fs');
const path = require('path');
const filmModule = require('./film3.js');
const { plan } = filmModule.plan ? filmModule : globalThis.Film; // film.js also runs as a plain browser script

const [fmt, voDir, outFile] = process.argv.slice(2);
const P = plan(fmt), S = P.S;
const SR = 48000, DUR = S.dur + 0.6, N = Math.ceil(DUR * SR);
const mk = () => [new Float32Array(N), new Float32Array(N)];
const music = mk(), sfx = mk(), voice = mk();
const BEAT = 0.5;

let seed = 7; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
const hz = (semi) => 146.832 * Math.pow(2, semi / 12); // D3 + semitones
const PENTA = [0, 2, 4, 7, 9];
const penta = (i) => 12 * Math.floor(i / 5) + PENTA[((i % 5) + 5) % 5];

function add(bus, t, len, fn, gain = 1, pan = 0) {
  const i0 = Math.round(t * SR), n = Math.round(len * SR), l = gain * Math.min(1, 1 - pan), r = gain * Math.min(1, 1 + pan);
  for (let i = 0; i < n; i++) { const j = i0 + i; if (j < 0 || j >= N) continue; const v = fn(i / SR, i); bus[0][j] += v * l; bus[1][j] += v * r; }
}
// --- instruments ---
const kick = (bus, t, g) => add(bus, t, 0.32, (x) => Math.sin(2 * Math.PI * (48 * x + (110 / 28) * (1 - Math.exp(-28 * x)))) * Math.exp(-9 * x) * Math.min(1, x * 900), g);
const hat = (bus, t, g, pan) => { let p = 0; add(bus, t, 0.05, (x) => { const n = rnd(), v = n - p; p = n; return v * Math.exp(-90 * x); }, g, pan); };
const clap = (bus, t, g) => { let lp = 0; add(bus, t, 0.16, (x) => { const n = rnd(); lp += 0.35 * (n - lp); const e = Math.exp(-28 * x) * (1 + 0.8 * Math.sin(2 * Math.PI * 70 * x) ** 2); return (n - lp) * e; }, g); };
const mallet = (bus, t, f, g, pan = 0, dec = 7) => add(bus, t, 0.9, (x) => (Math.sin(2 * Math.PI * f * x) + 0.32 * Math.sin(2 * Math.PI * f * 4 * x) * Math.exp(-22 * x) + 0.12 * Math.sin(2 * Math.PI * f * 2 * x)) * Math.exp(-dec * x) * Math.min(1, x * 600), g, pan);
const bass = (bus, t, f, len, g) => add(bus, t, len, (x) => { const p = 2 * Math.PI * f * x; return (Math.sin(p) + 0.35 * Math.sin(2 * p) + 0.12 * Math.sin(3 * p)) * Math.min(1, x * 200) * Math.min(1, (len - x) * 40) * Math.exp(-2.5 * x); }, g);
const pad = (bus, t, freqs, len, g) => add(bus, t, len, (x) => { let v = 0; for (const f of freqs) v += Math.sin(2 * Math.PI * f * x) + 0.5 * Math.sin(2 * Math.PI * f * 1.004 * x + 1) + 0.25 * Math.sin(2 * Math.PI * f * 2 * x); return (v / freqs.length) * Math.min(1, x / 0.5) * Math.min(1, (len - x) / 0.6); }, g);
const noiseSweep = (bus, t, len, f0, f1, g) => { let a = 0, b = 0; add(bus, t, len, (x) => { const k = x / len, f = f0 * Math.pow(f1 / f0, k), c = Math.min(0.9, (2 * Math.PI * f) / SR); a += c * (rnd() - a); b += c * (a - b); return (a - b) * 6 * Math.sin(Math.PI * k) ** 1.5; }, g); };
const thump = (bus, t, g) => { add(bus, t, 0.4, (x) => Math.sin(2 * Math.PI * (40 * x + (90 / 20) * (1 - Math.exp(-20 * x)))) * Math.exp(-7 * x) * Math.min(1, x * 700), g); noiseSweep(bus, t, 0.12, 3000, 300, g * 0.35); };
const tick = (bus, t, f, g, pan) => add(bus, t, 0.03, (x) => (Math.sin(2 * Math.PI * f * x) * 0.6 + rnd() * 0.4) * Math.exp(-160 * x), g, pan);

// --- score: I vi IV V in D, two bars each ---
const CHORDS = [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]];
const ROOT = [0, -3, -7, -5];
const first = S.type;
const energy = (t) => {            // the arc: quiet stop, build, drop, breakdown, lift, peak, ending
  if (t >= S.end) return 0.5;
  if (S.free != null && t >= S.free) return 1;
  if (S.games != null && t >= S.route) return 2.4;
  if (t >= S.route) return 2.4;
  if (t >= S.draw) return 2;
  if (S.watch != null && t >= S.watch) return 0.8;
  if (t >= S.type) return 1.4;
  if (t >= S.arrive + 2 && S.type - S.arrive > 4) return 0.9;
  return 0;
};
const LEAD = [7, 9, 12, 9, 7, 4, 7, 9, 12, 14, 12, 9, 7, 9, 4, 2];
for (let b = 0; b * BEAT < S.dur; b++) {
  const t = b * BEAT, bar = Math.floor(b / 4), ch = Math.floor(bar / 2) % 4, e = energy(t), inBar = b % 4;
  if (inBar === 0 && bar % 2 === 0 && t < S.end + 0.1) pad(music, t, CHORDS[ch].map((s) => hz(s + 12)), 4.4, t < first ? 0.085 : 0.055);
  if (e >= 0.8 && t < S.end) {
    if (e >= 1) kick(music, t, e >= 2 ? 0.6 : 0.5);
    hat(music, t + 0.25, 0.14, 0.25); if (e >= 1.4) hat(music, t, 0.06, -0.2);
    if (e >= 2) { hat(music, t + 0.125, 0.05, 0.3); hat(music, t + 0.375, 0.05, -0.3); if (inBar === 1 || inBar === 3) clap(music, t, 0.3); }
    else if (e >= 1.4 && inBar === 3) clap(music, t, 0.16);
    bass(music, t + 0.25, hz(ROOT[ch] - 12), 0.22, 0.34); if (inBar === 3) bass(music, t, hz(ROOT[ch] - 12 + 7), 0.2, 0.2);
    if (e >= 2.4) { bass(music, t, hz(ROOT[ch] - 12), 0.2, 0.2); if (b % 2 === 0 || inBar === 3) for (let k = 0; k < 2; k++) { const st = (b * 2 + k) % 16; if (st % 4 === 3) continue; mallet(music, t + k * 0.25, hz(LEAD[st] + ROOT[ch] * 0 + 24 + 12), 0.075, 0.1, 5); } }
  }
  const tones = CHORDS[ch];
  if (e < 0.8 && t < first) { if (inBar === 0 || inBar === 2) mallet(music, t, hz(tones[(bar + inBar / 2) % 3] + 24), 0.13, inBar ? 0.3 : -0.3, 4); }
  else if (t < S.end) {
    const pat = [0, 2, 1, 2, 0, 1, 2, 1];
    for (let k = 0; k < 2; k++) { const st = (inBar * 2 + k) % 8; if (e < 2 && k === 1 && inBar % 2) continue; mallet(music, t + k * 0.25, hz(tones[pat[st]] + 24 + (st === 4 && bar % 2 ? 12 : 0)), e >= 2 ? 0.11 : 0.085, st % 2 ? 0.35 : -0.35, 8); }
  }
}
// snare rolls into the drops
for (const k of ['type', 'draw', 'route']) for (let i = 0; i < 8; i++) clap(music, S[k] - 1 + i * 0.125, 0.07 + i * 0.03);
for (const k of ['type', 'draw', 'route']) thump(music, S[k], 0.5);
// build into each new section, final chord at the end
for (const k of P.order.slice(1)) noiseSweep(music, S[k] - 0.9, 0.9, 500, 7000, 0.1);
[0, 4, 7, 12, 16].forEach((s, i) => mallet(music, S.end + 0.5 + i * 0.03, hz(s + 12), 0.2, (i - 2) * 0.2, 2.2));
pad(music, S.end + 0.5, [0, 7, 12, 16].map((s) => hz(s)), S.dur - S.end, 0.09);

// --- interface sounds, from the film's own cues ---
for (const c of P.cues) {
  const t = c.t, a = c.a;
  switch (c.type) {
    case 'pop': mallet(sfx, t, hz(penta(a + 6) + 24), 0.22, ((a % 3) - 1) * 0.3, 14); tick(sfx, t, 2200, 0.14, 0); break;
    case 'bus': add(sfx, t, 2.4, (x) => { const k = Math.min(1, x / 0.3) * Math.min(1, (2.4 - x) / 1.2), f = 62 - x * 9; return (Math.sin(2 * Math.PI * f * x) + 0.5 * Math.sin(2 * Math.PI * f * 2 * x)) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 17 * x)) * k; }, 0.2); noiseSweep(sfx, t + 1.3, 0.9, 5000, 700, 0.14); break;
    case 'horn': [0, 0.26].forEach((d, i) => add(sfx, t + d, i ? 0.42 : 0.2, (x, n) => { const len = i ? 0.42 : 0.2, env = Math.min(1, x * 80) * Math.min(1, (len - x) * 30); let v = 0; for (const f of [392, 494]) for (let h = 1; h <= 5; h += 2) v += Math.sin(2 * Math.PI * f * h * x) / h; return v * env * 0.35; }, 0.16, 0.2)); break;
    case 'chirp': [0, 0.11, 0.2].forEach((d, i) => add(sfx, t + d, 0.08, (x) => Math.sin(2 * Math.PI * (2600 + i * 300 + x * 9000) * x) * Math.sin(Math.PI * x / 0.08), 0.16, 0.4)); break;
    case 'key': tick(sfx, t, 1700 + (a % 5) * 130, 0.16, ((a % 3) - 1) * 0.25); break;
    case 'click': tick(sfx, t, 900, 0.4, 0); tick(sfx, t + 0.07, 1300, 0.25, 0); break;
    case 'swap': mallet(sfx, t, hz(penta(2) + 36), 0.2, -0.2, 9); mallet(sfx, t + 0.09, hz(penta(4) + 36), 0.22, 0.2, 7); noiseSweep(sfx, t - 0.08, 0.22, 2000, 8000, 0.1); break;
    case 'open': thump(sfx, t, 0.4); noiseSweep(sfx, t - 0.2, 0.35, 300, 4000, 0.16); break;
    case 'note': mallet(sfx, t, hz(penta(a) + 24), 0.26, (a % 3 - 1) * 0.3, 6); break;
    case 'ticket': noiseSweep(sfx, t - 0.12, 0.3, 1500, 6000, 0.18); mallet(sfx, t + 0.05, hz(penta(5) + 24), 0.28, 0, 5); mallet(sfx, t + 0.15, hz(penta(7) + 24), 0.24, 0.1, 5); break;
    case 'error': mallet(sfx, t, hz(3 + 12), 0.3, 0, 6); mallet(sfx, t + 0.13, hz(1 + 12), 0.3, 0, 5); break;
    case 'fix': [0, 2, 4].forEach((k, i) => mallet(sfx, t + i * 0.07, hz(penta(k + 5) + 24), 0.24, (i - 1) * 0.3, 6)); break;
    case 'pen': tick(sfx, t, 600 + a * 55, 0.2, Math.sin(a) * 0.4); mallet(sfx, t, hz(penta(a % 10) + 24), 0.07, Math.sin(a) * 0.4, 12); break;
    case 'stop': mallet(sfx, t, hz(penta(a) + 12), 0.24, (a / 13 - 0.5) * 0.8, 7); tick(sfx, t, 1200, 0.12, 0); break;
    case 'slam': thump(sfx, t, 0.55); mallet(sfx, t, hz(penta(a * 2) + 12), 0.2, 0, 6); break;
    case 'chord': [0, 7, 12, 16, 19].forEach((s, i) => mallet(sfx, t + i * 0.025, hz(s + 12), 0.2, (i - 2) * 0.2, 2.5)); break;
  }
}

// --- voiceover: read the recorded lines, duck the music under them ---
function readWav(file) {
  const b = fs.readFileSync(file); let p = 12, fmtc = null, data = null;
  while (p < b.length - 8) { const id = b.toString('ascii', p, p + 4), sz = b.readUInt32LE(p + 4); if (id === 'fmt ') fmtc = { ch: b.readUInt16LE(p + 10), sr: b.readUInt32LE(p + 12), bits: b.readUInt16LE(p + 22) }; if (id === 'data') { data = b.subarray(p + 8, Math.min(b.length, p + 8 + sz)); break; } p += 8 + sz + (sz % 2); }
  const n = Math.floor(data.length / (fmtc.bits / 8) / fmtc.ch), out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = data.readInt16LE(i * 2 * fmtc.ch) / 32768;
  if (fmtc.sr !== SR) throw new Error('voice must be 48 kHz: ' + file);
  return out;
}
const duck = new Float32Array(N).fill(1);
for (const v of P.vo) {
  const w = readWav(path.join(voDir, v.id + '.wav')), i0 = Math.round(v.t * SR);
  for (let i = 0; i < w.length && i0 + i < N; i++) { const x = w[i]; voice[0][i0 + i] += x; voice[1][i0 + i] += x; } // the lines are already levelled; no saturation here, it smears consonants
  const a = Math.round((v.t - 0.25) * SR), z = i0 + w.length + Math.round(0.3 * SR);
  for (let i = Math.max(0, a); i < Math.min(N, z); i++) { const up = Math.min(1, (i - a) / (0.25 * SR)), dn = Math.min(1, (z - i) / (0.3 * SR)); duck[i] = Math.min(duck[i], 1 - 0.74 * Math.min(up, dn)); }
  v.len = w.length / SR;
}

// --- mix ---
const out = mk(); let peak = 0;
const fadeOut = (i) => Math.min(1, (N - i) / (0.5 * SR));
for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) { const v = (music[c][i] * 0.42 * duck[i] + sfx[c][i] * 0.5 * (0.45 + 0.55 * duck[i])) * fadeOut(i) + voice[c][i] * 1.25; out[c][i] = v; peak = Math.max(peak, Math.abs(v)); }
const g = 0.93 / peak, buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(out[0][i] * g * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(out[1][i] * g * 32767), 46 + i * 4); }
fs.writeFileSync(outFile, buf);
console.log(JSON.stringify({ fmt, dur: S.dur, cues: P.cues.length, voice: P.vo.map((v) => [v.id, v.t, +(v.t + v.len).toFixed(2)]), peakBefore: +peak.toFixed(2) }));
