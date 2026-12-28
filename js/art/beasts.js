/* Les adversaires : matou, molosse, singe, éléphant, chef… et la faune de la rue. */
(() => {
  'use strict';
  const R = window.CFRig, { TAU, INK, lerp, lit, dim, lin, ball, pen, ell, poly, smooth, line, limb, tuft, capsule, tube } = R;

  // ── Œil commun ─────────────────────────────────────────────────
  /** mood : 0 concentré · 1 touché · 2 K.O. · 3 joyeux · 4 furieux */
  function eye(c, x, y, r, o = {}) {
    const m = o.mood || 0;
    if (m === 1) { line(c, [x - r, y - r * .6, x + r * .5, y, x - r, y + r * .6], INK, 2.6); return; }
    if (m === 2) { line(c, [x - r * .8, y - r * .8, x + r * .8, y + r * .8], INK, 2.8); line(c, [x + r * .8, y - r * .8, x - r * .8, y + r * .8], INK, 2.8); return; }
    if (m === 3) { c.beginPath(); c.arc(x, y + r * .35, r * .95, Math.PI * 1.12, Math.PI * 1.88); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); return; }
    if (o.blink > .5) { line(c, [x - r, y, x + r, y + 1], INK, 2.4); return; }
    ell(c, x, y, r, r * 1.06); pen(c, o.white || '#fffdf5', 1.9);
    c.save(); ell(c, x, y, r, r * 1.06); c.clip();
    ell(c, x + r * .3, y + r * .05, r * .62, r * .7); c.fillStyle = o.iris || '#6b3a14'; c.fill();
    ell(c, x + r * .36, y + r * .05, o.slit ? r * .17 : r * .34, r * (o.slit ? .62 : .4)); c.fillStyle = '#120a18'; c.fill();
    ell(c, x + r * .12, y - r * .3, r * .2, r * .2); c.fillStyle = '#fff'; c.fill();
    // paupière : c'est elle qui donne le regard de combattant
    const s = (o.slant ?? .3) * (m === 4 || o.evil ? 1.7 : 1);
    c.translate(x, y); c.rotate(s); c.fillStyle = o.lid || INK; c.fillRect(-r * 2, -r * 2.6, r * 4, r * (1.72 + (o.evil ? .25 : 0))); c.restore();
    c.save(); c.translate(x, y); c.rotate(s); line(c, [-r * 1.15, -r * .92, r * 1.2, -r * .8], o.brow || INK, o.browW || 3.4); c.restore();
  }
  window.CFParts = { eye };

  // ── Bestiaire ──────────────────────────────────────────────────
  // b carrure (épaules, taille, hanches) · r rayons bras/jambes · hs tête
  const S = o => Object.assign({ leg: 62, arm: 62, torso: 50, neck: 17, shoulder: 11, hipW: 13, thigh: .5, b: [25, 20, 20], ar: [10.5, 8.5, 7], lr: [13, 9.5, 7.5], hs: 1, hand: 9.5, foot: 1, height: 160 }, o);
  const BEASTS = {
    chat: { spec: S({ b: [22, 17, 18], ar: [9.5, 7.5, 6.5], lr: [12.5, 8.5, 6.5], torso: 52, hs: 1.12, height: 158 }), fur: '#6f7f9f', belly: '#dfe6ef', dark: '#46536f', ear: 'cat', muz: 'cat', tail: 'long', eye: '#7dff5a', slit: true, stripes: true, claws: true, wear: 'scarf', cloth: '#d92b43', torn: true },
    chien: { spec: S({ b: [34, 25, 22], ar: [13.5, 11, 9.5], lr: [14.5, 11, 9], leg: 56, torso: 52, neck: 13, hs: 1.24, hand: 12, height: 160 }), fur: '#c98d55', belly: '#fbeedd', dark: '#7d4c28', ear: 'dog', muz: 'bull', tail: 'stub', eye: '#ffb02e', wear: 'collar', cloth: '#7d1626', patch: true },
    singe: { spec: S({ b: [27, 21, 20], ar: [11, 9.5, 8.5], arm: 74, lr: [12.5, 9.5, 8], leg: 55, hs: 1.12, hand: 11.5, height: 155 }), fur: '#8a4b23', belly: '#f0c493', dark: '#55290f', ear: 'monkey', muz: 'monkey', tail: 'curl', eye: '#ffcc33', wear: 'vest', cloth: '#d9342b', trim: '#ffcf3f', tufthead: true },
    rat: { spec: S({ b: [19, 18, 19], ar: [8, 6.5, 5.5], lr: [10.5, 7.5, 6], leg: 46, arm: 48, torso: 40, neck: 13, hs: .98, hand: 8, height: 125 }), fur: '#7c7488', belly: '#cfc3cf', dark: '#4a4358', ear: 'rat', muz: 'rat', tail: 'rat', eye: '#ff4646', wear: 'cap', cloth: '#2f8f5b', claws: true },
    raton: { spec: S({ b: [22, 21, 21], ar: [9.5, 8, 6.5], lr: [12, 9, 7], leg: 48, arm: 52, torso: 42, hs: 1.12, height: 135 }), fur: '#8b8f9c', belly: '#d9dce3', dark: '#2c2c3b', ear: 'round', muz: 'fox', tail: 'ring', eye: '#ffd23d', mask: true, wear: 'scarf', cloth: '#f0912b', claws: true },
    renard: { spec: S({ b: [21, 17, 17], ar: [9, 7.5, 6], lr: [11.5, 8, 6.5], hs: 1.08, height: 152 }), fur: '#e06a1f', belly: '#fff3e0', dark: '#4a1f14', ear: 'fox', muz: 'fox', tail: 'bush', eye: '#5fe0ff', socks: true, wear: 'jacket', cloth: '#2b2f4a', trim: '#c9ccd6' },
    sanglier: { spec: S({ b: [36, 28, 24], ar: [13.5, 11, 9], lr: [14, 10.5, 8.5], leg: 48, torso: 50, neck: 10, hs: 1.26, hand: 11, height: 150 }), fur: '#6b4a3a', belly: '#a58063', dark: '#33201c', ear: 'boar', muz: 'boar', tail: 'stub', eye: '#ff5b2e', wear: 'straps', cloth: '#5a5f73', mane: true },
    gorille: { spec: S({ b: [43, 31, 26], ar: [17, 14.5, 12.5], arm: 86, lr: [16, 12, 10], leg: 50, torso: 60, neck: 9, hs: 1.24, hand: 15, height: 165 }), fur: '#3c4052', belly: '#8d93a6', dark: '#1d1f2c', ear: 'monkey', muz: 'monkey', skin: '#6f7488', tail: null, eye: '#ffce3a', wear: 'straps', cloth: '#a3231f', back: '#aab2c6' },
    ours: { spec: S({ b: [42, 36, 31], ar: [16, 14, 12], arm: 70, lr: [18, 14, 11.5], leg: 54, torso: 60, neck: 11, hs: 1.36, hand: 14, height: 175 }), fur: '#7a4a28', belly: '#c89a62', dark: '#452510', ear: 'round', muz: 'bear', tail: 'stub', eye: '#ffb84a', wear: 'collar', cloth: '#2b2b38', claws: true, scar: true },
    lapin: { spec: S({ b: [22, 17, 18], ar: [9.5, 8, 7], lr: [14, 9.5, 7], leg: 64, torso: 46, hs: 1.1, hand: 11.5, foot: 1.25, height: 152 }), fur: '#efe6df', belly: '#ffffff', dark: '#b9a7a6', ear: 'rabbit', muz: 'rabbit', tail: 'puff', eye: '#ff4f8b', wear: 'shorts', cloth: '#e0263a', trim: '#ffd54a', gloves: '#e0263a' },
    croco: { spec: S({ b: [33, 27, 25], ar: [13, 11, 9.5], lr: [15, 12, 9.5], leg: 50, torso: 54, neck: 12, hs: 1.2, hand: 11.5, height: 158 }), fur: '#4f9a4a', belly: '#e8e3a0', dark: '#2b5f38', ear: 'croc', muz: 'croc', tail: 'croc', eye: '#ffd21f', slit: true, claws: true, wear: 'straps', cloth: '#7a4a24', scutes: true },
    taureau: { spec: S({ b: [41, 30, 24], ar: [15.5, 13, 10.5], lr: [15.5, 11, 9], leg: 56, torso: 58, neck: 10, hs: 1.3, hand: 13, height: 172 }), fur: '#5b2b22', belly: '#9c6248', dark: '#2c1413', ear: 'bull', muz: 'bovine', tail: 'rope', eye: '#ffb21e', wear: 'harness', cloth: '#b01e2e', trim: '#ffc93c', mane: true, ring: true },
    elephant: { spec: S({ b: [48, 45, 38], ar: [18, 16, 14.5], arm: 72, lr: [22, 19, 17], leg: 60, torso: 66, neck: 14, shoulder: 14, hipW: 18, hs: 1.62, hand: 16, foot: 1.35, height: 205 }), fur: '#8b93a8', belly: '#aab1c2', dark: '#555c74', ear: 'elephant', muz: 'elephant', tail: 'rope', eye: '#ffb11e', wear: 'harness', cloth: '#a5262f', trim: '#ffc93c' },
    chef: { human: true, spec: S({ b: [32, 35, 25], ar: [12.5, 10.5, 8], lr: [15, 12, 10], leg: 72, arm: 66, torso: 62, neck: 13, hs: 1.18, hand: 10.5, foot: 1.12, height: 195 }), fur: '#f2b48b', belly: '#fff', dark: '#5a5f73', eye: '#4a90d9', cloth: '#f7f5ef' }
  };

  function tailOf(c, B, j, st, p) {
    const k = B.tail; if (!k) return;
    const x = j.hip.x - B.spec.b[2] * .55, y = j.hip.y - 6, s = st.sway, w = Math.sin(st.time * 3.1);
    const T = (pts, col, r0, r1, ring) => {
      const n = 14, q = [];
      for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; q.push([u * u * u * x + 3 * u * u * t * pts[0] + 3 * u * t * t * pts[2] + t * t * t * pts[4], u * u * u * y + 3 * u * u * t * pts[1] + 3 * u * t * t * pts[3] + t * t * t * pts[5]]); }
      for (const pass of [0, 1]) for (let i = 0; i < n; i++) {
        const r = lerp(r0, r1, i / n) * (ring === 'bush' ? 1 + Math.sin(i / n * Math.PI) * 1.6 : 1);
        c.beginPath(); c.moveTo(...q[i]); c.lineTo(...q[i + 1]); c.lineCap = 'round'; c.lineWidth = r * 2 + (pass ? 0 : 4.6);
        c.strokeStyle = pass ? (ring === 'ring' ? (i % 4 < 2 ? col : B.dark) : ring === 'bush' && i > n * .68 ? B.belly : col) : INK; c.stroke();
      }
    };
    const a = p.tl * 40;
    if (k === 'long') T([x - 34, y + 22, x - 58 - s * 20, y - 22 - a, x - 38 + w * 6 - s * 34, y - 62 - a], B.fur, 5.5, 4);
    if (k === 'curl') T([x - 40, y + 28, x - 66 - s * 18, y - 46 - a, x - 26 + w * 5 - s * 20, y - 50 - a], B.fur, 5.2, 4);
    if (k === 'rat') T([x - 24, y + 34, x - 48 - s * 24, y + 38, x - 72 - s * 24, y + 14 + w * 6 - a], '#e7a3ad', 4.2, 1.6);
    if (k === 'bush') T([x - 26, y + 20, x - 50 - s * 20, y + 8, x - 56 - s * 30, y - 42 + w * 5 - a], B.fur, 6, 5, 'bush');
    if (k === 'ring') T([x - 24, y + 22, x - 46 - s * 20, y + 12, x - 52 - s * 26, y - 32 + w * 4 - a], B.fur, 9, 7, 'ring');
    if (k === 'stub') T([x - 6, y - 4, x - 12, y - 10, x - 15 + w * 2, y - 14], B.fur, 6, 4);
    if (k === 'puff') tuft(c, x - 6, y + 2, 2.9, 11, 6, 11, B.belly);
    if (k === 'croc') { T([x - 30, y + 26, x - 60 - s * 18, y + 40, x - 98 - s * 22, y + 20 + w * 6 - a], B.fur, 14, 3); for (let i = 1; i < 6; i++) { const u = i / 6, q = 1 - u, X = q * q * q * x + 3 * q * q * u * (x - 30) + 3 * q * u * u * (x - 60 - s * 18) + u * u * u * (x - 98 - s * 22), Y = q * q * q * y + 3 * q * q * u * (y + 26) + 3 * q * u * u * (y + 40) + u * u * u * (y + 20 + w * 6 - a) - lerp(13, 4, u); poly(c, [X - 6, Y + 3, X - 3, Y - 8, X + 5, Y + 2]); pen(c, B.dark, 1.6); } }
    if (k === 'rope') { T([x - 14, y + 18, x - 22 - s * 20, y + 34, x - 24 - s * 30 + w * 4, y + 52], B.fur, 4, 2.4); tuft(c, x - 24 - s * 30 + w * 4, y + 52, 1.7, 4, 4, 10, B.dark); }
  }

  function torso(c, B, j, st) {
    const [sh, wa, hi] = B.spec.b, T = B.spec.torso;
    c.save(); c.translate(j.hip.x, j.hip.y); c.rotate(j.t);
    const path = () => {
      c.beginPath(); c.moveTo(-hi * .82, 5);
      c.bezierCurveTo(-wa * 1.05, -T * .35, -sh * 1.02, -T * .6, -sh * .72, -T - 4);
      c.quadraticCurveTo(0, -T - 11, sh * .78, -T - 3);
      c.bezierCurveTo(sh * 1.18, -T * .62, wa * 1.22, -T * .32, hi * .92, 4);
      c.quadraticCurveTo(0, 15, -hi * .82, 5); c.closePath();
    };
    const main = B.human ? B.cloth : B.fur;
    path(); pen(c, lin(c, sh, -T, -sh, 6, lit(main, .22), dim(main, .45), main), 2.7);
    c.save(); path(); c.clip();
    if (!B.human) {
      ell(c, wa * .52, -T * .46, wa * .72, T * .52, .06); c.fillStyle = lin(c, 0, -T, 0, 6, B.belly, dim(B.belly, .28)); c.fill();
      if (B.back) { ell(c, -sh * .8, -T * .55, sh * .5, T * .5); c.fillStyle = B.back; c.fill(); }
      if (B.stripes) for (let i = 0; i < 4; i++) poly(c, [-sh - 4, -T * .9 + i * 14, -sh * .2, -T * .84 + i * 14, -sh - 4, -T * .8 + i * 14]), c.fillStyle = B.dark, c.fill();
      // pectoraux / abdos discrets
      c.strokeStyle = 'rgba(27,16,34,.2)'; c.lineWidth = 1.6;
      c.beginPath(); c.arc(sh * .45, -T * .8, sh * .42, .4, 2.5); c.stroke();
      c.beginPath(); c.moveTo(wa * .55, -T * .6); c.quadraticCurveTo(wa * .65, -T * .3, wa * .45, -4); c.stroke();
    }
    const w = B.wear, col = B.cloth;
    if (w === 'vest' || w === 'jacket') {
      poly(c, [-sh - 6, -T - 12, sh * .12, -T - 12, -wa * .02, -T * .35, sh * .02, 10, -sh - 6, 12]); pen(c, lin(c, -sh, -T, 0, 0, lit(col, .1), dim(col, .4)), 2.2);
      poly(c, [sh * .72, -T - 12, sh + 14, -T - 12, sh + 14, 10, wa * .92, 6]); pen(c, dim(col, .12), 2.2);
      line(c, [sh * .12, -T - 10, -wa * .02, -T * .35, sh * .02, 10], B.trim, 2.6);
    }
    if (w === 'shorts') { poly(c, [-wa - 14, -T * .3, wa + 14, -T * .3, wa + 14, 24, -wa - 14, 24]); pen(c, lin(c, 0, -T * .3, 0, 10, lit(col, .18), dim(col, .35)), 2.2); c.fillStyle = B.trim; c.fillRect(-wa - 14, -T * .34, wa * 2 + 28, 7); }
    if (B.scutes) for (let i = 0; i < 5; i++) { poly(c, [-sh * .92 - 6, -T * .95 + i * 12, -sh * .55, -T * .9 + i * 12, -sh * .92 - 4, -T * .78 + i * 12]); pen(c, B.dark, 1.4); }
    if (w === 'straps') { line(c, [-sh * .8, -T - 6, wa, 0], INK, 10); line(c, [-sh * .8, -T - 6, wa, 0], col, 6.4); line(c, [sh * .8, -T - 6, -wa, 0], INK, 10); line(c, [sh * .8, -T - 6, -wa, 0], col, 6.4); ell(c, sh * .04, -T * .52, 6, 6); pen(c, ball(c, 0, -T * .52, 7, '#c8ccd8'), 1.8); }
    if (w === 'harness') {
      c.fillStyle = lin(c, 0, -T, 0, 0, col, dim(col, .35)); poly(c, [-sh, -T * .78, sh * 1.2, -T * .7, sh * 1.2, -T * .5, -sh, -T * .56]); c.fill(); c.strokeStyle = B.trim; c.lineWidth = 2.6; c.stroke();
      for (let i = 0; i < 6; i++) { poly(c, [-sh + i * 18, -T * .56, -sh + 9 + i * 18, -T * .56 + 13, -sh + 18 + i * 18, -T * .54]); pen(c, B.trim, 1.5); }
      ell(c, sh * .5, -T * .62, 9, 9); pen(c, ball(c, sh * .5, -T * .62, 9, '#2fc5d6'), 2);
    }
    if (B.human) {      // veste de chef, tablier
      poly(c, [-wa * .2, -T * .72, wa * 1.5, -T * .72, wa * 1.5, 20, -wa * .35, 20]); pen(c, lin(c, 0, -T * .7, 0, 14, '#e9f1ff', '#b9c6de'), 2.2);
      for (let i = 0; i < 4; i++) { ell(c, sh * .12, -T * .95 + i * 11, 2, 2); pen(c, '#2b2b38', .8); ell(c, sh * .46, -T * .95 + i * 11, 2, 2); pen(c, '#2b2b38', .8); }
      poly(c, [wa * .3, -T * .3, wa * .9, -T * .3, wa * .86, -2, wa * .34, -2]); pen(c, '#cfdaf0', 1.6);
      for (const q of [[wa * .1, -T * .55, 5], [wa * .85, -T * .62, 3.4], [wa * .55, -8, 4]]) { ell(c, ...q, q[2] * .8); c.fillStyle = 'rgba(200,40,40,.75)'; c.fill(); }
    }
    c.restore();
    if (w === 'vest' || w === 'jacket' || w === 'straps' || B.human) { c.save(); path(); c.clip(); const b = B.human ? '#c8242f' : dim(col, .3); c.fillStyle = b; c.fillRect(-60, -7, 130, 7); c.fillStyle = '#ffcf3f'; c.fillRect(hi * .3, -8, 9, 9); c.restore(); }
    c.restore();
  }

  function hand(c, B, h, e, far, open) {
    const r = B.spec.hand, a = Math.atan2(h.y - e.y, h.x - e.x), skin = B.skin || (B.muz === 'monkey' ? B.belly : B.socks ? B.dark : B.fur), col = far ? dim(skin, .3) : skin;
    c.save(); c.translate(h.x, h.y); c.rotate(a);
    if (B.gloves) { const g = far ? dim(B.gloves, .3) : B.gloves; ell(c, r * .25, 0, r * 1.25, r * 1.12); pen(c, ball(c, 0, -2, r * 1.3, g), 2.4); ell(c, r * .1, -r * .85, r * .55, r * .4, .3); pen(c, g, 1.7); c.beginPath(); c.roundRect(-r * 1.25, -r * .72, r * .6, r * 1.44, 3); pen(c, far ? '#c9bcae' : '#fff6e2', 1.8); c.restore(); return; }
    if (B.claws || open > .4) {
      const cl = B.claws ? 1 : .55;
      for (let i = 0; i < 3; i++) { const y = -r * .62 + i * r * .62; poly(c, [r * .55, y - 2.6, r * (1.15 + open * .75 * cl + .3 * cl), y + 1.5, r * .55, y + 3]); pen(c, B.claws ? '#fff8e6' : col, 1.5); }
    }
    ell(c, r * .12, 0, r, r * .92); pen(c, ball(c, 0, 0, r, col), 2.3);
    c.strokeStyle = 'rgba(27,16,34,.5)'; c.lineWidth = 1.5;
    for (const y of [-.32, .12, .52]) { c.beginPath(); c.moveTo(r * .35, y * r); c.lineTo(r * .98, y * r * .9); c.stroke(); }
    ell(c, r * .1, -r * .72, r * .5, r * .3, .3); pen(c, col, 1.6);
    if (B.human || B.wear === 'vest') { c.fillStyle = far ? dim('#fff', .25) : '#fff'; }
    c.restore();
  }
  function foot(c, B, f, a, far) {
    const s = B.spec.foot * B.spec.lr[2] / 7.5, col = far ? dim(B.human ? '#2b2b38' : B.socks ? B.dark : B.fur, .3) : B.human ? '#2b2b38' : B.socks ? B.dark : B.fur;
    c.save(); c.translate(f.x, f.y); c.rotate(a);
    if (B.muz === 'elephant') {
      capsule(c, -3, -9, 7, -8, 17, 16); pen(c, lin(c, 0, -26, 0, 8, lit(col, .2), dim(col, .4)), 2.5);
      for (let i = 0; i < 3; i++) { ell(c, 5 + i * 8, -1 - (i === 2 ? 2 : 0), 5, 5.5); pen(c, '#f3e6cf', 1.7); }
    } else {
      smooth(c, [-9 * s, 0, -10 * s, -9 * s, 2 * s, -12 * s, 14 * s, -9 * s, 20 * s, -3 * s, 18 * s, 1, 0, 1.5]); pen(c, lin(c, 0, -12 * s, 0, 2, lit(col, .25), dim(col, .35)), 2.4);
      if (!B.human) for (let i = 0; i < 3; i++) line(c, [(9 + i * 4) * s, -4 * s, (10.4 + i * 4) * s, .4], 'rgba(27,16,34,.55)', 1.6);
      else { line(c, [-8 * s, 0, 18 * s, 0], '#8d5a2b', 3); }
    }
    c.restore();
  }

  function ears(c, B, st, back) {
    const s = st.sway, k = B.ear, col = back ? dim(B.fur, .28) : B.fur, inn = '#e39aa3', dx = back ? 11 : -8;
    if (k === 'cat' || k === 'fox') {
      const h = k === 'fox' ? 27 : 21; c.save(); c.translate(dx, -13); c.rotate((back ? .22 : -.22) - s * .35);
      poly(c, [-9, 4, -5, -h, 3, -h * .72, 9, 2]); pen(c, col, 2.3); poly(c, [-4.5, 1, -3, -h * .72, 4.5, 0]); c.fillStyle = k === 'fox' ? B.dark : inn; c.fill();
      if (B.torn && !back) { poly(c, [3, -h * .72, 0, -h * .5, 7, -h * .36]); pen(c, '#33405c', 1.4); } c.restore();
    } else if (k === 'dog') {
      c.save(); c.translate(dx - 2, -13); c.rotate(-s * .8 + (back ? .4 : -.3)); smooth(c, [-6, -4, 7, -5, 5, 9, -3, 17, -13, 12, -12, 0]); pen(c, back ? dim(B.dark, .2) : B.dark, 2.3); c.restore();
    } else if (k === 'rat' || k === 'round' || k === 'monkey') {
      const r = k === 'rat' ? 13 : k === 'monkey' ? 9 : 9.5, y = k === 'monkey' ? -2 : -17; ell(c, k === 'monkey' ? -18 : dx, y, r, r); pen(c, ball(c, dx, y, r, col), 2.3);
      ell(c, k === 'monkey' ? -17 : dx + 1, y + 1, r * .58, r * .58); c.fillStyle = k === 'monkey' ? (B.skin || B.belly) : k === 'round' ? dim(col, .35) : inn; c.fill();
    } else if (k === 'rabbit') {
      c.save(); c.translate(dx + 2, -15); c.rotate((back ? .16 : -.2) - s * .7 + Math.sin(st.time * 2.6 + (back ? 1 : 0)) * .05); smooth(c, [-6, 3, -9, -20, -5, -42, 2, -45, 7, -22, 6, 2]); pen(c, back ? dim(B.fur, .2) : lin(c, -8, 0, 8, 0, B.fur, '#fff'), 2.3); smooth(c, [-2.5, 0, -4.5, -20, -1, -37, 3, -20, 3, -1]); c.fillStyle = '#f2a0b4'; c.fill(); c.restore();
    } else if (k === 'croc') { if (!back) { ell(c, 3, -17, 8, 7); pen(c, ball(c, 3, -18, 8, B.fur), 2); } }
    else if (k === 'bull') {
      c.save(); c.translate(back ? 7 : -9, -12); if (back) c.globalAlpha = 1;
      smooth(c, [-4, 4, -20, 1, -26, 9, -12, 13]); pen(c, col, 2);
      c.beginPath(); c.moveTo(-5, -3); c.bezierCurveTo(-14, -18, 2, -34, 24, -31); c.bezierCurveTo(9, -24, 5, -14, 8, -5); c.closePath(); pen(c, lin(c, 0, -34, 0, 0, back ? '#c9b998' : '#fffbe8', back ? '#7a674d' : '#b8a07a'), 2.4); c.restore();
    } else if (k === 'boar') { c.save(); c.translate(dx, -13); c.rotate(-.5 - s * .5); poly(c, [-6, 4, -9, -15, 7, 0]); pen(c, col, 2.3); c.restore(); }
    else if (k === 'elephant' && !back) {
      const w = Math.sin(st.time * 2.2) * .07 + s * .5; c.save(); c.translate(-9, -3); c.rotate(w);
      smooth(c, [3, -15, -14, -23, -31, -16, -36, 4, -28, 22, -14, 28, -6, 14, 2, 10]); pen(c, lin(c, 0, -20, -30, 20, lit(B.fur, .15), dim(B.fur, .35)), 2.4);
      smooth(c, [-3, -10, -14, -16, -26, -10, -29, 4, -22, 16, -12, 19, -7, 8]); c.fillStyle = 'rgba(214,140,150,.42)'; c.fill(); c.restore();
    }
  }

  function trunk(c, B, p, st) {
    // chaîne courbe : k oriente la trompe, k2 l'enroule
    let x = 18, y = 6, a = 1.35 - p.k + st.sway * .5; const n = 15, q = [[x, y]], cu = -.05 - p.k2 * .13 + Math.sin(st.time * 2.3) * .012, l = 3.9 + Math.max(0, p.k) * .55;
    for (let i = 0; i < n; i++) { a += cu; x += Math.cos(a) * l; y += Math.sin(a) * l; q.push([x, y]); }
    for (const pass of [0, 1]) for (let i = 0; i < n; i++) {
      c.beginPath(); c.moveTo(...q[i]); c.lineTo(...q[i + 1]); c.lineCap = 'round'; c.lineWidth = lerp(17, 8, i / n) + (pass ? 0 : 3.2);
      c.strokeStyle = pass ? (i % 2 ? B.fur : dim(B.fur, .1)) : INK; c.stroke();
    }
    c.lineWidth = 1.1; c.strokeStyle = 'rgba(27,16,34,.3)';
    for (let i = 2; i < n; i += 1.0) { const u = q[i], v = q[i + 1], an = Math.atan2(v[1] - u[1], v[0] - u[0]), w = lerp(7, 3, i / n); c.beginPath(); c.moveTo(u[0] - Math.sin(an) * w, u[1] + Math.cos(an) * w); c.lineTo(u[0] + Math.sin(an) * w, u[1] - Math.cos(an) * w); c.stroke(); }
    return q[n];
  }

  function head(c, B, p, st) {
    const m = p.m, k = B.muz, E = (x, y, r, o) => eye(c, x, y, r, Object.assign({ mood: st.mood, iris: B.eye, slit: B.slit, blink: st.blink, slant: .32, lid: dim(B.fur, .35) }, o));
    if (B.human) { chefHead(c, B, p, st, E); return; }
    ears(c, B, st, true);
    if (B.mane) for (let i = 0; i < 6; i++) { poly(c, [-20 + i * 2, 12 - i * 6, -34 + i * 3, -4 - i * 7, -14 + i * 3, 0 - i * 5]); pen(c, B.dark, 1.8); }
    if (B.ear === 'cat' || B.ear === 'fox' || B.ear === 'round') tuft(c, -8, 8, 2.5, 13, 4, 8, B.fur);
    // crâne
    if (k === 'elephant') { smooth(c, [-20, 4, -21, -14, -8, -25, 9, -24, 20, -13, 20, 6, 8, 17, -10, 15]); pen(c, ball(c, 0, -4, 25, B.fur), 2.3); }
    else { ell(c, 0, -1, 20, k === 'bull' ? 18 : 19); pen(c, ball(c, 0, -2, 20, B.fur), 2.5); }
    if (B.stripes) for (let i = -1; i < 2; i++) poly(c, [-2 + i * 6 - 2, -19, -2 + i * 6, -9, i * 6, -19.5]), c.fillStyle = B.dark, c.fill();
    if (B.patch) { ell(c, 8, -5, 9.5, 9); c.fillStyle = B.dark; c.fill(); }
    if (B.mask) { smooth(c, [-13, -9, 6, -12, 19, -7, 17, 4, 2, 5, -12, 2]); c.fillStyle = B.dark; c.fill(); line(c, [-9, -13, 5, -15.5, 17, -11], '#eef0f5', 3); }

    if (k === 'monkey') {
      const f = B.skin || B.belly;
      smooth(c, [-4, -12, 6, -14, 17, -12, 20, -3, 23, 6, 17, 15, 4, 16, -3, 8]); pen(c, lin(c, 0, -14, 0, 16, lit(f, .18), dim(f, .2)), 1.9);
      const o = m * 9; c.beginPath(); c.moveTo(5, 9); c.quadraticCurveTo(14, 8, 22, 8); c.quadraticCurveTo(19, 13 + o, 11, 13 + o); c.quadraticCurveTo(6, 13 + o * .6, 5, 9); pen(c, m > .15 ? '#7a1c2c' : f, 2);
      if (m > .15) { c.fillStyle = '#fff'; c.fillRect(9, 8.6, 11, 2.8); poly(c, [18, 8.4, 20.4, 8.4, 19.4, 13]); c.fill(); }
      ell(c, 19, 2, 2, 1.2); c.fillStyle = INK; c.fill(); ell(c, 14.5, 2.4, 1.6, 1); c.fill();
      E(15, -5, 4.6); E(5, -5, 5.4);
    } else if (k === 'elephant') {
      const o = m * 10; c.beginPath(); c.moveTo(2, 14); c.quadraticCurveTo(12, 22 + o, 20, 13); c.closePath(); pen(c, '#7a1c2c', 2);
      E(8, -5, 5.2);
      c.beginPath(); c.moveTo(12, 9); c.quadraticCurveTo(26, 20, 42, 6); c.quadraticCurveTo(28, 11, 19, 3); c.closePath(); pen(c, lin(c, 10, 5, 40, 10, '#d9c49a', '#fffdf2'), 2);
      line(c, [22, 7.5, 21, 13.5], '#ffc93c', 4);
      trunk(c, B, p, st);
      // tiare de guerre
      c.beginPath(); c.moveTo(-10, -23); c.quadraticCurveTo(6, -29, 18, -15); c.lineTo(13, -9); c.quadraticCurveTo(4, -20, -11, -17); c.closePath(); pen(c, B.cloth, 2); ell(c, 9, -18, 3.4, 3.4); pen(c, B.trim, 1.4);
    } else {
      const long = { cat: 7, bull: 11, rat: 17, fox: 16, boar: 15, bear: 12, rabbit: 6, croc: 34, bovine: 14 }[k], w = { cat: 9, bull: 13, rat: 7, fox: 7, boar: 11, bear: 10, rabbit: 9, croc: 9, bovine: 13 }[k], o = m * (k === 'cat' ? 10 : 13);
      const mc = k === 'cat' || k === 'fox' || k === 'bull' || k === 'bear' || k === 'rabbit' || k === 'bovine' ? B.belly : k === 'boar' ? lit(B.fur, .14) : B.fur;
      // mâchoire
      if (m > .08 || k === 'bull') {
        c.beginPath(); c.moveTo(2, 9); c.quadraticCurveTo(6, 17 + o, 13 + long * .7, 12 + o * .92); c.quadraticCurveTo(17 + long * .7, 8 + o * .6, 13 + long * .6, 7); c.closePath(); pen(c, dim(mc, .18), 2.1);
        if (m > .12) { ell(c, 11 + long * .4, 9 + o * .42, 4 + long * .32, o * .32); c.fillStyle = '#7a1c2c'; c.fill(); ell(c, 10 + long * .4, 10 + o * .6, 3 + long * .2, o * .14); c.fillStyle = '#f0788b'; c.fill(); }
        c.fillStyle = '#fffbe9'; for (const x of [.35, .8]) { poly(c, [10 + long * x - 2, 9 + o * .8, 10 + long * x, 3.5 + o * .62, 10 + long * x + 2.6, 8.5 + o * .8]); pen(c, '#fffbe9', 1.1); }
      }
      if (k === 'croc' && m <= .12) { smooth(c, [2, 8, 20, 13, 44, 11, 48, 6, 4, 4]); pen(c, B.belly, 2); }
      // museau
      smooth(c, [3, -4, 12 + long * .5, -4 - (k === 'boar' ? 2 : 0), 14 + long, k === 'cat' ? 0 : -1, 15 + long, 5, 11 + long * .6, w * .85, 2, w]); pen(c, lin(c, 0, -5, 0, w, lit(mc, .25), dim(mc, .2)), 2.1);
      if (m > .12) for (const x of [.3, .75]) { poly(c, [11 + long * x - 2, 6.4, 11 + long * x + .6, 12.6, 11 + long * x + 3, 6]); pen(c, '#fffbe9', 1); }
      if (k === 'bull') { smooth(c, [8, 2, 22, 2, 23, 14, 15, 17, 8, 12]); pen(c, lin(c, 0, 0, 0, 16, lit(B.belly, .3), dim(B.belly, .2)), 2); poly(c, [12, 13, 13.6, 5, 16, 13]); pen(c, '#fffbe9', 1.3); poly(c, [19, 13, 20.8, 6, 22.6, 12]); pen(c, '#fffbe9', 1.3); }
      if (k === 'croc') { for (let i = 0; i < 6; i++) { poly(c, [12 + i * 6, 6.2, 14.5 + i * 6, 12.5, 17 + i * 6, 5.8]); pen(c, '#fffbe9', 1.1); } ell(c, 46, -5, 4.5, 3.4); pen(c, B.fur, 1.8); ell(c, 47, -5.4, 1.6, 1.1); c.fillStyle = INK; c.fill(); for (let i = 0; i < 3; i++) { ell(c, 22 + i * 7, -3, 1.7, 1.2); c.fillStyle = B.dark; c.fill(); } }
      else if (k === 'bovine') { ell(c, 25, 4, 7.5, 9); pen(c, lin(c, 0, -5, 0, 13, '#e8b39a', '#a8685a'), 2); for (const y of [0, 7]) { ell(c, 27.5, y, 1.7, 2.3); c.fillStyle = INK; c.fill(); } c.beginPath(); c.arc(29, 10, 5.4, -.9, 2.8); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#ffcf3f'; c.lineWidth = 2.6; c.stroke(); }
      else if (k === 'boar') {
        ell(c, 15 + long, 1, 4.6, 8); pen(c, '#d7917f', 2); ell(c, 15.6 + long, -1.6, 1.3, 2); c.fillStyle = INK; c.fill(); ell(c, 15.6 + long, 3.6, 1.3, 2); c.fill();
        c.beginPath(); c.moveTo(12, 9); c.quadraticCurveTo(22, 12, 25, -6); c.quadraticCurveTo(27, 8, 20, 14); c.closePath(); pen(c, '#fff4d4', 1.7);
      } else { ell(c, 14 + long, k === 'cat' ? -1 : -1.5, k === 'bull' ? 5 : 3.6, k === 'bull' ? 4 : 2.9); pen(c, k === 'cat' || k === 'rabbit' ? '#ef8d9b' : k === 'rat' ? '#ff9fb0' : '#2a1a26', 1.6); ell(c, 13.4 + long, -2.6, 1.2, .8); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); }
      if ((k === 'rat' || k === 'rabbit') && m < .3) { c.fillStyle = '#fff3b8'; c.fillRect(9 + long, 5, 5, 8); c.strokeStyle = INK; c.lineWidth = 1.2; c.strokeRect(9 + long, 5, 5, 8); }
      if (k === 'cat' || k === 'rat' || k === 'rabbit') for (let i = 0; i < 3; i++) line(c, [10 + long * .4, 3 + i * 1.8, -4 + long * .2, 3 + i * 5], 'rgba(255,255,255,.75)', 1);
      if (k === 'fox' && !B.mask) { smooth(c, [-12, 4, 2, 0, 8, 6, 2, 15, -8, 14]); c.fillStyle = B.belly; c.fill(); }
      E(14, -8, k === 'rat' ? 4 : 4.4); E(4, -7, k === 'rat' ? 5 : 5.6);
    }
    if (B.scar) line(c, [0, -17, 9, 3], '#e9b48b', 2.2);
    if (B.tufthead) { for (let i = 0; i < 5; i++) { poly(c, [-10 + i * 4, -17, -16 + i * 5 - st.sway * 8, -30 - (i % 2) * 4, -4 + i * 4, -18]); pen(c, lit(B.fur, .14), 1.7); } }
    ears(c, B, st, false);
    if (B.wear === 'cap') { c.beginPath(); c.moveTo(-19, -9); c.quadraticCurveTo(-15, -27, 3, -25); c.quadraticCurveTo(17, -23, 18, -11); c.quadraticCurveTo(0, -17, -19, -9); pen(c, lin(c, 0, -26, 0, -8, lit(B.cloth, .2), dim(B.cloth, .3)), 2.2); c.beginPath(); c.moveTo(-15, -12); c.quadraticCurveTo(-30, -12, -35, -4); c.quadraticCurveTo(-24, -5, -13, -6); c.closePath(); pen(c, dim(B.cloth, .25), 2); }
    if (B.wear === 'vest') { c.beginPath(); c.moveTo(-20, -8); c.quadraticCurveTo(0, -19, 20, -10); c.lineTo(20, -14); c.quadraticCurveTo(0, -24, -19, -13); c.closePath(); pen(c, B.trim, 1.8); }
  }

  function chefHead(c, B, p, st, E) {
    const m = p.m, sk = B.fur, s = st.sway;
    ell(c, -8, 2, 13, 15); pen(c, '#5b3218', 2.2);
    smooth(c, [-13, -14, 10, -16, 18, -8, 18, 6, 14, 17, 2, 21, -10, 14, -15, 0]); pen(c, ball(c, 2, 0, 21, sk), 2.5);
    ell(c, -11, 3, 4.6, 6); pen(c, dim(sk, .12), 1.9);
    ell(c, 9, 9, 6, 4.5); c.fillStyle = 'rgba(230,80,70,.35)'; c.fill();
    const o = m * 9; c.beginPath(); c.moveTo(6, 13); c.quadraticCurveTo(13, 14, 18, 11.5); c.quadraticCurveTo(17, 16 + o, 11, 17 + o); c.closePath(); pen(c, '#7a1c2c', 1.8);
    E(15, -4, 3.9, { lid: dim(sk, .2), browW: 4.4, brow: '#4a2812' }); E(6, -4, 4.8, { lid: dim(sk, .2), browW: 4.8, brow: '#4a2812' });
    smooth(c, [13, -3, 20, 0, 25, 5, 21, 9, 13, 8]); pen(c, ball(c, 19, 4, 7, mix2(sk, '#e8604c')), 2);
    // moustache
    c.beginPath(); c.moveTo(18, 9); c.bezierCurveTo(26, 8, 28, 15, 33, 6 - s * 4); c.bezierCurveTo(33, 20, 21, 18, 15, 13); c.bezierCurveTo(8, 21, -5, 19, -7, 7 - s * 4); c.bezierCurveTo(-3, 13, 7, 8, 18, 9); pen(c, lin(c, 0, 5, 0, 19, '#8a4f22', '#3c1c0b'), 1.9);
    // toque
    c.save(); c.translate(1, -13); c.rotate(-.12 - s * .3);
    smooth(c, [-19, -12, -24, -30, -9, -39, 3, -36, 14, -42, 26, -28, 18, -11, 0, -8]); pen(c, lin(c, -10, -40, 14, 0, '#ffffff', '#c6cfe2'), 2.5);
    c.beginPath(); c.moveTo(-17, -13); c.lineTo(-18, 3); c.quadraticCurveTo(1, -3, 19, 2); c.lineTo(18, -13); c.quadraticCurveTo(0, -18, -17, -13); c.closePath(); pen(c, lin(c, -18, 0, 19, 0, '#c6cfe2', '#ffffff'), 2.3);
    for (const x of [-9, 1, 10]) line(c, [x, -16, x * 1.25, -29], 'rgba(60,70,110,.28)', 1.8);
    c.restore();
  }
  const mix2 = (a, b) => R.mix(a, b, .35);

  function neckWear(c, B, j, st) {
    const x = j.chest.x + 2, y = j.chest.y - 2, s = st.sway, col = B.cloth;
    if (B.wear === 'scarf' || B.human) {
      const cc = B.human ? '#d8202f' : col;
      for (let i = 0; i < 2; i++) { const ex = x - 30 - i * 8 - s * 34, ey = y + 10 + i * 10 + Math.sin(st.time * 5 + i) * 4 - Math.abs(s) * 10; if (B.human) break; poly(c, [x - 12, y - 5 + i * 4, ex, ey - 5, ex + 5, ey + 3, ex - 2, ey + 8, x - 10, y + 5 + i * 3]); pen(c, dim(cc, .15 + i * .15), 2); }
      c.save(); c.translate(x, y); c.rotate(j.t); smooth(c, [-19, -7, 0, -10, 19, -7, 20, 4, 0, 9, -19, 5]); pen(c, lin(c, 0, -9, 0, 8, lit(cc, .2), dim(cc, .3)), 2.2); if (B.human) { poly(c, [8, 2, 19, 0, 17, 15, 11, 9, 5, 15]); pen(c, cc, 2); } c.restore();
    }
    if (B.wear === 'collar') {
      c.save(); c.translate(x, y); c.rotate(j.t); smooth(c, [-22, -7, 0, -10, 23, -7, 23, 5, 0, 9, -22, 5]); pen(c, lin(c, 0, -9, 0, 8, lit(col, .2), dim(col, .35)), 2.3);
      for (let i = -2; i < 4; i++) { poly(c, [i * 8 - 3, -1, i * 8, 9, i * 8 + 3.4, -1]); pen(c, '#dfe5f2', 1.4); }
      ell(c, 14, 13, 5.5, 5.5); pen(c, ball(c, 14, 13, 5.5, '#ffcf3f'), 1.7); c.restore();
    }
  }
  /** Ustensile du chef : la poêle. */
  function held(c, B, j, p) {
    if (!B.human) return;
    c.save(); c.translate(j.hf.x, j.hf.y); c.rotate(Math.atan2(j.hf.y - j.ef.y, j.hf.x - j.ef.x) - 1.05 + p.wp);
    line(c, [-8, 0, 26, 0], INK, 8.5); line(c, [-8, 0, 26, 0], '#7d4a24', 5);
    ell(c, 45, 0, 21, 19); pen(c, ball(c, 45, 0, 21, '#4d5468'), 2.8); ell(c, 45, 0, 15, 13.4); c.fillStyle = lin(c, 30, -12, 60, 12, '#6d768f', '#20232f'); c.fill();
    c.beginPath(); c.arc(45, 0, 17.5, 3.6, 5); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2.4; c.stroke(); c.restore();
  }

  function draw(c, id, p, st) {
    const B = BEASTS[id], s = B.spec, j = R.solve(s, p);
    const slv = B.human ? B.cloth : B.wear === 'jacket' ? B.cloth : B.fur, low = B.human ? B.cloth : B.wear === 'jacket' ? B.cloth : B.socks ? B.dark : B.fur;
    const pants = B.human ? '#4a5068' : B.wear === 'shorts' ? B.cloth : B.fur, shin = B.human ? '#4a5068' : B.socks ? B.dark : B.fur;
    tailOf(c, B, j, st, p);
    limb(c, j.sb, j.eb, j.hb, s.ar, dim(slv, .32), dim(low, .32)); hand(c, B, j.hb, j.eb, true, p.w);
    limb(c, j.lb, j.kb, { x: j.fb.x, y: j.fb.y - 6 * s.foot }, s.lr, dim(pants, .34), dim(shin, .34)); foot(c, B, j.fb, p.gt, true);
    limb(c, j.lf, j.kf, { x: j.ff.x, y: j.ff.y - 6 * s.foot }, s.lr, pants, shin); foot(c, B, j.ff, p.ft, false);
    torso(c, B, j, st);
    const hx = s.hs;
    // cou
    capsule(c, j.chest.x, j.chest.y + 4, j.head.x, j.head.y, 13 * hx, 11 * hx); pen(c, dim(B.fur, .14), 2.2);
    if (B.human || B.muz !== 'elephant') neckWear(c, B, j, st);
    c.save(); c.translate(j.head.x, j.head.y - 5 * hx); c.rotate(j.ha); c.scale(hx, hx); head(c, B, p, st); c.restore();
    held(c, B, j, p);
    limb(c, j.sf, j.ef, j.hf, s.ar, slv, low);
    if (B.stripes) for (let i = 1; i < 4; i++) { const t = i / 4, x = lerp(j.sf.x, j.ef.x, t), y = lerp(j.sf.y, j.ef.y, t), a = Math.atan2(j.ef.y - j.sf.y, j.ef.x - j.sf.x); line(c, [x - Math.sin(a) * 7, y + Math.cos(a) * 7, x, y], B.dark, 3); }
    if (B.muz === 'elephant') { const a = Math.atan2(j.hf.y - j.ef.y, j.hf.x - j.ef.x), x = lerp(j.ef.x, j.hf.x, .62), y = lerp(j.ef.y, j.hf.y, .62), w = 16; line(c, [x - Math.sin(a) * w, y + Math.cos(a) * w, x + Math.sin(a) * w, y - Math.cos(a) * w], INK, 9); line(c, [x - Math.sin(a) * w, y + Math.cos(a) * w, x + Math.sin(a) * w, y - Math.cos(a) * w], B.trim, 5.4); }
    hand(c, B, j.hf, j.ef, false, p.w);
    return j;
  }
  window.CFBeast = { draw, BEASTS };
})();
