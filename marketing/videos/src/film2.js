/*
 * MalayalamLang product film, second version: a story at a bus stop, with the product's own cast.
 *   index2.html?f=L  long, 1920x1080      index2.html?f=P  short, 1080x1920
 * Every style is computed from time inside seek(t). No CSS transitions, no timers.
 * Node loads this file too (audio.cjs) to read the same timeline and sound cues.
 */
(function (root) {
  'use strict';

  // ---------- maths ----------
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  function stepR(tau, sp) {
    if (tau <= 0) return 0;
    const w = sp.w, z = sp.z;
    if (z >= 1) { const x = w * tau; return 1 - Math.exp(-x) * (1 + x); }
    const wd = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * tau) * (Math.cos(wd * tau) + ((z * w) / wd) * Math.sin(wd * tau));
  }
  class Track {
    constructor(v0) { this.v0 = v0; this.cur = v0; this.ev = []; }
    to(t, v, sp) { if (v !== this.cur) { this.ev.push([t, v - this.cur, sp || SP.ui]); this.cur = v; } return this; }
    at(t) { let v = this.v0; for (const e of this.ev) v += e[1] * stepR(t - e[0], e[2]); return v; }
  }
  const SP = {
    ui: { w: 15, z: 0.82 }, morph: { w: 13, z: 0.86 }, soft: { w: 9, z: 1 }, snap: { w: 26, z: 0.78 },
    cam: { w: 4.2, z: 1 }, camFast: { w: 9, z: 1 }, cur: { w: 11, z: 0.92 }, bus: { w: 3.4, z: 0.9 }, pop: { w: 18, z: 0.82 },
  };
  function vis(t, tin, tout, dOut = 0.12) {
    const e = stepR(t - tin, { w: 24, z: 1 });
    const x = tout == null ? 0 : clamp((t - tout) / dOut);
    const xo = x * x;
    return { o: e * (1 - xo), b: (1 - e) * 10 + xo * 10, dy: (1 - e) * 16 - xo * 10, e };
  }
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  class Colour {
    constructor(h) { const c = hex(h); this.r = new Track(c[0]); this.g = new Track(c[1]); this.b = new Track(c[2]); }
    to(t, h, sp) { const c = hex(h); this.r.to(t, c[0], sp); this.g.to(t, c[1], sp); this.b.to(t, c[2], sp); return this; }
    at(t) { const f = (k) => Math.round(clamp(k.at(t), 0, 255)); return `rgb(${f(this.r)},${f(this.g)},${f(this.b)})`; }
  }

  // ---------- brand ----------
  const C = {
    bus: '#cf2620', sun: '#ffc629', paint: '#10231e', board: '#0f2924', road: '#233e39', leaf: '#17693d',
    cream: '#f6edd2', yellow: '#ffe07a', pink: '#f9c3d4', green: '#b9e3ae', blue: '#b5def0',
    sky: '#bfe6f1', grass: '#86bf6d', white: '#ffffff', deep: '#1f6fa8',
  };

  // ---------- real product content ----------
  const SWAPS = [['enkil', 'എങ്കിൽ', 'if'], ['ethiraya', 'എതിരായ', 'for'], ['enth', 'എന്ത്', 'while']];
  const STOPS = [
    ['തിരുവനന്തപുരം', 'കാണിക്കുക'], ['കൊല്ലം', 'പേരുകൾ'], ['പത്തനംതിട്ട', 'കണക്ക്'], ['ആലപ്പുഴ', 'പരിശീലനം'],
    ['കോട്ടയം', 'എങ്കിൽ'], ['ഇടുക്കി', 'കൂടെ, അഥവാ'], ['എറണാകുളം', 'പരിശീലനം'], ['തൃശ്ശൂർ', 'എന്ത്'],
    ['പാലക്കാട്', 'എതിരായ'], ['മലപ്പുറം', 'പരിശീലനം'], ['കോഴിക്കോട്', 'ഫങ്ക്ഷൻ'], ['വയനാട്', 'പട്ടിക'],
    ['കണ്ണൂർ', 'പരിശീലനം'], ['കാസർഗോഡ്', 'അവസാന സ്റ്റോപ്പ്'],
  ];
  const GAMES = [
    ['Drive the bus', C.grass, C.paint], ['Put the lines in order', C.sky, C.paint], ['What will it show?', C.board, '#eaf3ee'],
    ['Match the words', C.bus, '#ffffff'], ['Breakdown', C.deep, '#ffffff'],
  ];
  // Drive the bus, level 2: the map and the answer from the game
  const DRIVE_MAP = ['S#P..', '..#..', '..#E.'];
  const DRIVE_SOL = ['മുന്നോട്ട്', 'മുന്നോട്ട്', 'വലത്തോട്ട്', 'മുന്നോട്ട്', 'മുന്നോട്ട്', 'ഇടത്തോട്ട്', 'മുന്നോട്ട്'];
  const DRIVE_POS = [[1, 0, 0], [2, 0, 0], [2, 0, 90], [2, 1, 90], [2, 2, 90], [2, 2, 0], [3, 2, 0]];
  // What will it show?: a question from the game, with its own wrong answers and reason
  const GUESS = { code: 'കാണിക്കുക(2 + 3 * 4)', opts: ['20', '24', '14', '9'], answer: 2, why: 'Multiplying happens before adding: 3 * 4 is 12, plus 2.' };
  // Match the words: Malayalam keyword to the JavaScript word
  const WORD_L = ['എങ്കിൽ', 'എതിരായ', 'എന്ത്', 'ഫങ്ക്ഷൻ'], WORD_R = ['while', 'function', 'if', 'for'], WORD_PAIRS = [2, 3, 0, 1];
  const URL = 'MalayalamLang'; // typed into the browser bar: the name, not a web address
  const KW = 'kanikkuka', KWML = 'കാണിക്കുക';
  const STR1 = '"Namaskaram, Kerala!")';
  const REST2 = '2 + 3';
  const KOLAM = ['#cf2620', '#f08a24', '#f5b800', '#2e8b57', '#1f6fa8', '#7a4bb5'];
  const DRAW_CODE = [
    [['kw', 'എതിരായ'], ['', ' (n = 0; n < '], ['num', '18'], ['', '; n++) {']],
    [['', '  നിറം(നിറങ്ങൾ[n % '], ['num', '6'], ['', '])']],
    [['', '  ചതുരം('], ['num', '110'], ['', ')']],
    [['', '  വലത്തോട്ട്('], ['num', '20'], ['', ')']],
    [['', '}']],
  ];
  const WATCH_CODE = [
    [['kw', 'എതിരായ'], ['', ' (n = '], ['num', '1'], ['', '; n <= '], ['num', '3'], ['', '; n++) {']],
    [['', '  '], ['kw', 'കാണിക്കുക'], ['', '(n * '], ['num', '2'], ['', ')']],
    [['', '}']],
  ];
  // a small pen, the same rules as the Draw page: heading in degrees clockwise from up
  function pen() {
    const out = []; let x = 0, y = 0, h = 0, col = C.paint, wd = 4;
    const api = {
      f(d, draw = true) { const r = (h * Math.PI) / 180, nx = x + Math.sin(r) * d, ny = y - Math.cos(r) * d; if (draw) out.push([x, y, nx, ny, col, wd]); x = nx; y = ny; return api; },
      r(a) { h += a; return api; }, c(v) { col = v; return api; }, w(v) { wd = v; return api; }, out,
    };
    return api;
  }
  function kolamStrokes() { const p = pen().w(5); for (let n = 0; n < 18; n++) { p.c(KOLAM[n % 6]); for (let i = 0; i < 4; i++) p.f(110).r(90); p.r(20); } return p.out; }
  function gallery() {
    const sq = pen(); for (let i = 0; i < 4; i++) sq.f(100).r(90);
    const st = pen().c('#f5b800').w(6).r(-90).f(80, false).r(180); for (let i = 0; i < 5; i++) st.f(160).r(144);
    const sp = pen().c('#1f6fa8'); for (let len = 4; len < 180; len += 3) sp.f(len).r(59);
    const fl = pen().c('#e0559a').w(3); for (let n = 0; n < 12; n++) { for (let i = 0; i < 2; i++) { for (let j = 0; j < 12; j++) fl.f(11).r(6); fl.r(108); } fl.r(30); }
    return [['ചതുരം', sq.out], ['നക്ഷത്രം', st.out], ['കോലം', kolamStrokes()], ['ചുരുൾ', sp.out], ['പൂവ്', fl.out]];
  }

  // street scene, in world units: the ground line is y = 820
  const GROUND = 820;
  const STREET = { shelterX: 1190, shelterW: 590, busW: 900, busStop: 270, bubble: [1485, 330, 560, 170] };

  // ---------- the plan: every time, target and sound cue ----------
  function plan(fmt) {
    const L = fmt === 'L';
    const W = L ? 1920 : 1080, H = L ? 1080 : 1920;
    const S = L
      ? { open: 0, arrive: 6, type: 13.5, run: 22, fix: 28.5, watch: 41, draw: 49.5, gal: 56, route: 60, games: 72, drive: 76, guess: 86, words: 93, end: 100, dur: 107.5 }
      : { open: 0, arrive: 0.6, type: 4.5, run: 11.5, draw: 17, route: 22, drive: 27.5, end: 35, dur: 41.5 };
    const has = (k) => S[k] != null;
    const order = ['open', 'arrive', 'type', 'run', 'fix', 'watch', 'draw', 'gal', 'route', 'games', 'drive', 'guess', 'words', 'end'].filter(has);
    const next = (k) => { const i = order.indexOf(k); return i + 1 < order.length ? S[order[i + 1]] : S.dur + 9; };
    const roadH = L ? 130 : 200, roadY = H - roadH;

    const R = L
      ? {
          board: [1330, 480, 1010, 700], draw: [1220, 480, 1320, 700], route: [1220, 480, 1320, 700], gal: [960, 520, 330, 330],
          games: [[1260, 480, 1000, 380], [1260, 480, 1180, 320], [1260, 480, 960, 460], [1260, 480, 1060, 360], [1260, 480, 840, 440]],
          list: [1260, 480, 980, 660], drive: [1220, 480, 1320, 700], guess: [1260, 480, 1000, 640], words: [1260, 480, 1100, 640], end: [960, 215, 240, 240],
        }
      : { board: [540, 1040, 980, 740], draw: [540, 1050, 980, 920], route: [540, 1050, 980, 920], drive: [540, 1080, 980, 1000], end: [540, 600, 300, 300] };
    const CAP = L
      ? { side: { x: 90, y: 330, w: 680, size: 64, align: 'left' }, narrow: { x: 50, y: 330, w: 470, size: 50, align: 'left' }, top: { x: 960, y: 150, w: 1700, size: 84, align: 'center' } }
      : { side: { x: 540, y: 420, w: 1000, size: 76, align: 'center' }, narrow: { x: 540, y: 380, w: 1000, size: 76, align: 'center' }, top: { x: 540, y: 330, w: 1000, size: 90, align: 'center' } };

    const cues = [];
    const cue = (t, type, a) => cues.push({ t, type, a: a || 0 });
    const vo = [];
    const say = (t, id) => vo.push({ t, id });

    // camera on the street: centre x, centre y, log zoom
    const cam0 = L ? [1330, 470, Math.log(1.22)] : [1470, 380, Math.log(1.25)];
    const camWide = L ? [960, 540, 0] : [880, 30, Math.log(0.6)];
    const T = {
      camX: new Track(cam0[0]), camY: new Track(cam0[1]), camZ: new Track(cam0[2]),
      busX: new Track(-1500), veil: new Track(0),
      x: new Track(W / 2), y: new Track(H / 2), w: new Track(20), h: new Track(14), rad: new Track(4), shapeOn: new Track(0),
      col: new Colour(C.board), bg: new Colour(C.sun), zoom: new Track(0), cx: new Track(W * 0.72), cy: new Track(H * 0.62), border: new Track(0),
    };
    const morph = (t, r, colour, rad, sp) => {
      sp = sp || SP.morph;
      T.x.to(t, r[0], sp); T.y.to(t, r[1], sp); T.w.to(t, r[2], sp); T.h.to(t, r[3], sp);
      if (colour) T.col.to(t, colour, sp); if (rad != null) T.rad.to(t, rad, sp);
    };
    const curTo = (t, x, y) => { T.cx.to(t, x, SP.cur); T.cy.to(t, y, SP.cur); };
    const clicks = [];
    const click = (t) => { clicks.push(t); cue(t, 'click'); };
    const P = { fmt, L, W, H, S, R, CAP, T, cues, vo, clicks, roadH, roadY, next, has, order, STREET, GROUND };
    const LEAD = 0.18;

    // ---- open: the bus stop, a worried thought ----
    say(L ? 0.9 : 0.5, L ? 'm01' : 'n01');
    if (L) { cue(0.6, 'pop', 0); cue(2.5, 'pop', 2); }

    // ---- arrive: the bus pulls in, the thought changes ----
    {
      const t = S.arrive;
      T.camX.to(t - 0.2, camWide[0], SP.cam); T.camY.to(t - 0.2, camWide[1], SP.cam); T.camZ.to(t - 0.2, camWide[2], SP.cam);
      T.busX.to(t, STREET.busStop, SP.bus); cue(t + 0.1, 'bus'); cue(t + (L ? 1.5 : 1.4), 'horn');
      P.swapThought = t + (L ? 2.5 : 1.6); cue(P.swapThought, 'swap');
      if (L) say(t + 1.6, 'm02');
    }

    // ---- type: zoom into the bus window, which opens into the code board ----
    {
      const t = S.type, win = [STREET.busStop + 470, GROUND - 150];
      const zl = L ? Math.log(2.6) : Math.log(1.7);
      T.camX.to(t - 0.75, win[0], SP.camFast); T.camY.to(t - 0.75, win[1], SP.camFast); T.camZ.to(t - 0.75, zl, SP.camFast);
      // the window's place on screen while the camera is still wide: the shape starts there
      const zw = Math.exp(camWide[2]), sx = W / 2 + (win[0] - camWide[0]) * zw, sy = H / 2 + (win[1] - camWide[1]) * zw;
      T.x = new Track(sx); T.y = new Track(sy);
      T.shapeOn.to(t - 0.5, 1, { w: 30, z: 1 }); T.veil.to(t - 0.42, 1, { w: 14, z: 1 });
      morph(t - 0.42, R.board, C.board, 0); cue(t - 0.2, 'open');
      const k0 = t + 0.75;
      P.type1 = { k0, per: 0.125, paren: k0 + 1.125, swap: k0 + 1.25, s0: k0 + 2.0, sper: 0.0625 };
      for (let i = 0; i < KW.length; i++) cue(k0 + i * 0.125, 'key', i);
      cue(P.type1.paren, 'key', 3); cue(P.type1.swap, 'swap');
      for (let i = 0; i < STR1.length; i++) cue(P.type1.s0 + i * 0.0625, 'key', i);
      P.type1.end = P.type1.s0 + STR1.length * 0.0625;
      // three more words change on the beat, lower on the board
      P.swapsAt = SWAPS.map((_, i) => Math.ceil((P.type1.end + 0.4) * 2) / 2 + i * (L ? 1 : 0.5));
      P.swapsAt.forEach((x, i) => { cue(x, 'note', i + 2); cue(x + 0.3, 'swap'); });
      P.swapsOut = S.run - 0.25;
      T.zoom.to(t + 0.4, L ? 0.07 : 0.04, SP.cam); T.zoom.to(S.run - 0.3, 0, SP.cam);
      say(t + 0.6, L ? 'm03' : 'n02');
    }

    // ---- run: the conductor brings the answer ----
    {
      const t = S.run;
      P.run1 = { move: t - 0.1, click: t + 1.0, out: t + 1.3 };
      click(P.run1.click); cue(P.run1.out, 'ticket'); 
      P.conductorOut = S.draw - 0.4; P.conductorIn = 1e9; // the conductor with the ticket is left out
      say(t + 0.2, L ? 'm04' : 'n03');
      T.zoom.to(P.run1.out - 0.1, L ? 0.025 : 0.06, SP.cam); T.zoom.to((has('fix') ? S.fix : S.draw) - 0.5, 0, SP.cam);
    }

    // ---- fix (long only) ----
    if (has('fix')) {
      const t = S.fix, k0 = t + 0.5;
      P.type2 = { k0, per: 0.125, paren: k0 + 1.125, swap: k0 + 1.25, s0: k0 + 1.5, sper: 0.125 };
      for (let i = 0; i < KW.length; i++) cue(k0 + i * 0.125, 'key', i);
      cue(P.type2.paren, 'key', 3); cue(P.type2.swap, 'swap');
      for (let i = 0; i < REST2.length; i++) cue(P.type2.s0 + i * 0.125, 'key', i);
      P.fix = { move: t + 2.5, run: t + 3.0, problem: t + 3.25, kili: t + 3.75, toFix: t + 7.6, click: t + 8.5, out: t + 9.0 };
      click(P.fix.run); cue(P.fix.problem, 'error'); cue(P.fix.kili, 'chirp'); click(P.fix.click); cue(P.fix.click + 0.02, 'fix'); cue(P.fix.out, 'ticket');
      say(t + 3.4, 'm05');
      T.zoom.to(P.fix.problem, 0.05, SP.cam); T.zoom.to(P.fix.out + 1.4, 0, SP.cam);
    }

    // ---- watch it run (long only): one step per click ----
    if (has('watch')) {
      const t = S.watch;
      P.watchIn = t; cue(t, 'open');
      // each step: [highlighted line, value of n, lines printed so far]
      P.steps = [[0, 1, 0], [1, 1, 1], [0, 2, 1], [1, 2, 2], [0, 3, 2], [1, 3, 3]];
      P.stepAt = P.steps.map((_, i) => t + 2.0 + i * 1.0);
      P.stepAt.forEach((x, i) => { click(x); cue(x + 0.03, 'note', i); });
      say(t + 0.4, 'm06');
    }

    // ---- draw ----
    {
      const t = S.draw;
      morph(t - LEAD, R.draw, C.board, 0); T.bg.to(t - LEAD, C.green, SP.soft); cue(t, 'open');
      const span = L ? 5.0 : 3.6;
      P.draw = { t0: t + 0.75, per: span / 72 };
      for (let n = 0; n < 18; n++) cue(P.draw.t0 + n * 4 * P.draw.per, 'pen', n);
      say(t + 0.3, L ? 'm07' : 'n04');
      T.zoom.to(t + 0.6, 0.045, { w: 1.6, z: 1 }); T.zoom.to(next('draw') - 0.5, 0, SP.camFast);
    }
    // ---- gallery (long only): pull back, the kolam is one of five ----
    if (has('gal')) {
      const t = S.gal;
      morph(t - LEAD, R.gal, C.white, 0); T.bg.to(t - LEAD, C.cream, SP.soft);
      P.galAt = [0, 1, 3, 4].map((_, i) => t + 0.25 + i * 0.25);
      cue(t, 'open'); P.galAt.forEach((x, i) => cue(x, 'note', i + 3));
    }

    // ---- route ----
    {
      const t = S.route;
      morph(t - LEAD, R.route, C.sky, 0); T.bg.to(t - LEAD, C.cream, SP.soft); cue(t, 'open');
      const per = L ? 0.5 : 0.25, t0 = t + (L ? 2.0 : 0.75);
      P.route = { t0, per, u: new Track(0) };
      for (let i = 0; i < 14; i++) { const ti = t0 + i * per; if (i) P.route.u.to(ti - 0.16, i / 13, { w: 16, z: 1 }); cue(ti, 'stop', i); }
      say(t + 0.3, L ? 'm08' : 'n05');
      T.zoom.to(t + 0.6, 0.04, { w: 1.2, z: 1 }); T.zoom.to(next('route') - 0.5, 0, SP.camFast);
    }

    // ---- games (long only) ----
    if (has('games')) {
      const t = S.games;
      T.bg.to(t - LEAD, C.pink, SP.soft);
      P.gameAt = GAMES.map((_, i) => t + i * 0.5);
      GAMES.forEach((g, i) => { morph(P.gameAt[i] - 0.1, R.games[i], g[1], 0, SP.snap); cue(P.gameAt[i], 'slam', i); });
      P.listAt = t + 2.5;
      morph(P.listAt - 0.12, R.list, C.board, 0); cue(P.listAt, 'open');
      say(t + 0.2, 'm09');
    }

    // ---- free (long only) ----
    if (has('free')) {
      const t = S.free;
      morph(t - LEAD, R.free, C.white, 10); T.bg.to(t - LEAD, C.sun, SP.soft); T.border.to(t - LEAD, 5, SP.morph);
      P.freeAt = [t + 0.5, t + 1.5, t + 3.0];
      P.freeAt.forEach((x, i) => cue(x, 'slam', i));
      P.url = { t0: t + 3.0, per: 0.125 };
      for (let i = 0; i < URL.length; i++) cue(P.url.t0 + i * 0.125, 'key', i);
      say(t + 0.3, 'm10');
    }

    // ---- drive the bus: a real level, its real answer ----
    if (has('drive')) {
      const t = S.drive;
      morph(t - LEAD, R.drive, C.board, 0); T.bg.to(t - LEAD, C.green, SP.soft); cue(t, 'open');
      const ck = t + (L ? 3.0 : 1.5), t0 = ck + 0.5;
      const bx = new Track(0), by = new Track(0), br = new Track(0);
      DRIVE_POS.forEach((q, i) => { const ti = t0 + i * 0.5; bx.to(ti, q[0], SP.ui); by.to(ti, q[1], SP.ui); br.to(ti, q[2], SP.ui); cue(ti, 'stop', i + 3); });
      P.drive = { click: ck, t0, bx, by, br, lineIn: t + 0.5, pick: t0 + 0.65, arrive: t0 + 3.25 };
      click(ck); cue(P.drive.pick, 'ticket'); cue(P.drive.arrive, 'fix'); cue(P.drive.arrive + 0.1, 'chord');
      say(t + 0.3, L ? 'g1' : 'n07');
    }
    // ---- what will it show? ----
    if (has('guess')) {
      const t = S.guess;
      morph(t - LEAD, R.guess, C.board, 0); T.bg.to(t - LEAD, C.blue, SP.soft); cue(t, 'open');
      P.guess = { opts: t + 1.0, click: t + 4.0, why: t + 4.4 };
      [0, 1, 2, 3].forEach((i) => cue(P.guess.opts + i * 0.25, 'note', i + 2));
      click(P.guess.click); cue(P.guess.click + 0.03, 'fix');
      say(t + 0.3, 'g2');
    }
    // ---- match the words ----
    if (has('words')) {
      const t = S.words;
      morph(t - LEAD, R.words, C.board, 0); T.bg.to(t - LEAD, C.yellow, SP.soft); cue(t, 'open');
      P.words = { at: [1.5, 2.75, 4.0, 5.25].map((x) => t + x) };
      P.words.at.forEach((x, i) => { click(x); click(x + 0.5); cue(x + 0.53, 'note', i + 4); cue(x + 0.56, 'fix'); });
      say(t + 0.3, 'g3');
    }

    // ---- end: logo, name, the whole cast ----
    {
      const t = S.end;
      morph(t - LEAD, R.end, C.cream, 0); T.bg.to(t - LEAD, C.cream, SP.soft); T.border.to(t - LEAD, 0, SP.morph);
      P.end = { logo: t, word: t + 0.5, tag: t + 2.0, url: t + 3.0 };
      P.castAt = [0, 1, 2, 3, 4, 5, 6].map((i) => t + 1.0 + i * 0.25);
      cue(P.end.logo, 'slam', 0); cue(P.end.word, 'chord'); P.castAt.forEach((x, i) => cue(x, 'pop', i));
      say(t + 0.6, 'm11');
    }

    // ---- cursor path (screen space) ----
    {
      const b = R.board, left = b[0] - b[2] / 2, top = b[1] - b[3] / 2;
      P.btn = { x: left + b[2] - 140, y: top + 60 };
      P.cursorIn = S.type + 0.2; P.cursorOut = S.draw - 0.35;
      curTo(S.type + 0.1, left + b[2] * 0.42, top + b[3] * 0.5);
      curTo(P.run1.move, P.btn.x, P.btn.y + 6);
      if (has('fix')) {
        curTo(S.fix - 0.2, left + b[2] * 0.6, top + b[3] * 0.6);
        curTo(P.fix.move, P.btn.x, P.btn.y + 6);
        P.fixBtn = { x: left + 230, y: top + b[3] - 74 };
        curTo(P.fix.toFix, P.fixBtn.x, P.fixBtn.y + 4);
      }
      if (has('watch')) curTo(S.watch + 1.2, P.btn.x, P.btn.y + 6);
      P.curWin = [[P.cursorIn, P.cursorOut]];
      if (has('drive')) {
        const d = R.drive, dl = d[0] - d[2] / 2, dt = d[1] - d[3] / 2;
        P.drvBtn = { x: dl + (L ? 470 : d[2]) - 120, y: dt + 56 };
        curTo(S.drive - 0.2, dl + d[2] * 0.5, dt + d[3] * 0.7); curTo(P.drive.click - 0.8, P.drvBtn.x, P.drvBtn.y + 6);
        P.curWin.push([S.drive + 0.5, S.end - 0.4]);
      }
      if (has('guess')) {
        const g = R.guess, gl = g[0] - g[2] / 2, gt = g[1] - g[3] / 2;
        P.optXY = [0, 1, 2, 3].map((i) => ({ x: gl + 56 + 102 + i * 228, y: gt + 395 }));
        curTo(S.guess + 0.2, gl + g[2] * 0.7, gt + g[3] * 0.85); curTo(S.guess + 2.2, P.optXY[0].x + 20, P.optXY[0].y + 30); curTo(P.guess.click - 0.8, P.optXY[2].x + 10, P.optXY[2].y + 14);
      }
      if (has('words')) {
        const w = R.words, wl = w[0] - w[2] / 2, wt = w[1] - w[3] / 2;
        P.wordXY = (col, i) => ({ x: wl + (col ? w[2] - 60 - 215 : 60 + 215), y: wt + 130 + i * 122 + 50 });
        WORD_PAIRS.forEach((pr, k) => { const a = P.wordXY(0, k), b = P.wordXY(1, pr); curTo(P.words.at[k] - 0.5, a.x + 40, a.y + 14); curTo(P.words.at[k] + 0.06, b.x - 40, b.y + 14); });
      }
    }
    return P;
  }

  // =====================================================================
  // Browser side
  // =====================================================================
  function mount(fmt) {
    const P = plan(fmt), { L, W, H, S, R, T } = P;
    const $ = (s) => document.querySelector(s);
    const el = (tag, cls, parent, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; (parent || document.body).appendChild(e); return e; };
    const img = (src, cls, parent) => { const e = el('img', cls, parent); e.src = 'assets/' + src; return e; };
    document.body.classList.add('f' + fmt);
    const stage = $('#stage'); stage.style.width = W + 'px'; stage.style.height = H + 'px';
    const bg = $('#bg'), street = $('#street'), stagez = $('#stagez'), hud = $('#hud'), shape = $('#shape'), veil = $('#veil'), ground = $('#ground');
    const px = (n) => n.toFixed(2) + 'px';
    const show = (e, v, extra) => {
      e.style.opacity = v.o.toFixed(3);
      e.style.filter = v.b > 0.05 ? `blur(${v.b.toFixed(2)}px)` : 'none';
      e.style.transform = `translateY(${v.dy.toFixed(2)}px)` + (extra || '');
      e.style.visibility = v.o < 0.004 ? 'hidden' : 'visible';
    };
    const svgNS = 'http://www.w3.org/2000/svg';
    const drawing = (strokes, box = 200) => {
      const s = document.createElementNS(svgNS, 'svg'); s.setAttribute('viewBox', `${-box} ${-box} ${box * 2} ${box * 2}`);
      const nodes = strokes.map((k) => { const n = document.createElementNS(svgNS, 'line'); n.setAttribute('stroke', k[4]); n.setAttribute('stroke-width', k[5] || 5); n.setAttribute('stroke-linecap', 'round'); n.setAttribute('x1', k[0]); n.setAttribute('y1', k[1]); n.setAttribute('x2', k[2]); n.setAttribute('y2', k[3]); s.appendChild(n); return n; });
      return { s, nodes };
    };
    const codeHtml = (lines) => lines.map((ln) => `<div>${ln.map((p) => `<span class="${p[0]}">${p[1].replace(/ /g, '&nbsp;')}</span>`).join('')}</div>`).join('');

    // ----- the street (camera space) -----
    const G = P.GROUND, ST = P.STREET;
    street.innerHTML = `<div class="hill h1"></div><div class="hill h2"></div><div class="land"></div><div class="sroad"><i></i></div>`;
    const put = (e, x, bottom, h) => { e.style.left = x + 'px'; e.style.top = bottom - h + 'px'; e.style.height = h + 'px'; return e; };
    const sClouds = [[300, 150, 120], [900, 90, 90], [1650, 200, 110], [2300, 120, 100], [-300, 240, 90]].map((c) => { const e = img('cloud.svg', 'sc-item', street); e.style.left = c[0] + 'px'; e.style.top = c[1] + 'px'; e.style.height = c[2] + 'px'; return e; });
    [[-560, 300], [-180, 240], [150, 330], [860, 270], [1960, 320], [2240, 250], [2620, 310]].forEach((p) => put(img('palm.svg', 'sc-item', street), p[0], G + 6, p[1]));
    [[-360, 170], [560, 150], [2050, 180]].forEach((p) => put(img('house.svg', 'sc-item', street), p[0], G + 4, p[1]));
    [[1080, 40], [1820, 46], [760, 36], [2420, 44]].forEach((p) => put(img('flower.svg', 'sc-item', street), p[0], G + 6, p[1]));
    const shelterH = (ST.shelterW * 194) / 330;
    put(img('shelter.svg', 'sc-item', street), ST.shelterX, G + 6, shelterH).style.width = ST.shelterW + 'px';
    const busH = (ST.busW * 386) / 1026; // the artwork's box is taller than the bus body, to keep the bird on the roof whole
    const sBus = put(img('bus-side.svg', 'sc-item', street), 0, G + 62, busH);
    // the thought above the shelter
    const bub = el('div', 'bubble', street, `<span class="b-en">console.log(<i>"Hello"</i>)</span><span class="b-ml"><b>കാണിക്കുക</b>(<i>"ഹലോ"</i>)</span><em class="q q1">?</em><em class="q q2">?</em><em class="q q3">?</em>`);
    bub.style.left = ST.bubble[0] - ST.bubble[2] / 2 + 'px'; bub.style.top = ST.bubble[1] - ST.bubble[3] / 2 + 'px'; bub.style.width = ST.bubble[2] + 'px'; bub.style.height = ST.bubble[3] + 'px';
    const dots = [0, 1, 2].map((i) => { const d = el('div', 'bdot', street); const s = 34 - i * 9; d.style.cssText += `width:${s}px;height:${s}px;left:${ST.bubble[0] - 60 - i * 26}px;top:${ST.bubble[1] + ST.bubble[3] / 2 + 14 + i * 34}px;`; return d; });
    const bEn = bub.querySelector('.b-en'), bMl = bub.querySelector('.b-ml'), qs = Array.from(bub.querySelectorAll('.q'));

    // ----- road band with the small bus: under every board scene -----
    const road = el('div', 'road', ground); road.style.cssText += `top:${P.roadY}px;height:${P.roadH}px;`;
    const dashes = el('div', 'dashes', road);
    const scenery = [];
    const kinds = ['palm', 'house', 'palm', 'palm', 'house', 'palm'];
    const sizes = { palm: L ? 150 : 190, house: L ? 104 : 130 };
    kinds.forEach((k, i) => { const im = img(k + '.svg', 'scn', ground); im.style.height = sizes[k] + 'px'; im.style.top = P.roadY - sizes[k] + 4 + 'px'; scenery.push({ im, i }); });
    const gBusH = ((L ? 118 : 150) * 386) / 312, gBusW = (gBusH * 1026) / 386;
    const gBus = img('bus-side.svg', 'bus', ground); gBus.style.height = gBusH + 'px'; gBus.style.top = P.roadY + P.roadH * 0.62 - gBusH + 'px';

    // ----- captions (screen space, Malayalam) -----
    const caps = [];
    const caption = (where, t0, t1, parts, cls) => {
      const c = P.CAP[where], d = el('div', 'cap painted ' + (cls || ''), hud);
      d.style.cssText += `width:${c.w}px;font-size:${c.size}px;text-align:${c.align};left:${c.align === 'center' ? c.x - c.w / 2 : c.x}px;`;
      const spans = parts.map((p, i) => {
        let html = p[1];
        if (html.startsWith('<br>')) { html = html.slice(4); el('br', '', d); } else if (i) d.appendChild(document.createTextNode(' '));
        const s = el('span', 'capw', d, html.trim()); return { s, t: p[0] };
      });
      caps.push({ d, spans, t1, c });
    };
    if (L) {
      caption('top', 0, S.arrive + 1.2, [[0.8, 'കോഡിംഗ് എന്നാൽ'], [2.4, ' <em>ഇംഗ്ലീഷ് മാത്രമാണോ?</em>']], 'onsky');
      caption('top', S.arrive, S.type - 0.9, [[S.arrive + 1.7, 'ഇനി <em>മലയാളത്തിലും</em>'], [S.arrive + 3.0, ' കോഡ് എഴുതാം.']], 'onsky');
      caption('side', S.type, S.run - 0.3, [[S.type + 0.6, 'മംഗ്ലീഷിൽ ടൈപ്പ് ചെയ്യൂ.'], [S.type + 3.2, '<br><em>അത് മലയാളമായി മാറും.</em>']]);
      caption('side', S.run, S.fix - 0.3, [[S.run + 0.2, 'റൺ അമർത്തൂ.'], [S.run + 2.0, '<br><em>ഉത്തരം ഉടനെ കാണാം.</em>']]);
      caption('side', S.fix, S.watch - 0.4, [[S.fix + 3.4, 'തെറ്റ് പറ്റിയോ?'], [S.fix + 5.2, '<br>ലളിതമായി പറഞ്ഞുതരും.'], [S.fix + 8.2, '<br><em>ഒറ്റ ക്ലിക്കിൽ ശരിയാകും.</em>']]);
      caption('side', S.watch, S.draw - 0.4, [[S.watch + 0.4, 'ഓരോ വരിയും'], [S.watch + 1.8, '<br><em>പടിപടിയായി കാണാം.</em>']]);
      caption('narrow', S.draw, S.gal - 0.4, [[S.draw + 0.3, 'കോഡ് കൊണ്ട് വരയ്ക്കാം.'], [S.draw + 3.0, '<br><em>ഒരു ലൂപ്പ്, ഒരു കോലം.</em>']]);
      caption('top', S.gal, S.route - 0.4, [[S.gal + 0.2, 'ചതുരം, നക്ഷത്രം, <em>കോലം</em>, ചുരുൾ, പൂവ്.']]);
      caption('narrow', S.route, S.games - 0.4, [[S.route + 0.3, 'പാഠങ്ങൾ ഒരു ബസ് യാത്ര.'], [S.route + 5.0, '<br><em>14 ജില്ലകൾ, 14 പാഠങ്ങൾ.</em>']]);
      caption('narrow', S.games, S.drive - 0.4, [[S.games + 0.1, 'അഞ്ച് ഗെയിമുകൾ.'], [S.games + 2.2, '<br><em>കളിച്ചു പഠിക്കാം.</em>']]);
      caption('narrow', S.drive, S.guess - 0.4, [[S.drive + 0.3, 'ബസ് ഓടിക്കാൻ'], [S.drive + 1.2, ' <em>കോഡ് എഴുതൂ.</em>'], [P.drive.arrive, '<br>സ്റ്റോപ്പിൽ എത്തി!']]);
      caption('narrow', S.guess, S.words - 0.4, [[S.guess + 0.3, 'ഈ കോഡ് എന്ത്'], [S.guess + 1.2, ' <em>കാണിക്കും?</em>']]);
      caption('narrow', S.words, S.end - 0.4, [[S.words + 0.3, 'വാക്കുകൾ'], [S.words + 1.2, ' <em>ചേർത്തു നോക്കൂ.</em>']]);
    } else {
      caption('top', 0, S.type - 0.9, [[0.5, 'ഇനി <em>മലയാളത്തിലും</em>'], [1.5, '<br>കോഡ് എഴുതാം!']], 'onsky');
      caption('side', S.type, S.run - 0.3, [[S.type + 0.6, 'മംഗ്ലീഷിൽ ടൈപ്പ് ചെയ്യൂ.'], [S.type + 3.0, '<br><em>അത് മലയാളമായി മാറും.</em>']]);
      caption('side', S.run, S.draw - 0.3, [[S.run + 0.2, 'റൺ അമർത്തൂ.'], [S.run + 1.8, '<br><em>ഉത്തരം ഉടനെ കാണാം.</em>']]);
      caption('narrow', S.draw, S.route - 0.3, [[S.draw + 0.3, 'കോഡ് കൊണ്ട്'], [S.draw + 1.0, ' <em>കോലം വരയ്ക്കാം.</em>']]);
      caption('narrow', S.route, S.drive - 0.3, [[S.route + 0.3, '14 ജില്ലകൾ,'], [S.route + 1.6, '<br><em>14 പാഠങ്ങൾ.</em>']]);
      caption('narrow', S.drive, S.end - 0.3, [[S.drive + 0.3, 'ബസ് ഓടിക്കാൻ'], [S.drive + 1.0, ' <em>കോഡ് എഴുതൂ.</em>']]);
    }
    const placeCaps = () => caps.forEach((c) => { c.d.style.top = c.c.y - c.d.offsetHeight / 2 + (c.d.classList.contains('lower') ? 190 : 0) + 'px'; });

    // ----- scene layers inside the one shape -----
    const layer = (cls, r) => { const d = el('div', 'sc ' + cls, shape); d.style.width = r[2] + 'px'; d.style.height = r[3] + 'px'; d.style.marginLeft = -r[2] / 2 + 'px'; d.style.marginTop = -r[3] / 2 + 'px'; return d; };

    // board: editor, run button, problem band, output ticket
    const boardL = layer('board', R.board);
    boardL.innerHTML = `
      <div class="bbar"><span class="tab">hello.ml</span><span class="run"><i></i>Run</span></div>
      <div class="lines">
        <div class="ln l1"><span class="no">1</span><span class="code"><span class="kwbox"><span class="mg"></span><span class="ml">${KWML}</span></span><span class="rest"></span><span class="caret c1"></span></span></div>
        <div class="ln l2"><span class="no">2</span><span class="code"><span class="kwbox"><span class="mg"></span><span class="ml">${KWML}</span></span><span class="rest"></span><span class="fixp">)</span><span class="caret c2"></span></span></div>
      </div>
      <div class="chip"><span>${KW}</span><i>&rarr;</i><b>${KWML}</b></div>
      <div class="swaps">${SWAPS.map((s) => `<div class="swap"><span class="sbox"><span class="smg">${s[0]}</span><b class="sml">${s[1]}</b></span><em>${s[2]}</em></div>`).join('')}</div>
      <div class="problem"><div class="ptxt"><b>വരി 2 · Line 2</b>ഇവിടെ ) അല്ലെങ്കിൽ , വേണം.<small>A closing bracket or a comma is missing here.</small></div><div class="fixbtn"><svg viewBox="0 0 24 24" width="30" height="30"><path d="M14.7 6.3a4 4 0 0 0-5.2 5.2L3 18l3 3 6.5-6.5a4 4 0 0 0 5.2-5.2l-2.6 2.6-2.4-.6-.6-2.4z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>Add the missing )</div></div>
      <div class="ticket"><div class="thead">Output</div><div class="tl t1">Namaskaram, Kerala!</div><div class="tl t2">5</div></div>`;
    const q = (s) => boardL.querySelector(s);
    const codeSize = L ? 46 : 43;
    boardL.style.setProperty('--code', codeSize + 'px');
    boardL.style.setProperty('--chip1', 164 + codeSize * 2 + 8 + 'px'); boardL.style.setProperty('--chip2', 164 + codeSize * 4 + 8 + 'px');
    const lineEls = [1, 2].map((n) => ({ box: q(`.l${n} .kwbox`), mg: q(`.l${n} .mg`), ml: q(`.l${n} .ml`), rest: q(`.l${n} .rest`), caret: q(`.c${n}`), row: q(`.l${n}`) }));
    const swapEls = Array.from(boardL.querySelectorAll('.swap')).map((d) => ({ d, mg: d.querySelector('.smg'), ml: d.querySelector('.sml') }));
    let chW = 0, mlW = 0;

    // watch it run
    let watchL, wRows = [], wBar, wOdo, wOut = [], wBtn, wCount;
    if (P.has('watch')) {
      watchL = layer('watch', R.board);
      watchL.innerHTML = `
        <div class="bbar"><span class="tab">Watch it run · പടിപടിയായി</span><span class="run step"><i></i>Next step</span></div>
        <div class="wbody"><div class="wcode"><div class="wbar"></div>${codeHtml(WATCH_CODE)}</div>
        <div class="wside"><div class="wlabel">n</div><div class="wval"><span class="strip">${[1, 2, 3].map((n) => `<b>${n}</b>`).join('')}</span></div><div class="wstep">Step <span></span> / 6</div></div></div>
        <div class="wticket"><div class="thead">Printed so far</div><div class="wouts"><span>2</span><span>4</span><span>6</span></div></div>`;
      wRows = Array.from(watchL.querySelectorAll('.wcode > div:not(.wbar)')); wBar = watchL.querySelector('.wbar'); wOdo = watchL.querySelector('.wval .strip');
      wOut = Array.from(watchL.querySelectorAll('.wouts span')); wBtn = watchL.querySelector('.step'); wCount = watchL.querySelector('.wstep span');
      watchL.style.setProperty('--code', (L ? 40 : 36) + 'px');
    }

    // draw: code on the board, kolam on paper
    const drawL = layer('draw', R.draw);
    drawL.innerHTML = `<div class="dcode">${codeHtml(DRAW_CODE)}</div><div class="paper"></div>`;
    const strokes = kolamStrokes();
    const kol = drawing(strokes); drawL.querySelector('.paper').appendChild(kol.s);
    const pen2 = document.createElementNS(svgNS, 'circle'); pen2.setAttribute('r', 7); pen2.setAttribute('fill', C.paint); kol.s.appendChild(pen2);
    const drawRows = Array.from(drawL.querySelectorAll('.dcode > div'));

    // gallery: the kolam tile is the shape; four more tiles join it
    let galL, galTiles = [], galLabel;
    if (P.has('gal')) {
      const set = gallery();
      galL = layer('gal', R.gal); galL.appendChild(drawing(set[2][1]).s);
      const g = R.gal, step = g[2] + 36;
      [0, 1, 3, 4].forEach((k) => { const d = el('div', 'gtile', hud); d.style.cssText += `left:${g[0] + (k - 2) * step - g[2] / 2}px;top:${g[1] - g[3] / 2}px;width:${g[2]}px;height:${g[3]}px;`; d.appendChild(drawing(set[k][1], k === 0 ? 150 : 200).s); const lb = el('span', 'glabel painted', d, set[k][0]); void lb; galTiles.push(d); });
      galLabel = el('span', 'glabel painted solo', hud, set[2][0]); galLabel.style.cssText += `left:${g[0] - g[2] / 2}px;top:${g[1] + g[3] / 2 + 14}px;width:${g[2]}px;`;
    }

    // route: 14 districts, south to north
    const routeL = layer('route', R.route);
    const rw = R.route[2], rh = R.route[3];
    const rp = (u) => L
      ? [110 + u * (rw - 220), rh * 0.74 - u * rh * 0.1 + Math.sin(u * Math.PI * 3) * rh * 0.12]
      : [rw / 2 + Math.sin(u * Math.PI * 3) * rw * 0.27, rh - 130 - u * (rh - 520)];
    let dpath = ''; for (let i = 0; i <= 120; i++) { const p = rp(i / 120); dpath += (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
    routeL.innerHTML = `
      <img class="cloud c1" src="assets/cloud.svg"><img class="cloud c2" src="assets/cloud.svg">
      <div class="rhead"><div class="rcount"><span class="odo"></span><span class="of">/14</span></div><div class="rname painted"></div><div class="rtopic"></div></div>
      <svg class="rsvg" viewBox="0 0 ${rw} ${rh}"><path d="${dpath}" fill="none" stroke="${C.road}" stroke-width="26" stroke-linecap="round"/><path class="rdone" d="${dpath}" fill="none" stroke="${C.sun}" stroke-width="8" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/></svg>
      <img class="rbus" src="assets/bus-front.svg">`;
    const rsvg = routeL.querySelector('.rsvg');
    const rdots = STOPS.map((_, i) => { const p = rp(i / 13), c = document.createElementNS(svgNS, 'circle'); c.setAttribute('cx', p[0]); c.setAttribute('cy', p[1]); c.setAttribute('stroke', C.paint); c.setAttribute('stroke-width', 4); rsvg.appendChild(c); return c; });
    const rdone = routeL.querySelector('.rdone'), rbus = routeL.querySelector('.rbus');
    const rname = routeL.querySelector('.rname'), rtopic = routeL.querySelector('.rtopic'), odo = routeL.querySelector('.odo');
    const names = STOPS.map((s) => [el('span', 'nm', rname, s[0]), el('span', 'tp', rtopic, s[1])]);
    const clouds = Array.from(routeL.querySelectorAll('.cloud'));
    odo.innerHTML = [0, 1].map(() => `<span class="slot"><span class="strip">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => `<b>${n}</b>`).join('')}</span></span>`).join('');
    const strips = Array.from(odo.querySelectorAll('.strip'));
    const odoSet = (v) => { const ones = v % 10, tens = Math.floor(v / 10) + Math.max(0, (v % 10) - 9); strips[0].style.transform = `translateY(${(-tens).toFixed(4)}em)`; strips[1].style.transform = `translateY(${(-ones).toFixed(4)}em)`; };

    // games + list
    let gamesL = [], listL, listRows = [];
    if (P.has('games')) {
      GAMES.forEach((g, i) => { const d2 = layer('game', R.games[i]); d2.style.color = g[2]; d2.innerHTML = `<span class="gn">${i + 1}/5</span><span class="gt painted">${g[0]}</span>`; gamesL.push(d2); });
      listL = layer('glist', R.list);
      listL.innerHTML = GAMES.map((g) => `<div class="grow"><i style="background:${g[1]}"></i><span class="painted">${g[0]}</span></div>`).join('');
      listRows = Array.from(listL.querySelectorAll('.grow'));
    }
    // drive the bus
    let driveL, dvRows = [], tbus, dvPas, dvFare, dvDone, dvBtn, cellPx = 0;
    if (P.has('drive')) {
      driveL = layer('drive', R.drive); cellPx = L ? 150 : 128;
      let cells = '';
      DRIVE_MAP.forEach((row, y) => row.split('').forEach((ch, x) => { if (ch !== '.') cells += `<div class="rd" style="left:${x * cellPx}px;top:${y * cellPx}px;width:${cellPx}px;height:${cellPx}px"></div>`; if (ch === 'E') cells += `<div class="stopsign painted" style="left:${x * cellPx}px;top:${y * cellPx - 46}px;width:${cellPx}px">സ്റ്റോപ്പ്</div>`; if (ch === 'P') cells += `<img class="dvpas" src="assets/passenger-kid.svg" style="left:${x * cellPx + cellPx * 0.2}px;top:${y * cellPx - cellPx * 0.42}px;height:${cellPx * 0.6}px">`; }));
      const bw = cellPx * 0.76, bh = cellPx * 0.44;
      driveL.innerHTML = `<div class="dvcode"><div class="bbar"><span class="tab">Drive the bus</span><span class="run"><i></i>Run</span></div><div class="dvlines">${DRIVE_SOL.map((c, i) => `<div><span class="no">${i + 1}</span><b>${c}</b>()</div>`).join('')}</div></div>
        <div class="dvmap"><div class="dvgrid" style="width:${cellPx * 5}px;height:${cellPx * 3}px;background-size:${cellPx}px ${cellPx}px">${cells}<div class="tbus" style="left:${(cellPx - bw) / 2}px;top:${(cellPx - bh) / 2}px;width:${bw}px;height:${bh}px"><i></i></div><div class="dvfare painted">+ ₹10</div></div><div class="dvdone painted">എത്തി! · Fare ₹10</div></div>`;
      dvRows = Array.from(driveL.querySelectorAll('.dvlines > div')); tbus = driveL.querySelector('.tbus'); dvPas = driveL.querySelector('.dvpas');
      dvFare = driveL.querySelector('.dvfare'); dvDone = driveL.querySelector('.dvdone'); dvBtn = driveL.querySelector('.run');
      dvFare.style.left = 2 * cellPx + cellPx * 0.55 + 'px'; dvFare.style.top = -cellPx * 0.1 + 'px';
    }
    // what will it show?
    let guessL, gOpts = [], gWhy;
    if (P.has('guess')) {
      guessL = layer('guess', R.guess);
      guessL.innerHTML = `<div class="bbar"><span class="tab">What will it show?</span><span class="gscore">3 / 5</span></div><div class="gcode"><span class="kw">കാണിക്കുക</span>(<span class="num">2</span> + <span class="num">3</span> * <span class="num">4</span>)</div><div class="gopts">${GUESS.opts.map((o) => `<div class="gopt">${o}</div>`).join('')}</div><div class="gwhy">${GUESS.why}</div>`;
      gOpts = Array.from(guessL.querySelectorAll('.gopt')); gWhy = guessL.querySelector('.gwhy');
    }
    // match the words
    let wordsL, wL = [], wR = [];
    if (P.has('words')) {
      wordsL = layer('words', R.words);
      const tile = (col, i, txt) => `<div class="wtile ${col ? 'wr' : 'wl painted'}" style="left:${col ? R.words[2] - 60 - 430 : 60}px;top:${130 + i * 122}px">${txt}</div>`;
      wordsL.innerHTML = `<div class="bbar"><span class="tab">Match the words</span><span class="gscore">JavaScript</span></div>` + WORD_L.map((x, i) => tile(0, i, x)).join('') + WORD_R.map((x, i) => tile(1, i, x)).join('');
      wL = Array.from(wordsL.querySelectorAll('.wl')); wR = Array.from(wordsL.querySelectorAll('.wr'));
    }
    let freeL, urlTxt, urlCaret;
    if (P.has('free')) { freeL = layer('free', R.free); freeL.innerHTML = `<span class="lock"></span><span class="url"></span><span class="caret"></span>`; urlTxt = freeL.querySelector('.url'); urlCaret = freeL.querySelector('.caret'); }
    // end: logo inside the shape, wordmark below, the cast along the road
    const endL = layer('end', R.end); endL.innerHTML = `<img src="assets/logo.svg">`;
    const endImg = endL.querySelector('img');
    const eY = L ? { word: 345, tag: 520, url: 620 } : { word: 800, tag: 960, url: 1130 };
    const word = el('div', 'eword painted', hud, 'MalayalamLang'); word.style.top = eY.word + 'px'; word.style.fontSize = (L ? 140 : 124) + 'px';
    const tag = el('div', 'etag painted', hud, L ? 'നിങ്ങൾ ചിന്തിക്കുന്ന ഭാഷയിൽ കോഡ് എഴുതൂ.' : 'നിങ്ങൾ ചിന്തിക്കുന്ന ഭാഷയിൽ<br>കോഡ് എഴുതൂ.'); tag.style.top = eY.tag + 'px'; tag.style.fontSize = (L ? 56 : 60) + 'px';
    const urlEnd = el('div', 'eurl', hud, URL); urlEnd.style.top = eY.url + 'px'; urlEnd.style.fontSize = (L ? 40 : 38) + 'px';
    const castNames = ['passenger-ammamma', 'passenger-kid', 'passenger-chettan', 'driver', 'passenger-chechi', 'passenger-student', 'kili'];
    const castH = L ? 230 : 250, castGap = L ? 250 : 150;
    const cast = castNames.map((n, i) => { const e = img(n + '.svg', 'cast', hud); e.style.height = (n === 'kili' ? castH * 0.8 : castH) + 'px'; e.style.left = W / 2 + (i - 3) * castGap - castH * 0.4 + 'px'; e.style.top = P.roadY - (n === 'kili' ? castH * 0.8 : castH) + 8 + 'px'; return e; });

    // side characters for the board scenes
    const b0 = R.board, bLeft = b0[0] - b0[2] / 2, bTop = b0[1] - b0[3] / 2;
    const condH = L ? 400 : 300;
    const conductor = img('conductor.svg', 'side', hud); conductor.style.height = condH + 'px';
    conductor.style.left = (L ? 330 : 60) + 'px'; conductor.style.top = P.roadY - condH - 30 + 'px';
    const kiliH = L ? 170 : 160;
    const kili = img('kili.svg', 'side', hud); kili.style.height = kiliH + 'px';
    const kiliPos = { x: bLeft + b0[2] - 210, y: bTop + b0[3] - 300 - kiliH + 22 };
    kili.style.left = kiliPos.x + 'px'; kili.style.top = kiliPos.y + 'px';
    const kiliSay = el('div', 'kilisay painted', hud, 'ഒരു ബ്രാക്കറ്റ് വിട്ടുപോയി!'); kiliSay.style.right = W - kiliPos.x + 6 + 'px'; kiliSay.style.top = kiliPos.y + 104 + 'px';

    // cursor (screen space, with the board)
    const cur = el('div', 'cursor', stagez, `<svg viewBox="0 0 28 34" width="46" height="56"><path d="M3 2l20 14.5-9 1.6-4.6 8.4z" fill="${C.paint}" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/></svg><span>You</span><i></i>`);
    const curPill = cur.querySelector('span'), curRing = cur.querySelector('i'), curArrow = cur.querySelector('svg');

    function measure() {
      const probe = el('span', 'probe', q('.l1 .code'), 'kanikkuka'); chW = probe.getBoundingClientRect().width / 9; probe.remove();
      lineEls[0].ml.style.position = 'static'; mlW = lineEls[0].ml.getBoundingClientRect().width; lineEls[0].ml.style.position = '';
      swapEls.forEach((s) => { s.wm = s.mg.getBoundingClientRect().width; s.wl = s.ml.getBoundingClientRect().width; });
      const dc = drawL.querySelector('.dcode'), room = dc.clientWidth - 8; let fs = L ? 44 : 40; dc.style.fontSize = fs + 'px';
      const widest = () => Math.max(...drawRows.map((r) => { const g = document.createRange(); g.selectNodeContents(r); return g.getBoundingClientRect().width + 40; }));
      while (widest() > room && fs > 20) { fs -= 1; dc.style.fontSize = fs + 'px'; }
      placeCaps();
    }

    function drawLine(t, le, ty, rest, on, caretUntil) {
      const n = clamp(Math.floor((t - ty.k0) / ty.per) + 1, 0, KW.length);
      const e = stepR(t - ty.swap, SP.ui);
      const paren = t >= ty.paren ? '(' : '';
      const rn = clamp(Math.floor((t - ty.s0) / ty.sper) + 1, 0, rest.length);
      le.mg.textContent = KW.slice(0, n);
      le.box.style.width = px(lerp(n * chW, mlW, clamp(e, 0, 1.2)));
      const xo = clamp((t - ty.swap) / 0.1);
      le.mg.style.opacity = (1 - xo * xo).toFixed(3); le.mg.style.filter = xo > 0 ? `blur(${(xo * 8).toFixed(1)}px)` : 'none';
      const ve = stepR(t - ty.swap - 0.05, { w: 24, z: 1 });
      le.ml.style.opacity = ve.toFixed(3); le.ml.style.filter = ve < 0.99 ? `blur(${((1 - ve) * 8).toFixed(1)}px)` : 'none';
      le.ml.style.transform = `translateY(${((1 - ve) * 10).toFixed(1)}px)`;
      le.rest.innerHTML = paren + colourCode(rest.slice(0, rn));
      const typing = t >= ty.k0 - 0.3 && t < caretUntil;
      le.caret.style.opacity = typing ? (t < ty.s0 + rest.length * ty.sper + 0.1 || Math.floor(t * 2) % 2 === 0 ? 1 : 0) : 0;
      le.row.style.opacity = on;
    }
    function colourCode(s) {
      const esc = (x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      if (s.startsWith('"')) { const i = s.indexOf('"', 1); return i < 0 ? `<span class="str">${esc(s)}</span>` : `<span class="str">${esc(s.slice(0, i + 1))}</span>${esc(s.slice(i + 1))}`; }
      return esc(s).replace(/\d+/g, '<span class="num">$&</span>');
    }
    const beat = (t) => Math.abs(Math.sin(t * Math.PI * 2)); // one bob per beat

    function seek(t) {
      // ---- the street and its camera ----
      const vOn = clamp(T.veil.at(t));
      street.style.visibility = vOn > 0.995 ? 'hidden' : 'visible';
      if (vOn <= 0.995) {
        const z = Math.exp(T.camZ.at(t)), cx = T.camX.at(t) + (t < S.arrive ? t * 6 : 0), cy = T.camY.at(t);
        street.style.transform = `translate(${px(W / 2)},${px(H / 2)}) scale(${z.toFixed(5)}) translate(${px(-cx)},${px(-cy)})`;
        sClouds.forEach((c, i) => { c.style.transform = `translateX(${px(t * (10 + i * 4))})`; });
        // the bus brakes: it dips forward as it stops, then idles
        const bx = T.busX.at(t), v = (T.busX.at(t + 0.02) - T.busX.at(t - 0.02)) / 0.04;
        sBus.style.transform = `translate(${px(bx)},${px(-beat(t * 2) * 2)}) rotate(${clamp(v * 0.0012, -1.5, 1.5).toFixed(3)}deg)`;
        // the thought: English and worried, then Malayalam and bright
        const tb = stepR(t - (L ? 0.5 : 0.15), SP.pop), sw = P.swapThought, e = stepR(t - sw, SP.ui);
        bub.style.transform = `scale(${tb.toFixed(4)})`;
        bub.style.opacity = clamp(tb * 3).toFixed(3);
        bub.style.background = e > 0.5 ? C.yellow : C.white;
        dots.forEach((d, i) => { const k = stepR(t - (L ? 0.2 : 0.05) - (2 - i) * 0.12, SP.pop); d.style.transform = `scale(${k.toFixed(3)})`; d.style.background = e > 0.5 ? C.yellow : C.white; });
        const xo = clamp((t - sw) / 0.12), ve = stepR(t - sw - 0.06, { w: 24, z: 1 });
        bEn.style.opacity = (1 - xo * xo).toFixed(3); bEn.style.filter = xo > 0 ? `blur(${(xo * 9).toFixed(1)}px)` : 'none';
        bMl.style.opacity = ve.toFixed(3); bMl.style.filter = ve < 0.99 ? `blur(${((1 - ve) * 9).toFixed(1)}px)` : 'none'; bMl.style.transform = `translateY(${((1 - ve) * 12).toFixed(1)}px)`;
        qs.forEach((qq, i) => { const k = stepR(t - 1.2 - i * 0.5, SP.pop) * (1 - xo); qq.style.opacity = clamp(k * 2).toFixed(3); qq.style.transform = `translateY(${px(Math.sin(t * 3 + i * 2) * 6)}) scale(${k.toFixed(3)}) rotate(${(i - 1) * 14}deg)`; });
      }

      // ---- flat band behind the board scenes, and the road with the small bus ----
      veil.style.opacity = vOn.toFixed(3); veil.style.background = T.bg.at(t); bg.style.background = C.sky;
      ground.style.opacity = vOn.toFixed(3);
      dashes.style.backgroundPositionX = px(-((t * 260) % 160));
      const span = W + 500;
      scenery.forEach((s) => { const x = ((s.i * span) / kinds.length + 260 - t * 150) % span; s.im.style.transform = `translateX(${px((x < 0 ? x + span : x) - 250)})`; });
      const prog = clamp((t - S.type) / (S.dur - S.type));
      gBus.style.transform = `translate(${px(lerp(-gBusW * 0.2, W - gBusW * 0.7, prog))},${px(beat(t * 2) * -2.5)})`;

      // ---- the one shape ----
      const zz = Math.exp(T.zoom.at(t)), sx = T.x.at(t), sy = T.y.at(t), sw2 = Math.max(2, T.w.at(t)), sh = Math.max(2, T.h.at(t));
      stagez.style.transform = `translate(${px(sx)},${px(sy)}) scale(${zz.toFixed(5)}) translate(${px(-sx)},${px(-sy)})`;
      shape.style.opacity = clamp(T.shapeOn.at(t)).toFixed(3);
      shape.style.left = px(sx - sw2 / 2); shape.style.top = px(sy - sh / 2); shape.style.width = px(sw2); shape.style.height = px(sh);
      shape.style.borderRadius = px(Math.max(0, T.rad.at(t))); shape.style.background = T.col.at(t);
      const bw = Math.max(0, T.border.at(t)); shape.style.boxShadow = bw > 0.2 ? `inset 0 0 0 ${bw.toFixed(1)}px ${C.paint}` : 'none';

      // ---- captions ----
      caps.forEach((c) => c.spans.forEach((s) => show(s.s, vis(t, s.t, c.t1))));

      // ---- board ----
      {
        const tin = S.type - 0.2, tout = (P.has('watch') ? S.watch : S.draw) - 0.3;
        const v = vis(t, tin, tout); show(boardL, v);
        if (v.o > 0.004) {
          drawLine(t, lineEls[0], P.type1, STR1, 1, P.has('fix') ? S.fix - 0.3 : tout);
          if (P.has('fix')) {
            drawLine(t, lineEls[1], P.type2, REST2, clamp((t - S.fix + 0.1) / 0.15), tout);
            const fp = q('.fixp'), e = stepR(t - P.fix.click, SP.snap);
            fp.style.opacity = clamp(e * 4).toFixed(3); fp.style.transform = `scale(${lerp(1.8, 1, e).toFixed(3)})`; fp.style.width = px(clamp(e) * chW);
            const pb = q('.problem'), pin = stepR(t - P.fix.problem, SP.ui), pout = clamp((t - P.fix.click - 0.25) / 0.15);
            pb.style.opacity = (clamp(pin * 2) * (1 - pout)).toFixed(3); pb.style.transform = `translateY(${px((1 - pin) * 60 + pout * 30)})`;
            const fb = q('.fixbtn'), pr = Math.exp(-Math.pow((t - P.fix.click) / 0.06, 2)); fb.style.transform = `translateY(${px(pr * 4)})`; fb.style.boxShadow = `0 ${px(4 - pr * 4)} 0 #8f1a16`;
          } else lineEls[1].row.style.opacity = 0;
          const chip = q('.chip'), which = P.has('fix') && t > S.fix - 0.1 ? P.type2 : P.type1;
          const cv = vis(t, which.swap + 0.05, which === P.type1 ? P.type1.end + 0.2 : P.fix.run - 0.1, 0.2); chip.style.opacity = cv.o.toFixed(3); chip.style.transform = `translateY(${px(cv.dy)})`;
          chip.style.top = which === P.type1 ? 'var(--chip1)' : 'var(--chip2)';
          // more words change, one per beat
          swapEls.forEach((s, i) => {
            const t0 = P.swapsAt[i], pin = stepR(t - t0, SP.ui), e = stepR(t - t0 - 0.3, SP.ui), out = clamp((t - P.swapsOut) / 0.15);
            s.d.style.opacity = (clamp(pin * 2) * (1 - out)).toFixed(3); s.d.style.transform = `translateY(${px((1 - pin) * 30)})`;
            s.d.querySelector('.sbox').style.width = px(lerp(s.wm || 0, s.wl || 0, clamp(e, 0, 1.15)));
            const xo = clamp((t - t0 - 0.3) / 0.1), ve = stepR(t - t0 - 0.35, { w: 24, z: 1 });
            s.mg.style.opacity = (1 - xo * xo).toFixed(3); s.mg.style.filter = xo > 0 ? `blur(${(xo * 7).toFixed(1)}px)` : 'none';
            s.ml.style.opacity = ve.toFixed(3); s.ml.style.filter = ve < 0.99 ? `blur(${((1 - ve) * 7).toFixed(1)}px)` : 'none';
          });
          const rb = q('.run'); let pr = 0; P.clicks.forEach((c) => { if ((!P.fix || c !== P.fix.click) && (!P.has('watch') || c < S.watch)) pr = Math.max(pr, Math.exp(-Math.pow((t - c) / 0.06, 2))); });
          rb.style.transform = `translateY(${px(pr * 4)})`; rb.style.boxShadow = `0 ${px(4 - pr * 4)} 0 #8f1a16`;
          const tk = q('.ticket'), e1 = stepR(t - P.run1.out, SP.ui);
          let down = 0, e2 = 0;
          if (P.has('fix')) { down = stepR(t - P.fix.run, SP.ui) - stepR(t - P.fix.out, SP.ui); e2 = stepR(t - P.fix.out, SP.ui); }
          tk.style.transform = `translateY(${px((1 - e1 + down) * 340)})`;
          q('.t1').style.opacity = clamp((t - P.run1.out - 0.08) / 0.15).toFixed(3);
          const t2 = q('.t2'); t2.style.opacity = clamp(e2 * 2).toFixed(3); t2.style.height = px(clamp(e2) * (codeSize * 1.5));
        }
      }

      // ---- side characters: the conductor with the ticket, Kili with a hint ----
      {
        const e = stepR(t - P.conductorIn, { w: 12, z: 0.88 }), out = clamp((t - P.conductorOut) / 0.25);
        conductor.style.visibility = e < 0.002 || out >= 1 ? 'hidden' : 'visible';
        conductor.style.transform = `translateY(${px((1 - e) * (condH + 40) + out * out * (condH + 40) - beat(t) * 5)})`;
        if (P.has('fix')) {
          const k = stepR(t - P.fix.kili, SP.pop), ko = clamp((t - P.fix.click - 0.9) / 0.2), hop = Math.exp(-Math.pow((t - P.fix.click - 0.25) / 0.16, 2));
          kili.style.visibility = k < 0.002 || ko >= 1 ? 'hidden' : 'visible'; kili.style.opacity = (1 - ko).toFixed(3);
          kili.style.transform = `translateY(${px(-hop * 46 - beat(t) * 4)}) scale(${k.toFixed(4)})`;
          show(kiliSay, vis(t, P.fix.kili + 0.25, P.fix.click - 0.1));
        } else { kili.style.visibility = 'hidden'; kiliSay.style.visibility = 'hidden'; }
      }

      // ---- watch it run ----
      if (watchL) {
        const v = vis(t, S.watch + 0.05, S.draw - 0.3); show(watchL, v);
        if (v.o > 0.004) {
          let idx = -1; P.stepAt.forEach((x, i) => { if (t >= x) idx = i; });
          const rowH = wRows[0].offsetHeight || 80; let y = 0; const yt = new Track(0);
          P.stepAt.forEach((x, i) => yt.to(x, P.steps[i][0] * rowH, SP.ui)); y = yt.at(t);
          wBar.style.transform = `translateY(${px(y)})`; wBar.style.height = rowH + 'px'; wBar.style.opacity = idx < 0 ? 0.35 : 1;
          const nt = new Track(1); P.stepAt.forEach((x, i) => nt.to(x, P.steps[i][1], SP.ui));
          wOdo.style.transform = `translateY(${(-(nt.at(t) - 1)).toFixed(4)}em)`;
          wOut.forEach((o, i) => { let t0 = null; P.stepAt.forEach((x, k) => { if (t0 == null && P.steps[k][2] > i) t0 = x; }); const e = t0 == null ? 0 : stepR(t - t0 - 0.05, SP.pop); o.style.opacity = clamp(e * 3).toFixed(3); o.style.transform = `scale(${lerp(0.5, 1, e).toFixed(3)})`; });
          wCount.textContent = Math.max(1, idx + 1);
          let pr = 0; P.stepAt.forEach((c) => { pr = Math.max(pr, Math.exp(-Math.pow((t - c) / 0.06, 2))); });
          wBtn.style.transform = `translateY(${px(pr * 4)})`; wBtn.style.boxShadow = `0 ${px(4 - pr * 4)} 0 #b88a00`;
        }
      }

      // ---- draw ----
      {
        const v = vis(t, S.draw + 0.05, (P.has('gal') ? S.gal : S.route) - 0.3); show(drawL, v);
        if (v.o > 0.004) {
          const k = (t - P.draw.t0) / P.draw.per; let tipX = 0, tipY = 0;
          for (let i = 0; i < strokes.length; i++) {
            const s = strokes[i], f = clamp(k - i);
            const x2 = lerp(s[0], s[2], f), y2 = lerp(s[1], s[3], f);
            kol.nodes[i].setAttribute('x2', x2.toFixed(2)); kol.nodes[i].setAttribute('y2', y2.toFixed(2)); kol.nodes[i].style.opacity = f > 0 ? 1 : 0;
            if (f > 0) { tipX = x2; tipY = y2; }
          }
          pen2.setAttribute('cx', tipX); pen2.setAttribute('cy', tipY); pen2.style.opacity = k > 0 && k < strokes.length ? 1 : 0;
          const phase = k > 0 && k < 72 ? Math.floor(((k % 4) / 4) * 3) + 1 : -1;
          drawRows.forEach((r, i) => { r.style.background = i === phase ? 'rgba(255,198,41,0.2)' : 'transparent'; });
        }
      }
      // ---- gallery ----
      if (galL) {
        show(galL, vis(t, S.gal + 0.02, S.route - 0.3));
        galTiles.forEach((d, i) => { const e = stepR(t - P.galAt[i], SP.pop), out = clamp((t - S.route + 0.35) / 0.12); d.style.visibility = e < 0.002 || out >= 1 ? 'hidden' : 'visible'; d.style.opacity = (clamp(e * 3) * (1 - out)).toFixed(3); d.style.transform = `translateY(${px((1 - e) * 60)}) rotate(${((1 - e) * (i % 2 ? 6 : -6)).toFixed(2)}deg)`; });
        show(galLabel, vis(t, S.gal + 0.3, S.route - 0.35));
      }

      // ---- route ----
      {
        const v = vis(t, S.route + 0.05, P.next('route') - 0.3); show(routeL, v);
        if (v.o > 0.004) {
          const u = clamp(P.route.u.at(t)), p = rp(u);
          rdone.setAttribute('stroke-dasharray', `${u.toFixed(4)} 1`);
          rbus.style.transform = `translate(${px(p[0] - 44)},${px(p[1] - 116 - beat(t * 2) * 4)})`;
          const idx = clamp(Math.floor((t - P.route.t0) / P.route.per), 0, 13);
          rdots.forEach((c, i) => { const e = stepR(t - (P.route.t0 + i * P.route.per), SP.snap); c.setAttribute('r', (11 + e * 5 + (i === idx ? 3 : 0)).toFixed(2)); c.setAttribute('fill', e > 0.5 ? C.sun : '#ffffff'); });
          names.forEach((n, i) => { const t0 = P.route.t0 + i * P.route.per, vv = vis(t, i ? t0 - 0.04 : S.route + 0.2, i < 13 ? t0 + P.route.per - 0.1 : null, 0.07); show(n[0], vv); show(n[1], vv); });
          const val = clamp((t - P.route.t0) / P.route.per + 1, 1, 14), settled = Math.floor(val), frac = val - settled;
          odoSet(settled + (frac > 0.72 && settled < 14 ? stepR((frac - 0.72) * P.route.per, { w: 40, z: 1 }) : 0));
          clouds.forEach((c, i) => { c.style.transform = `translateX(${px(((t * (i ? 26 : 16)) % 300) - 60)})`; });
        }
      }

      // ---- games ----
      if (P.has('games')) {
        gamesL.forEach((g, i) => show(g, vis(t, P.gameAt[i] - 0.02, (i < 4 ? P.gameAt[i + 1] : P.listAt) - 0.16, 0.08)));
        show(listL, vis(t, P.listAt + 0.02, S.drive - 0.3));
        listRows.forEach((r, i) => { const e = stepR(t - P.listAt - 0.05 - i * 0.07, SP.ui); r.style.opacity = clamp(e * 2).toFixed(3); r.style.transform = `translateX(${px((1 - e) * 60)})`; });
      }
      // ---- drive the bus ----
      if (driveL) {
        const v = vis(t, S.drive + 0.05, P.next('drive') - 0.3); show(driveL, v);
        if (v.o > 0.004) {
          const D = P.drive;
          dvRows.forEach((r, i) => { const e = stepR(t - D.lineIn - i * 0.12, SP.ui), a = D.t0 + i * 0.5; r.style.opacity = clamp(e * 2).toFixed(3); r.style.transform = `translateX(${px((1 - e) * -24)})`; r.style.background = t >= a - 0.06 && t < a + 0.44 ? 'rgba(255,198,41,0.22)' : 'transparent'; });
          tbus.style.transform = `translate(${px(D.bx.at(t) * cellPx)},${px(D.by.at(t) * cellPx)}) rotate(${D.br.at(t).toFixed(2)}deg)`;
          const po = clamp((t - D.pick + 0.1) / 0.15); dvPas.style.opacity = (1 - po).toFixed(3); dvPas.style.transform = `translate(${px(po * 20)},${px(po * 40)}) scale(${(1 - po * 0.5).toFixed(3)})`;
          const fv = vis(t, D.pick, D.pick + 1.3, 0.25); dvFare.style.opacity = fv.o.toFixed(3); dvFare.style.transform = `translateY(${px(fv.dy - clamp((t - D.pick) / 1.3) * 26)})`;
          const de = stepR(t - D.arrive, SP.ui); dvDone.style.opacity = clamp(de * 2).toFixed(3); dvDone.style.transform = `translateY(${px((1 - de) * 80)})`;
          const pr = Math.exp(-Math.pow((t - D.click) / 0.06, 2)); dvBtn.style.transform = `translateY(${px(pr * 4)})`; dvBtn.style.boxShadow = `0 ${px(4 - pr * 4)} 0 #8f1a16`;
        }
      }
      // ---- what will it show? ----
      if (guessL) {
        const v = vis(t, S.guess + 0.05, P.next('guess') - 0.3); show(guessL, v);
        if (v.o > 0.004) {
          const Gs = P.guess, done = stepR(t - Gs.click, SP.snap);
          gOpts.forEach((o, i) => { const e = stepR(t - Gs.opts - i * 0.25, SP.ui), right = i === GUESS.answer, pr = right ? Math.exp(-Math.pow((t - Gs.click) / 0.06, 2)) : 0;
            o.style.opacity = (clamp(e * 2) * (right ? 1 : 1 - 0.6 * clamp(done))).toFixed(3); o.style.transform = `translateY(${px((1 - e) * 40 + pr * 4)}) scale(${(right ? 1 + 0.06 * clamp(done) : 1).toFixed(4)})`;
            o.style.background = right && t >= Gs.click ? C.green : C.white; });
          show(gWhy, vis(t, Gs.why, null));
        }
      }
      // ---- match the words ----
      if (wordsL) {
        const v = vis(t, S.words + 0.05, P.next('words') - 0.3); show(wordsL, v);
        if (v.o > 0.004) {
          const cols = [C.yellow, C.pink, C.green, C.blue];
          const paint = (elm, i, col, tSel, tDone, c) => { const e = stepR(t - S.words - 0.3 - i * 0.1, SP.ui), d = stepR(t - tDone, SP.snap), pulse = Math.exp(-Math.pow((t - tDone - 0.08) / 0.1, 2));
            elm.style.opacity = clamp(e * 2).toFixed(3); elm.style.transform = `translateX(${px((1 - e) * (col ? 50 : -50))}) scale(${(1 + pulse * 0.05).toFixed(4)})`;
            elm.style.background = t >= tDone ? c : C.white; elm.style.boxShadow = t >= tSel && t < tDone ? `inset 0 0 0 8px ${C.sun}` : 'none'; void d; };
          WORD_PAIRS.forEach((pr, k) => { const a = P.words.at[k]; paint(wL[k], k, 0, a, a + 0.5, cols[k]); paint(wR[pr], pr, 1, a + 0.5, a + 0.5, cols[k]); });
        }
      }
      // ---- free ----
      if (P.has('free')) {
        show(freeL, vis(t, S.free + 0.1, S.end - 0.3));
        const n = clamp(Math.floor((t - P.url.t0) / P.url.per) + 1, 0, URL.length);
        urlTxt.textContent = URL.slice(0, n); urlCaret.style.opacity = n < URL.length || Math.floor(t * 2) % 2 === 0 ? 1 : 0;
      }
      // ---- end ----
      {
        const v = vis(t, P.end.logo - 0.05, null), e = stepR(t - P.end.logo, { w: 17, z: 0.82 });
        endL.style.opacity = v.o.toFixed(3); endL.style.visibility = v.o < 0.004 ? 'hidden' : 'visible';
        endImg.style.transform = `scale(${lerp(0.5, 1, e).toFixed(4)}) rotate(${((1 - e) * -8).toFixed(2)}deg)`;
        show(word, vis(t, P.end.word, null), ` scale(${lerp(1.08, 1, stepR(t - P.end.word, SP.ui)).toFixed(4)})`);
        show(tag, vis(t, P.end.tag, null)); urlEnd.style.visibility = 'hidden';
        cast.forEach((c, i) => { const k = stepR(t - P.castAt[i], { w: 14, z: 0.85 }); c.style.visibility = k < 0.002 ? 'hidden' : 'visible'; c.style.transform = `translateY(${px((1 - k) * 300 - beat(t + i * 0.13) * 3)})`; });
      }

      // ---- cursor ----
      {
        const x = T.cx.at(t), y = T.cy.at(t), vx = (T.cx.at(t + 0.008) - T.cx.at(t - 0.008)) / 0.016;
        let on = 0; P.curWin.forEach((w) => { on = Math.max(on, stepR(t - w[0], SP.ui) * (1 - clamp((t - w[1]) / 0.2))); });
        let press = 0, ring = -1; P.clicks.forEach((c) => { press = Math.max(press, Math.exp(-Math.pow((t - c) / 0.05, 2))); if (t >= c && t < c + 0.4) ring = (t - c) / 0.4; });
        cur.style.opacity = clamp(on).toFixed(3); cur.style.visibility = on < 0.004 ? 'hidden' : 'visible';
        cur.style.transform = `translate(${px(x)},${px(y)}) scale(${(lerp(0.6, 1, clamp(on)) * (1 - 0.16 * press)).toFixed(4)})`;
        curArrow.style.transform = `rotate(${clamp(-vx * 0.0045, -14, 14).toFixed(2)}deg)`;
        curPill.style.transform = `translate(${px(clamp(-vx * 0.012, -18, 18))},0)`;
        curRing.style.opacity = ring < 0 ? 0 : (1 - ring).toFixed(3); curRing.style.transform = `translate(-50%,-50%) scale(${ring < 0 ? 0 : (0.3 + ring * 1.5).toFixed(3)})`;
      }
    }

    return { P, seek, measure };
  }

  const api = { plan, mount, stepR, Track };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Film = api;
})(typeof window !== 'undefined' ? window : globalThis);
