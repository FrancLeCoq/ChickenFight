/* ══════════════════════════════════════════════════════════════
   La ville de nuit en 3D : ciel, façades, enseignes, bitume mouillé.
   Six morceaux de rue de 24 unités se raccordent à l'infini.
   ══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';
  const { THREE, TAU, Geo, MAT, MATCITY, U, BEND, PRE, noiseTex, seeded, pick, clamp, lerp } = window.C3, H2 = Math.PI / 2, CH = 24, NV = 6, ZF = -8;
  const NEON = ['#ff3d9a', '#22e0ff', '#ffb52e', '#7dff6a', '#b06bff', '#ff5a3a'], WARM = ['#ffd98a', '#ffc766', '#ffe9b8', '#ffb35c'];

  // ── Enseignes au néon : une seule planche dessinée au départ ───
  const SIGNS = [['BAR', 0], ['HÔTEL', 1], ['COCOTTE', 2], ['ŒUFS', 3], ['CINÉMA', 4], ['BOULANGERIE', 2], ['LE PERCHOIR', 0], ['CHEZ MAJESTÉ', 4], ['GRAINS & CO', 3], ['PLUME CLUB', 1], ['24H / 24', 5], ['MÉTRO', 5]];
  const ICONS = 4;
  function atlas() {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 1024; const c = cv.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, 1024, 1024); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = c.lineCap = 'round';
    const tube = (col, f) => { c.shadowColor = col; c.shadowBlur = 30; c.lineWidth = 9; c.strokeStyle = col; f(); f(); c.shadowBlur = 0; c.lineWidth = 3.4; c.strokeStyle = '#fff'; f(); };
    SIGNS.forEach(([t, k], i) => { const x = (i % 2) * 512 + 256, y = (i >> 1) * 128 + 64; let s = 92; do { c.font = `${s}px Bangers,Impact,sans-serif`; s -= 4; } while (c.measureText(t).width > 440); tube(NEON[k], () => c.strokeText(t, x, y + 4)); });
    const ico = [() => { c.beginPath(); c.arc(0, 8, 46, 0, TAU); c.moveTo(-14, -36); c.lineTo(-20, -62); c.lineTo(-4, -48); c.lineTo(6, -68); c.lineTo(14, -46); c.lineTo(30, -58); c.lineTo(26, -30); c.moveTo(45, 2); c.lineTo(74, 12); c.lineTo(42, 24); c.moveTo(22, -4); c.arc(17, -4, 5, 0, TAU); c.stroke(); }, () => { c.beginPath(); c.ellipse(0, 4, 40, 54, 0, 0, TAU); c.moveTo(-38, 14); c.lineTo(-20, 0); c.lineTo(-4, 16); c.lineTo(14, 0); c.lineTo(38, 16); c.stroke(); }, () => { c.beginPath(); c.moveTo(-44, -50); c.lineTo(44, -50); c.lineTo(0, 4); c.closePath(); c.moveTo(0, 4); c.lineTo(0, 54); c.moveTo(-28, 58); c.lineTo(28, 58); c.moveTo(10, -50); c.lineTo(28, -76); c.stroke(); }, () => { c.beginPath(); c.moveTo(-70, 0); c.lineTo(44, 0); c.moveTo(16, -34); c.lineTo(56, 0); c.lineTo(16, 34); c.stroke(); }];
    ico.forEach((f, i) => { c.save(); c.translate(i * 256 + 128, 896); tube(NEON[[0, 2, 1, 5][i]], f); c.restore(); });
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  /** Panneaux texturés et halos additifs d'un morceau de rue. */
  class Glow {
    constructor() { this.p = []; this.u = []; this.c = []; this.i = []; }
    quad(a, b, c, d, uv, col, k, mode, seed = 0) { const n = this.p.length / 3, C = new THREE.Color(col); for (const v of [a, b, c, d]) this.p.push(...v); this.u.push(uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]); for (let q = 0; q < 4; q++) this.c.push(C.r * k, C.g * k, C.b * k, mode + seed); this.i.push(n, n + 1, n + 2, n, n + 2, n + 3); }
    sign(k, x, y, z, w, col = 1, flick = 0) { const h = w / 4, u0 = (k % 2) / 2, v1 = 1 - (k >> 1) / 8; this.quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], [u0, v1 - 1 / 8, u0 + .5, v1], '#ffffff', 2.1 * col, 2, flick); }
    /** Enseigne drapeau, visible de profil quand on descend la rue. */
    flag(k, x, y, z, w) { const u0 = k / 4, h = w; for (const s of [1, -1]) this.quad([x + s * .06, y - h / 2, z], [x + s * .06, y - h / 2, z + w], [x + s * .06, y + h / 2, z + w], [x + s * .06, y + h / 2, z], [u0, 0, u0 + .25, .25], '#ffffff', 2, 2, 0); }
    icon(k, x, y, z, w) { const u0 = k / 4; this.quad([x - w / 2, y - w / 2, z], [x + w / 2, y - w / 2, z], [x + w / 2, y + w / 2, z], [x - w / 2, y + w / 2, z], [u0, 0, u0 + .25, .25], '#ffffff', 2, 2, 0); }
    halo(x, y, z, r, col, k) { this.quad([x - r, y - r, z], [x + r, y - r, z], [x + r, y + r, z], [x - r, y + r, z], [0, 0, 1, 1], col, k, 0); }
    pool(x, z, rx, rz, col, k, y = .03) { this.quad([x - rx, y, z + rz], [x + rx, y, z + rz], [x + rx, y, z - rz], [x - rx, y, z - rz], [0, 0, 1, 1], col, k, 0); }
    cone(x, y, z, r, col, k) { this.quad([x - r, 0, z], [x + r, 0, z], [x + r * .14, y, z], [x - r * .14, y, z], [0, 0, 1, 1], col, k, 4); }
    build() { const g = new THREE.BufferGeometry(), F = THREE.Float32BufferAttribute; g.setAttribute('position', new F(this.p, 3)); g.setAttribute('uv', new F(this.u, 2)); g.setAttribute('gc', new F(this.c, 4)); g.setIndex(this.i); return g; }
  }

  // ── Mobilier urbain ────────────────────────────────────────────
  const IRON = '#2c3a46';
  function lamp(g, w, x, z) {
    g.cyl(.2, .26, .5, IRON, { seg: 8, p: [x, .25, z] }).cyl(.055, .09, 4.3, IRON, { seg: 8, p: [x, 2.5, z], top: '#5a7488', gloss: .6 }).tor(.13, .04, '#c9a24a', { seg: 10, seg2: 4, p: [x, 1.5, z], r: [H2, 0, 0], gloss: 1 }).cone(.36, .3, IRON, { seg: 6, p: [x, 5.42, z] }).cyl(.27, .15, .56, '#ffe2a0', { seg: 6, p: [x, 4.98, z], emit: 1.5, flat: 1 }).cyl(.2, .2, .08, IRON, { seg: 6, p: [x, 4.66, z] }).sph(.07, '#c9a24a', { p: [x, 5.62, z] });
    w.halo(x, 5, z + .35, 1.5, '#ffc56a', .42); w.cone(x, 4.8, z + .1, 2.1, '#ffc56a', .11); w.pool(x, z + 1, 3.4, 2.3, '#ffb350', .24);
  }
  function car(g, w, x, z, col, taxi) {
    const o = { gloss: 1 }; g.box(3.5, .55, 1.5, col, { p: [x, .62, z], ...o, top: '#ffffff' === col ? '#fff' : undefined }).box(3.1, .3, 1.42, col, { p: [x, .98, z], ...o });
    for (const s of [1, -1]) { const y0 = 1.1, y1 = 1.62, P = (a, y, q) => [x + a, y, z + q * s]; const f = (a, b, c, d, cc, e) => s > 0 ? g.quad(a, b, c, d, cc, e) : g.quad(b, a, d, c, cc, e); f(P(-1.15, y0, .7), P(.95, y0, .7), P(.45, y1, .55), P(-.8, y1, .55), '#16203c', { gloss: 1 }); g.box(.06, .52, .05, col, { p: [x - .16, 1.36, z + s * .64], r: [-s * .28, 0, 0] }); }
    g.box(1.26, .08, 1.12, col, { p: [x - .18, 1.64, z], ...o }).box(.62, .06, 1.2, '#16203c', { p: [x + .71, 1.36, z], r: [0, 0, -.8], gloss: 1 }).box(.5, .06, 1.2, '#16203c', { p: [x - .98, 1.36, z], r: [0, 0, .98], gloss: 1 });
    for (const a of [-1.08, 1.08]) for (const s of [1, -1]) g.cyl(.36, .36, .24, '#15131c', { seg: 14, p: [x + a, .36, z + s * .68], r: [H2, 0, 0] }).cyl(.2, .2, .27, '#aab4cc', { seg: 8, p: [x + a, .36, z + s * .68], r: [H2, 0, 0], gloss: 1 });
    for (const s of [1, -1]) g.box(.08, .16, .3, '#fff0c0', { p: [x + 1.76, .72, z + s * .5], emit: 1.4 }).box(.08, .14, .34, '#ff2a2a', { p: [x - 1.76, .74, z + s * .5], emit: 1.2 }); g.box(3.62, .1, 1.3, '#8b93a8', { p: [x, .4, z], gloss: 1 });
    if (taxi) { g.box(.6, .2, .3, '#ffe9a0', { p: [x - .2, 1.78, z], emit: 1.5 }); w.halo(x - .2, 1.8, z + .3, .7, '#ffd060', .5); } w.pool(x + 2.5, z, 1.3, .8, '#ffe2a0', .3); w.pool(x - 2.2, z, .9, .7, '#ff3020', .3);
  }
  function tree(g, x, z, R) { g.cyl(.13, .2, 2.2, '#4a3226', { seg: 7, p: [x, 1.1, z] }).box(1.1, .3, 1.1, '#5b5f78', { p: [x, .2, z] }); for (let i = 0; i < 6; i++) { const a = R() * TAU, y = 2.5 + R() * 1.5; g.ico(.55 + R() * .4, i % 2 ? '#2f7a55' : '#24634c', { det: 1, jit: .2, rng: R, p: [x + Math.cos(a) * .55, y, z + Math.sin(a) * .5], sway: .04, top: '#58b070' }); } for (let i = 0; i < 16; i++) { const a = i / 16 * TAU * 2.3, y = 2.2 + i * .12, r = .95 - Math.abs(i - 8) * .05; g.sph(.045, pick(WARM, R), { seg: 5, seg2: 4, p: [x + Math.cos(a) * r, y, z + Math.sin(a) * r * .9], emit: 1.8 }); } }
  const PROPS = [
    (g, w, x, z) => { g.cyl(.55, .55, 2.7, '#2c6a4f', { seg: 16, p: [x, 1.35, z], gloss: .5 }).cyl(.57, .57, 1.7, '#efe3c8', { seg: 16, p: [x, 1.35, z], emit: .22 }).cyl(.68, .6, .24, '#1f4f3a', { seg: 16, p: [x, 2.8, z] }).dome(.6, '#2c6a4f', { p: [x, 2.92, z], s: [1, .8, 1] }).cone(.09, .5, '#c9a24a', { p: [x, 3.6, z] }).box(.7, 1.1, .05, '#d8324a', { p: [x, 1.4, z + .56], emit: .3 }).box(.4, .12, .06, '#ffe9a0', { p: [x, 1.75, z + .58], emit: 1 }).sph(.17, '#ffb52e', { p: [x, 1.36, z + .56], s: [1, 1, .3], emit: .8 }); },
    (g, w, x, z) => { for (const s of [1, -1]) g.box(.08, .5, .5, IRON, { p: [x + s * .75, .3, z] }); for (let i = 0; i < 3; i++) g.box(1.9, .06, .15, '#8a5a34', { p: [x, .55, z - .18 + i * .19] }).box(1.9, .15, .05, '#8a5a34', { p: [x, .8 + i * .2, z - .32] }); },
    (g, w, x, z) => { g.cyl(.17, .2, .75, '#e0263a', { seg: 9, p: [x, .4, z], gloss: .7 }).dome(.18, '#ff4a5c', { p: [x, .77, z] }).cyl(.07, .07, .55, '#ffcf3f', { seg: 7, p: [x, .52, z], r: [0, 0, H2] }); },
    (g, w, x, z) => { for (const [a, h, c] of [[-.4, .95, '#3a7a4a'], [.4, .85, '#4a6a9a']]) g.cyl(.34, .29, h, c, { seg: 12, p: [x + a, h / 2, z], gloss: .4 }).cyl(.37, .37, .1, '#8a94a8', { seg: 12, p: [x + a, h, z], gloss: 1 }); g.ico(.28, '#2a2436', { det: 1, jit: .1, p: [x + .9, .22, z + .1] }); },
    (g, w, x, z) => { for (const s of [1, -1]) g.cyl(.06, .08, 2.7, '#2f7a5a', { seg: 7, p: [x + s * 1.2, 1.35, z] }).tor(.26, .05, '#2f7a5a', { arc: Math.PI, p: [x + s * .96, 2.7, z] }).sph(.15, '#ff9a3a', { p: [x + s * .72, 2.62, z], emit: 1.7 }); g.box(1.9, .44, .08, '#2f7a5a', { p: [x, 2.3, z] }); w.sign(11, x, 2.31, z + .07, 1.6, .7); for (let i = 0; i < 9; i++) g.box(.05, .8, .05, '#2f7a5a', { p: [x - 1.2 + i * .3, .4, z] }); g.box(2.5, .07, .07, '#2f7a5a', { p: [x, .8, z] }); },
    (g, w, x, z) => { g.box(1.5, 1.9, .9, '#b8283c', { p: [x, .95, z] }).box(1.34, .85, .06, '#ffdf9a', { p: [x, 1.35, z + .46], emit: .75 }).box(1.6, .1, .3, '#f2e6d0', { p: [x, .9, z + .55] }); for (let i = 0; i < 6; i++) g.box(.3, .08, .8, i % 2 ? '#fff4e0' : '#e0263a', { p: [x - .75 + i * .3, 2.05, z + .6], r: [.42, 0, 0] }); for (let i = 0; i < 4; i++) g.sph(.1, '#fff1d6', { seg: 7, seg2: 5, s: [1, 1.3, 1], p: [x - .45 + i * .3, 1.06, z + .56], emit: .3 }); w.pool(x, z + 1.3, 1.5, .9, '#ffbf60', .32); },
    (g, w, x, z) => { g.box(.9, 1.7, .7, '#2358c9', { p: [x, .85, z], gloss: .6 }).box(.66, .9, .05, '#9af0ff', { p: [x, 1.12, z + .36], emit: .9 }); for (let i = 0; i < 6; i++) g.cyl(.08, .08, .2, NEON[i], { seg: 7, p: [x - .2 + (i % 3) * .2, .92 + (i > 2) * .34, z + .4], emit: .6 }); w.pool(x, z + 1, 1, .7, '#60d8ff', .3); }
  ];

  // ── Façades ────────────────────────────────────────────────────
  const STONE = [['#8d7f9e', '#c5b3c0'], ['#9a7a86', '#d8b8b0'], ['#6f7aa0', '#a8b6d4'], ['#a06a5e', '#cf9a84'], ['#7a86a0', '#b9c4d8'], ['#8a6f94', '#c2a4c4']], AWN = ['#d8283c', '#2358c9', '#1f8a5a', '#d88a1f', '#8a2fb0', '#1f8a9a'];
  function house(g, w, x, W, H, R, si) {
    const [c, t] = pick(STONE, R), z = ZF, f = z + .02, warm = pick(WARM, R), aw = pick(AWN, R); g.box(W, H, 3, c, { p: [x, H / 2, z - 1.5], top: t }); g.box(W + .3, .26, .5, t, { p: [x, H, z + .05] }).box(W + .16, .2, .34, t, { p: [x, 3.1, z + .06] });
    for (const s of [1, -1]) for (let y = 3.5; y < H - .4; y += .56) g.box(.34, .3, .1, t, { p: [x + s * (W / 2 - .2), y, z + .04] });
    // Boutique
    const vw = W - 1.9, vx = x - .45; g.box(W - .3, 2.9, .16, '#2a2238', { p: [x, 1.5, z + .06] }).box(vw, 1.75, .06, warm, { p: [vx, 1.35, z + .17], emit: .3, top: '#ffb95a' }).box(vw + .1, .4, .14, aw, { p: [vx, .3, z + .16] }); const n = Math.round(vw / 1.3); for (let i = 0; i <= n; i++) g.box(.08, 1.8, .12, '#2a2238', { p: [vx - vw / 2 + i * vw / n, 1.35, z + .2] });
    for (let i = 0; i < n * 2; i++) { const bx = vx - vw / 2 + (i + .5) * vw / n / 2, k = R(); k < .35 ? g.sph(.16, '#5a3a4a', { seg: 8, seg2: 6, p: [bx, .72, z + .22], s: [1, 1.2, .5] }) : k < .7 ? g.box(.24, .3 + R() * .5, .08, pick(['#7a3a4a', '#4a4a7a', '#3a6a5a', '#8a5a2a'], R), { p: [bx, .75, z + .22] }) : 0; }
    g.box(.86, 2.15, .1, aw, { p: [x + W / 2 - .82, 1.15, z + .16] }).box(.56, 1.2, .06, warm, { p: [x + W / 2 - .82, 1.45, z + .23], emit: .55 });
    const ns = Math.max(6, Math.round(vw / .42)); for (let i = 0; i < ns; i++) { const a = vx - vw / 2 + (i + .5) * vw / ns, ww = vw / ns; g.box(ww * .99, .07, 1.25, i % 2 ? '#fff2e0' : aw, { p: [a, 2.42, z + .72], r: [.42, 0, 0] }).box(ww * .99, .24, .05, i % 2 ? '#fff2e0' : aw, { p: [a, 2.05, z + 1.28] }); }
    g.box(vw, .78, .14, '#1a1428', { p: [vx, 3.08, z + .26] }); w.sign(si, vx, 3.08, z + .42, Math.min(vw * .96, 3.9), 1, R() < .3 ? .5 : 0); w.pool(vx, z + 2.6, vw * .62, 1.7, warm, .26, .2); w.halo(vx, 1.5, z + .5, vw * .62, warm, .07);
    // Étages
    const nw = Math.max(2, Math.round(W / 1.75)), fl = Math.floor((H - 3.5) / 1.95); for (let q = 0; q < fl; q++) { const y = 4.55 + q * 1.95; for (let i = 0; i < nw; i++) { const a = x - W / 2 + (i + .5) * W / nw, on = R() < .55, l = pick(WARM, R); g.box(.94, 1.4, .08, t, { p: [a, y, z + .03] }).box(.7, 1.18, .06, on ? l : '#1c2444', { p: [a, y, z + .08], emit: on ? .34 : 0, gloss: 1 }).box(.05, 1.18, .05, '#f0e6d8', { p: [a, y, z + .12] }).box(.7, .05, .05, '#f0e6d8', { p: [a, y + .15, z + .12] }); const sh = pick(['#3a5a7a', '#4a6a5a', '#7a4a4a'], R); for (const s of [1, -1]) g.box(.3, 1.22, .05, sh, { p: [a + s * .6, y, z + .1], r: [0, -s * .3, 0] }); if (on && R() < .3) g.sph(.17, '#3a2438', { seg: 7, seg2: 6, p: [a + .1, y - .22, z + .1], s: [1, 1.1, .3] }).box(.34, .36, .06, '#3a2438', { p: [a + .1, y - .5, z + .1] });
        if (q === 0 || R() < .25) { g.box(1.3, .07, .4, t, { p: [a, y - .72, z + .22] }).box(1.3, .05, .05, IRON, { p: [a, y - .28, z + .4] }); for (let b = 0; b < 7; b++) g.box(.035, .42, .035, IRON, { p: [a - .6 + b * .2, y - .5, z + .4] }); if (R() < .5) for (let b = 0; b < 4; b++) g.ico(.12, b % 2 ? '#ff6a8a' : '#3f9a5a', { p: [a - .4 + b * .27, y - .55, z + .44] }); } } }
    // Toit d'ardoise
    const h2 = 1.5, i = .55, a = x - W / 2, b = x + W / 2, r = '#46507e'; g.quad([a, H, z], [b, H, z], [b - i, H + h2, z - i], [a + i, H + h2, z - i], r).quad([b, H, z], [b, H, z - 3], [b - i, H + h2, z - 3], [b - i, H + h2, z - i], '#343c66').quad([a, H, z - 3], [a, H, z], [a + i, H + h2, z - i], [a + i, H + h2, z - 3], '#343c66'); for (let q = 0; q < nw - 1; q++) { const X = a + (q + 1) * W / nw, on = R() < .5; g.box(.62, .8, .6, t, { p: [X, H + .6, z - .1] }).box(.4, .52, .06, on ? '#ffd98a' : '#1c2444', { p: [X, H + .6, z + .22], emit: on ? .4 : 0 }).cyl(.34, .34, .62, '#343c66', { seg: 8, p: [X, H + 1, z - .1], r: [H2, 0, 0], s: [1, 1, .6] }); } for (let q = 0; q < 2; q++) { const X = lerp(a + 1, b - 1, R()); g.box(.7, 1.1, .5, '#9a5a4e', { p: [X, H + h2 + .3, z - 1.2] }); for (let k = 0; k < 3; k++) g.cyl(.08, .1, .3, '#d0765a', { seg: 6, p: [X - .2 + k * .2, H + h2 + 1, z - 1.2] }); }
  }
  const FLAG = ['#2457ff', '#ffffff', '#ef2b3b'];
  function chunk(v) {
    const R = seeded(v * 71 + 9), g = new Geo(), w = new Glow(), far = new Geo();
    // Immeubles : deux ou trois par morceau, parfois une ruelle ouverte sur l'horizon
    const cuts = [[8, 7.4, 1.2, 7], [7.4, .01, 8.6, 7.4], [6.6, 8.4, 2, 6.6], [7.4, 9.4, .01, 6.8], [10, 6, 1.4, 6], [7, 7, 2.6, 7]][v]; let x = 0, k = 0; const Hs = [[5.6, 7.6, 0, 5.6], [7.6, 0, 0, 5.6], [5.6, 5.6, 0, 7.6], [7.6, 0, 0, 5.6], [5.6, 7.6, 0, 5.6], [7.6, 5.6, 0, 5.6]][v];
    cuts.forEach((c, i) => { const h = Hs[i]; if (h) house(g, w, x + c / 2, c - .06, h, R, (v * 3 + k++) % 11); else if (c > .6) { // ruelle : mur bas, escaliers, linge et vapeur
        g.box(c, .02, 5, '#3a3658', { p: [x + c / 2, .16, ZF - 2.4] }); if (c > 1.8) { if (c > 5) { // square ouvert sur l'horizon
          g.box(c, .02, 6, '#3f7a5a', { p: [x + c / 2, .17, ZF - 3.4] }).box(c, .5, .3, '#8a80a8', { p: [x + c / 2, .3, ZF - .3] }).box(c, .06, .06, IRON, { p: [x + c / 2, 1.5, ZF - .3] }); for (let q = .25; q < c; q += .28) g.box(.045, 1.1, .045, IRON, { p: [x + q, 1.05, ZF - .3] }).cone(.05, .14, '#e8c04a', { seg: 4, p: [x + q, 1.66, ZF - .3], gloss: 1 });
          for (const q of [.14, .86]) { tree(g, x + c * q, ZF - 2.6, R); } g.cyl(1.25, 1.4, .5, '#9a90b8', { seg: 18, p: [x + c / 2, .4, ZF - 2.8] }).cyl(1.1, 1.1, .06, '#3fd0ff', { seg: 18, p: [x + c / 2, .64, ZF - 2.8], emit: .8 }).cyl(.2, .3, 1.3, '#9a90b8', { seg: 10, p: [x + c / 2, 1.2, ZF - 2.8] }).sph(1, '#c9a24a', { s: [.34, .42, .26], p: [x + c / 2, 2.1, ZF - 2.8], gloss: 1 }).sph(.2, '#c9a24a', { p: [x + c / 2 + .2, 2.6, ZF - 2.8], gloss: 1 }).cone(.07, .22, '#ffcf3f', { p: [x + c / 2 + .46, 2.6, ZF - 2.8], r: [0, 0, -H2] }); for (let q = 0; q < 3; q++) g.sph(.08, '#d8324a', { p: [x + c / 2 + .1 + q * .1, 2.82 - q * .02, ZF - 2.8] }); w.halo(x + c / 2, 1.4, ZF - 1.4, 2.4, '#4fc8ff', .28);
        } else { g.box(c, 1.6, .3, '#7a5a5a', { p: [x + c / 2, .8, ZF - 4.8] }); w.halo(x + c / 2, 2.6, ZF - 4, 2, NEON[v % 6], .35); w.icon(v % 4, x + c / 2, 2.7, ZF - 4.6, 1.8); } if (c < 5) for (let q = 0; q < 4; q++) g.box(.4, .5, .03, FLAG[(q + v) % 3], { p: [x + (q + .7) * c / 4.6, 5.1 - Math.sin((q + .5) / 4 * 3) * .3, ZF - 1], sway: .03 }); if (c < 5) g.box(c, .02, .02, '#1b1022', { p: [x + c / 2, 5.4, ZF - 1] }); } } x += c; });
    for (const [q, X] of [[0, cuts[0] - .4], [1, 20.5]]) { w.flag((v + q * 2) % 4, X, 4.6, ZF + .15, 1.25); g.box(.1, 1.5, 1.4, '#1a1428', { p: [X, 4.6, ZF + .78] }); }
    // Trottoirs et caniveau
    g.box(CH, .18, 4.1, '#6a6488', { p: [CH / 2, .07, ZF + 2] }).box(CH, .22, .3, '#a49cc0', { p: [CH / 2, .08, ZF + 4.15] }); for (let i = 0; i < 16; i++) g.box(.04, .02, 4, '#4c4768', { p: [i * 1.5, .165, ZF + 2] }); g.box(CH, .02, .04, '#4c4768', { p: [CH / 2, .165, ZF + 1.6] });
    // Mobilier
    for (const X of [2.5, 10.5, 18.5]) lamp(g, w, X, ZF + 3.6); tree(g, 6.4, ZF + 3.3, R); if (v % 2) tree(g, 14.8, ZF + 3.3, R); PROPS[v % 7](g, w, 21.6, ZF + 3.1); PROPS[(v + 3) % 7](g, w, 13, ZF + 3); PROPS[(v + 5) % 7](g, w, 4.3, ZF + 2.7);
    const cc = ['#e8b81f', '#3c6fd8', '#c9283c', '#2f9a78', '#e8e4f0', '#7a4ac0']; car(g, w, 6.2 + (v % 3), ZF + 5.4, cc[v], v === 0); if (v % 3 !== 1) car(g, w, 16.4 + (v % 2) * 1.5, ZF + 5.4, cc[(v + 2) % 6]);
    // Guirlandes au-dessus de la rue
    for (let q = 0; q < 2; q++) { const a = 2.5 + q * 8; for (let i = 0; i <= 14; i++) { const u = i / 14, y = 5.5 - Math.sin(u * Math.PI) * .9; g.sph(.075, WARM[i % 4], { seg: 6, seg2: 4, p: [a + u * 8, y, ZF + 3.65], emit: 2 }); if (i) g.box(.6, .02, .02, '#1b1022', { p: [a + (u - .5 / 14) * 8, y + .06, ZF + 3.65], r: [0, 0, Math.cos(u * Math.PI) * -.35] }); } }
    // Premier plan, sous les pieds : potelets et chaîne, plaque d'égout
    for (let i = 0; i < 3; i++) { const X = 4 + i * 8 + (v % 2) * 2; g.cyl(.07, .09, .55, '#c23a4a', { seg: 8, p: [X, .27, 4.4], gloss: .8 }).cyl(.075, .08, .12, '#fff4e0', { seg: 8, p: [X, .42, 4.4] }).sph(.1, '#e8c04a', { p: [X, .6, 4.4], gloss: 1 }); }
    g.cyl(.5, .5, .03, '#5a5876', { seg: 18, p: [9 + v, .012, 2.4], gloss: .8 }).tor(.4, .02, '#7a78a0', { seg: 18, seg2: 4, p: [9 + v, .03, 2.4], r: [H2, 0, 0] });
    // Deuxième plan : tours et toits illuminés
    for (let i = 0; i < 9; i++) { const X = (i + R()) * CH / 9, d = i % 3, z = -19 - d * 13 - R() * 6, W = 3.4 + R() * 3 + d, h = 3.4 + d * 3 + R() * (2.6 + d * 3.4), c = ['#33346e', '#2b2f6a', '#252a5e'][d]; far.box(W, h, W, c, { p: [X, h / 2, z], top: ['#4a3f86', '#3c3a7e', '#343676'][d] }); const nx = 4 + d, ny = Math.floor(h / 1.25); for (let a = 0; a < nx; a++) for (let b = 2; b < ny; b++) if (R() < .42) far.box(W / nx * .5, .5, .05, R() < .85 ? pick(WARM, R) : pick(NEON, R), { p: [X - W / 2 + (a + .5) * W / nx, b * 1.25, z + W / 2 + .03], emit: .5 }); if (R() < .5) { far.cyl(.05, .1, 3, '#565a96', { seg: 4, p: [X, h + 1.5, z] }).sph(.17, '#ff3b4a', { seg: 5, seg2: 4, p: [X, h + 3, z], emit: 2 }); } if (d && R() < .55) far.box(.16, h * .6, .1, pick(NEON, R), { p: [X - W / 2 + .3, h * .6, z + W / 2 + .06], emit: 1.3 }); if (R() < .3) { const c2 = pick(NEON, R); far.box(W * .7, 1.4, .2, '#141432', { p: [X, h + 1.1, z] }).tor(.45, .1, c2, { seg: 12, seg2: 4, p: [X, h + 1.1, z + .15], emit: 1.6 }); } }
    return { g: g.build(), w: w.build(), far: far.build() };
  }

  // ── Tour de fer, au loin ───────────────────────────────────────
  function tower() {
    const g = new Geo(), c = '#d08a3a', leg = t => 7 * Math.pow(1 - t, 2.4) + .35, H = 34, n = 15, o = { emit: .38 }; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, ra = leg(a), rb = leg(b); for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const p = [[sx * ra, a * H, sz * ra], [sx * rb, b * H, sz * rb]]; g.tube(p, .3 * (1.4 - a), .3 * (1.4 - b), c, { seg: 4, ...o }); if (i < 11) { g.tube([[sx * ra, a * H, sz * ra], [sx * rb * .55, b * H, sz * rb]], .09, .09, c, { seg: 3, ...o }); g.tube([[sx * ra * .55, a * H, sz * ra], [sx * rb, b * H, sz * rb]], .09, .09, c, { seg: 3, ...o }); } } }
    for (const [t, r] of [[.2, 5], [.42, 2.9], [.87, .9]]) g.box(r * 2, .8, r * 2, '#e8a24a', { p: [0, t * H, 0], emit: .6 }); g.tor(4.2, .2, c, { arc: Math.PI, p: [0, .6, 6.4], seg: 18, seg2: 4, ...o }); g.cyl(.08, .2, 4, c, { seg: 5, p: [0, H + 1.6, 0], ...o }).sph(.35, '#fff3c0', { p: [0, H + 1, 0], emit: 4 }); const R = seeded(4); for (let i = 0; i < 70; i++) { const t = Math.pow(R(), 1.6), r = leg(t); g.ico(.14, '#ffffff', { p: [(R() < .5 ? -1 : 1) * r, t * H, r + .3], emit: 2.4 }); } return g.build();
  }

  // ── Matériaux de la scène ──────────────────────────────────────
  const sky = { uLight: { value: 0 }, uStorm: { value: 0 }, uMoon: { value: 1 }, uCloud: { value: .3 }, tN: { value: noiseTex } };
  const ground = { uRefl: { value: 1 }, tRefl: { value: null }, uRes: { value: new THREE.Vector2(2, 2) }, uWet: { value: .5 }, tN: { value: noiseTex } };
  const NOISE = 'float ns(vec2 p){return texture2D(tN,p).r;}\n';
  function groundMat() {
    const m = new THREE.MeshLambertMaterial({ color: '#34335c' }); m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, ground); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + BEND + 'varying vec3 vW;').replace('#include <project_vertex>', 'vec4 wp=modelMatrix*vec4(transformed,1.);vW=wp.xyz;vec4 mvPosition=viewMatrix*vec4(wp.xyz+bend(wp.xyz),1.);gl_Position=projectionMatrix*mvPosition;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform sampler2D tRefl,tN;uniform vec2 uRes;uniform float uRefl,uWet,uTime;\n' + NOISE).replace('#include <color_fragment>', `
        vec2 g=vW.xz;float gr=ns(g*.9);float big=ns(g*.045+.3);diffuseColor.rgb*=.72+gr*.5;
        float ln=smoothstep(.1,.07,abs(vW.z-2.95))*step(.42,fract(vW.x/3.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.88,.7),ln*.75*smoothstep(.3,.5,gr));
        float zb=step(fract(vW.x/72.)*72.,3.6)*step(.5,fract(vW.x/.9))*step(-2.6,vW.z)*step(vW.z,5.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.88,.95),zb*.6*smoothstep(.25,.5,gr));
        float pud=smoothstep(.56-uWet*.12,.68-uWet*.1,big+gr*.12);diffuseColor.rgb*=1.-pud*.45;`)
        .replace('#include <opaque_fragment>', `vec2 su=gl_FragCoord.xy/uRes;float df=.0035+(1.-pud)*.012;vec2 wv=vec2(ns(g*.35+uTime*.03)-.5,ns(g*.3-uTime*.025)-.5);
        vec3 rf;if(uRefl>.5){su+=wv*(.012+uWet*.02);rf=texture2D(tRefl,su).rgb*.4+texture2D(tRefl,su+vec2(0.,df)).rgb*.3+texture2D(tRefl,su-vec2(0.,df*1.7)).rgb*.3;rf=min(rf,vec3(3.));}else rf=vec3(.16,.12,.34);
        float dist=length(vViewPosition);float fz=.16+uWet*.2+pud*.42+smoothstep(10.,40.,dist)*.2;outgoingLight+=rf*fz;
        #include <opaque_fragment>`);
    }; m.customProgramCacheKey = () => 'cfground'; return m;
  }
  function glowMat(tex) {
    return new THREE.ShaderMaterial({ ...PRE, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { ...U, t: { value: tex } }, vertexShader: BEND + 'attribute vec4 gc;varying vec2 vU;varying vec4 vC;varying float vD;void main(){vU=uv;vC=gc;vec4 w=modelMatrix*vec4(position,1.);if(uFlip<0.)w.y=min(w.y,0.);vec4 m=viewMatrix*vec4(w.xyz+bend(w.xyz),1.);vD=-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: `uniform sampler2D t;uniform float uTime,uGlow;varying vec2 vU;varying vec4 vC;varying float vD;
      void main(){vec3 c;float a=1.;if(vC.a<1.5){float r=length(vU-.5)*2.;a=pow(max(0.,1.-r),2.);c=vC.rgb;}else if(vC.a<3.){vec4 s=texture2D(t,vU);float f=fract(vC.a);float b=f>.3&&f<.7?(step(.12,fract(uTime*.37))*step(.06,fract(uTime*1.7))*.85+.15):1.;c=s.rgb*vC.rgb*b;}else{float e=1.-abs(vU.x-.5)*2.;a=smoothstep(0.,.7,e)*pow(vU.y,1.4);c=vC.rgb;}gl_FragColor=vec4(c*a*uGlow*smoothstep(95.,40.,vD),1.);}` });
  }
  function skyMat() {
    return new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...U, ...sky }, vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: `varying vec3 vD;uniform float uTime,uLight,uStorm,uMoon,uCloud;uniform sampler2D tN;
      void main(){vec3 d=normalize(vD);float h=max(d.y,0.);vec3 c=mix(vec3(.30,.13,.42),vec3(.065,.055,.24),smoothstep(0.,.32,h));c=mix(c,vec3(.018,.02,.10),smoothstep(.25,.75,h));c+=vec3(.55,.17,.32)*pow(1.-h,14.)*.55;c=mix(c,c*vec3(.55,.62,.8),uStorm);
        vec2 p=d.xy/(abs(d.z)+.35);vec2 gp=floor(p*46.);float n=fract(sin(dot(gp,vec2(41.3,289.1)))*43758.5);vec2 o=fract(p*46.)-.5;float tw=.55+.45*sin(uTime*2.+n*60.);c+=vec3(.9,.95,1.)*step(.965,n)*smoothstep(.22,.0,length(o))*tw*(1.-uCloud*.7)*smoothstep(.06,.25,h)*1.3;
        vec3 M=normalize(vec3(.26,.15,-1.));float a=distance(d,M);float cr=texture2D(tN,(d.xy-M.xy)*3.2+.2).r;vec3 mo=vec3(1.5,1.42,1.2)*(.72+cr*.55);c=mix(c,mo,smoothstep(.077,.073,a)*uMoon);c+=vec3(.55,.55,.85)*(exp(-a*9.)*.75+exp(-a*28.)*.6)*uMoon;
        vec2 q=vec2(d.x/(h+.22)*.16+uTime*.004,.32/(h+.22));float cl=texture2D(tN,q).r*.62+texture2D(tN,q*2.6+.4).r*.38;float m=smoothstep(.62-uCloud*.32,.86-uCloud*.22,cl)*smoothstep(.02,.16,h);vec3 cc=mix(vec3(.24,.17,.42),vec3(.62,.55,.85),clamp(exp(-a*3.)*uMoon,0.,1.));cc=mix(cc,vec3(.10,.11,.2),uStorm*.75);cc+=uLight*vec3(.8,.9,1.4)*cl;c=mix(c,cc,m*.85);c+=uLight*vec3(.12,.15,.3);gl_FragColor=vec4(c,1.);}` });
  }
  function rain() {
    const n = 340, g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1); g.index = b.index; g.setAttribute('position', b.attributes.position); const a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = Math.random(); g.setAttribute('s', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...PRE, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uCX: U.uCX }, vertexShader: 'attribute vec4 s;uniform float uTime,uCX;varying float vA;void main(){float X=mod(s.x*34.-uCX+1000.*34.,34.)-17.;float z=s.y*13.-7.;float y=mod(s.z*13.-uTime*(15.+s.w*5.),13.);vec3 w=vec3(uCX+X-y*.09,y,z);w.y+=position.y*(.55+s.w*.4);w.x+=position.y*.05+position.x*.018;vA=.5+position.y;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: 'varying float vA;void main(){gl_FragColor=vec4(vec3(.42,.55,.95)*vA*.55,1.);}' })); m.frustumCulled = false; m.renderOrder = 8; return m;
  }

  const City = {
    ground, light: sky.uLight, chunks: [], K: 7,
    init(scene) {
      this.tex = atlas(); const gm = glowMat(this.tex); this.geo = Array.from({ length: NV }, (_, i) => chunk(i)); this.list = []; const mk = (g, mat, sh) => { const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.receiveShadow = !!sh; scene.add(m); return m; };
      for (let i = 0; i < this.K; i++) { const o = { i: null, a: mk(this.geo[0].g, MATCITY), w: mk(this.geo[0].w, gm), f: mk(this.geo[0].far, MAT) }; o.w.renderOrder = 3; this.list.push(o); }
      const G = new THREE.PlaneGeometry(130, 14, 60, 1); G.rotateX(-H2); this.floor = new THREE.Mesh(G, groundMat()); this.floor.receiveShadow = true; this.floor.frustumCulled = false; this.floor.position.z = 3.4; scene.add(this.floor);
      this.sky = new THREE.Mesh(new THREE.SphereGeometry(100, 24, 14), skyMat()); this.sky.frustumCulled = false; this.sky.renderOrder = -1; scene.add(this.sky); this.eiffel = mk(tower(), MAT); this.rain = rain(); scene.add(this.rain); this.storm = 0; this.cloud = .3; this.wet = .4; this.moon = 1;
      const bm = new THREE.PlaneGeometry(1, 1, 1, 1); bm.translate(.5, 0, 0); this.beam = new THREE.Mesh(bm, new THREE.ShaderMaterial({ ...PRE, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: 'varying vec2 vU;void main(){vU=uv;vec3 p=position;p.y*=.06+uv.x*1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'varying vec2 vU;void main(){float e=1.-abs(vU.y-.5)*2.;gl_FragColor=vec4(vec3(.7,.75,1.)*e*pow(1.-vU.x,1.6)*.5,1.);}' })); this.beam.frustumCulled = false; scene.add(this.beam);
    },
    update(x, cam, mood, dt, t) {
      const c0 = Math.floor(x / CH) - (this.K >> 1); for (let i = 0; i < this.K; i++) { const n = c0 + i, o = this.list[((n % this.K) + this.K) % this.K]; if (o.i !== n) { o.i = n; const v = ((n % NV) + NV) % NV, q = this.geo[v]; o.a.geometry = q.g; o.w.geometry = q.w; o.f.geometry = q.far; o.a.position.x = o.w.position.x = o.f.position.x = n * CH; } const d = Math.abs(n * CH + CH / 2 - x); o.a.visible = o.w.visible = d < 46; }
      this.floor.position.x = x; this.sky.position.copy(cam.position); const wet = mood.weather === 'rain' || mood.weather === 'storm' ? 1 : .35, k = 1 - Math.exp(-dt * .8); this.wet += (wet - this.wet) * k; this.moon += ((mood.moon ? 1 : 0) - this.moon) * k; this.storm += ((mood.moon ? 0 : 1) - this.storm) * k; this.cloud += (({ clear: .12, cloudy: .62, rain: .85, storm: 1 })[mood.weather] - this.cloud) * k;
      ground.uWet.value = this.wet; sky.uMoon.value = this.moon; sky.uStorm.value = this.storm; sky.uCloud.value = this.cloud; sky.uLight.value = Math.max(0, sky.uLight.value - dt * 3.2); this.rain.visible = this.wet > .5;
      this.eiffel.position.set(x - 13 - (x % 900) * .03, -2, -62); this.eiffel.scale.setScalar(.66); this.beam.position.set(this.eiffel.position.x, 21, -62); this.beam.rotation.set(0, 0, 0); this.beam.rotation.y = t * .55; this.beam.scale.set(46, 5, 1);
    }
  };
  Object.assign(window.C3, { City });
})();
