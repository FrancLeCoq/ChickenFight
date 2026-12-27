/* Coqs : Francis et ses évolutions, le Coq Noir, Sa Majesté. */
(() => {
  'use strict';
  const R = window.CFRig, { TAU, INK, lerp, lit, dim, lin, ball, pen, ell, poly, smooth, line, feather, limb } = R;

  // evo : coq → valet → capitaine → royal → légende
  const LOOKS = {
    francis: { body: '#b5561f', neck: '#c96a26', wing: '#8f3f1a', tip: '#4a1d12', tail: ['#0f8f7c', '#0b6d66', '#14a58a'], leg: '#f2a51d', comb: '#df1f2d', beak: '#f7b52b', glasses: true },
    valet: { base: 'francis', costume: 'valet' },
    capitaine: { base: 'francis', costume: 'capitaine', body: '#a94d1c' },
    royal: { base: 'francis', costume: 'royal', body: '#c0601f', neck: '#d98a2c', tail: ['#0f8f7c', '#d9a520', '#14a58a'] },
    phenix: { body: '#e2521b', neck: '#ff9a1f', wing: '#d9361a', tip: '#ffd34d', tail: ['#ff7a18', '#ffc02e', '#ff3d1f'], leg: '#ffcf4a', comb: '#ff2d2d', beak: '#ffd45a', glasses: true, costume: 'phenix' },
    noir: { body: '#2f3047', neck: '#474a6e', wing: '#23243a', tip: '#0d0d18', tail: ['#1f2140', '#3b2a63', '#14593f'], leg: '#8d8a99', comb: '#b3122a', beak: '#c9c3b4', costume: 'bandit', evil: true },
    majeste: { body: '#efe3cf', neck: '#fff6e2', wing: '#d9c7a8', tip: '#a5834a', tail: ['#fff1cf', '#e3b341', '#f7dfa2'], leg: '#e8a22a', comb: '#d3142c', beak: '#f2b233', costume: 'majeste', evil: true }
  };
  for (const k in LOOKS) if (LOOKS[k].base) LOOKS[k] = Object.assign({}, LOOKS[LOOKS[k].base], LOOKS[k]);

  const SPEC = { bird: true, leg: 60, arm: 54, torso: 44, neck: 27, neckLean: .1, shoulder: 9, hipW: 11, thigh: .5, height: 150 };

  function tail(c, j, L, st, p) {
    const x = j.hip.x - 15, y = j.hip.y - 12, sw = st.sway;
    const base = -2.45 + p.t * .35 + p.tl * .5;
    for (let i = 7; i >= 0; i--) {
      const k = i / 7, a = base + (k - .5) * 1.75 - sw * (.25 + k * .5) + Math.sin(st.time * 2.4 + i * .8) * .035;
      const len = 62 - Math.abs(k - .45) * 30;
      c.save(); c.translate(x, y); c.rotate(a);
      c.beginPath(); c.moveTo(0, 0);
      c.bezierCurveTo(len * .4, -11, len * .95, -12, len * 1.05, 14 + 9 * k);
      c.bezierCurveTo(len * .85, 5, len * .45, 5, 0, 5); c.closePath();
      const col = L.tail[i % L.tail.length];
      pen(c, lin(c, 0, 0, len, 0, dim(col, .35), lit(col, .25), col), 2);
      c.beginPath(); c.moveTo(6, 0); c.quadraticCurveTo(len * .7, -5, len * .98, 9); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1.3; c.stroke();
      c.restore();
    }
  }

  function leg(c, hip, k, f, L, far, foot) {
    const col = far ? dim(L.leg, .32) : L.leg, fl = far ? dim(L.body, .34) : L.body;
    // tarse écailleux
    c.strokeStyle = INK; c.lineWidth = 11; c.lineCap = c.lineJoin = 'round';
    c.beginPath(); c.moveTo(k.x, k.y); c.lineTo(f.x, f.y - 3); c.stroke();
    c.strokeStyle = lin(c, k.x, k.y, f.x, f.y, dim(col, .15), lit(col, .1)); c.lineWidth = 6.6; c.stroke();
    const a = Math.atan2(f.y - k.y, f.x - k.x);
    for (let i = 1; i < 5; i++) {
      const t = i / 5, x = lerp(k.x, f.x, t), y = lerp(k.y, f.y - 3, t);
      line(c, [x - Math.sin(a) * 2.8, y + Math.cos(a) * 2.8, x + Math.sin(a) * 2.8, y - Math.cos(a) * 2.8], 'rgba(90,40,0,.42)', 1);
    }
    // pied : trois doigts griffus et un ergot
    c.save(); c.translate(f.x, f.y - 3); c.rotate(foot);
    const toe = (tx, ty, bx) => {
      c.strokeStyle = INK; c.lineWidth = 8.6; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(bx, -3.4, tx, ty); c.stroke();
      c.strokeStyle = col; c.lineWidth = 5; c.stroke();
      poly(c, [tx - 1.5, ty - 2.6, tx + 6.5, ty + 2.4, tx - 2, ty + 2]); pen(c, '#3a2430', 1);
    };
    toe(-12, 2, -6); toe(20, 2, 10); toe(13, 3.4, 7);
    poly(c, [-3, -9, -12, -13, -2, -14]); pen(c, lit(col, .45), 1.4);
    c.restore();
    // cuisse emplumée
    const mx = lerp(hip.x, k.x, .52), my = lerp(hip.y, k.y, .52), ta = Math.atan2(k.y - hip.y, k.x - hip.x);
    c.save(); c.translate(mx, my); c.rotate(ta - Math.PI / 2);
    c.beginPath(); c.moveTo(-15, -13); c.quadraticCurveTo(-19, 6, -7, 15);
    c.lineTo(-4.5, 21); c.lineTo(-1.5, 15.5); c.lineTo(1.5, 22); c.lineTo(4, 15); c.lineTo(8, 19); c.lineTo(8, 12);
    c.quadraticCurveTo(19, 4, 15, -13); c.quadraticCurveTo(0, -24, -15, -13); c.closePath();
    pen(c, lin(c, 0, -15, 0, 20, fl, dim(fl, .45)), 2.3);
    c.restore();
  }

  /** Aile : bras + éventail de rémiges qui s'ouvre avec `w`. */
  function wing(c, s, e, h, L, w, far, sleeve) {
    const col = far ? dim(L.wing, .32) : L.wing, tip = far ? dim(L.tip, .2) : L.tip;
    const fa = Math.atan2(h.y - e.y, h.x - e.x), ua = Math.atan2(e.y - s.y, e.x - s.x);
    const n = 7;
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1), bx = lerp(e.x, h.x, .1 + k * .9), by = lerp(e.y, h.y, .1 + k * .9);
      const fold = fa + Math.PI * .72 - k * .5, open = fa + 1.75 - k * 1.95;
      feather(c, bx, by, lerp(fold, open, w), (24 + k * 9) * (1 + w * .32), 5.6, col, tip);
    }
    for (let i = 0; i < 4; i++) {
      const k = i / 3, bx = lerp(s.x, e.x, .3 + k * .7), by = lerp(s.y, e.y, .3 + k * .7);
      feather(c, bx, by, lerp(ua + 1.15, ua + 1.7 - w * .4, w), 19 + w * 5, 6, col, dim(col, .3));
    }
    const m = sleeve || lit(col, .1);
    limb(c, s, e, h, [10.5, 8.5, 6], far ? dim(m, .3) : m, far ? dim(m, .3) : lit(col, .12));
    // petites couvertures
    if (!sleeve) for (let i = 0; i < 4; i++) {
      const x = lerp(s.x, e.x, i / 3.4), y = lerp(s.y, e.y, i / 3.4);
      c.beginPath(); c.arc(x, y, 5, ua + .5, ua + 2.4); c.strokeStyle = 'rgba(27,16,34,.4)'; c.lineWidth = 1.2; c.stroke();
    }
  }

  function bodyShape(c, j, L) {
    c.save(); c.translate(j.hip.x, j.hip.y); c.rotate(Math.atan2(j.chest.x - j.hip.x, j.hip.y - j.chest.y));
    c.beginPath(); c.moveTo(-23, -6);
    c.bezierCurveTo(-34, -26, -24, -50, -8, -56); c.bezierCurveTo(8, -62, 28, -56, 36, -37);
    c.bezierCurveTo(43, -16, 32, 8, 11, 15); c.bezierCurveTo(-5, 19, -19, 10, -23, -6); c.closePath();
  }
  function plumage(c, L) {
    c.save(); c.clip();
    c.strokeStyle = 'rgba(27,16,34,.24)'; c.lineWidth = 1.2;
    for (let r = 0; r < 7; r++) for (let i = 0; i < 8; i++) {
      c.beginPath(); c.arc(-28 + i * 9.5 + (r % 2) * 4.7, -46 + r * 10, 5.2, .35, 2.8); c.stroke();
    }
    c.fillStyle = 'rgba(255,236,190,.16)'; c.beginPath(); c.ellipse(15, -34, 10, 16, .3, 0, TAU); c.fill();
    c.restore();
  }

  // ── Costumes ───────────────────────────────────────────────────
  function costumeBody(c, L, st) {
    const k = L.costume;
    if (k === 'valet') {
      c.save(); c.clip();
      for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#1f3f94' : '#b8202f'; c.fillRect(-40 + i * 8, -44, 8, 70); }
      c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-30, -40, 14, 60);
      c.fillStyle = lin(c, 0, -44, 0, 6, '#2a4fb0', '#142c66'); poly(c, [4, -50, 44, -50, 42, 6, 18, 12, 6, 2]); c.fill();
      c.strokeStyle = '#e8b93c'; c.lineWidth = 2.4; c.stroke();
      c.fillStyle = '#e8b93c'; c.fillRect(-40, -3, 90, 5);
      c.restore();
      c.save(); c.translate(22, -22); c.scale(st.face, 1); c.font = 'bold 19px Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 3; c.strokeStyle = INK; c.strokeText('J', 0, 0); c.fillStyle = '#ffd54a'; c.fillText('J', 0, 0); c.restore();
    } else if (k === 'capitaine') {
      c.save(); c.clip();
      c.fillStyle = lin(c, -24, -50, 30, 10, '#2b4aa0', '#101f4f'); c.fillRect(-40, -48, 90, 80);
      poly(c, [8, -54, 32, -54, 44, -10, 22, 8]); c.fillStyle = '#f4ead6'; c.fill();
      line(c, [-18, -50, 40, -2], '#f7f1e3', 6); line(c, [-18, -50, 40, -2], '#d8202f', 2);
      c.fillStyle = '#d8202f'; c.fillRect(-40, -4, 90, 8); c.fillStyle = '#ffd54a'; c.fillRect(-40, 3, 90, 2.4);
      c.restore();
      for (let i = 0; i < 4; i++) { ell(c, 13 + i * 4, -38 + i * 10, 2.3, 2.3); pen(c, '#ffd54a', 1.1); }
    } else if (k === 'royal' || k === 'majeste') {
      const a = k === 'royal' ? ['#24429c', '#101f52'] : ['#7a1ea1', '#3a0b57'];
      c.save(); c.clip();
      c.fillStyle = lin(c, -24, -50, 30, 10, a[0], a[1]); c.fillRect(-40, -44, 90, 76);
      c.fillStyle = '#c21f33'; poly(c, [14, -48, 32, -48, 34, 14, 12, 14]); c.fill();
      c.strokeStyle = '#ffd54a'; c.lineWidth = 2.2; c.stroke();
      c.fillStyle = '#ffd54a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-22 + (i % 3) * 12, -30 + ((i / 3) | 0) * 12, 1.8, 0, TAU); c.fill(); }
      c.fillRect(-40, -6, 90, 6); c.restore();
      ell(c, 23, -3, 6, 5); pen(c, ball(c, 23, -3, 5.5, '#35b6ff'), 1.5);
    } else if (k === 'phenix') {
      c.save(); c.clip(); c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(8, -26, 2, 8, -26, 40); g.addColorStop(0, 'rgba(255,214,90,.85)'); g.addColorStop(1, 'rgba(255,90,0,0)');
      c.fillStyle = g; c.fillRect(-40, -70, 90, 100); c.restore();
    } else if (k === 'bandit') {
      c.save(); c.clip(); c.fillStyle = '#7d1230'; c.fillRect(-40, -5, 90, 8); c.fillStyle = '#c9c3b4'; c.fillRect(10, -6, 9, 9);
      line(c, [-24, -48, 34, -8], '#5b3b22', 6); c.restore();
    }
  }
  /** Traîne et cape, derrière le corps. */
  function cape(c, j, L, st) {
    const k = L.costume; if (k !== 'royal' && k !== 'majeste' && k !== 'capitaine') return;
    const x = j.chest.x - 6, y = j.chest.y + 2, s = st.sway, t = st.time, big = k === 'capitaine' ? .62 : 1;
    const w = n => Math.sin(t * 3 + n) * 3;
    const ex = x - 44 * big - s * 42, ey = Math.min(-4, y + 88 * big - Math.abs(s) * 20);
    const col = k === 'royal' ? '#b01f33' : k === 'majeste' ? '#7a1ea1' : '#1d3480';
    c.beginPath(); c.moveTo(x + 8, y - 6);
    c.bezierCurveTo(x - 22, y + 8, x - 34 - s * 24, y + 40, ex, ey + w(0));
    c.quadraticCurveTo(ex + 14, ey + 7 + w(1), ex + 26, ey + 2 + w(2)); c.quadraticCurveTo(ex + 38, ey + 8 + w(3), ex + 50, ey + w(4));
    c.bezierCurveTo(x + 2, y + 50, x + 12, y + 20, x + 14, y); c.closePath();
    pen(c, lin(c, x, y, ex, ey, lit(col, .12), dim(col, .5)), 2.6);
    if (big === 1) {   // hermine
      c.save(); c.clip(); line(c, [ex, ey + w(0), ex + 14, ey + 6 + w(1), ex + 26, ey + w(2), ex + 38, ey + 6 + w(3), ex + 52, ey + w(4)], '#f7f0e2', 13);
      c.fillStyle = INK; for (let i = 0; i < 6; i++) { ell(c, ex + 4 + i * 9, ey - 1 + (i % 2) * 3, 1.3, 2.6); c.fill(); } c.restore();
    }
  }
  function collar(c, x, y, a, L, st) {
    const k = L.costume; c.save(); c.translate(x, y); c.rotate(a);
    if (k === 'valet') {
      for (let i = 0; i < 6; i++) { poly(c, [-20 + i * 7, -4, -13 + i * 7, -4, -15 + i * 7, 11]); pen(c, '#f6e7c1', 1.7); }
      ell(c, 1, -4, 21, 6); pen(c, '#f6e7c1', 2);
      c.fillStyle = INK; for (let i = -2; i < 3; i++) { ell(c, i * 7 + 2, -3.4, 1.8, 1.8); c.fill(); }
    } else if (k === 'royal' || k === 'majeste') {
      smooth(c, [-25, -6, -12, -11, 14, -11, 27, -4, 22, 9, 4, 13, -16, 10]); pen(c, lin(c, 0, -10, 0, 12, '#fffaf0', '#d9cdb8'), 2.3);
      c.fillStyle = INK; for (const q of [[-15, 1], [-5, 6], [6, 6], [16, 1], [-8, -4], [10, -4]]) { ell(c, q[0], q[1], 1.4, 2.8); c.fill(); }
      ell(c, 14, 8, 4.6, 4.6); pen(c, ball(c, 14, 8, 4.6, '#ffcf3f'), 1.6);
    } else if (k === 'capitaine') {
      smooth(c, [-18, -5, 14, -7, 20, 4, 0, 9, -16, 6]); pen(c, '#f7f1e3', 2);
    } else if (k === 'bandit') {
      smooth(c, [-19, -7, 15, -9, 23, 3, 9, 15, -2, 8, -17, 7]); pen(c, lin(c, 0, -8, 0, 14, '#c4203f', '#6b0f25'), 2.2);
    }
    c.restore();
  }
  function epaulette(c, s, L) {
    if (L.costume !== 'capitaine') return;
    c.save(); c.translate(s.x, s.y - 5);
    for (let i = 0; i < 6; i++) line(c, [-9 + i * 3.6, 0, -11 + i * 4.4, 10], INK, 3.4), line(c, [-9 + i * 3.6, 0, -11 + i * 4.4, 9.5], '#f1bd2f', 2);
    ell(c, 0, -1, 12, 5); pen(c, ball(c, 0, -1, 11, '#ffcf3f'), 1.8); c.restore();
  }

  // ── Tête (repère 20 px de rayon) ───────────────────────────────
  function flame(c, x, y, w, h, t, a, b) {
    const s = Math.sin(t) * w * .3;
    c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 1.1, y - h * .5, x + s, y - h); c.quadraticCurveTo(x + w * 1.1, y - h * .45, x + w, y); c.closePath();
    c.fillStyle = lin(c, 0, y, 0, y - h, a, b); c.fill();
  }
  function hat(c, L, st) {
    const k = L.costume;
    if (k === 'royal' || k === 'majeste') {
      if (k === 'royal') { smooth(c, [-19, -13, -17, -22, 0, -27, 17, -23, 20, -14, 0, -11]); pen(c, lin(c, 0, -26, 0, -10, '#3568c9', '#173a86'), 2.2); }
      c.save(); c.translate(-1, k === 'royal' ? -21 : -15); c.rotate(-.1);
      poly(c, [-17, 2, -21, -19, -11, -8, -7, -25, 0, -9, 8, -25, 11, -8, 21, -18, 17, 2]);
      pen(c, lin(c, -18, -20, 18, 4, '#fff0a6', '#c98a12', '#ffc933'), 2.2);
      c.fillStyle = '#a5670b'; c.fillRect(-16, -2, 32, 3);
      for (const q of [[-21, -19], [-7, -25], [8, -25], [21, -18]]) { ell(c, q[0], q[1], 3, 3); pen(c, '#ff4d5e', 1.4); }
      ell(c, 0, -3, 4, 3.6); pen(c, ball(c, 0, -3, 4, '#2fb4ff'), 1.3); c.restore(); return;
    }
    if (k === 'capitaine') {
      c.save(); c.translate(0, -15); c.rotate(-.08);
      c.beginPath(); c.moveTo(-30, 4); c.quadraticCurveTo(-24, -20, 0, -24); c.quadraticCurveTo(25, -20, 31, 3); c.quadraticCurveTo(0, -10, -30, 4); c.closePath();
      pen(c, lin(c, 0, -24, 0, 5, '#2d3c7a', '#0f1638'), 2.4);
      c.beginPath(); c.moveTo(-28, 1); c.quadraticCurveTo(-22, -18, 0, -21); c.quadraticCurveTo(22, -18, 29, 0); c.strokeStyle = '#ffcf3f'; c.lineWidth = 2.6; c.stroke();
      for (const q of [[7, '#1f56c4'], [5, '#f7f1e3'], [2.6, '#de2534']]) { ell(c, 9, -11, q[0], q[0]); q[0] === 7 ? pen(c, q[1], 1.6) : (c.fillStyle = q[1], c.fill()); }
      feather(c, -8, -21, -2.2 - st.sway * .4, 26, 6, '#f2efe6', '#de2534', 1.6); c.restore(); return;
    }
    if (k === 'phenix') {
      for (let i = 0; i < 6; i++) flame(c, -16 + i * 6.4, -12, 6, 22 + (i % 2) * 10 + Math.sin(st.time * 9 + i) * 4, st.time * 7 + i, '#ff3d12', '#ffe06a');
      return;
    }
    if (k === 'bandit') {
      c.beginPath(); c.moveTo(-20, -4); c.quadraticCurveTo(0, -17, 20, -8); c.lineTo(20, -1); c.quadraticCurveTo(0, -10, -20, 3); c.closePath(); pen(c, '#c4203f', 1.9);
      const s = st.sway; poly(c, [-19, -3, -38 - s * 12, -7 + s * 10, -34 - s * 10, 1, -19, 2]); pen(c, '#a3183a', 1.8); return;
    }
    // béret à cocarde
    c.save(); c.translate(-3, -15); c.rotate(-.2);
    smooth(c, [-25, 5, -27, -6, -10, -16, 13, -15, 25, -5, 23, 5, 0, 1]);
    pen(c, lin(c, -10, -16, 6, 8, '#4f86d8', '#183a80', '#2c5cb4'), 2.4);
    ell(c, -3, -15.5, 3, 2); pen(c, '#2c5cb4', 1.6);
    for (const q of [[6.4, '#1f56c4'], [4.4, '#f7f1e3'], [2.2, '#de2534']]) { ell(c, -17, 1, q[0], q[0]); q[0] === 6.4 ? pen(c, q[1], 1.7) : (c.fillStyle = q[1], c.fill()); }
    if (k === 'valet') feather(c, -9, -13, -2.45 - st.sway * .4, 30, 6, '#e23b3b', '#ffd54a', 1.6);
    c.restore();
  }
  function head(c, L, p, st) {
    const s = st.sway, m = p.m;
    // crête
    const cy = L.costume === 'phenix' ? 0 : 1;
    smooth(c, [-12, -15, -15 - s * 4, -27, -6, -24, -3 - s * 5, -33, 5, -25, 12 - s * 4, -30, 14, -20, 12, -13]);
    pen(c, lin(c, 0, -32, 0, -12, lit(L.comb, .2), dim(L.comb, .25)), 2.2);
    // barbillons
    for (const o of [6, 13]) { smooth(c, [o - 4, 8, o + 4, 8, o + 5 + s * 5, 22, o + s * 7, 27, o - 5 + s * 5, 20]); pen(c, lin(c, 0, 6, 0, 27, L.comb, dim(L.comb, .32)), 2); }
    // crâne
    ell(c, 0, 0, 18, 18.5); pen(c, ball(c, 0, 0, 19, L.neck), 2.4);
    ell(c, 5, 8, 8, 7); c.fillStyle = L.comb; c.fill();
    // bec
    const o = m * 13;
    c.beginPath(); c.moveTo(11, 5); c.quadraticCurveTo(24, 6 + o * .7, 27, 10 + o); c.quadraticCurveTo(18, 13 + o * .8, 10, 11); c.closePath(); pen(c, dim(L.beak, .28), 2);
    if (m > .25) { ell(c, 17, 7 + o * .42, 6, o * .22); c.fillStyle = '#d43b52'; c.fill(); }
    c.beginPath(); c.moveTo(10, -5); c.quadraticCurveTo(26, -8 - o * .25, 35, 5 - o * .12); c.quadraticCurveTo(37, 11, 32, 9.5); c.quadraticCurveTo(22, 5, 10, 8); c.closePath();
    pen(c, lin(c, 0, -7, 0, 10, lit(L.beak, .4), dim(L.beak, .18), L.beak), 2.2);
    ell(c, 18, -1.5, 1.6, 1); c.fillStyle = INK; c.fill();
    window.CFParts.eye(c, 5, -5, 6.2, { mood: st.mood, iris: L.evil ? '#ff3b2f' : L.costume === 'phenix' ? '#ffb300' : '#7a3e12', evil: L.evil, blink: st.blink, slant: .28 });
    if (L.glasses) {
      c.strokeStyle = INK; c.lineWidth = 3.4; c.lineJoin = 'round';
      c.beginPath(); c.roundRect(-4.5, -12.5, 18, 14.5, 3.5); c.stroke();
      c.beginPath(); c.moveTo(-4, -7); c.lineTo(-17, -5); c.stroke();
      c.beginPath(); c.moveTo(13.5, -7); c.lineTo(20, -8); c.stroke();
      c.beginPath(); c.roundRect(19, -12, 8.5, 12, 3); c.fillStyle = 'rgba(190,220,255,.5)'; c.fill(); c.stroke();
      line(c, [0, -10, -2, -3], 'rgba(255,255,255,.7)', 1.8);
    }
    if (L.evil && L.costume === 'bandit') line(c, [2, -15, 8, 4], '#8a2436', 1.8);
    hat(c, L, st);
    if (L.glasses && L.costume !== 'phenix') { smooth(c, [2, -12, 5, -17, 13, -18, 22 - s * 3, -20, 23 - s * 2, -13, 13, -11.5]); pen(c, lin(c, 0, -20, 0, -10, lit(L.comb, .22), dim(L.comb, .2)), 2); }
  }

  function hackle(c, j, L) {
    const a = Math.atan2(j.chest.y - j.head.y, j.chest.x - j.head.x), px = -Math.sin(a), py = Math.cos(a);
    const at = (k, o) => [lerp(j.head.x, j.chest.x, k) + px * o, lerp(j.head.y, j.chest.y, k) + py * o];
    const q = []; q.push(...at(-.1, 14)); q.push(...at(.4, 17));
    const n = 8;
    for (let i = 0; i <= n; i++) { const o = 25 - 50 * i / n; q.push(...at(1.1 + (i % 2 ? 0 : .42) + (1 - Math.abs(o) / 25) * .22, o)); }
    q.push(...at(.4, -17)); q.push(...at(-.1, -14));
    poly(c, q); pen(c, lin(c, j.head.x, j.head.y, j.chest.x, j.chest.y + 12, lit(L.neck, .22), dim(L.neck, .3)), 2.4);
    for (let i = -2; i < 3; i++) { const u = at(.3, i * 5), v = at(1.15, i * 7.5); line(c, [...u, ...v], 'rgba(27,16,34,.22)', 1.4); }
  }
  /** Pièce de 1 franc portée en médaille. */
  function medal(c, j, st) {
    const x = j.chest.x + 15 + st.sway * 6, y = j.chest.y + 20;
    line(c, [j.chest.x - 2, j.chest.y + 4, x, y - 6], '#de2534', 3); line(c, [j.chest.x + 16, j.chest.y, x, y - 6], '#1f56c4', 3);
    c.save(); c.translate(x, y); c.rotate(st.sway * .5); ell(c, 0, 0, 8.4, 8.4); pen(c, ball(c, 0, 0, 8.4, '#ffc62e'), 1.8);
    c.beginPath(); c.arc(0, 0, 6.1, 0, TAU); c.strokeStyle = '#a86f0c'; c.lineWidth = 1; c.stroke();
    c.scale(st.face, 1); c.font = 'bold 7.4px Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#7a4a05'; c.fillText('1F', 0, .5); c.restore();
  }
  function held(c, j, L, p) {
    if (L.costume === 'majeste' || L.costume === 'royal') {      // sceptre
      const a = Math.atan2(j.hf.y - j.ef.y, j.hf.x - j.ef.x) - .75 + p.wp;
      if (L.costume === 'royal' && !p.wp) return;
      c.save(); c.translate(j.hf.x, j.hf.y); c.rotate(a);
      line(c, [-20, 0, 40, 0], INK, 7); line(c, [-20, 0, 40, 0], '#f0b429', 3.6);
      ell(c, 45, 0, 7.5, 7.5); pen(c, ball(c, 45, 0, 7.5, '#ff3a5c'), 1.9);
      poly(c, [50, -5, 60, 0, 50, 5]); pen(c, '#ffd54a', 1.6); c.restore();
    } else if (L.costume === 'capitaine' && p.wp) {              // sabre
      c.save(); c.translate(j.hf.x, j.hf.y); c.rotate(Math.atan2(j.hf.y - j.ef.y, j.hf.x - j.ef.x) - .5 + p.wp);
      c.beginPath(); c.moveTo(0, -2.5); c.quadraticCurveTo(34, -8, 62, 6); c.quadraticCurveTo(32, 2, 0, 3); c.closePath(); pen(c, lin(c, 0, -5, 0, 5, '#fff', '#9db1cc'), 1.8);
      ell(c, 0, 0, 3.5, 7.5); pen(c, '#ffcf3f', 1.7); c.restore();
    }
  }

  function draw(c, look, p, st) {
    const L = LOOKS[look], j = R.solve(SPEC, p);
    if (L.costume === 'phenix') st.aura = '#ff8a1f';
    cape(c, j, L, st);
    tail(c, j, L, st, p);
    const sl = { valet: '#b8202f', capitaine: '#24408f', royal: '#24429c', majeste: '#7a1ea1' }[L.costume];
    wing(c, j.sb, j.eb, j.hb, L, p.w, true, sl);
    leg(c, j.lb, j.kb, j.fb, L, true, p.gt);
    leg(c, j.lf, j.kf, j.ff, L, false, p.ft);
    bodyShape(c, j, L); pen(c, lin(c, 20, -52, -18, 12, lit(L.body, .24), dim(L.body, .45), L.body), 2.7);
    plumage(c, L); bodyShapePath(c); costumeBody(c, L, st); c.restore();
    hackle(c, j, L);
    collar(c, j.chest.x, j.chest.y + 4, p.t * .7, L, st);
    if (!L.costume || L.costume === 'phenix') medal(c, j, st);
    c.save(); c.translate(j.head.x, j.head.y); c.rotate(j.ha); head(c, L, p, st); c.restore();
    held(c, j, L, p);
    wing(c, j.sf, j.ef, j.hf, L, p.w, false, sl);
    epaulette(c, j.sf, L);
    return j;
  }
  function bodyShapePath(c) {
    c.beginPath(); c.moveTo(-23, -6);
    c.bezierCurveTo(-34, -26, -24, -50, -8, -56); c.bezierCurveTo(8, -62, 28, -56, 36, -37);
    c.bezierCurveTo(43, -16, 32, 8, 11, 15); c.bezierCurveTo(-5, 19, -19, 10, -23, -6); c.closePath();
  }
  window.CFBird = { draw, SPEC, LOOKS, flame };
})();
