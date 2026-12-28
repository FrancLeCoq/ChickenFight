/* Décors peints par le code. Chaque plan est rendu une fois dans une image,
   puis défile à sa propre vitesse : la profondeur ne coûte presque rien. */
(() => {
  'use strict';
  const R = window.CFRig, { TAU, INK, lerp, lit, dim, mix, lin, ball, pen, ell, poly, smooth, line } = R;
  const G = 306, H = 360, VW = 640, WORLD = 1000;

  function rng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  const sky = (c, W, stops) => { const g = c.createLinearGradient(0, 0, 0, G); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  function glow(c, x, y, r, col, a = 1) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
  function hills(c, W, y, amp, seed, col, col2) { const r = rng(seed); c.beginPath(); c.moveTo(0, H); let x = -20, py = y; c.lineTo(x, y); while (x < W + 60) { const nx = x + 60 + r() * 90, ny = y - r() * amp; c.quadraticCurveTo((x + nx) / 2, Math.min(py, ny) - amp * .3, nx, ny); x = nx; py = ny; } c.lineTo(W, H); c.closePath(); c.fillStyle = lin(c, 0, y - amp, 0, y + 90, col, col2 || col); c.fill(); }
  function clouds(c, W, seed, n, y0, y1, col, a) { const r = rng(seed); c.save(); c.globalAlpha = a; c.fillStyle = col; for (let i = 0; i < n; i++) { const x = r() * W, y = lerp(y0, y1, r()), s = .6 + r() * 1.2; for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(x + (k - 3) * 19 * s, y + Math.sin(k * 2) * 3, 26 * s, (9 + (k % 3) * 3) * s, 0, 0, TAU); c.fill(); } } c.restore(); }
  /** Sol en perspective : lattes ou dalles qui fuient vers l'horizon. */
  function floor(c, W, y, a, b, o = {}) {
    c.fillStyle = lin(c, 0, y, 0, H, a, b); c.fillRect(0, y, W, H - y);
    c.strokeStyle = o.line || 'rgba(0,0,0,.25)'; c.lineWidth = 1.4;
    for (const k of [.12, .3, .56, .9]) { c.beginPath(); c.moveTo(0, y + (H - y) * k); c.lineTo(W, y + (H - y) * k); c.stroke(); }
    const st = o.step || 60; for (let x = -W; x < W * 2; x += st) { c.beginPath(); c.moveTo(W / 2 + (x - W / 2) * .72, y); c.lineTo(W / 2 + (x - W / 2) * 1.25, H); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0, y, W, 1.6);
  }
  const speck = (c, W, y0, y1, n, seed, cols, s = 2) => { const r = rng(seed); for (let i = 0; i < n; i++) { c.fillStyle = cols[(r() * cols.length) | 0]; c.fillRect(r() * W, lerp(y0, y1, r()), s + r() * s * 2, 1 + r() * s * .5); } };
  const rect = (c, x, y, w, h, col, lw = 2.4) => { c.beginPath(); c.rect(x, y, w, h); pen(c, col, lw); };

  function flameAt(c, x, y, s, t) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const f = window.CFBird.flame, k = 1 - i * .27; f(c, x + Math.sin(t * 7 + i) * s * .08, y, s * .42 * k, s * (1.1 + Math.sin(t * 11 + i * 2) * .16) * k, t * 6 + i, ['#ff5a14', '#ff9a1e', '#ffe58a'][i], 'rgba(255,190,60,0)'); }
    c.restore();
  }

  // ── Les décors ─────────────────────────────────────────────────
  const STAGES = {
    ferme: {
      rim: '#ffb45e', shade: 'rgba(120,30,60,.16)', dust: '#e2b272',
      layers: [
        [0, (c, W) => { sky(c, W, ['#33205e', '#8a3a7a', '#e8694f', '#ffb14a', '#ffe08a']); glow(c, 455, 214, 210, 'rgba(255,214,120,.95)'); ell(c, 455, 214, 44, 44); c.fillStyle = '#fff6cf'; c.fill(); clouds(c, W, 5, 7, 40, 150, '#ffd0a0', .35); clouds(c, W, 9, 5, 30, 110, '#5b2f74', .4); }],
        [.25, (c, W) => { hills(c, W, 236, 46, 3, '#8d4a6a', '#5a2e52'); hills(c, W, 256, 30, 8, '#6a4a3a', '#3f3a2a'); const r = rng(4); for (let i = 0; i < 26; i++) { const x = r() * W; ell(c, x, 250 - r() * 8, 9 + r() * 9, 9 + r() * 6); c.fillStyle = '#4a3a34'; c.fill(); } }],
        [.55, (c, W) => {
          const bx = 90; poly(c, [bx, 286, bx, 176, bx + 40, 122, bx + 95, 96, bx + 150, 122, bx + 190, 176, bx + 190, 286]); pen(c, lin(c, bx, 100, bx + 190, 290, '#d8453a', '#6d1a2c', '#a92c33'), 3);
          c.strokeStyle = 'rgba(60,8,20,.45)'; c.lineWidth = 1.5; for (let x = bx + 12; x < bx + 190; x += 13) { c.beginPath(); c.moveTo(x, 150); c.lineTo(x, 286); c.stroke(); }
          line(c, [bx - 8, 180, bx + 38, 122, bx + 95, 93, bx + 152, 122, bx + 198, 180], INK, 13); line(c, [bx - 8, 180, bx + 38, 122, bx + 95, 93, bx + 152, 122, bx + 198, 180], '#f3e2c4', 7.5);
          rect(c, bx + 57, 206, 76, 80, '#4a1524'); line(c, [bx + 57, 206, bx + 133, 286], '#f3e2c4', 5); line(c, [bx + 133, 206, bx + 57, 286], '#f3e2c4', 5); c.strokeStyle = '#f3e2c4'; c.lineWidth = 5; c.strokeRect(bx + 57, 206, 76, 80);
          ell(c, bx + 95, 148, 19, 19); pen(c, '#ffca52', 3); c.strokeStyle = '#f3e2c4'; c.lineWidth = 4; c.stroke(); glow(c, bx + 95, 148, 60, 'rgba(255,190,80,.7)');
          for (const [x, s] of [[360, 1], [402, .8], [640, 1.1]]) { smooth(c, [x - 34 * s, 286, x - 30 * s, 258 - 12 * s, x, 246 - 16 * s, x + 30 * s, 258 - 12 * s, x + 34 * s, 286]); pen(c, lin(c, x, 230, x, 286, '#ffd978', '#a8641f'), 2.6); speck(c, 1, 0, 0, 0, 1, ['#000']); for (let i = 0; i < 16; i++) line(c, [x - 24 * s + (i * 37 % 48) * s, 252 + (i * 13 % 28), x - 18 * s + (i * 37 % 48) * s, 256 + (i * 13 % 28)], 'rgba(120,64,10,.5)', 1.6); }
          poly(c, [735, 286, 748, 176, 782, 176, 795, 286]); pen(c, lin(c, 735, 0, 795, 0, '#e9d3b4', '#8f6a58'), 2.8); poly(c, [742, 178, 765, 146, 788, 178]); pen(c, '#7a2c36', 2.6);
        }],
        [1, (c, W) => { floor(c, W, 270, '#c07a42', '#5a2c24', { line: 'rgba(70,24,16,.16)' }); speck(c, W, 274, 356, 320, 6, ['#ffd97a', '#e0a850', '#8b4a2a']); for (let x = 10; x < W; x += 62) { rect(c, x, 226, 9, 50, lin(c, x, 0, x + 9, 0, '#f0dcb8', '#a07a5a'), 2.2); poly(c, [x, 227, x + 4.5, 219, x + 9, 227]); pen(c, '#f0dcb8', 2); } for (const y of [236, 254]) { rect(c, 0, y, W, 7, lin(c, 0, y, 0, y + 7, '#f3e2c4', '#a88363'), 2.2); } }]
      ],
      live(c, t, par) {
        c.save(); c.translate(765 - par(.55), 158); c.rotate(t * .5); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); rect(c, -2, 0, 4, 56, '#6b3b30', 1.6); c.fillStyle = 'rgba(255,238,205,.85)'; c.fillRect(2, 10, 13, 44); c.strokeStyle = INK; c.lineWidth = 1.3; c.strokeRect(2, 10, 13, 44); } c.restore();
        crowd(c, t, par(1), 228, 62, 16);
      }
    },
    toits: {
      rim: '#8fb8ff', shade: 'rgba(14,20,80,.26)', dust: '#8fa3c8',
      layers: [
        [0, (c, W) => { sky(c, W, ['#070a2a', '#121a55', '#2b3a8f', '#6a5bb8', '#c77fb0']); const r = rng(12); for (let i = 0; i < 130; i++) { c.fillStyle = `rgba(255,255,255,${.2 + r() * .8})`; c.fillRect(r() * W, r() * 190, 1.3, 1.3); } glow(c, 150, 92, 150, 'rgba(210,225,255,.75)'); ell(c, 150, 92, 46, 46); c.fillStyle = lin(c, 110, 50, 190, 140, '#ffffff', '#c3cff5'); c.fill(); for (const q of [[136, 80, 10], [165, 98, 13], [146, 114, 7], [168, 70, 6]]) { ell(c, ...q, q[2] * .85); c.fillStyle = 'rgba(140,155,210,.35)'; c.fill(); } clouds(c, W, 3, 6, 90, 170, '#8f86d8', .22); }],
        [.2, (c, W) => { eiffel(c, 470, 262, 176, '#1b1f58'); const r = rng(7); for (let x = -10; x < W; x += 34 + r() * 26) { const h = 34 + r() * 46, w = 32 + r() * 30; c.fillStyle = '#1a1e55'; c.fillRect(x, 262 - h, w, h + 60); poly(c, [x - 2, 262 - h, x + 6, 250 - h, x + w - 6, 250 - h, x + w + 2, 262 - h]); c.fill(); for (let i = 0; i < 9; i++) if (r() > .5) { c.fillStyle = '#ffd37a'; c.fillRect(x + 5 + (i % 3) * 10, 270 - h + ((i / 3) | 0) * 13, 3.6, 6); } } }],
        [.55, (c, W) => { for (const [x, w, h] of [[-20, 190, 92], [205, 150, 70], [420, 210, 104], [660, 180, 82]]) { rect(c, x, 292 - h, w, h + 40, lin(c, x, 0, x + w, 0, '#5b5f9c', '#2b2e62'), 2.6); poly(c, [x - 8, 294 - h, x + 14, 262 - h, x + w - 14, 262 - h, x + w + 8, 294 - h]); pen(c, lin(c, 0, 262 - h, 0, 294 - h, '#7f90c4', '#3d4a86'), 2.6); for (let i = x + 26; i < x + w - 26; i += 42) { poly(c, [i, 290 - h, i, 272 - h, i + 9, 265 - h, i + 18, 272 - h, i + 18, 290 - h]); pen(c, '#ffcf73', 2.2); glow(c, i + 9, 279 - h, 26, 'rgba(255,190,90,.6)'); } } for (const [x, y] of [[120, 160], [330, 180], [570, 148], [600, 148]]) { rect(c, x, y, 26, 48, lin(c, x, 0, x + 26, 0, '#b5604f', '#5e2a3a'), 2.4); for (let i = 0; i < 3; i++) rect(c, x + 2 + i * 8, y - 11, 6, 12, '#d98a62', 1.7); } }],
        [1, (c, W) => { c.fillStyle = lin(c, 0, 266, 0, H, '#7e93c8', '#2a3468'); c.fillRect(0, 266, W, 100); c.strokeStyle = 'rgba(16,20,60,.4)'; c.lineWidth = 2; for (let x = -W; x < W * 2; x += 44) { c.beginPath(); c.moveTo(W / 2 + (x - W / 2) * .8, 266); c.lineTo(W / 2 + (x - W / 2) * 1.25, H); c.stroke(); c.strokeStyle = 'rgba(210,225,255,.22)'; c.beginPath(); c.moveTo(W / 2 + (x + 3 - W / 2) * .8, 266); c.lineTo(W / 2 + (x + 3 - W / 2) * 1.25, H); c.stroke(); c.strokeStyle = 'rgba(16,20,60,.4)'; } rect(c, -5, 258, W + 10, 11, lin(c, 0, 258, 0, 269, '#a9b9e2', '#4d5b96'), 2.4); for (const x of [70, 890]) { rect(c, x, 190, 46, 72, lin(c, x, 0, x + 46, 0, '#c46a54', '#66303e'), 2.8); for (let i = 0; i < 5; i++) line(c, [x, 202 + i * 13, x + 46, 202 + i * 13], 'rgba(40,10,20,.35)', 1.5); for (let i = 0; i < 3; i++) rect(c, x + 4 + i * 14, 172, 10, 19, lin(c, x + 4 + i * 14, 0, x + 14 + i * 14, 0, '#f0a271', '#8a4540'), 2.2); } }]
      ],
      live(c, t, par) {
        const x = 470 - par(.2), a = Math.sin(t * .45) * 1.2 - Math.PI / 2; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, 92, 4, x, 92, 420); g.addColorStop(0, 'rgba(255,240,190,.5)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, 92); c.lineTo(x + Math.cos(a - .06) * 460, 92 + Math.sin(a - .06) * 460); c.lineTo(x + Math.cos(a + .06) * 460, 92 + Math.sin(a + .06) * 460); c.fill();
        for (let i = 0; i < 26; i++) if (Math.sin(t * 9 + i * 7.3) > .72) { const k = (i * 37 % 100) / 100; c.fillStyle = '#fff'; c.fillRect(x + (Math.sin(i * 5) * 30) * k * k, 92 + k * 160, 2, 2); } c.restore();
        smoke(c, t, 93 - par(1), 170, 'rgba(190,200,240,'); smoke(c, t + 2, 913 - par(1), 170, 'rgba(190,200,240,');
      }
    },
    casse: {
      rim: '#ff9d5a', shade: 'rgba(20,50,70,.2)', dust: '#b39a86',
      layers: [
        [0, (c, W) => { sky(c, W, ['#12303f', '#235a63', '#5f8f7e', '#e3a75f', '#ffcb7a']); glow(c, 330, 250, 240, 'rgba(255,190,100,.7)'); clouds(c, W, 21, 8, 40, 170, '#1a3a48', .5); clouds(c, W, 23, 4, 100, 190, '#ffc88a', .35); }],
        [.25, (c, W) => { const r = rng(31); for (let i = 0; i < 6; i++) { const x = i * 150 + r() * 40; c.fillStyle = '#2b5058'; c.fillRect(x, 170 + r() * 40, 60, 120); c.fillRect(x + 12, 130 + r() * 20, 11, 90); c.fillRect(x + 36, 144, 9, 90); } c.strokeStyle = '#24454d'; c.lineWidth = 7; c.beginPath(); c.moveTo(560, 290); c.lineTo(560, 70); c.lineTo(420, 96); c.moveTo(560, 74); c.lineTo(660, 100); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(440, 92); c.lineTo(440, 156); c.stroke(); c.fillStyle = '#24454d'; c.fillRect(424, 156, 32, 13); }],
        [.55, (c, W) => { const r = rng(17), cols = ['#b8402f', '#2f6f8f', '#c99b2e', '#6a7f4a', '#8d8f9c', '#a85a8a']; for (const [x0, n] of [[-10, 5], [135, 3], [420, 4], [560, 6], [700, 4]]) for (let i = 0; i < n; i++) car(c, x0 + r() * 20, 288 - i * 27, 122, cols[(r() * 6) | 0], true); }],
        [1, (c, W) => { floor(c, W, 272, '#8d7463', '#3a2c33', { line: 'rgba(30,16,20,.1)' }); speck(c, W, 276, 356, 260, 3, ['#5a4640', '#b79a80', '#3b2f38', '#c7b098']); for (const q of [[200, 320, 60], [640, 336, 84], [830, 312, 46]]) { ell(c, q[0], q[1], q[2], q[2] * .13); c.fillStyle = 'rgba(20,28,44,.55)'; c.fill(); ell(c, q[0] - 6, q[1] - 1, q[2] * .6, q[2] * .05); c.fillStyle = 'rgba(255,200,140,.35)'; c.fill(); } c.strokeStyle = 'rgba(200,215,225,.32)'; c.lineWidth = 1.2; for (let x = -80; x < W; x += 13) { c.beginPath(); c.moveTo(x, 274); c.lineTo(x + 78, 178); c.moveTo(x + 78, 274); c.lineTo(x, 178); c.stroke(); } for (let x = 30; x < W; x += 150) rect(c, x, 170, 7, 106, lin(c, x, 0, x + 7, 0, '#c6d0d8', '#5f6b78'), 2.2); line(c, [0, 178, W, 178], INK, 6); line(c, [0, 178, W, 178], '#aeb9c4', 3); for (const x of [70, 96, 880, 905, 892]) tire(c, x, x === 892 ? 250 : 270, 17); rect(c, 480, 224, 96, 40, '#ffcf3f', 2.8); c.font = 'bold 13px Arial'; c.textAlign = 'center'; c.fillStyle = INK; c.fillText('CHIEN', 528, 241); c.fillText('MÉCHANT', 528, 256); for (const x of [300, 716]) { rect(c, x, 238, 30, 40, lin(c, x, 0, x + 30, 0, '#c4622f', '#55241c'), 2.6); line(c, [x, 250, x + 30, 250], INK, 2); line(c, [x, 265, x + 30, 265], INK, 2); } }]
      ],
      live(c, t, par) { for (const x of [315, 731]) { glow(c, x - par(1), 226, 90, 'rgba(255,130,40,.55)', .75 + Math.sin(t * 13 + x) * .15); flameAt(c, x - par(1), 240, 30, t + x); } }
    },
    jungle: {
      rim: '#d8ff9a', shade: 'rgba(4,50,40,.22)', dust: '#8fae7a',
      layers: [
        [0, (c, W) => { sky(c, W, ['#0d3b3a', '#1c6a57', '#4fa678', '#b9dd92', '#f4f3b8']); glow(c, 330, 120, 260, 'rgba(255,255,190,.75)'); hills(c, W, 220, 90, 41, '#4e9a80', '#2f7763'); }],
        [.22, (c, W) => { hills(c, W, 250, 56, 45, '#2f7a62', '#1d5a4b'); for (const [x, w, h] of [[250, 170, 130]]) { for (let i = 0; i < 6; i++) { c.fillStyle = lin(c, x, 0, x + w, 0, '#7fae8a', '#3f7564'); c.fillRect(x + i * 14, 262 - (i + 1) * h / 6, w - i * 28, h / 6 + 1); c.fillStyle = 'rgba(10,50,45,.35)'; c.fillRect(x + i * 14, 262 - i * h / 6 - 3, w - i * 28, 3); } c.fillStyle = '#1d4a43'; c.fillRect(x + w / 2 - 11, 122, 22, 24); } const r = rng(6); for (let i = 0; i < 34; i++) { const x = r() * W, y = 235 + r() * 30; ell(c, x, y, 18 + r() * 22, 14 + r() * 14); c.fillStyle = mix('#256b55', '#174a40', r()); c.fill(); } }],
        [.55, (c, W) => { for (const x of [40, 700]) totem(c, x, 292); for (const [x, w] of [[205, 26], [530, 34], [610, 22]]) { c.beginPath(); c.moveTo(x - w * .8, 292); c.quadraticCurveTo(x - w * .3, 180, x - w * .45, -10); c.lineTo(x + w * .45, -10); c.quadraticCurveTo(x + w * .3, 180, x + w, 292); c.closePath(); pen(c, lin(c, x - w, 0, x + w, 0, '#7a6248', '#2f2a26', '#54483a'), 2.8); for (let y = 20; y < 280; y += 24) { c.beginPath(); c.arc(x, y, w * .4, .2, 1.6); c.strokeStyle = 'rgba(20,14,10,.35)'; c.lineWidth = 1.6; c.stroke(); } } leaves(c, W, 0, 11, 40, '#1f6b4a', '#0f4436', 1); for (let i = 0; i < 9; i++) { const x = i * 100 + 30; c.beginPath(); c.moveTo(x, -5); c.quadraticCurveTo(x + 45, 90 + (i % 3) * 30, x + 100, -5); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#3f8a4f'; c.lineWidth = 3.4; c.stroke(); } }],
        [1, (c, W) => { floor(c, W, 270, '#8d9a78', '#2f4238', { step: 86, line: 'rgba(14,36,28,.55)' }); speck(c, W, 272, 356, 260, 9, ['#5f8a52', '#a9b88f', '#3c6b45']); for (let i = 0; i < 24; i++) { const x = i * 43 + 10; grass(c, x, 276, 16, '#4fa352', '#1f5f3f'); } for (const x of [150, 820]) { rect(c, x, 212, 44, 62, lin(c, x, 0, x + 44, 0, '#a7b296', '#4d5f50'), 2.8); rect(c, x - 6, 204, 56, 12, '#8f9c82', 2.6); c.strokeStyle = 'rgba(20,40,30,.5)'; c.lineWidth = 2; c.strokeRect(x + 10, 226, 24, 24); c.beginPath(); c.arc(x + 22, 238, 6, 0, TAU); c.stroke(); } }]
      ],
      // Cascades encaissées dans la falaise, derrière les arbres
      mid(c, t, par) {
        for (const [x, w] of [[128, 40], [588, 32]]) { const X = x - par(.22); poly(c, [X - 62, 270, X - 50, 150, X - 30, 100, X - 6, 88, X + w + 8, 84, X + w + 34, 104, X + w + 48, 160, X + w + 60, 270]); c.fillStyle = lin(c, 0, 84, 0, 270, '#3f8a70', '#1b5446'); c.fill(); c.fillStyle = 'rgba(8,46,42,.4)'; poly(c, [X - 8, 98, X + w + 8, 96, X + w + 16, 268, X - 16, 268]); c.fill();
          c.beginPath(); c.moveTo(X, 94); c.quadraticCurveTo(X + w / 2, 88, X + w, 94); c.quadraticCurveTo(X + w + 3, 180, X + w + 9, 266); c.lineTo(X - 9, 266); c.quadraticCurveTo(X - 3, 180, X, 94); c.fillStyle = lin(c, 0, 90, 0, 266, '#e9fff6', '#9fdcc9'); c.fill(); c.strokeStyle = 'rgba(80,160,150,.55)'; c.lineWidth = 2; c.lineCap = 'round'; for (let i = 0; i < 8; i++) { const y = 98 + ((t * 150 + i * 47) % 140), q = X + 4 + i * w / 8.6; c.beginPath(); c.moveTo(q, y); c.lineTo(q, y + 24); c.stroke(); } for (let i = 0; i < 5; i++) { ell(c, X - 12 + i * (w + 24) / 4, 264 + Math.sin(t * 4 + i) * 2, 13, 8); c.fillStyle = 'rgba(235,255,248,.75)'; c.fill(); } }
      },
      live(c, t, par) {
        c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const x = 180 + i * 130 + Math.sin(t * .3 + i) * 16 - par(.3); c.fillStyle = `rgba(255,255,190,${.07 + Math.sin(t * .8 + i * 2) * .03})`; poly(c, [x, -5, x + 46, -5, x - 50, 300, x - 140, 300]); c.fill(); } c.restore(); flies(c, t, '#e8ff9a', 18);
      }
    },
    savane: {
      rim: '#ffc46a', shade: 'rgba(130,40,10,.18)', dust: '#e6b06a',
      layers: [
        [0, (c, W) => { sky(c, W, ['#5a1a4a', '#c43d3a', '#f77f2c', '#ffb93f', '#ffe48a']); glow(c, 320, 196, 280, 'rgba(255,230,130,.95)'); ell(c, 320, 196, 84, 84); c.fillStyle = lin(c, 0, 112, 0, 280, '#fff9d8', '#ffd05a'); c.fill(); clouds(c, W, 31, 7, 60, 170, '#ff8f4a', .42); clouds(c, W, 37, 4, 30, 80, '#7a2350', .5); for (let i = 0; i < 9; i++) { const x = 180 + i * 17, y = 80 + (i % 4) * 9; line(c, [x - 5, y - 3, x, y, x + 5, y - 3], '#5a1a2a', 1.6); } }],
        [.22, (c, W) => { hills(c, W, 252, 22, 51, '#b1502e', '#7a2f28'); poly(c, [30, 260, 90, 176, 220, 170, 300, 260]); c.fillStyle = '#a24a34'; c.fill(); for (const [x, s] of [[470, 1], [518, .7], [548, .52]]) herd(c, x, 258, s, '#6d2626'); }],
        [.55, (c, W) => { hills(c, W, 280, 10, 57, '#c26a2c', '#8a3a24'); acacia(c, 130, 286, 1.25); acacia(c, 640, 286, 1.5); acacia(c, 420, 282, .72); }],
        [1, (c, W) => { floor(c, W, 270, '#e09a48', '#8a3f24', { line: 'rgba(120,40,10,.1)' }); speck(c, W, 274, 356, 300, 14, ['#ffcf7a', '#b8662e', '#8a3f22']); const r = rng(8); for (let i = 0; i < 16; i++) { const x = r() * W, y = 290 + r() * 56; c.strokeStyle = 'rgba(100,34,12,.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18, y + 4); c.lineTo(x + 30, y - 2); c.lineTo(x + 50, y + 5); c.stroke(); } for (const [x, s] of [[60, 1], [900, 1.2], [760, .7]]) { smooth(c, [x - 34 * s, 280, x - 24 * s, 256 - 6 * s, x, 246 - 8 * s, x + 26 * s, 256, x + 36 * s, 280]); pen(c, lin(c, x - 30, 240, x + 30, 284, '#d69a72', '#7a4236'), 2.6); } }]
      ],
      live(c, t, par) { for (let i = 0; i < 34; i++) { const x = i * 31 - par(1) + 4; if (x < -20 || x > 660) continue; c.save(); c.translate(x, 275); c.rotate(Math.sin(t * 1.8 + i * .4) * .13); grass(c, 0, 0, 20, '#f2b650', '#a65a26'); c.restore(); } heat(c, t); }
    },
    cuisine: {
      rim: '#ffd9a0', shade: 'rgba(40,16,60,.14)', dust: '#e8e2f0',
      layers: [
        [0, (c, W) => { c.fillStyle = lin(c, 0, 0, 0, G, '#e9d9c2', '#b58f7c'); c.fillRect(0, 0, W, H); for (let y = 0; y < 280; y += 20) for (let x = (y / 20 % 2) * -20; x < W; x += 40) { c.fillStyle = (x / 20 + y / 20) % 5 === 0 ? 'rgba(90,150,170,.3)' : 'rgba(255,255,255,.2)'; c.fillRect(x + 1, y + 1, 38, 18); } c.fillStyle = lin(c, 0, 0, 0, 110, 'rgba(30,10,40,.55)', 'rgba(30,10,40,0)'); c.fillRect(0, 0, W, 110); }],
        [.4, (c, W) => { rect(c, 300, 66, 170, 118, '#16204f', 3); c.save(); c.beginPath(); c.rect(300, 66, 170, 118); c.clip(); c.fillStyle = lin(c, 0, 66, 0, 184, '#141b52', '#8a5aa8'); c.fillRect(300, 66, 170, 118); eiffel(c, 392, 184, 96, '#0d1238'); ell(c, 336, 92, 11, 11); c.fillStyle = '#fff4cf'; c.fill(); c.restore(); line(c, [385, 66, 385, 184], '#8a5530', 5); line(c, [300, 125, 470, 125], '#8a5530', 5); c.strokeStyle = '#8a5530'; c.lineWidth = 8; c.strokeRect(300, 66, 170, 118); for (const [x, y] of [[40, 120], [560, 112]]) { rect(c, x, y, 190, 8, '#8a5530', 2.4); const cs = ['#d8453a', '#f2b233', '#5f9f5a', '#7a4fa8', '#e9e2d2', '#3f86b8']; for (let i = 0; i < 9; i++) { const h = 20 + (i * 7 % 14); rect(c, x + 6 + i * 20, y - h, 14, h, lin(c, x + 6 + i * 20, 0, x + 20 + i * 20, 0, lit(cs[i % 6], .3), dim(cs[i % 6], .2)), 2); rect(c, x + 8 + i * 20, y - h - 5, 10, 6, '#d9c08a', 1.6); } } line(c, [0, 34, W, 34], INK, 7); line(c, [0, 34, W, 34], '#c9d0dc', 4); for (let i = 0; i < 11; i++) pan(c, 30 + i * 74, 34, 13 + (i * 5 % 9)); }],
        [.75, (c, W) => { rect(c, -10, 208, W + 20, 80, lin(c, 0, 208, 0, 288, '#c5ccda', '#6f7890'), 3); rect(c, -10, 198, W + 20, 13, lin(c, 0, 198, 0, 211, '#f4f7ff', '#9aa5bd'), 2.8); for (let x = 20; x < W; x += 136) { rect(c, x, 220, 108, 58, lin(c, x, 220, x, 278, '#4a5068', '#262a3c'), 2.6); rect(c, x + 14, 226, 80, 5, '#dfe5f2', 1.8); glow(c, x + 54, 258, 40, 'rgba(255,120,40,.65)'); for (let i = 0; i < 3; i++) { ell(c, x + 26 + i * 28, 214, 3.8, 3.8); pen(c, '#c8242f', 1.6); } } pot(c, 150, 198, 34, '#c97a3a'); pot(c, 440, 198, 42, '#b8bfd0'); pot(c, 690, 198, 30, '#c97a3a'); smooth(c, [548, 198, 552, 180, 574, 172, 602, 176, 612, 198]); pen(c, lin(c, 0, 170, 0, 198, '#e8a55a', '#8a4a1f'), 2.4); }],
        [1, (c, W) => { const y = 272; for (let r = 0; r < 5; r++) { const y0 = y + [0, 9, 23, 43, 68][r], y1 = y + [9, 23, 43, 68, 98][r]; for (let i = -30; i < 40; i++) { const f = v => [W / 2 + i * 44 * (.8 + (v - y) / 88 * .5), W / 2 + (i + 1) * 44 * (.8 + (v - y) / 88 * .5)], a = f(y0), b = f(y1); poly(c, [a[0], y0, a[1], y0, b[1], y1, b[0], y1]); c.fillStyle = (i + r) & 1 ? lin(c, 0, y, 0, H, '#f3e9da', '#b79c92') : lin(c, 0, y, 0, H, '#7a2434', '#3a1024'); c.fill(); } } c.fillStyle = 'rgba(30,10,30,.35)'; c.fillRect(0, y, W, 4); }]
      ],
      live(c, t, par) { for (const [x, s] of [[150, 26], [440, 32], [690, 24]]) { flameAt(c, x - par(.75) - 14, 200, s * .6, t + x); flameAt(c, x - par(.75) + 14, 200, s * .6, t * 1.1 + x); smoke(c, t + x, x - par(.75), 150, 'rgba(255,255,255,'); } c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,150,60,${.05 + Math.sin(t * 9) * .015})`; c.fillRect(0, 0, VW, H); c.restore(); }
    },
    trone: {
      rim: '#ffe28a', shade: 'rgba(50,8,70,.2)', dust: '#e6cf9a',
      layers: [
        [0, (c, W) => { sky(c, W, ['#1c0a3a', '#3d1560', '#6a2580', '#8a3a80', '#5a1f55']); glow(c, 320, 118, 250, 'rgba(255,200,120,.55)'); rosace(c, 320, 116, 88); for (const x of [120, 520]) vitrail(c, x, 60, 52, 160); }],
        [.4, (c, W) => { for (let i = 0; i < 7; i++) { const x = i * 122 - 6; if (i === 3) continue; column(c, x, 40, 282); } c.fillStyle = lin(c, 0, 0, 0, 52, '#2a0f42', '#5a2a6e'); c.fillRect(0, 0, W, 44); c.fillStyle = '#e8b23a'; c.fillRect(0, 42, W, 5); for (let x = 8; x < W; x += 26) { poly(c, [x, 47, x + 13, 60, x + 26, 47]); c.fill(); } for (const x of [118, 606]) banner(c, x, 52); }],
        [.6, (c, W) => { const x = 420; for (let i = 0; i < 3; i++) rect(c, x - 120 + i * 18, 268 - i * 12, 240 - i * 36, 14, lin(c, 0, 256 - i * 12, 0, 282 - i * 12, '#e9d9b8', '#7a5a6a'), 2.4); smooth(c, [x - 44, 240, x - 46, 150, x - 30, 116, x, 100, x + 30, 116, x + 46, 150, x + 44, 240]); pen(c, lin(c, x - 46, 0, x + 46, 0, '#ffe28a', '#a86a10', '#f0b429'), 3); smooth(c, [x - 31, 236, x - 33, 158, x, 122, x + 33, 158, x + 31, 236]); pen(c, lin(c, 0, 120, 0, 236, '#d0243a', '#5a0c24'), 2.4); for (let i = 0; i < 9; i++) { ell(c, x - 18 + (i % 3) * 18, 164 + ((i / 3) | 0) * 22, 2.4, 2.4); c.fillStyle = '#ffd54a'; c.fill(); } rect(c, x - 54, 200, 108, 16, '#f0b429', 2.6); rect(c, x - 54, 200, 13, 44, '#d89a1c', 2.4); rect(c, x + 41, 200, 13, 44, '#d89a1c', 2.4); ell(c, x, 98, 10, 10); pen(c, ball(c, x, 98, 10, '#ff3a5c'), 2.2); }],
        [1, (c, W) => { floor(c, W, 270, '#8a5f86', '#2a1238', { step: 90, line: 'rgba(255,220,150,.18)' }); poly(c, [W * .27, 270, W * .73, 270, W * .92, H, W * .08, H]); c.fillStyle = lin(c, 0, 270, 0, H, '#c22038', '#6a0c22'); c.fill(); c.strokeStyle = '#f0b429'; c.lineWidth = 4; c.beginPath(); c.moveTo(W * .285, 270); c.lineTo(W * .115, H); c.moveTo(W * .715, 270); c.lineTo(W * .885, H); c.stroke(); for (const x of [90, 910]) { rect(c, x - 4, 196, 8, 80, '#c98a1c', 2.2); poly(c, [x - 20, 184, x + 20, 184, x + 11, 200, x - 11, 200]); pen(c, lin(c, x - 20, 0, x + 20, 0, '#ffe28a', '#a86a10'), 2.4); } }]
      ],
      live(c, t, par) { for (const x of [90, 910]) { glow(c, x - par(1), 170, 110, 'rgba(255,150,50,.55)', .8 + Math.sin(t * 12 + x) * .14); flameAt(c, x - par(1), 186, 34, t + x); } c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const a = -.5 + i * .25 + Math.sin(t * .4 + i) * .03, x = 320; c.fillStyle = ['rgba(255,190,90,.07)', 'rgba(255,90,140,.06)', 'rgba(110,190,255,.07)'][i % 3]; poly(c, [x - 40, 116, x + 40, 116, x + Math.sin(a) * 420 + 90, 330, x + Math.sin(a) * 420 - 90, 330]); c.fill(); } c.restore(); flies(c, t, '#ffe9a8', 14); }
    }
  };

  // ── Accessoires ────────────────────────────────────────────────
  function eiffel(c, x, y, h, col) { c.fillStyle = col; const w = h * .3; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * .22, y - h * .45, x - 2, y - h); c.lineTo(x + 2, y - h); c.quadraticCurveTo(x + w * .22, y - h * .45, x + w, y); c.lineTo(x + w * .62, y); c.quadraticCurveTo(x, y - h * .3, x - w * .62, y); c.closePath(); c.fill(); c.fillRect(x - w * .62, y - h * .3, w * 1.24, h * .035); c.fillRect(x - w * .34, y - h * .55, w * .68, h * .03); }
  function car(c, x, y, w, col, wreck) {
    const h = w * .2; c.beginPath(); c.moveTo(x + 3, y); c.lineTo(x, y - h * .7); c.quadraticCurveTo(x + w * .08, y - h, x + w * .22, y - h * 1.02); c.quadraticCurveTo(x + w * .32, y - h * 1.75, x + w * .45, y - h * 1.78); c.lineTo(x + w * .64, y - h * 1.72); c.quadraticCurveTo(x + w * .76, y - h * 1.4, x + w * .82, y - h); c.quadraticCurveTo(x + w, y - h * .9, x + w, y - h * .35); c.lineTo(x + w - 3, y); c.closePath(); pen(c, lin(c, 0, y - h * 1.8, 0, y, lit(col, .32), dim(col, .5), col), 2.5);
    poly(c, [x + w * .3, y - h * 1.05, x + w * .4, y - h * 1.58, x + w * .52, y - h * 1.6, x + w * .52, y - h * 1.05]); pen(c, wreck ? '#24303c' : lin(c, x, y - h * 1.6, x + w * .5, y - h, '#cfe4ff', '#3c5580'), 1.8); poly(c, [x + w * .56, y - h * 1.05, x + w * .56, y - h * 1.6, x + w * .64, y - h * 1.55, x + w * .75, y - h * 1.02]); pen(c, wreck ? '#24303c' : '#7f9ccc', 1.8);
    for (const k of [.2, .8]) tire(c, x + w * k, y + 1, w * .085); ell(c, x + w - 3, y - h * .62, 3.4, 4); pen(c, wreck ? '#6b6f7a' : '#fff0b0', 1.4); if (!wreck) { c.fillStyle = '#ff4d4d'; c.fillRect(x, y - h * .72, 4, 6); } else line(c, [x + w * .55, y - h * .8, x + w * .66, y - h * .5, x + w * .6, y - h * .3], 'rgba(0,0,0,.4)', 2);
  }
  function tire(c, x, y, r) { ell(c, x, y, r, r); pen(c, '#22202c', 2.2); ell(c, x, y, r * .5, r * .5); pen(c, '#a9b0c0', 1.6); }
  function totem(c, x, y) { rect(c, x, y - 190, 74, 190, lin(c, x, 0, x + 74, 0, '#9fae8f', '#46594b'), 3); for (let i = 0; i < 2; i++) { const Y = y - 178 + i * 88; c.strokeStyle = 'rgba(16,36,28,.7)'; c.lineWidth = 3; c.strokeRect(x + 7, Y, 60, 78); for (const X of [x + 23, x + 51]) { ell(c, X, Y + 24, 10, 8); pen(c, '#22382f', 2); ell(c, X, Y + 24, 4, 4); c.fillStyle = '#e6d66a'; c.fill(); } poly(c, [x + 37, Y + 28, x + 28, Y + 47, x + 46, Y + 47]); pen(c, '#7f9176', 2); rect(c, x + 17, Y + 54, 40, 14, '#22382f', 2); c.fillStyle = '#dfe3c0'; for (let k = 0; k < 4; k++) c.fillRect(x + 20 + k * 9.4, Y + 55, 7, 6); } leavesAt(c, x + 10, y - 190, 6, '#4fa352'); }
  function leavesAt(c, x, y, n, col) { for (let i = 0; i < n; i++) R.feather(c, x + i * 11, y, 1 + (i % 3) * .5, 26, 8, col, dim(col, .3), 1.6); }
  function leaves(c, W, y, n, len, a, b, dir) { const r = rng(n * 7); for (let x = -10; x < W; x += 26) for (let k = 0; k < 3; k++) R.feather(c, x + r() * 20, y - 4, Math.PI / 2 + (r() - .5) * 1.7, len + r() * 34, 12, mix(a, b, r()), b, 1.8); }
  function grass(c, x, y, h, a, b) { for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(x + i * 3 - 1.6, y); c.quadraticCurveTo(x + i * 4, y - h * .6, x + i * 7, y - h + Math.abs(i) * 3); c.quadraticCurveTo(x + i * 5 + 1.4, y - h * .5, x + i * 3 + 1.6, y); c.fillStyle = i & 1 ? b : a; c.fill(); } }
  function acacia(c, x, y, s) { c.strokeStyle = '#3f1620'; c.lineCap = 'round'; const L = (a, w) => { c.lineWidth = w * s; c.beginPath(); c.moveTo(x + a[0] * s, y + a[1] * s); c.quadraticCurveTo(x + a[2] * s, y + a[3] * s, x + a[4] * s, y + a[5] * s); c.stroke(); }; L([0, 0, 4, -40, -2, -70], 10); L([-1, -50, -16, -70, -44, -92], 6); L([0, -60, 14, -80, 46, -98], 6); L([-2, -66, -4, -84, 2, -104], 5); for (const q of [[-46, -98, 44, 13], [44, -104, 48, 14], [0, -113, 56, 15]]) { ell(c, x + q[0] * s, y + q[1] * s, q[2] * s, q[3] * s); c.fillStyle = lin(c, 0, y + (q[1] - 14) * s, 0, y + (q[1] + 14) * s, '#a8642c', '#4a1d22'); c.fill(); } }
  function herd(c, x, y, s, col) { c.fillStyle = col; ell(c, x, y - 26 * s, 27 * s, 18 * s); c.fill(); for (const k of [-17, -8, 9, 17]) c.fillRect(x + k * s - 4 * s, y - 20 * s, 8 * s, 20 * s); ell(c, x + 28 * s, y - 32 * s, 13 * s, 13 * s); c.fill(); ell(c, x + 19 * s, y - 31 * s, 11 * s, 13 * s); c.fill(); c.lineWidth = 5 * s; c.strokeStyle = col; c.beginPath(); c.moveTo(x + 38 * s, y - 30 * s); c.quadraticCurveTo(x + 46 * s, y - 14 * s, x + 40 * s, y - 4 * s); c.stroke(); }
  function pan(c, x, y, r) { line(c, [x, y, x, y + 22], INK, 6); line(c, [x, y, x, y + 22], '#8a4a24', 3.2); ell(c, x, y + 22 + r, r, r); pen(c, ball(c, x, y + 22 + r, r, '#d9783a'), 2.4); ell(c, x, y + 22 + r, r * .7, r * .7); c.strokeStyle = 'rgba(90,30,10,.4)'; c.lineWidth = 1.5; c.stroke(); }
  function pot(c, x, y, w, col) { rect(c, x - w, y - w * .95, w * 2, w * .95, lin(c, x - w, 0, x + w, 0, lit(col, .4), dim(col, .4), col), 2.6); rect(c, x - w - 4, y - w * 1.06, w * 2 + 8, 6, lit(col, .2), 2.2); line(c, [x - w - 11, y - w * .66, x - w, y - w * .66], INK, 6); line(c, [x + w + 11, y - w * .66, x + w, y - w * .66], INK, 6); }
  function column(c, x, y0, y1) { rect(c, x - 17, y0, 34, y1 - y0, lin(c, x - 17, 0, x + 17, 0, '#f3e2c4', '#6a4a6a', '#c7a8a0'), 2.6); c.strokeStyle = 'rgba(60,20,60,.3)'; c.lineWidth = 2; for (const k of [-9, -2, 5, 11]) { c.beginPath(); c.moveTo(x + k, y0 + 14); c.lineTo(x + k, y1 - 14); c.stroke(); } rect(c, x - 24, y1 - 14, 48, 15, '#e0b04a', 2.4); rect(c, x - 24, y0, 48, 14, '#e0b04a', 2.4); }
  function banner(c, x, y) { poly(c, [x - 26, y, x + 26, y, x + 26, y + 120, x, y + 102, x - 26, y + 120]); pen(c, lin(c, x - 26, 0, x + 26, 0, '#3a5fc4', '#142a6e'), 2.6); c.strokeStyle = '#f0b429'; c.lineWidth = 2.4; c.stroke(); c.save(); c.translate(x, y + 50); c.fillStyle = '#ffd54a'; smooth(c, [-13, 12, -15, -2, -6, -8, -2, -17, 8, -19, 13, -11, 7, -5, 9, 6, 3, 15, -5, 15]); c.fill(); poly(c, [11, -14, 19, -11, 11, -9]); c.fill(); for (let i = 0; i < 3; i++) { c.lineWidth = 3; c.strokeStyle = '#ffd54a'; c.beginPath(); c.arc(-10, -2 + i * 4, 10 + i * 2, 2.6, 4.2); c.stroke(); } c.restore(); }
  function rosace(c, x, y, r) { const cs = ['#ff5a6e', '#ffc93c', '#4fb8ff', '#7de07a', '#c77dff']; ell(c, x, y, r + 7, r + 7); pen(c, '#2a0f42', 3); for (let k = 3; k > 0; k--) { const n = k * 6; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, r0 = r * (k - 1) / 3, r1 = r * k / 3; c.beginPath(); c.arc(x, y, r1 - 2, a + .03, b - .03); c.arc(x, y, r0 + 2, b - .03, a + .03, true); c.closePath(); c.fillStyle = cs[(i + k) % 5]; c.globalAlpha = .9; c.fill(); c.globalAlpha = 1; } } ell(c, x, y, 13, 13); pen(c, '#ffe28a', 2.4); glow(c, x, y, r * 1.5, 'rgba(255,220,160,.5)'); }
  function vitrail(c, x, y, w, h) { const cs = ['#ff5a6e', '#4fb8ff', '#ffc93c', '#7de07a']; c.beginPath(); c.moveTo(x - w / 2, y + h); c.lineTo(x - w / 2, y + 30); c.quadraticCurveTo(x - w / 2, y, x, y - 14); c.quadraticCurveTo(x + w / 2, y, x + w / 2, y + 30); c.lineTo(x + w / 2, y + h); c.closePath(); c.save(); c.clip(); for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) { c.fillStyle = cs[(i * 2 + k) % 4]; c.fillRect(x - w / 2 + k * w / 3 + 1.5, y - 16 + i * 21, w / 3 - 3, 18.5); } c.restore(); c.strokeStyle = '#2a0f42'; c.lineWidth = 6; c.stroke(); }

  // ── Petits effets vivants ──────────────────────────────────────
  function crowd(c, t, px, y, step, n) { for (let i = 0; i < n; i++) { const x = 41 + i * step - px; if (x < -20 || x > 660) continue; const b = Math.abs(Math.sin(t * 5 + i * 1.7)) * 5, col = ['#ffd75a', '#fff1d6', '#c96a2e', '#ffd75a'][i % 4]; c.save(); c.translate(x, y + 8 - b); if (i & 1) c.scale(-1, 1); smooth(c, [-9, -2, -10, -10, 0, -13, 9, -9, 10, 0, 0, 3]); pen(c, col, 1.8); ell(c, 5, -13, 6, 6); pen(c, col, 1.8); poly(c, [10, -15, 16, -12, 10, -10.5]); pen(c, '#f29a1f', 1.3); ell(c, 6.5, -14.5, 1.2, 1.4); c.fillStyle = INK; c.fill(); if (i % 4) { smooth(c, [2, -18, 4, -23, 6, -20, 9, -22, 8, -17]); pen(c, '#e02a35', 1.2); } c.restore(); } }
  function smoke(c, t, x, y, col) { for (let i = 0; i < 6; i++) { const k = (t * .22 + i / 6) % 1; c.beginPath(); c.arc(x + Math.sin(t + i * 2) * 7 * k + k * 16, y - k * 82, 5 + k * 17, 0, TAU); c.fillStyle = col + (.3 * (1 - k)).toFixed(3) + ')'; c.fill(); } }
  function flies(c, t, col, n) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = col; for (let i = 0; i < n; i++) { const x = (i * 97 + Math.sin(t * .6 + i) * 34 + t * 5) % VW, y = 60 + (i * 53 % 220) + Math.sin(t * .9 + i * 2) * 16; c.globalAlpha = .25 + Math.abs(Math.sin(t * 2 + i)) * .6; c.beginPath(); c.arc(x, y, 1.7, 0, TAU); c.fill(); } c.restore(); }
  function heat(c, t) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const k = (t * .1 + i / 16) % 1; c.globalAlpha = .3 * (1 - k); c.fillStyle = '#ffce7a'; c.beginPath(); c.arc((i * 83 + k * 60) % VW, 290 - k * 150, 1.6, 0, TAU); c.fill(); } c.restore(); }

  // ── Mise en cache et tracé ─────────────────────────────────────
  let cur = null;
  /** Peint les plans d'un décor (une fois). `res` = finesse des images. */
  function prepare(id, res = 1.6) {
    if (cur && cur.id === id && cur.res === res) return cur;
    if (id === 'street') return cur = Object.assign(window.CFCity.build(res), { id, res, street: true });
    const S = STAGES[id] || STAGES.ferme;
    cur = { id, res, S, rim: S.rim, shade: S.shade, dust: S.dust, layers: S.layers.map(([p, f]) => { const W = Math.ceil(VW + (WORLD - VW) * p) + 4, cv = document.createElement('canvas'); cv.width = W * res; cv.height = H * res; const c = cv.getContext('2d'); c.scale(res, res); f(c, W); return { p, cv, W }; }) };
    return cur;
  }
  /** Trace le décor. cam.x = centre visé (0..WORLD), cam.z = zoom. */
  function draw(c, cam, t) {
    if (cur.street) { window.CFCity.draw(c, cur, cam, t); return; }
    const off = cam.x - VW / 2;                         // décalage du plan principal
    // Mode allégé : les plans lointains sont fondus en une image, rafraîchie une fois sur trois
    let layers = cur.layers;
    if (cam.lite) {
      const b = cur.far ||= document.createElement('canvas'), f = cur.farN = (cur.farN || 0) + 1, r = Math.min(1, cur.res); if (b.width !== Math.round(VW * r)) { b.width = Math.round(VW * r); b.height = Math.round(H * r); cur.farN = 1; }
      if (f % 3 === 1 || cur.farN === 1) { const o = b.getContext('2d'); o.setTransform(r, 0, 0, r, 0, 0); paint(o, layers.slice(0, -1), cam, t, off); }
      c.drawImage(b, 0, 0, VW, H); layers = layers.slice(-1);
    }
    paint(c, layers, cam, t, off);
  }
  function paint(c, layers, cam, t, off) {
    for (const l of layers) {
      const z = 1 + (cam.z - 1) * (.35 + l.p * .65);    // les plans lointains zooment moins
      c.save(); c.translate(VW / 2, G); c.scale(z, z); c.translate(-VW / 2, -G);
      c.drawImage(l.cv, -off * l.p, 0, l.W, H); if (cur.S.mid && l === cur.layers[1]) cur.S.mid(c, t, p => off * p); c.restore();
      if (l.p === 1 || l === cur.layers[cur.layers.length - 1]) { c.save(); c.translate(VW / 2, G); c.scale(cam.z, cam.z); c.translate(-VW / 2, -G); cur.S.live(c, t, p => off * p); c.restore(); }
    }
  }
  /** Vignette d'un décor, pour les cartes et l'écran VS. */
  function thumb(cv, id) {
    const S = STAGES[id]; if (!S) return; const c = cv.getContext('2d'), k = Math.max(cv.height / H, cv.width / VW), w = cv.width / k; c.save(); c.scale(k, k); c.translate(0, (cv.height / k - H) * .85);
    for (const [p, f] of S.layers) { const W = VW + (WORLD - VW) * p; c.save(); c.translate(-(W - w) / 2, 0); f(c, W); c.restore(); } c.restore();
  }
  window.CFStages = { STAGES, kit: { sky, hills, floor, leaves, grass, flies, crowd, banner, heat }, prepare, draw, thumb, G, H, VW, WORLD, glow, rng, car, tire, flameAt, clouds, smoke, rect, speck, eiffel };
})();
