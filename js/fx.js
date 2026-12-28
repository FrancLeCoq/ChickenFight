/* Effets : impacts de bande dessinée, plumes, poussière, feu, foudre, projectiles. */
(() => {
  'use strict';
  const { TAU, INK, lerp, clamp, lit, dim, lin, ball, pen, ell, poly, smooth, line, feather } = window.CFRig;
  const rnd = (a, b) => a + Math.random() * (b - a), MAX = 150;
  let L = [];

  const glows = new Map();
  /** Halo pré-rendu : bien moins cher qu'un dégradé recréé à chaque image. */
  function halo(col) { let g = glows.get(col); if (!g) { g = document.createElement('canvas'); g.width = g.height = 64; const c = g.getContext('2d'), r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.22, col); r.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); glows.set(col, g); } return g; }
  function bloom(c, x, y, r, col, a = 1) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = clamp(a, 0, 1); c.drawImage(halo(col), x - r, y - r, r * 2, r * 2); c.restore(); }

  const add = o => { o.t = 0; L.push(o); if (L.length > MAX) L.splice(0, L.length - MAX); return o; };
  const PAL = { plume: ['#c96a26', '#8f3f1a', '#14a58a', '#ffb46a'], plumeN: ['#474a6e', '#23243a', '#3b2a63'], plumeO: ['#fff6e2', '#e3b341', '#d9c7a8'], braise: ['#ff7a18', '#ffd34d', '#ff3d1f'], poil: ['#c9b8a4', '#8a7768', '#efe4d6'], terre: ['#b98a5a', '#7a5236', '#d9b27a'], ecaille: ['#4f9a4a', '#2b5f38', '#e8e3a0'], sauce: ['#d8202f', '#ffcf3f', '#fff'] };

  function burst(kind, x, y, n, dir = 0, pw = 1) {
    const p = PAL[kind] || PAL.poil, pl = kind.startsWith('plume') || kind === 'braise';
    for (let i = 0; i < n; i++) add({ k: pl ? 'plume' : 'bit', x: x + rnd(-8, 8), y: y + rnd(-14, 14), vx: rnd(-3, 3) * pw + dir * rnd(1, 5), vy: rnd(-6, -1) * pw, r: rnd(0, TAU), vr: rnd(-.25, .25), s: pl ? rnd(9, 17) : rnd(2, 4.6), col: p[(Math.random() * p.length) | 0], life: rnd(34, 74), g: pl ? .1 : .32, dr: pl ? .95 : .985 });
  }
  function blood(x, y, n, dir) { for (let i = 0; i < n; i++) add({ k: 'drop', x, y, vx: rnd(-2, 2) + dir * rnd(1, 6), vy: rnd(-6, 0), s: rnd(1.6, 3.8), col: Math.random() > .5 ? '#d3142c' : '#8f0d22', life: rnd(24, 48), g: .4, dr: .99 }); }
  function impact(x, y, pw, col, dir) {
    add({ k: 'star', x, y, s: 18 + pw * 15, r: rnd(0, TAU), col, life: 9 + pw * 3 }); add({ k: 'ring', x, y, s: 12, e: 40 + pw * 40, col: '#fff', w: 4 + pw * 3, life: 14 + pw * 5 });
    const n = 7 + pw * 6; for (let i = 0; i < n; i++) { const a = (dir > 0 ? 0 : Math.PI) + rnd(-1.25, 1.25), v = rnd(5, 13) * (.7 + pw * .3); add({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, col: i % 3 ? col : '#fff', life: rnd(9, 20), g: .25, dr: .92, s: rnd(1.6, 3.4) }); }
  }
  const guard = (x, y) => { add({ k: 'ring', x, y, s: 10, e: 48, col: '#8fd0ff', w: 6, life: 13 }); add({ k: 'hex', x, y, s: 30, life: 13 }); };
  function dust(x, y, n, col, dir = 0) { for (let i = 0; i < n; i++) add({ k: 'puff', x: x + rnd(-12, 12), y: y - rnd(0, 5), vx: rnd(-1.6, 1.6) + dir * 1.6, vy: rnd(-1.1, -.1), s: rnd(5, 11), col, life: rnd(18, 34), g: 0, dr: .94 }); }
  function boom(x, y, s, col = '#ff8a1e') {
    add({ k: 'flash', x, y, s: s * 1.5, col, life: 12 }); add({ k: 'ring', x, y, s: 10, e: s * 1.6, col: '#fff', w: 11, life: 18 }); add({ k: 'star', x, y, s: s * .9, r: rnd(0, 6), col, life: 13 });
    for (let i = 0; i < 9; i++) { const a = rnd(0, TAU), v = rnd(1, 5); add({ k: 'fire', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.4, s: rnd(10, 22) * s / 60, col, life: rnd(16, 32), g: -.06, dr: .92 }); }
    for (let i = 0; i < 5; i++) add({ k: 'puff', x: x + rnd(-14, 14), y: y + rnd(-14, 14), vx: rnd(-1.4, 1.4), vy: rnd(-2, -.4), s: rnd(12, 22) * s / 60, col: '#57485c', life: rnd(26, 46), g: 0, dr: .95 });
  }
  const text = (x, y, txt, col, s = 20) => add({ k: 'txt', x, y, vx: rnd(-.5, .5), vy: -2.6, txt, col, s, life: 40, g: .07, dr: 1 });
  function bolt(x, y0, y1, col) { const p = [x + rnd(-40, 40), y0]; let px = p[0]; for (let i = 1; i < 9; i++) { px = lerp(p[0], x, i / 9) + rnd(-20, 20); p.push(px, lerp(y0, y1, i / 9)); } p.push(x, y1); add({ k: 'bolt', p, col, life: 17 }); add({ k: 'flash', x, y: y1, s: 90, col, life: 13 }); }
  const slash = (x, y, a, s, col, w = 1) => add({ k: 'slash', x, y, a, s, col, w, life: 12 });
  const shock = (x, y, s, col, w = 1) => add({ k: 'shock', x, y, s, col, w, life: 24 });
  function ember(x, y, col, n = 1) { for (let i = 0; i < n; i++) add({ k: 'fire', x: x + rnd(-14, 14), y: y + rnd(-12, 12), vx: rnd(-.6, .6), vy: rnd(-2.4, -.8), s: rnd(3, 8), col, life: rnd(12, 26), g: -.03, dr: .97 }); }
  function rocks(x, y, n) { for (let i = 0; i < n; i++) add({ k: 'rock', x: x + rnd(-24, 24), y, vx: rnd(-4, 4), vy: rnd(-11, -4), s: rnd(3, 8), r: rnd(0, 6), vr: rnd(-.3, .3), col: '#8a6a56', life: rnd(34, 56), g: .5, dr: 1 }); }

  function step(floor) {
    for (const o of L) { o.t++; if (o.vx !== undefined) { o.x += o.vx; o.y += o.vy; o.vy += o.g; o.vx *= o.dr; if (o.g < .2) o.vy *= o.dr; if (o.vr) o.r += o.vr; if (o.y > floor && o.g > 0 && o.k !== 'txt') { o.y = floor; o.vy *= -.25; o.vx *= .6; if (o.vr) o.vr *= .4; } if (o.k === 'plume') o.vx += Math.sin(o.t * .14 + o.s) * .12; } }
    L = L.filter(o => o.t < o.life);
  }
  function label(c, o, x, y, a) { const s = o.s * (o.t < 6 ? 1.7 - o.t * .115 : 1); c.globalAlpha = Math.min(1, a * 2.6); c.font = `${s}px Bangers,Impact,sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = s * .24; c.strokeStyle = INK; c.strokeText(o.txt, x, y); c.fillStyle = o.col; c.fillText(o.txt, x, y); }
  /** Seulement les textes, replacés par la caméra 3D. */
  function drawText(c, project) { for (const o of L) if (o.k === 'txt') { const [x, y] = project(o.x, o.y); c.save(); label(c, o, x, y, 1 - o.t / o.life); c.restore(); } }
  function draw(c) {
    for (const o of L) {
      const u = o.t / o.life, a = 1 - u; c.save();
      switch (o.k) {
        case 'plume': c.globalAlpha = Math.min(1, a * 2.4); c.translate(o.x, o.y); c.rotate(o.r); c.scale(1, .55 + Math.abs(Math.sin(o.t * .11)) * .5); feather(c, -o.s / 2, 0, 0, o.s, o.s * .3, o.col, null, 1.2); break;
        case 'bit': case 'drop': c.globalAlpha = Math.min(1, a * 2.4); c.fillStyle = o.col; c.beginPath(); c.ellipse(o.x, o.y, o.s, o.s * (o.k === 'drop' ? .72 : .5), o.r || Math.atan2(o.vy, o.vx), 0, TAU); c.fill(); break;
        case 'spark': c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.strokeStyle = o.col; c.lineWidth = o.s; c.lineCap = 'round'; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(o.x - o.vx * 2.4, o.y - o.vy * 2.4); c.stroke(); break;
        case 'star': { const s = o.s * (.55 + Math.min(1, u * 4) * .55), n = 9; c.translate(o.x, o.y); c.rotate(o.r); c.globalAlpha = Math.min(1, a * 1.7); for (const [k, f] of [[1, o.col], [.62, '#fff6c9'], [.34, '#fff']]) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const q = i / n * Math.PI, r = s * k * (i & 1 ? .42 : 1 + Math.sin(i * 7) * .22); c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.closePath(); if (k === 1) { c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); } c.fillStyle = f; c.fill(); } break; }
        case 'ring': c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * .9; c.strokeStyle = o.col; c.lineWidth = o.w * a + .4; c.beginPath(); c.arc(o.x, o.y, lerp(o.s, o.e, 1 - a * a), 0, TAU); c.stroke(); break;
        case 'hex': c.globalAlpha = a * .8; c.translate(o.x, o.y); c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(Math.cos(i * TAU / 6) * o.s * .55, Math.sin(i * TAU / 6) * o.s * 1.4); c.closePath(); c.fillStyle = 'rgba(120,200,255,.35)'; c.fill(); c.strokeStyle = '#dff3ff'; c.lineWidth = 2.4; c.stroke(); break;
        case 'puff': c.globalAlpha = a * .5; c.fillStyle = o.col; c.beginPath(); c.arc(o.x, o.y, o.s * (1 + u * 1.3), 0, TAU); c.fill(); break;
        case 'fire': bloom(c, o.x, o.y, o.s * (1.7 - u), o.col, a); break;
        case 'flash': bloom(c, o.x, o.y, o.s * (1 + u), o.col, a); break;
        case 'txt': label(c, o, o.x, o.y, a); break;
        case 'bolt': c.globalCompositeOperation = 'lighter'; c.globalAlpha = o.t % 4 < 3 ? a : a * .3; line(c, o.p, o.col, 15); line(c, o.p, '#fff', 5); break;
        case 'slash': { c.globalCompositeOperation = 'lighter'; c.translate(o.x, o.y); c.rotate(o.a); c.globalAlpha = a; const s = o.s * (.6 + Math.min(1, u * 3) * .5); for (const [w, f] of [[15 * o.w, o.col], [6 * o.w, '#fff']]) { c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -w * a - 3, s, 0); c.quadraticCurveTo(0, w * a * .4, -s, 0); c.fillStyle = f; c.fill(); } break; }
        case 'shock': { const s = o.s * (1 - a * a); c.globalAlpha = a; c.strokeStyle = o.col; c.lineWidth = 9 * a * o.w + 1; c.beginPath(); c.ellipse(o.x, o.y, s, s * .17, 0, 0, TAU); c.stroke(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#fff'; c.lineWidth = 3 * a; c.stroke(); break; }
        case 'rock': c.globalAlpha = Math.min(1, a * 2.4); c.translate(o.x, o.y); c.rotate(o.r); poly(c, [-o.s, -o.s * .4, -o.s * .2, -o.s, o.s, -o.s * .3, o.s * .7, o.s * .8, -o.s * .6, o.s * .7]); pen(c, o.col, 1.6); break;
      } c.restore();
    }
  }

  // ── Projectiles ────────────────────────────────────────────────
  // v vitesse · g gravité · dmg · r rayon · boom explose · pierce traverse · back revient
  const PROJ = {
    plume: { v: 9.5, dmg: 7, r: 11, spread: 1.7 }, carte: { v: 11, dmg: 8, r: 12, spread: 1.7, spin: .4 }, boulet: { v: 10.5, g: .1, vy: -1.4, dmg: 15, r: 15, boom: 62, big: 1 }, couronne: { v: 10.5, dmg: 12, r: 17, back: 1, pierce: 1, spin: .35 }, feu: { v: 9.2, dmg: 14, r: 20, boom: 58, big: 1 },
    oeuf: { v: 7.4, g: .24, vy: -4.6, dmg: 17, r: 13, boom: 66, spin: .22, big: 1 }, poils: { v: 7.6, g: .13, vy: -2.4, dmg: 8, r: 12, spin: .2 }, ouaf: { v: 9.4, dmg: 11, r: 27, big: 1 }, banane: { v: 9.6, dmg: 9, r: 15, back: 1, spin: .42 }, eau: { v: 13, dmg: 13, r: 21, big: 1 },
    couteau: { v: 12, dmg: 11, r: 13, spin: .36 }, orbe: { v: 7.2, dmg: 13, r: 18, home: .05, big: 1 }, onde: { v: 9.4, dmg: 11, r: 22, ground: 1, lvl: 'l', lift: 6, pierce: 1, life: 42 }, carotte: { v: 10.5, dmg: 9, r: 12, spread: 1.9 }, dentier: { v: 9, dmg: 10, r: 17, back: 1, pierce: 1 }, vague: { v: 9, dmg: 9, r: 26, ground: 1, pierce: 1, lift: 5, big: 1, life: 90 }, molosse: { v: 12.5, dmg: 9, r: 28, ground: 1, pierce: 1, big: 1 }, epee: { v: 13, dmg: 60, r: 18, pierce: 1, spin: .32, big: 1 }, balle: { v: 23, dmg: 62, r: 9, big: 1 }
  };
  function drawProj(c, p, time) {
    const d = p.vx < 0 ? -1 : 1, P = PROJ[p.k]; c.save(); c.translate(p.x, p.y); c.scale(d, 1);
    const trail = (col, w, n = 5) => { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 1; i <= n; i++) { c.globalAlpha = .34 * (1 - i / (n + 1)); c.fillStyle = col; c.beginPath(); c.ellipse(-i * Math.abs(p.vx) * .75, 0, w * 1.1, w * (1 - i / (n + 2)), 0, 0, TAU); c.fill(); } c.restore(); };
    if (p.tint) bloom(c, 0, 0, P.r * 2.4, p.tint, .6);
    if (P.spin) c.rotate(p.t * P.spin);
    switch (p.k) {
      case 'plume': trail('#ffb46a', 5, 4); feather(c, 15, 0, Math.PI + Math.sin(p.t * .5) * .06, 32, 6.5, p.col || '#c96a26', '#5a2412', 1.8); break;
      case 'carte': bloom(c, 0, 0, 24, '#ff5a6e', .5); c.beginPath(); c.roundRect(-9, -13, 18, 26, 3); pen(c, '#fffaf0', 2); c.fillStyle = p.n & 1 ? '#d8202f' : INK; c.font = 'bold 17px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('♣♥♠♦'[p.n % 4], 0, 1); break;
      case 'boulet': trail('#ffb03a', 11); ell(c, 0, 0, 13, 13); pen(c, ball(c, 0, 0, 13, '#3b3f52'), 2.4); break;
      case 'couronne': bloom(c, 0, 0, 36, '#ffd23f', .75); poly(c, [-15, 9, -18, -9, -8, 0, -5, -14, 1, -1, 8, -14, 9, 0, 18, -9, 15, 9]); pen(c, lin(c, 0, -14, 0, 9, '#fff0a6', '#d8921a'), 2.2); break;
      case 'feu': case 'orbe': { const q = p.k === 'feu' ? '#ff6a14' : '#ffd23f'; trail(q, 16, 6); bloom(c, 0, 0, 44 + Math.sin(p.t) * 5, q); bloom(c, 0, 0, 21, '#fff2b0'); break; }
      case 'oeuf': trail('#ffd54a', 8, 3); ell(c, 0, 0, 10.5, 13.5); pen(c, ball(c, 0, 0, 14, '#fff3dc'), 2.3); c.strokeStyle = '#de2534'; c.lineWidth = 3; c.beginPath(); c.moveTo(-9, 2); c.lineTo(9, 2); c.stroke(); break;
      case 'poils': smooth(c, [-11, -2, -6, -10, 5, -10, 11, -2, 7, 9, -5, 10]); pen(c, ball(c, 0, 0, 12, '#7a86a3'), 2.2); for (let i = 0; i < 5; i++) line(c, [0, 0, Math.cos(i * 1.3) * 15, Math.sin(i * 1.3) * 15], '#46536f', 1.8); break;
      case 'ouaf': c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { c.globalAlpha = .95 - i * .2; c.strokeStyle = i ? '#ffb03a' : '#fff'; c.lineWidth = 7 - i; c.beginPath(); c.arc(-26 - i * 9, 0, 34 + i * 3, -.85, .85); c.stroke(); } break;
      case 'banane': bloom(c, 0, 0, 25, '#ffe23a', .5); c.beginPath(); c.moveTo(-15, -6); c.quadraticCurveTo(0, 16, 16, -7); c.quadraticCurveTo(14, -10, 11, -8); c.quadraticCurveTo(0, 5, -11, -9); c.closePath(); pen(c, lin(c, 0, -8, 0, 9, '#ffee6a', '#e0a010'), 2.2); break;
      case 'eau': trail('#5ac8ff', 17, 7); bloom(c, 0, 0, 36, '#5ac8ff', .8); ell(c, 0, 0, 20, 14); c.fillStyle = lin(c, 0, -14, 0, 14, '#e9fbff', '#3f9fe0'); c.fill(); ell(c, 6, -4, 6, 3); c.fillStyle = '#fff'; c.fill(); break;
      case 'couteau': poly(c, [-5, -5, 19, -4, 22, 5, -5, 4]); pen(c, lin(c, 0, -5, 0, 5, '#fff', '#98a6bd'), 2); c.beginPath(); c.roundRect(-20, -3.4, 15, 7, 2); pen(c, '#5b3218', 1.9); break;
      case 'onde': c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const h = (42 - i * 8) * Math.min(1, p.t / 4) * Math.min(1, (P.life - p.t) / 10); c.globalAlpha = .75 - i * .15; c.fillStyle = i ? '#ffb45a' : '#fff'; poly(c, [-i * 13 - 9, 0, -i * 13 + 3, -h, -i * 13 + 12, 0]); c.fill(); } break;
      case 'carotte': c.rotate(Math.atan2(p.vy, Math.abs(p.vx))); trail('#ff9a3a', 5, 4); poly(c, [20, 0, -10, -7, -13, 0, -10, 7]); pen(c, lin(c, 0, -7, 0, 7, '#ffb45a', '#e0601a'), 2.1); for (const x of [-4, 3, 9]) line(c, [x, -4, x + 2, 1], 'rgba(120,40,0,.5)', 1.4); for (const a of [-.5, 0, .5]) feather(c, -11, 0, Math.PI + a, 15, 4, '#4fc35a', '#1f7a34', 1.4); break;
      case 'dentier': { const o = Math.abs(Math.sin(p.t * .5)) * 9; bloom(c, 0, 0, 30, '#fff', .35); for (const d of [-1, 1]) { c.save(); c.translate(0, d * (o * .5 + 1)); c.scale(1, d); smooth(c, [-15, 0, -15, 11, 0, 14, 17, 9, 17, 0]); pen(c, '#ff8f9c', 2.1); for (let i = 0; i < 5; i++) { poly(c, [-14 + i * 6.2, 1, -11 + i * 6.2, -6, -8 + i * 6.2, 1]); pen(c, '#fffdf0', 1.4); } c.restore(); } break; }
      case 'vague': { const h = 92 * Math.min(1, p.t / 8) * Math.min(1, (P.life - p.t) / 12); c.globalAlpha = .9; for (const [k, a, b] of [[1, '#1c6f8f', '#0c3f58'], [.76, '#3fb8c8', '#1c7f98']]) { c.beginPath(); c.moveTo(-78 * k, 2); c.quadraticCurveTo(-26 * k, -h * .5 * k, 0, -h * k); c.quadraticCurveTo(38 * k, -h * 1.12 * k, 44 * k, -h * .52 * k); c.quadraticCurveTo(22 * k, -h * .74 * k, 16 * k, -h * .34 * k); c.quadraticCurveTo(16 * k, 0, 46 * k, 2); c.closePath(); pen(c, lin(c, 0, -h, 0, 0, a, b), k === 1 ? 2.4 : 0); } c.fillStyle = '#f2fffd'; for (let i = 0; i < 9; i++) { ell(c, -6 + i * 6, -h * (1.02 + Math.sin(i * 1.4 + p.t * .5) * .07) + (i > 5 ? (i - 5) * h * .13 : 0), 6.5, 5.5); c.fill(); } break; }
      case 'molosse': { const st = { time, sway: .5, mood: 4, blink: 0, face: 1 }; c.globalAlpha = .82; bloom(c, 0, -34, 74, '#ffb03a', .55); c.scale(.72, .72); window.CFBeast.draw(c, 'chien', window.CFRig.P({ c: .5, t: 1.35, n: .3, nx: 1.5, h: -.1, m: Math.sin(p.t * .5) * .5 + .5, ax: .5 + Math.sin(p.t * .5) * .6, ay: .8, bx: .5 - Math.sin(p.t * .5) * .6, by: .8, fx: Math.sin(p.t * .5) * .8, fy: .12, gx: -Math.sin(p.t * .5) * .8, gy: .12 }), st); break; }
      case 'epee': bloom(c, 0, 0, 33, '#bcd8ff', .6); poly(c, [-8, -4, 22, -3, 31, 0, 22, 3, -8, 4]); pen(c, lin(c, 0, -4, 0, 4, '#fff', '#8fa3c2'), 2); poly(c, [-9, -10, -5, -10, -5, 10, -9, 10]); pen(c, '#ffcf3f', 1.7); c.beginPath(); c.roundRect(-21, -2.8, 12, 5.6, 2); pen(c, '#8a2436', 1.7); break;
      case 'balle': trail('#ffe08a', 4, 8); ell(c, 0, 0, 7, 3.4); pen(c, '#ffcf3f', 1.5); break;
    } c.restore();
  }
  window.CFFX = { add, burst, blood, impact, guard, dust, boom, text, bolt, slash, shock, ember, rocks, step, draw, bloom, halo, PROJ, drawProj, drawText, list: () => L, clear() { L = []; }, count: () => L.length };
})();
