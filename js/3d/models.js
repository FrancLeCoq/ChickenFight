/* ══════════════════════════════════════════════════════════════
   Modèles 3D : les coqs, la faune, les objets. Chaque combattant
   est une seule géométrie portée par 23 os, posés sur le squelette
   du moteur (CFRig.solve) : mêmes gestes, mêmes portées qu'en 2D.
   Repère d'un modèle : avant = +x, haut = +y, notre côté = +z, en px.
   ══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';
  const { THREE, TAU, Geo, MAT, MAT2, MATHIT, MATRED, ghostMat, clamp, lerp } = window.C3, H2 = Math.PI / 2, PI = Math.PI;
  const { lit, dim, mix } = window.CFRig, hex = c => c[0] === '#' ? c : '#' + c.match(/\d+/g).slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join(''), lt = (c, k) => hex(lit(c, k)), dk = (c, k) => hex(dim(c, k)), mx = (a, b, k) => hex(mix(a, b, k));
  const B = { torso: 0, neck: 1, head: 2, jaw: 3, uaF: 4, faF: 5, haF: 6, uaB: 7, faB: 8, haB: 9, thF: 10, shF: 11, ftF: 12, thB: 13, shB: 14, ftB: 15, tail: 16, fanF: 17, fanB: 18, earF: 19, earB: 20, cape: 21, face: 22 }, NB = 23;
  const sides = [['F', 1], ['B', -1]];

  // ── Coqs ───────────────────────────────────────────────────────
  function bird(g, L) {
    const C = L.costume, fire = C === 'phenix', em = fire ? .13 : 0;
    // Corps et tunique
    const tunic = { valet: (x, y, z) => y < 2 ? null : y < 7 ? '#e8b93c' : y > 44 ? null : x > 12 && Math.abs(z) < 13 ? '#2a4fb0' : (Math.floor((Math.atan2(z, x) + PI) / .42) % 2 ? '#c8242f' : '#2446a8'), capitaine: (x, y, z) => y < 1 ? null : y < 7 ? '#d8202f' : y > 45 ? null : x > 14 && Math.abs(z) < 12 ? '#f4ead6' : Math.abs(z - (y - 26) * .7) < 4.5 && x > 0 ? '#d8202f' : '#24429a', royal: (x, y, z) => y < 1 ? null : y < 7 ? '#ffd54a' : y > 45 ? null : x > 13 && Math.abs(z) < 11 ? '#c21f33' : x > 9 && Math.abs(z) < 14 ? '#ffd54a' : '#2a4bb0', majeste: (x, y) => y < 7 ? null : '#7a1ea1', bandit: (x, y) => y > 1 && y < 8 ? '#7d1230' : null }[C];
    g.on(B.torso).sph(1, L.body, { seg: 40, seg2: 26, s: [32, 36, 27], p: [2, 21, 0], r: [0, 0, -.12], top: L.neck, paint: tunic, emit: em * .6, gloss: tunic ? .25 : .1 }).sph(1, tunic ? tunic(20, 30, 0) || L.neck : L.neck, { s: [21, 23, 20], p: [13, 29, 0], emit: em, gloss: .15 }).sph(1, L.body, { s: [19, 15, 21], p: [-6, 2, 0], emit: em * .5 });
    if (!tunic) for (let r = 0; r < 3; r++) for (let i = -3; i < 4; i++) { const a = i * .36, y = 38 - r * 11; g.blade(17, 5.5, .3, L.neck, L.body, { n: 3, p: [Math.cos(a) * (28 - r * 1.5) + 3, y, Math.sin(a) * (22 + r * 1.5)], r: [0, -a, -PI + .22], emit: em }); }
    if (C === 'capitaine') for (const s of [1, -1]) { g.sph(1, '#ffd54a', { s: [9, 4, 9], p: [-3, 47, s * 21], gloss: 1 }); for (let i = 0; i < 6; i++) g.cyl(1.4, 1.2, 9, '#ffc22e', { seg: 5, p: [-3 + Math.cos(i) * 7, 42, s * (22 + Math.abs(Math.sin(i)) * 6)] }); }
    if (C === 'valet' || C === 'capitaine') for (let i = 0; i < 3; i++) g.sph(2.3, '#ffd54a', { seg: 6, seg2: 5, p: [35 - Math.abs(i - 1) * 1.5, 34 - i * 9, C === 'valet' ? 0 : 7], gloss: 1 });
    if (!C) { for (const s of [1, -1]) g.box(1.4, 24, 5, s > 0 ? '#2457ff' : '#e8323f', { p: [31, 36, s * 5.5], r: [-s * .42, 0, .22] }); g.cyl(8.4, 8.4, 3, '#ffc22e', { seg: 16, p: [36.5, 22, 0], r: [0, 0, H2], gloss: 1, emit: .16 }).cyl(6, 6, 3.6, '#ffe07a', { seg: 14, p: [36.6, 22, 0], r: [0, 0, H2], gloss: 1, emit: .16 }).box(4.4, 7, 1.8, '#a8620e', { p: [36.8, 22, 0] }); }
    // Cou et collerette
    g.on(B.neck).lathe([[.1, -12], [21, -8], [19, 1], [14.5, 11], [12.5, 22], [12, 30], [.1, 34]], L.neck, { emit: em, top: lt(L.neck, .12) });
    for (let k = 0; k < 2; k++) for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + k * .28, r = 11.5 + k * 1; g.blade(21 - k * 3, 5.2, -.25, k ? lt(L.neck, .22) : L.neck, k ? L.neck : L.body, { n: 3, p: [Math.cos(a) * r, 7 + k * 9, -Math.sin(a) * r], r: [0, a, -PI + .5], emit: em, gloss: .2 }); }
    // Tête
    g.on(B.head).sph(1, L.neck, { s: [16, 16.5, 14.5], p: [0, 2, 0], emit: em, top: lt(L.neck, .1) }).cone(6.6, 21, L.beak, { seg: 7, p: [21, 1, 0], r: [0, 0, -H2 - .12], s: [.86, 1, .95], gloss: .6, top: lt(L.beak, .3) });
    for (const s of [1, -1]) {
      g.sph(1, '#dd2a36', { s: [8, 9, 5], p: [6, -1, s * 10.6] }).sph(1, L.comb, { s: [4, 8.5, 3], p: [13, -12, s * 4.4], gloss: .5 }).sph(5.3, '#ffffff', { seg: 10, seg2: 8, p: [10.6, 5.5, s * 8], emit: .16, gloss: 1 }).sph(3, L.evil ? '#c40f1f' : '#3a1c0c', { seg: 8, seg2: 7, p: [14.2, 5.3, s * 9.1], gloss: 1, emit: L.evil ? .5 : 0 }).box(9.5, 2.8, 3.4, '#1b1022', { p: [12.6, 11.2, s * 8], r: [s * .3, -s * .5, -.32] });
      if (L.glasses) { const b = s > 0 ? .86 : PI - .86; g.tor(7.7, 1.55, '#15121c', { seg: 4, seg2: 5, p: [13.2, 5, s * 8.6], r: [0, b, PI / 4], gloss: 1 }).box(20, 2.2, 1.6, '#15121c', { p: [3, 7, s * 14] }); }
    }
    if (L.glasses) g.box(2.4, 2.4, 6, '#15121c', { p: [17.6, 6.6, 0] });
    if (L.evil && !C) g.box(1, 1, 1, L.comb);
    const cockade = (x, y, z, k = 1) => { for (const s of [1, -1]) for (const [r, c, d] of [[6, '#2457ff', 0], [4.1, '#ffffff', .8], [2.1, '#ef2b3b', 1.6]]) g.cyl(r * k, r * k, 2, c, { seg: 14, p: [x, y, s * (z + d)], r: [H2, 0, 0], gloss: .4 }); };
    if (!C || C === 'valet') { const c = C ? '#c8242f' : '#2f62e8'; g.sph(1, c, { s: [20.5, 9.5, 19], p: [-4, 17.5, 0], r: [0, 0, .16], top: lt(c, .3), gloss: .25 }).cyl(15.6, 15.9, 5, dk(c, .45), { seg: 18, p: [-1, 12.4, 0], r: [0, 0, .1] }).cyl(1.5, 1.8, 6, dk(c, .3), { seg: 6, p: [-5, 27, 0] }); cockade(4, 15.5, 15.4); if (C) g.blade(38, 6, -1.5, '#ffd54a', '#ffffff', { side: 1, p: [-6, 20, 6], r: [0, 0, .55], sway: 1.4 }); }
    for (let i = 0; i < 3; i++) if (!C || C === 'valet') g.sph(1, L.comb, { s: [4.6, 5.4, 3], p: [14.5 - i * 2, 13 + i * 4.4, 0], gloss: .4 });
    if (C === 'capitaine') { g.sph(1, '#16296b', { s: [27, 13, 10], p: [-1, 18, 0], r: [0, 0, .08], top: '#2a48a8' }).box(50, 5, 21, '#16296b', { p: [-1, 13.5, 0], r: [0, 0, .08] }); for (const s of [1, -1]) for (let i = 0; i < 9; i++) { const a = i / 8 * PI; g.sph(2.2, '#ffd54a', { seg: 6, seg2: 4, p: [-1 + Math.cos(a) * 26, 15 + Math.sin(a) * 14, s * (4 + Math.sin(a) * 4)], gloss: 1 }); } cockade(5, 21, 9, 1.1); g.blade(26, 6, -1.3, '#ffffff', '#ef2b3b', { side: 1, p: [-4, 26, 0], r: [0, 0, .2], sway: 1.4 }); }
    if (C === 'royal' || C === 'majeste') { g.cyl(15, 14, 7, '#ffc22e', { seg: 16, p: [-1, 16, 0], gloss: 1, emit: .15 }).dome(12.5, '#b81d32', { p: [-1, 19, 0] }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; g.cone(4, 13, '#ffd23f', { seg: 4, p: [-1 + Math.cos(a) * 14.4, 24, Math.sin(a) * 14.4], gloss: 1, emit: .2 }).sph(2, '#fff3b0', { seg: 6, seg2: 4, p: [-1 + Math.cos(a) * 14.4, 31, Math.sin(a) * 14.4], emit: .5 }).sph(2.4, i % 2 ? '#35c6ff' : '#ff3b5c', { seg: 6, seg2: 5, p: [-1 + Math.cos(a + .45) * 14.6, 16, Math.sin(a + .45) * 14.6], emit: .8 }); } }
    if (fire) for (let i = 0; i < 6; i++) g.blade(20 + (i % 3) * 7, 6, -.9, '#ffb52e', '#ff3d1f', { side: 1, p: [9 - i * 4, 14 + (i < 3 ? i : 5 - i) * 1.4, (i % 2 - .5) * 6], r: [0, 0, .1 + i * .22], emit: .6, sway: 2.2 });
    if (C === 'bandit') { g.box(24, 7, 27, '#16121f', { p: [4, 5.5, 0] }); for (let i = 0; i < 4; i++) g.sph(1, L.comb, { s: [5, 9, 3.4], p: [9 - i * 7, 17 + (i % 2) * 3, 0] }); }
    g.on(B.jaw).cone(5, 15, dk(L.beak, .16), { seg: 6, p: [8, -1, 0], r: [0, 0, -H2 + .1], s: [.6, 1, .85] });
    // Ailes : bras charnu et éventail de rémiges
    const slv = tunic && C !== 'bandit' ? { valet: '#c8242f', capitaine: '#24429a', royal: '#2a4bb0', majeste: '#7a1ea1' }[C] : lt(L.wing, .1);
    for (const [k, s] of sides) {
      g.on(B['ua' + k]).limb(27, 11.5, 9.5, slv, { gloss: .15, emit: em }); g.on(B['fa' + k]).limb(27, 9.5, 7, lt(L.wing, .12), { emit: em });
      g.on(B['ha' + k]).sph(7.4, lt(L.wing, .2), { seg: 9, seg2: 7, emit: em }); for (let i = -1; i < 2; i++) g.blade(17, 4, .25, L.wing, L.tip, { n: 3, p: [0, -3, i * 3.4], r: [i * .2, 0, PI - .15], emit: em });
      g.on(B['fan' + k]); for (let i = 0; i < 8; i++) { const u = i / 7, al = 1.85 - 1.9 * u; g.blade(27 + u * 15, 6.4, -.35, L.wing, L.tip, { side: 1, n: 4, p: [-2, -3 - 23 * u, s * (1.5 - i * .5)], r: [s * .12, 0, PI - al], emit: em * (1 + u), sway: .5 }); } for (let i = 0; i < 5; i++) g.blade(20, 6.6, -.3, lt(L.wing, .14), L.wing, { side: 1, n: 3, p: [0, 8 - i * 7.5, s * 4], r: [s * .15, 0, PI - 1.7 + i * .16], emit: em });
      // Pattes
      g.on(B['th' + k]).limb(31, 17, 8, L.body, { bulge: .1, emit: em * .5 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; g.blade(13, 4.4, -.2, L.body, dk(L.body, .3), { n: 2, p: [Math.cos(a) * 9.5, -19, -Math.sin(a) * 9.5], r: [0, a, -PI + .35] }); }
      g.on(B['sh' + k]).limb(31, 4.6, 3.9, L.leg, { bulge: 0, gloss: .4 }); for (let i = 1; i < 5; i++) g.tor(4.7, .8, dk(L.leg, .3), { seg: 8, seg2: 4, p: [0, -i * 6, 0], r: [H2, 0, 0] });
      g.on(B['ft' + k]); for (const a of [-.52, 0, .52, PI]) { const l = a === PI ? 11 : 20; g.limb(l, 4.3, 3, L.leg, { bulge: 0, p: [0, 4, 0], r: [0, a, H2 - .08], gloss: .4 }).cone(2.8, 8, '#3a2430', { seg: 5, p: [Math.cos(a) * (l + 4), 2.6, -Math.sin(a) * (l + 4)], r: [0, a, -H2 - .25] }); }
    }
    // Panache
    g.on(B.tail); for (let i = 0; i < 9; i++) { const u = i / 8, c = L.tail[i % L.tail.length]; for (const s of i % 2 ? [1, -1] : [0]) g.blade(68 - Math.abs(u - .4) * 30, 9.5, -1.55 - u * .35, dk(c, .1), lt(c, .28), { side: 1, n: 7, p: [0, 0, s * (4 + u * 5)], r: [s * (.28 + u * .16), 0, .05 + u * 1.45], emit: fire ? .42 : .03, gloss: .7, sway: 1.8 }); }
    if (C === 'royal' || C === 'majeste') cape(g, C === 'royal' ? '#233f9e' : '#6a1793', 82); if (C === 'capitaine') cape(g, '#1c3580', 46);
  }
  /** Cape souple, bordée d'hermine. */
  function cape(g, col, len) {
    g.on(B.cape); const nx = 7, ny = 7, P = (i, j) => { const u = i / nx * 2 - 1, v = j / ny; return [-24 - v * 13 - (1 - u * u) * 9 - Math.cos(u * 9) * 2 * v, 2 - v * len, u * (19 + v * 13)]; };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const e = j === ny - 1 || i === 0 || i === nx - 1; g.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), len > 60 && e ? '#fff6e6' : j % 3 === 1 && i % 3 === 1 ? '#ffd54a' : col, { sway: j * .8, gloss: .3 }); }
    g.tor(20, 4, len > 60 ? '#fff6e6' : '#ffd54a', { seg: 14, seg2: 5, p: [-4, 1, 0], r: [H2, 0, 0], s: [1.1, 1, 1] });
  }

  // ── Bêtes ──────────────────────────────────────────────────────
  function beast(g, A) {
    const S = A.spec, [sh, wa, hi] = S.b, T = S.torso, W = A.wear, fur = A.fur, far = dk(fur, .12), cl = A.cloth;
    const r = y => { const t = y / T; return t < .4 ? lerp(hi, wa, smooth(t / .4)) : lerp(wa, sh, smooth((t - .4) / .45)); }, smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
    const paint = (x, y, z) => {
      const w = Math.abs(z) / r(clamp(y, 0, T)), front = x > 0;
      if ((W === 'vest' || W === 'jacket') && !(front && w < .34) && y > -2) return front && w < .46 ? A.trim : cl;
      if (W === 'straps' && Math.abs(Math.abs(z) - (y / T) * sh * .72) < 4.2 && y > 0) return cl; if (W === 'straps' && y > -3 && y < 5) return cl;
      if (W === 'shorts' && y < T * .24) return y > T * .1 ? A.trim : cl; if (W === 'harness' && y > T * .55 && y < T * .78) return y > T * .72 || y < T * .6 ? A.trim : cl;
      if (front && w < .62 && y > -4 && y < T * .92) return A.belly; if (A.stripes && !front && Math.floor((y + 50) / 7) % 2) return A.dark; return null;
    };
    const prof = [[.1, -13], [hi * .72, -10], [hi * .94, -5]]; for (let i = 0; i <= 14; i++) prof.push([r(T * i / 16), T * i / 16]); prof.push([sh * .86, T * .97], [sh * .45, T + 8], [.1, T + 10]);
    g.on(B.torso).lathe(prof, fur, { seg: 40, s: [.84, 1, 1.02], paint, gloss: .08 });
    for (const s of [1, -1]) g.sph(1, W === 'vest' || W === 'jacket' ? cl : fur, { s: [sh * .36, sh * .36, sh * .4], p: [2, T * .86, s * sh * .88] });
    if (W === 'straps') g.sph(5.5, '#d5dae6', { p: [sh * .84, T * .42, 0], gloss: 1 }); if (W !== 'scarf' && W !== 'collar' && W !== 'straps' && W !== 'shorts') g.cyl(hi * 1.04, hi * 1.04, 6, dk(cl, .4), { seg: 18, p: [0, 1, 0], s: [.84, 1, 1.02] }).box(3, 8, 9, '#ffcf3f', { p: [hi * .88, 1, 0], gloss: 1 });
    if (A.scutes || A.mane) for (let i = 0; i < 7; i++) g.cone(A.mane ? 7 : 5, A.mane ? 17 : 12, A.dark, { seg: 4, p: [-r(T * i / 7) * .8, T * i / 7 + 2, 0], r: [0, 0, .9] });
    if (A.back) g.sph(1, A.back, { s: [sh * .5, T * .42, sh * .72], p: [-sh * .46, T * .5, 0] });
    if (W === 'scarf') { g.tor(sh * .56, 6, cl, { seg: 14, seg2: 7, p: [0, T + 4, 0], r: [H2, 0, 0], s: [1, 1.1, 1] }); for (let i = 0; i < 2; i++) g.blade(38 - i * 8, 6.5, -.7, cl, dk(cl, .3), { p: [-sh * .5, T + 3, i * 7 - 3], r: [0, 0, 1.75 + i * .25], sway: 3.2, n: 5 }); }
    if (W === 'collar') { g.tor(sh * .5, 5.6, cl, { seg: 14, seg2: 7, p: [1, T + 6, 0], r: [H2, 0, 0], s: [1, 1.12, 1] }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; g.cone(3, 9, '#e6ebf5', { seg: 5, p: [1 + Math.cos(a) * (sh * .5 + 7), T + 6, Math.sin(a) * (sh * .56 + 7)], r: [0, -a, -H2], gloss: 1 }); } g.sph(5.5, '#ffcf3f', { p: [sh * .62, T - 4, 0], gloss: 1 }); }
    g.on(B.neck).cyl(13 * S.hs, 15 * S.hs, 1, far, { seg: 12, p: [0, .5, 0] });
    // Membres
    const slv = W === 'jacket' ? cl : fur, low = W === 'jacket' ? cl : A.socks ? A.dark : fur, pant = W === 'shorts' ? cl : fur, shin = A.socks ? A.dark : fur, skin = A.skin || (A.muz === 'monkey' ? A.belly : A.socks ? A.dark : fur);
    for (const [k, s] of sides) {
      const ar = S.ar, lr = S.lr, h = S.hand, f = S.foot * lr[2] / 7.5; g.on(B['ua' + k]).limb(S.arm * .5, ar[0] * 1.12, ar[1], slv, { bulge: .2 }); g.on(B['fa' + k]).limb(S.arm * .5, ar[1] * 1.05, ar[2], low, { bulge: .2 }); if (A.stripes) for (let i = 0; i < 3; i++) g.tor(ar[1] * 1.03, 1.6, A.dark, { seg: 10, seg2: 4, p: [0, -6 - i * 8, 0], r: [H2, 0, 0] });
      g.on(B['ha' + k]);
      if (A.gloves) g.sph(1, A.gloves, { s: [h * 1.2, h * 1.35, h * 1.15], p: [0, -h * .5, 0], gloss: .9, top: lt(A.gloves, .2) }).sph(1, A.gloves, { s: [h * .5, h * .7, h * .5], p: [h * .9, -h * .1, 0], gloss: .9 }).cyl(h * .85, h * .9, h * .7, '#fff6e2', { p: [0, h * .7, 0] });
      else { g.sph(1, skin, { s: [h * .92, h * 1.05, h * .92], p: [0, -h * .25, 0], top: lt(skin, .1) }); for (let i = -1; i < 2; i++) { g.sph(1, lt(skin, .06), { seg: 7, seg2: 6, s: [h * .34, h * .55, h * .32], p: [h * .3, -h * .95, i * h * .52] }); if (A.claws) g.cone(h * .19, h * .85, '#fff8e6', { seg: 5, p: [h * .42, -h * 1.6, i * h * .52], r: [PI, 0, .25], gloss: .8 }); } g.sph(1, skin, { seg: 7, seg2: 6, s: [h * .36, h * .6, h * .34], p: [h * .72, -h * .2, -s * h * .4], r: [0, 0, -.5] }); }
      g.on(B['th' + k]).limb(S.leg * S.thigh, lr[0] * 1.12, lr[1], pant, { bulge: .12 }); g.on(B['sh' + k]).limb(S.leg * (1.02 - S.thigh), lr[1], lr[2], shin, { bulge: .15 });
      g.on(B['ft' + k]).sph(1, shin, { s: [16 * f, 8.5 * f, 10.5 * f], p: [6 * f, 6 * f, 0], top: lt(shin, .12) }); for (let i = -1; i < 2; i++) g.sph(1, lt(shin, .08), { seg: 7, seg2: 5, s: [6 * f, 5 * f, 4 * f], p: [19 * f, 4.4 * f, i * 6.4 * f] });
    }
    head(g, A); tail(g, A);
  }
  function head(g, A) {
    const hs = A.spec.hs, k = A.muz, fur = A.fur, P = (x, y, z) => [x * hs, (y + 5) * hs, z * hs], q = v => v.map(n => n * hs), sp = (x, y, z, a, b, c, col, o = {}) => g.sph(1, col, { p: P(x, y, z), s: q([a, b, c]), ...o });
    const long = { cat: 7, bull: 11, rat: 17, fox: 17, boar: 15, bear: 12, rabbit: 6, croc: 32, bovine: 14, monkey: 6 }[k] || 8, w = { cat: 9.5, bull: 13, rat: 7.5, fox: 7.5, boar: 11, bear: 10.5, rabbit: 9, croc: 11, bovine: 12.5, monkey: 13 }[k] || 9, mc = ['cat', 'fox', 'bull', 'bear', 'rabbit', 'bovine'].includes(k) ? A.belly : k === 'monkey' ? (A.skin || A.belly) : k === 'boar' ? lt(fur, .14) : fur;
    g.on(B.head); sp(0, 0, 0, 20, k === 'bull' ? 18 : 19, 18.5, fur, { top: lt(fur, .1), seg: 18, seg2: 13 });
    if (['cat', 'fox', 'round'].includes(A.ear)) for (const s of [1, -1]) for (let i = 0; i < 3; i++) g.cone(5 * hs, 13 * hs, k === 'fox' ? A.belly : fur, { seg: 4, p: P(-1 + i * 2, -5 - i * 4, s * (17 - i * 2)), r: [s * (1.9 + i * .3), 0, 0] });
    // Museau
    if (k === 'monkey') { sp(8, 1, 0, 14, 14, 14, mc); sp(14, -6, 0, 9, 8, 11, mc, { top: lt(mc, .1) }); for (const s of [1, -1]) sp(21.8, -2.6, s * 2.4, 1.5, 1.1, 1, '#1b1022'); }
    else if (k === 'croc') { g.box(40 * hs, 9 * hs, 19 * hs, fur, { p: P(26, -1, 0), top: lt(fur, .15) }); sp(45, 2, 0, 7, 6, 9, fur); for (const s of [1, -1]) { sp(48, 6.5, s * 3.6, 2.4, 2, 2, A.dark); for (let i = 0; i < 6; i++) g.cone(2.1 * hs, 7 * hs, '#fffbe9', { seg: 4, p: P(16 + i * 5.6, -7.5, s * 8.6), r: [PI, 0, 0] }); sp(4, 14, s * 8, 8, 7.5, 7, fur); } }
    else { sp(9 + long * .42, -4, 0, 9 + long * .58, w * .82, w, mc, { top: lt(mc, .12) }); if (k === 'boar') { g.cyl(6.5 * hs, 7.5 * hs, 5 * hs, '#d7917f', { seg: 12, p: P(16 + long * .9, -2, 0), r: [0, 0, H2] }); for (const s of [1, -1]) { sp(19 + long * .9, -2, s * 2.6, 1, 2, 1.4, '#1b1022'); g.cone(2.6 * hs, 15 * hs, '#fff4d4', { seg: 5, p: P(17, -3, s * 11), r: [s * .35, 0, -.25], gloss: .7 }); } } else if (k === 'bovine') { sp(25, -3, 0, 7, 8, 11, '#e0a48e'); for (const s of [1, -1]) sp(31, -2, s * 4.4, 1.6, 2.4, 1.8, '#1b1022'); g.tor(6 * hs, 1.3 * hs, '#ffcf3f', { p: P(31, -9, 0), r: [0, H2, 0], gloss: 1, emit: .2 }); } else sp(17 + long * .95, k === 'cat' ? -1 : 0, 0, k === 'bull' ? 5 : 3.8, k === 'bull' ? 4 : 3.1, k === 'bull' ? 5.4 : 4, k === 'cat' || k === 'rabbit' ? '#ef8d9b' : k === 'rat' ? '#ff9fb0' : '#231520', { gloss: 1 }); if (k === 'rat' || k === 'rabbit') g.box(2.4 * hs, 8 * hs, 6.4 * hs, '#fffbe0', { p: P(12 + long, -13, 0) }); if (k === 'bull') for (const s of [1, -1]) { sp(14, -7, s * 7.5, 9, 9, 7, mc); g.cone(2.4 * hs, 9 * hs, '#fffbe9', { seg: 5, p: P(20, -8, s * 6) }); } if (k === 'cat' || k === 'rat') for (const s of [1, -1]) for (let i = 0; i < 3; i++) g.box(.7 * hs, .7 * hs, 17 * hs, '#ffffff', { p: P(13 + long * .4, -4 - i * 2.2, s * 15), r: [s * (.15 - i * .16), s * .3, 0], emit: .1 }); }
    if (A.mask) for (const s of [1, -1]) sp(11, 3, s * 9, 9, 6.5, 8.5, A.dark); if (A.patch) sp(8, 4, 9, 11, 10.5, 10, A.dark); if (A.scar) g.box(1.6 * hs, 17 * hs, 1.8 * hs, '#e9b48b', { p: P(17.5, 5, 9.5), r: [.3, 0, .15] });
    // Regard de combattant
    for (const s of [1, -1]) { const x = k === 'croc' ? 9 : 13.5, y = k === 'croc' ? 14 : 5, z = k === 'croc' ? 10.5 : 8.6; sp(x, y, s * z, 5.6, 6, 5.6, '#fffdf5', { emit: .18, gloss: 1, seg: 11, seg2: 9 }); sp(x + 3.3, y, s * (z + 1.1), 3.3, 3.8, 3.3, A.eye, { emit: .5, gloss: 1, seg: 9, seg2: 7 }); sp(x + 5.3, y, s * (z + 1.7), A.slit ? 1.2 : 1.9, A.slit ? 3 : 2, A.slit ? 1 : 1.9, '#120a18', { seg: 7, seg2: 6 }); g.box(12 * hs, 3.6 * hs, 5.4 * hs, dk(fur, .55), { p: P(x + 1.6, y + 6, s * z), r: [s * .34, -s * .42, -.3] }); }
    if (A.tufthead) for (let i = 0; i < 5; i++) g.cone(4 * hs, 16 * hs, lt(fur, .14), { seg: 4, p: P(-8 + i * 4, 21, (i % 2 - .5) * 7), r: [(i % 2 - .5) * .5, 0, .4 - i * .15] });
    if (A.wear === 'cap') { g.dome(20 * hs, cl2(A), { p: P(-1, 6, 0), s: [1.02, .92, .98], top: lt(A.cloth, .2) }).cyl(13 * hs, 13 * hs, 2.6 * hs, dk(A.cloth, .3), { seg: 14, p: P(-17, 8, 0), s: [1.2, 1, 1] }).sph(2.4 * hs, '#fff', { p: P(-1, 25, 0) }); } if (A.wear === 'vest') g.tor(18.6 * hs, 2.8 * hs, A.trim, { seg: 18, p: P(0, 9, 0), r: [H2 - .12, 0, 0] });
    g.on(B.jaw); const jl = k === 'croc' ? 38 : 10 + long * .8, jw = k === 'croc' ? 8 : w * .78; if (k === 'croc') { g.box(jl * hs, 4.5 * hs, 16 * hs, A.belly, { p: q([jl * .5 + 2, -3, 0]) }).box(jl * .86 * hs, 1.2 * hs, 12 * hs, '#e2566a', { p: q([jl * .5, -.4, 0]) }); for (const s of [1, -1]) for (let i = 0; i < 5; i++) g.cone(1.7 * hs, 5.5 * hs, '#fffbe9', { seg: 4, p: q([12 + i * 5.6, 1.6, s * 7]) }); } else g.sph(1, dk(mc, .1), { p: q([jl * .5, -2.5, 0]), s: q([jl * .62, 3.8, jw]) }).sph(1, '#b32642', { p: q([jl * .48, .2, 0]), s: q([jl * .48, 1.6, jw * .7]) });
    // Oreilles, cornes
    for (const [n, s] of [['earF', 1], ['earB', -1]]) {
      g.on(B[n]); const E = A.ear, col = A.fur, inn = '#e39aa3';
      if (E === 'cat' || E === 'fox') { const h = E === 'fox' ? 29 : 23; g.cone(12 * hs, h * hs, col, { seg: 4, p: q([0, h * .42, 0]), s: [.6, 1, 1.05], top: E === 'fox' ? A.dark : lt(col, .1) }).cone(8 * hs, h * .7 * hs, E === 'fox' ? '#fff3e0' : inn, { seg: 4, p: q([3, h * .34, 0]), s: [.5, 1, 1] }); }
      else if (E === 'dog') g.sph(1, A.dark, { s: q([6, 14, 8.5]), p: q([-2, -4, s * 5]), r: [-s * .5, 0, .2] }); else if (E === 'rabbit') g.sph(1, col, { s: q([5, 25, 8]), p: q([-2, 24, 0]), top: '#ffffff' }).sph(1, '#f2a0b4', { s: q([3, 20, 5]), p: q([1.4, 23, 0]) });
      else if (E === 'bull') g.sph(1, col, { s: q([5, 5, 12]), p: q([-3, -5, s * 9]) }).tube([[0, 0, 0], [-2, 5, s * 9], [2, 14, s * 15], [11, 24, s * 14], [21, 30, s * 9]].map(q), 0, 0, t => t > .7 ? '#fffbe8' : mx('#b8a07a', '#fffbe8', t), { rad: t => (7 * (1 - t) + .5) * hs, gloss: .8 });
      else if (E !== 'croc') { const r = E === 'rat' ? 14 : E === 'monkey' ? 9.5 : E === 'boar' ? 8 : 9.5; g.sph(1, col, { s: q([4, r, r]), p: q([0, 4, 0]) }).sph(1, E === 'monkey' ? (A.skin || A.belly) : E === 'round' ? dk(col, .35) : inn, { s: q([3, r * .66, r * .66]), p: q([2.4, 4, 0]) }); }
    }
  }
  const cl2 = A => A.cloth;
  function tail(g, A) {
    const k = A.tail; if (!k) return; g.on(B.tail); const n = 12, bez = (p, f = 1) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [3 * u * u * t * p[0] + 3 * u * t * t * p[2] + t * t * t * p[4], -(3 * u * u * t * p[1] + 3 * u * t * t * p[3] + t * t * t * p[5]), Math.sin(t * 3) * 6 * f]; });
    if (k === 'long') g.tube(bez([-34, 22, -58, -22, -38, -62]), 6.5, 4.5, (t, i) => A.stripes && i % 3 === 0 ? A.dark : A.fur, { sway: 3 }); if (k === 'curl') g.tube(bez([-40, 28, -66, -46, -26, -50]), 6, 4.5, A.fur, { sway: 3 }); if (k === 'rat') g.tube(bez([-24, 34, -48, 38, -72, 14]), 5, 1.4, '#e7a3ad', { sway: 4 });
    if (k === 'bush') g.tube(bez([-26, 20, -50, 8, -56, -42]), 0, 0, t => t > .68 ? A.belly : A.fur, { rad: t => 6 + Math.sin(t * PI) * 12, seg: 9, sway: 3 }); if (k === 'ring') g.tube(bez([-24, 22, -46, 12, -52, -32]), 0, 0, (t, i) => i % 4 < 2 ? A.fur : A.dark, { rad: t => 7 + Math.sin(t * PI) * 6, seg: 9, sway: 3 });
    if (k === 'stub') g.sph(1, A.fur, { s: [8, 9, 7], p: [-5, 4, 0] }); if (k === 'puff') g.sph(11, '#ffffff', { p: [-5, 3, 0] }); if (k === 'croc') { const p = bez([-30, 26, -60, 34, -96, 24], 1.6); g.tube(p, 17, 3, A.fur, { seg: 9 }); for (let i = 1; i < 10; i++) g.cone(5 - i * .3, 13 - i * .8, A.dark, { seg: 4, p: [p[i][0], p[i][1] + 16 * (1 - i / 11), p[i][2]] }); }
    if (k === 'rope') { g.tube(bez([-14, 18, -22, 34, -24, 52]), 4, 2.5, A.fur, { sway: 3 }); g.cone(6, 16, A.dark, { seg: 6, p: [-24, -58, 0], r: [PI, 0, 0], sway: 3 }); }
  }

  // ── Montage : os, matières, fantômes ───────────────────────────
  const cache = {}, ID = Array.from({ length: NB }, () => new THREE.Matrix4());
  const isBird = f => !!f.bird;
  function geoOf(f) { return cache[f.art] ||= (() => { const g = new Geo(); isBird(f) ? bird(g, window.CFBird.LOOKS[f.art]) : beast(g, window.CFBeast.BEASTS[f.art]); return g.build(); })(); }
  function skin(geo, mat) { const m = new THREE.SkinnedMesh(geo, mat), bones = ID.map(() => new THREE.Bone()); m.add(...bones); m.frustumCulled = false; m.bind(new THREE.Skeleton(bones, ID.map(q => q.clone())), new THREE.Matrix4()); return m; }
  function make(f) { const root = new THREE.Group(), body = new THREE.Group(), m = skin(geoOf(f), MAT2); m.castShadow = true; m.receiveShadow = false; body.add(m); root.add(body); root.userData = { f, m, body, bones: m.skeleton.bones, ang: 0, ear: 0 }; return root; }
  function setMat(R, mat) { const m = R.userData.m; if (m.material !== mat) m.material = mat; }

  const Z = new THREE.Vector3(0, 0, 1), X = new THREE.Vector3(1, 0, 0), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  /** Os tendu de A vers B : l'os pointe vers le bas dans son repère. */
  function seg(b, a, za, c, zc, len) { const dx = c.x - a.x, dy = -(c.y - a.y), dz = zc - za, l = Math.hypot(dx, dy, dz) || 1; b.position.set(a.x, -a.y, za); qa.setFromAxisAngle(Z, Math.atan2(dx, -dy)); qb.setFromAxisAngle(X, -Math.asin(clamp(dz / l, -1, 1))); b.quaternion.copy(qa).multiply(qb); b.scale.set(1, l / len, 1); }
  /** Applique une pose du moteur au modèle. */
  function pose(R, p, st) {
    const u = R.userData, b = u.bones, f = u.f, S = f.spec, bd = isBird(f), j = window.CFRig.solve(S, p), hs = S.hs || 1, wz = bd ? 21 : S.b[0] * .92, hz = bd ? 12 : S.b[2] * .56;
    const T = b[B.torso]; T.position.set(j.hip.x, -j.hip.y, 0); T.rotation.set(0, 0, -j.t);
    const n = b[B.neck], dx = j.head.x - j.chest.x, dy = j.chest.y - j.head.y, nl = Math.hypot(dx, dy); n.position.set(j.chest.x, -j.chest.y, 0); n.rotation.set(0, 0, -Math.atan2(dx, dy)); n.scale.set(1, bd ? nl / 27 : nl + 6 * hs, 1);
    const h = b[B.head]; h.position.set(j.head.x, -j.head.y + (bd ? 4 : 0), 0); h.rotation.set(0, 0, -j.ha); u.ear = lerp(u.ear, st.sway, .2);
    const put = (k, x, y, z, rz, rx = 0) => { const q = b[B[k]]; qa.setFromAxisAngle(Z, -j.ha); q.position.set(x, y, z).applyQuaternion(qa).add(h.position); q.rotation.set(rx, 0, -j.ha + rz); };
    if (bd) put('jaw', 13, -3, 0, -p.m * .75); else put('jaw', 5 * hs, (5 - 9) * hs, 0, -p.m * .62);
    if (!bd) { const E = window.CFBeast.BEASTS[f.art].ear, tw = Math.sin(st.time * 2.6) * .05 + u.ear * .6, [ex, ey, ez] = E === 'monkey' || E === 'boar' ? [-3, 6, 18] : E === 'dog' ? [-3, 19, 14] : E === 'bull' ? [-2, 18, 12] : E === 'rabbit' ? [-5, 19, 9] : [-5, 21, 12]; for (const [k, s] of [['earF', 1], ['earB', -1]]) put(k, ex * hs, ey * hs, s * ez * hs, tw + .12, s * (E === 'rabbit' ? .16 : E === 'monkey' ? .5 : .32)); }
    const arm = S.arm * .5, el = bd ? 9 : 7, thl = S.leg * S.thigh, shl = S.leg * (1.02 - S.thigh), fl = bd ? 0 : 6 * S.foot;
    for (const [k, s, sh, e, hd, hip, kn, ft, ang] of [['F', 1, j.sf, j.ef, j.hf, j.lf, j.kf, j.ff, p.ft], ['B', -1, j.sb, j.eb, j.hb, j.lb, j.kb, j.fb, p.gt]]) {
      const zs = s * wz, ze = s * (wz + el), zh = s * wz * .62; seg(b[B['ua' + k]], sh, zs, e, ze, arm); seg(b[B['fa' + k]], e, ze, hd, zh, arm); const fa = b[B['fa' + k]], ha = b[B['ha' + k]]; ha.position.set(hd.x, -hd.y, zh); ha.quaternion.copy(fa.quaternion);
      const fan = b[B['fan' + k]], w = clamp(p.w, 0, 1.1); fan.position.copy(fa.position); qa.setFromAxisAngle(Z, -(1 - w) * .75); fan.quaternion.copy(fa.quaternion).multiply(qa); fan.scale.set(.62 + w * .5, .72 + w * .34, 1);
      const z1 = s * hz, z2 = s * (hz + 3); seg(b[B['th' + k]], hip, z1, kn, z2, thl); seg(b[B['sh' + k]], kn, z2, { x: ft.x, y: ft.y - fl }, z2, shl); const F = b[B['ft' + k]]; F.position.set(ft.x, -ft.y, z2); F.rotation.set(0, -s * .12, -ang);
    }
    const t = b[B.tail], c = Math.cos(j.t), s = Math.sin(j.t), tx = bd ? -21 : -S.b[2] * .62, ty = bd ? 15 : 6; t.position.set(j.hip.x + tx * c + ty * s, -j.hip.y - tx * s + ty * c, 0); t.rotation.set(0, Math.sin(st.time * 3) * .06, -j.t * .5 + p.tl * (bd ? .35 : .5) + u.ear * .35 + Math.sin(st.time * 2.4) * .03);
    const cp = b[B.cape]; cp.position.set(j.chest.x, -j.chest.y, 0); cp.rotation.set(0, 0, -j.t * .35 - clamp(st.sway, -.4, 1.2) * .55 - .06);
    return j;
  }
  function copyPose(from, to) { const a = from.userData.bones, b = to.skeleton.bones; for (let i = 0; i < NB; i++) { b[i].position.copy(a[i].position); b[i].quaternion.copy(a[i].quaternion); b[i].scale.copy(a[i].scale); } }

  // ── Objets et projectiles (en unités) ──────────────────────────
  const OBJ = {
    corn(g) { g.sph(1, '#ffcf2e', { s: [.17, .4, .17], p: [0, .1, 0], emit: .25 }); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = -.2 + i / 26 * .6, r = .17 * Math.sqrt(Math.max(0, 1 - Math.pow((y - .1) / .42, 2))); g.sph(.045, i % 3 ? '#ffd84a' : '#ffb81e', { seg: 5, seg2: 4, p: [Math.cos(a) * r, y, Math.sin(a) * r], emit: .3 }); } for (let i = 0; i < 4; i++) g.blade(.62, .13, .7, '#3fae4a', '#8fe06a', { n: 4, p: [0, -.36, 0], r: [0, i * H2, -.28] }); },
    eggs(g) { for (const [x, z, c] of [[-.17, .06, '#fff3dc'], [.17, .06, '#ffe2b8'], [0, -.13, '#ffffff']]) g.sph(1, c, { s: [.16, .22, .16], p: [x, .1, z], gloss: .8, emit: .12 }).tor(.15, .025, '#e0263a', { p: [x, .08, z], r: [H2, 0, 0], seg2: 4, emit: .2 }); g.tor(.32, .09, '#b98a3c', { p: [0, -.08, 0], r: [H2, 0, 0], jit: .04 }).cyl(.3, .2, .12, '#8a6228', { p: [0, -.14, 0] }); },
    egg(g) { g.sph(1, '#fff3dc', { s: [.22, .29, .22], gloss: .8, emit: .15 }).tor(.215, .03, '#e0263a', { r: [H2, 0, 0], emit: .5 }); },
    sword(g) { g.box(.95, .13, .045, '#eaf4ff', { p: [.32, 0, 0], emit: .5, gloss: 1 }).cone(.092, .26, '#eaf4ff', { seg: 4, p: [.92, 0, 0], r: [0, 0, -H2], s: [.7, 1, .34], emit: .5 }).box(.08, .42, .12, '#ffcf3f', { p: [-.17, 0, 0], gloss: 1, emit: .15 }).cyl(.045, .05, .3, '#8a2436', { p: [-.35, 0, 0], r: [0, 0, H2] }).sph(.075, '#ffcf3f', { p: [-.52, 0, 0], gloss: 1 }); },
    pistol(g) { g.box(.62, .14, .11, '#5b6680', { p: [.18, .1, 0], gloss: 1, top: '#aeb9d4' }).cyl(.04, .04, .1, '#1b1f2c', { p: [.5, .11, 0], r: [0, 0, H2] }).box(.16, .36, .1, '#7a4426', { p: [-.05, -.1, 0], r: [0, 0, -.2] }).tor(.09, .018, '#5b6680', { p: [.12, -.02, 0], gloss: 1 }).box(.05, .05, .05, '#ff4f4f', { p: [.44, .19, 0], emit: 1.5 }); },
    bolt(g) { const o = { emit: 1.2 }, c = '#ffe14a', z = .07; for (const s of [1, -1]) { const P = [[.05, .48], [-.24, -.02], [-.03, -.02], [-.12, -.5], [.25, .1], [.03, .1], [.2, .48]].map(p => [p[0], p[1], s * z]); g.quad(P[0], P[1], P[5], P[6], c, o).tri(P[1], P[2], P[5], c, o).tri(P[2], P[3], P[4], c, o).tri(P[2], P[4], P[5], c, o); } },
    storm(g) { for (let i = 0; i < 6; i++) g.tor(.07 + i * .055, .035, i % 2 ? '#bfe8ff' : '#7fc4ff', { seg: 14, seg2: 5, p: [Math.sin(i) * .04, -.34 + i * .14, 0], r: [H2 + .1, 0, 0], emit: .7 }); },
    plume(g) { g.blade(.72, .11, .35, '#ffb04a', '#a8481c', { side: 1, p: [-.36, 0, 0], r: [0, 0, -H2], emit: .35 }); }, carte(g) { g.box(.36, .52, .03, '#fffaf0', { emit: .25 }).box(.17, .17, .05, '#e0263a', { r: [0, 0, PI / 4], emit: .6 }); },
    boulet(g) { g.sph(.28, '#2c3040', { gloss: 1 }).sph(.06, '#ff9a2f', { p: [-.25, .12, 0], emit: 2.5 }); }, couronne(g) { g.cyl(.32, .28, .15, '#ffc22e', { seg: 14, emit: .5, gloss: 1 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.cone(.09, .26, '#ffd23f', { seg: 4, p: [Math.cos(a) * .3, .18, Math.sin(a) * .3], emit: .7 }).sph(.045, i % 2 ? '#35c6ff' : '#ff3b5c', { seg: 6, seg2: 4, p: [Math.cos(a) * .32, 0, Math.sin(a) * .32], emit: 1.4 }); } },
    feu(g) { g.ico(.3, '#ffdf7a', { det: 1, emit: 1.9 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; g.cone(.13, .62, '#ff6a14', { seg: 5, p: [-.26, Math.sin(a) * .16, Math.cos(a) * .16], r: [0, 0, H2], emit: 1.5, sway: .03 }); } }, orbe(g) { g.sph(.26, '#ffe9a0', { emit: 2 }).tor(.36, .035, '#ffd23f', { r: [1, .4, 0], emit: 1.6 }); },
    poils(g) { g.ico(.22, '#7a86a3', { det: 1, jit: .12 }); }, ouaf(g) { for (let i = 0; i < 3; i++) g.tor(.5 + i * .12, .06, i ? '#ffb03a' : '#fff3d0', { arc: 1.9, p: [-.3 - i * .22, 0, 0], r: [0, 0, -.95], emit: 1.3 }); }, banane(g) { g.tube([[-.32, .14, 0], [-.2, -.03, 0], [0, -.1, 0], [.2, -.03, 0], [.32, .14, 0]], 0, 0, '#ffe13a', { rad: t => .035 + Math.sin(t * PI) * .075, emit: .35 }); },
    onde(g) { for (let i = 0; i < 4; i++) g.cone(.2 - i * .03, 1 - i * .2, '#ffc46a', { seg: 4, p: [-i * .32, .42 - i * .09, (i % 2 - .5) * .3], emit: 1.1 }); }, epee(g) { OBJ.sword(g); }, balle(g) { g.sph(1, '#ffe08a', { s: [.2, .08, .08], emit: 3 }).cone(.06, .9, '#ff9a2f', { seg: 5, p: [-.5, 0, 0], r: [0, 0, H2], emit: 1.4 }); },
    carotte(g) { g.cone(.13, .66, '#ff8a2f', { seg: 8, p: [.1, 0, 0], r: [0, 0, -H2], emit: .2 }); for (let i = -1; i < 2; i++) g.blade(.3, .06, 0, '#4fc35a', '#9cf07a', { n: 2, p: [-.22, 0, 0], r: [0, 0, H2 + i * .4] }); }, dentier(g) { for (const s of [1, -1]) { g.tor(.26, .08, '#ff8f9c', { arc: PI, p: [0, s * .1, 0], r: [H2, 0, -H2] }); for (let i = 0; i < 6; i++) { const a = -H2 + (i + .5) / 6 * PI; g.box(.08, .13, .09, '#fffdf0', { p: [Math.cos(a) * .27, s * .03, Math.sin(a) * .27], emit: .2 }); } } },
    vague(g) { g.cyl(1.3, 1.3, 1.6, '#2f9ab8', { seg: 14, p: [0, .1, 0], r: [H2, 0, 0], top: '#c9fff6', emit: .15 }); }, molosse(g) { const c = '#ff9a3a', o = { emit: .5 }; g.sph(1, c, { s: [.62, .32, .3], p: [0, .66, 0], ...o }).sph(1, c, { s: [.3, .28, .27], p: [.66, .86, 0], ...o }).box(.32, .16, .22, '#ffd08a', { p: [.92, .8, 0], ...o }); for (const s of [1, -1]) { g.sph(.06, '#fff', { p: [.84, .97, s * .14], emit: 2 }).cone(.1, .26, '#a84a14', { seg: 4, p: [.5, 1.12, s * .17] }); for (const x of [-.4, .4]) g.limb(.5, .11, .08, c, { p: [x, .5, s * .2], r: [0, 0, x > 0 ? .6 : -.6], ...o }); } }
  };
  const objGeo = k => cache['o_' + k] ||= (() => { const g = new Geo(); (OBJ[k] || OBJ.poils)(g); return g.build(); })();
  const obj = k => { const m = new THREE.Mesh(objGeo(k), MAT2); m.frustumCulled = false; m.castShadow = true; return m; };
  Object.assign(window.C3, { B, make, pose, copyPose, setMat, geoOf, skin, obj, OBJ });
})();
