/*
 * MalayalamLang product film. One file drives both cuts:
 *   ?f=L  long, 1920x1080      ?f=P  short, 1080x1920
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
    ui: { w: 15, z: 0.82 },
    morph: { w: 13, z: 0.86 },
    soft: { w: 9, z: 1 },
    snap: { w: 26, z: 0.78 },
    cam: { w: 6, z: 1 },
    cur: { w: 11, z: 0.92 },
    lead: { w: 30, z: 0.9 },
    trail: { w: 15, z: 0.9 },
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
  const KEYWORDS = [
    ['കാണിക്കുക', 'show'], ['എങ്കിൽ', 'if'], ['അല്ലെങ്കിൽ', 'else'],
    ['എതിരായ', 'for'], ['എന്ത്', 'while'], ['ഫങ്ക്ഷൻ', 'function'],
  ];
  const STOPS = [
    ['Thiruvananthapuram', 'Show something'], ['Kollam', 'Names for values'], ['Pathanamthitta', 'Arithmetic'],
    ['Alappuzha', 'Practice'], ['Kottayam', 'If and else'], ['Idukki', 'And, or, not'], ['Ernakulam', 'Practice'],
    ['Thrissur', 'While loops'], ['Palakkad', 'For loops'], ['Malappuram', 'Practice'], ['Kozhikode', 'Functions'],
    ['Wayanad', 'Lists'], ['Kannur', 'Practice'], ['Kasaragod', 'Put it together'],
  ];
  const GAMES = [
    ['Drive the bus', C.grass, C.paint], ['Put the lines in order', C.sky, C.paint], ['What will it show?', C.board, '#eaf3ee'],
    ['Match the words', C.bus, '#ffffff'], ['Breakdown', C.deep, '#ffffff'],
  ];
  const URL = 'malayalam-lang.adsalihac.dev';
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
  function kolamStrokes() {
    const out = []; let x = 0, y = 0, h = 0;
    for (let n = 0; n < 18; n++) {
      for (let i = 0; i < 4; i++) {
        const r = (h * Math.PI) / 180, nx = x + Math.sin(r) * 110, ny = y - Math.cos(r) * 110;
        out.push([x, y, nx, ny, KOLAM[n % 6]]); x = nx; y = ny; h += 90;
      }
      h += 20;
    }
    return out;
  }

  // ---------- the plan: every time, target and sound cue ----------
  function plan(fmt) {
    const L = fmt === 'L';
    const W = L ? 1920 : 1080, H = L ? 1080 : 1920;
    const S = L
      ? { hook: 0, intro: 5.5, type: 11, run: 16, fix: 19.5, draw: 26, route: 34, games: 44, free: 48, end: 53, dur: 58.5 }
      : { hook: 0, type: 2.5, run: 8, draw: 10, route: 14, end: 18.5, dur: 23 };
    const has = (k) => S[k] != null;
    const order = ['hook', 'intro', 'type', 'run', 'fix', 'draw', 'route', 'games', 'free', 'end'].filter(has);
    const next = (k) => { const i = order.indexOf(k); return i + 1 < order.length ? S[order[i + 1]] : S.dur + 9; };
    const roadH = L ? 130 : 200, roadY = H - roadH;

    // shape rectangles: centre x, centre y, width, height
    const R = L
      ? {
          hook: [960, 610, 640, 150], board: [1330, 480, 1010, 700], draw: [1220, 480, 1320, 700], route: [1220, 480, 1320, 700],
          games: [[1260, 480, 1000, 380], [1260, 480, 1180, 320], [1260, 480, 960, 460], [1260, 480, 1060, 360], [1260, 480, 840, 440]],
          list: [1260, 480, 980, 660], free: [960, 610, 1180, 130], end: [960, 235, 260, 260],
        }
      : {
          hook: [540, 980, 800, 190], board: [540, 1040, 980, 740], draw: [540, 1110, 980, 980], route: [540, 1110, 980, 980],
          end: [540, 640, 320, 320],
        };
    const CAP = L
      ? { side: { x: 100, y: 480, w: 640, size: 68, align: 'left' }, narrow: { x: 56, y: 480, w: 440, size: 58, align: 'left' }, top: { x: 960, y: 270, w: 1600, size: 100, align: 'center' } }
      : { side: { x: 540, y: 440, w: 1000, size: 84, align: 'center' }, narrow: { x: 540, y: 400, w: 1000, size: 84, align: 'center' }, top: { x: 540, y: 520, w: 980, size: 112, align: 'center' } };

    const cues = [];
    const cue = (t, type, a) => cues.push({ t, type, a: a || 0 });
    const vo = [];
    const say = (t, id) => vo.push({ t, id });

    const T = {
      x: new Track(R.hook[0]), y: new Track(R.hook[1]), w: new Track(R.hook[2]), h: new Track(R.hook[3]),
      rad: new Track(10), col: new Colour(C.yellow), bg: new Colour(C.cream), zoom: new Track(0),
      cx: new Track(W * 0.72), cy: new Track(H * 0.62), border: new Track(0),
    };
    const morph = (t, r, colour, rad, sp) => {
      sp = sp || SP.morph;
      T.x.to(t, r[0], sp); T.y.to(t, r[1], sp); T.w.to(t, r[2], sp); T.h.to(t, r[3], sp);
      if (colour) T.col.to(t, colour, sp); if (rad != null) T.rad.to(t, rad, sp);
    };
    const curTo = (t, x, y) => { T.cx.to(t, x, SP.cur); T.cy.to(t, y, SP.cur); };
    const clicks = [];
    const click = (t) => { clicks.push(t); cue(t, 'click'); };

    const P = { fmt, L, W, H, S, R, CAP, T, cues, vo, clicks, roadH, roadY, next, has, order };
    const LEAD = 0.18; // morphs start this early so they have arrived on the beat

    // ---- hook ----
    P.hookType = { t0: L ? 1.0 : 0.5, per: L ? 0.5 : 0.25 };
    for (let i = 0; i < 7; i++) cue(P.hookType.t0 + i * P.hookType.per, 'key', i);
    say(L ? 0.8 : 0.3, L ? 'l01' : 's01');

    // ---- intro (long only): the shape opens into the board, six keywords land one per beat ----
    if (has('intro')) {
      morph(S.intro - LEAD, R.board, C.board, 0); T.bg.to(S.intro - LEAD, C.sun, SP.soft);
      cue(S.intro, 'open');
      P.kwAt = KEYWORDS.map((_, i) => S.intro + 1.5 + i * 0.5);
      P.kwAt.forEach((t, i) => cue(t, 'note', i));
      say(S.intro + 0.5, 'l02');
    }

    // ---- type ----
    {
      const t = S.type;
      if (!has('intro')) { morph(t - LEAD, R.board, C.board, 0); T.bg.to(t - LEAD, C.sun, SP.soft); cue(t, 'open'); }
      const k0 = t + 0.5;
      P.type1 = { k0, per: 0.125, paren: k0 + 1.125, swap: k0 + 1.25, s0: k0 + (L ? 1.5 : 2.0), sper: 0.0625 };
      for (let i = 0; i < KW.length; i++) cue(k0 + i * 0.125, 'key', i);
      cue(P.type1.paren, 'key', 3); cue(P.type1.swap, 'swap');
      for (let i = 0; i < STR1.length; i++) cue(P.type1.s0 + i * 0.0625, 'key', i);
      P.type1.end = P.type1.s0 + STR1.length * 0.0625;
      T.zoom.to(t + 0.2, L ? 0.09 : 0.05, SP.cam); T.zoom.to(S.run - 0.3, 0, SP.cam);
      say(L ? t + 0.5 : t + 0.2, L ? 'l03' : 's02');
    }

    // ---- run ----
    {
      const t = S.run;
      P.run1 = { move: t - 0.1, click: t + 0.5, out: t + 0.75 };
      click(P.run1.click); cue(P.run1.out, 'ticket');
      say(t, L ? 'l04' : 's03');
    }

    // ---- fix (long only) ----
    if (has('fix')) {
      const t = S.fix, k0 = t;
      P.type2 = { k0, per: 0.125, paren: k0 + 1.125, swap: k0 + 1.25, s0: k0 + 1.5, sper: 0.125 };
      for (let i = 0; i < KW.length; i++) cue(k0 + i * 0.125, 'key', i);
      cue(P.type2.paren, 'key', 3); cue(P.type2.swap, 'swap');
      for (let i = 0; i < REST2.length; i++) cue(P.type2.s0 + i * 0.125, 'key', i);
      P.fix = { move: t + 2.0, run: t + 2.5, problem: t + 2.75, toFix: t + 3.9, click: t + 4.5, out: t + 5.0 };
      click(P.fix.run); cue(P.fix.problem, 'error'); click(P.fix.click); cue(P.fix.click + 0.02, 'fix'); cue(P.fix.out, 'ticket');
      say(t + 0.5, 'l05');
    }

    // ---- draw ----
    {
      const t = S.draw;
      morph(t - LEAD, R.draw, C.board, 0); T.bg.to(t - LEAD, C.green, SP.soft); cue(t, 'open');
      const span = L ? 6.0 : 3.0;
      P.draw = { t0: t + 0.5, per: span / 72 };
      for (let n = 0; n < 18; n++) cue(P.draw.t0 + n * 4 * P.draw.per, 'pen', n);
      say(L ? t + 1.0 : t + 0.3, L ? 'l06' : 's04');
    }

    // ---- route ----
    {
      const t = S.route;
      morph(t - LEAD, R.route, C.sky, 0); T.bg.to(t - LEAD, C.cream, SP.soft); cue(t, 'open');
      const per = L ? 0.5 : 0.25, t0 = t + (L ? 1.0 : 0.5);
      P.route = { t0, per, u: new Track(0) };
      for (let i = 0; i < 14; i++) { const ti = t0 + i * per; if (i) P.route.u.to(ti - 0.16, i / 13, { w: 16, z: 1 }); cue(ti, 'stop', i); }
      say(L ? t + 0.5 : t + 0.2, L ? 'l07' : 's05');
    }

    // ---- games (long only): one shape, re-sized and re-coloured on every beat ----
    if (has('games')) {
      const t = S.games;
      T.bg.to(t - LEAD, C.pink, SP.soft);
      P.gameAt = GAMES.map((_, i) => t + i * 0.5);
      GAMES.forEach((g, i) => { morph(P.gameAt[i] - 0.1, R.games[i], g[1], 0, SP.snap); cue(P.gameAt[i], 'slam', i); });
      P.listAt = t + 2.5;
      morph(P.listAt - 0.12, R.list, C.board, 0); cue(P.listAt, 'open');
      say(t, 'l08');
    }

    // ---- free (long only) ----
    if (has('free')) {
      const t = S.free;
      morph(t - LEAD, R.free, C.white, 10); T.bg.to(t - LEAD, C.sun, SP.soft); T.border.to(t - LEAD, 5, SP.morph);
      P.freeAt = [t + 0.5, t + 1.5, t + 2.5];
      P.freeAt.forEach((x, i) => cue(x, 'slam', i));
      P.url = { t0: t + 2.5, per: 0.0625 };
      for (let i = 0; i < URL.length; i += 2) cue(P.url.t0 + i * 0.0625, 'key', i);
      say(t + 0.3, 'l09');
    }

    // ---- end ----
    {
      const t = S.end;
      morph(t - LEAD, R.end, C.cream, 0); T.bg.to(t - LEAD, C.cream, SP.soft); T.border.to(t - LEAD, 0, SP.morph);
      P.end = { logo: t, word: t + 0.5, tag: t + (L ? 2.0 : 1.5), url: t + (L ? 3.0 : 2.5) };
      cue(P.end.logo, 'slam', 0); cue(P.end.word, 'chord'); cue(P.end.url, 'note', 5);
      say(t + 0.5, L ? 'l10' : 's06');
    }

    // ---- cursor path (world space) ----
    {
      const b = R.board, left = b[0] - b[2] / 2, top = b[1] - b[3] / 2;
      P.btn = { x: left + b[2] - 140, y: top + 60 };
      P.cursorIn = S.type - 0.2; P.cursorOut = S.draw - 0.35;
      curTo(S.type - 0.1, left + b[2] * 0.42, top + b[3] * 0.48);
      curTo(P.run1.move, P.btn.x, P.btn.y + 6);
      if (has('fix')) {
        curTo(S.fix - 0.3, left + b[2] * 0.55, top + b[3] * 0.62);
        curTo(P.fix.move, P.btn.x, P.btn.y + 6);
        P.fixBtn = { x: left + 220, y: top + b[3] - 80 };
        curTo(P.fix.toFix, P.fixBtn.x, P.fixBtn.y + 4);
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
    document.body.classList.add('f' + fmt);
    const stage = $('#stage'); stage.style.width = W + 'px'; stage.style.height = H + 'px';
    const bg = $('#bg'), world = $('#world'), hud = $('#hud'), shape = $('#shape');
    const px = (n) => n.toFixed(2) + 'px';
    const show = (e, v, extra) => {
      e.style.opacity = v.o.toFixed(3);
      e.style.filter = v.b > 0.05 ? `blur(${v.b.toFixed(2)}px)` : 'none';
      e.style.transform = `translateY(${v.dy.toFixed(2)}px)` + (extra || '');
      e.style.visibility = v.o < 0.004 ? 'hidden' : 'visible';
    };
    const seg = (s) => Array.from(new Intl.Segmenter('ml', { granularity: 'grapheme' }).segment(s), (x) => x.segment);

    // ----- road band with the bus: runs under the whole film -----
    const road = el('div', 'road', $('#ground')); road.style.cssText += `top:${P.roadY}px;height:${P.roadH}px;`;
    const dashes = el('div', 'dashes', road);
    const scenery = [];
    const kinds = ['palm', 'house', 'palm', 'palm', 'house', 'palm'];
    const sizes = { palm: L ? 150 : 190, house: L ? 104 : 130 };
    kinds.forEach((k, i) => { const im = el('img', 'scn', $('#ground')); im.src = `assets/${k}.svg`; im.style.height = sizes[k] + 'px'; im.style.top = P.roadY - sizes[k] + 4 + 'px'; scenery.push({ im, k, i }); });
    const busH = L ? 118 : 150, busW = (busH * 1026) / 312;
    const bus = el('img', 'bus', $('#ground')); bus.src = 'assets/bus-side.svg'; bus.style.height = busH + 'px'; bus.style.top = P.roadY + P.roadH * 0.62 - busH + 'px';

    // ----- captions (screen space) -----
    const caps = [];
    const caption = (where, t0, t1, parts) => {
      const c = P.CAP[where], d = el('div', 'cap painted', hud);
      d.style.cssText += `width:${c.w}px;font-size:${c.size}px;text-align:${c.align};left:${c.align === 'center' ? c.x - c.w / 2 : c.x}px;`;
      const spans = parts.map((p, i) => {
        let html = p[1];
        if (html.startsWith('<br>')) { html = html.slice(4); el('br', '', d); } else if (i) d.appendChild(document.createTextNode(' '));
        const s = el('span', 'capw', d, html.trim()); return { s, t: p[0] };
      });
      caps.push({ d, spans, t1, c });
    };
    if (L) {
      caption('top', 0, S.intro - 0.35, [[0.35, 'What if your first line of code'], [2.6, '<br>was in <em>your own language?</em>']]);
      caption('side', S.intro, S.type - 0.3, [[S.intro + 0.4, 'A programming language'], [S.intro + 2.6, ' with <em>Malayalam keywords.</em>']]);
      caption('side', S.type, S.run - 0.3, [[S.type + 0.4, 'Type it the way you text it.'], [S.type + 2.4, '<br><em>It turns into Malayalam.</em>']]);
      caption('side', S.run, S.fix - 0.3, [[S.run + 0.1, 'Press run.'], [S.run + 1.3, '<br><em>The answer comes back on a ticket.</em>']]);
      caption('side', S.fix, S.draw - 0.4, [[S.fix + 0.5, 'Miss a bracket?'], [S.fix + 2.8, '<br>Plain words.'], [S.fix + 4.3, '<br><em>Fixed in one press.</em>']]);
      caption('narrow', S.draw, S.route - 0.4, [[S.draw + 0.9, 'A loop becomes'], [S.draw + 1.9, ' <em>a kolam.</em>']]);
      caption('narrow', S.route, S.games - 0.4, [[S.route + 0.5, 'Lessons ride a bus route'], [S.route + 2.6, ' through <em>14 districts of Kerala.</em>']]);
      caption('narrow', S.games, S.free - 0.4, [[S.games + 0.05, 'Five games'], [S.games + 1.4, ' turn practice <em>into play.</em>']]);
      caption('top', S.free, S.end - 0.4, [[P.freeAt[0], 'Free. '], [P.freeAt[1], 'Open source. '], [P.freeAt[2], '<br><em>Open in your browser.</em>']]);
    } else {
      caption('top', 0, S.type - 0.3, [[0.2, 'What if code'], [1.0, '<br>spoke <em>Malayalam?</em>']]);
      caption('side', S.type, S.run - 0.25, [[S.type + 0.3, 'Type it like you text it.'], [S.type + 2.3, '<br><em>It turns into Malayalam.</em>']]);
      caption('side', S.run, S.draw - 0.25, [[S.run + 0.05, 'Press run.']]);
      caption('side', S.draw, S.route - 0.3, [[S.draw + 0.3, 'Draw '], [S.draw + 0.8, '<em>with loops.</em>']]);
      caption('side', S.route, S.end - 0.3, [[S.route + 0.3, 'Learn across'], [S.route + 1.2, '<br><em>14 districts of Kerala.</em>']]);
    }
    // vertically centre each caption block on its anchor once fonts are in
    const placeCaps = () => caps.forEach((c) => { c.d.style.top = c.c.y - c.d.offsetHeight / 2 + 'px'; });

    // ----- scene layers inside the one shape -----
    const layer = (cls, r) => { const d = el('div', 'sc ' + cls, shape); d.style.width = r[2] + 'px'; d.style.height = r[3] + 'px'; d.style.marginLeft = -r[2] / 2 + 'px'; d.style.marginTop = -r[3] / 2 + 'px'; return d; };

    // hook: a bus ticket with the first program being typed
    const hookL = layer('hook', R.hook);
    const hookG = seg('ഹലോ, ലോകം!');
    hookL.innerHTML = `<span class="hooktxt"></span><span class="caret"></span>`;
    const hookTxt = hookL.querySelector('.hooktxt'), hookCaret = hookL.querySelector('.caret');
    hookL.style.fontSize = (L ? 84 : 104) + 'px';

    // intro: keywords as paper tickets
    let introL, kwTiles = [];
    if (P.has('intro')) {
      introL = layer('intro', R.board);
      introL.innerHTML = `<div class="ihead"><img src="assets/logo.svg"><span class="painted">MalayalamLang</span></div><div class="kgrid"></div>`;
      const papers = [C.yellow, C.pink, C.green, C.blue, C.yellow, C.pink];
      KEYWORDS.forEach((k, i) => { const d = el('div', 'ktile', introL.querySelector('.kgrid'), `<b>${k[0]}</b><span>${k[1]}</span>`); d.style.background = papers[i]; kwTiles.push(d); });
    }

    // board: editor, run button, problem band, output ticket
    const boardL = layer('board', R.board);
    boardL.innerHTML = `
      <div class="bbar"><span class="tab">hello.ml</span><span class="run"><i></i>Run</span></div>
      <div class="lines">
        <div class="ln l1"><span class="no">1</span><span class="code"><span class="kwbox"><span class="mg"></span><span class="ml">${KWML}</span></span><span class="rest"></span><span class="caret c1"></span></span></div>
        <div class="ln l2"><span class="no">2</span><span class="code"><span class="kwbox"><span class="mg"></span><span class="ml">${KWML}</span></span><span class="rest"></span><span class="fixp">)</span><span class="caret c2"></span></span></div>
      </div>
      <div class="chip"><span>${KW}</span><i>&rarr;</i><b>${KWML}</b></div>
      <div class="problem"><div class="ptxt"><b>Line 2</b>A closing bracket or a comma is missing here.</div><div class="fixbtn"><svg viewBox="0 0 24 24" width="30" height="30"><path d="M14.7 6.3a4 4 0 0 0-5.2 5.2L3 18l3 3 6.5-6.5a4 4 0 0 0 5.2-5.2l-2.6 2.6-2.4-.6-.6-2.4z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>Add the missing )</div></div>
      <div class="ticket"><div class="thead">Output</div><div class="tl t1">Namaskaram, Kerala!</div><div class="tl t2">5</div></div>`;
    const q = (s) => boardL.querySelector(s);
    const codeSize = L ? 46 : 43;
    boardL.style.setProperty('--code', codeSize + 'px');
    boardL.style.setProperty('--chip1', 164 + codeSize * 2 + 8 + 'px'); boardL.style.setProperty('--chip2', 164 + codeSize * 4 + 8 + 'px');
    const lineEls = [1, 2].map((n) => ({ box: q(`.l${n} .kwbox`), mg: q(`.l${n} .mg`), ml: q(`.l${n} .ml`), rest: q(`.l${n} .rest`), caret: q(`.c${n}`), row: q(`.l${n}`) }));
    let chW = 0, mlW = 0;

    // draw: code on the board, kolam on paper
    const drawL = layer('draw', R.draw);
    drawL.innerHTML = `<div class="dcode">${DRAW_CODE.map((ln) => `<div>${ln.map((p) => `<span class="${p[0]}">${p[1].replace(/ /g, '&nbsp;')}</span>`).join('')}</div>`).join('')}</div><div class="paper"><svg viewBox="-200 -200 400 400"></svg></div>`;
    const strokes = kolamStrokes();
    const svgNS = 'http://www.w3.org/2000/svg';
    const paperSvg = drawL.querySelector('svg');
    const lineNodes = strokes.map((s) => { const n = document.createElementNS(svgNS, 'line'); n.setAttribute('stroke', s[4]); n.setAttribute('stroke-width', 5); n.setAttribute('stroke-linecap', 'round'); n.setAttribute('x1', s[0]); n.setAttribute('y1', s[1]); paperSvg.appendChild(n); return n; });
    const pen = document.createElementNS(svgNS, 'circle'); pen.setAttribute('r', 7); pen.setAttribute('fill', C.paint); paperSvg.appendChild(pen);
    const drawRows = Array.from(drawL.querySelectorAll('.dcode > div'));

    // route: 14 districts, south to north
    const routeL = layer('route', R.route);
    const rw = R.route[2], rh = R.route[3];
    const rp = (u) => L
      ? [110 + u * (rw - 220), rh * 0.74 - u * rh * 0.1 + Math.sin(u * Math.PI * 3) * rh * 0.12]
      : [rw / 2 + Math.sin(u * Math.PI * 3) * rw * 0.27, rh - 130 - u * (rh - 520)];
    let d = ''; for (let i = 0; i <= 120; i++) { const p = rp(i / 120); d += (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
    routeL.innerHTML = `
      <img class="cloud c1" src="assets/cloud.svg"><img class="cloud c2" src="assets/cloud.svg">
      <div class="rhead"><div class="rcount"><span class="odo"></span><span class="of">/14</span></div><div class="rname painted"></div><div class="rtopic"></div></div>
      <svg class="rsvg" viewBox="0 0 ${rw} ${rh}"><path d="${d}" fill="none" stroke="${C.road}" stroke-width="26" stroke-linecap="round"/><path class="rdone" d="${d}" fill="none" stroke="${C.sun}" stroke-width="8" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/></svg>
      <div class="rends"><span class="south">Thiruvananthapuram</span><span class="north">Kasaragod</span></div>
      <img class="rbus" src="assets/logo.svg">`;
    const rsvg = routeL.querySelector('.rsvg');
    const dots = STOPS.map((_, i) => { const p = rp(i / 13), c = document.createElementNS(svgNS, 'circle'); c.setAttribute('cx', p[0]); c.setAttribute('cy', p[1]); c.setAttribute('stroke', C.paint); c.setAttribute('stroke-width', 4); rsvg.appendChild(c); return c; });
    const rdone = routeL.querySelector('.rdone'), rbus = routeL.querySelector('.rbus');
    const rname = routeL.querySelector('.rname'), rtopic = routeL.querySelector('.rtopic');
    const odo = routeL.querySelector('.odo');
    const names = STOPS.map((s) => { const a = el('span', 'nm', rname, s[0]); const b = el('span', 'tp', rtopic, s[1]); return [a, b]; });
    { const s = rp(0), n = rp(1), so = routeL.querySelector('.south'), no = routeL.querySelector('.north');
      so.style.display = 'none'; no.style.display = 'none'; void s; void n; }
    const clouds = Array.from(routeL.querySelectorAll('.cloud'));

    // games + list
    let gamesL = [], listL, listRows = [];
    if (P.has('games')) {
      GAMES.forEach((g, i) => { const d2 = layer('game', R.games[i]); d2.style.color = g[2]; d2.innerHTML = `<span class="gn">${i + 1}/5</span><span class="gt painted">${g[0]}</span>`; gamesL.push(d2); });
      listL = layer('glist', R.list);
      listL.innerHTML = GAMES.map((g) => `<div class="grow"><i style="background:${g[1]}"></i><span class="painted">${g[0]}</span></div>`).join('');
      listRows = Array.from(listL.querySelectorAll('.grow'));
    }
    // free: address bar
    let freeL, urlTxt, urlCaret;
    if (P.has('free')) { freeL = layer('free', R.free); freeL.innerHTML = `<span class="lock"></span><span class="url"></span><span class="caret"></span>`; urlTxt = freeL.querySelector('.url'); urlCaret = freeL.querySelector('.caret'); }
    // end: logo inside the shape, wordmark below
    const endL = layer('end', R.end); endL.innerHTML = `<img src="assets/logo.svg">`;
    const endImg = endL.querySelector('img');
    const eY = L ? { word: 385, tag: 580, url: 690 } : { word: 930, tag: 1090, url: 1260 };
    const word = el('div', 'eword painted', hud, 'MalayalamLang'); word.style.top = eY.word + 'px'; word.style.fontSize = (L ? 150 : 128) + 'px';
    const tag = el('div', 'etag painted', hud, L ? 'Code in the language you think in.' : 'Code in the language<br>you think in.'); tag.style.top = eY.tag + 'px'; tag.style.fontSize = (L ? 58 : 62) + 'px';
    const urlEnd = el('div', 'eurl', hud, URL); urlEnd.style.top = eY.url + 'px'; urlEnd.style.fontSize = (L ? 40 : 38) + 'px';

    // cursor
    const cur = el('div', 'cursor', world, `<svg viewBox="0 0 28 34" width="46" height="56"><path d="M3 2l20 14.5-9 1.6-4.6 8.4z" fill="${C.paint}" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/></svg><span>You</span><i></i>`);
    const curPill = cur.querySelector('span'), curRing = cur.querySelector('i'), curArrow = cur.querySelector('svg');

    function measure() {
      const probe = el('span', 'probe', q('.l1 .code'), 'kanikkuka'); chW = probe.getBoundingClientRect().width / 9; probe.remove();
      lineEls[0].ml.style.position = 'static'; mlW = lineEls[0].ml.getBoundingClientRect().width; lineEls[0].ml.style.position = '';
      const dc = drawL.querySelector('.dcode'), room = dc.clientWidth - 8; let fs = L ? 44 : 40; dc.style.fontSize = fs + 'px';
      const widest = () => Math.max(...drawRows.map((r) => { const g = document.createRange(); g.selectNodeContents(r); return g.getBoundingClientRect().width + 40; }));
      while (widest() > room && fs > 20) { fs -= 1; dc.style.fontSize = fs + 'px'; }
      placeCaps();
    }

    // one typed line: Manglish keyword, blur-swap to Malayalam, then the rest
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
      const str = rest.slice(0, rn);
      le.rest.innerHTML = paren + colourCode(str);
      const typing = t >= ty.k0 - 0.3 && t < caretUntil;
      le.caret.style.opacity = typing ? (t < ty.s0 + rest.length * ty.sper + 0.1 || Math.floor(t * 2) % 2 === 0 ? 1 : 0) : 0;
      le.row.style.opacity = on;
    }
    function colourCode(s) {
      const esc = (x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      if (s.startsWith('"')) { const i = s.indexOf('"', 1); return i < 0 ? `<span class="str">${esc(s)}</span>` : `<span class="str">${esc(s.slice(0, i + 1))}</span>${esc(s.slice(i + 1))}`; }
      return esc(s).replace(/\d+/g, '<span class="num">$&</span>');
    }

    function seek(t) {
      // ---- background and ground ----
      bg.style.background = T.bg.at(t);
      dashes.style.backgroundPositionX = px(-((t * 260) % 160));
      const span = W + 500;
      scenery.forEach((s) => { const x = ((s.i * span) / kinds.length + 260 - t * 150) % span; s.im.style.transform = `translateX(${px((x < 0 ? x + span : x) - 250)})`; });
      const prog = clamp(t / S.dur);
      bus.style.transform = `translate(${px(lerp(-busW * 0.35, W - busW * 0.65, prog))},${px(Math.abs(Math.sin(t * Math.PI * 4)) * -2.5)})`;

      // ---- camera ----
      const z = Math.exp(T.zoom.at(t)), sx = T.x.at(t), sy = T.y.at(t), sw = Math.max(2, T.w.at(t)), sh = Math.max(2, T.h.at(t));
      world.style.transform = `translate(${px(sx)},${px(sy)}) scale(${z.toFixed(5)}) translate(${px(-sx)},${px(-sy)})`;

      // ---- the one shape ----
      shape.style.left = px(sx - sw / 2); shape.style.top = px(sy - sh / 2); shape.style.width = px(sw); shape.style.height = px(sh);
      shape.style.borderRadius = px(Math.max(0, T.rad.at(t))); shape.style.background = T.col.at(t);
      const bw = Math.max(0, T.border.at(t)); shape.style.boxShadow = bw > 0.2 ? `inset 0 0 0 ${bw.toFixed(1)}px ${C.paint}` : 'none';

      // ---- captions ----
      caps.forEach((c) => c.spans.forEach((s) => show(s.s, vis(t, s.t, c.t1))));

      // ---- hook ----
      {
        const out = P.next('hook') - 0.3;
        show(hookL, vis(t, 0.05, out));
        const n = clamp(Math.floor((t - P.hookType.t0) / P.hookType.per) + 1, 0, hookG.length);
        hookTxt.textContent = hookG.slice(0, n).join('');
        hookCaret.style.opacity = n < hookG.length || Math.floor(t * 2) % 2 === 0 ? 1 : 0;
      }

      // ---- intro ----
      if (introL) {
        show(introL, vis(t, S.intro + 0.1, S.type - 0.3));
        kwTiles.forEach((k, i) => { const e = stepR(t - P.kwAt[i] + 0.1, SP.snap); k.style.opacity = clamp(e * 3).toFixed(3); k.style.transform = `translateY(${px((1 - e) * 40)}) rotate(${((1 - e) * (i % 2 ? 5 : -5)).toFixed(2)}deg)`; });
      }

      // ---- board ----
      {
        const tin = S.type + (P.has('intro') ? -0.12 : 0.1), tout = S.draw - 0.3;
        const v = vis(t, tin, tout); show(boardL, v);
        if (v.o > 0.004) {
          drawLine(t, lineEls[0], P.type1, STR1, 1, P.has('fix') ? S.fix - 0.3 : tout);
          const l2on = P.has('fix') ? clamp((t - S.fix + 0.3) / 0.15) : 0;
          if (P.has('fix')) {
            drawLine(t, lineEls[1], P.type2, REST2, l2on, tout);
            const fp = q('.fixp'), e = stepR(t - P.fix.click, SP.snap);
            fp.style.opacity = clamp(e * 4).toFixed(3); fp.style.transform = `scale(${lerp(1.8, 1, e).toFixed(3)})`; fp.style.width = px(clamp(e) * chW);
            const pb = q('.problem'), pin = stepR(t - P.fix.problem, SP.ui), pout = clamp((t - P.fix.click - 0.25) / 0.15);
            pb.style.opacity = (clamp(pin * 2) * (1 - pout)).toFixed(3); pb.style.transform = `translateY(${px((1 - pin) * 60 + pout * 30)})`;
            const fb = q('.fixbtn'), pr = Math.exp(-Math.pow((t - P.fix.click) / 0.06, 2)); fb.style.transform = `translateY(${px(pr * 4)})`; fb.style.boxShadow = `0 ${px(4 - pr * 4)} 0 #8f1a16`;
          } else lineEls[1].row.style.opacity = 0;
          // chip that names the swap
          const chip = q('.chip'), which = P.has('fix') && t > S.fix - 0.3 ? P.type2 : P.type1;
          const cv = vis(t, which.swap + 0.05, which === P.type1 ? which.swap + (L ? 2.2 : 2.6) : P.fix.run - 0.1, 0.2); chip.style.opacity = cv.o.toFixed(3); chip.style.transform = `translateY(${px(cv.dy)})`;
          chip.style.top = (which === P.type1 ? 'var(--chip1)' : 'var(--chip2)');
          // run button press
          const rb = q('.run'); let pr = 0; P.clicks.forEach((c) => { if (!P.fix || c !== P.fix.click) pr = Math.max(pr, Math.exp(-Math.pow((t - c) / 0.06, 2))); });
          rb.style.transform = `translateY(${px(pr * 4)})`; rb.style.boxShadow = `0 ${px(4 - pr * 4)} 0 #8f1a16`;
          // output ticket: rises on run; hides while the mistake is showing; grows by a line after the fix
          const tk = q('.ticket'), e1 = stepR(t - P.run1.out, SP.ui);
          let down = 0, e2 = 0;
          if (P.has('fix')) { down = stepR(t - P.fix.run, SP.ui) - stepR(t - P.fix.out, SP.ui); e2 = stepR(t - P.fix.out, SP.ui); }
          tk.style.transform = `translateY(${px((1 - e1 + down) * 320)})`;
          q('.t1').style.opacity = clamp((t - P.run1.out - 0.08) / 0.15).toFixed(3);
          const t2 = q('.t2'); t2.style.opacity = clamp(e2 * 2).toFixed(3); t2.style.height = px(clamp(e2) * (codeSize * 1.5));
        }
      }

      // ---- draw ----
      {
        const v = vis(t, S.draw + 0.05, S.route - 0.3); show(drawL, v);
        if (v.o > 0.004) {
          const k = (t - P.draw.t0) / P.draw.per; let tipX = 0, tipY = 0;
          for (let i = 0; i < strokes.length; i++) {
            const s = strokes[i], f = clamp(k - i);
            const x2 = lerp(s[0], s[2], f), y2 = lerp(s[1], s[3], f);
            lineNodes[i].setAttribute('x2', x2.toFixed(2)); lineNodes[i].setAttribute('y2', y2.toFixed(2)); lineNodes[i].style.opacity = f > 0 ? 1 : 0;
            if (f > 0) { tipX = x2; tipY = y2; }
          }
          pen.setAttribute('cx', tipX); pen.setAttribute('cy', tipY); pen.style.opacity = k > 0 && k < strokes.length ? 1 : 0;
          const sq = clamp(k / 4, 0, 18), phase = k > 0 && k < 72 ? Math.floor(((k % 4) / 4) * 3) + 1 : -1;
          drawRows.forEach((r, i) => { r.style.background = i === phase ? 'rgba(255,198,41,0.2)' : 'transparent'; });
          void sq;
        }
      }

      // ---- route ----
      {
        const v = vis(t, S.route + 0.05, P.next('route') - 0.3); show(routeL, v);
        if (v.o > 0.004) {
          const u = clamp(P.route.u.at(t)), p = rp(u);
          rdone.setAttribute('stroke-dasharray', `${u.toFixed(4)} 1`);
          rbus.style.transform = `translate(${px(p[0] - 36)},${px(p[1] - 78 - Math.abs(Math.sin(t * Math.PI * 4)) * 3)})`;
          const idx = clamp(Math.floor((t - P.route.t0) / P.route.per), 0, 13);
          dots.forEach((c, i) => { const e = stepR(t - (P.route.t0 + i * P.route.per), SP.snap); c.setAttribute('r', (11 + e * 5 + (i === idx ? 3 : 0)).toFixed(2)); c.setAttribute('fill', e > 0.5 ? C.sun : '#ffffff'); });
          names.forEach((n, i) => { const t0 = P.route.t0 + i * P.route.per, vv = vis(t, i ? t0 - 0.04 : S.route + 0.2, i < 13 ? t0 + P.route.per - 0.1 : null, 0.07); show(n[0], vv); show(n[1], vv); });
          // odometer: one strip per digit
          const val = clamp((t - P.route.t0) / P.route.per + 1, 1, 14), settled = Math.floor(val), frac = val - settled;
          const roll = settled + (frac > 0.72 && settled < 14 ? stepR((frac - 0.72) * P.route.per, { w: 40, z: 1 }) : 0);
          odoSet(roll);
          clouds.forEach((c, i) => { c.style.transform = `translateX(${px(((t * (i ? 26 : 16)) % 300) - 60)})`; });
        }
      }

      // ---- games ----
      if (P.has('games')) {
        gamesL.forEach((g, i) => show(g, vis(t, P.gameAt[i] - 0.02, (i < 4 ? P.gameAt[i + 1] : P.listAt) - 0.16, 0.08)));
        const v = vis(t, P.listAt + 0.02, S.free - 0.3); show(listL, v);
        listRows.forEach((r, i) => { const e = stepR(t - P.listAt - 0.05 - i * 0.07, SP.ui); r.style.opacity = clamp(e * 2).toFixed(3); r.style.transform = `translateX(${px((1 - e) * 60)})`; });
      }
      // ---- free ----
      if (P.has('free')) {
        show(freeL, vis(t, S.free + 0.1, S.end - 0.3));
        const n = clamp(Math.floor((t - P.url.t0) / P.url.per) + 1, 0, URL.length);
        urlTxt.textContent = URL.slice(0, n); urlCaret.style.opacity = n < URL.length || Math.floor(t * 2) % 2 === 0 ? 1 : 0;
      }
      // ---- end ----
      {
        const v = vis(t, P.end.logo - 0.05, null), e = stepR(t - P.end.logo, { w: 17, z: 0.62 });
        endL.style.opacity = v.o.toFixed(3); endL.style.visibility = v.o < 0.004 ? 'hidden' : 'visible';
        endImg.style.transform = `scale(${lerp(0.5, 1, e).toFixed(4)}) rotate(${((1 - e) * -8).toFixed(2)}deg)`;
        show(word, vis(t, P.end.word, null), ` scale(${lerp(1.08, 1, stepR(t - P.end.word, SP.ui)).toFixed(4)})`);
        show(tag, vis(t, P.end.tag, null)); show(urlEnd, vis(t, P.end.url, null));
      }

      // ---- cursor ----
      {
        const x = T.cx.at(t), y = T.cy.at(t), vx = (T.cx.at(t + 0.008) - T.cx.at(t - 0.008)) / 0.016;
        const on = stepR(t - P.cursorIn, SP.ui) * (1 - clamp((t - P.cursorOut) / 0.2));
        let press = 0, ring = -1; P.clicks.forEach((c) => { press = Math.max(press, Math.exp(-Math.pow((t - c) / 0.05, 2))); if (t >= c && t < c + 0.4) ring = (t - c) / 0.4; });
        cur.style.opacity = clamp(on).toFixed(3); cur.style.visibility = on < 0.004 ? 'hidden' : 'visible';
        cur.style.transform = `translate(${px(x)},${px(y)}) scale(${(lerp(0.6, 1, clamp(on)) * (1 - 0.16 * press)).toFixed(4)})`;
        curArrow.style.transform = `rotate(${clamp(-vx * 0.0045, -14, 14).toFixed(2)}deg)`;
        curPill.style.transform = `translate(${px(clamp(-vx * 0.012, -18, 18))},0)`;
        curRing.style.opacity = ring < 0 ? 0 : (1 - ring).toFixed(3); curRing.style.transform = `translate(-50%,-50%) scale(${ring < 0 ? 0 : (0.3 + ring * 1.5).toFixed(3)})`;
      }
    }

    // odometer for 1..14
    odo.innerHTML = [0, 1].map(() => `<span class="slot"><span class="strip">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => `<b>${n}</b>`).join('')}</span></span>`).join('');
    const strips = Array.from(odo.querySelectorAll('.strip'));
    function odoSet(v) {
      const ones = v % 10, tens = Math.floor(v / 10) + Math.max(0, (v % 10) - 9);
      strips[0].style.transform = `translateY(${(-tens * 1).toFixed(4)}em)`;
      strips[1].style.transform = `translateY(${(-ones * 1).toFixed(4)}em)`;
    }

    return { P, seek, measure };
  }

  const api = { plan, mount, stepR, Track };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Film = api;
})(typeof window !== 'undefined' ? window : globalThis);
